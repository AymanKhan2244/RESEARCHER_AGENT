"use client";

import { useEffect } from "react";
import { useChatContext } from "../context/ChatContext";
import {
  CheckIcon,
  CloseIcon,
  RefreshIcon,
  ServerIcon,
  ShieldAlertIcon,
} from "./Icons";

export default function BackendModal() {
  const { backendModalOpen, setBackendModalOpen, backendInfo, refreshBackend } =
    useChatContext();

  useEffect(() => {
    if (!backendModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBackendModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [backendModalOpen, setBackendModalOpen]);

  if (!backendModalOpen) return null;

  const isV2 = backendInfo.version === "v2";
  const isOnline = backendInfo.status === "online";

  return (
    <div
      className="fixed inset-0 z-[75] bg-[#111111]/65 flex items-center justify-center p-4 no-print"
      onClick={() => setBackendModalOpen(false)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="nb-card-lg w-full max-w-lg bg-[#fffbf0] overflow-hidden animate-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#60a5fa] border-b-[3px] border-[#111111] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 bg-white border-2 border-[#111111] flex items-center justify-center text-[#111111] shrink-0">
              <ServerIcon size={16} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[17px] font-bold uppercase text-[#111111] leading-none">
                Backend Inspector
              </h2>
              <p className="font-mono text-[10px] font-bold text-[#111111]/75 truncate mt-0.5">
                {backendInfo.url}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBackendModalOpen(false)}
            className="nb-btn-sm w-8 h-8 bg-[#ff6b6b] text-[#111111] flex items-center justify-center cursor-pointer"
          >
            <CloseIcon size={15} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div
              className="p-3 border-2 border-[#111111] shadow-[3px_3px_0_#111]"
              style={{ backgroundColor: isOnline ? "#a3e635" : backendInfo.status === "offline" ? "#ff6b6b" : "#fde047" }}
            >
              <div className="font-mono text-[9.5px] font-extrabold uppercase text-[#111111]/70">
                Status
              </div>
              <div className="font-mono text-[13px] font-extrabold uppercase text-[#111111] mt-0.5">
                {backendInfo.status}
              </div>
            </div>
            <div className="p-3 bg-white border-2 border-[#111111] shadow-[3px_3px_0_#111]">
              <div className="font-mono text-[9.5px] font-extrabold uppercase text-[#5a5a55]">
                Schema
              </div>
              <div className="font-mono text-[13px] font-extrabold text-[#111111] mt-0.5">
                {isV2 ? "V2.0" : backendInfo.version === "v1-legacy" ? "V1 OLD" : "N/A"}
              </div>
            </div>
            <div className="p-3 bg-white border-2 border-[#111111] shadow-[3px_3px_0_#111]">
              <div className="font-mono text-[9.5px] font-extrabold uppercase text-[#5a5a55]">
                Latency
              </div>
              <div className="font-mono text-[13px] font-extrabold text-[#111111] mt-0.5">
                {backendInfo.latencyMs !== undefined ? `${backendInfo.latencyMs}ms` : "—"}
              </div>
            </div>
          </div>

          <div className="border-[2.5px] border-[#111111] bg-white divide-y-2 divide-[#111111]">
            {[
              { label: "Session Persistence (/chats)", ok: isOnline },
              { label: "Modes, Depth & Focus Lens", ok: backendInfo.supportsModes },
              { label: "Verified Source Citations", ok: backendInfo.supportsSources },
              { label: "Health Endpoint (/health)", ok: isV2 },
            ].map((item) => (
              <div key={item.label} className="px-3.5 py-2.5 flex items-center justify-between text-[12.5px] font-bold text-[#111111]">
                <span>{item.label}</span>
                {item.ok ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#a3e635] border-2 border-[#111111] font-mono text-[9.5px] font-extrabold uppercase">
                    <CheckIcon size={11} /> ON
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#fde047] border-2 border-[#111111] font-mono text-[9.5px] font-extrabold uppercase">
                    <ShieldAlertIcon size={11} /> OFF
                  </span>
                )}
              </div>
            ))}
          </div>

          {backendInfo.version === "v1-legacy" && (
            <div className="p-3.5 bg-[#fde047] border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111] text-[12px] font-bold text-[#111111] leading-snug">
              Live server runs an older <code className="font-mono bg-white px-1 border border-[#111]">main.py</code>. Deploy your updated local backend (or set <code className="font-mono bg-white px-1 border border-[#111]">NEXT_PUBLIC_API_URL=http://127.0.0.1:8000</code>) for full v2 support.
            </div>
          )}

          {backendInfo.status === "offline" && (
            <div className="p-3.5 bg-[#ff6b6b] border-[2.5px] border-[#111111] shadow-[3px_3px_0_#111] text-[12px] font-bold text-[#111111]">
              {backendInfo.error || "Cannot reach backend."}{" "}
              Run <code className="font-mono bg-white px-1 border border-[#111]">uvicorn main:app --reload</code>.
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void refreshBackend()}
              className="nb-btn h-9 px-4 bg-[#111111] text-[#fde047] font-mono text-[11px] font-extrabold uppercase inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshIcon size={13} />
              Re-Probe API
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
