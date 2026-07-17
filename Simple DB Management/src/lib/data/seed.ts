import type {
  Agent,
  Bill,
  BillAllocation,
  Branch,
  Claim,
  ClaimCategory,
  ClaimCommunication,
  ClaimDocumentCheck,
  Client,
  Company,
  CoverType,
  DebitNote,
  Document,
  Garage,
  Insurer,
  Journal,
  LedgerAccount,
  Receipt,
  LossAdjuster,
  MarineClaimDetails,
  MedicalClaimDetails,
  MiscClaimDetails,
  MotorClaimDetails,
  MotorPolicyDetails,
  Policy,
  PolicyStatus,
  PolicyTransaction,
  PremiumScheduleCharge,
  RiskClass,
  RiskClause,
  RiskNote,
  SubPolicy,
  VehicleBody,
  VehicleMake,
  WibaClaimDetails,
} from "@/lib/types";

export const companies: Company[] = [
  {
    id: 1,
    name: "IMAGE INSURANCE BROKERS LTD",
    fiscalYearStart: "2010-01-01",
    fiscalYearEnd: "2057-12-31",
    printName: "Image Insurance Brokers Ltd",
    pin: "P000000000X",
    town: "Nairobi",
    poBox: "12070-00100 Nairobi",
    telephone: "020-2000000",
    email: "client@example.com",
  },
];

export const branches: Branch[] = [
  { id: 1, code: "HO", name: "Head Office" },
  { id: 2, code: "MSA", name: "Mombasa Branch" },
];

export const financialPeriods: import("@/lib/types").FinancialPeriod[] = [
  { id: 1, companyId: 1, name: "FY 2025", startsOn: "2025-01-01", endsOn: "2025-12-31", isClosed: true },
  { id: 2, companyId: 1, name: "FY 2026", startsOn: "2026-01-01", endsOn: "2026-12-31", isClosed: false },
];

export const roles: import("@/lib/types").Role[] = [
  { id: 1, name: "Administrator", description: "Full access to all modules and settings", showBrokerCommission: true, showBinderCommission: true, changeBrokerCommission: true, changeBinderCommission: true, changeStampDuty: true, changePolicyCharge: true, changePCF: true, changeAgencyCommission: true },
  { id: 2, name: "Underwriting Clerk", description: "Policy and claim entry; no commission or statutory rate changes", showBrokerCommission: true, showBinderCommission: false, changeBrokerCommission: false, changeBinderCommission: false, changeStampDuty: false, changePolicyCharge: false, changePCF: false, changeAgencyCommission: false },
  { id: 3, name: "Accounts", description: "Accounting, receipts and reconciliation", showBrokerCommission: true, showBinderCommission: true, changeBrokerCommission: false, changeBinderCommission: false, changeStampDuty: true, changePolicyCharge: true, changePCF: true, changeAgencyCommission: false },
];

const MODULES = ["Masters", "Underwriting", "Certificates", "Claims", "Accounts", "Reconciliation", "Reports", "System"];
export const rolePermissions: import("@/lib/types").RolePermission[] = [
  // Administrator — full CRUD on everything
  ...MODULES.map((m) => ({ roleId: 1, moduleKey: m, canAdd: true, canEdit: true, canDelete: true, canView: true })),
  // Underwriting Clerk — Masters/Underwriting/Certificates/Claims add+edit+view, rest view-only
  ...MODULES.map((m) => {
    const active = ["Masters", "Underwriting", "Certificates", "Claims"].includes(m);
    return { roleId: 2, moduleKey: m, canAdd: active, canEdit: active, canDelete: false, canView: true };
  }),
  // Accounts — Accounts/Reconciliation/Reports full, rest view-only
  ...MODULES.map((m) => {
    const active = ["Accounts", "Reconciliation", "Reports"].includes(m);
    return { roleId: 3, moduleKey: m, canAdd: active, canEdit: active, canDelete: active, canView: true };
  }),
];

export const insurers: Insurer[] = [
  { id: 1, shortName: "INTRA", name: "Intra Africa Assurance Co Ltd", town: "Nairobi", telephone: "020-2222001" },
  { id: 2, shortName: "TAUSI", name: "Tausi Assurance Company Ltd", town: "Nairobi", telephone: "020-2222002" },
  { id: 3, shortName: "GA", name: "GA Insurance Limited", town: "Nairobi", telephone: "020-2222003" },
  { id: 4, shortName: "AIGK", name: "AIG Kenya Insurance Co Ltd", town: "Nairobi", telephone: "020-2222004" },
  { id: 5, shortName: "APA", name: "APA Insurance Ltd", town: "Nairobi", telephone: "020-2222005" },
  { id: 6, shortName: "APOLLO", name: "Apollo Life Assurance Ltd", town: "Nairobi", telephone: "020-2222006" },
  { id: 7, shortName: "CIC", name: "CIC General Insurance Ltd", town: "Nairobi", telephone: "020-2222007" },
  { id: 8, shortName: "CANNON", name: "Cannon Assurance Ltd", town: "Nairobi", telephone: "020-2222008" },
  { id: 9, shortName: "BRITAM", name: "British American Insurance Co Ltd", town: "Nairobi", telephone: "020-2222009" },
  { id: 10, shortName: "BLUESH", name: "Blue Shield Insurance Company Ltd", town: "Nairobi", telephone: "020-2222010" },
  { id: 11, shortName: "AFMER", name: "African Merchant Assurance Co Ltd", town: "Nairobi", telephone: "020-2222011" },
  { id: 12, shortName: "JUBILEE", name: "Jubilee Insurance Company Ltd", town: "Nairobi", telephone: "020-2222012" },
];

export const agents: Agent[] = [
  { id: 1, agentCode: "DIRECT", name: "DIRECT BUSINESS", isDirectBusiness: true },
  { id: 2, agentCode: "AG001", name: "Coastline Agencies Ltd", contactPerson: "Peter Mwangi", telephone: "0722000001" },
  { id: 3, agentCode: "AG002", name: "Riverside Insurance Agents", contactPerson: "Grace Wanjiru", telephone: "0722000002" },
];

