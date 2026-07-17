// Mirrors schema.sql from "Image Insurance - DB Schema" — only fields the
// demo screens actually surface are included (not every column of the real spec).

export type BusinessLine = "Motor" | "Marine" | "Medical" | "Miscellaneous";
export type TransactionType =
  | "New"
  | "Renewal"
  | "Addendum"
  | "Refund"
  | "NillEndorsement";
export type ClientCategory = "Individual" | "Company";

// v2: policy_transactions.lifecycle_status — a renewal is drafted in place
// (draft) then committed (active), superseding the prior transaction. This
// replaces the legacy *_renewal shadow tables.
export type LifecycleStatus = "draft" | "active" | "superseded" | "cancelled";

export interface Company {
  id: number;
  name: string;
  fiscalYearStart: string;
  fiscalYearEnd: string;
  printName?: string;
  pin?: string;
  town?: string;
  poBox?: string;
  telephone?: string;
  email?: string;
}

// v2: financial_periods — explicit financial year / period with close state
export interface FinancialPeriod {
  id: number;
  companyId: number;
  name: string;
  startsOn: string;
  endsOn: string;
  isClosed: boolean;
}

// v2: roles — role-based access with the confirmed TBLUSERROLE grant flags
export interface Role {
  id: number;
  name: string;
  description?: string;
  showBrokerCommission: boolean;
  showBinderCommission: boolean;
  changeBrokerCommission: boolean;
  changeBinderCommission: boolean;
  changeStampDuty: boolean;
  changePolicyCharge: boolean;
  changePCF: boolean;
  changeAgencyCommission: boolean;
}

// v2: role_permissions — per-module CRUD grants
export interface RolePermission {
  roleId: number;
  moduleKey: string;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canView: boolean;
}

export interface Branch {
  id: number;
  code: string;
  name: string;
}

export interface Insurer {
  id: number;
  shortName: string;
  name: string;
  contactPerson?: string;
  ledgerName?: string;
  pin?: string;
  address1?: string;
  town?: string;
  poBox?: string;
  telephone?: string;
  email?: string;
}

export interface Agent {
  id: number;
  agentCode: string;
  name: string;
  contactPerson?: string;
  telephone?: string;
  email?: string;
  isDirectBusiness?: boolean;
}

export interface AgentCommissionRate {
  agentId: number;
  riskCode: number;
  agentCommPct: number;
  mgmtFeePct: number;
}

export interface Client {
  id: number;
  category: ClientCategory;
  clientGroup: string;
  title?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  clientName: string;
  ledgerName?: string;
  pin?: string;
  town?: string;
  address?: string;
  poBox?: string;
  physicalAddress?: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  isInactive: boolean;
  reasonForInactive?: string;
  preferredInsurerId?: number;
}

export interface RiskClass {
  riskCode: number;
  shortName: string;
  description: string;
  businessLine: BusinessLine;
  category?: string;
  isBinder: boolean;
  isInactive: boolean;
  brokerCommRate: number;
  agencyCommRate: number;
  directCommRate: number;
  binderCommRate: number;
  renewalLetterFormat?: string;
}

export interface RiskClassMemo {
  riskCode: number;
  memoName: string;
  memoText: string;
  isSelected: boolean;
}

export interface PremiumScheduleCharge {
  riskCode: number;
  chargeType: string;
  freeLimit?: number;
  ratePct: number;
  minimumPremium?: number;
  isRenewable: boolean;
  isProrate: boolean;
  sortOrder: number;
}

export interface RiskClause {
  clauseCode: number;
  riskCode: number;
  clauseName: string;
  clauseDescription?: string;
}

export interface CoverType {
  id: number;
  name: string;
  businessLine: BusinessLine;
}

export interface PolicyStatus {
  id: number;
  name: string;
}

export interface VehicleMake {
  id: number;
  name: string;
}

export interface VehicleBody {
  id: number;
  name: string;
}

export interface Document {
  id: number;
  name: string;
}

export interface LossAdjuster {
  id: number;
  name: string;
}

export interface Garage {
  id: number;
  name: string;
}

export interface Policy {
  id: number;
  fileRefNo: string;
  policyNo: string;
  businessLine: BusinessLine;
  clientId: number;
  insuredName: string;
  agentId: number;
  riskCode: number;
  coverTypeId: number;
  insurerId: number;
  branchId: number;
  policyStatusId: number;
  commencementDate: string;
  expiryDate: string;
  isCancelled: boolean;
  isRenewable: boolean;
  calcProrata: boolean;
  remarks?: string;
}

