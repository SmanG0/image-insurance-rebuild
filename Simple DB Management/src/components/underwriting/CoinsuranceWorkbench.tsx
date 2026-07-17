"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { RetroButton, RetroInput, RetroSelect, formatMoney } from "@/components/controls/Retro";

/** Coinsurance (policy side) — split a policy transaction's premium across
 * multiple underwriters. Shares must sum to 100%. v2: policy_coinsurers. */
export function CoinsuranceWorkbench() {
  const txns = useDb((s) => s.policyTransactions);
  const policies = useDb((s) => s.policies);
  const insurers = useDb((s) => s.insurers);
  const coinsurers = useDb((s) => s.policyCoinsurers);
  const addCoinsurer = useDb((s) => s.addPolicyCoinsurer);
  const deleteCoinsurer = useDb((s) => s.deletePolicyCoinsurer);

  const [selectedTxnId, setSelectedTxnId] = useState<number>(txns[0]?.id ?? 0);
  const [addInsurerId, setAddInsurerId] = useState<number>(insurers[0]?.id ?? 0);
  const [addSharePct, setAddSharePct] = useState("");

  const txn = txns.find((t) => t.id === selectedTxnId);
  const policy = txn && policies.find((p) => p.id === txn.policyId);
  const rows = coinsurers.filter((c) => c.policyTransactionId === selectedTxnId);
  const totalPct = rows.reduce((s, r) => s + r.sharePct, 0);
  const insurerName = (id: number) => insurers.find((i) => i.id === id)?.name ?? `Insurer ${id}`;

  function add() {
    const pct = parseFloat(addSharePct);
    if (!txn || !pct || pct <= 0) return;
    if (totalPct + pct > 100.01) {
      window.alert(`Shares would exceed 100% (currently ${totalPct}%).`);
      return;
    }
    addCoinsurer({
      policyTransactionId: selectedTxnId,
      insurerId: addInsurerId,
      sharePct: pct,
      isLeader: rows.length === 0,
      premiumShare: Math.round((txn.grossPremium * pct) / 100 * 100) / 100,
    });
    setAddSharePct("");
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b flex items-center gap-2" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Coinsurance — Policy Transaction</span>
        <span className="flex-1" />
        <span className="field-label">Transaction:</span>
        <RetroSelect value={selectedTxnId} onChange={(e) => setSelectedTxnId(Number(e.target.value))}>
          {txns.map((t) => {
            const p = policies.find((x) => x.id === t.policyId);
            return (
              <option key={t.id} value={t.id}>
                {p?.policyNo ?? `Txn ${t.id}`} — {t.txnType}
              </option>
            );
          })}
        </RetroSelect>
      </div>

      <div className="p-3">
        <div className="text-[12px] mb-2" style={{ color: "var(--ink-600)" }}>
          Gross premium: <strong>{formatMoney(txn?.grossPremium ?? 0)}</strong> KES. Allocate shares across underwriters (must total 100%).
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
              <th style={{ width: 80 }}>Leader</th>
              <th style={{ width: 90, textAlign: "right" }}>Share %</th>
              <th style={{ width: 130, textAlign: "right" }}>Premium Share</th>
              <th style={{ width: 80 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{insurerName(r.insurerId)}</td>
                <td>{r.isLeader ? "★ Leader" : ""}</td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {r.sharePct}%
                </td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {formatMoney(r.premiumShare)}
                </td>
                <td>
                  <RetroButton onClick={() => deleteCoinsurer(r.id)}>Remove</RetroButton>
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
