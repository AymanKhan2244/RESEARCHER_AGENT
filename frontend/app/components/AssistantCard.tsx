"use client";

/* ─────────────────────────────────────────
   Assistant Card — Editorial Dossier Report
   Parses structured Markdown into numbered
   findings, impact callouts, media frames,
   momentum tables & reader/source modes
───────────────────────────────────────── */

import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useChatContext } from "../context/ChatContext";
import { MODE_MAP } from "../lib/constants";
import {
  getTrendDirectionStyle,
  parseDossier,
  type DossierSection,
} from "../lib/parseDossier";
import type { AnalysisMode, LightboxImage } from "../lib/types";
import { downloadMarkdown } from "../lib/utils";
import {
  BookOpenIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  MicroscopeIcon,
  PrinterIcon,
  ShieldAlertIcon,
  SparklesIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

function ModeIcon({ id }: { id: AnalysisMode }) {
  if (id === "ai_news") return <ZapIcon size={13} />;
  if (id === "market_trends") return <TrendingUpIcon size={13} />;
  return <MicroscopeIcon size={13} />;
}

/** Recursively extract plain text from ReactMarkdown children for table pill detection */
function nodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return nodeText((node as { props?: { children?: React.ReactNode } }).props?.children);
  }
  return "";
}

function MediaFrame({
  image,
  onOpen,
}: {
  image: LightboxImage;
  onOpen: (img: LightboxImage) => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <figure className="mt-4 group">
      <button
        type="button"
        onClick={() => onOpen(image)}
        className="relative block w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] cursor-zoom-in text-left"
        title="Click to inspect image"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.url}
          alt={image.alt}
          className="w-full max-h-[280px] object-cover transition-transform duration-500 group-hover:scale-[1.015]"
          loading="lazy"
          onError={() => setFailed(true)}
        />
        <span className="absolute right-2.5 bottom-2.5 h-7 px-2 rounded-md bg-[var(--bg-surface)]/90 backdrop-blur-sm border border-[var(--border-subtle)] text-[var(--ink-primary)] font-mono text-[10px] inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity no-print">
          <ExpandIcon size={11} />
          <span>Expand</span>
        </span>
      </button>
    </figure>
  );
}

