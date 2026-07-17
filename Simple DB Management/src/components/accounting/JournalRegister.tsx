"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { formatMoney } from "@/components/controls/Retro";
import { journalIsBalanced } from "@/lib/calculations/posting";
import { formatDisplayDate } from "@/lib/calculations/dateMath";

/** Journal / voucher register — every double-entry document with its lines.
 * v2: journals + journal_lines. */
export function JournalRegister() {
  const journals = useDb((s) => s.journals);
  const ledgers = useDb((s) => s.ledgerAccounts);
  const [expandedId, setExpandedId] = useState<number | null>(journals[0]?.id ?? null);

  const ledgerName = (id: number) => ledgers.find((l) => l.id === id)?.name ?? `Ledger ${id}`;

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Journal / Voucher Register</span>
      </div>
      <div className="flex-1 overflow-auto p-2 space-y-2">
        {journals.map((j) => {
          const balanced = journalIsBalanced(j);
          const debit = j.lines.filter((l) => l.side === "debit").reduce((a, b) => a + b.amount, 0);
          const open = expandedId === j.id;
          return (
            <div key={j.id} className="bevel-in">
              <div
                className="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-[12.5px]"
                style={{ background: "var(--paper-50)" }}
                onClick={() => setExpandedId(open ? null : j.id)}
              >
                <span className="font-mono font-semibold">{j.journalNo}</span>
                <span style={{ color: "var(--ink-600)" }}>{formatDisplayDate(j.journalDate)}</span>
                <span className="flex-1 truncate">{j.narration}</span>
                <span className="font-mono">{formatMoney(debit)}</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                  style={{ background: balanced ? "#1f7a3f" : "#b91c1c", color: "#fff" }}
                >
                  {balanced ? "BALANCED" : "UNBALANCED"}
                </span>
              </div>
              {open && (
                <table className="retro-grid">
                  <thead>
                    <tr>
                      <th>Ledger Account</th>
                      <th style={{ width: 120, textAlign: "right" }}>Debit</th>
                      <th style={{ width: 120, textAlign: "right" }}>Credit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {j.lines.map((l, i) => (
                      <tr key={i}>
                        <td>{ledgerName(l.ledgerAccountId)}</td>
                        <td style={{ textAlign: "right" }} className="font-mono">
                          {l.side === "debit" ? formatMoney(l.amount) : ""}
                        </td>
                        <td style={{ textAlign: "right" }} className="font-mono">
                          {l.side === "credit" ? formatMoney(l.amount) : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
      <div className="retro-statusbar">
        <span className="segment">{journals.length} journals</span>
      </div>
    </div>
  );
}
