"use client";

/* ─────────────────────────────────────────
   Empty Hero — Neo-Brutalist Launchpad
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, MODE_MAP, MODE_SUGGESTIONS } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";
import InputBar from "./InputBar";
import PipelineVisualizer from "./PipelineVisualizer";
import {
  ArrowUpRightIcon,
  MicroscopeIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

function ModeIcon({ id }: { id: AnalysisMode }) {
  if (id === "ai_news") return <ZapIcon size={17} />;
  if (id === "market_trends") return <TrendingUpIcon size={17} />;
  return <MicroscopeIcon size={17} />;
}

const STICKER_COLORS = ["#60a5fa", "#a3e635", "#fde047", "#c4b5fd"];

export default function EmptyHero() {
  const {
    researchConfig,
    setAnalysisMode,
    updateResearchConfig,
    setComposerDraft,
    sendMessage,
    backendInfo,
    setBackendModalOpen,
  } = useChatContext();

  const activeMode = researchConfig.analysisMode;
  const modeMeta = MODE_MAP[activeMode];
  const suggestions = MODE_SUGGESTIONS[activeMode];

  const runDispatch = (mode: AnalysisMode, query: string, focus: string) => {
    setAnalysisMode(mode);
    const timeRange = mode === "ai_news" ? "day" : "week";
    updateResearchConfig({ analysisMode: mode, timeRange, focusArea: focus });
    void sendMessage(query, { analysisMode: mode, timeRange, focusArea: focus });
  };

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin nb-grid-bg">
      <div className="w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Legacy Backend Warning Stamp */}
        {backendInfo.status === "online" && backendInfo.version === "v1-legacy" && (
          <div className="nb-card bg-[#fde047] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 animate-rise">
            <div className="text-[12.5px] font-bold text-[#111111]">
              <span className="inline-block px-1.5 py-0.5 bg-[#111111] text-[#fde047] font-mono text-[10px] mr-2">
                WARN
              </span>
              Connected to legacy v1 backend — deploy the updated local <code className="font-mono bg-white px-1 border border-[#111111]">main.py</code> to unlock citations &amp; modes.
            </div>
            <button
              type="button"
              onClick={() => setBackendModalOpen(true)}
              className="nb-btn-sm h-7 px-2.5 bg-white font-mono text-[10px] font-extrabold uppercase text-[#111111] cursor-pointer"
            >
              Inspect →
            </button>
          </div>
        )}

        {/* Top Asymmetric Launchpad Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between gap-5 animate-rise">
            <div>
              {/* Sticker Badge Strip */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-block px-2.5 py-1 bg-[#111111] text-[#fde047] font-mono text-[10.5px] font-extrabold uppercase tracking-[0.1em] -rotate-1 border-2 border-[#111111]">
                  ★ Autonomous Research Machine
                </span>
                <span className="inline-block px-2.5 py-1 bg-[#a3e635] text-[#111111] font-mono text-[10.5px] font-extrabold uppercase border-2 border-[#111111] shadow-[2px_2px_0_#111] rotate-1">
                  v2.0
                </span>
              </div>

              {/* Bold Brutalist Headline */}
              <h1 className="font-display text-[42px] sm:text-[60px] font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#111111] mb-4">
                Kill the noise.
                <br />
                <span
                  className="inline-block px-3 py-0.5 mt-1 border-[3px] border-[#111111] shadow-[6px_6px_0_#111] -rotate-[0.8deg]"
                  style={{ backgroundColor: modeMeta.hex }}
                >
                  Ship raw intel.
                </span>
              </h1>

              <p className="text-[15px] sm:text-[16px] font-semibold text-[#111111]/80 leading-snug max-w-[580px]">
                Multi-step LangGraph research agent hitting live web, AI launches, and financial
                markets — forged into punchy Bento intelligence briefs with zero fluff.
              </p>
            </div>

            {/* Hero Command Box */}
            <InputBar variant="hero" />

            {/* One-Click Dispatch Stickers */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#111111]">
                Quick Fire →
              </span>
              <button
                type="button"
                onClick={() =>
                  runDispatch(
                    "ai_news",
                    "What are the most important AI news, frontier model releases, and breakthroughs right now?",
                    "models, labs & open-weights"
                  )
                }
                className="nb-btn-sm h-8 px-3 bg-[#a3e635] text-[#111111] font-mono text-[11px] font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ZapIcon size={13} />
                Today&apos;s AI Wire
              </button>
              <button
                type="button"
                onClick={() =>
                  runDispatch(
                    "market_trends",
                    "Analyze current global tech and AI market trends, capital flows, and sector momentum",
                    "sector momentum & catalysts"
                  )
                }
                className="nb-btn-sm h-8 px-3 bg-[#fde047] text-[#111111] font-mono text-[11px] font-extrabold uppercase inline-flex items-center gap-1.5 cursor-pointer"
              >
                <TrendingUpIcon size={13} />
                Market Pulse 7D
              </button>
            </div>
          </div>

          {/* Right: 5-Node Brutalist Graph */}
          <div className="lg:col-span-4 animate-rise" style={{ animationDelay: "60ms" }}>
            <PipelineVisualizer />
          </div>
        </div>

        {/* 3 Engine Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-rise" style={{ animationDelay: "100ms" }}>
          {ANALYSIS_MODES.map((m) => {
            const active = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setAnalysisMode(m.id)}
                className={`nb-card-interactive p-4 text-left cursor-pointer ${
                  active ? "-translate-x-0.5 -translate-y-0.5 shadow-[7px_7px_0_#111]" : "bg-white"
                }`}
                style={active ? { backgroundColor: m.hex } : undefined}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="w-10 h-10 border-2 border-[#111111] flex items-center justify-center text-[#111111] shadow-[2px_2px_0_#111]"
                    style={{ backgroundColor: active ? "#ffffff" : m.hex }}
                  >
                    <ModeIcon id={m.id} />
                  </span>
                  <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 bg-[#111111] text-white">
                    {m.code}
                  </span>
                </div>
                <h2 className="font-display text-[20px] font-bold uppercase tracking-tight text-[#111111]">
                  {m.label}
                </h2>
                <p className="text-[12.5px] font-semibold text-[#111111]/80 mt-1 leading-snug">
                  {m.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Suggested Missions */}
        <div className="animate-rise" style={{ animationDelay: "140ms" }}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-block px-2.5 py-1 bg-[#111111] text-white font-mono text-[10.5px] font-extrabold uppercase tracking-[0.1em]">
              Starter Missions // {modeMeta.shortLabel}
            </span>
            <span className="font-mono text-[10px] font-bold text-[#111111]/60 uppercase hidden sm:inline">
              Click = Load · Shift+Click = Fire Now
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
                className="nb-card-interactive p-3.5 text-left flex flex-col justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className="font-mono text-[9.5px] font-extrabold uppercase px-1.5 py-0.5 border-2 border-[#111111] text-[#111111]"
                    style={{ backgroundColor: STICKER_COLORS[idx % STICKER_COLORS.length] }}
                  >
                    {s.tag}
                  </span>
                  <ArrowUpRightIcon
                    size={16}
                    strokeWidth={2.5}
                    className="text-[#111111] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </div>
                <div className="font-display text-[14.5px] font-bold leading-snug text-[#111111]">
                  {s.title}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
