"use client";

/* ─────────────────────────────────────────
   Sidebar — Collapsible Research Archive
   Rail (268px expanded / 56px compact)
───────────────────────────────────────── */

import { useState } from "react";
import { useChatContext } from "../context/ChatContext";
import { groupChatsByDate, getModKey } from "../lib/utils";
import {
  EditIcon,
  MeridianMark,
  PanelLeftIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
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
    drawerOpen,
    setDrawerOpen,
    sidebarCollapsed,
    setSidebarCollapsed,
    setAnalysisMode,
    sendMessage,
    loading,
    backendStatus,
    retryConnection,
  } = useChatContext();

  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const modKey = getModKey();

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

  const launchDeskBrief = async (mode: "ai_news" | "market_trends") => {
    if (loading) return;
    setAnalysisMode(mode);
    setDrawerOpen(false);
    const chatId = await createNewChat();
    if (mode === "ai_news") {
      await sendMessage(
        "What are the most significant AI news stories, frontier model releases, and breakthroughs right now?",
        { analysisMode: "ai_news", timeRange: "day", focusArea: "models, labs & benchmarks" },
        chatId
      );
    } else {
      await sendMessage(
        "Analyze current global tech and AI market trends, capital flows, and sector momentum",
        { analysisMode: "market_trends", timeRange: "week", focusArea: "sector momentum & catalysts" },
        chatId
      );
    }
  };

  const statusMeta =
    backendStatus === "online"
      ? { label: "Engine Online", dot: "bg-[var(--mode-news)]", text: "text-[var(--ink-secondary)]" }
      : backendStatus === "offline"
      ? { label: "Offline — Retry", dot: "bg-[var(--danger)]", text: "text-[var(--danger)]" }
      : { label: "Connecting…", dot: "bg-[var(--mode-market)] animate-pulse", text: "text-[var(--ink-muted)]" };

  return (
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 h-screen shrink-0 bg-[var(--bg-rail)] border-r border-[var(--border-subtle)] flex flex-col transition-all duration-200 ease-out no-print ${
          drawerOpen ? "translate-x-0 w-[268px]" : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-[56px]" : "lg:w-[268px]"}`}
        role="navigation"
        aria-label="Research dossier archive"
      >
        {/* Brand Masthead */}
        <div className="h-12 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="w-8 h-8 mx-auto rounded-md flex items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              title={`Expand archive (${modKey}+B)`}
              aria-label="Expand sidebar"
            >
              <MeridianMark size={18} />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => void createNewChat()}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                title="New research dossier"
              >
                <span className="w-7 h-7 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] flex items-center justify-center shrink-0">
                  <MeridianMark size={15} />
                </span>
                <div className="flex flex-col items-start leading-none">
                  <span className="font-serif text-[17px] font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                    Meridian
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--ink-muted)] mt-0.5">
                    Research Desk
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                className="hidden lg:flex w-7 h-7 rounded-md items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                title={`Collapse archive (${modKey}+B)`}
                aria-label="Collapse sidebar"
              >
                <PanelLeftIcon size={15} />
              </button>
            </>
          )}
        </div>

        {/* Compact Icon Rail Body */}
        {sidebarCollapsed ? (
          <div className="hidden lg:flex flex-col items-center gap-2 py-3 flex-1">
            <button
              type="button"
              onClick={() => void createNewChat()}
              className="w-9 h-9 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
              title="New Dossier"
              aria-label="New Dossier"
            >
              <PlusIcon size={16} />
            </button>

            <div className="w-6 h-px bg-[var(--border-subtle)] my-1" />

            <button
              type="button"
              disabled={loading}
              onClick={() => void launchDeskBrief("ai_news")}
              className="w-9 h-9 rounded-md flex items-center justify-center text-[var(--mode-news)] hover:bg-[var(--mode-news-soft)] transition-colors disabled:opacity-40 cursor-pointer"
              title="Run Live AI News Wire"
              aria-label="AI News Wire"
            >
              <ZapIcon size={15} />
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void launchDeskBrief("market_trends")}
              className="w-9 h-9 rounded-md flex items-center justify-center text-[var(--mode-market)] hover:bg-[var(--mode-market-soft)] transition-colors disabled:opacity-40 cursor-pointer"
              title="Run Market Trends Pulse"
              aria-label="Market Trends Pulse"
            >
              <TrendingUpIcon size={15} />
            </button>

            <div className="mt-auto">
              <button
                type="button"
                onClick={() => (backendStatus === "offline" ? retryConnection() : setSidebarCollapsed(false))}
                className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                title={statusMeta.label}
                aria-label={statusMeta.label}
              >
                <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Primary Action + Quick Desks */}
            <div className="p-3 space-y-2 border-b border-[var(--border-subtle)] shrink-0">
              <button
                type="button"
                onClick={() => void createNewChat()}
                className="w-full h-9 px-3 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] hover:opacity-92 active:scale-[0.99] transition-all flex items-center justify-between text-[12.5px] font-medium cursor-pointer"
                aria-label="Create new research dossier"
              >
                <span className="flex items-center gap-2">
                  <PlusIcon size={14} />
                  <span>New Dossier</span>
                </span>
                <kbd className="font-mono text-[10px] opacity-65">{modKey}+N</kbd>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void launchDeskBrief("ai_news")}
                  className="h-8 px-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--mode-news-border)] hover:bg-[var(--mode-news-soft)] text-[var(--mode-news)] flex items-center justify-center gap-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-45 cursor-pointer"
                >
                  <ZapIcon size={12} />
                  <span>AI News</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void launchDeskBrief("market_trends")}
                  className="h-8 px-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--mode-market-border)] hover:bg-[var(--mode-market-soft)] text-[var(--mode-market)] flex items-center justify-center gap-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-45 cursor-pointer"
                >
                  <TrendingUpIcon size={12} />
                  <span>Markets</span>
                </button>
              </div>
            </div>

            {/* Archive Filter */}
            <div className="px-3 pt-3 pb-2 shrink-0">
              <div className="relative">
                <SearchIcon
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search archive…"
                  className="w-full h-8 pl-8 pr-2.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[12px] text-[var(--ink-primary)] placeholder:text-[var(--ink-faint)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
                  aria-label="Filter saved dossiers"
                />
              </div>
            </div>

            {/* Date-Grouped Dossier List */}
            <div className="flex-1 overflow-y-auto px-2 pb-3 scrollbar-thin">
              {groups.length === 0 && (
                <p className="text-center text-[12px] text-[var(--ink-muted)] py-8 px-3">
                  {searchQuery ? "No dossiers match your filter." : "Your research archive is empty."}
                </p>
              )}

              {groups.map((group) => (
                <div key={group.label} className="mb-3.5">
                  <div className="px-2 py-1">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-[var(--ink-faint)]">
                      {group.label}
                    </span>
                  </div>

                  <nav className="space-y-0.5" aria-label={`${group.label} dossiers`}>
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
                          aria-current={isActive ? "page" : undefined}
                          className={`group relative flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-subtle)] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                              : "text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] border border-transparent"
                          }`}
                        >
                          {isActive && (
                            <span
                              className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-[var(--accent-primary)]"
                              aria-hidden="true"
                            />
                          )}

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
                                className="w-full bg-[var(--bg-subtle)] border border-[var(--border-strong)] rounded px-1.5 py-0.5 text-[12.5px] text-[var(--ink-primary)] focus:outline-none"
                                aria-label="Rename dossier"
                              />
                            ) : (
                              <span className={`text-[12.5px] truncate ${isActive ? "font-medium" : ""}`}>
                                {chat.title}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                            <button
                              type="button"
                              onClick={(e) => startRename(chat.id, chat.title, e)}
                              className="w-6 h-6 rounded flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                              title="Rename"
                              aria-label={`Rename ${chat.title}`}
                            >
                              <EditIcon size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => void handleDelete(chat.id, e)}
                              className={`w-6 h-6 rounded flex items-center justify-center transition-colors cursor-pointer ${
                                deletingChatId === chat.id
                                  ? "text-[var(--danger)] bg-[var(--danger-soft)]"
                                  : "text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                              }`}
                              title={deletingChatId === chat.id ? "Click again to confirm" : "Delete"}
                              aria-label={deletingChatId === chat.id ? `Confirm delete ${chat.title}` : `Delete ${chat.title}`}
                            >
                              <TrashIcon size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </nav>
                </div>
              ))}
            </div>

            {/* Footer Status Bar */}
            <div className="px-3 py-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => backendStatus === "offline" && retryConnection()}
                className={`flex items-center gap-2 text-[11px] font-medium ${statusMeta.text} ${
                  backendStatus === "offline" ? "hover:underline cursor-pointer" : "cursor-default"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                <span>{statusMeta.label}</span>
                {backendStatus === "offline" && <RefreshIcon size={11} />}
              </button>
              <span className="font-mono text-[9.5px] text-[var(--ink-faint)]">
                {chats.length} {chats.length === 1 ? "doc" : "docs"}
              </span>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
