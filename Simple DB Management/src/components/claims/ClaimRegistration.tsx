"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import type { Claim, ClaimStatus } from "@/lib/types";
import { Field, FormCaption, GroupBox, RetroButton, RetroInput, RetroSelect, TabbedPane, EmptyState, formatMoney } from "@/components/controls/Retro";
import Link from "next/link";
import { Toolbar } from "@/components/window/Toolbar";
import { todayISO } from "@/lib/calculations/dateMath";
import { SelectDocumentsPopup } from "./SelectDocumentsPopup";
import { ClaimCategoryErrorDialog } from "./ClaimCategoryErrorDialog";
import { ErrorDialog } from "./ErrorDialog";
import { CommunicationsForClaimsPopup } from "./CommunicationsForClaimsPopup";
import { RiskClausesViewerPopup } from "@/components/masters/RiskClausesViewerPopup";
import { ClaimsSheetPreview } from "./ClaimsSheetPreview";
import { eligiblePolicies, type ClaimType } from "@/lib/claims/classify";

export type { ClaimType };

export function ClaimRegistration({ claimType, windowId }: { claimType: ClaimType; windowId: string }) {
  const policies = useDb((s) => s.policies);
  const riskClasses = useDb((s) => s.riskClasses);
  const clients = useDb((s) => s.clients);
  const claims = useDb((s) => s.claims);
  const claimCategories = useDb((s) => s.claimCategories);
  const lossAdjusters = useDb((s) => s.lossAdjusters);
  const garages = useDb((s) => s.garages);
  const subPolicies = useDb((s) => s.subPolicies);
  const addClaim = useDb((s) => s.addClaim);
  const addMotorClaimDetails = useDb((s) => s.addMotorClaimDetails);
  const addMarineClaimDetails = useDb((s) => s.addMarineClaimDetails);
  const addMiscClaimDetails = useDb((s) => s.addMiscClaimDetails);
  const addWibaClaimDetails = useDb((s) => s.addWibaClaimDetails);
  const addMedicalClaimDetails = useDb((s) => s.addMedicalClaimDetails);
  const setClaimDocumentChecks = useDb((s) => s.setClaimDocumentChecks);

  const openWindow = useWindows((s) => s.openWindow);
  const closeWindow = useWindows((s) => s.closeWindow);

  const eligible = useMemo(() => eligiblePolicies(policies, riskClasses, claimType), [policies, riskClasses, claimType]);

  const [policyId, setPolicyId] = useState<number>(eligible[0]?.id ?? 0);
  const policy = policies.find((p) => p.id === policyId);
  const client = clients.find((c) => c.id === policy?.clientId);

  const [claimCategoryId, setClaimCategoryId] = useState<number | undefined>(undefined);
  const [dateOfLoss, setDateOfLoss] = useState(todayISO());
  const [dateReportedBroker, setDateReportedBroker] = useState(todayISO());
  const [lossAdjusterId, setLossAdjusterId] = useState<number | undefined>(lossAdjusters[0]?.id);
  const [policeStation, setPoliceStation] = useState("");
  const [garageId, setGarageId] = useState<number | undefined>(garages[0]?.id);
  const [excessAmount, setExcessAmount] = useState(10000);
  const [claimedAmount, setClaimedAmount] = useState(0);
  const [tab, setTab] = useState(claimType === "Marine" ? "Loss Details" : "General");

  const [whereLossOccurred, setWhereLossOccurred] = useState("");
  const [howLossOccurred, setHowLossOccurred] = useState("");
  const [coInsurerShare, setCoInsurerShare] = useState(0);

  const [reportedTo, setReportedTo] = useState(policy ? "" : "");
  const [actionTaken, setActionTaken] = useState("");
  const [dvNumber, setDvNumber] = useState("");
  const [dvDate, setDvDate] = useState("");
  const [settlementReference, setSettlementReference] = useState("");
  const [settlementDate, setSettlementDate] = useState("");
  const [marineStatus, setMarineStatus] = useState("Under Review");
  const [marineLossAdjusterId, setMarineLossAdjusterId] = useState<number | undefined>(lossAdjusters[0]?.id);
  const [marineSubPolicyId, setMarineSubPolicyId] = useState<number | undefined>(undefined);
  const [policyPremium, setPolicyPremium] = useState(0);
  const [premiumPaid, setPremiumPaid] = useState(0);
  const [premiumOutstanding, setPremiumOutstanding] = useState(0);

  const [injuryTo, setInjuryTo] = useState("");
  const [medicalAmount, setMedicalAmount] = useState(0);
  const [wcAmount, setWcAmount] = useState(0);
  const [caseNo, setCaseNo] = useState("");

  const [patientName, setPatientName] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [admissionDate, setAdmissionDate] = useState(todayISO());
  const [dischargeDate, setDischargeDate] = useState("");

  const [dvAwaited, setDvAwaited] = useState(true);
  const [settlementMode, setSettlementMode] = useState<"Credit Note" | "Cheque">("Cheque");
  const [lossDetailsNarrative, setLossDetailsNarrative] = useState("");

  const [savedClaimId, setSavedClaimId] = useState<number | null>(null);

  if (!policy || !client) {
    return (
      <EmptyState
        title={`No ${claimType} policy on file`}
        message={`There's no eligible policy yet to register a ${claimType} claim against. Create one first in Underwriting.`}
        action={
          <Link href="/underwriting" className="retro-btn" style={{ display: "inline-block", textDecoration: "none" }}>
            Go to Underwriting
          </Link>
        }
      />
    );
  }
  const currentPolicy = policy;

  function showDuplicateError() {
    const popupId = `claim-dup-error-${windowId}`;
    openWindow({
      id: popupId,
      title: "Duplicate Claim Category",
      width: 380,
      height: 260,
      content: (
        <ClaimCategoryErrorDialog
          windowId={popupId}
          categoryName={claimCategories.find((c) => c.id === claimCategoryId)?.name ?? ""}
        />
      ),
    });
  }

  function showRequiredError(message: string) {
    const popupId = `claim-required-error-${windowId}`;
    openWindow({
      id: popupId,
      title: "Error",
      width: 340,
      height: 200,
      content: <ErrorDialog windowId={popupId} message={message} />,
    });
  }

  function handleSave() {
    // Matches the legacy system's exact validation error, confirmed by the UI audit — a
    // Claim Category is required for every claim type that exposes the field (all but WIBA).
    if (claimType !== "WIBA" && !claimCategoryId) {
      showRequiredError("Please Specify Claim Category");
      return;
    }

    const businessLine = claimType === "Motor" ? "Motor" : claimType === "Medical" ? "Medical" : "Miscellaneous";

    const duplicate = claims.find(
      (c) => c.policyId === policyId && c.claimCategoryId === claimCategoryId && c.claimStatus !== "Settled"
    );
    if (duplicate) {
      showDuplicateError();
      return;
    }

    const claim: Omit<Claim, "id"> = {
      brokerClaimNo: `IIB/${claimType.toUpperCase()}/${new Date().getFullYear()}/${1000 + Math.floor(Math.random() * 9000)}`,
      policyId,
      businessLine,
      clientId: currentPolicy.clientId,
      insurerId: currentPolicy.insurerId,
      riskCode: currentPolicy.riskCode,
      claimCategoryId: claimCategoryId ?? claimCategories[0]?.id ?? 1,
      transactionDate: todayISO(),
      sumInsured: 0,
      claimedAmount,
      claimStatus: "Pending" as ClaimStatus,
      dischargeVoucherAwaited: dvAwaited,
      settlementMode,
    };
    const saved = addClaim(claim);

    if (claimType === "Motor") {
      addMotorClaimDetails({
        claimId: saved.id,
        vehicleRegNo: "",
        isWrittenOff: false,
        isTheft: false,
        dateOfLoss,
        dateReportedBroker,
        lossAdjusterId,
        policeStation,
        garageId,
        excessAmount,
      });
    } else if (claimType === "Marine") {
      addMarineClaimDetails({
        claimId: saved.id,
        reportedTo,
        dateReported: dateOfLoss,
        actionTaken,
        status: marineStatus,
        lossAdjusterId: marineLossAdjusterId,
        subPolicyId: marineSubPolicyId,
        policyPremium,
        premiumPaid,
        premiumOutstanding,
        dvNumber,
        dvDate: dvDate || undefined,
        settlementDate: settlementDate || undefined,
        settlementReference,
      });
    } else if (claimType === "WIBA") {
      addWibaClaimDetails({
        claimId: saved.id,
        injuryTo,
        dateOfInjury: dateOfLoss,
        medicalAmount,
        wcAmount,
        caseNo,
      });
    } else if (claimType === "Medical") {
      addMedicalClaimDetails({
        claimId: saved.id,
        patientName,
        hospitalName,
        diagnosis,
        admissionDate,
        dischargeDate,
        status: "Pending",
      });
    } else {
      addMiscClaimDetails({
        claimId: saved.id,
        dateOfLoss,
        dateReportedBroker,
        lossAdjusterId,
        whereLossOccurred,
        howLossOccurred,
        status: "Pending",
      });
    }

    setSavedClaimId(saved.id);
    window.alert(`Claim ${saved.brokerClaimNo} registered.`);
  }

  function openSelectDocuments() {
    if (!savedClaimId) {
      window.alert("Save the claim before selecting required documents.");
      return;
    }
    const popupId = `select-docs-${windowId}`;
    openWindow({
      id: popupId,
      title: "Select Documents",
      width: 420,
      height: 420,
      content: (
        <SelectDocumentsPopup
          windowId={popupId}
          claimId={savedClaimId}
          riskCode={currentPolicy.riskCode}
          onConfirm={(documentIds) => {
            setClaimDocumentChecks(savedClaimId, documentIds);
            window.alert("Document checklist saved.");
          }}
        />
      ),
    });
  }

  function openRiskClauses() {
    const popupId = `risk-clauses-${windowId}`;
    openWindow({
      id: popupId,
      title: `Clauses — ${riskClasses.find((r) => r.riskCode === currentPolicy.riskCode)?.description ?? ""}`,
      width: 420,
      height: 400,
      content: <RiskClausesViewerPopup windowId={popupId} riskCode={currentPolicy.riskCode} />,
    });
  }

  function openClaimsSheet() {
    if (!savedClaimId) {
      window.alert("Save the claim before printing the Claims Sheet.");
      return;
    }
    const popupId = `claims-sheet-${windowId}`;
    openWindow({
      id: popupId,
      title: `Claims Sheet — ${claims.find((c) => c.id === savedClaimId)?.brokerClaimNo ?? ""}`,
      width: 580,
      height: 620,
      content: <ClaimsSheetPreview claimId={savedClaimId} />,
    });
  }

  function openCommunications() {
    if (!savedClaimId) {
      window.alert("Save the claim before drafting a communication letter.");
      return;
    }
    const popupId = `claim-comm-${windowId}`;
    openWindow({
      id: popupId,
      title: "Communications For Claims",
      width: 500,
      height: 480,
      content: <CommunicationsForClaimsPopup windowId={popupId} claimId={savedClaimId} />,
    });
  }

  const tabsForType =
    claimType === "Marine"
      ? ["Loss Details", "Actions", "Discharge Voucher", "Settlement and Recovery", "Status", "Co-Insurers"]
      : claimType === "Miscellaneous"
        ? ["General", "Discharge Voucher", "Co-Insurers"]
        : claimType === "Motor"
          ? ["General", "Remarks", "Co-Insurers"]
          : claimType === "Medical"
            ? ["General", "Co-Insurers"]
            : [];

  return (
    <div className="flex flex-col h-full">
      <FormCaption line={claimType === "WIBA" ? "Miscellaneous" : claimType}>Claim Registration - {claimType} Claim</FormCaption>
      <Toolbar onSave={handleSave} editing onClose={() => closeWindow(windowId)} />
      <div className="p-3 overflow-auto flex-1">
        <GroupBox legend={`Claim Registration — ${claimType} Claim`}>
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="Policy">
              <RetroSelect value={policyId} onChange={(e) => setPolicyId(Number(e.target.value))}>
                {eligible.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fileRefNo} — {clients.find((c) => c.id === p.clientId)?.clientName}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Client">
              <RetroInput disabled value={client.clientName} />
            </Field>
            {claimType !== "WIBA" && (
              <Field label="Claim Category">
                <RetroSelect value={claimCategoryId ?? ""} onChange={(e) => setClaimCategoryId(e.target.value ? Number(e.target.value) : undefined)}>
                  <option value="">-- Select --</option>
                  {claimCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </RetroSelect>
              </Field>
            )}
            <Field label="Claimed Amount">
              <RetroInput type="number" value={claimedAmount} onChange={(e) => setClaimedAmount(Number(e.target.value))} />
            </Field>
          </div>
        </GroupBox>

        {claimType === "Motor" && (
          <div className="mt-3">
            <TabbedPane tabs={tabsForType} active={tab} onChange={setTab}>
              {tab === "General" && (
                <div className="grid grid-cols-2 gap-x-6">
                  <Field label="Date of Loss">
                    <RetroInput type="date" value={dateOfLoss} onChange={(e) => setDateOfLoss(e.target.value)} />
                  </Field>
                  <Field label="Date Reported (Broker)">
                    <RetroInput type="date" value={dateReportedBroker} onChange={(e) => setDateReportedBroker(e.target.value)} />
                  </Field>
                  <Field label="Loss Adjuster">
                    <RetroSelect value={lossAdjusterId ?? ""} onChange={(e) => setLossAdjusterId(Number(e.target.value))}>
                      {lossAdjusters.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </RetroSelect>
                  </Field>
                  <Field label="Police Station">
                    <RetroInput value={policeStation} onChange={(e) => setPoliceStation(e.target.value)} />
                  </Field>
                  <Field label="Garage">
                    <RetroSelect value={garageId ?? ""} onChange={(e) => setGarageId(Number(e.target.value))}>
                      {garages.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </RetroSelect>
                  </Field>
                  <Field label="Excess Amount">
                    <RetroInput type="number" value={excessAmount} onChange={(e) => setExcessAmount(Number(e.target.value))} />
                  </Field>
                </div>
              )}
              {tab === "Remarks" && (
                <textarea className="retro-input w-full" rows={5} value={lossDetailsNarrative} onChange={(e) => setLossDetailsNarrative(e.target.value)} />
              )}
              {tab === "Co-Insurers" && <CoInsurersGrid riskDescription={riskClasses.find((r) => r.riskCode === policy.riskCode)?.description} claimedAmount={claimedAmount} share={coInsurerShare} onShareChange={setCoInsurerShare} />}
            </TabbedPane>
          </div>
        )}

        {claimType === "Marine" && (
          <div className="mt-3">
            <TabbedPane tabs={tabsForType} active={tab} onChange={setTab}>
              {tab === "Loss Details" && (
                <>
                  <Field label="Date of Loss">
                    <RetroInput type="date" value={dateOfLoss} onChange={(e) => setDateOfLoss(e.target.value)} />
                  </Field>
                  <Field label="Narrative">
                    <textarea
                      className="retro-input w-full"
                      rows={5}
                      value={lossDetailsNarrative}
                      onChange={(e) => setLossDetailsNarrative(e.target.value)}
                      placeholder="Describe the circumstances of the loss..."
                    />
                  </Field>
                </>
              )}
              {tab === "Actions" && (
                <>
                  <Field label="Reported To">
                    <RetroInput value={reportedTo} onChange={(e) => setReportedTo(e.target.value)} />
                  </Field>
                  <Field label="Date Reported">
                    <RetroInput type="date" value={dateOfLoss} onChange={(e) => setDateOfLoss(e.target.value)} />
                  </Field>
                  <Field label="Loss Adjuster">
                    <RetroSelect value={marineLossAdjusterId ?? ""} onChange={(e) => setMarineLossAdjusterId(Number(e.target.value))}>
                      {lossAdjusters.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </RetroSelect>
                  </Field>
                  <Field label="Action Taken">
                    <RetroInput className="w-full" value={actionTaken} onChange={(e) => setActionTaken(e.target.value)} />
                  </Field>
                </>
              )}
              {tab === "Discharge Voucher" && (
                <DischargeVoucherFields
                  dvNumber={dvNumber}
                  onDvNumberChange={setDvNumber}
                  dvDate={dvDate}
                  onDvDateChange={setDvDate}
                  awaited={dvAwaited}
                  onAwaitedChange={setDvAwaited}
                  mode={settlementMode}
                  onModeChange={setSettlementMode}
                />
              )}
              {tab === "Settlement and Recovery" && (
                <div className="grid grid-cols-2 gap-x-6">
                  <Field label="Settlement Reference">
                    <RetroInput value={settlementReference} onChange={(e) => setSettlementReference(e.target.value)} />
                  </Field>
                  <Field label="Settlement Date">
                    <RetroInput type="date" value={settlementDate} onChange={(e) => setSettlementDate(e.target.value)} />
                  </Field>
                  <Field label="Sub Policy">
                    <RetroSelect value={marineSubPolicyId ?? ""} onChange={(e) => setMarineSubPolicyId(Number(e.target.value))}>
                      <option value="">-- None --</option>
                      {subPolicies
                        .filter((sp) => sp.policyId === policyId)
                        .map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.subPolicyName}
                          </option>
                        ))}
                    </RetroSelect>
                  </Field>
                </div>
              )}
              {tab === "Status" && (
                <div className="grid grid-cols-2 gap-x-6">
                  <Field label="Status">
                    <RetroSelect value={marineStatus} onChange={(e) => setMarineStatus(e.target.value)}>
                      <option>Under Review</option>
                      <option>Awaiting Surveyor Report</option>
                      <option>Settled</option>
                    </RetroSelect>
                  </Field>
                  <Field label="Policy Premium">
                    <RetroInput type="number" value={policyPremium} onChange={(e) => setPolicyPremium(Number(e.target.value))} />
                  </Field>
                  <Field label="Premium Paid">
                    <RetroInput type="number" value={premiumPaid} onChange={(e) => setPremiumPaid(Number(e.target.value))} />
                  </Field>
                  <Field label="Premium Outstanding">
                    <RetroInput type="number" value={premiumOutstanding} onChange={(e) => setPremiumOutstanding(Number(e.target.value))} />
                  </Field>
                </div>
              )}
              {tab === "Co-Insurers" && <CoInsurersGrid riskDescription={riskClasses.find((r) => r.riskCode === policy.riskCode)?.description} claimedAmount={claimedAmount} share={coInsurerShare} onShareChange={setCoInsurerShare} />}
            </TabbedPane>
          </div>
        )}

        {claimType === "Miscellaneous" && (
          <div className="mt-3">
            <TabbedPane tabs={tabsForType} active={tab} onChange={setTab}>
              {tab === "General" && (
                <>
                  <Field label="Date of Loss">
                    <RetroInput type="date" value={dateOfLoss} onChange={(e) => setDateOfLoss(e.target.value)} />
                  </Field>
                  <Field label="Loss Adjuster">
                    <RetroSelect value={lossAdjusterId ?? ""} onChange={(e) => setLossAdjusterId(Number(e.target.value))}>
                      {lossAdjusters.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </RetroSelect>
                  </Field>
                  <Field label="Where Loss Occurred">
                    <RetroInput className="w-full" value={whereLossOccurred} onChange={(e) => setWhereLossOccurred(e.target.value)} />
                  </Field>
                  <Field label="How Loss Occurred">
                    <RetroInput className="w-full" value={howLossOccurred} onChange={(e) => setHowLossOccurred(e.target.value)} />
                  </Field>
                </>
              )}
              {tab === "Discharge Voucher" && (
                <DischargeVoucherFields dvNumber={dvNumber} onDvNumberChange={setDvNumber} awaited={dvAwaited} onAwaitedChange={setDvAwaited} mode={settlementMode} onModeChange={setSettlementMode} />
              )}
              {tab === "Co-Insurers" && <CoInsurersGrid riskDescription={riskClasses.find((r) => r.riskCode === policy.riskCode)?.description} claimedAmount={claimedAmount} share={coInsurerShare} onShareChange={setCoInsurerShare} />}
            </TabbedPane>
          </div>
        )}

        {claimType === "WIBA" && (
          <div className="mt-3">
            <GroupBox legend="Workmen's Compensation Detail">
              <Field label="Injury To">
                <RetroInput className="w-full" value={injuryTo} onChange={(e) => setInjuryTo(e.target.value)} />
              </Field>
              <Field label="Date of Injury">
                <RetroInput type="date" value={dateOfLoss} onChange={(e) => setDateOfLoss(e.target.value)} />
              </Field>
              <Field label="Medical Amount">
                <RetroInput type="number" value={medicalAmount} onChange={(e) => setMedicalAmount(Number(e.target.value))} />
              </Field>
              <Field label="W-C Amount">
                <RetroInput type="number" value={wcAmount} onChange={(e) => setWcAmount(Number(e.target.value))} />
              </Field>
              <Field label="Case No">
                <RetroInput value={caseNo} onChange={(e) => setCaseNo(e.target.value)} />
              </Field>
            </GroupBox>
            <div className="mt-3">
              <TabbedPane tabs={["Discharge Voucher", "Co-Insurers"]} active={tab === "General" ? "Discharge Voucher" : tab} onChange={setTab} minHeight={100}>
                {tab !== "Co-Insurers" && (
                  <DischargeVoucherFields dvNumber={dvNumber} onDvNumberChange={setDvNumber} awaited={dvAwaited} onAwaitedChange={setDvAwaited} mode={settlementMode} onModeChange={setSettlementMode} />
                )}
                {tab === "Co-Insurers" && <CoInsurersGrid riskDescription={riskClasses.find((r) => r.riskCode === policy.riskCode)?.description} claimedAmount={claimedAmount} share={coInsurerShare} onShareChange={setCoInsurerShare} />}
              </TabbedPane>
            </div>
          </div>
        )}

        {claimType === "Medical" && (
          <div className="mt-3">
            <TabbedPane tabs={tabsForType} active={tab} onChange={setTab}>
              {tab === "General" && (
                <>
                  <Field label="Patient Name">
                    <RetroInput className="w-full" value={patientName} onChange={(e) => setPatientName(e.target.value)} />
                  </Field>
                  <Field label="Hospital">
                    <RetroInput className="w-full" value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} />
                  </Field>
                  <Field label="Diagnosis">
                    <RetroInput className="w-full" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
                  </Field>
                  <Field label="Admission Date">
                    <RetroInput type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} />
                  </Field>
                  <Field label="Discharge Date">
                    <RetroInput type="date" value={dischargeDate} onChange={(e) => setDischargeDate(e.target.value)} />
                  </Field>
                </>
              )}
              {tab === "Co-Insurers" && <CoInsurersGrid riskDescription={riskClasses.find((r) => r.riskCode === policy.riskCode)?.description} claimedAmount={claimedAmount} share={coInsurerShare} onShareChange={setCoInsurerShare} />}
            </TabbedPane>
          </div>
        )}

        <div className="flex gap-2 mt-3 flex-wrap">
          <RetroButton onClick={openSelectDocuments}>Required Documents</RetroButton>
          <RetroButton onClick={openRiskClauses}>Risk Clauses</RetroButton>
          <RetroButton onClick={openClaimsSheet}>Print Claims Sheet</RetroButton>
          <RetroButton onClick={openCommunications}>Print Letter / Communications</RetroButton>
        </div>
      </div>
    </div>
  );
}

