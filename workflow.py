from typing import TypedDict, Annotated, Optional, Literal
from langchain_core.messages import SystemMessage, ToolMessage
from langgraph.graph.message import add_messages
from langgraph.graph import StateGraph, START, END
from model import llm
from guardrail import validate_query
from langchain_tavily import TavilySearch
from dotenv import load_dotenv
from urllib.parse import urlparse
import json

load_dotenv()

AnalysisMode = Literal["deep_research", "market_trends", "ai_news"]
ResearchDepth = Literal["concise", "standard", "deep"]
TimeRange = Literal["day", "week", "month", "year", "all"]


class State(TypedDict):
    query: str
    messages: Annotated[list, add_messages]
    response: str
    images: list
    sources: list
    analysis_mode: Optional[str]
    depth: Optional[str]
    point_count: Optional[int]
    time_range: Optional[str]
    include_images: Optional[bool]
    focus_area: Optional[str]


builder = StateGraph(State)

# Schema-binding tool for LLM tool-calling; actual execution uses request-scoped config.
web_search = TavilySearch(
    max_results=5,
    include_images=True,
)
tools = [web_search]
llm_with_tools = llm.bind_tools(tools)

MODE_TO_TAVILY_TOPIC = {
    "deep_research": "general",
    "market_trends": "finance",
    "ai_news": "news",
}

DEPTH_TO_TAVILY_DEPTH = {
    "concise": "basic",
    "standard": "basic",
    "deep": "advanced",
}


def _build_tavily_client(state: dict) -> TavilySearch:
    mode = state.get("analysis_mode") or "deep_research"
    depth = state.get("depth") or "standard"
    point_count = int(state.get("point_count") or 5)
    time_range = state.get("time_range") or "all"
    include_images = state.get("include_images", True)

    kwargs = {
        "max_results": max(5, min(point_count + 2, 10)),
        "include_images": bool(include_images),
        "topic": MODE_TO_TAVILY_TOPIC.get(mode, "general"),
        "search_depth": DEPTH_TO_TAVILY_DEPTH.get(depth, "basic"),
    }
    if time_range in ("day", "week", "month", "year"):
        kwargs["time_range"] = time_range

    return TavilySearch(**kwargs)


def tool_calling_llm(state: dict):
    mode = state.get("analysis_mode") or "deep_research"
    focus_area = (state.get("focus_area") or "").strip()
    time_range = state.get("time_range") or "all"

    mode_guidance = {
        "deep_research": "Focus on authoritative research papers, technical findings, and verified primary sources.",
        "market_trends": "Focus on market sizing, sector momentum, institutional signals, stock/company catalysts, and economic indicators.",
        "ai_news": "Focus on recent AI model releases, lab announcements, open-source breakthroughs, benchmarks, and policy news.",
    }.get(mode, "")

    focus_hint = f" Prioritize this focus area/angle: {focus_area}." if focus_area else ""
    time_hint = f" Target timeframe: past {time_range}." if time_range != "all" else ""

    system_msg = SystemMessage(
        content=(
            "You are a research query planner. Always call the web search tool with a sharp, "
            f"high-signal search query for the user's request. {mode_guidance}{focus_hint}{time_hint}"
        )
    )
    return {"messages": [llm_with_tools.invoke([system_msg, *state["messages"]])]}


def _extract_sources(result, existing_sources: list) -> list:
    """Pull clean deduplicated source citations from a Tavily response."""
    sources = list(existing_sources)
    seen_urls = {s.get("url") for s in sources if isinstance(s, dict)}
    items = result.get("results", []) if isinstance(result, dict) else (result if isinstance(result, list) else [])

    for item in items:
        if not isinstance(item, dict):
            continue
        url = (item.get("url") or "").strip()
        if not url or not url.startswith(("http://", "https://")) or url in seen_urls:
            continue
        seen_urls.add(url)
        domain = urlparse(url).netloc.replace("www.", "")
        title = (item.get("title") or domain or "Source").strip()
        snippet = (item.get("content") or "").strip()[:220]
        sources.append({
            "title": title,
            "url": url,
            "domain": domain,
            "snippet": snippet,
        })
    return sources[:10]


