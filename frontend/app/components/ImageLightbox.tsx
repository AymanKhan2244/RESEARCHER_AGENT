"use client";

import { useEffect } from "react";
import { useChatContext } from "../context/ChatContext";
import { CloseIcon, ExternalLinkIcon } from "./Icons";

export default function ImageLightbox() {
  const { lightboxImage, setLightboxImage } = useChatContext();

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxImage, setLightboxImage]);

  if (!lightboxImage) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#111111]/75 flex items-center justify-center p-4 sm:p-8 no-print"
      onClick={() => setLightboxImage(null)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="nb-card-lg max-w-4xl w-full bg-[#fffbf0] overflow-hidden animate-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#fde047] border-b-[3px] border-[#111111]">
          <div className="min-w-0">
            <div className="font-display text-[14px] font-bold uppercase text-[#111111] truncate">
              {lightboxImage.sectionTitle || lightboxImage.alt}
            </div>
            <div className="font-mono text-[10px] font-bold text-[#111111]/65 truncate">
              {lightboxImage.url}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={lightboxImage.url}
              target="_blank"
              rel="noopener noreferrer"
              className="nb-btn-sm h-7 px-2.5 bg-white font-mono text-[10px] font-extrabold uppercase text-[#111111] inline-flex items-center gap-1"
            >
              <ExternalLinkIcon size={12} />
              Open
            </a>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="nb-btn-sm w-7 h-7 bg-[#ff6b6b] text-[#111111] flex items-center justify-center cursor-pointer"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>
        <div className="bg-[#f4eedc] flex items-center justify-center max-h-[75vh] p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImage.url}
            alt={lightboxImage.alt}
            className="max-h-[68vh] w-auto object-contain border-[2.5px] border-[#111111] shadow-[5px_5px_0_#111]"
          />
        </div>
      </div>
    </div>
  );
}
