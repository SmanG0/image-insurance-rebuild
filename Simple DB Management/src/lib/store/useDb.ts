import { create } from "zustand";
import { persist } from "zustand/middleware";
import * as seed from "@/lib/data/seed";
import { postPolicyTransaction } from "@/lib/calculations/posting";
import type {
  Agent,
  Bill,
  BillAllocation,
  Claim,
  ClaimCoinsurer,
  ClaimCommunication,
  ClaimDocumentCheck,
  Client,
  DayClosing,
  DebitNote,
  FinancialPeriod,
  GeneralCommunication,
  Insurer,
  Journal,
  LedgerAccount,
  Role,
  RolePermission,
  SalvageValuation,
  ThirdPartyRecovery,
  MarineClaimDetails,
  MedicalClaimDetails,
  MiscClaimDetails,
  MotorCertificate,
  MotorClaimDetails,
  Policy,
  PolicyCoinsurer,
  PolicyTransaction,
  Receipt,
  StatementLine,
  RiskClass,
  RiskClause,
  SubPolicy,
  WibaClaimDetails,
} from "@/lib/types";

interface DbState {
  companies: typeof seed.companies;
  branches: typeof seed.branches;
  insurers: Insurer[];
  agents: Agent[];
  clients: Client[];
  riskClasses: RiskClass[];
  premiumScheduleCharges: typeof seed.premiumScheduleCharges;
  riskClauses: RiskClause[];
  coverTypes: typeof seed.coverTypes;
  policyStatuses: typeof seed.policyStatuses;
  vehicleMakes: typeof seed.vehicleMakes;
  vehicleBodies: typeof seed.vehicleBodies;
  documents: typeof seed.documents;
  lossAdjusters: typeof seed.lossAdjusters;
  garages: typeof seed.garages;
  claimCategories: typeof seed.claimCategories;
  policies: Policy[];
  policyTransactions: PolicyTransaction[];
  motorPolicyDetails: typeof seed.motorPolicyDetails;
  subPolicies: SubPolicy[];
  debitNotes: DebitNote[];
  riskNotes: typeof seed.riskNotes;
  claims: Claim[];
  motorClaimDetails: MotorClaimDetails[];
  marineClaimDetails: MarineClaimDetails[];
  miscClaimDetails: MiscClaimDetails[];
  wibaClaimDetails: WibaClaimDetails[];
  medicalClaimDetails: MedicalClaimDetails[];
  claimDocumentChecks: ClaimDocumentCheck[];
  claimCommunications: ClaimCommunication[];
  generalCommunications: GeneralCommunication[];
  ledgerAccounts: LedgerAccount[];
  journals: Journal[];
  receipts: Receipt[];
  bills: Bill[];
  billAllocations: BillAllocation[];
  dayClosings: DayClosing[];
  statementLines: StatementLine[];
  policyCoinsurers: PolicyCoinsurer[];
  claimCoinsurers: ClaimCoinsurer[];
  motorCertificates: MotorCertificate[];
  financialPeriods: FinancialPeriod[];
  roles: Role[];
  rolePermissions: RolePermission[];
  thirdPartyRecoveries: ThirdPartyRecovery[];
  salvageValuations: SalvageValuation[];

