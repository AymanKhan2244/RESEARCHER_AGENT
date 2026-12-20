"use client";

/* ─────────────────────────────────────────
   Research Controls — Brutalist Spec Panel
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import {
  ANALYSIS_MODES,
  DEPTH_OPTIONS,
  POINT_COUNT_OPTIONS,
  TIME_RANGE_OPTIONS,
} from "../lib/constants";
import { CloseIcon, ImageIcon, RotateCcwIcon, SlidersIcon } from "./Icons";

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
      className={`nb-card w-full bg-[#fffbf0] overflow-hidden animate-rise ${
        variant === "hero" ? "mt-3" : "mb-3"
      }`}
    >
      <div className="px-4 py-2.5 bg-[#111111] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersIcon size={14} className="text-[#fde047]" />
          <span className="font-mono text-[11px] font-extrabold uppercase tracking-[0.1em]">
            Control Matrix
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetResearchConfig}
            className="h-6 px-2 bg-[#fffbf0] text-[#111111] border-2 border-[#111111] font-mono text-[9.5px] font-extrabold uppercase inline-flex items-center gap-1 hover:bg-[#fde047] cursor-pointer"
          >
            <RotateCcwIcon size={10} />
            Reset
          </button>
          <button
            type="button"
            onClick={() => setControlsOpen(false)}
            className="w-6 h-6 bg-[#ff6b6b] text-[#111111] border-2 border-[#111111] flex items-center justify-center hover:brightness-110 cursor-pointer"
            aria-label="Close controls"
          >
            <CloseIcon size={12} />
          </button>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
            Engine Mode
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {ANALYSIS_MODES.map((m) => {
              const active = researchConfig.analysisMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAnalysisMode(m.id)}
                  className={`nb-btn-sm h-8 px-2 font-mono text-[10.5px] font-extrabold uppercase cursor-pointer ${
                    active ? "text-[#111111]" : "bg-white text-[#111111]"
                  }`}
                  style={active ? { backgroundColor: m.hex } : undefined}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
            Crawl Depth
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
                  className={`nb-btn-sm h-8 px-2 font-mono text-[10.5px] font-extrabold uppercase cursor-pointer ${
                    active ? "bg-[#111111] text-[#fde047]" : "bg-white text-[#111111]"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
            Count &amp; Img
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
                    className={`nb-btn-sm h-8 font-mono text-[11.5px] font-extrabold cursor-pointer ${
                      active ? "bg-[#a3e635] text-[#111111]" : "bg-white text-[#111111]"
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
                updateResearchConfig({ includeImages: !researchConfig.includeImages })
              }
              className={`nb-btn-sm w-9 h-8 flex items-center justify-center cursor-pointer ${
                researchConfig.includeImages
                  ? "bg-[#c4b5fd] text-[#111111]"
                  : "bg-white text-[#111111]/40"
              }`}
              title={researchConfig.includeImages ? "Visuals ON" : "Visuals OFF"}
            >
              <ImageIcon size={14} />
            </button>
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
            Time Horizon
          </span>
          <div className="flex flex-wrap gap-1.5">
            {TIME_RANGE_OPTIONS.map((t) => {
              const active = researchConfig.timeRange === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateResearchConfig({ timeRange: t.id })}
                  className={`nb-btn-sm h-7 px-2.5 font-mono text-[10px] font-extrabold uppercase cursor-pointer ${
                    active ? "bg-[#fde047] text-[#111111]" : "bg-white text-[#111111]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col gap-1.5">
          <label
            htmlFor={`nb-focus-${variant}`}
            className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]"
          >
            Focus Lens (Optional)
          </label>
          <input
            id={`nb-focus-${variant}`}
            type="text"
            value={researchConfig.focusArea}
            onChange={(e) => updateResearchConfig({ focusArea: e.target.value })}
            placeholder="benchmarks, capex, regulations, clinical trials…"
            className="w-full h-8 px-2.5 bg-white border-2 border-[#111111] shadow-[2px_2px_0_#111] text-[12px] font-semibold text-[#111111] placeholder:text-[#111111]/40 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
