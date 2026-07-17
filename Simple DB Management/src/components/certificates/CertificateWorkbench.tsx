"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { Field, GroupBox, RetroButton, RetroInput, RetroSelect } from "@/components/controls/Retro";
import { addYears, formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";

const CERT_TYPES = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** Motor / AKI certificate issuance, printing, and cancellation.
 * v2: motor_certificates. */
export function CertificateWorkbench() {
  const certificates = useDb((s) => s.motorCertificates);
  const subPolicies = useDb((s) => s.subPolicies);
  const motorPolicyDetails = useDb((s) => s.motorPolicyDetails);
  const policies = useDb((s) => s.policies);
  const issue = useDb((s) => s.issueMotorCertificate);
  const print = useDb((s) => s.printMotorCertificate);
  const cancel = useDb((s) => s.cancelMotorCertificate);

  // Motor sub-policies (those whose policy is a Motor business line).
  const motorSubPolicies = subPolicies.filter((sp) => {
    const p = policies.find((x) => x.id === sp.policyId);
    return p?.businessLine === "Motor";
  });

  const [subPolicyId, setSubPolicyId] = useState<number>(motorSubPolicies[0]?.id ?? 0);
  const [certificateType, setCertificateType] = useState("A");
  const [validFrom, setValidFrom] = useState(todayISO());

  const subPolicyLabel = (id: number) => {
    const sp = subPolicies.find((x) => x.id === id);
    if (!sp) return `Sub-policy ${id}`;
    const p = policies.find((x) => x.id === sp.policyId);
    return `${sp.subPolicyName} — ${p?.policyNo ?? ""}`;
  };
  const regNoFor = (subPolicyId: number) => {
    const sp = subPolicies.find((x) => x.id === subPolicyId);
    const md = sp && motorPolicyDetails.find((m) => m.policyId === sp.policyId);
    return md?.vehicleRegNo ?? sp?.subPolicyName ?? "";
  };

  function handleIssue() {
    if (!subPolicyId) return;
    const seq = 930000 + certificates.length + 1;
    issue({
      subPolicyId,
      certificateNo: `AKI/2026/0${seq}`,
      certificateType,
      issuedOn: todayISO(),
      validFrom,
      validTo: addYears(validFrom, 1),
      isPrinted: false,
      isCancelled: false,
    });
  }
  function handleCancel(id: number) {
    const reason = window.prompt("Reason for cancellation:");
    if (reason) cancel(id, reason);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Motor Certificate (AKI) — Generation &amp; Register</span>
      </div>
      <div className="p-3">
        <GroupBox legend="Generate Certificate">
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="Motor Sub-Policy">
              <RetroSelect value={subPolicyId} onChange={(e) => setSubPolicyId(Number(e.target.value))}>
                {motorSubPolicies.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {subPolicyLabel(sp.id)}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Certificate Type">
              <RetroSelect value={certificateType} onChange={(e) => setCertificateType(e.target.value)}>
                {CERT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    Type {t}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Valid From">
              <RetroInput type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} />
            </Field>
            <Field label="Vehicle Reg">
              <RetroInput readOnly value={regNoFor(subPolicyId)} />
            </Field>
          </div>
          <div className="mt-2">
            <RetroButton onClick={handleIssue}>Issue Certificate</RetroButton>
          </div>
        </GroupBox>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 150 }}>Certificate No</th>
              <th style={{ width: 60 }}>Type</th>
              <th>Vehicle / Sub-Policy</th>
              <th style={{ width: 90 }}>Valid From</th>
              <th style={{ width: 90 }}>Valid To</th>
              <th style={{ width: 160 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {certificates.map((c) => (
              <tr key={c.id} style={{ opacity: c.isCancelled ? 0.55 : 1 }}>
                <td className="font-mono">{c.certificateNo}</td>
                <td>{c.certificateType}</td>
                <td>
                  {regNoFor(c.subPolicyId)} — {subPolicyLabel(c.subPolicyId)}
                </td>
                <td>{formatDisplayDate(c.validFrom)}</td>
                <td>{formatDisplayDate(c.validTo)}</td>
                <td>
                  {c.isCancelled ? (
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: "#b91c1c", color: "#fff" }} title={c.cancelReason}>
                      CANCELLED
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: c.isPrinted ? "#1f7a3f" : "#b9791f", color: "#fff" }}>
                        {c.isPrinted ? "PRINTED" : "ISSUED"}
                      </span>
                      {!c.isPrinted && <RetroButton onClick={() => print(c.id)}>Print</RetroButton>}
                      <RetroButton onClick={() => handleCancel(c.id)}>Cancel</RetroButton>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{certificates.filter((c) => !c.isCancelled).length} active certificates</span>
        <span className="segment">{certificates.filter((c) => c.isCancelled).length} cancelled</span>
      </div>
    </div>
  );
}
