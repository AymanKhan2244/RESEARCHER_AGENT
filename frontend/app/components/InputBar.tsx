"use client";

/* ─────────────────────────────────────────
   Input Bar — Brutalist Command Box
───────────────────────────────────────── */

import { useRef, useEffect } from "react";
import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, MODE_MAP, TIME_RANGE_OPTIONS } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";
import ResearchControls from "./ResearchControls";
import {
  ArrowUpIcon,
  FilterIcon,
  MicroscopeIcon,
  SlidersIcon,
  StopCircleIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

function ModeIcon({ id }: { id: AnalysisMode }) {
  if (id === "ai_news") return <ZapIcon size={12.5} />;
  if (id === "market_trends") return <TrendingUpIcon size={12.5} />;
  return <MicroscopeIcon size={12.5} />;
}

export default function InputBar({
  variant = "docked",
}: {
  variant?: "hero" | "docked";
}) {
  const {
    loading,
    sendMessage,
    cancelRequest,
    researchConfig,
    setAnalysisMode,
    controlsOpen,
    setControlsOpen,
    composerDraft,
    setComposerDraft,
  } = useChatContext();

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      textareaRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, variant === "hero" ? 150 : 120) + "px";
  }, [composerDraft, variant]);

  const modeMeta = MODE_MAP[researchConfig.analysisMode];
  const timeShort =
    TIME_RANGE_OPTIONS.find((t) => t.id === researchConfig.timeRange)?.short ?? "ALL";

  const handleSend = async () => {
    const trimmed = composerDraft.trim();
    if (!trimmed || loading) return;
    setComposerDraft("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    await sendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const isHero = variant === "hero";

  return (
    <div
      className={
        isHero
          ? "w-full flex flex-col"
          : "shrink-0 px-3 sm:px-6 py-3 bg-[#f4eedc] border-t-[3px] border-[#111111] z-20 no-print"
      }
    >
      <div className={isHero ? "w-full" : "w-full max-w-[940px] mx-auto flex flex-col"}>
        {!isHero && <ResearchControls variant="docked" />}

        <div className="nb-card-lg bg-white overflow-hidden">
          <div className={isHero ? "px-4 pt-3.5 pb-2" : "px-3.5 pt-2.5 pb-1.5"}>
            <textarea
              ref={textareaRef}
              rows={isHero ? 2 : 1}
              value={composerDraft}
              onChange={(e) => setComposerDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={modeMeta.placeholder}
              disabled={loading}
              className={`w-full bg-transparent text-[#111111] placeholder:text-[#111111]/40 font-semibold leading-relaxed focus:outline-none resize-none disabled:opacity-50 ${
                isHero ? "text-[16px] min-h-[60px]" : "text-[14.5px] min-h-[28px]"
              }`}
              aria-label="Research query input"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t-[2.5px] border-[#111111] bg-[#f4eedc]">
            {/* Mode Switcher */}
            <div className="inline-flex items-center gap-1.5">
              {ANALYSIS_MODES.map((m) => {
                const active = researchConfig.analysisMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setAnalysisMode(m.id)}
                    className={`nb-btn-sm h-7 px-2.5 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold uppercase cursor-pointer ${
                      active ? "text-[#111111]" : "bg-white text-[#111111]/75 hover:text-[#111111]"
                    }`}
                    style={active ? { backgroundColor: m.hex } : undefined}
                  >
                    <ModeIcon id={m.id} />
                    <span className={isHero ? "inline" : "hidden sm:inline"}>
                      {m.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Controls + Slam Deploy Button */}
            <div className="flex items-center gap-2">
              {researchConfig.focusArea.trim() && (
                <span className="hidden lg:inline-flex items-center gap-1 h-7 px-2 bg-[#c4b5fd] border-2 border-[#111111] text-[#111111] font-mono text-[10px] font-extrabold uppercase max-w-[140px] truncate">
                  <FilterIcon size={10} />
                  <span className="truncate">{researchConfig.focusArea}</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setControlsOpen((p) => !p)}
                className={`nb-btn-sm h-7 px-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase cursor-pointer ${
                  controlsOpen ? "bg-[#111111] text-[#fde047]" : "bg-white text-[#111111]"
                }`}
                aria-expanded={controlsOpen}
              >
                <SlidersIcon size={11} />
                <span className="hidden sm:inline">
                  {researchConfig.pointCount}P · {timeShort} · {researchConfig.depth}
                </span>
                <span className="sm:hidden">SPEC</span>
              </button>

              {loading ? (
                <button
                  type="button"
                  onClick={cancelRequest}
                  className="nb-btn h-8 px-3.5 bg-[#ff6b6b] text-[#111111] inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase cursor-pointer"
                >
                  <StopCircleIcon size={13} />
                  <span>Abort</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={!composerDraft.trim()}
                  className="nb-btn h-8 px-4 text-[#111111] inline-flex items-center gap-1.5 font-display text-[13px] font-bold uppercase cursor-pointer"
                  style={{
                    backgroundColor: composerDraft.trim() ? modeMeta.hex : "#e5e5e5",
                  }}
                >
                  <span className="hidden sm:inline">Deploy</span>
                  <ArrowUpIcon size={15} strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>
        </div>

        {isHero && <ResearchControls variant="hero" />}
      </div>
    </div>
  );
}
