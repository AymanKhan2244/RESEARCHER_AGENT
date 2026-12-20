"use client";

/* ─────────────────────────────────────────
   Toast — Subtle Status Confirmation
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { CheckIcon } from "./Icons";

export default function CopyToast() {
  const { toastMsg } = useChatContext();
  if (!toastMsg) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] animate-rise no-print"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] shadow-popover text-[12px] font-medium">
        <CheckIcon size={13} />
        <span>{toastMsg}</span>
      </div>
    </div>
  );
}
