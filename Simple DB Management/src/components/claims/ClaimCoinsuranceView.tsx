"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { RetroButton, RetroInput, RetroSelect, formatMoney } from "@/components/controls/Retro";

/** Coinsurance (claim side) — apportion a claim across the co-insuring
 * underwriters. Mirrors the policy split. v2: claim_coinsurers. */
export function ClaimCoinsuranceView() {
  const claims = useDb((s) => s.claims);
  const insurers = useDb((s) => s.insurers);
  const claimCoinsurers = useDb((s) => s.claimCoinsurers);
  const addClaimCoinsurer = useDb((s) => s.addClaimCoinsurer);
  const deleteClaimCoinsurer = useDb((s) => s.deleteClaimCoinsurer);

  const [selectedClaimId, setSelectedClaimId] = useState<number>(claims[0]?.id ?? 0);
  const [addInsurerId, setAddInsurerId] = useState<number>(insurers[0]?.id ?? 0);
  const [addSharePct, setAddSharePct] = useState("");

  const claim = claims.find((c) => c.id === selectedClaimId);
  const basis = claim ? (claim.settledAmount ?? claim.claimedAmount) : 0;
  const rows = claimCoinsurers.filter((c) => c.claimId === selectedClaimId);
  const totalPct = rows.reduce((s, r) => s + r.sharePct, 0);
  const insurerName = (id: number) => insurers.find((i) => i.id === id)?.name ?? `Insurer ${id}`;

  function add() {
    const pct = parseFloat(addSharePct);
    if (!claim || !pct || pct <= 0) return;
    if (totalPct + pct > 100.01) {
      window.alert(`Shares would exceed 100% (currently ${totalPct}%).`);
      return;
    }
    addClaimCoinsurer({
      claimId: selectedClaimId,
      insurerId: addInsurerId,
      sharePct: pct,
      shareAmount: Math.round((basis * pct) / 100 * 100) / 100,
    });
    setAddSharePct("");
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b flex items-center gap-2" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Coinsurance — Claim Apportionment</span>
        <span className="flex-1" />
        <span className="field-label">Claim:</span>
        <RetroSelect value={selectedClaimId} onChange={(e) => setSelectedClaimId(Number(e.target.value))}>
          {claims.map((c) => (
            <option key={c.id} value={c.id}>
              {c.brokerClaimNo}
            </option>
          ))}
        </RetroSelect>
      </div>

      <div className="p-3">
        <div className="text-[12px] mb-2" style={{ color: "var(--ink-600)" }}>
          Apportionment basis ({claim?.settledAmount != null ? "settled" : "claimed"} amount): <strong>{formatMoney(basis)}</strong> KES.
        </div>
        <div className="flex items-end gap-2 mb-2">
          <div>
            <div className="field-label mb-0.5">Insurer</div>
            <RetroSelect value={addInsurerId} onChange={(e) => setAddInsurerId(Number(e.target.value))}>
              {insurers.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </RetroSelect>
          </div>
          <div>
            <div className="field-label mb-0.5">Share %</div>
            <RetroInput type="number" value={addSharePct} onChange={(e) => setAddSharePct(e.target.value)} style={{ width: 90 }} />
          </div>
          <RetroButton onClick={add}>Add Share</RetroButton>
        </div>
      </div>

      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Underwriter</th>
              <th style={{ width: 90, textAlign: "right" }}>Share %</th>
              <th style={{ width: 130, textAlign: "right" }}>Share Amount</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{insurerName(r.insurerId)}</td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {r.sharePct}%
                </td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {formatMoney(r.shareAmount)}
                </td>
                <td>
                  <RetroButton onClick={() => deleteClaimCoinsurer(r.id)}>Remove</RetroButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment" style={{ color: Math.abs(totalPct - 100) < 0.01 ? "#1f7a3f" : totalPct > 0 ? "#b91c1c" : undefined }}>
          Total: {totalPct}% {rows.length > 0 ? (Math.abs(totalPct - 100) < 0.01 ? "✓ balanced" : "— must reach 100%") : ""}
        </span>
      </div>
    </div>
  );
}