// v2: policy_transactions — the versioned unit between a Policy and its
// artifacts (debit notes, sub-policies, GL postings). Every New/Renewal/
// Endorsement/Refund is its own immutable transaction record.
export interface PolicyTransaction {
  id: number;
  policyId: number;
  txnType: TransactionType;
  lifecycleStatus: LifecycleStatus;
  transactionDate: string;
  commencementDate: string;
  expiryDate: string;
  inceptionDate?: string;
  currency: string;
  exchangeRate: number;
  grossPremium: number;
  brokerCommAmt: number;
  agentCommAmt: number;
  netPayable: number;
  passedToAccounting: boolean; // Tally-sync flag (legacy PassedToAccountingPackage)
  supersededByTxnId?: number;
}

export interface MotorPolicyDetails {
  policyId: number;
  vehicleRegNo: string;
  vehicleMakeId: number;
  vehicleBodyId: number;
  chassisNo?: string;
  engineNo?: string;
  yearOfManufacture?: number;
  seatingCapacity?: number;
}

export interface SubPolicy {
  id: number;
  policyId: number;
  policyTransactionId?: number; // v2: sub_policies.policy_transaction_id
  subPolicyName: string;
  prevSumInsured?: number;
  newSumInsured: number;
  basicPremiumRate?: number;
  grossPremium: number;
  otherCharges: number;
  totalDue: number;
  isWrittenOff: boolean;
}

export interface DebitNotePremiumLine {
  chargeType: string;
  ratePct: number;
  sumInsured: number;
  premium: number;
  comment: "Fixed" | "Free" | "Optional" | "CanEnhance" | "NoCover";
}

export interface DebitNote {
  id: number;
  dnNo: number;
  policyId: number;
  policyTransactionId?: number; // v2: the transaction this debit note documents
  transactionDate: string;
  effFromDate: string;
  businessType: TransactionType;
  commencementDate: string;
  expiryDate: string;
  renewalFrom?: string;
  renewalTo?: string;
  days: number;
  currency: string;
  isFinanced: boolean;
  remarks?: string;
  narration?: string;
  grossPremium: number;
  trainingLevyRate: number;
  trainingLevyAmt: number;
  pcfRate: number;
  pcfAmt: number;
  stampDuty: number;
  otherCharge: number;
  totalDue: number;
  brokerCommRate: number;
  brokerCommAmt: number;
  agentCommRate: number;
  agentCommAmt: number;
  printProrataFlag: boolean;
  printPreprintedFlag: boolean;
  premiumLines: DebitNotePremiumLine[];
}

export interface RiskNote {
  id: number;
  riskNoteNo: number;
  debitNoteId: number;
  policyId: number;
  isRenewal: boolean;
  issueDate: string;
  totalPremiumDue: number;
}

export type ClaimStatus = "Pending" | "Settled" | "Repudiated" | "Under Review";
export type SettlementMode = "Credit Note" | "Cheque";

export interface Claim {
  id: number;
  brokerClaimNo: string;
  insurerClaimNo?: string;
  policyId: number;
  businessLine: BusinessLine;
  clientId: number;
  insurerId: number;
  riskCode: number;
  claimCategoryId: number;
  transactionDate: string;
  sumInsured: number;
  claimedAmount: number;
  settledAmount?: number;
  claimStatus: ClaimStatus;
  dischargeVoucherAwaited: boolean;
  settlementMode?: SettlementMode;
}

export interface MotorClaimDetails {
  claimId: number;
  vehicleRegNo: string;
  isWrittenOff: boolean;
  isTheft: boolean;
  dateOfLoss: string;
  dateReportedBroker: string;
  dateReportedInsurer?: string;
  lossAdjusterId?: number;
  policeStation?: string;
  garageId?: number;
  excessAmount?: number;
}

export interface MarineClaimDetails {
  claimId: number;
  subPolicyId?: number;
  reportedTo?: string;
  dateReported: string;
  actionTaken?: string;
  status: string;
  lossAdjusterId?: number;
  policyPremium?: number;
  premiumPaid?: number;
  premiumOutstanding?: number;
  dvNumber?: string;
  dvDate?: string;
  settlementDate?: string;
  settlementReference?: string;
}

export interface MiscClaimDetails {
  claimId: number;
  dateOfLoss: string;
  dateReportedBroker: string;
  lossAdjusterId?: number;
  whereLossOccurred?: string;
  howLossOccurred?: string;
  status: string;
}

export interface WibaClaimDetails {
  claimId: number;
  injuryTo: string;
  dateOfInjury: string;
  medicalAmount: number;
  wcAmount: number;
  caseNo: string;
}

export interface MedicalClaimDetails {
  claimId: number;
  patientName: string;
  hospitalName?: string;
  diagnosis?: string;
  admissionDate?: string;
  dischargeDate?: string;
  status: string;
}

export interface ClaimDocumentCheck {
  claimId: number;
  documentId: number;
  isReceived: boolean;
  receiptDate?: string;
}

export interface ClaimCommunication {
  id: number;
  claimId: number;
  ourLetterRefNo: string;
  letterDate: string;
  communicationTo: "Insurer" | "Client";
  subject: string;
  letterDetails: string;
  ccDetails?: string;
  preparedBy: string;
}

