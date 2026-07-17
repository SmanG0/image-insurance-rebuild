"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";
import { RetroButton, formatMoney } from "@/components/controls/Retro";
import { RiskNotePreview } from "./RiskNotePreview";
import { DebitNotePreview } from "./DebitNotePreview";
import { AiDraftButton } from "@/components/ai/AiDraftButton";
import { openDebitNote } from "./openDebitNote";

/**
 * Directly answers the broker's own #1 stated pain point (from the
 * 2026-07 walkthrough): staff currently gather the risk note, debit note
 * and invitation letter by hand, scan them, and assemble a send-ready
 * packet manually per client — one at a time. This screen assembles all
 * three into one scrollable, print-ready bundle automatically.
 */
export function RenewalPackagePreview({ policyId, windowId }: { policyId: number; windowId: string }) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === policy?.riskCode));
  const allDebitNotes = useDb((s) => s.debitNotes);
  const debitNotes = allDebitNotes.filter((d) => d.policyId === policyId);
  const addGeneralCommunication = useDb((s) => s.addGeneralCommunication);
  const openWindow = useWindows((s) => s.openWindow);
  const closeWindow = useWindows((s) => s.closeWindow);

  const latestDebitNote = debitNotes.slice().sort((a, b) => b.dnNo - a.dnNo)[0];

  const [letterText, setLetterText] = useState(
    latestDebitNote
      ? `We write to advise that your policy is due for renewal. The current Sum Insured stands at KSHS ${formatMoney(
          latestDebitNote.premiumLines.reduce((s, l) => s + l.sumInsured, 0)
        )} with a renewal premium of KSHS ${formatMoney(latestDebitNote.totalDue)}, for the period ${formatDisplayDate(
          latestDebitNote.commencementDate
        )} to ${formatDisplayDate(latestDebitNote.expiryDate)}. Kindly confirm renewal at your earliest convenience.`
      : ""
  );
  const [markedSent, setMarkedSent] = useState(false);

  if (!policy || !client || !insurer || !riskClass) {
    return <div className="p-4">Policy not found.</div>;
  }

  function markReady() {
    addGeneralCommunication({
      policyId,
      ourLetterRefNo: `IIB/${new Date().getFullYear()}/${1000 + Math.floor(Math.random() * 9000)}`,
      letterDate: todayISO(),
      communicationTo: "Client",
      letterType: "RenewalInvitation",
      subject: "Policy Renewal Invitation",
      letterDetails: letterText,
      preparedBy: "Administrator",
    });
    setMarkedSent(true);
    window.alert("Renewal package marked ready — invitation letter logged to Policy Communications.");
  }

  if (!latestDebitNote) {
    return (
      <div className="p-4 flex flex-col gap-3">
        <div className="text-sm">
          No Debit Note is on file yet for <strong>{client.clientName}</strong>&apos;s policy {policy.fileRefNo}. Process
          the renewal in the Debit Note screen first — once saved, this package assembles automatically.
        </div>
        <RetroButton
          onClick={() => {
            closeWindow(windowId);
            openDebitNote(openWindow, policyId, "Renewal");
          }}
        >
          Open Debit Note — Renewal
        </RetroButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b flex items-center justify-between" style={{ borderColor: "var(--paper-100)" }}>
        <div>
          <div className="font-display font-semibold text-base">Renewal Package — {client.clientName}</div>
          <div className="text-xs" style={{ color: "var(--ink-600)" }}>
            {policy.fileRefNo} · {riskClass.description} · {insurer.name}
          </div>
        </div>
        <RetroButton onClick={markReady} disabled={markedSent}>
          {markedSent ? "Ready to Send ✓" : "Mark Ready to Send"}
        </RetroButton>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-3">
          <div className="flex items-center justify-between mb-1">
            <div className="font-semibold text-sm">1. Renewal Invitation Letter</div>
            <AiDraftButton
              context={{
                kind: "policy-communication",
                clientName: client.clientName,
                insurerName: insurer.name,
                policyNo: policy.policyNo,
                riskClass: riskClass.description,
                businessType: "Renewal",
                communicationTo: "Client",
              }}
              onDraft={(text) => setLetterText(text)}
            />
          </div>
          <textarea className="retro-input w-full" rows={5} value={letterText} onChange={(e) => setLetterText(e.target.value)} />
        </div>

        <div className="p-3 pt-0">
          <div className="font-semibold text-sm mb-1">2. Risk Note</div>
          <div className="bevel-in" style={{ maxHeight: 340, overflow: "auto" }}>
            <RiskNotePreview
              policyId={policyId}
              riskNoteNo={latestDebitNote.dnNo}
              totalPremiumDue={latestDebitNote.totalDue}
              issueDate={latestDebitNote.transactionDate}
            />
          </div>
        </div>

        <div className="p-3 pt-0">
          <div className="font-semibold text-sm mb-1">3. Debit Note</div>
          <div className="bevel-in" style={{ maxHeight: 340, overflow: "auto" }}>
            <DebitNotePreview debitNote={latestDebitNote} policyId={policyId} />
          </div>
        </div>
      </div>
    </div>
  );
}
