/* ─────────────────────────────────────────
   Constants — Meridian Research Intelligence
───────────────────────────────────────── */

import type { AnalysisMode, ResearchConfig, ResearchDepth, TimeRange } from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const API_CHAT_URL = `${API_BASE}/chat`;

export const DEFAULT_RESEARCH_CONFIG: ResearchConfig = {
  analysisMode: "deep_research",
  depth: "standard",
  pointCount: 5,
  timeRange: "week",
  includeImages: true,
  focusArea: "",
};

export type ModeMeta = {
  id: AnalysisMode;
  label: string;
  shortLabel: string;
  deskName: string;
  reportTitle: string;
  reportSubtitle: string;
  description: string;
  badge: string;
  topicTag: string;
  placeholder: string;
  colorVar: string;
  softVar: string;
  borderVar: string;
  badgeClass: string;
  activeTabClass: string;
  dotClass: string;
};

export const ANALYSIS_MODES: ModeMeta[] = [
  {
    id: "deep_research",
    label: "Deep Research",
    shortLabel: "Research",
    deskName: "Research Desk",
    reportTitle: "Research Dossier",
    reportSubtitle: "Multi-source synthesis across academic, technical, and authoritative sources",
    description: "Academic papers, technical literature, and verified primary-source synthesis.",
    badge: "Academic & Tech",
    topicTag: "Tavily · General",
    placeholder: "Ask a research question, investigate a technology, or request a literature brief…",
    colorVar: "var(--mode-research)",
    softVar: "var(--mode-research-soft)",
    borderVar: "var(--mode-research-border)",
    badgeClass: "text-[var(--mode-research)] bg-[var(--mode-research-soft)] border-[var(--mode-research-border)]",
    activeTabClass: "text-[var(--mode-research)] bg-[var(--mode-research-soft)] border-[var(--mode-research-border)]",
    dotClass: "bg-[var(--mode-research)]",
  },
  {
    id: "ai_news",
    label: "AI News Pulse",
    shortLabel: "AI News",
    deskName: "AI News Desk",
    reportTitle: "AI Intelligence Wire",
    reportSubtitle: "Frontier model releases, open-weights benchmarks, lab moves, and policy shifts",
    description: "Real-time AI model launches, lab breakthroughs, benchmarks, and global regulation.",
    badge: "Live Pulse",
    topicTag: "Tavily · News",
    placeholder: "Track an AI lab, model launch, open-weights release, or today's top AI developments…",
    colorVar: "var(--mode-news)",
    softVar: "var(--mode-news-soft)",
    borderVar: "var(--mode-news-border)",
    badgeClass: "text-[var(--mode-news)] bg-[var(--mode-news-soft)] border-[var(--mode-news-border)]",
    activeTabClass: "text-[var(--mode-news)] bg-[var(--mode-news-soft)] border-[var(--mode-news-border)]",
    dotClass: "bg-[var(--mode-news)]",
  },
  {
    id: "market_trends",
    label: "Market Trends",
    shortLabel: "Markets",
    deskName: "Markets Desk",
    reportTitle: "Market Momentum Brief",
    reportSubtitle: "Capital flows, sector demand shifts, valuations, and directional catalysts",
    description: "Sector momentum, institutional flows, capex catalysts, and macro signals.",
    badge: "Market Intel",
    topicTag: "Tavily · Finance",
    placeholder: "Examine a sector, semiconductor capex, VC funding, or macro market catalysts…",
    colorVar: "var(--mode-market)",
    softVar: "var(--mode-market-soft)",
    borderVar: "var(--mode-market-border)",
    badgeClass: "text-[var(--mode-market)] bg-[var(--mode-market-soft)] border-[var(--mode-market-border)]",
    activeTabClass: "text-[var(--mode-market)] bg-[var(--mode-market-soft)] border-[var(--mode-market-border)]",
    dotClass: "bg-[var(--mode-market)]",
  },
];

export const MODE_MAP: Record<AnalysisMode, ModeMeta> = {
  deep_research: ANALYSIS_MODES[0],
  ai_news: ANALYSIS_MODES[1],
  market_trends: ANALYSIS_MODES[2],
};

export const DEPTH_OPTIONS: { id: ResearchDepth; label: string; hint: string }[] = [
  { id: "concise", label: "Concise", hint: "Tight 1–2 sentence core facts" },
  { id: "standard", label: "Balanced", hint: "2–3 sentence structured synthesis" },
  { id: "deep", label: "Exhaustive", hint: "Advanced search + 3–4 sentence deep analysis" },
];

export const TIME_RANGE_OPTIONS: { id: TimeRange; label: string; short: string }[] = [
  { id: "day", label: "Past 24 hours", short: "24h" },
  { id: "week", label: "Past 7 days", short: "7D" },
  { id: "month", label: "Past 30 days", short: "30D" },
  { id: "year", label: "Past year", short: "1Y" },
  { id: "all", label: "Any time", short: "All" },
];