def dynamic_tool_node(state: dict):
    """Execute Tavily searches using the user's selected research controls."""
    tavily = _build_tavily_client(state)
    last_message = state["messages"][-1]
    tool_calls = getattr(last_message, "tool_calls", None) or []

    tool_messages = []
    collected_images = list(state.get("images") or [])
    collected_sources = list(state.get("sources") or [])

    # Safety fallback: if the planner LLM skipped emitting a tool call, run a direct search.
    if not tool_calls:
        fallback_query = (state.get("query") or "").strip()
        focus_area = (state.get("focus_area") or "").strip()
        if focus_area and focus_area.lower() not in fallback_query.lower():
            fallback_query = f"{fallback_query} {focus_area}".strip()
        try:
            result = tavily.invoke({"query": fallback_query})
            if isinstance(result, dict) and isinstance(result.get("images"), list):
                for img in result["images"]:
                    if isinstance(img, str) and img not in collected_images:
                        collected_images.append(img)
            collected_sources = _extract_sources(result, collected_sources)
            content = json.dumps(result) if not isinstance(result, str) else result
        except Exception as exc:
            content = json.dumps({"error": str(exc)})

        tool_messages.append(
            ToolMessage(
                content=content,
                tool_call_id="fallback_search",
                name=tavily.name,
            )
        )
        return {
            "messages": tool_messages,
            "images": collected_images[:8],
            "sources": collected_sources,
        }

    for call in tool_calls:
        args = dict(call.get("args") or {})
        query_arg = args.get("query") or state.get("query", "")
        focus_area = (state.get("focus_area") or "").strip()
        if focus_area and focus_area.lower() not in query_arg.lower():
            args["query"] = f"{query_arg} {focus_area}"

        try:
            result = tavily.invoke(args)
            if isinstance(result, dict) and isinstance(result.get("images"), list):
                for img in result["images"]:
                    if isinstance(img, str) and img not in collected_images:
                        collected_images.append(img)
            collected_sources = _extract_sources(result, collected_sources)
            content = json.dumps(result) if not isinstance(result, str) else result
        except Exception as exc:
            content = json.dumps({"error": str(exc)})

        tool_messages.append(
            ToolMessage(
                content=content,
                tool_call_id=call["id"],
                name=call.get("name", tavily.name),
            )
        )

    return {
        "messages": tool_messages,
        "images": collected_images[:8],
        "sources": collected_sources,
    }


def image_search_node(state: dict):
    """Fetch related images for the query when visuals are enabled and not already found."""
    if not state.get("include_images", True):
        return {"images": []}

    existing = list(state.get("images") or [])
    if len(existing) >= 3:
        return {"images": existing[:7]}

    query = state.get("query", "")
    focus_area = (state.get("focus_area") or "").strip()
    search_query = f"{query} {focus_area}".strip()
    mode = state.get("analysis_mode") or "deep_research"
    topic = MODE_TO_TAVILY_TOPIC.get(mode, "general")

    try:
        search = TavilySearch(
            max_results=5,
            include_images=True,
            topic=topic,
        )
        results = search.invoke({"query": search_query})

        images = list(existing)
        if isinstance(results, dict) and isinstance(results.get("images"), list):
            for img in results["images"]:
                if isinstance(img, str) and img not in images:
                    images.append(img)
        elif isinstance(results, list):
            for result in results:
                if isinstance(result, dict):
                    url = result.get("url", "")
                    if any(ext in url.lower() for ext in [".jpg", ".jpeg", ".png", ".gif", ".webp"]):
                        if url not in images:
                            images.append(url)

        if not images:
            fallback_search = TavilySearch(
                max_results=5,
                include_images=True,
                topic="general",
            )
            img_results = fallback_search.invoke({"query": f"{search_query} chart photo"})
            if isinstance(img_results, dict) and isinstance(img_results.get("images"), list):
                images.extend(img_results["images"][:5])

        return {"images": images[:7]}
    except Exception as e:
        print(f"Image search error: {e}")
        return {"images": existing[:7]}


