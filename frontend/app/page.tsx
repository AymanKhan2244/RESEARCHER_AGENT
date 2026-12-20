"use client";

/* ─────────────────────────────────────────
   Meridian — Research Intelligence Shell
───────────────────────────────────────── */

import { useState, useEffect } from "react";
import { ChatProvider, useChatContext } from "./context/ChatContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Sidebar from "./components/Sidebar";
import ChatHeader from "./components/ChatHeader";
import ChatArea from "./components/ChatArea";
import InputBar from "./components/InputBar";
import OutlineInspector from "./components/OutlineInspector";
import GuardrailToast from "./components/GuardrailToast";
import CopyToast from "./components/CopyToast";
import CommandPalette from "./components/CommandPalette";
import ImageLightbox from "./components/ImageLightbox";

function WorkspaceShell() {
  const {
    currentChat,
    initialLoading,
    createNewChat,
    setSidebarCollapsed,
  } = useChatContext();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const hasActiveDossier = Boolean(
    !initialLoading && currentChat && currentChat.messages.length > 0
  );

  /* Global workspace keyboard shortcuts */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarCollapsed((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        void createNewChat();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [createNewChat, setSidebarCollapsed]);

  return (
    <div className="h-screen w-full overflow-hidden flex bg-[var(--bg-canvas)] text-[var(--ink-primary)] print-canvas">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <ChatHeader onOpenCommandPalette={() => setPaletteOpen(true)} />

        <div className="flex-1 flex min-h-0 overflow-hidden">
          <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            <ChatArea />
            {hasActiveDossier && <InputBar variant="docked" />}
          </main>

          <OutlineInspector />
        </div>
      </div>

      <GuardrailToast />
      <CopyToast />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
      <ImageLightbox />
    </div>
  );
}

export default function Home() {
  return (
    <ErrorBoundary>
      <ChatProvider>
        <WorkspaceShell />
      </ChatProvider>
    </ErrorBoundary>
  );
}
