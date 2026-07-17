"use client";

import { useDb } from "@/lib/store/useDb";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { Field, GroupBox, LineTag, formatMoney } from "@/components/controls/Retro";

export function ClaimDetailPopup({ claimId }: { claimId: number }) {
  const claim = useDb((s) => s.claims.find((c) => c.id === claimId));
  const client = useDb((s) => s.clients.find((c) => c.id === claim?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === claim?.insurerId));
  const policy = useDb((s) => s.policies.find((p) => p.id === claim?.policyId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === claim?.riskCode));
  const claimCategory = useDb((s) => s.claimCategories.find((c) => c.id === claim?.claimCategoryId));
  const lossAdjusters = useDb((s) => s.lossAdjusters);
  const garages = useDb((s) => s.garages);

  const motorDetails = useDb((s) => s.motorClaimDetails.find((m) => m.claimId === claimId));
  const marineDetails = useDb((s) => s.marineClaimDetails.find((m) => m.claimId === claimId));
  const miscDetails = useDb((s) => s.miscClaimDetails.find((m) => m.claimId === claimId));
  const wibaDetails = useDb((s) => s.wibaClaimDetails.find((m) => m.claimId === claimId));
  const medicalDetails = useDb((s) => s.medicalClaimDetails.find((m) => m.claimId === claimId));
  const subPolicies = useDb((s) => s.subPolicies);

  if (!claim || !client) return <div className="p-4">Claim not found.</div>;

  const assessorId = motorDetails?.lossAdjusterId ?? miscDetails?.lossAdjusterId ?? marineDetails?.lossAdjusterId;
  const assessor = lossAdjusters.find((a) => a.id === assessorId);
  const garage = garages.find((g) => g.id === motorDetails?.garageId);
  const marineSubPolicy = subPolicies.find((sp) => sp.id === marineDetails?.subPolicyId);

  return (
    <div className="h-full overflow-auto p-3">
      <GroupBox legend="Claim Overview">
        <div className="grid grid-cols-2 gap-x-6 min-w-0">
          <Field label="Claim No">
            <div className="mono-num text-sm">{claim.brokerClaimNo}</div>
          </Field>
          <Field label="Business Line">
            <LineTag line={claim.businessLine} />
          </Field>
          <Field label="Client">
            <div className="text-sm">{client.clientName}</div>
          </Field>
          <Field label="Insurer">
            <div className="text-sm">{insurer?.name ?? "—"}</div>
          </Field>
          <Field label="Policy">
            <div className="mono-num text-sm">{policy?.fileRefNo ?? "—"}</div>
          </Field>
          <Field label="Risk Class">
            <div className="text-sm">{riskClass?.description ?? "—"}</div>
          </Field>
          <Field label="Category">
            <div className="text-sm">{claimCategory?.name ?? "—"}</div>
          </Field>
          <Field label="Transaction Date">
            <div className="mono-num text-sm">{formatDisplayDate(claim.transactionDate)}</div>
          </Field>
        </div>
      </GroupBox>

      <GroupBox legend="Settlement" className="mt-3">
        <div className="grid grid-cols-2 gap-x-6 min-w-0">
          <Field label="Claimed Amount">
            <div className="mono-num text-sm">KSHS {formatMoney(claim.claimedAmount)}</div>
          </Field>
          <Field label="Settled Amount">
            <div className="mono-num text-sm">{claim.settledAmount ? `KSHS ${formatMoney(claim.settledAmount)}` : "—"}</div>
          </Field>
          <Field label="Status">
            <div className="text-sm">{claim.claimStatus}</div>
          </Field>
          <Field label="Settlement Mode">
            <div className="text-sm">{claim.settlementMode ?? "—"}</div>
          </Field>
          <Field label="Discharge Voucher">
            <div className="text-sm">{claim.dischargeVoucherAwaited ? "Awaited" : "Received"}</div>
          </Field>
        </div>
      </GroupBox>

      {motorDetails && (
        <GroupBox legend="Motor Detail" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6 min-w-0">
            <Field label="Vehicle Reg No">
              <div className="mono-num text-sm">{motorDetails.vehicleRegNo || "—"}</div>
            </Field>
            <Field label="Date of Loss">
              <div className="mono-num text-sm">{formatDisplayDate(motorDetails.dateOfLoss)}</div>
            </Field>
            <Field label="Assessor / Loss Adjuster">
              <div className="text-sm">{assessor?.name ?? "—"}</div>
            </Field>
            <Field label="Date Reported (Broker)">
              <div className="mono-num text-sm">{formatDisplayDate(motorDetails.dateReportedBroker)}</div>
            </Field>
            <Field label="Police Station">
              <div className="text-sm">{motorDetails.policeStation || "—"}</div>
            </Field>
            <Field label="Garage">
              <div className="text-sm">{garage?.name ?? "—"}</div>
            </Field>
            <Field label="Excess Amount">
              <div className="mono-num text-sm">{motorDetails.excessAmount ? formatMoney(motorDetails.excessAmount) : "—"}</div>
            </Field>
            <Field label="Written Off / Theft">
              <div className="text-sm">
                {motorDetails.isWrittenOff ? "Written Off" : ""} {motorDetails.isTheft ? "Theft" : ""}
                {!motorDetails.isWrittenOff && !motorDetails.isTheft && "—"}
              </div>
            </Field>
          </div>
        </GroupBox>
      )}

      {marineDetails && (
        <GroupBox legend="Marine Detail" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6 min-w-0">
            <Field label="Reported To">
              <div className="text-sm">{marineDetails.reportedTo || "—"}</div>
            </Field>
            <Field label="Date Reported">
              <div className="mono-num text-sm">{formatDisplayDate(marineDetails.dateReported)}</div>
            </Field>
            <Field label="Loss Adjuster">
              <div className="text-sm">{assessor?.name ?? "—"}</div>
            </Field>
            <Field label="Action Taken">
              <div className="text-sm">{marineDetails.actionTaken || "—"}</div>
            </Field>
            <Field label="Status">
              <div className="text-sm">{marineDetails.status || "—"}</div>
            </Field>
            <Field label="Sub Policy">
              <div className="text-sm">{marineSubPolicy?.subPolicyName ?? "—"}</div>
            </Field>
            <Field label="DV Number / Date">
              <div className="text-sm">
                {marineDetails.dvNumber || "—"} {marineDetails.dvDate ? `(${formatDisplayDate(marineDetails.dvDate)})` : ""}
              </div>
            </Field>
            <Field label="Settlement Reference / Date">
              <div className="text-sm">
                {marineDetails.settlementReference || "—"} {marineDetails.settlementDate ? `(${formatDisplayDate(marineDetails.settlementDate)})` : ""}
              </div>
            </Field>
            <Field label="Policy Premium">
              <div className="mono-num text-sm">{marineDetails.policyPremium ? formatMoney(marineDetails.policyPremium) : "—"}</div>
            </Field>
            <Field label="Premium Paid / Outstanding">
              <div className="mono-num text-sm">
                {marineDetails.premiumPaid ? formatMoney(marineDetails.premiumPaid) : "—"} / {marineDetails.premiumOutstanding ? formatMoney(marineDetails.premiumOutstanding) : "—"}
              </div>
            </Field>
          </div>
        </GroupBox>
      )}

      {miscDetails && (
        <GroupBox legend="Miscellaneous Detail" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6 min-w-0">
            <Field label="Date of Loss">
              <div className="mono-num text-sm">{formatDisplayDate(miscDetails.dateOfLoss)}</div>
            </Field>
            <Field label="Assessor / Loss Adjuster">
              <div className="text-sm">{assessor?.name ?? "—"}</div>
            </Field>
            <Field label="Where Loss Occurred">
              <div className="text-sm">{miscDetails.whereLossOccurred || "—"}</div>
            </Field>
            <Field label="How Loss Occurred">
              <div className="text-sm">{miscDetails.howLossOccurred || "—"}</div>
            </Field>
            <Field label="Status">
              <div className="text-sm">{miscDetails.status || "—"}</div>
            </Field>
          </div>
        </GroupBox>
      )}

      {wibaDetails && (
        <GroupBox legend="Workmen's Compensation Detail" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6 min-w-0">
            <Field label="Injury To">
              <div className="text-sm">{wibaDetails.injuryTo || "—"}</div>
            </Field>
            <Field label="Date of Injury">
              <div className="mono-num text-sm">{formatDisplayDate(wibaDetails.dateOfInjury)}</div>
            </Field>
            <Field label="Medical Amount">
              <div className="mono-num text-sm">{formatMoney(wibaDetails.medicalAmount)}</div>
            </Field>
            <Field label="W-C Amount">
              <div className="mono-num text-sm">{formatMoney(wibaDetails.wcAmount)}</div>
            </Field>
            <Field label="Case No">
              <div className="text-sm">{wibaDetails.caseNo || "—"}</div>
            </Field>
          </div>
        </GroupBox>
      )}

      {medicalDetails && (
        <GroupBox legend="Medical Detail" className="mt-3">
          <div className="grid grid-cols-2 gap-x-6 min-w-0">
            <Field label="Patient Name">
              <div className="text-sm">{medicalDetails.patientName || "—"}</div>
            </Field>
            <Field label="Hospital">
              <div className="text-sm">{medicalDetails.hospitalName || "—"}</div>
            </Field>
            <Field label="Diagnosis">
              <div className="text-sm">{medicalDetails.diagnosis || "—"}</div>
            </Field>
            <Field label="Admission Date">
              <div className="mono-num text-sm">{medicalDetails.admissionDate ? formatDisplayDate(medicalDetails.admissionDate) : "—"}</div>
            </Field>
            <Field label="Discharge Date">
              <div className="mono-num text-sm">{medicalDetails.dischargeDate ? formatDisplayDate(medicalDetails.dischargeDate) : "—"}</div>
            </Field>
            <Field label="Status">
              <div className="text-sm">{medicalDetails.status || "—"}</div>
            </Field>
          </div>
        </GroupBox>
      )}
    </div>
  );
}