export const clients: Client[] = [
  {
    id: 1,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Mr.",
    firstName: "JOHN",
    middleName: "KAMAU",
    lastName: "(MR.)",
    clientName: "JOHN KAMAU (MR.)",
    pin: "P000000000X",
    town: "WESTLANDS",
    poBox: "1645-00606",
    physicalAddress: "P.O. BOX 1645-00606 NAIROBI",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 2,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "ACME MACHINERY & TOOLS LTD",
    pin: "P000000000X",
    town: "INDUSTRIAL AREA",
    poBox: "44210-00100",
    physicalAddress: "ENTERPRISE ROAD, INDUSTRIAL AREA, NAIROBI",
    telephone: "020-5551234",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 3,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Mrs.",
    firstName: "MARY",
    middleName: "ANNE",
    lastName: "WATSON",
    clientName: "MARY ANNE WATSON",
    pin: "P000000000X",
    town: "PARKLANDS",
    poBox: "6210-00100",
    physicalAddress: "P.O. BOX 6210-00100 NAIROBI",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 4,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "SUMMIT METAL LTD",
    pin: "P000000000X",
    town: "NAIROBI",
    poBox: "12345-00100",
    physicalAddress: "MOMBASA ROAD, NAIROBI",
    telephone: "020-5559876",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 5,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "DATASYNC LIMITED",
    pin: "P000000000X",
    town: "WESTLANDS",
    poBox: "8442-00100",
    physicalAddress: "MUTHITHI ROAD, WESTLANDS, NAIROBI",
    telephone: "020-4443322",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 6,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "RIDGEWAY BUILDING & CONSTRUCTION",
    pin: "P000000000X",
    town: "NAIROBI",
    poBox: "9981-00100",
    physicalAddress: "NGONG ROAD, NAIROBI",
    telephone: "020-3332211",
    isInactive: false,
  },
  {
    id: 7,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "HORIZON EXPERIENCE LIMITED",
    pin: "P000000000X",
    town: "KILIMANI",
    poBox: "5521-00100",
    physicalAddress: "ARGWINGS KODHEK ROAD, KILIMANI, NAIROBI",
    telephone: "020-2221100",
    isInactive: false,
  },
  {
    id: 8,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Mr.",
    firstName: "PETER",
    middleName: "MWANGI",
    lastName: "(MR.)",
    clientName: "PETER MWANGI (MR.)",
    pin: "P000000000X",
    town: "KAREN",
    poBox: "77210-00100",
    physicalAddress: "P.O. BOX 77210-00100 NAIROBI",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 9,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "HIGHLAND LOGISTICS LTD",
    pin: "P000000000X",
    town: "NAKURU",
    poBox: "2210-20100",
    physicalAddress: "NAKURU-NAIROBI HIGHWAY, NAKURU",
    telephone: "051-2223344",
    isInactive: false,
  },
  {
    id: 10,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Ms.",
    firstName: "GRACE",
    middleName: "ACHIENG",
    lastName: "(MS.)",
    clientName: "GRACE ACHIENG (MS.)",
    pin: "P000000000X",
    town: "LAVINGTON",
    poBox: "33210-00100",
    physicalAddress: "P.O. BOX 33210-00100 NAIROBI",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 11,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "MERIDIAN EXPORTS CO LTD",
    pin: "P000000000X",
    town: "MOMBASA",
    poBox: "8821-80100",
    physicalAddress: "PORT REITZ ROAD, MOMBASA",
    telephone: "041-2223344",
    isInactive: false,
  },
  {
    id: 12,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Mr.",
    firstName: "DANIEL",
    middleName: "KIPROP",
    lastName: "(MR.)",
    clientName: "DANIEL KIPROP (MR.)",
    pin: "P000000000X",
    town: "ELDORET",
    poBox: "1120-30100",
    physicalAddress: "P.O. BOX 1120-30100 ELDORET",
    email: "client@example.com",
    isInactive: false,
  },
  {
    id: 13,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "PARKVIEW HOTELS GROUP LTD",
    pin: "P000000000X",
    town: "KISUMU",
    poBox: "441-40100",
    physicalAddress: "PARKVIEW DRIVE, KISUMU",
    telephone: "057-2223344",
    isInactive: true,
    reasonForInactive: "Account dormant since 2024 renewal lapse",
  },
  {
    id: 14,
    category: "Company",
    clientGroup: "Sundry Debtors",
    clientName: "COASTAL SHIPPING AGENCIES LTD",
    pin: "P000000000X",
    town: "MOMBASA",
    poBox: "3321-80100",
    physicalAddress: "MOI AVENUE, MOMBASA",
    telephone: "041-3334455",
    isInactive: false,
  },
  {
    id: 15,
    category: "Individual",
    clientGroup: "Sundry Debtors",
    title: "Mrs.",
    firstName: "SARAH",
    middleName: "NJERI",
    lastName: "(MRS.)",
    clientName: "SARAH NJERI (MRS.)",
    pin: "P000000000X",
    town: "THIKA",
    poBox: "221-01000",
    physicalAddress: "P.O. BOX 221-01000 THIKA",
    email: "client@example.com",
    isInactive: false,
  },
];

