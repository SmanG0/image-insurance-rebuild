"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { ClaimRegistration } from "@/components/claims/ClaimRegistration";
import { PolicyClaimSearch } from "@/components/claims/PolicyClaimSearch";
import { ClaimCoinsuranceView } from "@/components/claims/ClaimCoinsuranceView";
import { RecoverySalvageView } from "@/components/claims/RecoverySalvageView";

const SECTIONS: PageNavSection[] = [
  {
    label: "Claims Registration",
    items: [
      { key: "motor", label: "Motor", content: <ClaimRegistration claimType="Motor" windowId="page-claims-motor" /> },
      { key: "marine", label: "Marine", content: <ClaimRegistration claimType="Marine" windowId="page-claims-marine" /> },
      { key: "medical", label: "Medical", content: <ClaimRegistration claimType="Medical" windowId="page-claims-medical" /> },
      {
        key: "miscellaneous",
        label: "Miscellaneous",
        content: <ClaimRegistration claimType="Miscellaneous" windowId="page-claims-misc" />,
      },
      { key: "wiba", label: "Workmen's Compensation (WIBA)", content: <ClaimRegistration claimType="WIBA" windowId="page-claims-wiba" /> },
    ],
  },
  {
    label: "Apportionment",
    items: [{ key: "coinsurance", label: "Coinsurance", content: <ClaimCoinsuranceView /> }],
  },
  {
    label: "Recovery",
    items: [{ key: "recovery", label: "Recovery & Salvage", content: <RecoverySalvageView /> }],
  },
  {
    label: "Search",
    items: [{ key: "claim-search", label: "Policy Claim Search", content: <PolicyClaimSearch /> }],
  },
];

export default function ClaimsPage() {
  return <AppPageShell title="Claims" sections={SECTIONS} defaultKey="motor" />;
}
