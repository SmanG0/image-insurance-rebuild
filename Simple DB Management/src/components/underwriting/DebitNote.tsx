"use client";

import { useMemo, useRef, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import type { DebitNote as DebitNoteRecord, SubPolicy, TransactionType } from "@/lib/types";
import { Field, FormCaption, GroupBox, RetroButton, RetroCheckbox, RetroInput, TabbedPane, formatMoney } from "@/components/controls/Retro";
import { Toolbar } from "@/components/window/Toolbar";
import { daysBetween, formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";
import { rateDebitNote } from "@/lib/calculations/rating";
import { SubPolicyCreationPopup } from "./SubPolicyCreationPopup";
import { RiskNotePreview } from "./RiskNotePreview";
import { DebitNotePreview } from "./DebitNotePreview";
import { CommunicationLetterPopup } from "./CommunicationLetterPopup";
import { MotorRequisitionFormPreview } from "./MotorRequisitionFormPreview";
import { RiskClausesViewerPopup } from "@/components/masters/RiskClausesViewerPopup";

const TRANSACTION_TYPES: TransactionType[] = ["New", "Renewal", "Addendum", "Refund", "NillEndorsement"];

export function DebitNote({
  policyId,
  businessType: initialBusinessType,
  windowId,
}: {
  policyId: number;
  businessType: TransactionType;
  windowId: string;
}) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === policy?.riskCode));
  const premiumSchedule = useDb((s) => s.premiumScheduleCharges);
  const allSubPolicies = useDb((s) => s.subPolicies);
  const motorDetails = useDb((s) => s.motorPolicyDetails.find((m) => m.policyId === policyId));
  const vehicleMakes = useDb((s) => s.vehicleMakes);
  const addDebitNote = useDb((s) => s.addDebitNote);
  const addSubPolicy = useDb((s) => s.addSubPolicy);
  const updateSubPolicy = useDb((s) => s.updateSubPolicy);
  const deleteSubPolicy = useDb((s) => s.deleteSubPolicy);
  const nextId = useDb((s) => s.nextId);

  const openWindow = useWindows((s) => s.openWindow);
  const closeWindow = useWindows((s) => s.closeWindow);

  const [businessType, setBusinessType] = useState<TransactionType>(initialBusinessType);
  const [transactionDate] = useState(todayISO());
  const [commencementDate, setCommencementDate] = useState(policy?.commencementDate ?? todayISO());
  const [expiryDate, setExpiryDate] = useState(policy?.expiryDate ?? todayISO());
  const [isFinanced, setIsFinanced] = useState(false);
  const [remarks, setRemarks] = useState(policy?.remarks ?? "");
  const [narration, setNarration] = useState(
    () => `${(policy?.businessLine ?? "").toUpperCase()}/${policy?.fileRefNo ?? ""}/${initialBusinessType.toUpperCase()}`
  );
  const [tab, setTab] = useState("Sub Policy Detail");
  const [localSubPolicies, setLocalSubPolicies] = useState<SubPolicy[]>(() => allSubPolicies.filter((sp) => sp.policyId === policyId));
  const originalSubPolicyIds = useRef<Set<number>>(new Set(localSubPolicies.map((sp) => sp.id))).current;
  const nextLocalSubPolicyId = useRef(-1);
  const [selectedSubPolicyIndex, setSelectedSubPolicyIndex] = useState<number | null>(null);
  const [saved, setSaved] = useState<DebitNoteRecord | null>(null);
  const [printMenuOpen, setPrintMenuOpen] = useState(false);

  const days = daysBetween(commencementDate, expiryDate);
  const sumInsured = localSubPolicies.reduce((sum, sp) => sum + sp.newSumInsured, 0);

  const rating = useMemo(
    () =>
      policy && riskClass
        ? rateDebitNote({
            sumInsured,
            riskCode: policy.riskCode,
            schedule: premiumSchedule,
            businessType,
            commencementDate,
            expiryDate,
            transactionDate,
            calcProrata: policy.calcProrata,
            brokerCommRate: riskClass.brokerCommRate,
            agentCommRate: 0,
          })
        : null,
    [policy, riskClass, sumInsured, premiumSchedule, businessType, commencementDate, expiryDate, transactionDate]
  );

  if (!policy || !client || !insurer || !riskClass) {
    return <div className="p-4">Policy not found.</div>;
  }
  const currentRiskClass = riskClass;

  const suggestedRate = premiumSchedule.find((c) => c.riskCode === policy.riskCode && c.chargeType === "Basic Premium")?.ratePct ?? 0;

  function openSubPolicyPopup(editIndex?: number) {
    const isEdit = editIndex !== undefined;
    const popupId = isEdit ? `subpolicy-edit-${windowId}` : `subpolicy-${windowId}`;
    openWindow({
      id: popupId,
      title: isEdit
        ? "Edit Sub Policy"
        : policy!.businessLine === "Marine"
          ? "Sub Policy Creation — MARINE"
          : "Sub Policy Creation",
      width: 380,
      height: 420,
      content: (
        <SubPolicyCreationPopup
          windowId={popupId}
          suggestedRate={suggestedRate}
          initial={isEdit ? localSubPolicies[editIndex] : undefined}
          onAdd={(sp) => {
            if (isEdit) {
              setLocalSubPolicies((list) => list.map((item, i) => (i === editIndex ? { ...item, ...sp } : item)));
            } else {
              setLocalSubPolicies((list) => [...list, { ...sp, id: nextLocalSubPolicyId.current--, policyId }]);
            }
          }}
        />
      ),
    });
  }

  function handleSave() {
    if (!rating) return;
    const dnNo = 90000 + nextId("debitNotes");
    const dn = addDebitNote({
      dnNo,
      policyId,
      transactionDate,
      effFromDate: commencementDate,
      businessType,
      commencementDate,
      expiryDate,
      days,
      currency: "KSHS",
      isFinanced,
      remarks,
      narration,
      grossPremium: rating.grossPremium,
      trainingLevyRate: 0.2,
      trainingLevyAmt: rating.trainingLevyAmt,
      pcfRate: 0.25,
      pcfAmt: rating.pcfAmt,
      stampDuty: rating.stampDuty,
      otherCharge: 0,
      totalDue: rating.totalDue,
      brokerCommRate: currentRiskClass.brokerCommRate,
      brokerCommAmt: rating.brokerCommAmt,
      agentCommRate: 0,
      agentCommAmt: rating.agentCommAmt,
      printProrataFlag: rating.prorataFraction < 1,
      printPreprintedFlag: true,
      premiumLines: rating.premiumLines,
    });

    // Commit sub-policy line items to the store now that the Debit Note itself
    // is saved — rows removed locally since the window opened get deleted,
    // new (negative-id) rows get inserted, and existing rows get overwritten.
    for (const id of originalSubPolicyIds) {
      if (!localSubPolicies.some((sp) => sp.id === id)) deleteSubPolicy(id);
    }
    for (const sp of localSubPolicies) {
      if (sp.id < 0) {
        const { id: _placeholder, ...rest } = sp;
        void _placeholder;
        addSubPolicy(rest);
      } else {
        updateSubPolicy(sp);
      }
    }

    setSaved(dn);
    window.alert(`Debit Note No. ${dn.dnNo} saved. Total Due: KSHS ${formatMoney(rating.totalDue)}`);
  }

  function openRiskDetails() {
    const popupId = `risk-clauses-${windowId}`;
    openWindow({
      id: popupId,
      title: `Clauses — ${currentRiskClass.description}`,
      width: 420,
      height: 400,
      content: <RiskClausesViewerPopup windowId={popupId} riskCode={policy!.riskCode} />,
    });
  }

  function requireSaved(): DebitNoteRecord | null {
    if (!saved) {
      window.alert("Save the Debit Note before printing.");
      return null;
    }
    return saved;
  }

  function printRiskNote() {
    const dn = requireSaved();
    if (!dn) return;
    const popupId = `risknote-preview-${windowId}`;
    openWindow({
      id: popupId,
      title: `Risk Note No. ${dn.dnNo}`,
      width: 560,
      height: 600,
      content: (
        <RiskNotePreview policyId={policyId} riskNoteNo={dn.dnNo} totalPremiumDue={dn.totalDue} issueDate={dn.transactionDate} />
      ),
    });
    setPrintMenuOpen(false);
  }

  function printDebitNote() {
    const dn = requireSaved();
    if (!dn) return;
    const popupId = `debitnote-preview-${windowId}`;
    openWindow({
      id: popupId,
      title: `Debit Note No. ${dn.dnNo}`,
      width: 580,
      height: 620,
      content: <DebitNotePreview debitNote={dn} policyId={policyId} />,
    });
    setPrintMenuOpen(false);
  }

  function printCommunicationLetter() {
    const popupId = `comm-letter-${windowId}`;
    openWindow({
      id: popupId,
      title: "Communication To Client / Insurer",
      width: 520,
      height: 540,
      content: <CommunicationLetterPopup windowId={popupId} policyId={policyId} businessType={businessType} />,
    });
    setPrintMenuOpen(false);
  }

  function printMotorRequisitionForm() {
    const dn = requireSaved();
    if (!dn) return;
    if (policy!.businessLine !== "Motor") {
      window.alert("Motor Requisition Form only applies to Motor policies.");
      return;
    }
    const popupId = `motor-requisition-${windowId}`;
    openWindow({
      id: popupId,
      title: "Motor Requisition Form",
      width: 540,
      height: 560,
      content: <MotorRequisitionFormPreview policyId={policyId} debitNote={dn} />,
    });
    setPrintMenuOpen(false);
  }

  return (
    <div className="flex flex-col h-full">
      <FormCaption line={policy.businessLine}>Debit Note - {policy.businessLine} Policy</FormCaption>
      <Toolbar onSave={handleSave} editing onClose={() => closeWindow(windowId)} />
      <div className="p-3 overflow-auto flex-1">
        <GroupBox legend={`Debit Note — ${policy.businessLine} Policy`}>
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="File Ref No">
              <RetroInput disabled value={policy.fileRefNo} />
            </Field>
            <Field label="Transaction Date">
              <RetroInput disabled value={formatDisplayDate(transactionDate)} />
            </Field>
            <Field label="Client Name">
              <RetroInput disabled value={client.clientName} />
            </Field>
            <Field label="Insurer">
              <RetroInput disabled value={insurer.name} />
            </Field>
            <Field label="Risk Class">
              <RetroInput disabled value={riskClass.description} />
            </Field>
            <Field label="Policy No">
              <RetroInput disabled value={policy.policyNo} />
            </Field>
            {motorDetails && (
              <>
                <Field label="Vehicle Reg No">
                  <RetroInput disabled value={motorDetails.vehicleRegNo} />
                </Field>
                <Field label="Make">
                  <RetroInput disabled value={vehicleMakes.find((m) => m.id === motorDetails.vehicleMakeId)?.name ?? ""} />
                </Field>
              </>
            )}
          </div>

          <div className="mt-2">
            <span className="field-label font-bold mr-3">Business Type:</span>
            {TRANSACTION_TYPES.map((t) => (
              <label key={t} className="inline-flex items-center gap-1 mr-4 field-label">
                <input type="radio" name={`btype-${windowId}`} checked={businessType === t} onChange={() => setBusinessType(t)} />
                {t === "NillEndorsement" ? "NILL Endorsement" : t}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-x-6 mt-2">
            <Field label="Commencement Date">
              <RetroInput type="date" value={commencementDate} onChange={(e) => setCommencementDate(e.target.value)} />
            </Field>
            <Field label="Expiry Date">
              <RetroInput type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </Field>
            <Field label="Days">
              <RetroInput disabled value={days} />
            </Field>
            <Field label="">
              <RetroCheckbox label="Is Financed?" checked={isFinanced} onChange={(e) => setIsFinanced(e.target.checked)} />
            </Field>
          </div>
          <Field label="Remarks">
            <RetroInput className="w-full" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </Field>
          <Field label="Narration">
            <RetroInput className="w-full" value={narration} onChange={(e) => setNarration(e.target.value)} />
          </Field>
        </GroupBox>

        <div className="mt-3">
          <TabbedPane tabs={["Sub Policy Detail", "Premium Schedule", "Total Premium Details"]} active={tab} onChange={setTab} minHeight={220}>
            {tab === "Sub Policy Detail" && (
              <div>
                <table className="retro-grid mb-2">
                  <thead>
                    <tr>
                      <th>Sr No</th>
                      <th>Name</th>
                      <th>Sum Insured</th>
                      <th>Gross Premium</th>
                      <th>Other Charges</th>
                      <th>Total Due</th>
                    </tr>
                  </thead>
                  <tbody>
                    {localSubPolicies.map((sp, i) => (
                      <tr
                        key={sp.id}
                        className={i === selectedSubPolicyIndex ? "selected" : ""}
                        onClick={() => setSelectedSubPolicyIndex(i)}
                      >
                        <td>{i + 1}</td>
                        <td>{sp.subPolicyName}</td>
                        <td>{formatMoney(sp.newSumInsured)}</td>
                        <td>{formatMoney(sp.grossPremium)}</td>
                        <td>{formatMoney(sp.otherCharges)}</td>
                        <td>{formatMoney(sp.totalDue)}</td>
                      </tr>
                    ))}
                    {localSubPolicies.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center text-gray-500 py-3">
                          No sub-policy items yet — click Add to itemize this policy.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <div className="flex gap-2">
                  <RetroButton onClick={() => openSubPolicyPopup()}>Add</RetroButton>
                  <RetroButton
                    disabled={selectedSubPolicyIndex === null}
                    onClick={() => selectedSubPolicyIndex !== null && openSubPolicyPopup(selectedSubPolicyIndex)}
                  >
                    Edit
                  </RetroButton>
                  <RetroButton
                    disabled={selectedSubPolicyIndex === null}
                    onClick={() => {
                      setLocalSubPolicies((list) => list.filter((_, i) => i !== selectedSubPolicyIndex));
                      setSelectedSubPolicyIndex(null);
                    }}
                  >
                    Delete
                  </RetroButton>
                </div>
              </div>
            )}

            {tab === "Premium Schedule" && rating && (
              <table className="retro-grid">
                <thead>
                  <tr>
                    <th>Charge Type</th>
                    <th>Rate %</th>
                    <th>Sum Insured</th>
                    <th>Premium</th>
                    <th>Comment</th>
                  </tr>
                </thead>
                <tbody>
                  {rating.premiumLines.map((l) => (
                    <tr key={l.chargeType}>
                      <td>{l.chargeType}</td>
                      <td>{l.ratePct}</td>
                      <td>{formatMoney(l.sumInsured)}</td>
                      <td>{formatMoney(l.premium)}</td>
                      <td>{l.comment}</td>
                    </tr>
                  ))}
                  {rating.premiumLines.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center text-gray-500 py-3">
                        Add a sub-policy item first to generate a premium schedule.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="font-bold">
                    <td colSpan={3}>Gross Premium</td>
                    <td colSpan={2}>{formatMoney(rating.grossPremium)}</td>
                  </tr>
                </tfoot>
              </table>
            )}

            {tab === "Total Premium Details" && rating && (
              <table className="retro-grid" style={{ maxWidth: 420 }}>
                <tbody>
                  <tr>
                    <td>Gross Premium</td>
                    <td>{formatMoney(rating.grossPremium)}</td>
                  </tr>
                  <tr>
                    <td>Training Levy (0.20%)</td>
                    <td>{formatMoney(rating.trainingLevyAmt)}</td>
                  </tr>
                  <tr>
                    <td>PHCF (0.25%)</td>
                    <td>{formatMoney(rating.pcfAmt)}</td>
                  </tr>
                  <tr>
                    <td>Stamp Duty</td>
                    <td>{formatMoney(rating.stampDuty)}</td>
                  </tr>
                  <tr className="font-bold">
                    <td>Total Due</td>
                    <td>{formatMoney(rating.totalDue)}</td>
                  </tr>
                  <tr>
                    <td>Broker Commission ({riskClass.brokerCommRate}%)</td>
                    <td>{formatMoney(rating.brokerCommAmt)}</td>
                  </tr>
                  {rating.prorataFraction < 1 && (
                    <tr>
                      <td colSpan={2} className="text-xs text-gray-600">
                        Pro-rata applied: {(rating.prorataFraction * 100).toFixed(1)}% of full term premium
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </TabbedPane>
        </div>

        <div className="flex gap-2 mt-3">
          <RetroButton onClick={() => setTab("Premium Schedule")}>Schedule</RetroButton>
          <RetroButton onClick={openRiskDetails}>Risk Details</RetroButton>
          <div className="relative">
            <RetroButton onClick={() => setPrintMenuOpen((v) => !v)}>Print Documents ▾</RetroButton>
            {printMenuOpen && (
              <div className="retro-dropdown" style={{ top: "auto", bottom: "100%", marginBottom: 4 }}>
                <div className="dropdown-item" onClick={printRiskNote}>
                  <span>Risk Note</span>
                </div>
                <div className="dropdown-item" onClick={printDebitNote}>
                  <span>Debit Note</span>
                </div>
                <div className="dropdown-item" onClick={printCommunicationLetter}>
                  <span>Communication Letter</span>
                </div>
                <div className="dropdown-item" onClick={printMotorRequisitionForm}>
                  <span>Motor Requisition Form</span>
                </div>
              </div>
            )}
          </div>
          <RetroButton onClick={() => window.alert("Electronic file management is out of scope for this UI demo — see the automation-layer proposal.")}>
            Documents
          </RetroButton>
        </div>
      </div>
    </div>
  );
}
