"use client";

/* ─────────────────────────────────────────
   Chat Header — 48px Editorial Masthead
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { chatToMarkdown, downloadMarkdown, getModKey } from "../lib/utils";
import {
  DownloadIcon,
  MenuIcon,
  MoonIcon,
  PanelRightIcon,
  PrinterIcon,
  SearchIcon,
  SunIcon,
} from "./Icons";

export default function ChatHeader({
  onOpenCommandPalette,
}: {
  onOpenCommandPalette: () => void;
}) {
  const {
    currentChat,
    loading,
    setDrawerOpen,
    inspectorOpen,
    setInspectorOpen,
    theme,
    toggleTheme,
    showToast,
  } = useChatContext();

  const modKey = getModKey();
  const hasMessages = Boolean(currentChat && currentChat.messages.length > 0);

  const handleExportThread = () => {
    if (!currentChat || currentChat.messages.length === 0) return;
    const md = chatToMarkdown(currentChat);
    const slug = currentChat.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36);
    downloadMarkdown(md, `${slug || "meridian-dossier"}.md`);
    showToast("Dossier exported as Markdown");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <header
      className="h-12 shrink-0 bg-[var(--bg-surface)]/85 backdrop-blur-md border-b border-[var(--border-subtle)] px-3 sm:px-4 flex items-center justify-between gap-3 z-20 no-print"
      role="banner"
    >
      {/* Left: Mobile drawer + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="lg:hidden w-8 h-8 rounded-md flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] shrink-0 cursor-pointer"
          aria-label="Open archive sidebar"
        >
          <MenuIcon size={17} />
        </button>

        {hasMessages && currentChat ? (
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-faint)] shrink-0">
              Dossier #{currentChat.id.replace("local-", "").slice(0, 6).toUpperCase()}
            </span>
            <span className="hidden sm:inline text-[var(--border-strong)]">/</span>
            <span className="text-[13px] font-medium text-[var(--ink-primary)] truncate">
              {currentChat.title}
            </span>
            {loading && (
              <span className="inline-flex items-center gap-1.5 ml-1 px-2 py-0.5 rounded-full bg-[var(--mode-research-soft)] border border-[var(--mode-research-border)] text-[var(--mode-research)] font-mono text-[10px] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--mode-research)] animate-pulse" />
                Live
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)] truncate">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
              Edition
            </span>
            <span className="hidden sm:inline truncate">
              Autonomous Multi-Source Intelligence Platform
            </span>
          </div>
        )}
      </div>

      {/* Right: Command, Actions, Theme, Inspector */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="h-8 px-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] flex items-center gap-2 text-[12px] transition-colors cursor-pointer"
          aria-label={`Open command palette (${modKey}+K)`}
        >
          <SearchIcon size={13} />
          <span className="hidden md:inline">Quick jump</span>
          <kbd className="font-mono text-[10px] px-1 py-0.2 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-faint)]">
            {modKey}K
          </kbd>
        </button>

        {hasMessages && (
          <>
            <button
              type="button"
              onClick={handlePrint}
              className="hidden sm:flex w-8 h-8 rounded-md border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              title="Print or Save as PDF"
              aria-label="Print dossier"
            >
              <PrinterIcon size={15} />
            </button>
            <button
              type="button"
              onClick={handleExportThread}
              className="w-8 h-8 rounded-md border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              title="Export Markdown"
              aria-label="Export dossier as Markdown"
            >
              <DownloadIcon size={15} />
            </button>
            <button
              type="button"
              onClick={() => setInspectorOpen((prev) => !prev)}
              className={`hidden xl:flex w-8 h-8 rounded-md border items-center justify-center transition-colors cursor-pointer ${
                inspectorOpen
                  ? "bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--ink-primary)]"
                  : "border-transparent text-[var(--ink-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
              }`}
              title={inspectorOpen ? "Hide outline inspector" : "Show outline inspector"}
              aria-label="Toggle outline inspector"
            >
              <PanelRightIcon size={15} />
            </button>
          </>
        )}

        <div className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

        <button
          type="button"
          onClick={toggleTheme}
          className="h-8 px-2 rounded-md border border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          title={theme === "light" ? "Switch to Obsidian dark mode" : "Switch to Paper light mode"}
          aria-label="Toggle color theme"
        >
          {theme === "light" ? <MoonIcon size={14} /> : <SunIcon size={14} />}
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-wider">
            {theme === "light" ? "Obsidian" : "Paper"}
          </span>
        </button>
      </div>
    </header>
  );
}
