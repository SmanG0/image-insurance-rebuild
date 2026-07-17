"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { RetroButton, RetroSelect, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate } from "@/lib/calculations/dateMath";

/** Bill allocation — match unallocated receipts against outstanding premium
 * bills. v2: bills + bill_allocations. */
export function BillAllocation() {
  const bills = useDb((s) => s.bills);
  const receipts = useDb((s) => s.receipts);
  const allocations = useDb((s) => s.billAllocations);
  const ledgers = useDb((s) => s.ledgerAccounts);
  const allocateReceipt = useDb((s) => s.allocateReceipt);

  const ledgerName = (id: number) => ledgers.find((l) => l.id === id)?.name ?? `Ledger ${id}`;
  const receiptAllocated = (rid: number) => allocations.filter((a) => a.receiptId === rid).reduce((s, a) => s + a.amount, 0);

  const outstandingBills = bills.filter((b) => b.amount - b.amountAllocated > 0.01);
  const [selectedBillId, setSelectedBillId] = useState<number>(outstandingBills[0]?.id ?? 0);
  const availableReceipts = receipts.filter((r) => r.amount - receiptAllocated(r.id) > 0.01);
  const [selectedReceiptId, setSelectedReceiptId] = useState<number>(availableReceipts[0]?.id ?? 0);

  function allocate() {
    const bill = bills.find((b) => b.id === selectedBillId);
    const receipt = receipts.find((r) => r.id === selectedReceiptId);
    if (!bill || !receipt) return;
    const billOutstanding = bill.amount - bill.amountAllocated;
    const receiptAvailable = receipt.amount - receiptAllocated(receipt.id);
    const amount = Math.min(billOutstanding, receiptAvailable);
    if (amount <= 0) return;
    allocateReceipt(bill.id, receipt.id, amount);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b flex items-center gap-2" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Bill Allocation</span>
        <span className="flex-1" />
        <span className="field-label">Bill:</span>
        <RetroSelect value={selectedBillId} onChange={(e) => setSelectedBillId(Number(e.target.value))}>
          {outstandingBills.map((b) => (
            <option key={b.id} value={b.id}>
              {b.billNo} — {formatMoney(b.amount - b.amountAllocated)} outstanding
            </option>
          ))}
        </RetroSelect>
        <span className="field-label">Receipt:</span>
        <RetroSelect value={selectedReceiptId} onChange={(e) => setSelectedReceiptId(Number(e.target.value))}>
          {availableReceipts.map((r) => (
            <option key={r.id} value={r.id}>
              {r.receiptNo} — {formatMoney(r.amount - receiptAllocated(r.id))} free
            </option>
          ))}
        </RetroSelect>
        <RetroButton onClick={allocate}>Allocate</RetroButton>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 130 }}>Bill No</th>
              <th style={{ width: 90 }}>Date</th>
              <th>Debtor</th>
              <th style={{ width: 110, textAlign: "right" }}>Amount</th>
              <th style={{ width: 110, textAlign: "right" }}>Allocated</th>
              <th style={{ width: 110, textAlign: "right" }}>Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((b) => {
              const outstanding = b.amount - b.amountAllocated;
              return (
                <tr key={b.id}>
                  <td className="font-mono">{b.billNo}</td>
                  <td>{formatDisplayDate(b.billDate)}</td>
                  <td>{ledgerName(b.ledgerAccountId)}</td>
                  <td style={{ textAlign: "right" }} className="font-mono">
                    {formatMoney(b.amount)}
                  </td>
                  <td style={{ textAlign: "right" }} className="font-mono">
                    {formatMoney(b.amountAllocated)}
                  </td>
                  <td style={{ textAlign: "right", color: outstanding > 0.01 ? "#b91c1c" : "#1f7a3f" }} className="font-mono">
                    {formatMoney(outstanding)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{outstandingBills.length} bills outstanding</span>
        <span className="segment">{allocations.length} allocations</span>
      </div>
    </div>
  );
}
