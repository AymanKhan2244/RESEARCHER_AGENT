/* ─────────────────────────────────────────
   Types — Meridian Research Intelligence
───────────────────────────────────────── */

export type AnalysisMode = "deep_research" | "market_trends" | "ai_news";

export type ResearchDepth = "concise" | "standard" | "deep";

export type TimeRange = "day" | "week" | "month" | "year" | "all";

export type ThemeMode = "light" | "dark";

export type BackendStatus = "checking" | "online" | "offline";

export type ResearchConfig = {
  analysisMode: AnalysisMode;
  depth: ResearchDepth;
  pointCount: 3 | 5 | 7;
  timeRange: TimeRange;
  includeImages: boolean;
  focusArea: string;
};

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  analysisMode?: AnalysisMode;
  isGuardrail?: boolean;
  createdAt?: number;
};

export type Chat = {
  id: string;
  title: string;
  messages: Message[];
  created_at: number;
};

export type ApiChatResponse = {
  response: string;
  is_guardrail?: boolean;
  analysis_mode?: AnalysisMode;
};

export type LightboxImage = {
  url: string;
  alt: string;
  sectionTitle?: string;
};
