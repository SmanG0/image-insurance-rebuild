"use client";

import { useWindows } from "@/lib/store/useWindows";
import { RetroButton } from "@/components/controls/Retro";

export function ErrorDialog({ windowId, message }: { windowId: string; message: string }) {
  const closeWindow = useWindows((s) => s.closeWindow);
  return (
    <div className="p-4 flex flex-col items-center gap-3">
      <div className="text-2xl">&#9888;</div>
      <div className="text-center text-sm font-medium">{message}</div>
      <RetroButton onClick={() => closeWindow(windowId)}>OK</RetroButton>
    </div>
  );
}
