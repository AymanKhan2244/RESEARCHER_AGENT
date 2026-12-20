"use client";

import { useChatContext } from "../context/ChatContext";
import { CheckIcon } from "./Icons";

export default function CopyToast() {
  const { toastMsg } = useChatContext();
  if (!toastMsg) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[65] animate-rise no-print" role="status">
      <div className="nb-card-sm bg-[#a3e635] px-3.5 py-2 flex items-center gap-2 font-mono text-[11px] font-extrabold uppercase text-[#111111]">
        <CheckIcon size={13} strokeWidth={2.5} />
        <span>{toastMsg}</span>
      </div>
    </div>
  );
}
