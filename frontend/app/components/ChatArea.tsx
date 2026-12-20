"use client";

/* ─────────────────────────────────────────
   Chat Area — Editorial Reading Canvas
───────────────────────────────────────── */

import { useEffect, useRef } from "react";
import { useChatContext } from "../context/ChatContext";
import EmptyHero from "./EmptyHero";
import UserMessage from "./UserMessage";
import AssistantCard from "./AssistantCard";
import ResearchingLoader from "./ResearchingLoader";

export default function ChatArea() {
  const { currentChat, loading, initialLoading } = useChatContext();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current && loading) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [loading, currentChat?.messages.length]);

  if (initialLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[var(--bg-canvas)]">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] dot-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] dot-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-primary)] dot-pulse" />
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            Initializing Meridian Desk
          </span>
        </div>
      </div>
    );
  }

  if (!currentChat || currentChat.messages.length === 0) {
    return <EmptyHero />;
  }

  const messages = currentChat.messages;

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9 scrollbar-thin canvas-texture print-canvas"
      role="log"
      aria-label="Research dossier stream"
      aria-live="polite"
    >
      <div className="w-full max-w-[780px] mx-auto flex flex-col gap-6 pb-8">
        {messages.map((msg, i) => {
          if (msg.role === "user") {
            return (
              <div
                key={msg.id}
                className={i > 0 ? "pt-6 border-t border-[var(--border-subtle)]" : ""}
              >
                <UserMessage content={msg.content} analysisMode={msg.analysisMode} />
              </div>
            );
          }

          // Find preceding user query for contextual follow-ups
          const prevUser = i > 0 && messages[i - 1].role === "user" ? messages[i - 1].content : undefined;
          const isLatest = i === messages.length - 1;

          return (
            <AssistantCard
              key={msg.id}
              id={msg.id}
              content={msg.content}
              analysisMode={msg.analysisMode}
              isGuardrail={msg.isGuardrail}
              sourceQuery={prevUser}
              isLatest={isLatest}
            />
          );
        })}

        {loading && <ResearchingLoader />}
      </div>
    </div>
  );
}