export interface GeneralCommunication {
  id: number;
  policyId: number;
  ourLetterRefNo: string;
  letterDate: string;
  communicationTo: "Insurer" | "Client";
  letterType: "RenewalInvitation" | "Communication" | "Other";
  subject: string;
  letterDetails: string;
  ccDetails?: string;
  preparedBy: string;
}

export interface ClaimCategory {
  id: number;
  name: string;
}

// ---------------------------------------------------------------------
// Accounting / General Ledger  (v2 §10 — the double-entry engine that
// feeds the Tally sync; the largest subsystem hidden from the screenshots)
// ---------------------------------------------------------------------

export type PartyKind = "client" | "insurer" | "agent" | "introducer";
export type GlSide = "debit" | "credit";

// v2: ledger_accounts — chart of accounts, auto-created per party
export interface LedgerAccount {
  id: number;
  name: string;
  accountNo?: string;
  ledgerGroup: string; // e.g. "Sundry Debtors", "Sundry Creditors", "Income", "Bank", "Statutory"
  partyKind?: PartyKind;
  partyId?: number;
  isBank: boolean;
  isActive: boolean;
}

// v2: journal_lines
export interface JournalLine {
  ledgerAccountId: number;
  side: GlSide;
  amount: number;
}

// v2: journals — a balanced double-entry document
export interface Journal {
  id: number;
  journalNo: string;
  journalDate: string;
  narration: string;
  policyTransactionId?: number;
  claimId?: number;
  lines: JournalLine[];
}

// v2: receipts — money received from a payer into a bank/cash ledger
export interface Receipt {
  id: number;
  receiptNo: string;
  receiptDate: string;
  payerLedgerId: number;
  bankLedgerId: number;
  paymentMode: string; // "Cheque" | "Cash" | "EFT" | "M-Pesa"
  chequeNo?: string;
  amount: number;
}

// v2: bills — a premium bill raised against a debtor for a transaction
export interface Bill {
  id: number;
  billNo: string;
  billDate: string;
  ledgerAccountId: number;
  policyTransactionId?: number;
  amount: number;
  amountAllocated: number;
}

// v2: bill_allocations — links a receipt to the bill(s) it settles
export interface BillAllocation {
  id: number;
  billId: number;
  receiptId: number;
  amount: number;
  allocatedOn: string;
}

// v2: day_closings
export interface DayClosing {
  id: number;
  closingDate: string;
  closedBy: string;
}

// ---------------------------------------------------------------------
// Reconciliation  (v2 — bank + insurer statement matching)
// ---------------------------------------------------------------------

export type ReconKind = "bank" | "insurer";

// A single line on an imported statement (from the bank or an insurer).
export interface StatementLine {
  id: number;
  reconKind: ReconKind;
  insurerId?: number; // for insurer statements
  bankLedgerId?: number; // for bank statements
  lineDate: string;
  reference: string;
  narration: string;
  amount: number;
  matchedReceiptId?: number; // set when reconciled against a receipt
  matchedTxnId?: number; // or against a policy transaction (insurer side)
}

// ---------------------------------------------------------------------
// Coinsurance  (v2 — risk split across multiple underwriters, on both the
// policy transaction and the claim)
// ---------------------------------------------------------------------

// v2: policy_coinsurers — an insurer's share of a co-insured policy transaction
export interface PolicyCoinsurer {
  id: number;
  policyTransactionId: number;
  insurerId: number;
  sharePct: number;
  isLeader: boolean;
  premiumShare: number;
}

// v2: claim_coinsurers — an insurer's share of a claim on a co-insured policy
export interface ClaimCoinsurer {
  id: number;
  claimId: number;
  insurerId: number;
  sharePct: number;
  shareAmount: number;
}

// ---------------------------------------------------------------------
// Motor / AKI certificates  (v2 — statutory motor certificate issuance)
// ---------------------------------------------------------------------

// v2: third_party_recoveries — recovering from an at-fault third party
export interface ThirdPartyRecovery {
  id: number;
  claimId: number;
  thirdParty: string;
  amountClaimed: number;
  amountRecovered: number;
  status: string; // "Pending" | "In Progress" | "Recovered" | "Written Off"
}

// v2: salvage_valuations — disposing of salvage via bidders
export interface SalvageBid {
  bidder: string;
  bid: number;
}
export interface SalvageValuation {
  id: number;
  claimId: number;
  itemDescription: string;
  requestDate: string;
  winningBidder?: string;
  winningBid?: number;
  bidders: SalvageBid[];
}

// v2: motor_certificates
export interface MotorCertificate {
  id: number;
  subPolicyId: number;
  certificateNo: string;
  certificateType: string; // A–H, per the risk's certificate eligibility
  issuedOn: string;
  validFrom: string;
  validTo: string;
  isPrinted: boolean;
  isCancelled: boolean;
  cancelReason?: string;
}
