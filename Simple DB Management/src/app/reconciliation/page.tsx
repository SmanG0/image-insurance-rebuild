"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { StatementMatching } from "@/components/reconciliation/StatementMatching";

const SECTIONS: PageNavSection[] = [
  {
    label: "Reconciliation",
    items: [
      { key: "bank", label: "Bank Statement", content: <StatementMatching reconKind="bank" /> },
      { key: "insurer", label: "Insurer Statement", content: <StatementMatching reconKind="insurer" /> },
    ],
  },
];

export default function ReconciliationPage() {
  return <AppPageShell title="Reconciliation" sections={SECTIONS} defaultKey="bank" />;
}
