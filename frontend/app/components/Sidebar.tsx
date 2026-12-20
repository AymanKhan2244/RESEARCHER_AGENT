"use client";

/* ─────────────────────────────────────────
   Sidebar — Neo-Brutalist Vertical Rail
   + Slide-Out Hard-Shadow Archive Drawer
───────────────────────────────────────── */

import { useState } from "react";
import { useChatContext } from "../context/ChatContext";
import { groupChatsByDate } from "../lib/utils";
import {
  AetherMark,
  CloseIcon,
  EditIcon,
  HistoryIcon,
  MicroscopeIcon,
  PlusIcon,
  SearchIcon,
  ServerIcon,
  TrashIcon,
  TrendingUpIcon,
  ZapIcon,
} from "./Icons";

export default function Sidebar() {
  const {
    chats,
    currentChatId,
    searchQuery,
    setSearchQuery,
    createNewChat,
    selectChat,
    deleteChat,
    renameChat,
    archiveOpen,
    setArchiveOpen,
    setBackendModalOpen,
    researchConfig,
    setAnalysisMode,
    sendMessage,
    loading,
    backendInfo,
  } = useChatContext();

  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);

  const filtered = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const groups = groupChatsByDate(filtered);

  const startRename = (id: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(id);
    setEditingTitle(title);
  };

  const commitRename = async () => {
    if (!editingChatId) return;
    const id = editingChatId;
    const title = editingTitle;
    setEditingChatId(null);
    await renameChat(id, title);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deletingChatId === id) {
      await deleteChat(id);
      setDeletingChatId(null);
    } else {
      setDeletingChatId(id);
      setTimeout(() => setDeletingChatId(null), 2200);
    }
  };

  const launchPulse = async (mode: "ai_news" | "market_trends") => {
    if (loading) return;
    setAnalysisMode(mode);
    const id = await createNewChat();
    if (mode === "ai_news") {
      await sendMessage(
        "What are the most important AI news stories, model launches, and breakthroughs right now?",
        { analysisMode: "ai_news", timeRange: "day", focusArea: "models & benchmarks" },
        id
      );
    } else {
      await sendMessage(
        "Analyze current tech and AI market trends, capital flows, and sector momentum",
        { analysisMode: "market_trends", timeRange: "week", focusArea: "sector momentum & catalysts" },
        id
      );
    }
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
    <>
      {/* Desktop Brutalist Vertical Tool Rail */}
      <aside
        className="hidden md:flex flex-col items-center justify-between w-[68px] shrink-0 h-screen py-4 bg-[#111111] border-r-[3px] border-[#111111] z-30 no-print"
        aria-label="Primary tool rail"
      >
        <div className="flex flex-col items-center gap-3 w-full">
          {/* Brand Stamp */}
          <button
            type="button"
            onClick={() => void createNewChat()}
            className="w-11 h-11 flex items-center justify-center text-[#111111] border-[2.5px] border-[#111111] shadow-[3px_3px_0_#ffffff] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[2px] active:translate-y-[2px] transition-all cursor-pointer"
            style={{ backgroundColor: "var(--accent)" }}
            title="AETHER // New Investigation"
            aria-label="New Investigation"
          >
            <AetherMark size={22} />
          </button>

          <div className="w-8 h-[2px] bg-white/25 my-0.5" />

          {/* New Brief */}
          <button
            type="button"
            onClick={() => void createNewChat()}
            className="w-11 h-11 bg-[#fffbf0] text-[#111111] border-[2.5px] border-[#111111] shadow-[3px_3px_0_var(--accent)] hover:bg-[#fde047] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center cursor-pointer"
            title="New Investigation (Alt+N)"
            aria-label="New Investigation"
          >
            <PlusIcon size={20} strokeWidth={2.5} />
          </button>

          {/* Engine Mode Stack */}
          <div className="flex flex-col items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => setAnalysisMode("deep_research")}
              className={`w-10 h-10 border-2 flex items-center justify-center transition-all cursor-pointer ${
                researchConfig.analysisMode === "deep_research"
                  ? "bg-[#60a5fa] text-[#111111] border-white shadow-[3px_3px_0_#fff] -translate-x-0.5 -translate-y-0.5"
                  : "bg-[#1f1f1f] text-white/75 border-white/25 hover:bg-[#60a5fa] hover:text-[#111111]"
              }`}
              title="Deep Research (MOD-01)"
              aria-label="Deep Research"
            >
              <MicroscopeIcon size={17} />
            </button>
            <button
              type="button"
              onClick={() => setAnalysisMode("ai_news")}
              onDoubleClick={() => void launchPulse("ai_news")}
              className={`w-10 h-10 border-2 flex items-center justify-center transition-all cursor-pointer ${
                researchConfig.analysisMode === "ai_news"
                  ? "bg-[#a3e635] text-[#111111] border-white shadow-[3px_3px_0_#fff] -translate-x-0.5 -translate-y-0.5"
                  : "bg-[#1f1f1f] text-white/75 border-white/25 hover:bg-[#a3e635] hover:text-[#111111]"
              }`}
              title="AI News Pulse (MOD-02 — double-click to run)"
              aria-label="AI News Pulse"
            >
              <ZapIcon size={17} />
            </button>
            <button
              type="button"
              onClick={() => setAnalysisMode("market_trends")}
              onDoubleClick={() => void launchPulse("market_trends")}
              className={`w-10 h-10 border-2 flex items-center justify-center transition-all cursor-pointer ${
                researchConfig.analysisMode === "market_trends"
                  ? "bg-[#fde047] text-[#111111] border-white shadow-[3px_3px_0_#fff] -translate-x-0.5 -translate-y-0.5"
                  : "bg-[#1f1f1f] text-white/75 border-white/25 hover:bg-[#fde047] hover:text-[#111111]"
              }`}
              title="Market Trends (MOD-03 — double-click to run)"
              aria-label="Market Trends"
            >
              <TrendingUpIcon size={17} />
            </button>
          </div>

          {/* Archive Drawer */}
          <button
            type="button"
            onClick={() => setArchiveOpen((p) => !p)}
            className={`relative w-10 h-10 border-2 flex items-center justify-center transition-all cursor-pointer mt-2 ${
              archiveOpen
                ? "bg-[#c4b5fd] text-[#111111] border-white shadow-[3px_3px_0_#fff]"
                : "bg-[#1f1f1f] text-white border-white/25 hover:bg-[#c4b5fd] hover:text-[#111111]"
            }`}
            title="Saved Archive (Ctrl+B)"
            aria-label="Toggle archive"
          >
            <HistoryIcon size={17} />
            {chats.length > 0 && (
              <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 bg-[#ff6b6b] text-[#111111] border-2 border-[#111111] font-mono text-[9.5px] font-extrabold flex items-center justify-center">
                {chats.length > 9 ? "9+" : chats.length}
              </span>
            )}
          </button>
        </div>

        {/* Backend Status Square */}
        <button
          type="button"
          onClick={() => setBackendModalOpen(true)}
          className="relative w-10 h-10 border-2 border-white/30 bg-[#1f1f1f] hover:bg-white hover:text-[#111111] text-white flex items-center justify-center transition-colors cursor-pointer"
          title={`Backend: ${backendInfo.status} (${backendInfo.version})`}
          aria-label="Backend diagnostics"
        >
          <ServerIcon size={17} />
          <span
            className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 border-2 border-[#111111]"
            style={{ backgroundColor: statusColor }}
          />
        </button>
      </aside>

      {/* Archive Backdrop */}
      {archiveOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#111111]/45 no-print"
          onClick={() => setArchiveOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slide-Out Hard-Shadow Archive Drawer */}
      <div
        className={`fixed inset-y-0 left-0 md:left-[68px] z-50 w-[300px] max-w-[86vw] bg-[#fffbf0] border-r-[3px] border-[#111111] shadow-[8px_0_0_#111111] flex flex-col transition-transform duration-150 no-print ${
          archiveOpen ? "translate-x-0" : "-translate-x-[120%] pointer-events-none"
        }`}
        role="dialog"
        aria-label="Session archive"
      >
        {/* Header */}
        <div
          className="px-4 h-14 border-b-[3px] border-[#111111] flex items-center justify-between shrink-0"
          style={{ backgroundColor: "var(--accent)" }}
        >
          <div>
            <div className="font-display text-[17px] font-bold uppercase tracking-tight text-[#111111] leading-none">
              Archive
            </div>
            <div className="font-mono text-[10px] font-bold uppercase text-[#111111]/75 mt-0.5">
              [{chats.length}] Saved Briefs
            </div>
          </div>
          <button
            type="button"
            onClick={() => setArchiveOpen(false)}
            className="nb-btn-sm w-8 h-8 bg-white text-[#111111] flex items-center justify-center cursor-pointer"
            aria-label="Close archive"
          >
            <CloseIcon size={15} />
          </button>
        </div>

        {/* Filter */}
        <div className="p-3 border-b-[2.5px] border-[#111111] bg-[#f4eedc] shrink-0">
          <div className="relative">
            <SearchIcon
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#111111] pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH LOGS..."
              className="w-full h-9 pl-8 pr-3 bg-white border-2 border-[#111111] shadow-[2px_2px_0_#111] font-mono text-[11.5px] font-bold text-[#111111] placeholder:text-[#111111]/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Instant Buttons */}
        <div className="px-3 pt-3 pb-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => void launchPulse("ai_news")}
            className="nb-btn-sm h-8 bg-[#a3e635] text-[#111111] font-mono text-[10.5px] font-extrabold uppercase flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <ZapIcon size={12} />
            AI Wire
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void launchPulse("market_trends")}
            className="nb-btn-sm h-8 bg-[#fde047] text-[#111111] font-mono text-[10.5px] font-extrabold uppercase flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <TrendingUpIcon size={12} />
            Markets
          </button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto px-3 pb-3 scrollbar-thin">
          {groups.length === 0 && (
            <div className="mt-6 p-4 bg-white border-2 border-[#111111] shadow-[3px_3px_0_#111] text-center font-mono text-[11px] font-bold text-[#111111]">
              {searchQuery ? "NO MATCHES FOUND" : "ARCHIVE EMPTY"}
            </div>
          )}

          {groups.map((group) => (
            <div key={group.label} className="mt-4">
              <div className="mb-1.5 inline-block px-2 py-0.5 bg-[#111111] text-[#fffbf0] font-mono text-[9.5px] font-bold uppercase tracking-[0.1em]">
                {group.label}
              </div>
              <div className="space-y-1.5">
                {group.chats.map((chat) => {
                  const isActive = chat.id === currentChatId;
                  return (
                    <div
                      key={chat.id}
                      onClick={() => selectChat(chat.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectChat(chat.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`group flex items-center justify-between gap-2 px-2.5 py-2 border-2 border-[#111111] transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#fde047] shadow-[3px_3px_0_#111] -translate-x-0.5 -translate-y-0.5 font-bold"
                          : "bg-white hover:bg-[#f4eedc] font-medium"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {editingChatId === chat.id ? (
                          <input
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") void commitRename();
                              if (e.key === "Escape") setEditingChatId(null);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-white border-2 border-[#111111] px-1.5 py-0.5 text-[12px] font-bold text-[#111111] focus:outline-none"
                          />
                        ) : (
                          <span className="text-[12.5px] text-[#111111] truncate">
                            {chat.title}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => startRename(chat.id, chat.title, e)}
                          className="w-6 h-6 bg-white border-2 border-[#111111] flex items-center justify-center text-[#111111] hover:bg-[#60a5fa] cursor-pointer"
                          title="Rename"
                        >
                          <EditIcon size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => void handleDelete(chat.id, e)}
                          className={`w-6 h-6 border-2 border-[#111111] flex items-center justify-center text-[#111111] cursor-pointer ${
                            deletingChatId === chat.id ? "bg-[#ff6b6b]" : "bg-white hover:bg-[#ff6b6b]"
                          }`}
                          title={deletingChatId === chat.id ? "Confirm delete" : "Delete"}
                        >
                          <TrashIcon size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Backend Status Footer */}
        <button
          type="button"
          onClick={() => {
            setArchiveOpen(false);
            setBackendModalOpen(true);
          }}
          className="px-4 py-3 border-t-[3px] border-[#111111] bg-[#111111] text-white flex items-center justify-between hover:bg-[#222222] transition-colors cursor-pointer shrink-0"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 border border-white shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span className="font-mono text-[10.5px] font-bold uppercase truncate">
              {backendInfo.status === "online"
                ? `${backendInfo.version === "v2" ? "API v2" : "API v1"} · ${backendInfo.latencyMs ?? 0}ms`
                : backendInfo.status === "offline"
                ? "API OFFLINE"
                : "PROBING..."}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-[#fde047] uppercase">
            Check →
          </span>
        </button>
      </div>
    </>
  );
}
