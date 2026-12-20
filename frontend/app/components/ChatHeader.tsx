"use client";

/* ─────────────────────────────────────────
   Chat Header — Brutalist Masthead +
   Scrolling Ticker Tape Marquee
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { MODE_MAP } from "../lib/constants";
import { chatToMarkdown, downloadMarkdown, getModKey } from "../lib/utils";
import {
  AetherMark,
  DownloadIcon,
  MenuIcon,
  PrinterIcon,
  SearchIcon,
} from "./Icons";

const TICKER_ITEMS = [
  "LANGGRAPH 5-NODE ENGINE",
  "TAVILY LIVE SEARCH",
  "NEMO GUARDRAILS ACTIVE",
  "GROQ GPT-OSS 120B",
  "VERIFIED SOURCE EXTRACTION",
  "NEO-BRUTALIST EDITION",
];

export default function ChatHeader({
  onOpenCommandPalette,
}: {
  onOpenCommandPalette: () => void;
}) {
  const {
    currentChat,
    loading,
    setArchiveOpen,
    setBackendModalOpen,
    researchConfig,
    backendInfo,
    showToast,
  } = useChatContext();

  const modKey = getModKey();
  const modeMeta = MODE_MAP[researchConfig.analysisMode];
  const hasMessages = Boolean(currentChat && currentChat.messages.length > 0);

  const handleExport = () => {
    if (!currentChat || currentChat.messages.length === 0) return;
    const md = chatToMarkdown(currentChat);
    const slug = currentChat.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
    downloadMarkdown(md, `${slug || "aether-brief"}.md`);
    showToast("EXPORTED MARKDOWN");
  };

  const statusColor =
    backendInfo.status === "online"
      ? backendInfo.version === "v2"
        ? "#a3e635"
        : "#fde047"
      : backendInfo.status === "offline"
      ? "#ff6b6b"
      : "#c4b5fd";

  return (
    <header className="shrink-0 z-20 no-print" role="banner">
      {/* Main Bar */}
      <div className="h-14 bg-[#fffbf0] border-b-[3px] border-[#111111] px-3 sm:px-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setArchiveOpen(true)}
            className="nb-btn-sm md:hidden w-9 h-9 bg-[#fde047] text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Open menu"
          >
            <MenuIcon size={18} />
          </button>

          <span className="md:hidden text-[#111111]">
            <AetherMark size={20} />
          </span>

          <span className="font-display text-[19px] font-bold uppercase tracking-[-0.03em] text-[#111111]">
            AETHER
          </span>

          <span
            className="hidden sm:inline-block font-mono text-[10px] font-extrabold uppercase tracking-[0.08em] px-2 py-0.5 border-2 border-[#111111] shadow-[2px_2px_0_#111] text-[#111111] -rotate-1"
            style={{ backgroundColor: modeMeta.hex }}
          >
            {modeMeta.code} · {modeMeta.shortLabel}
          </span>

          {hasMessages && currentChat && (
            <span className="hidden lg:inline text-[13px] font-bold text-[#111111]/65 truncate max-w-[280px] ml-1">
              / {currentChat.title}
            </span>
          )}

          {loading && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#111111] text-[#a3e635] font-mono text-[10px] font-extrabold uppercase">
              <span className="w-2 h-2 bg-[#a3e635] animate-blink" />
              RUNNING
            </span>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setBackendModalOpen(true)}
            className="nb-btn-sm hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 bg-white font-mono text-[10.5px] font-extrabold uppercase text-[#111111] cursor-pointer"
            title="Inspect backend API"
          >
            <span
              className="w-2.5 h-2.5 border-[1.5px] border-[#111111]"
              style={{ backgroundColor: statusColor }}
            />
            <span>
              {backendInfo.status === "online"
                ? backendInfo.version === "v2"
                  ? "API v2"
                  : "API v1"
                : backendInfo.status === "offline"
                ? "OFFLINE"
                : "PROBE"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="nb-btn-sm h-8 px-3 bg-[#c4b5fd] text-[#111111] inline-flex items-center gap-2 font-mono text-[10.5px] font-extrabold uppercase cursor-pointer"
          >
            <SearchIcon size={13} />
            <span className="hidden md:inline">CMD</span>
            <kbd className="px-1 bg-[#111111] text-white text-[9.5px]">
              {modKey}+K
            </kbd>
          </button>

          {hasMessages && (
            <>
              <button
                type="button"
                onClick={() => window.print()}
                className="nb-btn-sm hidden sm:flex w-8 h-8 bg-white text-[#111111] items-center justify-center cursor-pointer"
                title="Print PDF"
              >
                <PrinterIcon size={14} />
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="nb-btn-sm w-8 h-8 bg-[#fde047] text-[#111111] flex items-center justify-center cursor-pointer"
                title="Export Markdown"
              >
                <DownloadIcon size={14} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Live Brutalist Ticker Tape */}
      <div className="h-7 bg-[#111111] border-b-[3px] border-[#111111] overflow-hidden flex items-center select-none">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap font-mono text-[10.5px] font-bold uppercase tracking-[0.12em]">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-2" style={{ color: i % 2 === 0 ? "var(--accent)" : "#fffbf0" }}>
              <span>■</span>
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
