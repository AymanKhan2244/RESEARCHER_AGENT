"use client";

/* ─────────────────────────────────────────
   Command Palette — ⌘K / Ctrl+K Switcher
───────────────────────────────────────── */

import { useState, useEffect, useRef, useMemo } from "react";
import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, SUGGESTIONS } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";
import { getModKey } from "../lib/utils";
import {
  FileTextIcon,
  MicroscopeIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SlidersIcon,
  SparklesIcon,
  SunIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

type PaletteItem = {
  type: "action" | "mode" | "chat" | "suggestion";
  id: string;
  label: string;
  hint?: string;
  mode?: AnalysisMode;
};

function ItemIcon({ item, theme }: { item: PaletteItem; theme: string }) {
  if (item.type === "mode") {
    if (item.mode === "ai_news") return <ZapIcon size={14} className="text-[var(--mode-news)]" />;
    if (item.mode === "market_trends") return <TrendingUpIcon size={14} className="text-[var(--mode-market)]" />;
    return <MicroscopeIcon size={14} className="text-[var(--mode-research)]" />;
  }
  if (item.type === "action") {
    if (item.id === "toggle-theme") {
      return theme === "light" ? (
        <MoonIcon size={14} className="text-[var(--ink-secondary)]" />
      ) : (
        <SunIcon size={14} className="text-[var(--ink-secondary)]" />
      );
    }
    if (item.id === "toggle-controls") {
      return <SlidersIcon size={14} className="text-[var(--ink-secondary)]" />;
    }
    return <PlusIcon size={14} className="text-[var(--ink-primary)]" />;
  }
  if (item.type === "chat") return <FileTextIcon size={14} className="text-[var(--ink-muted)]" />;
  return <SparklesIcon size={14} className="text-[var(--mode-research)]" />;
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }) {
  const {
    chats,
    selectChat,
    sendMessage,
    createNewChat,
    setAnalysisMode,
    setControlsOpen,
    theme,
    toggleTheme,
  } = useChatContext();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const modKey = getModKey();

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    const items: PaletteItem[] = [];
    const q = query.trim().toLowerCase();

    if (!q || "new dossier research investigation".includes(q)) {
      items.push({ type: "action", id: "new-chat", label: "New Research Dossier", hint: "Create" });
    }
    if (!q || "parameters controls settings tune depth".includes(q)) {
      items.push({ type: "action", id: "toggle-controls", label: "Toggle Investigation Parameters", hint: "Controls" });
    }
    if (!q || "theme dark light paper obsidian appearance".includes(q)) {
      items.push({
        type: "action",
        id: "toggle-theme",
        label: theme === "light" ? "Switch to Obsidian Dark Theme" : "Switch to Paper Light Theme",
        hint: "Theme",
      });
    }

    ANALYSIS_MODES.filter((m) =>
      `${m.label} ${m.badge}`.toLowerCase().includes(q)
    ).forEach((m) => {
      items.push({
        type: "mode",
        id: m.id,
        mode: m.id,
        label: `Switch desk: ${m.label}`,
        hint: m.badge,
      });
    });

    chats
      .filter((c) => c.title.toLowerCase().includes(q))
      .slice(0, 6)
      .forEach((c) => {
        items.push({ type: "chat", id: c.id, label: c.title, hint: "Dossier" });
      });

    SUGGESTIONS.filter((s) =>
      `${s.title} ${s.subtitle}`.toLowerCase().includes(q)
    ).forEach((s) => {
      items.push({ type: "suggestion", id: s.query, label: s.title, hint: "Run" });
    });

    return items;
  }, [query, chats, theme]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, results.length - 1));

  const execute = async (item: PaletteItem) => {
    onClose();
    if (item.type === "chat") {
      selectChat(item.id);
    } else if (item.type === "suggestion") {
      await sendMessage(item.id);
    } else if (item.type === "mode" && item.mode) {
      setAnalysisMode(item.mode);
    } else if (item.type === "action") {
      if (item.id === "new-chat") await createNewChat();
      if (item.id === "toggle-controls") setControlsOpen((p) => !p);
      if (item.id === "toggle-theme") toggleTheme();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[safeIndex]) {
      e.preventDefault();
      void execute(results[safeIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[70] bg-black/45 backdrop-blur-[2px] no-print"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed top-[14vh] left-1/2 -translate-x-1/2 z-[80] w-[92vw] max-w-[540px] animate-drop no-print"
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
      >
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-popover overflow-hidden">
          <div className="flex items-center gap-2.5 px-4 h-12 border-b border-[var(--border-subtle)]">
            <SearchIcon size={15} className="text-[var(--ink-muted)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Jump to a dossier, switch desk, or run a briefing…"
              className="flex-1 bg-transparent text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] focus:outline-none"
              autoComplete="off"
            />
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-[var(--ink-faint)]">
              ESC
            </kbd>
          </div>

          <div className="max-h-[50vh] overflow-y-auto py-1.5 scrollbar-thin">
            {results.length === 0 ? (
              <p className="text-center text-[12.5px] text-[var(--ink-muted)] py-8">
                No matching dossiers or actions.
              </p>
            ) : (
              results.map((item, i) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => void execute(item)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full px-4 py-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    i === safeIndex
                      ? "bg-[var(--bg-subtle)] text-[var(--ink-primary)]"
                      : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ItemIcon item={item} theme={theme} />
                    <span className="text-[13px] truncate">{item.label}</span>
                  </div>
                  {item.hint && (
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--ink-faint)] shrink-0">
                      {item.hint}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between font-mono text-[10px] text-[var(--ink-faint)]">
            <div className="flex items-center gap-3">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
            </div>
            <span>{modKey}+K toggle</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} />;
}
