"use client";

/* ─────────────────────────────────────────
   Image Lightbox — Editorial Media Viewer
───────────────────────────────────────── */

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
      className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 no-print"
      onClick={() => setLightboxImage(null)}
      role="dialog"
      aria-modal="true"
      aria-label="Visual reference viewer"
    >
      <div
        className="relative max-w-4xl w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-popover overflow-hidden animate-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-[var(--ink-primary)] truncate">
              {lightboxImage.sectionTitle || lightboxImage.alt}
            </div>
            <div className="font-mono text-[10px] text-[var(--ink-faint)] truncate">
              {lightboxImage.url}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={lightboxImage.url}
              target="_blank"
              rel="noopener noreferrer"
              className="h-7 px-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-[11.5px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
            >
              <ExternalLinkIcon size={12} />
              <span className="hidden sm:inline">Original</span>
            </a>
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="w-7 h-7 rounded-md border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label="Close image viewer"
            >
              <CloseIcon size={14} />
            </button>
          </div>
        </div>

        <div className="bg-[var(--bg-rail)] flex items-center justify-center max-h-[76vh] overflow-auto p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxImage.url}
            alt={lightboxImage.alt}
            className="max-h-[72vh] w-auto object-contain rounded-md"
          />
        </div>
      </div>
    </div>
  );
}
