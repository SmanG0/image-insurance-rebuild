"use client";

import { useState } from "react";
import { useWindows } from "@/lib/store/useWindows";
import { Field, GroupBox, RetroButton, RetroInput } from "@/components/controls/Retro";
import type { SubPolicy } from "@/lib/types";

export function SubPolicyCreationPopup({
  windowId,
  suggestedRate,
  initial,
  onAdd,
}: {
  windowId: string;
  suggestedRate: number;
  initial?: SubPolicy;
  onAdd: (subPolicy: Omit<SubPolicy, "id" | "policyId">) => void;
}) {
  const closeWindow = useWindows((s) => s.closeWindow);
  const [name, setName] = useState(initial?.subPolicyName ?? "");
  const [sumInsured, setSumInsured] = useState(initial?.newSumInsured ?? 0);
  const [rate, setRate] = useState(initial?.basicPremiumRate ?? suggestedRate);
  const [otherCharges, setOtherCharges] = useState(initial?.otherCharges ?? 0);

  const grossPremium = Math.round(((sumInsured * rate) / 100) * 100) / 100;
  const totalDue = grossPremium + otherCharges;

  function save() {
    if (!name.trim()) {
      window.alert("Please enter a sub policy name.");
      return;
    }
    onAdd({
      subPolicyName: name,
      newSumInsured: sumInsured,
      basicPremiumRate: rate,
      grossPremium,
      otherCharges,
      totalDue,
      isWrittenOff: initial?.isWrittenOff ?? false,
    });
    closeWindow(windowId);
  }

  return (
    <div className="p-3">
      <GroupBox legend={initial ? "Edit Sub Policy" : "Sub Policy Creation"}>
        <Field label="Name">
          <RetroInput className="w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AR-45979" />
        </Field>
        <Field label="New Sum Insured">
          <RetroInput type="number" value={sumInsured} onChange={(e) => setSumInsured(Number(e.target.value))} />
        </Field>
        <Field label="Basic Premium Rate %">
          <RetroInput type="number" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </Field>
        <Field label="Other Charges">
          <RetroInput type="number" value={otherCharges} onChange={(e) => setOtherCharges(Number(e.target.value))} />
        </Field>
        <Field label="Gross Premium">
          <RetroInput disabled value={grossPremium.toFixed(2)} />
        </Field>
        <Field label="Total Due">
          <RetroInput disabled value={totalDue.toFixed(2)} />
        </Field>
        <div className="flex justify-end gap-2 mt-2">
          <RetroButton onClick={() => closeWindow(windowId)}>Cancel</RetroButton>
          <RetroButton onClick={save}>{initial ? "Save" : "Add"}</RetroButton>
        </div>
      </GroupBox>
    </div>
  );
}
