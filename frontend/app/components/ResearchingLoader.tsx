"use client";

/* ─────────────────────────────────────────
   Researching Loader — Real LangGraph
   Pipeline Progress Card
───────────────────────────────────────── */

import { useState, useEffect, useRef } from "react";
import { MODE_MAP, RESEARCH_STAGES } from "../lib/constants";
import { formatElapsed } from "../lib/utils";
import { useChatContext } from "../context/ChatContext";
import { CheckIcon, CloseIcon } from "./Icons";

export default function ResearchingLoader() {
  const { cancelRequest, researchConfig } = useChatContext();
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = RESEARCH_STAGES[stageIndex];
    if (!stage || stageIndex >= RESEARCH_STAGES.length - 1) return;
    const timer = setTimeout(() => {
      setStageIndex((i) => Math.min(i + 1, RESEARCH_STAGES.length - 1));
    }, stage.durationMs);
    return () => clearTimeout(timer);
  }, [stageIndex]);

  useEffect(() => {
    startRef.current = Date.now();
    const interval = setInterval(() => {
      if (startRef.current !== null) {
        setElapsed(Date.now() - startRef.current);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentStage = RESEARCH_STAGES[stageIndex];
  const modeMeta = MODE_MAP[researchConfig.analysisMode];

  return (
    <div
      className="relative rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-card overflow-hidden no-print animate-rise"
      role="status"
      aria-live="polite"
      aria-label="Research in progress"
    >
      {/* Animated hairline top scan */}
      <div className="h-[2px] w-full bg-[var(--bg-subtle)] overflow-hidden relative">
        <div
          className="absolute inset-y-0 w-1/3 animate-shimmer"
          style={{
            background: `linear-gradient(90deg, transparent, ${modeMeta.colorVar}, transparent)`,
          }}
        />
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: modeMeta.colorVar }}
            />
            <span className="font-serif text-[19px] font-medium text-[var(--ink-primary)]">
              {currentStage.label}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-muted)]">
              {researchConfig.pointCount}p · {researchConfig.depth}
            </span>
            <span className="text-[var(--ink-primary)] tabular-nums">
              {formatElapsed(elapsed)}
            </span>
            <button
              type="button"
              onClick={cancelRequest}
              className="h-6 px-2 rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[var(--danger)] hover:opacity-85 inline-flex items-center gap-1 text-[10.5px] font-medium transition-opacity cursor-pointer"
              aria-label="Abort research"
            >
              <CloseIcon size={11} />
              <span>Abort</span>
            </button>
          </div>
        </div>

        <p className="text-[12.5px] text-[var(--ink-muted)] mb-5">
          {currentStage.detail}
        </p>

        {/* Horizontal 4-Stage Pipeline Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RESEARCH_STAGES.map((stage, i) => {
            const done = i < stageIndex;
            const active = i === stageIndex;
            return (
              <div
                key={stage.id}
                className={`p-2.5 rounded-lg border transition-colors ${
                  active
                    ? "bg-[var(--bg-subtle)] border-[var(--border-strong)]"
                    : "bg-transparent border-[var(--border-subtle)]"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {done ? (
                    <span className="w-4 h-4 rounded-full bg-[var(--mode-news-soft)] text-[var(--mode-news)] flex items-center justify-center shrink-0">
                      <CheckIcon size={10} />
                    </span>
                  ) : (
                    <span
                      className={`font-mono text-[10px] w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                        active
                          ? "border-[var(--ink-primary)] text-[var(--ink-primary)] font-semibold"
                          : "border-[var(--border-subtle)] text-[var(--ink-faint)]"
                      }`}
                    >
                      {i + 1}
                    </span>
                  )}
                  <span
                    className={`font-mono text-[9.5px] uppercase tracking-wider truncate ${
                      done
                        ? "text-[var(--mode-news)]"
                        : active
                        ? "text-[var(--ink-primary)] font-semibold"
                        : "text-[var(--ink-faint)]"
                    }`}
                  >
                    {done ? "Done" : active ? "Running" : "Queued"}
                  </span>
                </div>
                <div
                  className={`text-[11.5px] leading-tight truncate ${
                    active ? "text-[var(--ink-primary)] font-medium" : "text-[var(--ink-muted)]"
                  }`}
                >
                  {stage.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