// business_line ids: 1 Motor, 2 Marine, 3 Medical, 4 Miscellaneous
export const riskClasses: RiskClass[] = [
  { riskCode: 4, shortName: "ALLR", description: "ALL RISKS", businessLine: "Miscellaneous", category: "Property", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 5, shortName: "COMM", description: "MOTOR COMMERCIAL", businessLine: "Motor", category: "Motor", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "Motor" },
  { riskCode: 8, shortName: "MOTO", description: "MOTOR PRIVATE (COMP)", businessLine: "Motor", category: "Motor", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "Motor" },
  { riskCode: 9, shortName: "MOTC", description: "MOTOR PRIVATE (TPO)", businessLine: "Motor", category: "Motor", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "Motor" },
  { riskCode: 11, shortName: "MCYC", description: "MOTOR CYCLE", businessLine: "Motor", category: "Motor", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "Motor" },
  { riskCode: 14, shortName: "MARN", description: "MARINE CARGO", businessLine: "Miscellaneous", category: "Marine", isBinder: false, isInactive: false, brokerCommRate: 12.5, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 15, shortName: "MARH", description: "MARINE HULL", businessLine: "Miscellaneous", category: "Marine", isBinder: false, isInactive: false, brokerCommRate: 12.5, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 18, shortName: "FIRE", description: "FIRE & ALLIED PERILS", businessLine: "Miscellaneous", category: "Property", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 21, shortName: "BURG", description: "BURGLARY & HOLD-UP", businessLine: "Miscellaneous", category: "Property", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 25, shortName: "WIBA", description: "WORKMEN'S COMPENSATION (WIBA)", businessLine: "Miscellaneous", category: "Liability", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 10, binderCommRate: 0, renewalLetterFormat: "PersonalAccident" },
  { riskCode: 28, shortName: "GPA", description: "GROUP PERSONAL ACCIDENT", businessLine: "Miscellaneous", category: "Personal Accident", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 15, binderCommRate: 0, renewalLetterFormat: "PersonalAccident" },
  { riskCode: 31, shortName: "CIT", description: "CASH IN TRANSIT", businessLine: "Miscellaneous", category: "Financial", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 33, shortName: "FIDG", description: "FIDELITY GUARANTEE", businessLine: "Miscellaneous", category: "Financial", isBinder: false, isInactive: false, brokerCommRate: 10, agencyCommRate: 0, directCommRate: 12.5, binderCommRate: 0, renewalLetterFormat: "DomesticPackage" },
  { riskCode: 40, shortName: "MED", description: "MEDICAL IN/OUT PATIENT", businessLine: "Medical", category: "Medical", isBinder: false, isInactive: false, brokerCommRate: 7.5, agencyCommRate: 0, directCommRate: 10, binderCommRate: 0, renewalLetterFormat: "ClubMans" },
  { riskCode: 49, shortName: "ALLR", description: "ALL RISKS", businessLine: "Miscellaneous", category: "", isBinder: false, isInactive: true, brokerCommRate: 0, agencyCommRate: 0, directCommRate: 0, binderCommRate: 0 },
];

export const premiumScheduleCharges: PremiumScheduleCharge[] = [
  { riskCode: 8, chargeType: "Basic Premium", ratePct: 4.5, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 8, chargeType: "No Claim Discount", ratePct: -10, isRenewable: true, isProrate: false, sortOrder: 2 },
  { riskCode: 8, chargeType: "Political & Terrorism", ratePct: 0.25, isRenewable: true, isProrate: true, sortOrder: 3 },
  { riskCode: 8, chargeType: "Riot & Strike", ratePct: 0.1, isRenewable: true, isProrate: true, sortOrder: 4 },
  { riskCode: 8, chargeType: "S.R.C.C./War", ratePct: 0.1, isRenewable: true, isProrate: true, sortOrder: 5 },
  { riskCode: 8, chargeType: "Windscreen", ratePct: 0, minimumPremium: 1500, isRenewable: true, isProrate: false, sortOrder: 6 },
  { riskCode: 8, chargeType: "Radio Cassette", ratePct: 0, minimumPremium: 1000, isRenewable: true, isProrate: false, sortOrder: 7 },
  { riskCode: 5, chargeType: "Basic Premium", ratePct: 5.5, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 5, chargeType: "No Claim Discount", ratePct: -5, isRenewable: true, isProrate: false, sortOrder: 2 },
  { riskCode: 5, chargeType: "S.R.C.C./War", ratePct: 0.1, isRenewable: true, isProrate: true, sortOrder: 3 },
  { riskCode: 4, chargeType: "Basic Premium", ratePct: 2.5, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 4, chargeType: "Special Perils", ratePct: 0.15, isRenewable: true, isProrate: true, sortOrder: 2 },
  { riskCode: 14, chargeType: "Basic Premium", ratePct: 1.5, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 18, chargeType: "Basic Premium", ratePct: 0.35, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 18, chargeType: "Special Perils", ratePct: 0.1, isRenewable: true, isProrate: true, sortOrder: 2 },
  { riskCode: 21, chargeType: "Basic Premium", ratePct: 0.4, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 25, chargeType: "Basic Premium", ratePct: 2.0, isRenewable: true, isProrate: true, sortOrder: 1 },
  { riskCode: 28, chargeType: "Basic Premium", ratePct: 0.3, minimumPremium: 500, isRenewable: true, isProrate: false, sortOrder: 1 },
];

export const riskClauses: RiskClause[] = [
  { clauseCode: 1, riskCode: 4, clauseName: "Reinstatement of loss clause" },
  { clauseCode: 2, riskCode: 4, clauseName: "Other Contents (Kshs.100,000/=)" },
  { clauseCode: 3, riskCode: 4, clauseName: "Earth Quake Excess: 5% Of Sum" },
  { clauseCode: 4, riskCode: 8, clauseName: "No Claim Discount protected up to 2 claims" },
  { clauseCode: 5, riskCode: 8, clauseName: "Excess Protector Clause" },
  { clauseCode: 6, riskCode: 5, clauseName: "Towing charges up to Kshs. 20,000/=" },
  { clauseCode: 7, riskCode: 5, clauseName: "TPPD limit Kshs. 20,000,000/=" },
];

export const coverTypes: CoverType[] = [
  { id: 1, name: "Comprehensive", businessLine: "Motor" },
  { id: 2, name: "Third Party Only", businessLine: "Motor" },
  { id: 3, name: "Fire & Theft", businessLine: "Motor" },
  { id: 4, name: "Marine Cargo", businessLine: "Miscellaneous" },
  { id: 5, name: "Marine Hull", businessLine: "Miscellaneous" },
  { id: 6, name: "Medical In-Patient", businessLine: "Medical" },
  { id: 7, name: "Medical Out-Patient", businessLine: "Medical" },
  { id: 8, name: "All Risks Cover", businessLine: "Miscellaneous" },
  { id: 9, name: "Fire & Allied Perils Cover", businessLine: "Miscellaneous" },
];

export const policyStatuses: PolicyStatus[] = [
  { id: 1, name: "Current" },
  { id: 2, name: "Cancelled" },
  { id: 3, name: "Lapsed" },
  { id: 4, name: "Endorsement" },
  { id: 5, name: "File Closed As No Claim" },
];

