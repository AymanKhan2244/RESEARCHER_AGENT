"use client";

/* ─────────────────────────────────────────
   Guardrail Toast — Policy Alert Banner
───────────────────────────────────────── */

import { useChatContext } from "../context/ChatContext";
import { CloseIcon, ShieldAlertIcon } from "./Icons";

export default function GuardrailToast() {
  const { guardrailMsg, dismissGuardrail } = useChatContext();
  if (!guardrailMsg) return null;

  return (
    <div
      className="fixed top-14 left-1/2 -translate-x-1/2 z-[60] w-[92vw] max-w-md animate-drop no-print"
      role="alert"
      aria-live="assertive"
    >
      <div className="rounded-lg bg-[var(--bg-surface)] border border-[var(--mode-market-border)] shadow-popover p-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-md bg-[var(--mode-market-soft)] text-[var(--mode-market)] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlertIcon size={15} />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] font-semibold text-[var(--mode-market)]">
              Guardrail Triggered
            </p>
            <p className="text-[12px] text-[var(--ink-secondary)] leading-snug mt-0.5 line-clamp-2">
              {guardrailMsg}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissGuardrail}
          className="w-6 h-6 rounded flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] shrink-0 cursor-pointer"
          aria-label="Dismiss alert"
        >
          <CloseIcon size={13} />
        </button>
      </div>
    </div>
  );
}