def final_response(state: dict):
    messages = state["messages"]
    images = state.get("images", [])
    mode = state.get("analysis_mode") or "deep_research"
    depth = state.get("depth") or "standard"
    point_count = max(3, min(int(state.get("point_count") or 5), 7))
    time_range = state.get("time_range") or "all"
    include_images = state.get("include_images", True)
    focus_area = (state.get("focus_area") or "").strip()

    depth_rules = {
        "concise": "Keep each point tight: 1-2 high-impact sentences focusing on core facts and numbers.",
        "standard": "Provide a clear 2-3 sentence synthesis per point with key context and figures.",
        "deep": "Provide an analytical 3-4 sentence breakdown per point covering root drivers, metrics, and strategic implications.",
    }.get(depth, "Provide a clear 2-3 sentence synthesis per point.")

    mode_profiles = {
        "deep_research": (
            "Executive Research Analyst",
            "deep synthesis across academic, technical, and authoritative web sources",
            "Key Findings",
            "### 🔹 [Compelling Finding Headline]\n*Analysis:* [Insightful explanation with evidence & citations/source names]",
        ),
        "market_trends": (
            "Market Intelligence & Trend Strategist",
            "market trends analysis covering demand shifts, competitive dynamics, capital flows, valuations, and macro signals",
            "Market Signals",
            "### 📈 [Market Trend / Signal Headline]\n*Signal & Drivers:* [Data-backed explanation with percentages, companies, or catalysts]\n*Market Impact:* [One concise sentence on strategic or investor takeaway]",
        ),
        "ai_news": (
            "AI News & Frontier Tech Correspondent",
            "real-time AI industry briefing covering model releases, benchmarks, research breakthroughs, and ecosystem shifts",
            "AI Developments",
            "### ⚡ [AI News / Breakthrough Headline]\n*Briefing:* [Clear summary of who launched/published what, key capabilities, and context]\n*Why It Matters:* [One concise sentence on industry impact]",
        ),
    }
    role_title, mode_desc, section_label, point_template = mode_profiles.get(
        mode, mode_profiles["deep_research"]
    )

    image_context = ""
    image_line = ""
    if include_images and images:
        image_context = "\n\nAvailable Related Images (use these URLs in your response):\n"
        for i, img_url in enumerate(images, 1):
            image_context += f"{i}. {img_url}\n"
        image_context += (
            "\nIMPORTANT: Include at most ONE related image from the list above per point "
            "(using `![Related Image](URL)`) when relevant. Do not invent URLs."
        )
        image_line = "\n    ![Related Image](IMAGE_URL_HERE)"

    focus_line = f"\n    - Center your analysis around this user-specified focus angle: {focus_area}." if focus_area else ""
    time_line = f"\n    - Emphasize developments from the selected timeframe: {time_range}." if time_range != "all" else ""

    market_extra = ""
    if mode == "market_trends":
        market_extra = """
    After the points, include a compact Markdown summary section:
    ### 🧭 Trend Momentum Snapshot
    Provide a brief 3-row Markdown table (`| Signal | Direction | Key Catalyst |`) summarizing the top directional trends discovered."""
    elif mode == "ai_news":
        market_extra = """
    After the points, include a compact Markdown takeaway section:
    ### 🎯 Signal-to-Noise Takeaway
    Summarize the single biggest shift in the AI landscape from these developments in 2 crisp bullet points."""

    # Extract clean ToolMessage payloads instead of dumping raw Python message reprs.
    search_chunks = []
    for msg in messages:
        if isinstance(msg, ToolMessage):
            search_chunks.append(msg.content)
    search_context = "\n\n".join(search_chunks) if search_chunks else str(messages)

    prompt = f"""
    You are an expert {role_title}. Your goal is to deliver a {mode_desc} in a highly polished, scannable Markdown report.

    User Question: {state.get("query", "")}

    Based on the provided search data, extract EXACTLY {point_count} distinct {section_label}.

    STRICT RULES:
    - MUST generate exactly {point_count} distinct points. Do not stop early.
    - {depth_rules}{focus_line}{time_line}
    - DO NOT summarize into a single paragraph.
    - DO NOT return raw JSON.
    - DO NOT mention "search results", tool calls, or internal context.
    - Include concrete numbers, dates, company/lab names, or source references whenever present in the data.

    EXPECTED FORMAT FOR EACH POINT:
    {point_template}{image_line}

    ---
    {market_extra}
    {image_context}

    Search Data:
    {search_context}
    """

    response = llm.invoke(prompt)

    return {
        "messages": [response]
    }


def guardrail_node(state: dict):
    response = validate_query(state["query"])

    if "ALLOWED" not in response:
        return {
            "response": response
        }
    return {}


def guardrail_router(state: dict):
    if state.get("response"):
        return END
    return "llm"


builder.add_node("llm", tool_calling_llm)
builder.add_node("tools", dynamic_tool_node)
builder.add_node("image_search", image_search_node)
builder.add_node("final_llm", final_response)
builder.add_node("guardrail", guardrail_node)

builder.add_edge(START, "guardrail")
builder.add_conditional_edges("guardrail", guardrail_router)
# Always route through dynamic_tool_node (which falls back to direct Tavily search if no tool call).
builder.add_edge("llm", "tools")
builder.add_edge("tools", "image_search")
builder.add_edge("image_search", "final_llm")
builder.add_edge("final_llm", END)

graph = builder.compile()
