/* ─────────────────────────────────────────
   Utilities — Meridian Research Intelligence
───────────────────────────────────────── */

import type { Chat } from "./types";

export function generateId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function getOS(): "mac" | "windows" | "linux" | "unknown" {
  if (typeof navigator === "undefined") return "unknown";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("mac")) return "mac";
  if (ua.includes("win")) return "windows";
  if (ua.includes("linux")) return "linux";
  return "unknown";
}

export function getModKey(): string {
  return getOS() === "mac" ? "⌘" : "Ctrl";
}

export function groupChatsByDate(
  chats: Chat[]
): { label: string; chats: Chat[] }[] {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const today = todayStart.getTime();
  const yesterday = today - 86_400_000;
  const lastWeek = today - 7 * 86_400_000;

  const groups: Record<string, Chat[]> = {
    Today: [],
    Yesterday: [],
    "Previous 7 Days": [],
    Archive: [],
  };

  for (const chat of chats) {
    const ts = chat.created_at;
    if (ts >= today) groups["Today"].push(chat);
    else if (ts >= yesterday) groups["Yesterday"].push(chat);
    else if (ts >= lastWeek) groups["Previous 7 Days"].push(chat);
    else groups["Archive"].push(chat);
  }

  return Object.entries(groups)
    .filter(([, list]) => list.length > 0)
    .map(([label, list]) => ({ label, chats: list }));
}

export function downloadMarkdown(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename.endsWith(".md") ? filename : `${filename}.md`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function chatToMarkdown(chat: Chat): string {
  const lines: string[] = [
    `# ${chat.title}`,
    ``,
    `*Exported from Meridian Research Desk — ${new Date().toLocaleString()}*`,
    ``,
    `---`,
    ``,
  ];

  for (const msg of chat.messages) {
    if (msg.role === "user") {
      lines.push(`## Query`);
      lines.push(``);
      lines.push(msg.content);
    } else {
      lines.push(`## Intelligence Dossier`);
      lines.push(``);
      lines.push(msg.content);
    }
    lines.push(``);
    lines.push(`---`);
    lines.push(``);
  }

  return lines.join("\n");
}

export function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}m ${sec.toString().padStart(2, "0")}s`;
}

export function formatShortDate(ts?: number): string {
  if (!ts) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(new Date(ts));
  } catch {
    return "";
  }
}

export function formatEditorialToday(): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
  } catch {
    return "";
  }
}
