"use client";

/* ─────────────────────────────────────────
   Neo-Brutalist 5-Node LangGraph Visualizer
───────────────────────────────────────── */

import { useState } from "react";
import { MODE_MAP, PIPELINE_NODES } from "../lib/constants";
import { useChatContext } from "../context/ChatContext";
import { CpuIcon, GlobeIcon, ImageIcon, ShieldCheckIcon, SparklesIcon } from "./Icons";

function NodeIcon({ id }: { id: string }) {
  if (id === "guardrail") return <ShieldCheckIcon size={15} />;
  if (id === "llm") return <CpuIcon size={15} />;
  if (id === "tools") return <GlobeIcon size={15} />;
  if (id === "image_search") return <ImageIcon size={15} />;
  return <SparklesIcon size={15} />;
}

export default function PipelineVisualizer() {
  const { researchConfig, loading } = useChatContext();
  const [selectedId, setSelectedId] = useState<string>("tools");
  const modeMeta = MODE_MAP[researchConfig.analysisMode];
  const selected = PIPELINE_NODES.find((n) => n.id === selectedId) ?? PIPELINE_NODES[2];

  return (
    <div className="nb-card h-full flex flex-col overflow-hidden bg-white">
      {/* Header Bar */}
      <div
        className="px-4 py-3 border-b-[2.5px] border-[#111111] flex items-center justify-between gap-2"
        style={{ backgroundColor: modeMeta.hex }}
      >
        <div>
          <div className="font-mono text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#111111]/75">
            GRAPH.PY
          </div>
          <div className="font-display text-[16px] font-bold uppercase tracking-tight text-[#111111] leading-none mt-0.5">
            5-Node Pipeline
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#111111] text-[#fffbf0] font-mono text-[9.5px] font-extrabold uppercase">
          <span
            className={`w-2 h-2 ${loading ? "animate-blink" : ""}`}
            style={{ backgroundColor: loading ? "#a3e635" : modeMeta.hex }}
          />
          {loading ? "LIVE" : "READY"}
        </span>
      </div>

      {/* Node Stack */}
      <div className="p-3.5 flex-1 flex flex-col gap-2 relative bg-[#fffbf0]">
        {PIPELINE_NODES.map((node, i) => {
          const isSelected = node.id === selected.id;
          return (
            <div key={node.id} className="relative">
              <button
                type="button"
                onMouseEnter={() => setSelectedId(node.id)}
                onClick={() => setSelectedId(node.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 border-2 border-[#111111] text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#111111] text-white shadow-[3px_3px_0_var(--accent)] -translate-x-0.5 -translate-y-0.5"
                    : "bg-white text-[#111111] hover:bg-[#f4eedc]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 border-2 border-[#111111] flex items-center justify-center shrink-0 text-[#111111]"
                    style={{ backgroundColor: isSelected ? modeMeta.hex : "#f4eedc" }}
                  >
                    <NodeIcon id={node.id} />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-[13px] font-bold uppercase truncate leading-tight">
                      {node.label}
                    </div>
                    <div
                      className={`font-mono text-[9.5px] font-bold truncate ${
                        isSelected ? "text-white/70" : "text-[#5a5a55]"
                      }`}
                    >
                      {node.id === "tools" ? `TAVILY · ${modeMeta.tavilyTopic.toUpperCase()}` : node.engine.toUpperCase()}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-[10px] font-extrabold shrink-0 px-1.5 py-0.5 ${
                    isSelected ? "bg-white text-[#111111]" : "bg-[#111111] text-white"
                  }`}
                >
                  {node.code}
                </span>
              </button>
              {i < PIPELINE_NODES.length - 1 && (
                <div className="ml-6 h-2 w-[3px] bg-[#111111]" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {/* Inspector Readout */}
      <div className="p-3.5 border-t-[2.5px] border-[#111111] bg-white">
        <div className="flex items-center justify-between mb-1">
          <span
            className="font-mono text-[10px] font-extrabold uppercase px-1.5 py-0.5 border-2 border-[#111111] text-[#111111]"
            style={{ backgroundColor: modeMeta.hex }}
          >
            {selected.code}: {selected.label}
          </span>
          <span className="font-mono text-[9.5px] font-bold text-[#5a5a55] uppercase">
            {selected.engine}
          </span>
        </div>
        <p className="text-[12px] font-medium text-[#111111] leading-snug mt-1.5 min-h-[32px]">
          {selected.desc}
        </p>
      </div>
    </div>
  );
}
