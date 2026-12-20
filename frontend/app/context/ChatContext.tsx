"use client";

/* ─────────────────────────────────────────
   Chat & Workspace Context
   Single source of truth for sessions,
   research config, theme, layout & lightbox
───────────────────────────────────────── */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import * as api from "../lib/api";
import { API_BASE, DEFAULT_RESEARCH_CONFIG } from "../lib/constants";
import { generateId } from "../lib/utils";
import type {
  AnalysisMode,
  BackendStatus,
  Chat,
  LightboxImage,
  Message,
  ResearchConfig,
  ThemeMode,
} from "../lib/types";

type ChatContextType = {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | null;
  loading: boolean;
  initialLoading: boolean;
  backendStatus: BackendStatus;
  guardrailMsg: string | null;
  drawerOpen: boolean;
  sidebarCollapsed: boolean;
  inspectorOpen: boolean;
  searchQuery: string;
  toastMsg: string | null;
  researchConfig: ResearchConfig;
  controlsOpen: boolean;
  theme: ThemeMode;
  lightboxImage: LightboxImage | null;
  composerDraft: string;

  createNewChat: () => Promise<string | null>;
  selectChat: (id: string) => void;
  deleteChat: (id: string) => Promise<void>;
  renameChat: (id: string, title: string) => Promise<void>;
  sendMessage: (
    content: string,
    overrideConfig?: Partial<ResearchConfig>,
    targetChatId?: string | null
  ) => Promise<void>;
  cancelRequest: () => void;
  retryConnection: () => void;
  setDrawerOpen: (open: boolean) => void;
  setSidebarCollapsed: (v: boolean | ((p: boolean) => boolean)) => void;
  setInspectorOpen: (v: boolean | ((p: boolean) => boolean)) => void;
  dismissGuardrail: () => void;
  setSearchQuery: (q: string) => void;
  showToast: (msg: string) => void;
  setAnalysisMode: (mode: AnalysisMode) => void;
  updateResearchConfig: (patch: Partial<ResearchConfig>) => void;
  resetResearchConfig: () => void;
  setControlsOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  toggleTheme: () => void;
  setLightboxImage: (img: LightboxImage | null) => void;
  setComposerDraft: (text: string) => void;
};

const ChatContext = createContext<ChatContextType | null>(null);

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used within ChatProvider");
  return ctx;
}

function subscribeTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark"
    ? "dark"
    : "light";
}

