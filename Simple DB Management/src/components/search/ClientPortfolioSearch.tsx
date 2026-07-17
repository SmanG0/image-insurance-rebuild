"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { LineTag, RetroButton, RetroInput, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { openDebitNote } from "@/components/underwriting/openDebitNote";
import { RenewalPackagePreview } from "@/components/underwriting/RenewalPackagePreview";
import { AiDraftButton } from "@/components/ai/AiDraftButton";

export function ClientPortfolioSearch() {
  const clients = useDb((s) => s.clients);
  const policies = useDb((s) => s.policies);
  const claims = useDb((s) => s.claims);
  const insurers = useDb((s) => s.insurers);
  const riskClasses = useDb((s) => s.riskClasses);
  const openWindow = useWindows((s) => s.openWindow);

  const [query, setQuery] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<number | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return clients.filter((c) => c.clientName.toLowerCase().includes(q));
  }, [clients, query]);

  const selectedClient = clients.find((c) => c.id === selectedClientId);
  const clientPolicies = policies.filter((p) => p.clientId === selectedClientId);
  const clientClaims = claims.filter((c) => c.clientId === selectedClientId);

  return (
    <div className="flex flex-col h-full" data-tour="client-portfolio-search">
      <div className="p-2 flex items-center gap-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Search Client:</span>
        <RetroInput
          className="flex-1"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedClientId(null);
            setAiSummary(null);
          }}
          placeholder="Type a client name..."
        />
      </div>
      {!selectedClient && (
        <div className="flex-1 overflow-auto bevel-in m-2">
          <table className="retro-grid">
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Town</th>
                <th>Policies</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => {
                    setSelectedClientId(c.id);
                    setAiSummary(null);
                  }}
                >
                  <td>{c.clientName}</td>
                  <td>{c.town}</td>
                  <td>{policies.filter((p) => p.clientId === c.id).length}</td>
                </tr>
              ))}
              {query.trim() && filteredClients.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-gray-500 py-3">
                    No records found.
                  </td>
                </tr>
              )}
              {!query.trim() && (
                <tr>
                  <td colSpan={3} className="text-center text-gray-500 py-3">
                    Start typing a client name above to search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedClient && (
        <div className="flex-1 overflow-auto p-2">
          <div className="bevel-out p-2 mb-2">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-bold">{selectedClient.clientName}</div>
                <div className="text-xs text-gray-600">
                  {selectedClient.category} · PIN {selectedClient.pin} · {selectedClient.town}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AiDraftButton
                  label="AI Summary"
                  context={{
                    kind: "client-portfolio-summary",
                    clientName: selectedClient.clientName,
                    policyCount: clientPolicies.length,
                    claimCount: clientClaims.length,
                    policies: clientPolicies.map((p) => ({
                      riskClass: riskClasses.find((r) => r.riskCode === p.riskCode)?.description ?? "",
                      insurer: insurers.find((i) => i.id === p.insurerId)?.name ?? "",
                      expiryDate: p.expiryDate,
                    })),
                    claims: clientClaims.map((c) => ({
                      businessLine: c.businessLine,
                      date: c.transactionDate,
                      claimedAmount: c.claimedAmount,
                      status: c.claimStatus,
                    })),
                  }}
                  onDraft={(text) => setAiSummary(text)}
                />
                <RetroButton
                  onClick={() => {
                    setSelectedClientId(null);
                    setAiSummary(null);
                  }}
                >
                  Back to Search
                </RetroButton>
              </div>
            </div>
            {aiSummary && (
              <div
                className="mt-2 text-sm p-2"
                style={{ background: "var(--brass-100)", borderRadius: "var(--radius-sm)", color: "var(--ink-900)" }}
              >
                <span className="font-semibold">AI Summary:</span> {aiSummary}
              </div>
            )}
          </div>

          <div className="font-bold mb-1">Policies ({clientPolicies.length})</div>
          <table className="retro-grid mb-3">
            <thead>
              <tr>
                <th>Line</th>
                <th>File Ref No</th>
                <th>Risk Class</th>
                <th>Insurer</th>
                <th>Commencement</th>
                <th>Expiry</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientPolicies.map((p) => (
                <tr key={p.id}>
                  <td>
                    <LineTag line={p.businessLine} />
                  </td>
                  <td className="mono-num">{p.fileRefNo}</td>
                  <td>{riskClasses.find((r) => r.riskCode === p.riskCode)?.description}</td>
                  <td>{insurers.find((i) => i.id === p.insurerId)?.name}</td>
                  <td className="mono-num">{formatDisplayDate(p.commencementDate)}</td>
                  <td className="mono-num">{formatDisplayDate(p.expiryDate)}</td>
                  <td className="flex gap-1">
                    <RetroButton onClick={() => openDebitNote(openWindow, p.id, "Renewal")}>View / Renew</RetroButton>
                    <RetroButton
                      onClick={() =>
                        openWindow({
                          id: `renewal-package-${p.id}`,
                          title: `Renewal Package — ${selectedClient.clientName}`,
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
              ))}
              {clientPolicies.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-500 py-3">
                    No policies on file.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="font-bold mb-1">Claims History ({clientClaims.length})</div>
          <table className="retro-grid">
            <thead>
              <tr>
                <th>Claim No</th>
                <th>Business Line</th>
                <th>Date</th>
                <th>Claimed</th>
                <th>Settled</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {clientClaims
                .slice()
                .sort((a, b) => a.transactionDate.localeCompare(b.transactionDate))
                .map((c) => (
                  <tr key={c.id}>
                    <td className="mono-num">{c.brokerClaimNo}</td>
                    <td>
                      <LineTag line={c.businessLine} />
                    </td>
                    <td className="mono-num">{formatDisplayDate(c.transactionDate)}</td>
                    <td className="mono-num">{formatMoney(c.claimedAmount)}</td>
                    <td className="mono-num">{c.settledAmount ? formatMoney(c.settledAmount) : "-"}</td>
                    <td>{c.claimStatus}</td>
                  </tr>
                ))}
              {clientClaims.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-500 py-3">
                    No claims on file.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
