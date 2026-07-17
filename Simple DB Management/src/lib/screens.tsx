import type { useWindows } from "@/lib/store/useWindows";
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
import { PolicyCreation } from "@/components/underwriting/PolicyCreation";
import { ClaimRegistration, type ClaimType } from "@/components/claims/ClaimRegistration";
import { PolicyClaimSearch } from "@/components/claims/PolicyClaimSearch";
import { PolicySearch } from "@/components/search/PolicySearch";
import { ClientPortfolioSearch } from "@/components/search/ClientPortfolioSearch";
import { ReportsDialog } from "@/components/reports/ReportsDialog";
import { AuditLogPreview, BackupDialog, CompactRepairDialog, RestoreDialog } from "@/components/system/SystemDialogs";
import type { BusinessLine } from "@/lib/types";

type OpenWindowFn = ReturnType<typeof useWindows.getState>["openWindow"];

export function openClientsMaster(openWindow: OpenWindowFn) {
  openWindow({ id: "clients-master", title: "Clients Master", width: 720, height: 560, content: <ClientsMaster /> });
}

export function openInsurersMaster(openWindow: OpenWindowFn) {
  openWindow({ id: "insurers-master", title: "Insurers Master", width: 680, height: 540, content: <InsurersMaster /> });
}

export function openAgentsMaster(openWindow: OpenWindowFn) {
  openWindow({ id: "agents-master", title: "Agents Master", width: 680, height: 540, content: <AgentsMaster /> });
}

export function openRiskClassesMaster(openWindow: OpenWindowFn) {
  openWindow({ id: "risk-classes-master", title: "Risk Classes Master", width: 760, height: 600, content: <RiskClassesMaster /> });
}

export function openVehicleMakes(openWindow: OpenWindowFn) {
  openWindow({ id: "vehicle-makes", title: "Vehicle Make Name Master", width: 480, height: 480, content: <VehicleMakesList /> });
}

export function openVehicleBodies(openWindow: OpenWindowFn) {
  openWindow({ id: "vehicle-bodies", title: "Vehicle Body Name Master", width: 480, height: 480, content: <VehicleBodiesList /> });
}

export function openCoverTypes(openWindow: OpenWindowFn) {
  openWindow({ id: "cover-types", title: "Cover Types Master", width: 480, height: 480, content: <CoverTypesList /> });
}

export function openPolicyStatus(openWindow: OpenWindowFn) {
  openWindow({ id: "policy-status", title: "Policy Status Master", width: 420, height: 400, content: <PolicyStatusList /> });
}

export function openRiskClauses(openWindow: OpenWindowFn) {
  openWindow({ id: "risk-clauses", title: "Risk Clauses Master", width: 620, height: 500, content: <RiskClausesList /> });
}

export function openClaimCategories(openWindow: OpenWindowFn) {
  openWindow({ id: "claim-categories", title: "Claim Category Master", width: 420, height: 420, content: <ClaimCategoriesList /> });
}

export function openDocumentsMaster(openWindow: OpenWindowFn) {
  openWindow({ id: "documents-master", title: "Document Catalog", width: 420, height: 420, content: <DocumentsList /> });
}

let policyCreationCounter = 0;
export function openPolicyCreation(openWindow: OpenWindowFn, businessLine: BusinessLine) {
  const id = `policy-creation-${businessLine}-${policyCreationCounter++}`;
  openWindow({
    id,
    title: `Policy Creation - ${businessLine} Policy`,
    width: 680,
    height: 560,
    content: <PolicyCreation businessLine={businessLine} windowId={id} />,
  });
}

let claimRegCounter = 0;
export function openClaimRegistration(openWindow: OpenWindowFn, claimType: ClaimType) {
  const id = `claim-registration-${claimType}-${claimRegCounter++}`;
  openWindow({
    id,
    title: `Claim Registration - ${claimType} Claim`,
    width: 700,
    height: 580,
    content: <ClaimRegistration claimType={claimType} windowId={id} />,
  });
}

export function openPolicyClaimSearch(openWindow: OpenWindowFn) {
  openWindow({ id: "policy-claim-search", title: "Policy Claim Search", width: 760, height: 520, content: <PolicyClaimSearch /> });
}

export function openPolicySearch(openWindow: OpenWindowFn) {
  openWindow({ id: "policy-search", title: "Motor Policy Search", width: 860, height: 540, content: <PolicySearch /> });
}

export function openClientPortfolioSearch(openWindow: OpenWindowFn) {
  openWindow({ id: "client-portfolio-search", title: "Search", width: 720, height: 560, content: <ClientPortfolioSearch /> });
}

export function openReports(openWindow: OpenWindowFn) {
  openWindow({ id: "reports-dialog", title: "Reports", width: 800, height: 560, content: <ReportsDialog /> });
}

export function openBackupDialog(openWindow: OpenWindowFn) {
  const id = "backup-dialog";
  openWindow({ id, title: "Backup Database", width: 360, height: 220, content: <BackupDialog windowId={id} /> });
}

export function openRestoreDialog(openWindow: OpenWindowFn) {
  const id = "restore-dialog";
  openWindow({ id, title: "Restore Database", width: 360, height: 220, content: <RestoreDialog windowId={id} /> });
}

export function openCompactRepairDialog(openWindow: OpenWindowFn) {
  const id = "compact-repair-dialog";
  openWindow({ id, title: "Compact & Repair", width: 360, height: 220, content: <CompactRepairDialog windowId={id} /> });
}

export function openAuditLog(openWindow: OpenWindowFn) {
  openWindow({ id: "audit-log", title: "Audit Log Preview", width: 560, height: 400, content: <AuditLogPreview /> });
}
