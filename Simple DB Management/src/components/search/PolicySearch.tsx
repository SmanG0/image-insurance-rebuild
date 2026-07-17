"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { Field, LineTag, RetroButton, RetroInput, RetroSelect } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { openDebitNote } from "@/components/underwriting/openDebitNote";

export function PolicySearch() {
  const policies = useDb((s) => s.policies);
  const clients = useDb((s) => s.clients);
  const insurers = useDb((s) => s.insurers);
  const riskClasses = useDb((s) => s.riskClasses);
  const claims = useDb((s) => s.claims);
  const debitNotes = useDb((s) => s.debitNotes);
  const openWindow = useWindows((s) => s.openWindow);

  const [clientQuery, setClientQuery] = useState("");
  const [riskCode, setRiskCode] = useState<string>("All");
  const [insurerId, setInsurerId] = useState<string>("All");

  const results = useMemo(() => {
    return policies.filter((p) => {
      const client = clients.find((c) => c.id === p.clientId);
      const matchesClient = !clientQuery.trim() || client?.clientName.toLowerCase().includes(clientQuery.toLowerCase());
      const matchesRisk = riskCode === "All" || p.riskCode === Number(riskCode);
      const matchesInsurer = insurerId === "All" || p.insurerId === Number(insurerId);
      return matchesClient && matchesRisk && matchesInsurer;
    });
  }, [policies, clients, clientQuery, riskCode, insurerId]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 flex items-center gap-3 border-b flex-wrap" style={{ borderColor: "var(--panel-shadow)" }}>
        <Field label="Client Name" width={80}>
          <RetroInput value={clientQuery} onChange={(e) => setClientQuery(e.target.value)} placeholder="-KE- to filter..." />
        </Field>
        <Field label="Risk Class" width={80}>
          <RetroSelect value={riskCode} onChange={(e) => setRiskCode(e.target.value)}>
            <option value="All">All</option>
            {riskClasses.map((rc) => (
              <option key={rc.riskCode} value={rc.riskCode}>
                {rc.description}
              </option>
            ))}
          </RetroSelect>
        </Field>
        <Field label="Insurer" width={60}>
          <RetroSelect value={insurerId} onChange={(e) => setInsurerId(e.target.value)}>
            <option value="All">All</option>
            {insurers.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </RetroSelect>
        </Field>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Line</th>
              <th>File Ref No</th>
              <th>Client</th>
              <th>Risk Class</th>
              <th>Insurer</th>
              <th>Commencement</th>
              <th>Expiry</th>
              <th>Claims</th>
              <th>Debit Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((p) => {
              const client = clients.find((c) => c.id === p.clientId);
              const insurer = insurers.find((i) => i.id === p.insurerId);
              const riskClass = riskClasses.find((r) => r.riskCode === p.riskCode);
              const claimCount = claims.filter((c) => c.policyId === p.id).length;
              const dnCount = debitNotes.filter((d) => d.policyId === p.id).length;
              return (
                <tr key={p.id} onClick={() => openDebitNote(openWindow, p.id, "Renewal")} title="Click to view policy detail">
                  <td>
                    <LineTag line={p.businessLine} />
                  </td>
                  <td className="mono-num">{p.fileRefNo}</td>
                  <td>{client?.clientName}</td>
                  <td>{riskClass?.description}</td>
                  <td>{insurer?.name}</td>
                  <td className="mono-num">{formatDisplayDate(p.commencementDate)}</td>
                  <td className="mono-num">{formatDisplayDate(p.expiryDate)}</td>
                  <td className="mono-num">{claimCount}</td>
                  <td className="mono-num">{dnCount}</td>
                  <td>
                    <RetroButton onClick={(e) => { e.stopPropagation(); openDebitNote(openWindow, p.id, "Renewal"); }}>Open</RetroButton>
                  </td>
                </tr>
              );
            })}
            {results.length === 0 && (
              <tr>
                <td colSpan={10} className="text-center text-gray-500 py-3">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{results.length} records found</span>
      </div>
    </div>
  );
}
