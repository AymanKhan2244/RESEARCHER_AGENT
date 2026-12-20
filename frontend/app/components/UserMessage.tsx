"use client";

/* ─────────────────────────────────────────
   User Message — Editorial Research Prompt
   Header (no generic chat bubbles)
───────────────────────────────────────── */

import { MODE_MAP } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";

export default function UserMessage({
  content,
  analysisMode,
}: {
  content: string;
  analysisMode?: AnalysisMode;
}) {
  const modeMeta = analysisMode ? MODE_MAP[analysisMode] : null;

  return (
    <div className="pt-2 pb-1 animate-rise">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] font-medium text-[var(--ink-faint)]">
          Research Brief
        </span>
        {modeMeta && (
          <>
            <span className="text-[var(--border-strong)]">·</span>
            <span
              className="font-mono text-[10px] uppercase tracking-[0.08em] font-medium"
              style={{ color: modeMeta.colorVar }}
            >
              {modeMeta.deskName}
            </span>
          </>
        )}
      </div>

      <h2 className="font-serif text-[23px] sm:text-[26px] font-normal leading-[1.24] tracking-[-0.02em] text-[var(--ink-primary)]">
        {content}
      </h2>
    </div>
  );
}