function getThemeServerSnapshot(): ThemeMode {
  return "light";
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");
  const [guardrailMsg, setGuardrailMsg] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [researchConfig, setResearchConfig] = useState<ResearchConfig>(
    DEFAULT_RESEARCH_CONFIG
  );
  const [controlsOpen, setControlsOpen] = useState(false);
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [composerDraft, setComposerDraft] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const currentChat = chats.find((c) => c.id === currentChatId) ?? null;

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = getThemeSnapshot() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("meridian-theme", next);
    } catch {
      // ignore
    }
  }, []);

  /* Shared chat loader (triggered on retry) */
  const loadChats = useCallback(async () => {
    setBackendStatus("checking");
    try {
      const data = await api.fetchChats();
      setBackendStatus("online");
      setChats(data);
      if (data.length > 0) {
        setCurrentChatId((prev) =>
          prev && data.some((c) => c.id === prev) ? prev : data[0].id
        );
      } else {
        const nc = await api.createChat();
        setChats([nc]);
        setCurrentChatId(nc.id);
      }
    } catch (err) {
      console.error("Failed to load chats:", err);
      setBackendStatus("offline");
      setChats((prev) => {
        if (prev.length > 0) return prev;
        const localId = `local-${generateId()}`;
        setCurrentChatId(localId);
        return [
          {
            id: localId,
            title: "New Research",
            created_at: Date.now(),
            messages: [],
          },
        ];
      });
    } finally {
      setInitialLoading(false);
    }
  }, []);

  /* Initial async fetch — only sets state inside promise callbacks */
  useEffect(() => {
    let active = true;
    api
      .fetchChats()
      .then(async (data) => {
        if (!active) return;
        setBackendStatus("online");
        setChats(data);
        if (data.length > 0) {
          setCurrentChatId(data[0].id);
        } else {
          const nc = await api.createChat();
          if (!active) return;
          setChats([nc]);
          setCurrentChatId(nc.id);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load chats:", err);
        setBackendStatus("offline");
        const localId = `local-${generateId()}`;
        setChats([
          {
            id: localId,
            title: "New Research",
            created_at: Date.now(),
            messages: [],
          },
        ]);
        setCurrentChatId(localId);
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  /* Auto-dismiss guardrail toast */
  useEffect(() => {
    if (!guardrailMsg) return;
    const t = setTimeout(() => setGuardrailMsg(null), 6500);
    return () => clearTimeout(t);
  }, [guardrailMsg]);

  /* Auto-dismiss status toast */
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const showToast = useCallback((msg: string) => setToastMsg(msg), []);
  const dismissGuardrail = useCallback(() => setGuardrailMsg(null), []);

  const createNewChat = useCallback(async (): Promise<string | null> => {
    // Reuse current empty session if it already has no messages
    const existing = chats.find((c) => c.id === currentChatId);
    if (existing && existing.messages.length === 0) {
      setDrawerOpen(false);
      return existing.id;
    }

    try {
      const nc = await api.createChat();
      setBackendStatus("online");
      setChats((prev) => [nc, ...prev]);
      setCurrentChatId(nc.id);
      setDrawerOpen(false);
      return nc.id;
    } catch (e) {
      console.error("Failed to create chat:", e);
      setBackendStatus("offline");
      const fallback: Chat = {
        id: `local-${generateId()}`,
        title: "New Research",
        created_at: Date.now(),
        messages: [],
      };
      setChats((prev) => [fallback, ...prev]);
      setCurrentChatId(fallback.id);
      setDrawerOpen(false);
      return fallback.id;
    }
  }, [chats, currentChatId]);

  const selectChat = useCallback((id: string) => {
    setCurrentChatId(id);
    setDrawerOpen(false);
  }, []);

  const deleteChatAction = useCallback(
    async (id: string) => {
      try {
        if (!id.startsWith("local-")) {
          await api.deleteChat(id);
        }
        setChats((prev) => {
          const updated = prev.filter((c) => c.id !== id);
          if (currentChatId === id) {
            if (updated.length > 0) {
              setCurrentChatId(updated[0].id);
            } else {
              api
                .createChat()
                .then((nc) => {
                  setChats([nc]);
                  setCurrentChatId(nc.id);
                })
                .catch(() => {
                  const localId = `local-${generateId()}`;
                  setChats([
                    {
                      id: localId,
                      title: "New Research",
                      created_at: Date.now(),
                      messages: [],
                    },
                  ]);
                  setCurrentChatId(localId);
                });
              return [];
            }
          }
          return updated;
        });
        showToast("Dossier removed");
      } catch (e) {
        console.error("Failed to delete chat:", e);
        showToast("Could not delete dossier");
      }
    },
    [currentChatId, showToast]
  );

  const renameChatAction = useCallback(async (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    try {
      if (!id.startsWith("local-")) {
        await api.renameChat(id, trimmed);
      }
      setChats((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: trimmed } : c))
      );
    } catch (e) {
      console.error("Failed to rename chat:", e);
    }
  }, []);

  const setAnalysisMode = useCallback((analysisMode: AnalysisMode) => {
    setResearchConfig((prev) => ({
      ...prev,
      analysisMode,
      timeRange:
        analysisMode === "ai_news" && prev.timeRange === "all"
          ? "week"
          : prev.timeRange,
    }));
  }, []);

  const updateResearchConfig = useCallback(
    (patch: Partial<ResearchConfig>) => {
      setResearchConfig((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const resetResearchConfig = useCallback(() => {
    setResearchConfig(DEFAULT_RESEARCH_CONFIG);
  }, []);

  const sendMessageAction = useCallback(
    async (
      content: string,
      overrideConfig?: Partial<ResearchConfig>,
      targetChatId?: string | null
    ) => {
      const trimmed = content.trim();
      if (!trimmed || loading) return;

      const effectiveConfig: ResearchConfig = {
        ...researchConfig,
        ...overrideConfig,
      };

      let chatId = targetChatId ?? currentChatId;
      const isLocal = !chatId || chatId.startsWith("local-");

      if (isLocal || !chats.find((c) => c.id === chatId)) {
        try {
          const nc = await api.createChat();
          setBackendStatus("online");
          setChats((prev) => {
            const cleaned = prev.filter((c) => !c.id.startsWith("local-") || c.messages.length > 0);
            return [nc, ...cleaned];
          });
          chatId = nc.id;
          setCurrentChatId(chatId);
        } catch (e) {
          console.error("Failed to create chat for send:", e);
          setBackendStatus("offline");
          if (!chatId) {
            const fallbackId = `local-${generateId()}`;
            setChats((prev) => [
              {
                id: fallbackId,
                title: trimmed.slice(0, 44) + (trimmed.length > 44 ? "…" : ""),
                created_at: Date.now(),
                messages: [],
              },
              ...prev,
            ]);
            chatId = fallbackId;
            setCurrentChatId(chatId);
          }
        }
      }

      if (!chatId) {
        const fallbackId = `local-${generateId()}`;
        setChats((prev) => [
          {
            id: fallbackId,
            title: trimmed.slice(0, 44) + (trimmed.length > 44 ? "…" : ""),
            created_at: Date.now(),
            messages: [],
          },
          ...prev,
        ]);
        chatId = fallbackId;
        setCurrentChatId(chatId);
      }

      const activeId: string = chatId;
      const userMsg: Message = {
        id: generateId(),
        role: "user",
        content: trimmed,
        analysisMode: effectiveConfig.analysisMode,
        createdAt: Date.now(),
      };

      setChats((prev) =>
        prev.map((c) => {
          if (c.id !== activeId) return c;
          const isFirst = c.messages.length === 0;
          return {
            ...c,
            title: isFirst
              ? trimmed.slice(0, 48) + (trimmed.length > 48 ? "…" : "")
              : c.title,
            messages: [...c.messages, userMsg],
          };
        })
      );

      setControlsOpen(false);
      setLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const data = await api.sendMessage(
          activeId,
          trimmed,
          effectiveConfig,
          controller.signal
        );
        setBackendStatus("online");
        const responseText = data.response ?? "No response received.";

        const isGuardrail =
          data.is_guardrail ??
          (!responseText.includes("###") &&
            /\b(cannot|unable|not able|off-topic|inappropriate|restricted)\b/i.test(
              responseText
            ));

        if (isGuardrail) {
          setGuardrailMsg(responseText);
        }

        const assistantMsg: Message = {
          id: generateId(),
          role: "assistant",
          content: responseText,
          analysisMode: data.analysis_mode ?? effectiveConfig.analysisMode,
          isGuardrail,
          createdAt: Date.now(),
        };

        setChats((prev) =>
          prev.map((c) =>
            c.id === activeId
              ? { ...c, messages: [...c.messages, assistantMsg] }
              : c
          )
        );
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          const cancelMsg: Message = {
            id: generateId(),
            role: "assistant",
            content:
              "🛑 **Research Cancelled**\n\nThis investigation was stopped before synthesis completed.",
            analysisMode: effectiveConfig.analysisMode,
            createdAt: Date.now(),
          };
          setChats((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? { ...c, messages: [...c.messages, cancelMsg] }
                : c
            )
          );
        } else {
          setBackendStatus("offline");
          const errorMsg: Message = {
            id: generateId(),
            role: "assistant",
            content: `⚠️ **Connection Error**\n\nUnable to reach the Meridian research engine at \`${API_BASE}\`. Verify the FastAPI server is running and try again.\n\n\`\`\`\nuvicorn main:app --reload\n\`\`\``,
            analysisMode: effectiveConfig.analysisMode,
            createdAt: Date.now(),
          };
          setChats((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? { ...c, messages: [...c.messages, errorMsg] }
                : c
            )
          );
        }
      } finally {
        setLoading(false);
        abortRef.current = null;
      }
    },
    [loading, currentChatId, chats, researchConfig]
  );

  const cancelRequest = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const retryConnection = useCallback(() => {
    void loadChats();
  }, [loadChats]);

  return (
    <ChatContext.Provider
      value={{
        chats,
        currentChatId,
        currentChat,
        loading,
        initialLoading,
        backendStatus,
        guardrailMsg,
        drawerOpen,
        sidebarCollapsed,
        inspectorOpen,
        searchQuery,
        toastMsg,
        researchConfig,
        controlsOpen,
        theme,
        lightboxImage,
        composerDraft,
        createNewChat,
        selectChat,
        deleteChat: deleteChatAction,
        renameChat: renameChatAction,
        sendMessage: sendMessageAction,
        cancelRequest,
        retryConnection,
        setDrawerOpen,
        setSidebarCollapsed,
        setInspectorOpen,
        dismissGuardrail,
        setSearchQuery,
        showToast,
        setAnalysisMode,
        updateResearchConfig,
        resetResearchConfig,
        setControlsOpen,
        toggleTheme,
        setLightboxImage,
        setComposerDraft,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}
