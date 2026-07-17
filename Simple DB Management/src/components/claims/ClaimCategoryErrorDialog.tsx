"use client";

import { useWindows } from "@/lib/store/useWindows";
import { RetroButton } from "@/components/controls/Retro";

export function ClaimCategoryErrorDialog({ windowId, categoryName }: { windowId: string; categoryName: string }) {
  const closeWindow = useWindows((s) => s.closeWindow);
  return (
    <div className="p-4 flex flex-col items-center gap-3">
      <div className="text-2xl">&#9888;</div>
      <div className="text-center text-sm">
        A claim already exists for this policy under Claim Category
        <br />
        <strong>&ldquo;{categoryName}&rdquo;</strong>.
        <br />
        Please choose a different Claim Category, or open the existing claim instead.
      </div>
      <RetroButton onClick={() => closeWindow(windowId)}>OK</RetroButton>
    </div>
  );
}
