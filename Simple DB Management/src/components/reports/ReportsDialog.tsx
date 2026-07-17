"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { RetroButton, RetroSelect, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate, daysBetween, todayISO } from "@/lib/calculations/dateMath";
import { RenewalPackagePreview } from "@/components/underwriting/RenewalPackagePreview";

const REPORT_NAMES = [
  "Renewal List",
  "Client Portfolio (Summary)",
  "Day Book",
  "Underwriting Register",
  "Claim Ageing Report",
  "Brokers Commission Report",
];

export function ReportsDialog() {
  const policies = useDb((s) => s.policies);
  const clients = useDb((s) => s.clients);
  const insurers = useDb((s) => s.insurers);
  const riskClasses = useDb((s) => s.riskClasses);
  const debitNotes = useDb((s) => s.debitNotes);
  const claims = useDb((s) => s.claims);
  const generalCommunications = useDb((s) => s.generalCommunications);
  const openWindow = useWindows((s) => s.openWindow);

  const [reportName, setReportName] = useState(REPORT_NAMES[0]);
  const [insurerFilter, setInsurerFilter] = useState<string>("All");
  const [loading, setLoading] = useState(0);
  const [generated, setGenerated] = useState<string | null>(null);

  function generate() {
    setGenerated(null);
    setLoading(0);
    const id = setInterval(() => {
      setLoading((p) => {
        if (p >= 100) {
          clearInterval(id);
          setGenerated(reportName);
          return 100;
        }
        return p + 20;
      });
    }, 90);
  }

  const filteredPolicies = policies.filter((p) => insurerFilter === "All" || p.insurerId === Number(insurerFilter));

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 flex items-center gap-3 border-b flex-wrap" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label">Report Name:</span>
        <RetroSelect value={reportName} onChange={(e) => setReportName(e.target.value)}>
          {REPORT_NAMES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </RetroSelect>
        <span className="field-label">Insurer:</span>
        <RetroSelect value={insurerFilter} onChange={(e) => setInsurerFilter(e.target.value)}>
          <option value="All">All</option>
          {insurers.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </RetroSelect>
        <RetroButton onClick={generate}>Preview</RetroButton>
      </div>

      <div className="flex-1 overflow-auto p-3">
        {loading > 0 && loading < 100 && (
          <div className="text-sm text-gray-600">Generating report… {loading}%</div>
        )}

        {generated === "Renewal List" && (
          <>
            <div className="text-xs mb-2" style={{ color: "var(--ink-600)" }}>
              ✓ = renewal invitation sent &nbsp;·&nbsp; D = debit note on file &nbsp;·&nbsp; blank = still pending
            </div>
            <table className="retro-grid">
              <thead>
                <tr>
                  <th></th>
                  <th>File Ref No</th>
                  <th>Client</th>
                  <th>Business Line</th>
                  <th>Risk Class</th>
                  <th>Insurer</th>
                  <th>Expiry Date</th>
                  <th>Days Left</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredPolicies.map((p) => {
                  const hasDebitNote = debitNotes.some((d) => d.policyId === p.id);
                  const wasInvited = generalCommunications.some((g) => g.policyId === p.id && g.letterType === "RenewalInvitation");
                  return (
                    <tr key={p.id}>
                      <td className="mono-num">{wasInvited ? "✓" : hasDebitNote ? "D" : ""}</td>
                      <td className="mono-num">{p.fileRefNo}</td>
                      <td>{clients.find((c) => c.id === p.clientId)?.clientName}</td>
                      <td>{p.businessLine}</td>
                      <td>{riskClasses.find((r) => r.riskCode === p.riskCode)?.description}</td>
                      <td>{insurers.find((i) => i.id === p.insurerId)?.name}</td>
                      <td className="mono-num">{formatDisplayDate(p.expiryDate)}</td>
                      <td className="mono-num">{daysBetween(todayISO(), p.expiryDate)}</td>
                      <td>
                        <RetroButton
                          onClick={() =>
                            openWindow({
                              id: `renewal-package-${p.id}`,
                              title: `Renewal Package — ${clients.find((c) => c.id === p.clientId)?.clientName ?? ""}`,
                              width: 560,
                              height: 640,
                              content: <RenewalPackagePreview policyId={p.id} windowId={`renewal-package-${p.id}`} />,
                            })
                          }
                        >
                          Prepare Package
                        </RetroButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}

        {generated === "Client Portfolio (Summary)" && (
          <table className="retro-grid">
            <thead>
              <tr>
                <th>Client</th>
                <th>Policies</th>
                <th>Claims</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td>{c.clientName}</td>
                  <td>{policies.filter((p) => p.clientId === c.id).length}</td>
                  <td>{claims.filter((cl) => cl.clientId === c.id).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {generated === "Day Book" && (
          <table className="retro-grid">
            <thead>
              <tr>
                <th>DN No</th>
                <th>Policy</th>
                <th>Business Type</th>
                <th>Transaction Date</th>
                <th>Total Due</th>
              </tr>
            </thead>
            <tbody>
              {debitNotes.map((dn) => (
                <tr key={dn.id}>
                  <td>{dn.dnNo}</td>
                  <td>{policies.find((p) => p.id === dn.policyId)?.fileRefNo}</td>
                  <td>{dn.businessType}</td>
                  <td>{formatDisplayDate(dn.transactionDate)}</td>
                  <td>{formatMoney(dn.totalDue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {generated === "Underwriting Register" && (
          <table className="retro-grid">
            <thead>
              <tr>
                <th>Policy No</th>
                <th>Client</th>
                <th>Risk Class</th>
                <th>Commencement</th>
                <th>Expiry</th>
              </tr>
            </thead>
            <tbody>
              {filteredPolicies.map((p) => (
                <tr key={p.id}>
                  <td>{p.policyNo}</td>
                  <td>{clients.find((c) => c.id === p.clientId)?.clientName}</td>
                  <td>{riskClasses.find((r) => r.riskCode === p.riskCode)?.description}</td>
                  <td>{formatDisplayDate(p.commencementDate)}</td>
                  <td>{formatDisplayDate(p.expiryDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {generated === "Claim Ageing Report" && (
          <table className="retro-grid">
            <thead>
              <tr>
                <th>Claim No</th>
                <th>Client</th>
                <th>Transaction Date</th>
                <th>Days Open</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {claims
                .filter((c) => c.claimStatus !== "Settled")
                .map((c) => (
                  <tr key={c.id}>
                    <td>{c.brokerClaimNo}</td>
                    <td>{clients.find((cl) => cl.id === c.clientId)?.clientName}</td>
                    <td>{formatDisplayDate(c.transactionDate)}</td>
                    <td>{daysBetween(c.transactionDate, todayISO())}</td>
                    <td>{c.claimStatus}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {generated === "Brokers Commission Report" && (
          <table className="retro-grid">
            <thead>
              <tr>
                <th>DN No</th>
                <th>Policy</th>
                <th>Gross Premium</th>
                <th>Broker Comm Rate</th>
                <th>Broker Comm Amt</th>
              </tr>
            </thead>
            <tbody>
              {debitNotes.map((dn) => (
                <tr key={dn.id}>
                  <td>{dn.dnNo}</td>
                  <td>{policies.find((p) => p.id === dn.policyId)?.fileRefNo}</td>
                  <td>{formatMoney(dn.grossPremium)}</td>
                  <td>{dn.brokerCommRate}%</td>
                  <td>{formatMoney(dn.brokerCommAmt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {!generated && loading === 0 && (
          <div className="text-gray-500 text-sm">Select a report and click Preview to generate.</div>
        )}
      </div>
    </div>
  );
}
