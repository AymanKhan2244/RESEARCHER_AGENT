"use client";

/* ─────────────────────────────────────────
   AETHER — Neo-Brutalist Shell
───────────────────────────────────────── */

import { useState, useEffect } from "react";
import { ChatProvider, useChatContext } from "./context/ChatContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Sidebar from "./components/Sidebar";
import ChatHeader from "./components/ChatHeader";
import ChatArea from "./components/ChatArea";
import InputBar from "./components/InputBar";
import GuardrailToast from "./components/GuardrailToast";
import CopyToast from "./components/CopyToast";
import CommandPalette from "./components/CommandPalette";
import ImageLightbox from "./components/ImageLightbox";
import BackendModal from "./components/BackendModal";

function AetherShell() {
  const { currentChat, initialLoading, createNewChat, setArchiveOpen } =
    useChatContext();
  const [paletteOpen, setPaletteOpen] = useState(false);

  const hasActiveDossier = Boolean(
    !initialLoading && currentChat && currentChat.messages.length > 0
  );

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      } else if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setArchiveOpen((p) => !p);
      } else if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        void createNewChat();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [createNewChat, setArchiveOpen]);

  return (
    <div className="h-screen w-full overflow-hidden flex bg-[#fffbf0] text-[#111111]">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <ChatHeader onOpenCommandPalette={() => setPaletteOpen(true)} />
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <ChatArea />
          {hasActiveDossier && <InputBar variant="docked" />}
        </main>
      </div>

      <GuardrailToast />
      <CopyToast />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ImageLightbox />
      <BackendModal />
    </div>
  );
}

export default function Home() {
  return (
    <ErrorBoundary>
      <ChatProvider>
        <AetherShell />
      </ChatProvider>
    </ErrorBoundary>
  );
}
