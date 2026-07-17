"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { useWindows } from "@/lib/store/useWindows";
import { Field, RetroInput, RetroSelect, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { ClaimDetailPopup } from "./ClaimDetailPopup";
import { classifyClaimType, type ClaimType } from "@/lib/claims/classify";

export function PolicyClaimSearch() {
  const claims = useDb((s) => s.claims);
  const clients = useDb((s) => s.clients);
  const policies = useDb((s) => s.policies);
  const claimCategories = useDb((s) => s.claimCategories);
  const riskClasses = useDb((s) => s.riskClasses);
  const openWindow = useWindows((s) => s.openWindow);

  const [claimType, setClaimType] = useState<ClaimType | "All">("All");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    return claims.filter((c) => {
      const client = clients.find((cl) => cl.id === c.clientId);
      const matchesType = claimType === "All" || classifyClaimType(c, riskClasses) === claimType;
      const matchesQuery = !query.trim() || client?.clientName.toLowerCase().includes(query.toLowerCase());
      return matchesType && matchesQuery;
    });
  }, [claims, clients, riskClasses, claimType, query]);

  function openClaimDetail(claimId: number, claimNo: string) {
    openWindow({
      id: `claim-detail-${claimId}`,
      title: `Claim Detail — ${claimNo}`,
      width: 620,
      height: 620,
      content: <ClaimDetailPopup claimId={claimId} />,
    });
  }

  return (
    <div className="flex flex-col h-full min-w-0">
      <div className="p-2 flex items-center gap-3 border-b flex-wrap" style={{ borderColor: "var(--panel-shadow)" }}>
        <Field label="Claim Classification">
          <RetroSelect value={claimType} onChange={(e) => setClaimType(e.target.value as ClaimType | "All")}>
            <option>All</option>
            <option>Motor</option>
            <option>Marine</option>
            <option>Medical</option>
            <option>Miscellaneous</option>
            <option>WIBA</option>
          </RetroSelect>
        </Field>
        <Field label="Client Name">
          <RetroInput value={query} onChange={(e) => setQuery(e.target.value)} />
        </Field>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2 min-w-0">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Claim No</th>
              <th>Client</th>
              <th>Category</th>
              <th>Date</th>
              <th>Claimed</th>
              <th>Settled</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((c) => {
              const client = clients.find((cl) => cl.id === c.clientId);
              const policy = policies.find((p) => p.id === c.policyId);
              const category = claimCategories.find((cc) => cc.id === c.claimCategoryId);
              return (
                <tr key={c.id} onClick={() => openClaimDetail(c.id, c.brokerClaimNo)} title="Click to view claim detail">
                  <td className="mono-num">{c.brokerClaimNo}</td>
                  <td>
                    {client?.clientName} {policy ? `(${policy.fileRefNo})` : ""}
                  </td>
                  <td>{category?.name}</td>
                  <td className="mono-num">{formatDisplayDate(c.transactionDate)}</td>
                  <td className="mono-num">{formatMoney(c.claimedAmount)}</td>
                  <td className="mono-num">{c.settledAmount ? formatMoney(c.settledAmount) : "-"}</td>
                  <td>{c.claimStatus}</td>
                </tr>
              );
            })}
            {results.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center text-gray-500 py-3">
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
