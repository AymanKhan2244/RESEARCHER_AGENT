"use client";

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
      <div className="flex-1 flex items-center justify-center nb-grid-bg">
        <div className="nb-card bg-[#fde047] px-6 py-4 flex items-center gap-3">
          <span className="w-3.5 h-3.5 bg-[#111111] animate-blink" />
          <span className="font-mono text-[12px] font-extrabold uppercase tracking-[0.12em] text-[#111111]">
            Booting Aether...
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
      className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 scrollbar-thin nb-grid-bg"
      role="log"
      aria-label="Intelligence brief stream"
    >
      <div className="w-full max-w-[940px] mx-auto flex flex-col gap-6 pb-4">
        {messages.map((msg, i) => {
          if (msg.role === "user") {
            return (
              <div
                key={msg.id}
                className={i > 0 ? "pt-6 border-t-[3px] border-[#111111] border-dashed" : ""}
              >
                <UserMessage content={msg.content} analysisMode={msg.analysisMode} />
              </div>
            );
          }

          const prevUser =
            i > 0 && messages[i - 1].role === "user"
              ? messages[i - 1].content
              : undefined;

          return (
            <AssistantCard
              key={msg.id}
              id={msg.id}
              content={msg.content}
              analysisMode={msg.analysisMode}
              isGuardrail={msg.isGuardrail}
              sources={msg.sources}
              extraImages={msg.images}
              sourceQuery={prevUser}
              isLatest={i === messages.length - 1}
            />
          );
        })}

        {loading && <ResearchingLoader />}
      </div>
    </div>
  );
}
