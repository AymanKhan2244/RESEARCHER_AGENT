"use client";

/* ─────────────────────────────────────────
   Aether Context — Live Atmosphere,
   Sessions, Config & Backend Telemetry
───────────────────────────────────────── */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  type ReactNode,
} from "react";
import * as api from "../lib/api";
import { API_BASE, DEFAULT_RESEARCH_CONFIG } from "../lib/constants";
import { generateId } from "../lib/utils";
import type {
  AnalysisMode,
  BackendInfo,
  Chat,
  LightboxImage,
  Message,
  ResearchConfig,
} from "../lib/types";

type ChatContextType = {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | null;
  loading: boolean;
  initialLoading: boolean;
  backendInfo: BackendInfo;
  guardrailMsg: string | null;
  archiveOpen: boolean;
  backendModalOpen: boolean;
  searchQuery: string;
  toastMsg: string | null;
  researchConfig: ResearchConfig;
  controlsOpen: boolean;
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
  refreshBackend: () => Promise<void>;
  setArchiveOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setBackendModalOpen: (open: boolean) => void;
  dismissGuardrail: () => void;
  setSearchQuery: (q: string) => void;
  showToast: (msg: string) => void;
  setAnalysisMode: (mode: AnalysisMode) => void;
  updateResearchConfig: (patch: Partial<ResearchConfig>) => void;
  resetResearchConfig: () => void;
  setControlsOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  setLightboxImage: (img: LightboxImage | null) => void;
  setComposerDraft: (text: string) => void;
};

const ChatContext = createContext<ChatContextType | null>(null);

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext must be used within ChatProvider");
  return ctx;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [backendInfo, setBackendInfo] = useState<BackendInfo>({
    url: API_BASE,
    status: "checking",
    version: "unknown",
    supportsModes: false,
    supportsSources: false,
  });
  const [guardrailMsg, setGuardrailMsg] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [backendModalOpen, setBackendModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [researchConfig, setResearchConfig] = useState<ResearchConfig>(
    DEFAULT_RESEARCH_CONFIG
  );
  const [controlsOpen, setControlsOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [composerDraft, setComposerDraft] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const currentChat = chats.find((c) => c.id === currentChatId) ?? null;

  /* Dynamically shift entire workspace atmosphere color when switching engine */
  useEffect(() => {
    document.documentElement.setAttribute("data-mode", researchConfig.analysisMode);
  }, [researchConfig.analysisMode]);

  /* Initial async load: probe backend capabilities + fetch chats */
  useEffect(() => {
    let active = true;

    api.probeBackend().then((info) => {
      if (active) setBackendInfo(info);
    });

    api
      .fetchChats()
      .then(async (data) => {
        if (!active) return;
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
      .catch(() => {
        if (!active) return;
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

  useEffect(() => {
    if (!guardrailMsg) return;
    const t = setTimeout(() => setGuardrailMsg(null), 6500);
    return () => clearTimeout(t);
  }, [guardrailMsg]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2400);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const showToast = useCallback((msg: string) => setToastMsg(msg), []);
  const dismissGuardrail = useCallback(() => setGuardrailMsg(null), []);

  const refreshBackend = useCallback(async () => {
    setBackendInfo((prev) => ({ ...prev, status: "checking" }));
    const info = await api.probeBackend();
    setBackendInfo(info);
    if (info.status === "online") {
      try {
        const data = await api.fetchChats();
        if (data.length > 0) {
          setChats(data);
          setCurrentChatId((prev) =>
            prev && data.some((c) => c.id === prev) ? prev : data[0].id
          );
        }
      } catch {
        // ignore
      }
      showToast(`Connected (${info.version === "v2" ? "v2 Full" : "v1 Legacy"})`);
    } else {
      showToast("Backend unreachable");
    }
  }, [showToast]);

  const createNewChat = useCallback(async (): Promise<string | null> => {
    const existing = chats.find((c) => c.id === currentChatId);
    if (existing && existing.messages.length === 0) {
      setArchiveOpen(false);
      return existing.id;
    }

    try {
      const nc = await api.createChat();
      setChats((prev) => [nc, ...prev]);
      setCurrentChatId(nc.id);
      setArchiveOpen(false);
      return nc.id;
    } catch {
      const fallback: Chat = {
        id: `local-${generateId()}`,
        title: "New Research",
        created_at: Date.now(),
        messages: [],
      };
      setChats((prev) => [fallback, ...prev]);
      setCurrentChatId(fallback.id);
      setArchiveOpen(false);
      return fallback.id;
    }
  }, [chats, currentChatId]);

  const selectChat = useCallback((id: string) => {
    setCurrentChatId(id);
    setArchiveOpen(false);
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
        showToast("Session deleted");
      } catch {
        showToast("Failed to delete session");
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
    } catch {
      // ignore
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
      if (overrideConfig?.analysisMode) {
        setResearchConfig((prev) => ({ ...prev, ...overrideConfig }));
      }

      let chatId = targetChatId ?? currentChatId;
      if (!chatId || chatId.startsWith("local-") || !chats.find((c) => c.id === chatId)) {
        try {
          const nc = await api.createChat();
          setChats((prev) => {
            const cleaned = prev.filter(
              (c) => !c.id.startsWith("local-") || c.messages.length > 0
            );
            return [nc, ...cleaned];
          });
          chatId = nc.id;
          setCurrentChatId(chatId);
        } catch {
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
        const responseText = data.response ?? "No response received.";

        const isGuardrail =
          data.is_guardrail ??
          (!responseText.includes("###") &&
            /\b(cannot|unable|not able|off-topic|inappropriate|restricted|only answer questions related)\b/i.test(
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
          sources: data.sources,
          images: data.images,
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
          setChats((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? {
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: generateId(),
                        role: "assistant",
                        content:
                          "🛑 **Research Cancelled**\n\nExecution was aborted before synthesis finished.",
                        analysisMode: effectiveConfig.analysisMode,
                        createdAt: Date.now(),
                      },
                    ],
                  }
                : c
            )
          );
        } else {
          const detail = (err as Error).message || "Network error";
          setChats((prev) =>
            prev.map((c) =>
              c.id === activeId
                ? {
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: generateId(),
                        role: "assistant",
                        content: `⚠️ **Engine Error**\n\n${detail}\n\nCheck the backend inspector in the left dock to verify API status and endpoint compatibility (\`${API_BASE}\`).`,
                        analysisMode: effectiveConfig.analysisMode,
                        createdAt: Date.now(),
                      },
                    ],
                  }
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

  return (
    <ChatContext.Provider
      value={{
        chats,
        currentChatId,
        currentChat,
        loading,
        initialLoading,
        backendInfo,
        guardrailMsg,
        archiveOpen,
        backendModalOpen,
        searchQuery,
        toastMsg,
        researchConfig,
        controlsOpen,
        lightboxImage,
        composerDraft,
        createNewChat,
        selectChat,
        deleteChat: deleteChatAction,
        renameChat: renameChatAction,
        sendMessage: sendMessageAction,
        cancelRequest,
        refreshBackend,
        setArchiveOpen,
        setBackendModalOpen,
        dismissGuardrail,
        setSearchQuery,
        showToast,
        setAnalysisMode,
        updateResearchConfig,
        resetResearchConfig,
        setControlsOpen,
        setLightboxImage,
        setComposerDraft,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}
