/**
 * Screen → (legacy form, v2 table) mapping for Dev Reference mode.
 * Sourced from ../../RECONCILED_SPEC.md §3 (feature map) and
 * ../../Rebuild v2 (ground-truth)/schema.sql. Keyed by module slug (the
 * lowercased first word of a page title); a `module:screenKey` entry can
 * override for a specific screen, otherwise the module-level spec is shown.
 */
export interface ScreenSpec {
  legacyForms: string[];
  v2Tables: string[];
  notes?: string;
}

export const screenSpecs: Record<string, ScreenSpec> = {
  masters: {
    legacyForms: ["frmClientsMaster", "frmInsurersMaster", "frmAgentsMaster", "frmRiskClasses", "frmCoverTypes", "frmRiskClauses"],
    v2Tables: ["clients", "insurers", "agents", "risks", "cover_types", "risk_clauses", "vehicle_makes", "vehicle_bodies"],
    notes: "Reference/master data. tblRisks is the rating engine (per-risk commission rates, basic rate, PCF, VAT, stamp duty, certificate eligibility).",
  },
  underwriting: {
    legacyForms: ["frmPolicyFileCreation", "frmMotorPolicyDetail", "frmMotorPolicyDetail_Renewal", "frmSubPolicy", "frmRiskNote", "frmMotorPolicyTransSearch"],
    v2Tables: ["policies", "policy_transactions", "sub_policies", "motor_vehicle_details", "policy_risk_notes", "policy_clauses"],
    notes: "Transaction-versioned: each new/renewal/endorsement/refund is a PolicyTransaction. Renewals draft-then-commit (lifecycle_status).",
  },
  claims: {
    legacyForms: ["frmMotorPolicyClaimRegistration", "frmMarinePolicyClaimRegistration", "frmMedicalPolicyClaimRegistration", "frmWorkmenCompensationClaimRegistration", "frmClaimSettlement"],
    v2Tables: ["claims", "claim_progress", "claim_settlements", "claim_coinsurers", "third_party_recoveries", "salvage_valuations"],
    notes: "Full claims engine across all lines of business: registration → progress → settlement → recovery → salvage.",
  },
  accounting: {
    legacyForms: ["frmLedgerMaster", "frmJournal", "frmRecieptAndPayments", "frmBillAllocationSet", "frmDayClosing", "frmPostToTally"],
    v2Tables: ["ledger_accounts", "journals", "journal_lines", "receipts", "bills", "bill_allocations", "day_closings"],
    notes: "Double-entry GL that feeds the Tally sync. Largest hidden subsystem — invisible in the screenshots.",
  },
  reconciliation: {
    legacyForms: ["frmReconcilation", "frmReconciliation_New", "frmReconciliationSingleEntry"],
    v2Tables: ["reconciliations", "reconciliation_allocations"],
    notes: "Bank + insurer statement matching against receipts/transactions.",
  },
  certificates: {
    legacyForms: ["frmMotorVehicleCertificateGeneration", "frmMotorCertificatePrinting", "frmMotorCertificateCancellation"],
    v2Tables: ["motor_certificates"],
    notes: "Statutory motor (AKI) certificate issuance / printing / cancellation.",
  },
  reports: {
    legacyForms: ["frmReportsList", "frmAnalysisReports", "frmCrystalReportViewer"],
    v2Tables: ["reports (BI layer)"],
    notes: "324 Crystal reports in the legacy system; data-driven (tblReports/tblReportFields).",
  },
  system: {
    legacyForms: ["frmCompanySetup", "frmBranchMaster", "frmSetNewYear", "frmUsersSetup", "frmUserRole"],
    v2Tables: ["companies", "branches", "financial_periods", "roles", "role_permissions"],
    notes: "Multi-company / branch / financial-period + role-based access (TBLUSERROLE flag set).",
  },
  automations: {
    legacyForms: ["(modern addition — legacy did manual template→edit→print)"],
    v2Tables: ["letter_templates", "communications"],
    notes: "Automated renewal/claim comms — the broker's #1 requested improvement over the legacy manual flow.",
  },
};

export function resolveScreenSpec(moduleSlug: string, screenKey?: string): ScreenSpec | undefined {
  if (screenKey && screenSpecs[`${moduleSlug}:${screenKey}`]) return screenSpecs[`${moduleSlug}:${screenKey}`];
  return screenSpecs[moduleSlug];
}
