"use client";

/* ─────────────────────────────────────────
   Outline Inspector — Right rail showing
   clickable dossier TOC, active parameters,
   media gallery & LangGraph pipeline map
───────────────────────────────────────── */

import { useMemo } from "react";
import { useChatContext } from "../context/ChatContext";
import { MODE_MAP, PIPELINE_NODES, TIME_RANGE_OPTIONS } from "../lib/constants";
import { parseDossier } from "../lib/parseDossier";
import {
  ClockIcon,
  FileTextIcon,
  ImageIcon,
  SlidersIcon,
  SparklesIcon,
} from "./Icons";

export default function OutlineInspector() {
  const {
    currentChat,
    inspectorOpen,
    researchConfig,
    setLightboxImage,
    setControlsOpen,
    loading,
  } = useChatContext();

  const latestAssistantMsg = useMemo(() => {
    if (!currentChat) return null;
    for (let i = currentChat.messages.length - 1; i >= 0; i--) {
      if (currentChat.messages[i].role === "assistant") {
        return currentChat.messages[i];
      }
    }
    return null;
  }, [currentChat]);

  const parsed = useMemo(() => {
    if (!latestAssistantMsg) return null;
    return parseDossier(
      latestAssistantMsg.content,
      latestAssistantMsg.id,
      latestAssistantMsg.analysisMode,
      latestAssistantMsg.isGuardrail
    );
  }, [latestAssistantMsg]);

  // Only show inspector when viewing a populated dossier
  if (!inspectorOpen || !currentChat || currentChat.messages.length === 0) {
    return null;
  }

  const modeMeta = MODE_MAP[parsed?.mode ?? researchConfig.analysisMode];
  const timeLabel =
    TIME_RANGE_OPTIONS.find((t) => t.id === researchConfig.timeRange)?.label ?? "Any time";

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <aside
      className="hidden xl:flex w-[276px] shrink-0 h-[calc(100vh-3rem)] border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] flex-col overflow-y-auto scrollbar-thin no-print"
      aria-label="Dossier outline and inspector"
    >
      {/* Dossier Telemetry */}
      {parsed && parsed.kind === "dossier" && (
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              Brief Summary
            </span>
            <span
              className={`px-1.5 py-0.5 rounded border font-mono text-[9.5px] uppercase tracking-wider ${modeMeta.badgeClass}`}
            >
              {modeMeta.shortLabel}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div className="font-mono text-[14px] font-semibold text-[var(--ink-primary)] tabular-nums">
                {parsed.sections.filter((s) => s.kind === "finding").length}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted)] mt-0.5">
                Findings
              </div>
            </div>
            <div className="p-2 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div className="font-mono text-[14px] font-semibold text-[var(--ink-primary)] tabular-nums">
                {parsed.readTimeMin}m
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted)] mt-0.5">
                Read
              </div>
            </div>
            <div className="p-2 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
              <div className="font-mono text-[14px] font-semibold text-[var(--ink-primary)] tabular-nums">
                {parsed.images.length}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-[var(--ink-muted)] mt-0.5">
                Visuals
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table of Contents */}
      {parsed && parsed.sections.length > 0 && (
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 mb-3">
            <FileTextIcon size={12} className="text-[var(--ink-muted)]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              Contents
            </span>
          </div>

          <nav className="space-y-1">
            {parsed.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className="w-full text-left flex items-start gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--bg-subtle)] transition-colors group cursor-pointer"
              >
                <span className="font-mono text-[10px] text-[var(--ink-faint)] group-hover:text-[var(--ink-primary)] tabular-nums mt-0.5 shrink-0">
                  {section.kind === "finding"
                    ? String(section.index).padStart(2, "0")
                    : "◆"}
                </span>
                <span className="text-[12px] leading-snug text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)] line-clamp-2">
                  {section.title}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Extracted Visual References */}
      {parsed && parsed.images.length > 0 && (
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 mb-3">
            <ImageIcon size={12} className="text-[var(--ink-muted)]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              Media References
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {parsed.images.slice(0, 6).map((img) => (
              <button
                key={img.url}
                type="button"
                onClick={() => setLightboxImage(img)}
                className="group relative aspect-[4/3] rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-subtle)] cursor-pointer hover:border-[var(--border-strong)] transition-colors"
                title={img.sectionTitle || img.alt}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  onError={(e) => {
                    (e.currentTarget.parentElement as HTMLElement).style.display = "none";
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Research Parameters */}
      <div className="p-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <SlidersIcon size={12} className="text-[var(--ink-muted)]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
              Active Controls
            </span>
          </div>
          <button
            type="button"
            onClick={() => setControlsOpen(true)}
            className="font-mono text-[10px] text-[var(--mode-research)] hover:underline cursor-pointer"
          >
            Edit
          </button>
        </div>

        <dl className="space-y-2 text-[12px]">
          <div className="flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">Engine</dt>
            <dd className="font-medium text-[var(--ink-primary)]">
              {MODE_MAP[researchConfig.analysisMode].label}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">Depth</dt>
            <dd className="font-mono text-[11px] capitalize text-[var(--ink-primary)]">
              {researchConfig.depth}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">Points</dt>
            <dd className="font-mono text-[11px] text-[var(--ink-primary)]">
              {researchConfig.pointCount} key findings
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[var(--ink-muted)]">Recency</dt>
            <dd className="font-mono text-[11px] text-[var(--ink-primary)] flex items-center gap-1">
              <ClockIcon size={10} className="text-[var(--ink-faint)]" />
              {timeLabel}
            </dd>
          </div>
          {researchConfig.focusArea.trim() && (
            <div className="pt-1.5 border-t border-[var(--border-subtle)]">
              <dt className="text-[10.5px] text-[var(--ink-muted)] mb-1">Focus Lens</dt>
              <dd className="text-[11.5px] px-2 py-1 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-primary)]">
                {researchConfig.focusArea}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* LangGraph Architecture Mini-Map */}
      <div className="p-4 mt-auto">
        <div className="flex items-center gap-1.5 mb-3">
          <SparklesIcon size={12} className="text-[var(--ink-muted)]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
            Agent Pipeline
          </span>
        </div>

        <ol className="space-y-1.5">
          {PIPELINE_NODES.map((node, i) => (
            <li key={node.id} className="flex items-center justify-between gap-2 text-[11.5px]">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    loading
                      ? "bg-[var(--mode-research)] animate-pulse"
                      : "bg-[var(--ink-faint)]"
                  }`}
                  style={loading ? { animationDelay: `${i * 180}ms` } : undefined}
                />
                <span className="text-[var(--ink-secondary)] font-medium truncate">
                  {node.label}
                </span>
              </div>
              <span className="font-mono text-[9.5px] text-[var(--ink-faint)] shrink-0">
                {node.tech}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
