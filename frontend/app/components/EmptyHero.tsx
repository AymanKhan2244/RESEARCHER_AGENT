"use client";

/* ─────────────────────────────────────────
   Empty Hero — Editorial Intelligence
   Launchpad with centered Command Composer
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, MODE_SUGGESTIONS } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";
import { formatEditorialToday } from "../lib/utils";
import InputBar from "./InputBar";
import {
  ArrowUpRightIcon,
  MicroscopeIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

function DeskIcon({ id }: { id: AnalysisMode }) {
  if (id === "ai_news") return <ZapIcon size={14} />;
  if (id === "market_trends") return <TrendingUpIcon size={14} />;
  return <MicroscopeIcon size={14} />;
}

export default function EmptyHero() {
  const {
    researchConfig,
    setAnalysisMode,
    updateResearchConfig,
    setComposerDraft,
    sendMessage,
  } = useChatContext();

  const activeMode = researchConfig.analysisMode;
  const suggestions = MODE_SUGGESTIONS[activeMode];
  const todayLabel = formatEditorialToday();

  const runBriefing = (mode: AnalysisMode, query: string, focus: string) => {
    setAnalysisMode(mode);
    const timeRange = mode === "ai_news" ? "day" : "week";
    updateResearchConfig({ analysisMode: mode, timeRange, focusArea: focus });
    void sendMessage(query, { analysisMode: mode, timeRange, focusArea: focus });
  };

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin canvas-texture">
      <div className="min-h-full w-full max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex flex-col justify-center">
        {/* Editorial Masthead Meta */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-3 border-b border-[var(--border-subtle)] animate-rise">
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-muted)]">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--mode-news)]" />
            <span>{todayLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
            <ShieldCheckIcon size={12} className="text-[var(--mode-research)]" />
            <span>NeMo Guardrails · LangGraph · Tavily Live</span>
          </div>
        </div>

        {/* Hero Typography */}
        <div className="mb-7 animate-rise" style={{ animationDelay: "40ms" }}>
          <h1 className="font-serif text-[34px] sm:text-[46px] font-normal leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)] mb-3">
            Turn open questions into{" "}
            <span className="italic text-[var(--mode-research)]">verified</span>{" "}
            intelligence.
          </h1>
          <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed max-w-[620px]">
            Deploy an autonomous multi-step research agent that searches live web,
            finance, and AI news sources — returning structured executive dossiers
            with visual references and momentum snapshots.
          </p>
        </div>

        {/* Focal Command Composer */}
        <div className="mb-7 animate-rise" style={{ animationDelay: "80ms" }}>
          <InputBar variant="hero" />
        </div>

        {/* Intelligence Desks Selector Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-7 animate-rise" style={{ animationDelay: "120ms" }}>
          {ANALYSIS_MODES.map((m) => {
            const selected = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setAnalysisMode(m.id)}
                className={`group text-left p-3.5 rounded-lg border transition-all cursor-pointer ${
                  selected
                    ? "bg-[var(--bg-surface)] border-[var(--border-strong)] shadow-card"
                    : "bg-[var(--bg-surface)]/55 border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] font-medium"
                    style={{ color: m.colorVar }}
                  >
                    <DeskIcon id={m.id} />
                    {m.badge}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full transition-opacity ${
                      selected ? "opacity-100" : "opacity-20 group-hover:opacity-50"
                    }`}
                    style={{ backgroundColor: m.colorVar }}
                  />
                </div>
                <div className="font-serif text-[17px] font-medium text-[var(--ink-primary)] leading-snug">
                  {m.label}
                </div>
                <p className="text-[12px] text-[var(--ink-muted)] mt-1 leading-snug">
                  {m.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Curated Starter Dossiers for Active Desk */}
        <div className="animate-rise" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              Suggested Briefs — {ANALYSIS_MODES.find((m) => m.id === activeMode)?.deskName}
            </span>
            <span className="font-mono text-[10px] text-[var(--ink-faint)] hidden sm:inline">
              Click to populate · Shift-click runs instantly
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[var(--border-subtle)] rounded-lg overflow-hidden bg-[var(--bg-surface)]">
            {suggestions.map((s, idx) => (
              <button
                key={s.query}
                type="button"
                onClick={(e) => {
                  if (s.focus) updateResearchConfig({ focusArea: s.focus });
                  if (e.shiftKey) {
                    void sendMessage(s.query, {
                      analysisMode: activeMode,
                      focusArea: s.focus ?? "",
                    });
                  } else {
                    setComposerDraft(s.query);
                  }
                }}
                className={`group text-left p-3.5 hover:bg-[var(--bg-subtle)] transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                  idx % 2 === 0 ? "sm:border-r border-[var(--border-subtle)]" : ""
                } ${idx < 2 ? "border-b border-[var(--border-subtle)]" : ""} ${
                  idx === 2 ? "border-b sm:border-b-0 border-[var(--border-subtle)]" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[var(--ink-primary)] group-hover:underline underline-offset-4 decoration-[var(--border-strong)]">
                    {s.title}
                  </div>
                  <div className="text-[11.5px] text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                    {s.subtitle}
                  </div>
                </div>
                <ArrowUpRightIcon
                  size={14}
                  className="text-[var(--ink-faint)] group-hover:text-[var(--ink-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 mt-0.5"
                />
              </button>
            ))}
          </div>
        </div>

        {/* One-Click Live Dispatches */}
        <div className="mt-5 flex flex-wrap items-center gap-2 animate-rise" style={{ animationDelay: "200ms" }}>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)] mr-1">
            Instant Dispatch:
          </span>
          <button
            type="button"
            onClick={() =>
              runBriefing(
                "ai_news",
                "What are the most important AI news, frontier model releases, and breakthroughs right now?",
                "models, labs & open-weights"
              )
            }
            className="h-7 px-3 rounded-full border border-[var(--mode-news-border)] bg-[var(--mode-news-soft)] text-[var(--mode-news)] hover:opacity-85 inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-opacity cursor-pointer"
          >
            <ZapIcon size={11.5} />
            <span>Today&apos;s AI News (24h)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              runBriefing(
                "market_trends",
                "Analyze current global tech and AI market trends, capital flows, and sector momentum",
                "sector momentum & catalysts"
              )
            }
            className="h-7 px-3 rounded-full border border-[var(--mode-market-border)] bg-[var(--mode-market-soft)] text-[var(--mode-market)] hover:opacity-85 inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-opacity cursor-pointer"
          >
            <TrendingUpIcon size={11.5} />
            <span>Global Market Pulse (7D)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
