/* ─────────────────────────────────────────
   Constants — AETHER Mission Control
───────────────────────────────────────── */

import type { AnalysisMode, ResearchConfig, ResearchDepth, TimeRange } from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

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
  code: string;
  tagline: string;
  description: string;
  reportTitle: string;
  hex: string;
  hex2: string;
  placeholder: string;
  tavilyTopic: string;
};

export const ANALYSIS_MODES: ModeMeta[] = [
  {
    id: "deep_research",
    label: "Deep Research",
    shortLabel: "Research",
    code: "MOD-01",
    tagline: "Primary Literature & Web",
    description: "Deep synthesis across peer-reviewed papers, technical docs, and authoritative sources.",
    reportTitle: "Intelligence Dossier",
    hex: "#60a5fa",
    hex2: "#c4b5fd",
    placeholder: "Deploy a deep investigation into science, technology, or global research…",
    tavilyTopic: "general",
  },
  {
    id: "ai_news",
    label: "AI News Pulse",
    shortLabel: "AI News",
    code: "MOD-02",
    tagline: "Frontier Signal Feed",
    description: "Real-time launches, model benchmarks, open-weights releases, and policy moves.",
    reportTitle: "AI Signal Wire",
    hex: "#a3e635",
    hex2: "#5eead4",
    placeholder: "Track a frontier lab, model release, benchmark jump, or breaking AI news…",
    tavilyTopic: "news",
  },
  {
    id: "market_trends",
    label: "Market Trends",
    shortLabel: "Markets",
    code: "MOD-03",
    tagline: "Capital & Momentum Intel",
    description: "Sector flows, capex forecasts, earnings catalysts, and directional momentum matrix.",
    reportTitle: "Market Momentum Brief",
    hex: "#fde047",
    hex2: "#fb923c",
    placeholder: "Scan semiconductor capex, VC flows, earnings catalysts, or macro momentum…",
    tavilyTopic: "finance",
  },
];

export const MODE_MAP: Record<AnalysisMode, ModeMeta> = {
  deep_research: ANALYSIS_MODES[0],
  ai_news: ANALYSIS_MODES[1],
  market_trends: ANALYSIS_MODES[2],
};

export const DEPTH_OPTIONS: { id: ResearchDepth; label: string; hint: string }[] = [
  { id: "concise", label: "Rapid", hint: "Fast 1–2 sentence core intel" },
  { id: "standard", label: "Balanced", hint: "2–3 sentence structured synthesis" },
  { id: "deep", label: "Exhaustive", hint: "Advanced Tavily crawl + deep breakdown" },
];

export const TIME_RANGE_OPTIONS: { id: TimeRange; label: string; short: string }[] = [
  { id: "day", label: "24 Hours", short: "24H" },
  { id: "week", label: "7 Days", short: "7D" },
  { id: "month", label: "30 Days", short: "30D" },
  { id: "year", label: "1 Year", short: "1Y" },
  { id: "all", label: "All Time", short: "ALL" },
];

export const POINT_COUNT_OPTIONS: (3 | 5 | 7)[] = [3, 5, 7];

export const MODE_SUGGESTIONS: Record<
  AnalysisMode,
  { tag: string; title: string; query: string; focus?: string }[]
> = {
  deep_research: [
    {
      tag: "QUANTUM",
      title: "Fault-tolerant quantum error correction milestones",
      query: "Latest quantum error correction research breakthroughs and fault-tolerant milestones",
      focus: "peer-reviewed papers & hardware",
    },
    {
      tag: "BIOTECH",
      title: "CRISPR in-vivo clinical trial outcomes & safety",
      query: "Recent CRISPR gene editing clinical trial results and regulatory milestones",
      focus: "clinical outcomes",
    },
    {
      tag: "CLIMATE",
      title: "Direct air capture cost curves & grid batteries",
      query: "Direct air carbon capture and next-gen grid battery research updates",
      focus: "cost per ton & efficiency",
    },
    {
      tag: "NEURO",
      title: "Neural implant BCI decoding & human trials",
      query: "Brain computer interface neural implant research progress and clinical trials",
      focus: "human trials & decoding",
    },
  ],
  ai_news: [
    {
      tag: "MODELS",
      title: "Frontier model launches & benchmark shifts",
      query: "Latest major AI model releases, frontier lab announcements, and benchmarks",
      focus: "models & benchmarks",
    },
    {
      tag: "OSS",
      title: "Open-weights LLMs & multi-agent frameworks",
      query: "Latest open-weights LLM releases and multi-agent AI tooling news",
      focus: "open-source AI",
    },
    {
      tag: "POLICY",
      title: "Global AI regulation & safety enforcement",
      query: "Recent AI regulation, EU AI Act enforcement, and frontier safety news",
      focus: "policy & governance",
    },
    {
      tag: "AGENTS",
      title: "AI coding agents & ultra-fast inference chips",
      query: "Latest news on AI coding agents, reasoning models, and inference speedups",
      focus: "developer tools & inference",
    },
  ],
  market_trends: [
    {
      tag: "CHIPS",
      title: "AI semiconductor capex & GPU supply bottlenecks",
      query: "AI semiconductor market trends, GPU capex, and hyperscaler infrastructure spending",
      focus: "capex & supply chain",
    },
    {
      tag: "CAPITAL",
      title: "Global AI startup funding & SaaS multiples",
      query: "Current AI startup funding trends, enterprise software valuations, and tech M&A",
      focus: "VC & enterprise spend",
    },
    {
      tag: "ENERGY",
      title: "Data center power demand & nuclear deals",
      query: "Energy market trends driven by AI data center power demand, nuclear, and renewables",
      focus: "power & utilities",
    },
    {
      tag: "CYBER",
      title: "Enterprise cybersecurity spend & cloud defense",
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

export const PIPELINE_NODES = [
  {
    id: "guardrail",
    code: "N01",
    label: "Guardrail",
    engine: "NeMo Rails",
    desc: "Filters off-topic or unsafe prompts before invoking tools or search credits.",
    durationMs: 2200,
  },
  {
    id: "llm",
    code: "N02",
    label: "Planner",
    engine: "GPT-OSS 120B",
    desc: "Crafts high-signal mode-tuned search queries with timeframe and focus lens.",
    durationMs: 3200,
  },
  {
    id: "tools",
    code: "N03",
    label: "Tavily",
    engine: "Live Search",
    desc: "Queries web, news, or finance index and extracts verified citation URLs.",
    durationMs: 5200,
  },
  {
    id: "image_search",
    code: "N04",
    label: "Visuals",
    engine: "Media Pass",
    desc: "Retrieves corroborating charts, diagrams, and editorial imagery.",
    durationMs: 4000,
  },
  {
    id: "final_llm",
    code: "N05",
    label: "Synthesizer",
    engine: "Bento Brief",
    desc: "Compiles structured findings, impact callouts, and momentum tables.",
    durationMs: 11000,
  },
];