function CoInsurersGrid({
  riskDescription,
  claimedAmount,
  share,
  onShareChange,
}: {
  riskDescription?: string;
  claimedAmount: number;
  share: number;
  onShareChange: (v: number) => void;
}) {
  return (
    <table className="retro-grid">
      <thead>
        <tr>
          <th>Insurer</th>
          <th>Share %</th>
          <th>Claimed</th>
          <th>Settled</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{riskDescription}</td>
          <td>
            <RetroInput type="number" value={share} onChange={(e) => onShareChange(Number(e.target.value))} />
          </td>
          <td>{formatMoney(claimedAmount)}</td>
          <td>{formatMoney(0)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function DischargeVoucherFields({
  dvNumber,
  onDvNumberChange,
  awaited,
  onAwaitedChange,
  mode,
  onModeChange,
  dvDate,
  onDvDateChange,
}: {
  dvNumber: string;
  onDvNumberChange: (v: string) => void;
  awaited: boolean;
  onAwaitedChange: (v: boolean) => void;
  mode: "Credit Note" | "Cheque";
  onModeChange: (v: "Credit Note" | "Cheque") => void;
  dvDate?: string;
  onDvDateChange?: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-6">
      <Field label="DV Number">
        <RetroInput value={dvNumber} onChange={(e) => onDvNumberChange(e.target.value)} />
      </Field>
      {onDvDateChange && (
        <Field label="DV Date">
          <RetroInput type="date" value={dvDate ?? ""} onChange={(e) => onDvDateChange(e.target.value)} />
        </Field>
      )}
      <Field label="Settlement Mode">
        <RetroSelect value={mode} onChange={(e) => onModeChange(e.target.value as "Credit Note" | "Cheque")}>
          <option>Cheque</option>
          <option>Credit Note</option>
        </RetroSelect>
      </Field>
      <Field label="">
        <label className="inline-flex items-center gap-1 field-label">
          <input type="checkbox" checked={awaited} onChange={(e) => onAwaitedChange(e.target.checked)} />
          Discharge Voucher Awaited
        </label>
      </Field>
    </div>
  );
}
