"use client";

import { useDb } from "@/lib/store/useDb";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { formatMoney } from "@/components/controls/Retro";

export function RiskNotePreview({
  policyId,
  riskNoteNo,
  totalPremiumDue,
  issueDate,
}: {
  policyId: number;
  riskNoteNo: number;
  totalPremiumDue: number;
  issueDate: string;
}) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const riskClass = useDb((s) => s.riskClasses.find((r) => r.riskCode === policy?.riskCode));
  const allClauses = useDb((s) => s.riskClauses);
  const clauses = allClauses.filter((c) => c.riskCode === policy?.riskCode);

  if (!policy) return <div className="p-4">Policy not found.</div>;

  return (
    <div className="p-6 bg-white text-black" style={{ fontFamily: "Times New Roman, serif", fontSize: 13 }}>
      <div className="text-center mb-4">
        <div className="font-bold text-lg">IMAGE INSURANCE BROKERS LTD</div>
        <div>P.O. Box 1234-00100, Nairobi, Kenya</div>
        <div className="font-bold underline mt-2">RISK NOTE</div>
      </div>
      <div className="flex justify-between mb-2">
        <span>Risk Note No: {riskNoteNo}</span>
        <span>Date: {formatDisplayDate(issueDate)}</span>
      </div>
      <table className="w-full mb-4" style={{ borderCollapse: "collapse" }}>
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
            <td className="font-bold py-1">Period of Insurance:</td>
            <td>
              {formatDisplayDate(policy.commencementDate)} to {formatDisplayDate(policy.expiryDate)}
            </td>
          </tr>
        </tbody>
      </table>
      <div className="font-bold mb-1">Clauses, Warranties & Excesses:</div>
      <ol className="list-decimal pl-6 mb-4">
        {clauses.map((c) => (
          <li key={c.clauseCode}>{c.clauseName}</li>
        ))}
        {clauses.length === 0 && <li className="list-none text-gray-500">Standard policy clauses apply.</li>}
      </ol>
      <div className="flex justify-between font-bold border-t pt-2" style={{ borderColor: "black" }}>
        <span>Total Premium Due</span>
        <span>KSHS {formatMoney(totalPremiumDue)}</span>
      </div>
      <div className="mt-8 text-center text-xs text-gray-500">This is a system generated document — no signature required.</div>
    </div>
  );
}
