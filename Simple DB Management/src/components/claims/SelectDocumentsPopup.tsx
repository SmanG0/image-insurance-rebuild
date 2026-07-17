"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { RetroButton, RetroCheckbox } from "@/components/controls/Retro";

export function SelectDocumentsPopup({
  windowId,
  claimId,
  riskCode,
  onConfirm,
}: {
  windowId: string;
  claimId: number;
  riskCode: number;
  onConfirm: (documentIds: number[]) => void;
}) {
  const documents = useDb((s) => s.documents);
  const existingChecks = useDb((s) => s.claimDocumentChecks);
  const closeWindow = useWindows((s) => s.closeWindow);
  const [checked, setChecked] = useState<Set<number>>(
    () => new Set(existingChecks.filter((c) => c.claimId === claimId && c.isReceived).map((c) => c.documentId))
  );

  function toggle(id: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="p-3 flex flex-col h-full">
      <div className="font-bold mb-2">Required Documents Checklist — Risk Code {riskCode}</div>
      <div className="flex-1 overflow-auto bevel-in p-2">
        {documents.map((doc) => (
          <div key={doc.id} className="py-1">
            <RetroCheckbox label={doc.name} checked={checked.has(doc.id)} onChange={() => toggle(doc.id)} />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-2">
        <RetroButton onClick={() => closeWindow(windowId)}>Cancel</RetroButton>
        <RetroButton
          onClick={() => {
            onConfirm([...checked]);
            closeWindow(windowId);
          }}
        >
          OK
        </RetroButton>
      </div>
    </div>
  );
}