export const POINT_COUNT_OPTIONS: (3 | 5 | 7)[] = [3, 5, 7];

export const MODE_SUGGESTIONS: Record<
  AnalysisMode,
  { title: string; subtitle: string; query: string; focus?: string }[]
> = {
  deep_research: [
    {
      title: "Quantum error correction milestones",
      subtitle: "Fault-tolerant logical qubits & peer-reviewed breakthroughs",
      query: "Latest quantum error correction research breakthroughs and fault-tolerant milestones",
      focus: "peer-reviewed papers & hardware",
    },
    {
      title: "CRISPR clinical trial outcomes",
      subtitle: "In-vivo editing efficacy, safety signals & FDA progress",
      query: "Recent CRISPR gene editing clinical trial results and regulatory milestones",
      focus: "clinical outcomes",
    },
    {
      title: "Direct air capture & grid storage",
      subtitle: "Cost-per-ton curves and next-generation battery chemistry",
      query: "Direct air carbon capture and next-gen grid battery research updates",
      focus: "cost per ton & efficiency",
    },
    {
      title: "Brain-computer interface progress",
      subtitle: "Neural implant decoding accuracy and human clinical trials",
      query: "Brain computer interface neural implant research progress and clinical trials",
      focus: "human trials & decoding",
    },
  ],
  ai_news: [
    {
      title: "Frontier model releases this week",
      subtitle: "New model families, benchmarks, pricing & capabilities",
      query: "Latest major AI model releases, frontier lab announcements, and benchmarks",
      focus: "models & benchmarks",
    },
    {
      title: "Open-weights & agentic frameworks",
      subtitle: "Community releases, multi-agent runtimes & tooling shifts",
      query: "Latest open-weights LLM releases and multi-agent AI tooling news",
      focus: "open-source AI",
    },
    {
      title: "Global AI regulation & governance",
      subtitle: "EU AI Act enforcement, US policy & frontier safety accords",
      query: "Recent AI regulation, EU AI Act enforcement, and frontier safety news",
      focus: "policy & governance",
    },
    {
      title: "AI coding agents & inference speed",
      subtitle: "Reasoning models, context scaling & hardware breakthroughs",
      query: "Latest news on AI coding agents, reasoning models, and inference speedups",
      focus: "developer tools & inference",
    },
  ],
  market_trends: [
    {
      title: "AI semiconductor & GPU capex",
      subtitle: "Hyperscaler spending, supply constraints & demand forecasts",
      query: "AI semiconductor market trends, GPU capex, and hyperscaler infrastructure spending",
      focus: "capex & supply chain",
    },
    {
      title: "Tech M&A & venture capital flows",
      subtitle: "Enterprise software multiples, mega-rounds & exit activity",
      query: "Current AI startup funding trends, enterprise software valuations, and tech M&A",
      focus: "VC & enterprise spend",
    },
    {
      title: "Data center power & nuclear demand",
      subtitle: "Grid bottlenecks, clean baseload deals & utility momentum",
      query: "Energy market trends driven by AI data center power demand, nuclear, and renewables",
      focus: "power & utilities",
    },
    {
      title: "Enterprise cybersecurity spend",
      subtitle: "Zero-trust consolidation, AI defense & cloud security growth",
      query: "Cybersecurity market growth trends, cloud security adoption, and sector catalysts",
      focus: "enterprise budgets",
    },
  ],
};

export const SUGGESTIONS = [
  ...MODE_SUGGESTIONS.deep_research.slice(0, 2),
  ...MODE_SUGGESTIONS.ai_news.slice(0, 1),
  ...MODE_SUGGESTIONS.market_trends.slice(0, 1),
];

/**
 * Matches the real LangGraph workflow nodes in workflow.py:
 * START -> guardrail -> llm -> tools (Tavily) -> image_search -> final_llm -> END
 */
export const RESEARCH_STAGES = [
  {
    id: "guardrail",
    label: "Guardrail Verification",
    detail: "Validating query policy via NeMo Guardrails",
    durationMs: 2400,
  },
  {
    id: "search",
    label: "Query Planning & Live Search",
    detail: "Dispatching tool-called search across Tavily index",
    durationMs: 7600,
  },
  {
    id: "images",
    label: "Visual Reference Retrieval",
    detail: "Collecting corroborating charts & editorial media",
    durationMs: 4200,
  },
  {
    id: "synthesis",
    label: "Executive Synthesis",
    detail: "Structuring findings, metrics & briefing tables",
    durationMs: 11500,
  },
];

export const PIPELINE_NODES = [
  { id: "guardrail", label: "Guardrail", tech: "NeMo Rails" },
  { id: "llm", label: "Planner", tech: "GPT-OSS 120B" },
  { id: "tools", label: "Web Search", tech: "Tavily API" },
  { id: "image_search", label: "Visuals", tech: "Media Pass" },
  { id: "final_llm", label: "Synthesizer", tech: "Dossier Output" },
];
