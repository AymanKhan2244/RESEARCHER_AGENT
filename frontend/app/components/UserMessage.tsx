"use client";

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
    <div className="pt-2 animate-rise">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="px-2 py-0.5 bg-[#111111] text-white font-mono text-[9.5px] font-extrabold uppercase tracking-[0.1em]">
          Query
        </span>
        {modeMeta && (
          <span
            className="px-2 py-0.5 border-2 border-[#111111] font-mono text-[9.5px] font-extrabold uppercase text-[#111111]"
            style={{ backgroundColor: modeMeta.hex }}
          >
            {modeMeta.label}
          </span>
        )}
      </div>
      <h2 className="font-display text-[24px] sm:text-[28px] font-bold uppercase tracking-[-0.03em] leading-[1.12] text-[#111111]">
        {content}
      </h2>
    </div>
  );
}