function SectionMarkdown({
  content,
  enhanceDirection = false,
}: {
  content: string;
  enhanceDirection?: boolean;
}) {
  return (
    <div className="dossier-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          td: ({ children }) => {
            if (enhanceDirection) {
              const raw = nodeText(children);
              const badge = getTrendDirectionStyle(raw);
              if (badge && raw.length <= 28) {
                return (
                  <td>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[10.5px] font-medium whitespace-nowrap ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                );
              }
            }
            return <td>{children}</td>;
          },
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function FindingBlock({
  section,
  accentColor,
  softColor,
  borderColor,
  onOpenImage,
}: {
  section: DossierSection;
  accentColor: string;
  softColor: string;
  borderColor: string;
  onOpenImage: (img: LightboxImage) => void;
}) {
  if (section.kind === "snapshot") {
    return (
      <section
        id={section.id}
        className="scroll-mt-20 mt-7 pt-6 border-t border-[var(--border-subtle)] print-finding"
      >
        <div className="flex items-center gap-2 mb-3">
          <TrendingUpIcon size={14} className="text-[var(--mode-market)]" />
          <h3 className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-[var(--ink-primary)]">
            {section.title}
          </h3>
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-3 sm:p-4 overflow-x-auto">
          <SectionMarkdown content={section.body} enhanceDirection />
        </div>
      </section>
    );
  }

  if (section.kind === "takeaway") {
    return (
      <section
        id={section.id}
        className="scroll-mt-20 mt-7 rounded-lg p-4 sm:p-5 border print-finding"
        style={{ backgroundColor: softColor, borderColor }}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <SparklesIcon size={14} style={{ color: accentColor }} />
          <h3
            className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold"
            style={{ color: accentColor }}
          >
            {section.title}
          </h3>
        </div>
        <SectionMarkdown content={section.body} />
      </section>
    );
  }

  return (
    <section
      id={section.id}
      className="scroll-mt-20 py-5 border-b border-[var(--border-subtle)] last:border-b-0 print-finding"
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        {/* Editorial Index Number */}
        <span
          className="font-mono text-[12px] font-semibold tabular-nums pt-1 w-7 shrink-0 select-none"
          style={{ color: accentColor }}
        >
          {String(section.index).padStart(2, "0")}
        </span>

        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-[20px] sm:text-[22px] font-medium leading-[1.24] tracking-[-0.015em] text-[var(--ink-primary)] mb-2.5">
            {section.title}
          </h3>

          <SectionMarkdown content={section.body} />

          {section.calloutLabel && section.calloutText && (
            <div
              className="mt-3.5 pl-3.5 pr-3 py-2.5 rounded-r-md border-l-2 bg-[var(--bg-subtle)]/75"
              style={{ borderLeftColor: accentColor }}
            >
              <span
                className="font-mono text-[9.5px] uppercase tracking-[0.1em] font-semibold block mb-1"
                style={{ color: accentColor }}
              >
                {section.calloutLabel}
              </span>
              <p className="text-[13px] leading-relaxed text-[var(--ink-primary)]">
                {section.calloutText.replace(/\*\*/g, "")}
              </p>
            </div>
          )}

          {section.images.map((img) => (
            <MediaFrame key={img.url} image={img} onOpen={onOpenImage} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AssistantCard({
  id,
  content,
  analysisMode,
  isGuardrail,
  sourceQuery,
  isLatest,
}: {
  id: string;
  content: string;
  analysisMode?: AnalysisMode;
  isGuardrail?: boolean;
  sourceQuery?: string;
  isLatest?: boolean;
}) {
  const { showToast, setLightboxImage, sendMessage, loading } = useChatContext();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"reader" | "raw">("reader");

  const parsed = useMemo(
    () => parseDossier(content, id, analysisMode, isGuardrail),
    [content, id, analysisMode, isGuardrail]
  );

  const modeMeta = MODE_MAP[parsed.mode];

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      showToast("Markdown copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadMarkdown(content, `meridian-${parsed.mode}-${stamp}.md`);
    showToast("Exported dossier as Markdown");
  };

  /* Guardrail Notice */
  if (parsed.kind === "guardrail") {
    return (
      <div className="rounded-lg border border-[var(--mode-market-border)] bg-[var(--mode-market-soft)] p-4 animate-rise">
        <div className="flex items-start gap-3">
          <ShieldAlertIcon size={18} className="text-[var(--mode-market)] mt-0.5 shrink-0" />
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] font-semibold text-[var(--mode-market)] mb-1">
              NeMo Guardrail Policy Notice
            </div>
            <SectionMarkdown content={content} />
          </div>
        </div>
      </div>
    );
  }

  /* Error / Cancelled Notice */
  if (parsed.kind === "error") {
    return (
      <div className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-soft)] p-4 animate-rise">
        <div className="flex items-start gap-3">
          <ShieldAlertIcon size={18} className="text-[var(--danger)] mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <SectionMarkdown content={content} />
          </div>
        </div>
      </div>
    );
  }

  const followUps =
    isLatest && sourceQuery
      ? [
          {
            label: "Exhaustive deep-dive",
            mode: "deep_research" as AnalysisMode,
            depth: "deep" as const,
            query: `Go deeper on the technical evidence, primary sources, and key trade-offs for: ${sourceQuery}`,
          },
          {
            label: "Market impact check",
            mode: "market_trends" as AnalysisMode,
            depth: "standard" as const,
            query: `Analyze the market, investor, and competitive implications of: ${sourceQuery}`,
          },
          {
            label: "Last 24h pulse",
            mode: "ai_news" as AnalysisMode,
            depth: "concise" as const,
            query: `Latest breaking developments and news updates regarding: ${sourceQuery}`,
          },
        ]
      : [];

  return (
    <article className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-card overflow-hidden animate-rise print-dossier">
      {/* Accent Top Rule */}
      <div className="h-[2.5px] w-full" style={{ backgroundColor: modeMeta.colorVar }} />

      {/* Dossier Masthead Bar */}
      <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[10px] uppercase tracking-[0.08em] font-medium ${modeMeta.badgeClass}`}
            >
              <ModeIcon id={parsed.mode} />
              {modeMeta.reportTitle}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--ink-faint)]">
              <ClockIcon size={11} />
              {parsed.readTimeMin} min read
            </span>
            <span className="hidden sm:inline font-mono text-[10.5px] text-[var(--ink-faint)]">
              · {parsed.wordCount.toLocaleString()} words
            </span>
          </div>
          <p className="text-[12px] text-[var(--ink-muted)]">{modeMeta.reportSubtitle}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0 no-print">
          <div className="inline-flex items-center p-0.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-subtle)] mr-1">
            <button
              type="button"
              onClick={() => setViewMode("reader")}
              className={`h-6 px-2 rounded inline-flex items-center gap-1 font-mono text-[10px] transition-colors cursor-pointer ${
                viewMode === "reader"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
              title="Structured reader view"
            >
              <BookOpenIcon size={11} />
              <span className="hidden sm:inline">Brief</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("raw")}
              className={`h-6 px-2 rounded inline-flex items-center gap-1 font-mono text-[10px] transition-colors cursor-pointer ${
                viewMode === "raw"
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
              title="Raw Markdown view"
            >
              <CodeIcon size={11} />
              <span className="hidden sm:inline">MD</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="w-7 h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            title="Copy Markdown"
            aria-label="Copy dossier markdown"
          >
            {copied ? <CheckIcon size={13} className="text-[var(--mode-news)]" /> : <CopyIcon size={13} />}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="w-7 h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            title="Download .md"
            aria-label="Export dossier as markdown"
          >
            <DownloadIcon size={13} />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:flex w-7 h-7 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            title="Print / Save PDF"
            aria-label="Print dossier"
          >
            <PrinterIcon size={13} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 sm:px-7 py-4 sm:py-5">
        {viewMode === "raw" ? (
          <pre className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 overflow-x-auto font-mono text-[12px] leading-relaxed text-[var(--ink-secondary)] whitespace-pre-wrap break-words">
            {content}
          </pre>
        ) : parsed.kind === "dossier" ? (
          <div>
            {parsed.intro && (
              <div className="pb-4 mb-1 border-b border-[var(--border-subtle)]">
                <SectionMarkdown content={parsed.intro} />
              </div>
            )}
            {parsed.sections.map((section) => (
              <FindingBlock
                key={section.id}
                section={section}
                accentColor={modeMeta.colorVar}
                softColor={modeMeta.softVar}
                borderColor={modeMeta.borderVar}
                onOpenImage={setLightboxImage}
              />
            ))}
          </div>
        ) : (
          <div>
            <SectionMarkdown content={parsed.intro || content} enhanceDirection />
            {parsed.images.map((img) => (
              <MediaFrame key={img.url} image={img} onOpen={setLightboxImage} />
            ))}
          </div>
        )}
      </div>

      {/* Follow-up Investigations Footer */}
      {followUps.length > 0 && !loading && (
        <div className="px-5 sm:px-7 py-3.5 bg-[var(--bg-subtle)]/55 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2 no-print">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--ink-faint)] mr-1">
            Follow-up:
          </span>
          {followUps.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() =>
                void sendMessage(f.query, {
                  analysisMode: f.mode,
                  depth: f.depth,
                  timeRange: f.mode === "ai_news" ? "day" : "week",
                })
              }
              className="h-7 px-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[11.5px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
