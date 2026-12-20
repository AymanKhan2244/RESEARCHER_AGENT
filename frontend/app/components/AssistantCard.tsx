"use client";

/* ─────────────────────────────────────────
   Assistant Card — Neo-Brutalist Bento
   Intelligence Zine & Report Matrix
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
import type { AnalysisMode, LightboxImage, SourceCitation } from "../lib/types";
import { downloadMarkdown } from "../lib/utils";
import {
  CheckIcon,
  ClockIcon,
  CodeIcon,
  CopyIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalLinkIcon,
  GlobeIcon,
  GridIcon,
  ListIcon,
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
  tall = false,
}: {
  image: LightboxImage;
  onOpen: (img: LightboxImage) => void;
  tall?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <button
      type="button"
      onClick={() => onOpen(image)}
      className={`relative block w-full overflow-hidden border-[2.5px] border-[#111111] shadow-[4px_4px_0_#111] bg-[#f4eedc] cursor-zoom-in group text-left ${
        tall ? "h-full min-h-[190px] max-h-[260px]" : "h-[168px]"
      }`}
      title="Expand visual"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt={image.alt}
        className="w-full h-full object-cover"
        loading="lazy"
        onError={() => setFailed(true)}
      />
      <span className="absolute right-2 bottom-2 h-6 px-2 bg-[#fde047] border-2 border-[#111111] shadow-[2px_2px_0_#111] font-mono text-[9.5px] font-extrabold text-[#111111] inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity no-print">
        <ExpandIcon size={10} />
        ZOOM
      </span>
    </button>
  );
}

function RichMarkdown({
  content,
  enhanceDirection = false,
}: {
  content: string;
  enhanceDirection?: boolean;
}) {
  return (
    <div className="nb-prose">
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
                      className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase whitespace-nowrap ${badge.className}`}
                    >
                      <span>{badge.symbol}</span>
                      <span>{badge.label}</span>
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

function BentoFindingCard({
  section,
  accent,
  isLead,
  onOpenImage,
}: {
  section: DossierSection;
  accent: string;
  isLead: boolean;
  onOpenImage: (img: LightboxImage) => void;
}) {
  const hasImg = section.images.length > 0;

  return (
    <div
      className={`nb-card p-5 flex flex-col justify-between bg-white ${
        isLead ? "md:col-span-2" : ""
      }`}
    >
      <div
        className={`flex flex-col gap-4 ${
          isLead && hasImg ? "md:grid md:grid-cols-12 md:gap-5 md:items-start" : ""
        }`}
      >
        <div className={isLead && hasImg ? "md:col-span-7" : ""}>
          <div className="flex items-center gap-2 mb-3">
            <span
              className="font-mono text-[11px] font-extrabold px-2 py-0.5 border-2 border-[#111111] shadow-[2px_2px_0_#111] text-[#111111] tabular-nums"
              style={{ backgroundColor: accent }}
            >
              [{String(section.index).padStart(2, "0")}]
            </span>
            {isLead && (
              <span className="font-mono text-[9.5px] font-extrabold uppercase px-2 py-0.5 bg-[#111111] text-[#fde047] -rotate-1">
                ★ Lead Signal
              </span>
            )}
          </div>

          <h3
            className={`font-display font-bold tracking-[-0.025em] text-[#111111] leading-tight mb-2.5 ${
              isLead ? "text-[22px] sm:text-[24px]" : "text-[17.5px]"
            }`}
          >
            {section.title}
          </h3>

          <RichMarkdown content={section.body} />

          {section.calloutLabel && section.calloutText && (
            <div
              className="mt-4 p-3 border-2 border-[#111111] shadow-[3px_3px_0_#111]"
              style={{ backgroundColor: isLead ? "#fde047" : "#f4eedc" }}
            >
              <span className="font-mono text-[9.5px] font-extrabold uppercase tracking-[0.1em] px-1.5 py-0.5 bg-[#111111] text-white inline-block mb-1.5">
                {section.calloutLabel}
              </span>
              <p className="text-[13px] font-bold text-[#111111] leading-snug">
                {section.calloutText.replace(/\*\*/g, "")}
              </p>
            </div>
          )}
        </div>

        {hasImg && (
          <div className={isLead ? "md:col-span-5" : "mt-1"}>
            <MediaFrame image={section.images[0]} onOpen={onOpenImage} tall={isLead} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AssistantCard({
  id,
  content,
  analysisMode,
  isGuardrail,
  sources,
  extraImages,
  sourceQuery,
  isLatest,
}: {
  id: string;
  content: string;
  analysisMode?: AnalysisMode;
  isGuardrail?: boolean;
  sources?: SourceCitation[];
  extraImages?: string[];
  sourceQuery?: string;
  isLatest?: boolean;
}) {
  const { showToast, setLightboxImage, sendMessage, loading } = useChatContext();
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<"bento" | "reader" | "raw">("bento");

  const parsed = useMemo(
    () => parseDossier(content, id, analysisMode, isGuardrail, extraImages),
    [content, id, analysisMode, isGuardrail, extraImages]
  );

  const modeMeta = MODE_MAP[parsed.mode];
  const findings = parsed.sections.filter((s) => s.kind === "finding");
  const extras = parsed.sections.filter((s) => s.kind !== "finding");

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true);
      showToast("COPIED MARKDOWN");
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadMarkdown(content, `aether-${parsed.mode}-${stamp}.md`);
    showToast("EXPORTED BRIEF");
  };

  if (parsed.kind === "guardrail") {
    return (
      <div className="nb-card bg-[#fde047] p-4 animate-rise">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 bg-[#111111] text-[#fde047] flex items-center justify-center shrink-0">
            <ShieldAlertIcon size={18} />
          </span>
          <div className="min-w-0">
            <div className="font-mono text-[10px] font-extrabold uppercase tracking-[0.12em] bg-[#111111] text-white inline-block px-2 py-0.5 mb-2">
              Guardrail Blocked
            </div>
            <RichMarkdown content={content} />
          </div>
        </div>
      </div>
    );
  }

  if (parsed.kind === "error") {
    return (
      <div className="nb-card bg-[#ff6b6b] p-4 animate-rise">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 bg-[#111111] text-[#ff6b6b] flex items-center justify-center shrink-0">
            <ShieldAlertIcon size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <RichMarkdown content={content} />
          </div>
        </div>
      </div>
    );
  }

  const followUps =
    isLatest && sourceQuery
      ? [
          {
            label: "Deep-dive evidence",
            mode: "deep_research" as AnalysisMode,
            depth: "deep" as const,
            color: "#60a5fa",
            query: `Go deeper on primary research evidence, metrics, and trade-offs for: ${sourceQuery}`,
          },
          {
            label: "Market impact",
            mode: "market_trends" as AnalysisMode,
            depth: "standard" as const,
            color: "#fde047",
            query: `Analyze market trends, competitive winners, and investor impact of: ${sourceQuery}`,
          },
          {
            label: "Latest 24h updates",
            mode: "ai_news" as AnalysisMode,
            depth: "concise" as const,
            color: "#a3e635",
            query: `Breaking developments in the last 24 hours about: ${sourceQuery}`,
          },
        ]
      : [];

  return (
    <article className="space-y-4 animate-rise">
      {/* Header Bar */}
      <div
        className="nb-card px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: modeMeta.hex }}
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#111111] text-white font-mono text-[10.5px] font-extrabold uppercase tracking-[0.08em]">
            <ModeIcon id={parsed.mode} />
            {modeMeta.reportTitle}
          </span>
          <span className="px-2 py-0.5 bg-white border-2 border-[#111111] font-mono text-[10px] font-extrabold text-[#111111]">
            {findings.length || 1} SIGNALS
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border-2 border-[#111111] font-mono text-[10px] font-extrabold text-[#111111]">
            <ClockIcon size={10} />
            {parsed.readTimeMin}M
          </span>
        </div>

        {/* View Switcher + Actions */}
        <div className="flex items-center gap-1.5 shrink-0 no-print">
          {parsed.kind === "dossier" && (
            <div className="inline-flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={() => setView("bento")}
                className={`nb-btn-sm h-7 px-2 inline-flex items-center gap-1 font-mono text-[10px] font-extrabold uppercase cursor-pointer ${
                  view === "bento" ? "bg-[#111111] text-white" : "bg-white text-[#111111]"
                }`}
              >
                <GridIcon size={11} />
                <span className="hidden sm:inline">Bento</span>
              </button>
              <button
                type="button"
                onClick={() => setView("reader")}
                className={`nb-btn-sm h-7 px-2 inline-flex items-center gap-1 font-mono text-[10px] font-extrabold uppercase cursor-pointer ${
                  view === "reader" ? "bg-[#111111] text-white" : "bg-white text-[#111111]"
                }`}
              >
                <ListIcon size={11} />
                <span className="hidden sm:inline">List</span>
              </button>
              <button
                type="button"
                onClick={() => setView("raw")}
                className={`nb-btn-sm h-7 px-2 inline-flex items-center gap-1 font-mono text-[10px] font-extrabold uppercase cursor-pointer ${
                  view === "raw" ? "bg-[#111111] text-white" : "bg-white text-[#111111]"
                }`}
              >
                <CodeIcon size={11} />
                <span className="hidden sm:inline">MD</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="nb-btn-sm w-7 h-7 bg-white text-[#111111] flex items-center justify-center cursor-pointer"
            title="Copy Markdown"
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="nb-btn-sm w-7 h-7 bg-white text-[#111111] flex items-center justify-center cursor-pointer"
            title="Export .md"
          >
            <DownloadIcon size={12} />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="nb-btn-sm hidden sm:flex w-7 h-7 bg-white text-[#111111] items-center justify-center cursor-pointer"
            title="Print PDF"
          >
            <PrinterIcon size={12} />
          </button>
        </div>
      </div>

      {/* Sources Strip */}
      {sources && sources.length > 0 && view !== "raw" && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin no-print">
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#111111] text-white font-mono text-[9.5px] font-extrabold uppercase shrink-0">
            <GlobeIcon size={11} />
            Sources
          </span>
          {sources.map((src, i) => (
            <a
              key={src.url}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="nb-btn-sm inline-flex items-center gap-1.5 h-7 px-2.5 bg-white font-mono text-[10.5px] font-bold text-[#111111] hover:bg-[#fde047] shrink-0"
              title={src.title}
            >
              <span>[{i + 1}]</span>
              <span className="max-w-[140px] truncate">{src.domain}</span>
              <ExternalLinkIcon size={10} />
            </a>
          ))}
        </div>
      )}

      {/* Body */}
      {view === "raw" ? (
        <pre className="nb-card p-5 bg-[#111111] text-[#a3e635] font-mono text-[12px] leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
          {content}
        </pre>
      ) : parsed.kind === "dossier" ? (
        <div className="space-y-4">
          {parsed.intro && (
            <div className="nb-card p-4 bg-white">
              <RichMarkdown content={parsed.intro} />
            </div>
          )}

          <div
            className={
              view === "bento"
                ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                : "flex flex-col gap-4"
            }
          >
            {findings.map((section, idx) => (
              <BentoFindingCard
                key={section.id}
                section={section}
                accent={modeMeta.hex}
                isLead={view === "bento" && idx === 0 && findings.length >= 3}
                onOpenImage={setLightboxImage}
              />
            ))}
          </div>

          {extras.map((section) =>
            section.kind === "snapshot" ? (
              <div key={section.id} className="nb-card overflow-hidden bg-white">
                <div className="px-4 py-2.5 bg-[#fde047] border-b-[2.5px] border-[#111111] flex items-center gap-2">
                  <TrendingUpIcon size={15} className="text-[#111111]" />
                  <h3 className="font-display text-[15px] font-bold uppercase text-[#111111]">
                    {section.title}
                  </h3>
                </div>
                <div className="p-3 overflow-x-auto">
                  <RichMarkdown content={section.body} enhanceDirection />
                </div>
              </div>
            ) : (
              <div
                key={section.id}
                className="nb-card p-5"
                style={{ backgroundColor: "#c4b5fd" }}
              >
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#111111] text-white font-mono text-[10px] font-extrabold uppercase mb-3">
                  <SparklesIcon size={12} />
                  {section.title}
                </div>
                <RichMarkdown content={section.body} />
              </div>
            )
          )}
        </div>
      ) : (
        <div className="nb-card p-5 sm:p-6 bg-white space-y-4">
          <RichMarkdown content={parsed.intro || content} enhanceDirection />
          {parsed.images.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {parsed.images.slice(0, 4).map((img) => (
                <MediaFrame key={img.url} image={img} onOpen={setLightboxImage} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Branch Follow-up Stickers */}
      {followUps.length > 0 && !loading && (
        <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
          <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
            Branch →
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
              className="nb-btn-sm h-7 px-3 font-mono text-[10.5px] font-extrabold uppercase text-[#111111] cursor-pointer"
              style={{ backgroundColor: f.color }}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