  nextId: (entity: string) => number;
  addClient: (client: Omit<Client, "id">) => Client;
  updateClient: (client: Client) => void;
  addInsurer: (insurer: Omit<Insurer, "id">) => Insurer;
  updateInsurer: (insurer: Insurer) => void;
  addAgent: (agent: Omit<Agent, "id">) => Agent;
  updateAgent: (agent: Agent) => void;
  addRiskClass: (rc: Omit<RiskClass, "riskCode">) => RiskClass;
  updateRiskClass: (rc: RiskClass) => void;
  addPolicy: (policy: Omit<Policy, "id">) => Policy;
  addPolicyTransaction: (txn: Omit<PolicyTransaction, "id">) => PolicyTransaction;
  updatePolicyTransaction: (txn: PolicyTransaction) => void;
  supersedePolicyTransaction: (oldTxnId: number, newTxnId: number) => void;
  addDebitNote: (dn: Omit<DebitNote, "id">) => DebitNote;
  addSubPolicy: (sp: Omit<SubPolicy, "id">) => SubPolicy;
  updateSubPolicy: (sp: SubPolicy) => void;
  deleteSubPolicy: (id: number) => void;
  addClaim: (claim: Omit<Claim, "id">) => Claim;
  addMotorClaimDetails: (details: MotorClaimDetails) => void;
  addMarineClaimDetails: (details: MarineClaimDetails) => void;
  addMiscClaimDetails: (details: MiscClaimDetails) => void;
  addWibaClaimDetails: (details: WibaClaimDetails) => void;
  addMedicalClaimDetails: (details: MedicalClaimDetails) => void;
  setClaimDocumentChecks: (claimId: number, documentIds: number[]) => void;
  addClaimCommunication: (comm: Omit<ClaimCommunication, "id">) => ClaimCommunication;
  addGeneralCommunication: (comm: Omit<GeneralCommunication, "id">) => GeneralCommunication;
  addRiskClause: (clause: Omit<RiskClause, "clauseCode">) => RiskClause;
  updateRiskClause: (clause: RiskClause) => void;
  deleteRiskClause: (clauseCode: number) => void;
  addJournal: (journal: Omit<Journal, "id">) => Journal;
  addReceipt: (receipt: Omit<Receipt, "id">) => Receipt;
  allocateReceipt: (billId: number, receiptId: number, amount: number) => void;
  postTransactionToAccounting: (policyTransactionId: number) => void;
  closeDay: (closingDate: string, closedBy: string) => void;
  reconcileStatementLine: (lineId: number, match: { receiptId?: number; txnId?: number }) => void;
  unreconcileStatementLine: (lineId: number) => void;
  addPolicyCoinsurer: (row: Omit<PolicyCoinsurer, "id">) => PolicyCoinsurer;
  deletePolicyCoinsurer: (id: number) => void;
  addClaimCoinsurer: (row: Omit<ClaimCoinsurer, "id">) => ClaimCoinsurer;
  deleteClaimCoinsurer: (id: number) => void;
  issueMotorCertificate: (cert: Omit<MotorCertificate, "id">) => MotorCertificate;
  printMotorCertificate: (id: number) => void;
  cancelMotorCertificate: (id: number, reason: string) => void;
  updateCompany: (company: import("@/lib/types").Company) => void;
  toggleRolePermission: (roleId: number, moduleKey: string, field: "canAdd" | "canEdit" | "canDelete" | "canView") => void;
  addThirdPartyRecovery: (row: Omit<ThirdPartyRecovery, "id">) => ThirdPartyRecovery;
  addSalvageValuation: (row: Omit<SalvageValuation, "id">) => SalvageValuation;
}

const counters: Record<string, number> = {};

