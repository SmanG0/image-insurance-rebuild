"use client";

import { useDb } from "@/lib/store/useDb";
import { RetroButton, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";

/** Tally sync — lists every policy transaction with its accounting status.
 * "Post to Tally" generates the double-entry journal and flips the
 * passedToAccounting flag (legacy PassedToAccountingPackage). v2: the
 * passed_to_accounting flag on policy_transactions + journals it produces. */
export function TallySyncView() {
  const txns = useDb((s) => s.policyTransactions);
  const policies = useDb((s) => s.policies);
  const journals = useDb((s) => s.journals);
  const postTransactionToAccounting = useDb((s) => s.postTransactionToAccounting);

  const policyNo = (id: number) => policies.find((p) => p.id === id)?.policyNo ?? `Policy ${id}`;
  const journalFor = (txnId: number) => journals.find((j) => j.policyTransactionId === txnId);

  const posted = txns.filter((t) => t.passedToAccounting).length;
  const pending = txns.length - posted;

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b flex items-center gap-3" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Post to Tally — Accounting Sync</span>
        <span className="flex-1" />
        <span className="text-[11.5px]" style={{ color: "var(--ink-600)" }}>
          {posted} posted · {pending} pending
        </span>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th>Policy No</th>
              <th style={{ width: 90 }}>Type</th>
              <th style={{ width: 90 }}>Date</th>
              <th style={{ width: 120, textAlign: "right" }}>Gross Premium</th>
              <th style={{ width: 120 }}>Journal</th>
              <th style={{ width: 150 }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {txns.map((t) => {
              const journal = journalFor(t.id);
              return (
                <tr key={t.id}>
                  <td className="font-mono">{policyNo(t.policyId)}</td>
                  <td>{t.txnType}</td>
                  <td>{formatDisplayDate(t.transactionDate)}</td>
                  <td style={{ textAlign: "right" }} className="font-mono">
                    {formatMoney(t.grossPremium)}
                  </td>
                  <td className="font-mono">{journal?.journalNo ?? "—"}</td>
                  <td>
                    {t.passedToAccounting ? (
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: "#1f7a3f", color: "#fff" }}>
                        POSTED
                      </span>
                    ) : (
                      <RetroButton onClick={() => postTransactionToAccounting(t.id)}>Post to Tally</RetroButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{txns.length} transactions</span>
        <span className="segment">{pending} pending sync</span>
      </div>
    </div>
  );
}
