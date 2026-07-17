"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { Field, GroupBox, RetroButton, RetroInput, RetroSelect } from "@/components/controls/Retro";

/**
 * Mirrors the real (slightly awkward) legacy flow the broker described:
 * pick an existing clause as a starting point, then type the actual new
 * clause text into the second field below it — that lower field is the
 * one that gets saved, not the dropdown selection itself.
 */
export function AddClausePopup({ windowId, riskCode }: { windowId: string; riskCode: number }) {
  const allClauses = useDb((s) => s.riskClauses);
  const clauses = allClauses.filter((c) => c.riskCode === riskCode);
  const addRiskClause = useDb((s) => s.addRiskClause);
  const closeWindow = useWindows((s) => s.closeWindow);

  const [templateClauseCode, setTemplateClauseCode] = useState<number | "">("");
  const [newClauseName, setNewClauseName] = useState("");

  function save() {
    if (!newClauseName.trim()) {
      window.alert("Please type the clause text in the field below.");
      return;
    }
    addRiskClause({ riskCode, clauseName: newClauseName.trim() });
    window.alert("Clause added to this risk class.");
    closeWindow(windowId);
  }

  return (
    <div className="p-3">
      <GroupBox legend="Add Clause">
        <Field label="Existing Clause">
          <RetroSelect
            value={templateClauseCode}
            onChange={(e) => {
              const code = e.target.value ? Number(e.target.value) : "";
              setTemplateClauseCode(code);
              const found = clauses.find((c) => c.clauseCode === code);
              if (found) setNewClauseName(found.clauseName);
            }}
          >
            <option value="">-- Select to use as a starting point (optional) --</option>
            {clauses.map((c) => (
              <option key={c.clauseCode} value={c.clauseCode}>
                {c.clauseName}
              </option>
            ))}
          </RetroSelect>
        </Field>
        <Field label="Clause Name">
          <RetroInput className="w-full" value={newClauseName} onChange={(e) => setNewClauseName(e.target.value)} placeholder="Type the clause text here" />
        </Field>
        <div className="flex justify-end gap-2 mt-2">
          <RetroButton onClick={() => closeWindow(windowId)}>Cancel</RetroButton>
          <RetroButton onClick={save}>Add</RetroButton>
        </div>
      </GroupBox>
    </div>
  );
}
