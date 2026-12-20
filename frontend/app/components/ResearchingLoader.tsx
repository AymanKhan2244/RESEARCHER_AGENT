"use client";

import { useState, useEffect, useRef } from "react";
import { MODE_MAP, PIPELINE_NODES } from "../lib/constants";
import { formatElapsed } from "../lib/utils";
import { useChatContext } from "../context/ChatContext";
import { CheckIcon, CloseIcon } from "./Icons";

export default function ResearchingLoader() {
  const { cancelRequest, researchConfig } = useChatContext();
  const [stageIndex, setStageIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = PIPELINE_NODES[stageIndex];
    if (!stage || stageIndex >= PIPELINE_NODES.length - 1) return;
    const t = setTimeout(() => {
      setStageIndex((i) => Math.min(i + 1, PIPELINE_NODES.length - 1));
    }, stage.durationMs);
    return () => clearTimeout(t);
  }, [stageIndex]);

  useEffect(() => {
    startRef.current = Date.now();
    const interval = setInterval(() => {
      if (startRef.current !== null) {
        setElapsed(Date.now() - startRef.current);
      }
    }, 250);
    return () => clearInterval(interval);
  }, []);

  const current = PIPELINE_NODES[stageIndex];
  const modeMeta = MODE_MAP[researchConfig.analysisMode];

  return (
    <div className="nb-card-lg bg-white overflow-hidden animate-rise no-print" role="status" aria-live="polite">
      {/* Hard Progress Scan Bar */}
      <div className="h-3 w-full bg-[#111111] border-b-[2.5px] border-[#111111] overflow-hidden relative">
        <div
          className="absolute inset-y-0 w-1/3 animate-beam"
          style={{ backgroundColor: modeMeta.hex }}
        />
      </div>

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-display text-[20px] font-bold uppercase text-[#111111]">
              <span
                className="w-3 h-3 border-2 border-[#111111] animate-blink"
                style={{ backgroundColor: modeMeta.hex }}
              />
              {current.label} {`//`} {current.engine}
            </div>
            <div className="text-[12.5px] font-semibold text-[#5a5a55] mt-0.5">
              {current.desc}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-[#111111] text-[#fde047] font-mono text-[11px] font-extrabold tabular-nums">
              {formatElapsed(elapsed)}
            </span>
            <button
              type="button"
              onClick={cancelRequest}
              className="nb-btn-sm h-7 px-2.5 bg-[#ff6b6b] text-[#111111] inline-flex items-center gap-1 font-mono text-[10.5px] font-extrabold uppercase cursor-pointer"
            >
              <CloseIcon size={11} />
              Abort
            </button>
          </div>
        </div>

        {/* 5-Node Progress Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PIPELINE_NODES.map((node, i) => {
            const done = i < stageIndex;
            const active = i === stageIndex;
            return (
              <div
                key={node.id}
                className={`p-2.5 border-2 border-[#111111] ${
                  active
                    ? "shadow-[3px_3px_0_#111] -translate-x-0.5 -translate-y-0.5"
                    : done
                    ? "bg-[#a3e635]"
                    : "bg-[#f4eedc]"
                }`}
                style={active ? { backgroundColor: modeMeta.hex } : undefined}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[9.5px] font-extrabold text-[#111111]">
                    {node.code}
                  </span>
                  {done && <CheckIcon size={12} className="text-[#111111]" />}
                  {active && <span className="w-2 h-2 bg-[#111111] animate-blink" />}
                </div>
                <div className="font-display text-[12.5px] font-bold uppercase text-[#111111] truncate">
                  {node.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
