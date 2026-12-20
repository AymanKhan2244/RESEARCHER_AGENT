"use client";

/* ─────────────────────────────────────────
   Input Bar — Dual-mode Editorial Composer
   ("hero" on launchpad / "docked" in dossier)
───────────────────────────────────────── */

import { useRef, useEffect } from "react";
import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, TIME_RANGE_OPTIONS } from "../lib/constants";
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

  /* Global "/" shortcut focuses the composer when idle */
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

  /* Auto-resize when draft is populated programmatically */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, variant === "hero" ? 160 : 128) + "px";
  }, [composerDraft, variant]);

  const activeModeMeta =
    ANALYSIS_MODES.find((m) => m.id === researchConfig.analysisMode) ??
    ANALYSIS_MODES[0];
  const timeShort =
    TIME_RANGE_OPTIONS.find((t) => t.id === researchConfig.timeRange)?.short ?? "All";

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
          : "shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md px-3 sm:px-6 py-3 z-20 no-print"
      }
    >
      <div className={isHero ? "w-full" : "w-full max-w-[780px] mx-auto flex flex-col"}>
        {!isHero && <ResearchControls variant="docked" />}

        <div className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-composer transition-all focus-within:border-[var(--ink-primary)]/45">
          {/* Input area */}
          <div className={isHero ? "px-4 pt-3.5 pb-2" : "px-3.5 pt-2.5 pb-1.5"}>
            <textarea
              ref={textareaRef}
              rows={isHero ? 2 : 1}
              value={composerDraft}
              onChange={(e) => setComposerDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={activeModeMeta.placeholder}
              disabled={loading}
              className={`w-full bg-transparent text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] leading-relaxed focus:outline-none resize-none disabled:opacity-50 ${
                isHero ? "text-[15.5px] min-h-[58px]" : "text-[14px] min-h-[28px]"
              }`}
              aria-label="Research query input"
            />
          </div>

          {/* Bottom Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 rounded-b-xl">
            {/* Segmented Mode Switcher */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-rail)] border border-[var(--border-subtle)]">
              {ANALYSIS_MODES.map((m) => {
                const active = researchConfig.analysisMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={loading}
                    onClick={() => setAnalysisMode(m.id)}
                    className={`h-7 px-2.5 rounded-md inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-all cursor-pointer border ${
                      active
                        ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border-transparent"
                    }`}
                  >
                    <span className={active ? "" : "opacity-75"} style={active ? { color: m.colorVar } : undefined}>
                      <ModeIcon id={m.id} />
                    </span>
                    <span className={isHero ? "inline" : "hidden sm:inline"}>
                      {m.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Parameter Pill + Focus Tag + Submit */}
            <div className="flex items-center gap-1.5">
              {researchConfig.focusArea.trim() && (
                <span className="hidden md:inline-flex items-center gap-1 h-7 px-2 rounded-md bg-[var(--mode-research-soft)] text-[var(--mode-research)] border border-[var(--mode-research-border)] text-[11px] max-w-[140px] truncate">
                  <FilterIcon size={10} />
                  <span className="truncate">{researchConfig.focusArea}</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setControlsOpen((prev) => !prev)}
                className={`h-7 px-2.5 rounded-md border inline-flex items-center gap-1.5 font-mono text-[10.5px] transition-colors cursor-pointer ${
                  controlsOpen
                    ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)]"
                    : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                }`}
                aria-expanded={controlsOpen}
                aria-label="Toggle investigation parameters"
                title="Adjust depth, point count, recency & focus lens"
              >
                <SlidersIcon size={11.5} />
                <span className="hidden sm:inline">
                  {researchConfig.pointCount}p · {timeShort} · {researchConfig.depth}
                </span>
                <span className="sm:hidden">Tune</span>
              </button>

              {loading ? (
                <button
                  type="button"
                  onClick={cancelRequest}
                  className="h-7 px-3 rounded-md bg-[var(--danger-soft)] border border-[var(--danger-border)] text-[var(--danger)] hover:opacity-90 inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-opacity cursor-pointer"
                  aria-label="Abort research"
                >
                  <StopCircleIcon size={13} />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSend()}
                  disabled={!composerDraft.trim()}
                  className={`h-7 px-3 rounded-md inline-flex items-center gap-1.5 text-[12px] font-medium transition-all ${
                    composerDraft.trim()
                      ? "bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] hover:opacity-90 active:scale-[0.98] cursor-pointer"
                      : "bg-[var(--bg-hover)] text-[var(--ink-faint)] cursor-not-allowed"
                  }`}
                  aria-label="Launch investigation"
                >
                  <span className="hidden sm:inline">Investigate</span>
                  <ArrowUpIcon size={13} />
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