export const vehicleMakes: VehicleMake[] = [
  { id: 1, name: "Toyota" },
  { id: 2, name: "Nissan" },
  { id: 3, name: "Isuzu" },
  { id: 4, name: "Mercedes Benz" },
  { id: 5, name: "Mitsubishi" },
  { id: 6, name: "Subaru" },
  { id: 7, name: "BMW" },
  { id: 8, name: "Land Rover" },
];

export const vehicleBodies: VehicleBody[] = [
  { id: 1, name: "Saloon" },
  { id: 2, name: "Station Wagon" },
  { id: 3, name: "Pick Up" },
  { id: 4, name: "Lorry" },
  { id: 5, name: "Motor Cycle" },
  { id: 6, name: "Bus" },
];

export const documents: Document[] = [
  { id: 1, name: "Copy of driving licence" },
  { id: 2, name: "Copy of log book" },
  { id: 3, name: "Police abstract report" },
  { id: 4, name: "Bank statements" },
  { id: 5, name: "Certificate of incorporation" },
  { id: 6, name: "Valuation report" },
  { id: 7, name: "Repair quotation" },
];

export const lossAdjusters: LossAdjuster[] = [
  { id: 1, name: "Sedgwick Kenya Ltd" },
  { id: 2, name: "Cunningham Lindsey Kenya" },
];

export const garages: Garage[] = [
  { id: 1, name: "CMC Motors Group" },
  { id: 2, name: "Toyota Kenya Ltd" },
];

export const claimCategories: ClaimCategory[] = [
  { id: 1, name: "Motor Own Damage" },
  { id: 2, name: "Motor Theft" },
  { id: 3, name: "Motor Third Party" },
  { id: 4, name: "Motor Radio Cassette" },
  { id: 5, name: "Fidelity Guarantee" },
  { id: 6, name: "Cash In Transit" },
  { id: 7, name: "Domestic Package" },
  { id: 8, name: "Fire" },
  { id: 9, name: "Marine" },
  { id: 10, name: "Workmen's Compensation" },
  { id: 11, name: "Medical" },
];

// ---------------------------------------------------------------------
// Transactional demo data — policies, debit notes, claims
// ---------------------------------------------------------------------

