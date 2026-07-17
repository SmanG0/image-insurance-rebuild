"use client";

import { useDb } from "@/lib/store/useDb";
import { RetroButton, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";
import { suggestBankMatch, suggestInsurerMatch } from "@/lib/calculations/allocation";
import type { ReconKind } from "@/lib/types";

/** Statement matching for both bank and insurer reconciliation. Each unmatched
 * line offers an "Auto-match" that finds the nearest receipt (bank) or policy
 * transaction (insurer) by amount. v2: reconciliations + reconciliation_allocations. */
export function StatementMatching({ reconKind }: { reconKind: ReconKind }) {
  const lines = useDb((s) => s.statementLines).filter((l) => l.reconKind === reconKind);
  const receipts = useDb((s) => s.receipts);
  const txns = useDb((s) => s.policyTransactions);
  const policies = useDb((s) => s.policies);
  const reconcile = useDb((s) => s.reconcileStatementLine);
  const unreconcile = useDb((s) => s.unreconcileStatementLine);

  const isMatched = (lineId: number) => {
    const l = lines.find((x) => x.id === lineId)!;
    return l.matchedReceiptId != null || l.matchedTxnId != null;
  };

  function autoMatch(lineId: number) {
    const line = lines.find((l) => l.id === lineId)!;
    if (reconKind === "bank") {
      const rid = suggestBankMatch(line, receipts);
      if (rid) reconcile(lineId, { receiptId: rid });
      else window.alert("No receipt matches this line amount.");
    } else {
      const tid = suggestInsurerMatch(line, txns);
      if (tid) reconcile(lineId, { txnId: tid });
      else window.alert("No policy transaction matches this line amount.");
    }
  }

  const matchLabel = (lineId: number) => {
    const l = lines.find((x) => x.id === lineId)!;
    if (l.matchedReceiptId != null) {
      const r = receipts.find((x) => x.id === l.matchedReceiptId);
      return r ? r.receiptNo : `Receipt ${l.matchedReceiptId}`;
    }
    if (l.matchedTxnId != null) {
      const t = txns.find((x) => x.id === l.matchedTxnId);
      const p = t && policies.find((x) => x.id === t.policyId);
      return p ? p.policyNo : `Txn ${l.matchedTxnId}`;
    }
    return "—";
  };

  const matchedCount = lines.filter((l) => isMatched(l.id)).length;
  const matchedTotal = lines.filter((l) => isMatched(l.id)).reduce((s, l) => s + l.amount, 0);
  const unmatchedTotal = lines.filter((l) => !isMatched(l.id)).reduce((s, l) => s + l.amount, 0);

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">
          {reconKind === "bank" ? "Bank Statement Matching" : "Insurer Statement Matching"}
        </span>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 90 }}>Date</th>
              <th style={{ width: 120 }}>Reference</th>
              <th>Narration</th>
              <th style={{ width: 120, textAlign: "right" }}>Amount</th>
              <th style={{ width: 150 }}>Matched To</th>
              <th style={{ width: 130 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => {
              const matched = isMatched(l.id);
              return (
                <tr key={l.id} style={{ background: matched ? "rgba(31,122,63,0.06)" : undefined }}>
                  <td>{formatDisplayDate(l.lineDate)}</td>
                  <td className="font-mono">{l.reference}</td>
                  <td>{l.narration}</td>
                  <td style={{ textAlign: "right" }} className="font-mono">
                    {formatMoney(l.amount)}
                  </td>
                  <td className="font-mono">{matchLabel(l.id)}</td>
                  <td>
                    {matched ? (
                      <div className="flex items-center gap-1.5">
                        <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: "#1f7a3f", color: "#fff" }}>
                          MATCHED
                        </span>
                        <RetroButton onClick={() => unreconcile(l.id)}>Undo</RetroButton>
                      </div>
                    ) : (
                      <RetroButton onClick={() => autoMatch(l.id)}>Auto-match</RetroButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">
          {matchedCount}/{lines.length} matched
        </span>
        <span className="segment">Matched: {formatMoney(matchedTotal)}</span>
        <span className="segment">Unmatched: {formatMoney(unmatchedTotal)}</span>
      </div>
    </div>
  );
}
