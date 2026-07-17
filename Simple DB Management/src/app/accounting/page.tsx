"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { LedgerMaster } from "@/components/accounting/LedgerMaster";
import { JournalRegister } from "@/components/accounting/JournalRegister";
import { ReceiptsPayments } from "@/components/accounting/ReceiptsPayments";
import { BillAllocation } from "@/components/accounting/BillAllocation";
import { TallySyncView } from "@/components/accounting/TallySyncView";
import { DayClose } from "@/components/accounting/DayClose";

const SECTIONS: PageNavSection[] = [
  {
    label: "General Ledger",
    items: [
      { key: "ledger", label: "Ledger Master", content: <LedgerMaster /> },
      { key: "journals", label: "Journal Register", content: <JournalRegister /> },
    ],
  },
  {
    label: "Receivables",
    items: [
      { key: "receipts", label: "Receipts & Payments", content: <ReceiptsPayments /> },
      { key: "allocation", label: "Bill Allocation", content: <BillAllocation /> },
    ],
  },
  {
    label: "Period",
    items: [
      { key: "tally", label: "Post to Tally", content: <TallySyncView /> },
      { key: "day-close", label: "Day Closing", content: <DayClose /> },
    ],
  },
];

export default function AccountingPage() {
  return <AppPageShell title="Accounting" sections={SECTIONS} defaultKey="tally" />;
}
