"use client";

import { useState } from "react";
import { useDb } from "@/lib/store/useDb";
import { Field, GroupBox, RetroButton, RetroInput, RetroSelect, formatMoney } from "@/components/controls/Retro";
import { formatDisplayDate, todayISO } from "@/lib/calculations/dateMath";

/** Receipts & payments — record money received from a debtor into a bank/cash
 * ledger. v2: receipts. */
export function ReceiptsPayments() {
  const receipts = useDb((s) => s.receipts);
  const ledgers = useDb((s) => s.ledgerAccounts);
  const addReceipt = useDb((s) => s.addReceipt);

  const debtors = ledgers.filter((l) => l.ledgerGroup === "Sundry Debtors" && l.isActive);
  const banks = ledgers.filter((l) => l.isBank);

  const [payerLedgerId, setPayerLedgerId] = useState<number>(debtors[0]?.id ?? 0);
  const [bankLedgerId, setBankLedgerId] = useState<number>(banks[0]?.id ?? 0);
  const [paymentMode, setPaymentMode] = useState("Cheque");
  const [chequeNo, setChequeNo] = useState("");
  const [amount, setAmount] = useState("");
  const [receiptDate, setReceiptDate] = useState(todayISO());

  const ledgerName = (id: number) => ledgers.find((l) => l.id === id)?.name ?? `Ledger ${id}`;

  function save() {
    const amt = parseFloat(amount);
    if (!amt || !payerLedgerId || !bankLedgerId) {
      window.alert("Select payer, bank and enter an amount.");
      return;
    }
    addReceipt({
      receiptNo: `RCT-2026-${String(receipts.length + 1).padStart(4, "0")}`,
      receiptDate,
      payerLedgerId,
      bankLedgerId,
      paymentMode,
      chequeNo: chequeNo || undefined,
      amount: amt,
    });
    setAmount("");
    setChequeNo("");
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b" style={{ borderColor: "var(--panel-shadow)" }}>
        <span className="field-label font-bold">Receipts &amp; Payments</span>
      </div>
      <div className="p-3">
        <GroupBox legend="New Receipt">
          <div className="grid grid-cols-2 gap-x-6">
            <Field label="Received From">
              <RetroSelect value={payerLedgerId} onChange={(e) => setPayerLedgerId(Number(e.target.value))}>
                {debtors.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Into Bank/Cash">
              <RetroSelect value={bankLedgerId} onChange={(e) => setBankLedgerId(Number(e.target.value))}>
                {banks.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Payment Mode">
              <RetroSelect value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                {["Cheque", "Cash", "EFT", "M-Pesa"].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </RetroSelect>
            </Field>
            <Field label="Cheque / Ref No">
              <RetroInput value={chequeNo} onChange={(e) => setChequeNo(e.target.value)} />
            </Field>
            <Field label="Amount (KES)">
              <RetroInput type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field label="Date">
              <RetroInput type="date" value={receiptDate} onChange={(e) => setReceiptDate(e.target.value)} />
            </Field>
          </div>
          <div className="mt-2">
            <RetroButton onClick={save}>Save Receipt</RetroButton>
          </div>
        </GroupBox>
      </div>
      <div className="flex-1 overflow-auto bevel-in m-2">
        <table className="retro-grid">
          <thead>
            <tr>
              <th style={{ width: 130 }}>Receipt No</th>
              <th style={{ width: 90 }}>Date</th>
              <th>Received From</th>
              <th style={{ width: 80 }}>Mode</th>
              <th style={{ width: 120, textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {receipts.map((r) => (
              <tr key={r.id}>
                <td className="font-mono">{r.receiptNo}</td>
                <td>{formatDisplayDate(r.receiptDate)}</td>
                <td>{ledgerName(r.payerLedgerId)}</td>
                <td>{r.paymentMode}</td>
                <td style={{ textAlign: "right" }} className="font-mono">
                  {formatMoney(r.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="retro-statusbar">
        <span className="segment">{receipts.length} receipts</span>
      </div>
    </div>
  );
}
