"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { Field, RetroButton, RetroInput, RetroSelect, Tabs } from "@/components/controls/Retro";
import { todayISO } from "@/lib/calculations/dateMath";
import { AiDraftButton } from "@/components/ai/AiDraftButton";

export function CommunicationsForClaimsPopup({ windowId, claimId }: { windowId: string; claimId: number }) {
  const claim = useDb((s) => s.claims.find((c) => c.id === claimId));
  const client = useDb((s) => s.clients.find((c) => c.id === claim?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === claim?.insurerId));
  const motorDetails = useDb((s) => s.motorClaimDetails.find((m) => m.claimId === claimId));
  const addClaimCommunication = useDb((s) => s.addClaimCommunication);
  const closeWindow = useWindows((s) => s.closeWindow);
  const [tab, setTab] = useState("Letter Details");
  const [subject, setSubject] = useState("Notification of Claim");
  const [letterDetails, setLetterDetails] = useState(
    "We write to notify you of the above-referenced claim. Please find enclosed the supporting documents for your review and approval."
  );
  const [communicationTo, setCommunicationTo] = useState<"Insurer" | "Client">("Insurer");
  const [ccDetails, setCcDetails] = useState("");

  function send() {
    addClaimCommunication({
      claimId,
      ourLetterRefNo: `IIB/${new Date().getFullYear()}/${1000 + Math.floor(Math.random() * 9000)}`,
      letterDate: todayISO(),
      communicationTo,
      subject,
      letterDetails,
      ccDetails,
      preparedBy: "Administrator",
    });
    window.alert("Letter sent (logged to Claim Communications).");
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
                <option>Insurer</option>
                <option>Client</option>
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
                    kind: "claim-communication",
                    clientName: client?.clientName,
                    insurerName: insurer?.name,
                    vehicleRegNo: motorDetails?.vehicleRegNo,
                    dateOfLoss: motorDetails?.dateOfLoss,
                    claimNo: claim?.brokerClaimNo,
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
