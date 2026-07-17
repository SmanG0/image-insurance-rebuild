"use client";

import { GroupBox, RetroButton } from "@/components/controls/Retro";
import { resetDemoData } from "@/lib/store/useDb";

/** Clears localStorage-persisted demo data and reloads the original seed. */
export function ResetDemoData() {
  function handleReset() {
    if (window.confirm("Reset all demo data back to the original seed? Any changes you've made will be discarded.")) {
      resetDemoData();
    }
  }
  return (
    <div className="p-3">
      <GroupBox legend="Reset Demo Data">
        <div className="text-[12px] mb-2" style={{ color: "var(--ink-600)" }}>
          This prototype persists your edits in the browser (localStorage) so data survives a reload. Use this to wipe
          those edits and restore the original demonstration dataset.
        </div>
        <RetroButton onClick={handleReset}>Reset to Seed Data</RetroButton>
      </GroupBox>
    </div>
  );
}
