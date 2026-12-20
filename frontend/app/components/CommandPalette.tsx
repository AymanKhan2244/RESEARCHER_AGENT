"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useChatContext } from "../context/ChatContext";
import { ANALYSIS_MODES, SUGGESTIONS } from "../lib/constants";
import type { AnalysisMode } from "../lib/types";
import { getModKey } from "../lib/utils";
import {
  FileTextIcon,
  MicroscopeIcon,
  PlusIcon,
  SearchIcon,
  ServerIcon,
  SlidersIcon,
  SparklesIcon,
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

function ItemIcon({ item }: { item: PaletteItem }) {
  if (item.type === "mode") {
    if (item.mode === "ai_news") return <ZapIcon size={14} />;
    if (item.mode === "market_trends") return <TrendingUpIcon size={14} />;
    return <MicroscopeIcon size={14} />;
  }
  if (item.type === "action") {
    if (item.id === "backend") return <ServerIcon size={14} />;
    if (item.id === "controls") return <SlidersIcon size={14} />;
    return <PlusIcon size={14} />;
  }
  if (item.type === "chat") return <FileTextIcon size={14} />;
  return <SparklesIcon size={14} />;
}

function Dialog({ onClose }: { onClose: () => void }) {
  const {
    chats,
    selectChat,
    sendMessage,
    createNewChat,
    setAnalysisMode,
    setControlsOpen,
    setBackendModalOpen,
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

    if (!q || "new investigation deploy research".includes(q)) {
      items.push({ type: "action", id: "new-chat", label: "New Investigation", hint: "ALT+N" });
    }
    if (!q || "controls parameters hud depth".includes(q)) {
      items.push({ type: "action", id: "controls", label: "Toggle Control Matrix", hint: "SPEC" });
    }
    if (!q || "backend api status health diagnostics".includes(q)) {
      items.push({ type: "action", id: "backend", label: "Inspect Backend API", hint: "SYS" });
    }

    ANALYSIS_MODES.filter((m) =>
      `${m.label} ${m.tagline}`.toLowerCase().includes(q)
    ).forEach((m) => {
      items.push({ type: "mode", id: m.id, mode: m.id, label: `Engine: ${m.label}`, hint: m.code });
    });

    chats
      .filter((c) => c.title.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((c) => {
        items.push({ type: "chat", id: c.id, label: c.title, hint: "LOG" });
      });

    SUGGESTIONS.filter((s) =>
      `${s.title} ${s.tag}`.toLowerCase().includes(q)
    ).forEach((s) => {
      items.push({ type: "suggestion", id: s.query, label: s.title, hint: s.tag });
    });

    return items;
  }, [query, chats]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, results.length - 1));

  const run = async (item: PaletteItem) => {
    onClose();
    if (item.type === "chat") selectChat(item.id);
    else if (item.type === "suggestion") await sendMessage(item.id);
    else if (item.type === "mode" && item.mode) setAnalysisMode(item.mode);
    else if (item.type === "action") {
      if (item.id === "new-chat") await createNewChat();
      if (item.id === "controls") setControlsOpen((p) => !p);
      if (item.id === "backend") setBackendModalOpen(true);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[70] bg-[#111111]/60 no-print" onClick={onClose} />
      <div
        className="fixed top-[14vh] left-1/2 -translate-x-1/2 z-[80] w-[92vw] max-w-[560px] animate-rise no-print"
        role="dialog"
        aria-modal="true"
      >
        <div className="nb-card-lg bg-[#fffbf0] overflow-hidden">
          <div className="flex items-center gap-3 px-4 h-14 bg-[#c4b5fd] border-b-[3px] border-[#111111]">
            <SearchIcon size={17} className="text-[#111111]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && results.length > 0) {
                  e.preventDefault();
                  setSelectedIndex((i) => (i + 1) % results.length);
                } else if (e.key === "ArrowUp" && results.length > 0) {
                  e.preventDefault();
                  setSelectedIndex((i) => (i - 1 + results.length) % results.length);
                } else if (e.key === "Enter" && results[safeIndex]) {
                  e.preventDefault();
                  void run(results[safeIndex]);
                } else if (e.key === "Escape") {
                  onClose();
                }
              }}
              placeholder="TYPE COMMAND OR SEARCH LOGS..."
              className="flex-1 bg-transparent font-mono text-[13px] font-bold text-[#111111] placeholder:text-[#111111]/45 focus:outline-none"
              autoComplete="off"
            />
            <kbd className="px-1.5 py-0.5 bg-[#111111] text-white font-mono text-[10px] font-bold">
              ESC
            </kbd>
          </div>

          <div className="max-h-[48vh] overflow-y-auto p-2 space-y-1 scrollbar-thin">
            {results.length === 0 ? (
              <p className="text-center font-mono text-[12px] font-bold text-[#111111]/60 py-8 uppercase">
                No Results
              </p>
            ) : (
              results.map((item, i) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => void run(item)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left border-2 transition-all cursor-pointer ${
                    i === safeIndex
                      ? "bg-[#fde047] border-[#111111] shadow-[3px_3px_0_#111] text-[#111111] font-bold"
                      : "bg-white border-transparent hover:border-[#111111] text-[#111111] font-semibold"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ItemIcon item={item} />
                    <span className="text-[13px] truncate">{item.label}</span>
                  </div>
                  {item.hint && (
                    <span className="px-1.5 py-0.5 bg-[#111111] text-white font-mono text-[9.5px] font-extrabold shrink-0">
                      {item.hint}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="px-4 py-2 bg-[#111111] text-[#fde047] flex items-center justify-between font-mono text-[10px] font-bold uppercase">
            <span>↑↓ MOVE · ↵ EXECUTE</span>
            <span>{modKey}+K</span>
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
  return <Dialog onClose={onClose} />;
}
