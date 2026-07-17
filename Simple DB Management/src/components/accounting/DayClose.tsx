"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { Field, GroupBox, RetroButton, RetroInput, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";

/** Day close — lock a day's postings. v2: day_closings. */
export function DayClose() {
  const dayClosings = useDb((s) => s.dayClosings);
  const journals = useDb((s) => s.journals);
  const receipts = useDb((s) => s.receipts);
  const closeDay = useDb((s) => s.closeDay);

  const [closingDate, setClosingDate] = useState(todayISO());
  const [closedBy, setClosedBy] = useState("Administrator");

  const journalsOnDate = journals.filter((j) => j.journalDate === closingDate);
  const receiptsOnDate = receipts.filter((r) => r.receiptDate === closingDate);
  const receiptTotal = receiptsOnDate.reduce((s, r) => s + r.amount, 0);
  const alreadyClosed = dayClosings.some((d) => d.closingDate === closingDate);

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Day Closing</span>
      </div>
      <div className="p-3">
        <GroupBox legend="Close Accounting Day">
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="Closing Date">
              <RetroInput type="date" value={closingDate} onChange={(e) => setClosingDate(e.target.value)} />
            </Field>
            <Field label="Closed By">
              <RetroInput value={closedBy} onChange={(e) => setClosedBy(e.target.value)} />
            </Field>
          </div>
          <div className="mt-2 text-[12px]" style={{ color: "var(--ink-600)" }}>
            On {formatDisplayDate(closingDate)}: <strong>{journalsOnDate.length}</strong> journals,{" "}
            <strong>{receiptsOnDate.length}</strong> receipts totalling <strong>{formatMoney(receiptTotal)}</strong> KES.
          </div>
          <div className="mt-2">
            {alreadyClosed ? (
              <span className="rounded px-2 py-1 text-[11px] font-semibold" style={{ background: "#6b7280", color: "#fff" }}>
                Day already closed
              </span>
            ) : (
              <RetroButton onClick={() => closeDay(closingDate, closedBy)}>Close Day</RetroButton>
            )}
          </div>
        </GroupBox>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 120 }}>Closing Date</th>
              <th>Closed By</th>
            </tr>
          </thead>
          <tbody>
            {dayClosings.map((d) => (
              <tr key={d.id}>
                <td>{formatDisplayDate(d.closingDate)}</td>
                <td>{d.closedBy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{dayClosings.length} days closed</span>
      </div>
    </div>
  );
}