export const policies: Policy[] = [
  {
    id: 1,
    fileRefNo: "26/02/IMG/070/PC/28364",
    policyNo: "24/02/IMG/070/PC/28364",
    businessLine: "Motor",
    clientId: 2,
    insuredName: "ACME MACHINERY & TOOLS LTD",
    agentId: 1,
    riskCode: 8,
    coverTypeId: 1,
    insurerId: 1,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-07-01",
    expiryDate: "2026-06-30",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 2,
    fileRefNo: "T.B.A - SUMMIT",
    policyNo: "P/2026/100/ALLR/001/0451",
    businessLine: "Miscellaneous",
    clientId: 4,
    insuredName: "SUMMIT METAL LTD",
    agentId: 1,
    riskCode: 4,
    coverTypeId: 8,
    insurerId: 3,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-11-01",
    expiryDate: "2026-10-31",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 3,
    fileRefNo: "ALL RISKS - MARY",
    policyNo: "P/2026/100/ALLR/002/0452",
    businessLine: "Miscellaneous",
    clientId: 3,
    insuredName: "MARY ANNE WATSON",
    agentId: 2,
    riskCode: 4,
    coverTypeId: 8,
    insurerId: 5,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2026-02-15",
    expiryDate: "2027-02-14",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 4,
    fileRefNo: "26/01/IMG/070/MC/19204",
    policyNo: "24/01/IMG/070/MC/19204",
    businessLine: "Motor",
    clientId: 5,
    insuredName: "DATASYNC LIMITED",
    agentId: 1,
    riskCode: 5,
    coverTypeId: 1,
    insurerId: 3,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-09-01",
    expiryDate: "2026-08-31",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 5,
    fileRefNo: "26/03/IMG/070/PC/30877",
    policyNo: "24/03/IMG/070/PC/30877",
    businessLine: "Motor",
    clientId: 6,
    insuredName: "RIDGEWAY BUILDING & CONSTRUCTION",
    agentId: 1,
    riskCode: 8,
    coverTypeId: 1,
    insurerId: 7,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-05-10",
    expiryDate: "2026-05-09",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 6,
    fileRefNo: "MED/2026/HORIZON/001",
    policyNo: "MED/2026/HORIZON/001",
    businessLine: "Medical",
    clientId: 7,
    insuredName: "HORIZON EXPERIENCE LIMITED",
    agentId: 3,
    riskCode: 40,
    coverTypeId: 6,
    insurerId: 12,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-12-01",
    expiryDate: "2026-11-30",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 7,
    fileRefNo: "MCN-65449",
    policyNo: "MCN 65449",
    businessLine: "Marine",
    clientId: 11,
    insuredName: "MERIDIAN EXPORTS CO LTD",
    agentId: 1,
    riskCode: 14,
    coverTypeId: 4,
    insurerId: 2,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2026-01-20",
    expiryDate: "2027-01-19",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
  {
    id: 8,
    fileRefNo: "WIBA/2026/HORIZON/001",
    policyNo: "WIBA/2026/HORIZON/001",
    businessLine: "Miscellaneous",
    clientId: 7,
    insuredName: "HORIZON EXPERIENCE LIMITED",
    agentId: 3,
    riskCode: 25,
    coverTypeId: 9,
    insurerId: 12,
    branchId: 1,
    policyStatusId: 1,
    commencementDate: "2025-12-01",
    expiryDate: "2026-11-30",
    isCancelled: false,
    isRenewable: true,
    calcProrata: true,
  },
];

export const motorPolicyDetails: MotorPolicyDetails[] = [
  { policyId: 1, vehicleRegNo: "KAA 101A", vehicleMakeId: 3, vehicleBodyId: 4, chassisNo: "JALFR22G7L7000123", engineNo: "4JJ1-123456", yearOfManufacture: 2021, seatingCapacity: 3 },
  { policyId: 4, vehicleRegNo: "KAB 202B", vehicleMakeId: 1, vehicleBodyId: 3, chassisNo: "JTFHS05P800123456", engineNo: "1KD-987654", yearOfManufacture: 2022, seatingCapacity: 5 },
  { policyId: 5, vehicleRegNo: "KAE 505E", vehicleMakeId: 3, vehicleBodyId: 4, chassisNo: "JALFR22G7L7000456", engineNo: "4JJ1-456789", yearOfManufacture: 2020, seatingCapacity: 3 },
];

// v2: policy_transactions — one active transaction per seeded policy. Policy 1
// is a Renewal (matches debit note 93195); the rest are New. Policies 1 & 2 are
// posted to accounting; the others are unposted so the Tally-sync view has work.
export const policyTransactions: PolicyTransaction[] = [
  { id: 1, policyId: 1, txnType: "Renewal", lifecycleStatus: "active", transactionDate: "2026-06-24", commencementDate: "2026-07-01", expiryDate: "2027-06-30", currency: "KES", exchangeRate: 1, grossPremium: 26250, brokerCommAmt: 2625, agentCommAmt: 0, netPayable: 26408.13, passedToAccounting: true },
  { id: 2, policyId: 2, txnType: "New", lifecycleStatus: "active", transactionDate: "2026-06-20", commencementDate: "2025-11-01", expiryDate: "2026-10-31", currency: "KES", exchangeRate: 1, grossPremium: 30000, brokerCommAmt: 3000, agentCommAmt: 0, netPayable: 30175, passedToAccounting: true },
  { id: 3, policyId: 3, txnType: "New", lifecycleStatus: "active", transactionDate: "2026-02-15", commencementDate: "2026-02-15", expiryDate: "2027-02-14", currency: "KES", exchangeRate: 1, grossPremium: 4375, brokerCommAmt: 437.5, agentCommAmt: 0, netPayable: 4375, passedToAccounting: false },
  { id: 4, policyId: 4, txnType: "New", lifecycleStatus: "active", transactionDate: "2025-09-01", commencementDate: "2025-09-01", expiryDate: "2026-08-31", currency: "KES", exchangeRate: 1, grossPremium: 108900, brokerCommAmt: 10890, agentCommAmt: 0, netPayable: 108900, passedToAccounting: false },
  { id: 5, policyId: 5, txnType: "New", lifecycleStatus: "active", transactionDate: "2025-05-10", commencementDate: "2025-05-10", expiryDate: "2026-05-09", currency: "KES", exchangeRate: 1, grossPremium: 129600, brokerCommAmt: 12960, agentCommAmt: 0, netPayable: 129600, passedToAccounting: false },
  { id: 6, policyId: 6, txnType: "New", lifecycleStatus: "active", transactionDate: "2025-12-01", commencementDate: "2025-12-01", expiryDate: "2026-11-30", currency: "KES", exchangeRate: 1, grossPremium: 95000, brokerCommAmt: 7125, agentCommAmt: 0, netPayable: 95000, passedToAccounting: false },
  { id: 7, policyId: 7, txnType: "New", lifecycleStatus: "active", transactionDate: "2026-01-20", commencementDate: "2026-01-20", expiryDate: "2027-01-19", currency: "KES", exchangeRate: 1, grossPremium: 67500, brokerCommAmt: 8437.5, agentCommAmt: 0, netPayable: 67500, passedToAccounting: false },
  { id: 8, policyId: 8, txnType: "New", lifecycleStatus: "active", transactionDate: "2025-12-01", commencementDate: "2025-12-01", expiryDate: "2026-11-30", currency: "KES", exchangeRate: 1, grossPremium: 60000, brokerCommAmt: 6000, agentCommAmt: 0, netPayable: 60000, passedToAccounting: false },
];

export const subPolicies: SubPolicy[] = [
  { id: 1, policyId: 1, policyTransactionId: 1, subPolicyName: "KAA 101A", newSumInsured: 2650000, basicPremiumRate: 4.5, grossPremium: 26250, otherCharges: 0, totalDue: 28250, isWrittenOff: false },
  { id: 2, policyId: 2, policyTransactionId: 2, subPolicyName: "AR-45979", newSumInsured: 1200000, basicPremiumRate: 2.5, grossPremium: 30000, otherCharges: 0, totalDue: 30000, isWrittenOff: false },
  { id: 3, policyId: 7, policyTransactionId: 7, subPolicyName: "MCN-65449", newSumInsured: 4500000, basicPremiumRate: 1.5, grossPremium: 67500, otherCharges: 0, totalDue: 67500, isWrittenOff: false },
  { id: 4, policyId: 3, policyTransactionId: 3, subPolicyName: "ALLR-MARY", newSumInsured: 175000, basicPremiumRate: 2.5, grossPremium: 4375, otherCharges: 0, totalDue: 4375, isWrittenOff: false },
  { id: 5, policyId: 4, policyTransactionId: 4, subPolicyName: "KAC 303C", newSumInsured: 2200000, basicPremiumRate: 4.95, grossPremium: 108900, otherCharges: 0, totalDue: 108900, isWrittenOff: false },
  { id: 6, policyId: 5, policyTransactionId: 5, subPolicyName: "KAD 404D", newSumInsured: 3200000, basicPremiumRate: 4.05, grossPremium: 129600, otherCharges: 0, totalDue: 129600, isWrittenOff: false },
  { id: 7, policyId: 6, policyTransactionId: 6, subPolicyName: "Group Medical Scheme", newSumInsured: 1000000, grossPremium: 95000, otherCharges: 0, totalDue: 95000, isWrittenOff: false },
  { id: 8, policyId: 8, policyTransactionId: 8, subPolicyName: "WIBA Cover — Staff", newSumInsured: 3000000, basicPremiumRate: 2.0, grossPremium: 60000, otherCharges: 0, totalDue: 60000, isWrittenOff: false },
];

export const debitNotes: DebitNote[] = [
  {
    id: 1,
    dnNo: 93195,
    policyId: 1,
    policyTransactionId: 1,
    transactionDate: "2026-06-24",
    effFromDate: "2026-07-01",
    businessType: "Renewal",
    commencementDate: "2026-07-01",
    expiryDate: "2027-06-30",
    renewalFrom: "2026-07-01",
    renewalTo: "2027-06-30",
    days: 365,
    currency: "KSHS",
    isFinanced: false,
    grossPremium: 26250,
    trainingLevyRate: 0.2,
    trainingLevyAmt: 52.5,
    pcfRate: 0.25,
    pcfAmt: 65.63,
    stampDuty: 40,
    otherCharge: 0,
    totalDue: 26408.13,
    brokerCommRate: 10,
    brokerCommAmt: 2625,
    agentCommRate: 0,
    agentCommAmt: 0,
    printProrataFlag: true,
    printPreprintedFlag: true,
    premiumLines: [
      { chargeType: "Basic Premium", ratePct: 4.5, sumInsured: 2650000, premium: 26250, comment: "Fixed" },
      { chargeType: "No Claim Discount", ratePct: -10, sumInsured: 0, premium: -2625, comment: "Optional" },
    ],
  },
  {
    id: 2,
    dnNo: 93506,
    policyId: 2,
    policyTransactionId: 2,
    transactionDate: "2026-06-20",
    effFromDate: "2025-11-01",
    businessType: "New",
    commencementDate: "2025-11-01",
    expiryDate: "2026-10-31",
    days: 365,
    currency: "KSHS",
    isFinanced: false,
    grossPremium: 30000,
    trainingLevyRate: 0.2,
    trainingLevyAmt: 60,
    pcfRate: 0.25,
    pcfAmt: 75,
    stampDuty: 40,
    otherCharge: 0,
    totalDue: 30175,
    brokerCommRate: 10,
    brokerCommAmt: 3000,
    agentCommRate: 0,
    agentCommAmt: 0,
    printProrataFlag: false,
    printPreprintedFlag: true,
    premiumLines: [{ chargeType: "Basic Premium", ratePct: 2.5, sumInsured: 1200000, premium: 30000, comment: "Fixed" }],
  },
];

export const riskNotes: RiskNote[] = [
  { id: 1, riskNoteNo: 93195, debitNoteId: 1, policyId: 1, isRenewal: true, issueDate: "2026-06-24", totalPremiumDue: 26408.13 },
  { id: 2, riskNoteNo: 93506, debitNoteId: 2, policyId: 2, isRenewal: false, issueDate: "2026-06-20", totalPremiumDue: 30175 },
  { id: 3, riskNoteNo: 87866, debitNoteId: 1, policyId: 1, isRenewal: false, issueDate: "2025-07-01", totalPremiumDue: 35971 },
];

// ---------------------------------------------------------------------
// Claims — 9 claims spanning years on the Datasync motor policy, plus a
// spread across Marine/Misc/WIBA so every registration screen has data.
// ---------------------------------------------------------------------

export const claims: Claim[] = [
  { id: 1, brokerClaimNo: "IIB/MOT/2016/0021", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 1, transactionDate: "2016-03-12", sumInsured: 2200000, claimedAmount: 180000, settledAmount: 165000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 2, brokerClaimNo: "IIB/MOT/2018/0087", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 3, transactionDate: "2018-07-04", sumInsured: 2300000, claimedAmount: 45000, settledAmount: 45000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 3, brokerClaimNo: "IIB/MOT/2019/0140", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 1, transactionDate: "2019-11-22", sumInsured: 2300000, claimedAmount: 92000, settledAmount: 92000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Credit Note" },
  { id: 4, brokerClaimNo: "IIB/MOT/2020/0202", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 3, transactionDate: "2020-02-18", sumInsured: 2350000, claimedAmount: 28000, settledAmount: 28000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 5, brokerClaimNo: "IIB/MOT/2021/0311", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 1, transactionDate: "2021-09-09", sumInsured: 2350000, claimedAmount: 310000, settledAmount: 280000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 6, brokerClaimNo: "IIB/MOT/2022/0405", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 2, transactionDate: "2022-04-30", sumInsured: 2400000, claimedAmount: 2400000, settledAmount: 2200000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 7, brokerClaimNo: "IIB/MOT/2023/0522", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 3, transactionDate: "2023-06-14", sumInsured: 2100000, claimedAmount: 61000, settledAmount: 61000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 8, brokerClaimNo: "IIB/MOT/2025/0633", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 1, transactionDate: "2025-01-05", sumInsured: 2150000, claimedAmount: 155000, settledAmount: 155000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Cheque" },
  { id: 9, brokerClaimNo: "IIB/MOT/2026/0708", policyId: 4, businessLine: "Motor", clientId: 5, insurerId: 3, riskCode: 5, claimCategoryId: 1, transactionDate: "2026-05-30", sumInsured: 2200000, claimedAmount: 88000, claimStatus: "Pending", dischargeVoucherAwaited: true },
  { id: 10, brokerClaimNo: "IIB/MAR/2026/0091", policyId: 7, businessLine: "Miscellaneous", clientId: 11, insurerId: 2, riskCode: 14, claimCategoryId: 9, transactionDate: "2026-03-18", sumInsured: 4500000, claimedAmount: 210000, claimStatus: "Under Review", dischargeVoucherAwaited: true },
  { id: 11, brokerClaimNo: "IIB/MSC/2026/0057", policyId: 2, businessLine: "Miscellaneous", clientId: 4, insurerId: 3, riskCode: 4, claimCategoryId: 8, transactionDate: "2026-04-02", sumInsured: 1200000, claimedAmount: 75000, settledAmount: 75000, claimStatus: "Settled", dischargeVoucherAwaited: false, settlementMode: "Credit Note" },
  { id: 12, brokerClaimNo: "IIB/WIBA/2026/0014", policyId: 8, businessLine: "Miscellaneous", clientId: 7, insurerId: 12, riskCode: 25, claimCategoryId: 10, transactionDate: "2026-05-11", sumInsured: 500000, claimedAmount: 62000, claimStatus: "Pending", dischargeVoucherAwaited: false },
  { id: 13, brokerClaimNo: "IIB/MED/2026/0019", policyId: 6, businessLine: "Medical", clientId: 7, insurerId: 12, riskCode: 40, claimCategoryId: 11, transactionDate: "2026-06-02", sumInsured: 1000000, claimedAmount: 48000, claimStatus: "Pending", dischargeVoucherAwaited: true },
];

export const motorClaimDetails: MotorClaimDetails[] = [
  { claimId: 1, vehicleRegNo: "KAB 202B", isWrittenOff: false, isTheft: false, dateOfLoss: "2016-03-10", dateReportedBroker: "2016-03-12", lossAdjusterId: 1, policeStation: "Industrial Area Police Station", garageId: 1, excessAmount: 10000 },
  { claimId: 6, vehicleRegNo: "KAB 202B", isWrittenOff: false, isTheft: true, dateOfLoss: "2022-04-28", dateReportedBroker: "2022-04-30", lossAdjusterId: 2, policeStation: "Kilimani Police Station", excessAmount: 25000 },
  { claimId: 9, vehicleRegNo: "KAB 202B", isWrittenOff: false, isTheft: false, dateOfLoss: "2026-05-28", dateReportedBroker: "2026-05-30", lossAdjusterId: 1, policeStation: "Industrial Area Police Station", garageId: 2, excessAmount: 15000 },
];

export const marineClaimDetails: MarineClaimDetails[] = [
  { claimId: 10, subPolicyId: 3, reportedTo: "GA Insurance Limited", dateReported: "2026-03-18", actionTaken: "Loss adjuster appointed", status: "Under Review", policyPremium: 67500, premiumPaid: 67500, premiumOutstanding: 0 },
];

export const miscClaimDetails: MiscClaimDetails[] = [
  { claimId: 11, dateOfLoss: "2026-03-30", dateReportedBroker: "2026-04-02", lossAdjusterId: 1, whereLossOccurred: "Summit Metal warehouse, Mombasa Road", howLossOccurred: "Fire outbreak in storage area", status: "Settled" },
];

export const wibaClaimDetails: WibaClaimDetails[] = [
  { claimId: 12, injuryTo: "Employee - warehouse assistant", dateOfInjury: "2026-05-09", medicalAmount: 22000, wcAmount: 40000, caseNo: "WIBA/2026/0014" },
];

export const medicalClaimDetails: MedicalClaimDetails[] = [
  { claimId: 13, patientName: "Horizon Experience Limited — Staff Member", hospitalName: "Nairobi Hospital", diagnosis: "In-patient treatment", admissionDate: "2026-05-30", dischargeDate: "2026-06-02", status: "Pending" },
];

export const claimDocumentChecks: ClaimDocumentCheck[] = [
  { claimId: 9, documentId: 1, isReceived: true, receiptDate: "2026-05-30" },
  { claimId: 9, documentId: 2, isReceived: true, receiptDate: "2026-05-30" },
  { claimId: 9, documentId: 3, isReceived: false },
  { claimId: 9, documentId: 7, isReceived: false },
];

export const claimCommunications: ClaimCommunication[] = [
  {
    id: 1,
    claimId: 9,
    ourLetterRefNo: "IIB/2026/7085",
    letterDate: "2026-05-31",
    communicationTo: "Insurer",
    subject: "Notification of Motor Vehicle Accident - KAB 202B",
    letterDetails:
      "We write to notify you of a motor accident involving the above vehicle on 28-05-2026. Please find enclosed the police abstract and repair quotation for your review and approval.",
    ccDetails: "Client - Datasync Limited",
    preparedBy: "Administrator",
  },
];

// ---------------------------------------------------------------------
// Accounting / General Ledger seed
// Control accounts (ids 1–5), then a ledger auto-created per client
// (ids 100+clientId), per insurer (ids 200+insurerId), per agent (ids 300+id).
// ---------------------------------------------------------------------

const controlLedgers: LedgerAccount[] = [
  { id: 1, name: "Commission Income", accountNo: "4000", ledgerGroup: "Income", isBank: false, isActive: true },
  { id: 2, name: "Statutory Levies Control (PCF / Training Levy / Stamp)", accountNo: "2200", ledgerGroup: "Statutory", isBank: false, isActive: true },
  { id: 3, name: "Equity Bank — Current A/C", accountNo: "1000", ledgerGroup: "Bank", isBank: true, isActive: true },
  { id: 4, name: "Cash In Hand", accountNo: "1010", ledgerGroup: "Bank", isBank: true, isActive: true },
  { id: 5, name: "KCB Bank — Collections A/C", accountNo: "1001", ledgerGroup: "Bank", isBank: true, isActive: true },
];

export const ledgerAccounts: LedgerAccount[] = [
  ...controlLedgers,
  ...clients.map((c) => ({
    id: 100 + c.id,
    name: c.ledgerName || c.clientName,
    accountNo: `DR-${String(c.id).padStart(4, "0")}`,
    ledgerGroup: "Sundry Debtors",
    partyKind: "client" as const,
    partyId: c.id,
    isBank: false,
    isActive: !c.isInactive,
  })),
  ...insurers.map((i) => ({
    id: 200 + i.id,
    name: i.ledgerName || i.name,
    accountNo: `CR-${String(i.id).padStart(4, "0")}`,
    ledgerGroup: "Sundry Creditors",
    partyKind: "insurer" as const,
    partyId: i.id,
    isBank: false,
    isActive: true,
  })),
  ...agents
    .filter((a) => !a.isDirectBusiness)
    .map((a) => ({
      id: 300 + a.id,
      name: a.name,
      accountNo: `AG-${String(a.id).padStart(4, "0")}`,
      ledgerGroup: "Sundry Creditors",
      partyKind: "agent" as const,
      partyId: a.id,
      isBank: false,
      isActive: true,
    })),
];

// Journals for the two posted transactions (policies 1 & 2). Balanced double entry:
// client debtor Dr (gross+levies); insurer creditor Cr (gross−commission);
// commission income Cr; statutory levies Cr.
export const journals: Journal[] = [
  {
    id: 1,
    journalNo: "JV-2026-00001",
    journalDate: "2026-06-24",
    narration: "Premium Renewal — 24/02/IMG/070/PC/28364",
    policyTransactionId: 1,
    lines: [
      { ledgerAccountId: 102, side: "debit", amount: 26408.13 }, // client 2 debtor (gross 26250 + levies 158.13)
      { ledgerAccountId: 201, side: "credit", amount: 23625 }, // insurer 1 creditor (gross − commission)
      { ledgerAccountId: 1, side: "credit", amount: 2625 }, // commission income
      { ledgerAccountId: 2, side: "credit", amount: 158.13 }, // statutory levies
    ],
  },
  {
    id: 2,
    journalNo: "JV-2026-00002",
    journalDate: "2026-06-20",
    narration: "Premium New — P/2026/100/ALLR/001/0451",
    policyTransactionId: 2,
    lines: [
      { ledgerAccountId: 104, side: "debit", amount: 30175 }, // client 4 debtor (gross 30000 + levies 175)
      { ledgerAccountId: 203, side: "credit", amount: 27000 }, // insurer 3 creditor
      { ledgerAccountId: 1, side: "credit", amount: 3000 }, // commission income
      { ledgerAccountId: 2, side: "credit", amount: 175 }, // statutory levies
    ],
  },
];

export const bills: Bill[] = [
  { id: 1, billNo: "BILL-2026-0001", billDate: "2026-06-24", ledgerAccountId: 102, policyTransactionId: 1, amount: 26408.13, amountAllocated: 26408.13 },
  { id: 2, billNo: "BILL-2026-0002", billDate: "2026-06-20", ledgerAccountId: 104, policyTransactionId: 2, amount: 30175, amountAllocated: 0 },
];

export const receipts: Receipt[] = [
  { id: 1, receiptNo: "RCT-2026-0001", receiptDate: "2026-06-28", payerLedgerId: 102, bankLedgerId: 3, paymentMode: "Cheque", chequeNo: "001245", amount: 26408.13 },
];

export const billAllocations: BillAllocation[] = [
  { id: 1, billId: 1, receiptId: 1, amount: 26408.13, allocatedOn: "2026-06-28" },
];

export const dayClosings: import("@/lib/types").DayClosing[] = [];

// Recovery & salvage seed — against the theft/write-off claim (id 6) and a
// motor own-damage claim (id 1).
export const thirdPartyRecoveries: import("@/lib/types").ThirdPartyRecovery[] = [
  { id: 1, claimId: 1, thirdParty: "M/s Highland Logistics (at-fault driver)", amountClaimed: 165000, amountRecovered: 120000, status: "In Progress" },
  { id: 2, claimId: 4, thirdParty: "Third-party motorist — KAF 606F", amountClaimed: 28000, amountRecovered: 28000, status: "Recovered" },
];

export const salvageValuations: import("@/lib/types").SalvageValuation[] = [
  {
    id: 1,
    claimId: 6,
    itemDescription: "Recovered theft vehicle KAB 202B (accident-damaged)",
    requestDate: "2022-06-15",
    winningBidder: "Auto Salvage Dealers Ltd",
    winningBid: 480000,
    bidders: [
      { bidder: "Auto Salvage Dealers Ltd", bid: 480000 },
      { bidder: "Nairobi Motor Spares", bid: 455000 },
      { bidder: "Coast Auto Recyclers", bid: 430000 },
    ],
  },
];

// Motor certificate seed — issued against motor sub-policies (KAA 101A on
// policy 1, KAD 404D on policy 5). One printed, one issued-not-printed.
export const motorCertificates: import("@/lib/types").MotorCertificate[] = [
  { id: 1, subPolicyId: 1, certificateNo: "AKI/2026/0928364", certificateType: "A", issuedOn: "2026-07-01", validFrom: "2026-07-01", validTo: "2027-06-30", isPrinted: true, isCancelled: false },
  { id: 2, subPolicyId: 6, certificateNo: "AKI/2026/0930877", certificateType: "A", issuedOn: "2025-05-10", validFrom: "2025-05-10", validTo: "2026-05-09", isPrinted: false, isCancelled: false },
];

// Coinsurance seed — Marine policy transaction 7 (Meridian Exports) is
// co-insured 60/40 between Tausi (leader) and GA. Its claim (id 10) splits the
// same way.
export const policyCoinsurers: import("@/lib/types").PolicyCoinsurer[] = [
  { id: 1, policyTransactionId: 7, insurerId: 2, sharePct: 60, isLeader: true, premiumShare: 40500 },
  { id: 2, policyTransactionId: 7, insurerId: 3, sharePct: 40, isLeader: false, premiumShare: 27000 },
];

export const claimCoinsurers: import("@/lib/types").ClaimCoinsurer[] = [
  { id: 1, claimId: 10, insurerId: 2, sharePct: 60, shareAmount: 126000 },
  { id: 2, claimId: 10, insurerId: 3, sharePct: 40, shareAmount: 84000 },
];

// Reconciliation seed — a bank statement (ledger 3, Equity) and an insurer
// statement (Intra Africa). Bank line 1 is pre-matched to receipt 1.
export const statementLines: import("@/lib/types").StatementLine[] = [
  { id: 1, reconKind: "bank", bankLedgerId: 3, lineDate: "2026-06-28", reference: "CHQ 001245", narration: "ACME MACHINERY & TOOLS LTD", amount: 26408.13, matchedReceiptId: 1 },
  { id: 2, reconKind: "bank", bankLedgerId: 3, lineDate: "2026-06-30", reference: "EFT 88213", narration: "SUMMIT METAL LTD premium", amount: 30175, matchedReceiptId: undefined },
  { id: 3, reconKind: "bank", bankLedgerId: 3, lineDate: "2026-07-02", reference: "CHRG", narration: "Ledger fees", amount: 450, matchedReceiptId: undefined },
  { id: 4, reconKind: "insurer", insurerId: 1, lineDate: "2026-06-30", reference: "INTRA/STMT/06", narration: "Renewal 24/02/IMG/070/PC/28364", amount: 23625, matchedTxnId: undefined },
  { id: 5, reconKind: "insurer", insurerId: 3, lineDate: "2026-06-30", reference: "GA/STMT/06", narration: "New P/2026/100/ALLR/001/0451", amount: 27000, matchedTxnId: undefined },
];
