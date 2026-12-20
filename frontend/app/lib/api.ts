/* ─────────────────────────────────────────
   API Client + Backend Capability Inspector
───────────────────────────────────────── */

import { API_BASE } from "./constants";
import { generateId } from "./utils";
import type { ApiChatResponse, BackendInfo, Chat, ResearchConfig } from "./types";

function normaliseChat(raw: Record<string, unknown>): Chat {
  const messages = Array.isArray(raw.messages) ? raw.messages : [];
  return {
    id: raw.id as string,
    title: raw.title as string,
    created_at: (raw.created_at ?? 0) as number,
    messages: messages.map((m: Record<string, string>) => ({
      id: generateId(),
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  };
}

/**
 * Inspect the connected backend to detect v2 (/health with modes + sources)
 * vs older deployed API (/openapi.json without analysis_mode / sources).
 */
export async function probeBackend(): Promise<BackendInfo> {
  const start = performance.now();
  try {
    const healthRes = await fetch(`${API_BASE}/health`, { cache: "no-store" });
    if (healthRes.ok) {
      const data = await healthRes.json();
      return {
        url: API_BASE,
        status: "online",
        version: "v2",
        supportsModes: true,
        supportsSources: Boolean(data?.features?.sources),
        model: data?.model,
        latencyMs: Math.round(performance.now() - start),
      };
    }
  } catch {
    // Try OpenAPI probe below in case /health simply doesn't exist (legacy v1)
  }

  try {
    const specRes = await fetch(`${API_BASE}/openapi.json`, { cache: "no-store" });
    if (specRes.ok) {
      const spec = await specRes.json();
      const props = spec?.components?.schemas?.Query?.properties ?? {};
      const hasModes = "analysis_mode" in props;
      return {
        url: API_BASE,
        status: "online",
        version: hasModes ? "v2" : "v1-legacy",
        supportsModes: hasModes,
        supportsSources: false,
        latencyMs: Math.round(performance.now() - start),
      };
    }
  } catch (err) {
    return {
      url: API_BASE,
      status: "offline",
      version: "unknown",
      supportsModes: false,
      supportsSources: false,
      error: (err as Error).message,
    };
  }

  return {
    url: API_BASE,
    status: "offline",
    version: "unknown",
    supportsModes: false,
    supportsSources: false,
    error: "Backend did not respond to health check",
  };
}

export async function fetchChats(): Promise<Chat[]> {
  const res = await fetch(`${API_BASE}/chats`);
  if (!res.ok) throw new Error(`Failed to fetch chats: ${res.status}`);
  const data: Record<string, unknown>[] = await res.json();
  return data.map(normaliseChat);
}

export async function createChat(): Promise<Chat> {
  const res = await fetch(`${API_BASE}/chats`, { method: "POST" });
  if (!res.ok) throw new Error(`Failed to create chat: ${res.status}`);
  return normaliseChat(await res.json());
}

export async function deleteChat(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/chats/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Failed to delete chat: ${res.status}`);
}

export async function renameChat(id: string, title: string): Promise<void> {
  const res = await fetch(`${API_BASE}/chats/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error(`Failed to rename chat: ${res.status}`);
}

export async function sendMessage(
  chatId: string,
  message: string,
  config: ResearchConfig,
  signal?: AbortSignal
): Promise<ApiChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      chat_id: chatId,
      analysis_mode: config.analysisMode,
      depth: config.depth,
      point_count: config.pointCount,
      time_range: config.timeRange,
      include_images: config.includeImages,
      focus_area: config.focusArea.trim() || undefined,
    }),
    signal,
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson?.detail) detail = String(errJson.detail);
    } catch {
      // ignore
    }
    throw new Error(detail);
  }
  return res.json();
}
