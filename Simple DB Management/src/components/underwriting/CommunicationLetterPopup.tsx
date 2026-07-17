"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import type { TransactionType } from "@/lib/types";
import { Field, RetroButton, RetroInput, RetroSelect, Tabs } from "@/components/controls/Retro";
import { todayISO } from "@/lib/calculations/dateMath";
import { AiDraftButton } from "@/components/ai/AiDraftButton";

export function CommunicationLetterPopup({
  windowId,
  policyId,
  businessType,
}: {
  windowId: string;
  policyId: number;
  businessType: TransactionType;
}) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === policy?.riskCode));
  const addGeneralCommunication = useDb((s) => s.addGeneralCommunication);
  const closeWindow = useWindows((s) => s.closeWindow);

  const [tab, setTab] = useState("Letter Details");
  const [communicationTo, setCommunicationTo] = useState<"Insurer" | "Client">("Client");
  const [subject, setSubject] = useState(
    businessType === "Renewal" ? "Policy Renewal Invitation" : "Policy Communication"
  );
  const [letterDetails, setLetterDetails] = useState(
    `We write regarding the above-referenced policy (${policy?.policyNo ?? ""}) with ${insurer?.name ?? "the insurer"}. Please find our communication below.`
  );
  const [ccDetails, setCcDetails] = useState("");

  function send() {
    addGeneralCommunication({
      policyId,
      ourLetterRefNo: `IIB/${new Date().getFullYear()}/${1000 + Math.floor(Math.random() * 9000)}`,
      letterDate: todayISO(),
      communicationTo,
      letterType: businessType === "Renewal" ? "RenewalInvitation" : "Communication",
      subject,
      letterDetails,
      ccDetails,
      preparedBy: "Administrator",
    });
    window.alert("Letter sent (logged to Policy Communications).");
    closeWindow(windowId);
  }

  return (
    <div className="flex flex-col h-full">
      <Tabs tabs={["Letter Details", "CC Details"]} active={tab} onChange={setTab} />
      <div className="flex-1 overflow-auto p-3">
        {tab === "Letter Details" && (
          <>
            <Field label="Communication To">
              <RetroSelect value={communicationTo} onChange={(e) => setCommunicationTo(e.target.value as "Insurer" | "Client")}>
                <option>Client</option>
                <option>Insurer</option>
              </RetroSelect>
            </Field>
            <Field label="Subject">
              <RetroInput className="w-full" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </Field>
            <Field label="Prepared By">
              <RetroInput disabled value="Administrator" />
            </Field>
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="field-label">Letter Details:</span>
                <AiDraftButton
                  context={{
                    kind: "policy-communication",
                    clientName: client?.clientName,
                    insurerName: insurer?.name,
                    policyNo: policy?.policyNo,
                    riskClass: riskClass?.description,
                    businessType,
                    communicationTo,
                  }}
                  onDraft={(text) => setLetterDetails(text)}
                />
              </div>
              <textarea
                className="retro-input w-full"
                rows={8}
                value={letterDetails}
                onChange={(e) => setLetterDetails(e.target.value)}
              />
            </div>
          </>
        )}
        {tab === "CC Details" && (
          <Field label="CC Details">
            <textarea className="retro-input w-full" rows={6} value={ccDetails} onChange={(e) => setCcDetails(e.target.value)} />
          </Field>
        )}
      </div>
      <div className="flex justify-end gap-2 p-2 border-t" style={{ borderColor: "var(--panel-shadow)" }}>
        <RetroButton onClick={() => closeWindow(windowId)}>Cancel</RetroButton>
        <RetroButton onClick={send}>Send</RetroButton>
      </div>
    </div>
  );
}
