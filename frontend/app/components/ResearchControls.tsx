"use client";

/* ─────────────────────────────────────────
   Research Controls — Precision Parameter
   Studio matching backend Query schema
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import {
  ANALYSIS_MODES,
  DEPTH_OPTIONS,
  POINT_COUNT_OPTIONS,
  TIME_RANGE_OPTIONS,
} from "../lib/constants";
import {
  CloseIcon,
  ImageIcon,
  RotateCcwIcon,
  SlidersIcon,
} from "./Icons";

export default function ResearchControls({
  variant = "docked",
}: {
  variant?: "hero" | "docked";
}) {
  const {
    researchConfig,
    controlsOpen,
    setControlsOpen,
    setAnalysisMode,
    updateResearchConfig,
    resetResearchConfig,
  } = useChatContext();

  if (!controlsOpen) return null;

  return (
    <div
      className={`w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-popover p-4 animate-rise ${
        variant === "hero" ? "mt-2.5" : "mb-2.5"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <SlidersIcon size={14} className="text-[var(--ink-primary)]" />
          <span className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
            Investigation Parameters
          </span>
          <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--ink-muted)] border border-[var(--border-subtle)]">
            LangGraph Scoped
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={resetResearchConfig}
            className="h-7 px-2 rounded-md inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
          >
            <RotateCcwIcon size={11} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setControlsOpen(false)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
            aria-label="Close parameters"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Analysis Engine */}
        <div className="md:col-span-5 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Analysis Engine
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {ANALYSIS_MODES.map((m) => {
              const active = researchConfig.analysisMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAnalysisMode(m.id)}
                  className={`h-8 px-2 rounded-md border text-[11.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? m.activeTabClass
                      : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Depth */}
        <div className="md:col-span-4 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Synthesis Depth
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {DEPTH_OPTIONS.map((d) => {
              const active = researchConfig.depth === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => updateResearchConfig({ depth: d.id })}
                  title={d.hint}
                  className={`h-8 px-2 rounded-md border text-[11.5px] transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium"
                      : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Findings Count & Visuals */}
        <div className="md:col-span-3 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Findings &amp; Media
          </span>
          <div className="flex items-center gap-1.5">
            <div className="grid grid-cols-3 gap-1 flex-1">
              {POINT_COUNT_OPTIONS.map((count) => {
                const active = researchConfig.pointCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => updateResearchConfig({ pointCount: count })}
                    className={`h-8 rounded-md border font-mono text-[11.5px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold"
                        : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() =>
                updateResearchConfig({
                  includeImages: !researchConfig.includeImages,
                })
              }
              title={
                researchConfig.includeImages
                  ? "Visual references enabled"
                  : "Text-only briefing mode"
              }
              className={`w-9 h-8 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                researchConfig.includeImages
                  ? "bg-[var(--mode-research-soft)] border-[var(--mode-research-border)] text-[var(--mode-research)]"
                  : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-faint)]"
              }`}
              aria-label="Toggle related images"
              aria-pressed={researchConfig.includeImages}
            >
              <ImageIcon size={14} />
            </button>
          </div>
        </div>

        {/* Time Range */}
        <div className="md:col-span-6 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Recency Window
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TIME_RANGE_OPTIONS.map((t) => {
              const active = researchConfig.timeRange === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateResearchConfig({ timeRange: t.id })}
                  className={`h-7 px-2.5 rounded-md border text-[11.5px] transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-medium"
                      : "bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Focus Angle */}
        <div className="md:col-span-6 flex flex-col gap-1.5">
          <label
            htmlFor={`focus-lens-${variant}`}
            className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]"
          >
            Focus Lens (Optional)
          </label>
          <input
            id={`focus-lens-${variant}`}
            type="text"
            value={researchConfig.focusArea}
            onChange={(e) =>
              updateResearchConfig({ focusArea: e.target.value })
            }
            placeholder="e.g. benchmarks, capex, regulations, clinical trials…"
            className="w-full h-7 px-2.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[12px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--border-strong)]"
          />
        </div>
      </div>
    </div>
  );
}