export const useDb = create<DbState>()(
  persist(
    (set, get) => ({
  companies: seed.companies,
  branches: seed.branches,
  insurers: [...seed.insurers],
  agents: [...seed.agents],
  clients: [...seed.clients],
  riskClasses: [...seed.riskClasses],
  premiumScheduleCharges: seed.premiumScheduleCharges,
  riskClauses: [...seed.riskClauses],
  coverTypes: seed.coverTypes,
  policyStatuses: seed.policyStatuses,
  vehicleMakes: seed.vehicleMakes,
  vehicleBodies: seed.vehicleBodies,
  documents: seed.documents,
  lossAdjusters: seed.lossAdjusters,
  garages: seed.garages,
  claimCategories: seed.claimCategories,
  policies: [...seed.policies],
  policyTransactions: [...seed.policyTransactions],
  motorPolicyDetails: seed.motorPolicyDetails,
  subPolicies: [...seed.subPolicies],
  debitNotes: [...seed.debitNotes],
  riskNotes: seed.riskNotes,
  claims: [...seed.claims],
  motorClaimDetails: [...seed.motorClaimDetails],
  marineClaimDetails: [...seed.marineClaimDetails],
  miscClaimDetails: [...seed.miscClaimDetails],
  wibaClaimDetails: [...seed.wibaClaimDetails],
  medicalClaimDetails: [...seed.medicalClaimDetails],
  claimDocumentChecks: [...seed.claimDocumentChecks],
  claimCommunications: [...seed.claimCommunications],
  generalCommunications: [],
  ledgerAccounts: [...seed.ledgerAccounts],
  journals: [...seed.journals],
  receipts: [...seed.receipts],
  bills: [...seed.bills],
  billAllocations: [...seed.billAllocations],
  dayClosings: [...seed.dayClosings],
  statementLines: [...seed.statementLines],
  policyCoinsurers: [...seed.policyCoinsurers],
  claimCoinsurers: [...seed.claimCoinsurers],
  motorCertificates: [...seed.motorCertificates],
  financialPeriods: [...seed.financialPeriods],
  roles: [...seed.roles],
  rolePermissions: [...seed.rolePermissions],
  thirdPartyRecoveries: [...seed.thirdPartyRecoveries],
  salvageValuations: [...seed.salvageValuations],

  nextId: (entity: string) => {
    const state = get();
    const table = (state as unknown as Record<string, { id: number }[]>)[entity];
    const max = table && table.length ? Math.max(...table.map((r) => r.id)) : (counters[entity] ?? 0);
    const id = max + 1;
    return id;
  },

  addClient: (client) => {
    const id = get().nextId("clients");
    const record: Client = { ...client, id };
    set((s) => ({ clients: [...s.clients, record] }));
    return record;
  },
  updateClient: (client) => {
    set((s) => ({ clients: s.clients.map((c) => (c.id === client.id ? client : c)) }));
  },
  addInsurer: (insurer) => {
    const id = get().nextId("insurers");
    const record: Insurer = { ...insurer, id };
    set((s) => ({ insurers: [...s.insurers, record] }));
    return record;
  },
  updateInsurer: (insurer) => {
    set((s) => ({ insurers: s.insurers.map((i) => (i.id === insurer.id ? insurer : i)) }));
  },
  addAgent: (agent) => {
    const id = get().nextId("agents");
    const record: Agent = { ...agent, id };
    set((s) => ({ agents: [...s.agents, record] }));
    return record;
  },
  updateAgent: (agent) => {
    set((s) => ({ agents: s.agents.map((a) => (a.id === agent.id ? agent : a)) }));
  },
  addRiskClass: (rc) => {
    const state = get();
    const riskCode = state.riskClasses.length ? Math.max(...state.riskClasses.map((r) => r.riskCode)) + 1 : 1;
    const record: RiskClass = { ...rc, riskCode };
    set((s) => ({ riskClasses: [...s.riskClasses, record] }));
    return record;
  },
  updateRiskClass: (rc) => {
    set((s) => ({ riskClasses: s.riskClasses.map((r) => (r.riskCode === rc.riskCode ? rc : r)) }));
  },
  addPolicy: (policy) => {
    const id = get().nextId("policies");
    const record: Policy = { ...policy, id };
    set((s) => ({ policies: [...s.policies, record] }));
    return record;
  },
  addPolicyTransaction: (txn) => {
    const id = get().nextId("policyTransactions");
    const record: PolicyTransaction = { ...txn, id };
    set((s) => ({ policyTransactions: [...s.policyTransactions, record] }));
    return record;
  },
  updatePolicyTransaction: (txn) => {
    set((s) => ({ policyTransactions: s.policyTransactions.map((t) => (t.id === txn.id ? txn : t)) }));
  },
  supersedePolicyTransaction: (oldTxnId, newTxnId) => {
    set((s) => ({
      policyTransactions: s.policyTransactions.map((t) =>
        t.id === oldTxnId ? { ...t, lifecycleStatus: "superseded", supersededByTxnId: newTxnId } : t
      ),
    }));
  },
  addDebitNote: (dn) => {
    const id = get().nextId("debitNotes");
    const record: DebitNote = { ...dn, id };
    set((s) => ({ debitNotes: [...s.debitNotes, record] }));
    return record;
  },
  addSubPolicy: (sp) => {
    const id = get().nextId("subPolicies");
    const record: SubPolicy = { ...sp, id };
    set((s) => ({ subPolicies: [...s.subPolicies, record] }));
    return record;
  },
  updateSubPolicy: (sp) => {
    set((s) => ({ subPolicies: s.subPolicies.map((r) => (r.id === sp.id ? sp : r)) }));
  },
  deleteSubPolicy: (id) => {
    set((s) => ({ subPolicies: s.subPolicies.filter((r) => r.id !== id) }));
  },
  addClaim: (claim) => {
    const id = get().nextId("claims");
    const record: Claim = { ...claim, id };
    set((s) => ({ claims: [...s.claims, record] }));
    return record;
  },
  addMotorClaimDetails: (details) => {
    set((s) => ({ motorClaimDetails: [...s.motorClaimDetails, details] }));
  },
  addMarineClaimDetails: (details) => {
    set((s) => ({ marineClaimDetails: [...s.marineClaimDetails, details] }));
  },
  addMiscClaimDetails: (details) => {
    set((s) => ({ miscClaimDetails: [...s.miscClaimDetails, details] }));
  },
  addWibaClaimDetails: (details) => {
    set((s) => ({ wibaClaimDetails: [...s.wibaClaimDetails, details] }));
  },
  addMedicalClaimDetails: (details) => {
    set((s) => ({ medicalClaimDetails: [...s.medicalClaimDetails, details] }));
  },
  setClaimDocumentChecks: (claimId, documentIds) => {
    const state = get();
    const checkedSet = new Set(documentIds);
    const existing = state.claimDocumentChecks.filter((c) => c.claimId === claimId);
    const rows: ClaimDocumentCheck[] = state.documents.map((doc) => {
      const prior = existing.find((c) => c.documentId === doc.id);
      const isReceived = checkedSet.has(doc.id);
      return {
        claimId,
        documentId: doc.id,
        isReceived,
        receiptDate: isReceived ? (prior?.receiptDate ?? new Date().toISOString().slice(0, 10)) : undefined,
      };
    });
    set((s) => ({
      claimDocumentChecks: [...s.claimDocumentChecks.filter((c) => c.claimId !== claimId), ...rows],
    }));
  },
  addClaimCommunication: (comm) => {
    const id = get().nextId("claimCommunications");
    const record: ClaimCommunication = { ...comm, id };
    set((s) => ({ claimCommunications: [...s.claimCommunications, record] }));
    return record;
  },
  addGeneralCommunication: (comm) => {
    const id = get().nextId("generalCommunications");
    const record: GeneralCommunication = { ...comm, id };
    set((s) => ({ generalCommunications: [...s.generalCommunications, record] }));
    return record;
  },
  addRiskClause: (clause) => {
    const state = get();
    const clauseCode = state.riskClauses.length ? Math.max(...state.riskClauses.map((c) => c.clauseCode)) + 1 : 1;
    const record: RiskClause = { ...clause, clauseCode };
    set((s) => ({ riskClauses: [...s.riskClauses, record] }));
    return record;
  },
  updateRiskClause: (clause) => {
    set((s) => ({ riskClauses: s.riskClauses.map((c) => (c.clauseCode === clause.clauseCode ? clause : c)) }));
  },
  deleteRiskClause: (clauseCode) => {
    set((s) => ({ riskClauses: s.riskClauses.filter((c) => c.clauseCode !== clauseCode) }));
  },
  addJournal: (journal) => {
    const id = get().nextId("journals");
    const record: Journal = { ...journal, id };
    set((s) => ({ journals: [...s.journals, record] }));
    return record;
  },
  addReceipt: (receipt) => {
    const id = get().nextId("receipts");
    const record: Receipt = { ...receipt, id };
    set((s) => ({ receipts: [...s.receipts, record] }));
    return record;
  },
  allocateReceipt: (billId, receiptId, amount) => {
    const id = get().nextId("billAllocations");
    set((s) => ({
      billAllocations: [...s.billAllocations, { id, billId, receiptId, amount, allocatedOn: new Date().toISOString().slice(0, 10) }],
      bills: s.bills.map((b) => (b.id === billId ? { ...b, amountAllocated: b.amountAllocated + amount } : b)),
    }));
  },
  postTransactionToAccounting: (policyTransactionId) => {
    const s = get();
    const txn = s.policyTransactions.find((t) => t.id === policyTransactionId);
    if (!txn || txn.passedToAccounting) return;
    const policy = s.policies.find((p) => p.id === txn.policyId);
    if (!policy) return;
    const debitNote = s.debitNotes.find((d) => d.policyTransactionId === txn.id);
    const journalNo = `JV-2026-${String(s.journals.length + 1).padStart(5, "0")}`;
    const journal = postPolicyTransaction(txn, policy, s.ledgerAccounts, journalNo, debitNote);
    if (!journal) return;
    const journalId = get().nextId("journals");
    set((st) => ({
      journals: [...st.journals, { ...journal, id: journalId }],
      policyTransactions: st.policyTransactions.map((t) =>
        t.id === policyTransactionId ? { ...t, passedToAccounting: true } : t
      ),
    }));
  },
  closeDay: (closingDate, closedBy) => {
    const id = get().nextId("dayClosings");
    set((s) => ({ dayClosings: [...s.dayClosings, { id, closingDate, closedBy }] }));
  },
  reconcileStatementLine: (lineId, match) => {
    set((s) => ({
      statementLines: s.statementLines.map((l) =>
        l.id === lineId ? { ...l, matchedReceiptId: match.receiptId, matchedTxnId: match.txnId } : l
      ),
    }));
  },
  unreconcileStatementLine: (lineId) => {
    set((s) => ({
      statementLines: s.statementLines.map((l) =>
        l.id === lineId ? { ...l, matchedReceiptId: undefined, matchedTxnId: undefined } : l
      ),
    }));
  },
  addPolicyCoinsurer: (row) => {
    const id = get().nextId("policyCoinsurers");
    const record: PolicyCoinsurer = { ...row, id };
    set((s) => ({ policyCoinsurers: [...s.policyCoinsurers, record] }));
    return record;
  },
  deletePolicyCoinsurer: (id) => {
    set((s) => ({ policyCoinsurers: s.policyCoinsurers.filter((r) => r.id !== id) }));
  },
  addClaimCoinsurer: (row) => {
    const id = get().nextId("claimCoinsurers");
    const record: ClaimCoinsurer = { ...row, id };
    set((s) => ({ claimCoinsurers: [...s.claimCoinsurers, record] }));
    return record;
  },
  deleteClaimCoinsurer: (id) => {
    set((s) => ({ claimCoinsurers: s.claimCoinsurers.filter((r) => r.id !== id) }));
  },
  issueMotorCertificate: (cert) => {
    const id = get().nextId("motorCertificates");
    const record: MotorCertificate = { ...cert, id };
    set((s) => ({ motorCertificates: [...s.motorCertificates, record] }));
    return record;
  },
  printMotorCertificate: (id) => {
    set((s) => ({ motorCertificates: s.motorCertificates.map((c) => (c.id === id ? { ...c, isPrinted: true } : c)) }));
  },
  cancelMotorCertificate: (id, reason) => {
    set((s) => ({
      motorCertificates: s.motorCertificates.map((c) => (c.id === id ? { ...c, isCancelled: true, cancelReason: reason } : c)),
    }));
  },
  updateCompany: (company) => {
    set((s) => ({ companies: s.companies.map((c) => (c.id === company.id ? company : c)) }));
  },
  toggleRolePermission: (roleId, moduleKey, field) => {
    set((s) => ({
      rolePermissions: s.rolePermissions.map((p) =>
        p.roleId === roleId && p.moduleKey === moduleKey ? { ...p, [field]: !p[field] } : p
      ),
    }));
  },
  addThirdPartyRecovery: (row) => {
    const id = get().nextId("thirdPartyRecoveries");
    const record: ThirdPartyRecovery = { ...row, id };
    set((s) => ({ thirdPartyRecoveries: [...s.thirdPartyRecoveries, record] }));
    return record;
  },
  addSalvageValuation: (row) => {
    const id = get().nextId("salvageValuations");
    const record: SalvageValuation = { ...row, id };
    set((s) => ({ salvageValuations: [...s.salvageValuations, record] }));
    return record;
  },
    }),
    {
      name: "imts-db",
      version: 1,
    }
  )
);

/** Clears persisted demo data and restores the original seed. */
export function resetDemoData() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("imts-db");
    window.location.reload();
  }
}
