/* ─────────────────────────────────────────
   API Client — Meridian Research Intelligence
───────────────────────────────────────── */

import { API_BASE } from "./constants";
import { generateId } from "./utils";
import type { Chat, ApiChatResponse, ResearchConfig } from "./types";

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
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
