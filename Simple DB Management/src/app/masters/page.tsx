"use client";

import { AppPageShell, type PageNavSection } from "@/components/pageshell/AppPageShell";
import { ClientsMaster } from "@/components/masters/ClientsMaster";
import { InsurersMaster } from "@/components/masters/InsurersMaster";
import { AgentsMaster } from "@/components/masters/AgentsMaster";
import { RiskClassesMaster } from "@/components/masters/RiskClassesMaster";
import {
  ClaimCategoriesList,
  CoverTypesList,
  DocumentsList,
  PolicyStatusList,
  RiskClausesList,
  VehicleBodiesList,
  VehicleMakesList,
} from "@/components/masters/LookupMasters";

const SECTIONS: PageNavSection[] = [
  {
    label: "Parties & Rating",
    items: [
      { key: "clients", label: "Clients", content: <ClientsMaster /> },
      { key: "insurers", label: "Insurers", content: <InsurersMaster /> },
      { key: "agents", label: "Agents", content: <AgentsMaster /> },
      { key: "risk-classes", label: "Risk Classes", content: <RiskClassesMaster /> },
    ],
  },
  {
    label: "Lookups",
    items: [
      { key: "vehicle-makes", label: "Vehicle Make", content: <VehicleMakesList /> },
      { key: "vehicle-bodies", label: "Vehicle Body", content: <VehicleBodiesList /> },
      { key: "cover-types", label: "Cover Types", content: <CoverTypesList /> },
      { key: "policy-status", label: "Policy Status", content: <PolicyStatusList /> },
      { key: "risk-clauses", label: "Risk Clauses", content: <RiskClausesList /> },
      { key: "claim-category", label: "Claim Category", content: <ClaimCategoriesList /> },
      { key: "documents", label: "Documents", content: <DocumentsList /> },
    ],
  },
];

export default function MastersPage() {
  return <AppPageShell title="Masters" sections={SECTIONS} defaultKey="clients" />;
}
