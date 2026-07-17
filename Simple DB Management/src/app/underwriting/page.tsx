"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { PolicyCreation } from "@/components/underwriting/PolicyCreation";
import { PolicySearch } from "@/components/search/PolicySearch";
import { ClientPortfolioSearch } from "@/components/search/ClientPortfolioSearch";
import { RenewalsWorkbench } from "@/components/underwriting/RenewalsWorkbench";
import { CoinsuranceWorkbench } from "@/components/underwriting/CoinsuranceWorkbench";

const SECTIONS: PageNavSection[] = [
  {
    label: "Policy File Creation",
    items: [
      { key: "motor", label: "Motor", content: <PolicyCreation businessLine="Motor" windowId="page-underwriting-motor" /> },
      { key: "marine", label: "Marine", content: <PolicyCreation businessLine="Marine" windowId="page-underwriting-marine" /> },
      { key: "medical", label: "Medical", content: <PolicyCreation businessLine="Medical" windowId="page-underwriting-medical" /> },
      {
        key: "miscellaneous",
        label: "Miscellaneous",
        content: <PolicyCreation businessLine="Miscellaneous" windowId="page-underwriting-misc" />,
      },
    ],
  },
  {
    label: "Transactions",
    items: [
      { key: "renewals", label: "Renewals", content: <RenewalsWorkbench /> },
      { key: "coinsurance", label: "Coinsurance", content: <CoinsuranceWorkbench /> },
    ],
  },
  {
    label: "Search",
    items: [
      { key: "policy-search", label: "Motor Policy Search", content: <PolicySearch /> },
      { key: "client-search", label: "Client Portfolio Search", content: <ClientPortfolioSearch /> },
    ],
  },
];

export default function UnderwritingPage() {
  return <AppPageShell title="Underwriting" sections={SECTIONS} defaultKey="motor" />;
}
