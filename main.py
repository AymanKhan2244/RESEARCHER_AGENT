from typing import Optional, Literal
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from workflow import graph
from dotenv import load_dotenv
import database
import re

load_dotenv()

app = FastAPI(title="Aether Researcher AI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Query(BaseModel):
    message: str
    chat_id: str
    analysis_mode: Literal["deep_research", "market_trends", "ai_news"] = "deep_research"
    depth: Literal["concise", "standard", "deep"] = "standard"
    point_count: int = Field(default=5, ge=3, le=7)
    time_range: Literal["day", "week", "month", "year", "all"] = "all"
    include_images: bool = True
    focus_area: Optional[str] = None


class RenameChat(BaseModel):
    title: str


@app.get("/health")
def health():
    return {
        "status": "ok",
        "version": "2.0.0",
        "engine": "LangGraph + Groq + Tavily + NeMo Guardrails",
        "model": "openai/gpt-oss-120b",
        "features": {
            "analysis_modes": ["deep_research", "market_trends", "ai_news"],
            "sources": True,
            "images": True,
            "guardrails": True,
        },
    }


@app.get("/chats")
def get_chats():
    return database.get_all_chats()


@app.post("/chats")
def create_chat():
    return database.create_chat()


@app.get("/chats/{chat_id}")
def get_chat(chat_id: str):
    chat = database.get_chat(chat_id)
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    return chat


@app.put("/chats/{chat_id}")
def rename_chat_endpoint(chat_id: str, rename: RenameChat):
    success = database.rename_chat(chat_id, rename.title)
    return {"success": success}


@app.delete("/chats/{chat_id}")
def delete_chat_endpoint(chat_id: str):
    success = database.delete_chat(chat_id)
    return {"success": success}


@app.post("/chat")
def chat(query: Query):
    if not query.message.strip():
        raise HTTPException(status_code=400, detail="Query message cannot be empty")

    # Ensure chat exists before persisting messages
    if not database.get_chat(query.chat_id):
        raise HTTPException(status_code=404, detail="Chat session not found")

    try:
        response = graph.invoke({
            "query": query.message,
            "messages": query.message,
            "analysis_mode": query.analysis_mode,
            "depth": query.depth,
            "point_count": query.point_count,
            "time_range": query.time_range,
            "include_images": query.include_images,
            "focus_area": query.focus_area or "",
            "sources": [],
            "images": [],
        })
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Research pipeline failed: {str(exc)}",
        ) from exc

    is_guardrail = bool(response.get("response"))

    if is_guardrail:
        final_message = response["response"]
        sources = []
        images = []
    else:
        try:
            final_message = response["messages"][-1].content
        except Exception:
            final_message = str(response)
        sources = response.get("sources") or []
        images = response.get("images") or []

    final_message = re.sub(r"<think>.*?</think>", "", final_message, flags=re.DOTALL).strip()

    # Persist both turns together only after the pipeline succeeded
    database.add_message(query.chat_id, "user", query.message)
    database.add_message(query.chat_id, "assistant", final_message)

    return {
        "response": final_message,
        "is_guardrail": is_guardrail,
        "analysis_mode": query.analysis_mode,
        "sources": sources,
        "images": images,
    }
