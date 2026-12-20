"use client";

import { useChatContext } from "../context/ChatContext";
import { CloseIcon, ShieldAlertIcon } from "./Icons";

export default function GuardrailToast() {
  const { guardrailMsg, dismissGuardrail } = useChatContext();
  if (!guardrailMsg) return null;

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[65] w-[92vw] max-w-md animate-rise no-print" role="alert">
      <div className="nb-card bg-[#fde047] p-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="w-8 h-8 bg-[#111111] text-[#fde047] flex items-center justify-center shrink-0">
            <ShieldAlertIcon size={16} />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#111111]">
              Guardrail Triggered
            </p>
            <p className="text-[12px] font-bold text-[#111111] leading-snug mt-0.5 line-clamp-2">
              {guardrailMsg}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissGuardrail}
          className="nb-btn-sm w-6 h-6 bg-white text-[#111111] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <CloseIcon size={12} />
        </button>
      </div>
    </div>
  );
}
