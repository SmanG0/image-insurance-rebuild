"use client";

import { useDb } from "@/lib/store/useDb";
import type { DebitNote } from "@/lib/types";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { formatMoney } from "@/components/controls/Retro";

export function MotorRequisitionFormPreview({ policyId, debitNote }: { policyId: number; debitNote: DebitNote }) {
  const policy = useDb((s) => s.policies.find((p) => p.id === policyId));
  const client = useDb((s) => s.clients.find((c) => c.id === policy?.clientId));
  const insurer = useDb((s) => s.insurers.find((i) => i.id === policy?.insurerId));
  const motorDetails = useDb((s) => s.motorPolicyDetails.find((m) => m.policyId === policyId));
  const vehicleMakes = useDb((s) => s.vehicleMakes);
  const vehicleBodies = useDb((s) => s.vehicleBodies);

  if (!policy || !motorDetails) {
    return <div className="p-4">This document only applies to Motor policies with vehicle details on file.</div>;
  }

  return (
    <div className="p-6 bg-white text-black" style={{ fontFamily: "Times New Roman, serif", fontSize: 13 }}>
      <div className="text-center mb-4">
        <div className="font-bold text-lg">IMAGE INSURANCE BROKERS LTD</div>
        <div>P.O. Box 1234-00100, Nairobi, Kenya</div>
        <div className="font-bold underline mt-2">MOTOR CERTIFICATE REQUISITION FORM</div>
      </div>
      <div className="mb-2">
        To: <span className="font-bold">{insurer?.name}</span>
      </div>
      <div className="mb-3">
        We hereby request issuance of a Motor Insurance Certificate for the vehicle detailed below, in respect of Debit Note No.{" "}
        {debitNote.dnNo} dated {formatDisplayDate(debitNote.transactionDate)}.
      </div>
      <table className="w-full mb-4" style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td className="font-bold py-1" style={{ width: 180 }}>Policy No:</td>
            <td>{policy.policyNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Insured:</td>
            <td>{client?.clientName}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Vehicle Registration No:</td>
            <td>{motorDetails.vehicleRegNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Make:</td>
            <td>{vehicleMakes.find((m) => m.id === motorDetails.vehicleMakeId)?.name}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Body Type:</td>
            <td>{vehicleBodies.find((b) => b.id === motorDetails.vehicleBodyId)?.name}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Chassis No:</td>
            <td>{motorDetails.chassisNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Engine No:</td>
            <td>{motorDetails.engineNo}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Year of Manufacture:</td>
            <td>{motorDetails.yearOfManufacture}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Seating Capacity:</td>
            <td>{motorDetails.seatingCapacity}</td>
          </tr>
          <tr>
            <td className="font-bold py-1">Period of Cover:</td>
            <td>
              {formatDisplayDate(debitNote.commencementDate)} to {formatDisplayDate(debitNote.expiryDate)}
            </td>
          </tr>
          <tr>
            <td className="font-bold py-1">Premium Paid:</td>
            <td>KSHS {formatMoney(debitNote.totalDue)}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-8 text-center text-xs text-gray-500">This is a system generated document — no signature required.</div>
    </div>
  );
}
