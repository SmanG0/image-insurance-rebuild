"use client";

import { useDb } from "@/lib/store/useDb";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { formatMoney } from "@/components/controls/Retro";

export function ClaimsSheetPreview({ claimId }: { claimId: number }) {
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

  if (!claim || !client) return <div className="p-4">Claim not found.</div>;

  const assessorId = motorDetails?.lossAdjusterId ?? miscDetails?.lossAdjusterId ?? marineDetails?.lossAdjusterId;
  const assessor = lossAdjusters.find((a) => a.id === assessorId);
  const garage = garages.find((g) => g.id === motorDetails?.garageId);

  return (
    <div className="p-6 bg-white text-black" style={{ fontFamily: "Times New Roman, serif", fontSize: 13 }}>
      <div className="text-center mb-4">
        <div className="font-bold text-lg">IMAGE INSURANCE BROKERS LTD</div>
        <div>P.O. Box 1234-00100, Nairobi, Kenya</div>
        <div className="font-bold underline mt-2">CLAIMS SHEET</div>
      </div>
      <div className="flex justify-between mb-2">
        <span>Claim No: {claim.brokerClaimNo}</span>
        <span>Date: {formatDisplayDate(claim.transactionDate)}</span>
      </div>
      <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td className="font-bold py-1" style={{ width: 170 }}>Insured:</td>
            <td>{client.clientName}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Insurer:</td>
            <td>{insurer?.name}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Policy No:</td>
            <td>{policy?.policyNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Risk Class:</td>
            <td>{riskClass?.description}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Claim Category:</td>
            <td>{claimCategory?.name}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Status:</td>
            <td>{claim.claimStatus}</td>
          </tr>
        </tbody>
      </table>

      {motorDetails && (
        <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td className="font-bold py-1" style={{ width: 170 }}>Vehicle Reg No:</td>
              <td>{motorDetails.vehicleRegNo || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Date of Loss:</td>
              <td>{formatDisplayDate(motorDetails.dateOfLoss)}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Loss Adjuster:</td>
              <td>{assessor?.name ?? "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Police Station:</td>
              <td>{motorDetails.policeStation || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Garage:</td>
              <td>{garage?.name ?? "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Excess Amount:</td>
              <td>{motorDetails.excessAmount ? formatMoney(motorDetails.excessAmount) : "—"}</td>
            </tr>
          </tbody>
        </table>
      )}

      {marineDetails && (
        <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td className="font-bold py-1" style={{ width: 170 }}>Reported To:</td>
              <td>{marineDetails.reportedTo || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Date Reported:</td>
              <td>{formatDisplayDate(marineDetails.dateReported)}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Loss Adjuster:</td>
              <td>{assessor?.name ?? "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Action Taken:</td>
              <td>{marineDetails.actionTaken || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Status:</td>
              <td>{marineDetails.status || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">DV Number / Date:</td>
              <td>{marineDetails.dvNumber || "—"} {marineDetails.dvDate ? `(${formatDisplayDate(marineDetails.dvDate)})` : ""}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Settlement Reference / Date:</td>
              <td>{marineDetails.settlementReference || "—"} {marineDetails.settlementDate ? `(${formatDisplayDate(marineDetails.settlementDate)})` : ""}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Policy Premium:</td>
              <td>{marineDetails.policyPremium ? formatMoney(marineDetails.policyPremium) : "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Premium Paid / Outstanding:</td>
              <td>
                {marineDetails.premiumPaid ? formatMoney(marineDetails.premiumPaid) : "—"} / {marineDetails.premiumOutstanding ? formatMoney(marineDetails.premiumOutstanding) : "—"}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {miscDetails && (
        <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td className="font-bold py-1" style={{ width: 170 }}>Date of Loss:</td>
              <td>{formatDisplayDate(miscDetails.dateOfLoss)}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Loss Adjuster:</td>
              <td>{assessor?.name ?? "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Where Loss Occurred:</td>
              <td>{miscDetails.whereLossOccurred || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">How Loss Occurred:</td>
              <td>{miscDetails.howLossOccurred || "—"}</td>
            </tr>
          </tbody>
        </table>
      )}

      {wibaDetails && (
        <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td className="font-bold py-1" style={{ width: 170 }}>Injury To:</td>
              <td>{wibaDetails.injuryTo || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Date of Injury:</td>
              <td>{formatDisplayDate(wibaDetails.dateOfInjury)}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Case No:</td>
              <td>{wibaDetails.caseNo || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Medical / W-C Amount:</td>
              <td>{formatMoney(wibaDetails.medicalAmount)} / {formatMoney(wibaDetails.wcAmount)}</td>
            </tr>
          </tbody>
        </table>
      )}

      {medicalDetails && (
        <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
          <tbody>
            <tr>
              <td className="font-bold py-1" style={{ width: 170 }}>Patient Name:</td>
              <td>{medicalDetails.patientName || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Hospital:</td>
              <td>{medicalDetails.hospitalName || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Diagnosis:</td>
              <td>{medicalDetails.diagnosis || "—"}</td>
            </tr>
            <tr>
              <td className="font-bold py-1">Admission / Discharge:</td>
              <td>
                {medicalDetails.admissionDate ? formatDisplayDate(medicalDetails.admissionDate) : "—"} to{" "}
                {medicalDetails.dischargeDate ? formatDisplayDate(medicalDetails.dischargeDate) : "—"}
              </td>
            </tr>
          </tbody>
        </table>
      )}

      <table className="w-full mb-4" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td>Claimed Amount</td>
            <td className="text-right">KSHS {formatMoney(claim.claimedAmount)}</td>
          </tr>
          <tr className="font-bold border-t" style={{ borderColor: "#000" }}>
            <td className="pt-1">Settled Amount</td>
            <td className="text-right pt-1">{claim.settledAmount ? `KSHS ${formatMoney(claim.settledAmount)}` : "Pending"}</td>
          </tr>
        </tbody>
      </table>

      <div className="mt-8 text-center text-xs text-gray-500">This is a system generated document — no signature required.</div>
    </div>
  );
}
