"use client";

import { useMemo, useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { RetroInput } from "@/components/controls/Retro";
import { formatMoney } from "@/components/controls/Retro";

/** Chart of accounts — control accounts plus a ledger auto-created per party
 * (client debtor, insurer creditor, agent). v2: ledger_accounts. */
export function LedgerMaster() {
  const ledgers = useDb((s) => s.ledgerAccounts);
  const journals = useDb((s) => s.journals);
  const [query, setQuery] = useState("");

  // Running balance per ledger from all posted journal lines (debit − credit).
  const balances = useMemo(() => {
    const m = new Map<number, number>();
    for (const j of journals) {
      for (const l of j.lines) {
        const cur = m.get(l.ledgerAccountId) ?? 0;
        m.set(l.ledgerAccountId, cur + (l.side === "debit" ? l.amount : -l.amount));
      }
    }
    return m;
  }, [journals]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return ledgers.filter((l) => !q || l.name.toLowerCase().includes(q) || l.ledgerGroup.toLowerCase().includes(q));
  }, [ledgers, query]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Ledger Master — Chart of Accounts</span>
        <span className="flex-1" />
        <span className="field-label">Search:</span>
        <RetroInput placeholder="Filter ledgers or groups..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 90 }}>A/C No</th>
              <th>Ledger Name</th>
              <th style={{ width: 160 }}>Group</th>
              <th style={{ width: 70 }}>Type</th>
              <th style={{ width: 130, textAlign: "right" }}>Balance (KES)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => {
              const bal = balances.get(l.id) ?? 0;
              return (
                <tr key={l.id} style={{ opacity: l.isActive ? 1 : 0.5 }}>
                  <td className="font-mono">{l.accountNo}</td>
                  <td>{l.name}</td>
                  <td>{l.ledgerGroup}</td>
                  <td>{l.isBank ? "Bank" : l.partyKind ?? "Control"}</td>
                  <td style={{ textAlign: "right", color: bal < 0 ? "#b91c1c" : "var(--ink-900)" }}>
                    {formatMoney(Math.abs(bal))} {bal === 0 ? "" : bal > 0 ? "Dr" : "Cr"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{filtered.length} ledger accounts</span>
      </div>
    </div>
  );
}
