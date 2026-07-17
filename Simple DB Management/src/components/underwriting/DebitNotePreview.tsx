"use client";

import { useDb } from "@/lib/store/useDb";
import type { DebitNote } from "@/lib/types";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { formatMoney } from "@/components/controls/Retro";

export function DebitNotePreview({ debitNote, policyId }: { debitNote: DebitNote; policyId: number }) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === policy?.riskCode));

  if (!policy) return <div className="p-4">Policy not found.</div>;

  return (
    <div className="p-6 bg-white text-black" style={{ fontFamily: "Times New Roman, serif", fontSize: 13 }}>
      <div className="text-center mb-4">
        <div className="font-bold text-lg">IMAGE INSURANCE BROKERS LTD</div>
        <div>P.O. Box 1234-00100, Nairobi, Kenya</div>
        <div className="font-bold underline mt-2">DEBIT NOTE</div>
      </div>
      <div className="flex justify-between mb-2">
        <span>Debit Note No: {debitNote.dnNo}</span>
        <span>Date: {formatDisplayDate(debitNote.transactionDate)}</span>
      </div>
      <table className="w-full mb-3" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td className="font-bold py-1" style={{ width: 160 }}>Insured:</td>
            <td>{client?.clientName}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Insurer:</td>
            <td>{insurer?.name}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Policy No:</td>
            <td>{policy.policyNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Risk Class:</td>
            <td>{riskClass?.description}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Business Type:</td>
            <td>{debitNote.businessType}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Period of Insurance:</td>
            <td>
              {formatDisplayDate(debitNote.commencementDate)} to {formatDisplayDate(debitNote.expiryDate)} ({debitNote.days} days)
            </td>
          </tr>
        </tbody>
      </table>

      <table className="w-full mb-3" style={{ borderCollapse: "collapse", border: "1px solid #000" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #000" }}>
            <th className="text-left py-1 px-2">Charge Type</th>
            <th className="text-right py-1 px-2">Rate %</th>
            <th className="text-right py-1 px-2">Sum Insured</th>
            <th className="text-right py-1 px-2">Premium</th>
          </tr>
        </thead>
        <tbody>
          {debitNote.premiumLines.map((l) => (
            <tr key={l.chargeType}>
              <td className="py-1 px-2">{l.chargeType}</td>
              <td className="text-right py-1 px-2">{l.ratePct}</td>
              <td className="text-right py-1 px-2">{formatMoney(l.sumInsured)}</td>
              <td className="text-right py-1 px-2">{formatMoney(l.premium)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="w-full mb-4" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td>Gross Premium</td>
            <td className="text-right">{formatMoney(debitNote.grossPremium)}</td>
          </tr>
          <tr>
            <td>Training Levy ({debitNote.trainingLevyRate}%)</td>
            <td className="text-right">{formatMoney(debitNote.trainingLevyAmt)}</td>
          </tr>
          <tr>
            <td>PHCF ({debitNote.pcfRate}%)</td>
            <td className="text-right">{formatMoney(debitNote.pcfAmt)}</td>
          </tr>
          <tr>
            <td>Stamp Duty</td>
            <td className="text-right">{formatMoney(debitNote.stampDuty)}</td>
          </tr>
          <tr className="font-bold border-t" style={{ borderColor: "#000" }}>
            <td className="pt-1">Total Due</td>
            <td className="text-right pt-1">KSHS {formatMoney(debitNote.totalDue)}</td>
          </tr>
          <tr>
            <td>Broker Commission ({debitNote.brokerCommRate}%)</td>
            <td className="text-right">{formatMoney(debitNote.brokerCommAmt)}</td>
          </tr>
        </tbody>
      </table>

      {debitNote.narration && (
        <div className="mb-2">
          <span className="font-bold">Narration: </span>
          {debitNote.narration}
        </div>
      )}

      {debitNote.remarks && (
        <div className="mb-3">
          <span className="font-bold">Remarks: </span>
          {debitNote.remarks}
        </div>
      )}

      <div className="mt-8 text-center text-xs text-gray-500">This is a system generated document — no signature required.</div>
    </div>
  );
}
