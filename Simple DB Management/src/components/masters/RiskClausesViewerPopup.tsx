"use client";

import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { GroupBox, RetroButton } from "@/components/controls/Retro";

export function RiskClausesViewerPopup({ windowId, riskCode }: { windowId: string; riskCode: number }) {
  const closeWindow = useWindows((s) => s.closeWindow);
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === riskCode));
  const clauses = useDb((s) => s.riskClauses.filter((c) => c.riskCode === riskCode));

  return (
    <div className="p-3 flex flex-col h-full">
      <GroupBox legend={`Clauses — ${riskClass?.description ?? "Risk Class " + riskCode}`} className="flex-1 overflow-auto">
        <ol className="list-decimal pl-5 text-sm">
          {clauses.map((c) => (
            <li key={c.clauseCode} className="mb-1">
              <div>{c.clauseName}</div>
              {c.clauseDescription && <div className="text-xs" style={{ color: "var(--ink-600)" }}>{c.clauseDescription}</div>}
            </li>
          ))}
          {clauses.length === 0 && <li className="list-none text-gray-500">Standard policy clauses apply — none configured for this risk class.</li>}
        </ol>
      </GroupBox>
      <div className="flex justify-end mt-2">
        <RetroButton onClick={() => closeWindow(windowId)}>OK</RetroButton>
      </div>
    </div>
  );
}
