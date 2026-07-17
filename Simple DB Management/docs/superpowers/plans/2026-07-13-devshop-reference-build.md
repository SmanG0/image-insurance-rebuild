# Dev-Shop Reference Build — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline) or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Extend the `Simple DB Management` prototype into an exhaustive, faithful reference of the Image Insurance broker system, covering every subsystem the ground truth revealed, so the dev shop builds the real system to it.

**Architecture:** Front-end only. New subsystems slot into existing patterns — per-module routes under `src/app/`, screens/popups under `src/components/<module>/`, entity types in `src/lib/types.ts`, realistic records in `src/lib/data/seed.ts`, state slices in `src/lib/store/useDb.ts` (or a new domain store), calculations in `src/lib/calculations/`. Menu wired via `src/components/desktop/menuConfig.tsx`.

**Tech Stack:** Next.js 16 (Turbopack, App Router), React, TypeScript, Tailwind, Zustand (+ `persist` middleware), @ai-sdk/anthropic.

## Global Constraints
- **Front-end only.** No server/DB/auth. Persistence is `localStorage` via Zustand `persist` only.
- **This is NOT the Next.js you know** — read the relevant guide in `node_modules/next/dist/docs/` before writing framework/routing code (per app `AGENTS.md`).
- **Verification gate for every task:** `npm run build` completes with no TypeScript errors, AND the described screen renders/behaves at `http://localhost:3001` (dev server already running via `npm run dev -- -p 3001`).
- **Follow existing patterns:** demo-subset type philosophy; seed-driven data; MDI popups via each page's `WindowHost`; one add/update/delete action set per entity in `useDb`.
- **Each new entity type** carries a `// v2: <table_name>` comment mapping it to `../../Rebuild v2 (ground-truth)/schema.sql`.
- **No git** (per user) — do not run git commands; the "Commit" step is omitted from tasks.

## File Structure (created/modified across the plan)
```
src/lib/types.ts                         MODIFY  + PolicyTransaction, GL, coinsurance, certificate, recon, company/roles, recovery types
src/lib/data/seed.ts                     MODIFY  + seed arrays for every new entity; migrate DN→transaction
src/lib/store/useDb.ts                   MODIFY  + state slices + actions; wrap with persist
src/lib/store/persist.ts                 CREATE  persist config + reset action
src/lib/calculations/posting.ts          CREATE  premium→GL posting logic
src/lib/calculations/allocation.ts       CREATE  receipt→bill allocation, statement matching
src/components/devref/registry.ts        CREATE  screen→(legacy form, v2 table) map
src/components/devref/DevRefOverlay.tsx   CREATE  per-screen annotation panel + global toggle
src/app/accounting/page.tsx              CREATE  GL module route
src/components/accounting/*.tsx          CREATE  ledger, journal, receipts, allocation, day-close, tally-sync
src/app/reconciliation/page.tsx          CREATE  reconciliation route (replaces placeholder)
src/components/reconciliation/*.tsx       CREATE  bank + insurer matching
src/components/underwriting/Coinsurance*  CREATE  coinsurance panel (policy side)
src/components/claims/Coinsurance*         CREATE  coinsurance panel (claim side)
src/app/certificates/page.tsx            CREATE  motor/AKI certificate route
src/components/certificates/*.tsx         CREATE  generation, print, cancel
src/components/system/CompanySetup.tsx    CREATE  company/branch/period
src/components/system/UserRoles.tsx       CREATE  roles + per-module grants
src/components/claims/Recovery*.tsx        CREATE  third-party recovery + salvage
src/components/desktop/menuConfig.tsx     MODIFY  wire real routes; drop in-scope placeholders
```

---

## Phase 1 — Foundation A: Versioned Policy-Transaction

### Task 1.1: PolicyTransaction type + store slice + seed migration
**Files:** Modify `src/lib/types.ts`, `src/lib/data/seed.ts`, `src/lib/store/useDb.ts`

**Interfaces produced (later phases consume these):**
```ts
// v2: policy_transactions
export type LifecycleStatus = "draft" | "active" | "superseded" | "cancelled";
export interface PolicyTransaction {
  id: number;
  policyId: number;
  txnType: TransactionType;              // reuse existing New|Renewal|Addendum|Refund|NillEndorsement
  lifecycleStatus: LifecycleStatus;
  transactionDate: string;
  commencementDate: string;
  expiryDate: string;
  inceptionDate?: string;
  currency: string;                      // "KES" default
  exchangeRate: number;                  // 1 default
  grossPremium: number;
  brokerCommAmt: number;
  agentCommAmt: number;
  netPayable: number;
  passedToAccounting: boolean;           // Tally-sync flag
  supersededByTxnId?: number;
}
```
- [ ] **Step 1:** Add `PolicyTransaction` + `LifecycleStatus` to `types.ts` (above). Add `policyTransactionId: number` to `DebitNote` and to `SubPolicy` (keep `policyId` for convenience/back-compat).
- [ ] **Step 2:** In `seed.ts`, add `export const policyTransactions: PolicyTransaction[]` — one per existing seeded debit note, `lifecycleStatus: "active"`, copying dates/premium/commission from the DN; set each `debitNote.policyTransactionId` accordingly and each `subPolicy.policyTransactionId` to its policy's active transaction.
- [ ] **Step 3:** In `useDb.ts`, add `policyTransactions: PolicyTransaction[]` state (spread from seed), plus `addPolicyTransaction`, `updatePolicyTransaction`, and a `supersedePolicyTransaction(id)` action (sets old → `superseded`, links `supersededByTxnId`).
- [ ] **Step 4 (verify):** `npm run build` passes. In browser, existing Underwriting screens still open and show seeded policies/debit notes unchanged.

### Task 1.2: Renewal draft→commit flow on the transaction
**Files:** Modify `src/components/underwriting/PolicyCreation.tsx`, `RenewalPackagePreview.tsx`
- [ ] **Step 1:** When a renewal is started, create a `PolicyTransaction` with `txnType:"Renewal", lifecycleStatus:"draft"` rather than mutating the policy. Show a "Draft renewal" badge.
- [ ] **Step 2:** Add a "Commit renewal" action → sets the draft to `active` and calls `supersedePolicyTransaction` on the prior active one.
- [ ] **Step 3 (verify):** build passes; in browser, drafting then committing a renewal shows the prior transaction as superseded and the new one active.

---

## Phase 2 — Foundation B: Dev Reference overlay

### Task 2.1: Screen-spec registry + overlay + global toggle
**Files:** Create `src/components/devref/registry.ts`, `src/components/devref/DevRefOverlay.tsx`; modify `src/components/desktop/StatusBar.tsx`, `src/lib/store/useDb.ts` (or a tiny `useDevRef` store)

**Interfaces produced:**
```ts
export interface ScreenSpec {
  screenId: string;            // stable id, e.g. "underwriting.policyCreation"
  legacyForms: string[];       // e.g. ["frmMotorPolicyDetail", "frmMotorPolicyDetail_Renewal"]
  v2Tables: string[];          // e.g. ["policies", "policy_transactions", "sub_policies"]
  notes?: string;
}
export const screenSpecs: Record<string, ScreenSpec>;
```
- [ ] **Step 1:** Create `registry.ts` mapping each existing + new screen id to its legacy form(s) and v2 table(s), sourced from `../../RECONCILED_SPEC.md` §3 and `schema.sql`.
- [ ] **Step 2:** Create `DevRefOverlay` — a small floating panel showing the current screen's `ScreenSpec`; visible only when dev-reference mode is on.
- [ ] **Step 3:** Add a "Dev Reference" toggle to `StatusBar`; store the boolean in a `useDevRef` Zustand store. Each page renders `<DevRefOverlay screenId="..." />`.
- [ ] **Step 4 (verify):** build passes; toggling the switch shows/hides the mapping panel on Masters/Underwriting/Claims.

---

## Phase 3 — Accounting / General Ledger (largest)

### Task 3.1: GL entity types + seed + store
**Files:** Modify `types.ts`, `seed.ts`, `useDb.ts`
**Interfaces produced:**
```ts
// v2: ledger_accounts
export interface LedgerAccount { id:number; name:string; accountNo?:string; ledgerGroup:string; partyKind?:"client"|"insurer"|"agent"|"introducer"; partyId?:number; isBank:boolean; isActive:boolean; }
// v2: journals / journal_lines
export interface JournalLine { ledgerAccountId:number; side:"debit"|"credit"; amount:number; }
export interface Journal { id:number; journalNo:string; journalDate:string; narration:string; policyTransactionId?:number; claimId?:number; lines:JournalLine[]; }
// v2: receipts
export interface Receipt { id:number; receiptNo:string; receiptDate:string; payerLedgerId:number; bankLedgerId:number; paymentMode:string; chequeNo?:string; amount:number; }
// v2: bills / bill_allocations
export interface Bill { id:number; billNo:string; billDate:string; ledgerAccountId:number; policyTransactionId?:number; amount:number; amountAllocated:number; }
export interface BillAllocation { id:number; billId:number; receiptId:number; amount:number; allocatedOn:string; }
// v2: day_closings
export interface DayClosing { id:number; closingDate:string; closedBy:string; }
```
- [ ] **Step 1:** Add types above (with `// v2:` comments). 
- [ ] **Step 2:** Seed a chart of accounts (debtors/creditors control, commission income, PCF, training levy, stamp duty, bank, cash) + ledger accounts auto-named per seeded client/insurer/agent; seed a couple of journals, one receipt, one bill+allocation.
- [ ] **Step 3:** Add store slices + `addJournal`, `addReceipt`, `allocateReceipt`, `closeDay`.
- [ ] **Step 4 (verify):** build passes.

### Task 3.2: Posting logic
**Files:** Create `src/lib/calculations/posting.ts`
**Interfaces produced:** `postPolicyTransaction(txn: PolicyTransaction, ctx): Journal` — returns the double-entry journal (debtor Dr; insurer/commission/levy/PCF/stamp Cr) for a premium transaction.
- [ ] **Step 1:** Implement `postPolicyTransaction` producing balanced debit/credit lines from the transaction's premium + commission + levies.
- [ ] **Step 2 (verify):** build passes; a unit check via a temporary console log (removed after) shows lines sum to zero.

### Task 3.3: Accounting screens + route + menu
**Files:** Create `src/app/accounting/page.tsx`, `src/components/accounting/{LedgerMaster,JournalEntry,ReceiptsPayments,BillAllocation,DayClose,TallySyncView}.tsx`; modify `menuConfig.tsx`
- [ ] **Step 1:** Build each screen (list + entry form + print-style preview where relevant), following the `masters/` and `underwriting/` component patterns; wire MDI popups via the page `WindowHost`.
- [ ] **Step 2:** TallySyncView lists policy transactions with `passedToAccounting` flag + a "Post to Tally" action that flips it and shows the generated journal.
- [ ] **Step 3:** Add "Accounts" to the menu → `/accounting`; register screen specs in `devref/registry.ts`.
- [ ] **Step 4 (verify):** build passes; every accounting screen opens and the seeded receipt/journal/bill render; posting a transaction updates the Tally-sync view.

---

## Phase 4 — Reconciliation
### Task 4.1: Recon types + matching + screens
**Files:** modify `types.ts`/`seed.ts`/`useDb.ts`; create `src/lib/calculations/allocation.ts` (statement matcher), `src/app/reconciliation/page.tsx`, `src/components/reconciliation/{BankMatching,InsurerMatching}.tsx`; modify `menuConfig.tsx`
**Interfaces produced:** `Reconciliation { id; insurerId?; statementDate; statementAmount; status }`, `matchStatement(lines, candidates): {matched, unmatched}`.
- [ ] **Step 1:** Types + seed a sample insurer statement + bank statement.
- [ ] **Step 2:** `matchStatement` pairs statement lines to receipts/transactions by amount+ref.
- [ ] **Step 3:** Two screens (bank, insurer) showing matched/unmatched columns + a "reconcile" action; wire menu `/reconciliation` (replace the two placeholders); register devref specs.
- [ ] **Step 4 (verify):** build passes; both matching screens render and mark lines matched.

---

## Phase 5 — Coinsurance
### Task 5.1: Coinsurance on policy + claim
**Files:** modify `types.ts`/`seed.ts`/`useDb.ts`; create `src/components/underwriting/CoinsurancePanel.tsx`, `src/components/claims/ClaimCoinsurancePanel.tsx`; modify `PolicyCreation.tsx`, `ClaimRegistration.tsx`
**Interfaces produced:** `PolicyCoinsurer { id; policyTransactionId; coinsurerId; sharePct; isLeader; premiumShare }`, `ClaimCoinsurer { id; claimId; coinsurerId; sharePct; shareAmount }`; a `coinsurers` list (reuse insurers).
- [ ] **Step 1:** Types + seed one co-insured policy transaction (e.g. 60/40) and its claim shares.
- [ ] **Step 2:** `CoinsurancePanel` appears in PolicyCreation when `hasCoInsures` — add/edit shares (must sum to 100%), mark leader; `ClaimCoinsurancePanel` mirrors on claim registration.
- [ ] **Step 3 (verify):** build passes; the co-insured seeded policy shows its shares; adding shares enforces 100% total.

---

## Phase 6 — Motor / AKI certificates
### Task 6.1: Certificate types + screens
**Files:** modify `types.ts`/`seed.ts`/`useDb.ts`; create `src/app/certificates/page.tsx`, `src/components/certificates/{CertificateGeneration,CertificatePrintPreview,CertificateCancellation}.tsx`; modify `menuConfig.tsx`
**Interfaces produced:** `MotorCertificate { id; subPolicyId; certificateNo; certificateType; issuedOn; validFrom; validTo; isPrinted; isCancelled; cancelReason? }`.
- [ ] **Step 1:** Types + seed a couple of issued certificates against motor sub-policies; certificate types drawn from the risk's `certificateTypes` (A–H).
- [ ] **Step 2:** Generation screen (pick motor sub-policy → assign number/dates/type), print preview (styled like existing `DebitNotePreview`), cancellation.
- [ ] **Step 3:** Menu "Certificates" → `/certificates`; devref specs.
- [ ] **Step 4 (verify):** build passes; generate → print-preview → cancel round-trips.

---

## Phase 7 — Company Setup + User Roles
### Task 7.1: Company/branch/period + roles screens
**Files:** modify `types.ts`/`seed.ts`/`useDb.ts`; create `src/components/system/{CompanySetup,UserRoles}.tsx`; modify `src/app/system/page.tsx`, `menuConfig.tsx`
**Interfaces produced:** extend `Company` with contact fields; add `FinancialPeriod { id; name; startsOn; endsOn; isClosed }`, `Role { id; name; ...grantFlags }` (the confirmed `TBLUSERROLE` flag set), `RolePermission { roleId; moduleKey; canAdd; canEdit; canDelete; canView }`.
- [ ] **Step 1:** Types (role flags copied verbatim from `RECONCILED_SPEC`/xlsx: showBrokerCommission, changeStampDuty, changePolicyCharge, changePCF, changeAgencyCommission, …) + seed one company/branch/period and 2 roles with grants.
- [ ] **Step 2:** CompanySetup screen (company + branches + periods) and UserRoles screen (role list + per-module CRUD grant matrix). Replace the two System placeholders → real screens.
- [ ] **Step 3 (verify):** build passes; both screens render and edit seeded data.

---

## Phase 8 — Third-party recovery + Salvage
### Task 8.1: Recovery + salvage on claims
**Files:** modify `types.ts`/`seed.ts`/`useDb.ts`; create `src/components/claims/{ThirdPartyRecovery,SalvageValuation}.tsx`; modify `src/app/claims/page.tsx`, `ClaimDetailPopup.tsx`
**Interfaces produced:** `ThirdPartyRecovery { id; claimId; thirdParty; amountClaimed; amountRecovered; status }`, `SalvageValuation { id; claimId; itemDescription; requestDate; winningBidder?; winningBid?; bidders: {name;bid}[] }`.
- [ ] **Step 1:** Types + seed one recovery and one salvage-with-bidders against existing claims.
- [ ] **Step 2:** Two panels accessible from the claim detail; register devref specs.
- [ ] **Step 3 (verify):** build passes; both open from a claim and show seeded data.

---

## Phase 9 — Persistence, reset, final wiring
### Task 9.1: localStorage persistence + reset + menu cleanup
**Files:** create `src/lib/store/persist.ts`; modify `useDb.ts` (+ domain stores), `src/components/system/SystemDialogs.tsx`, `menuConfig.tsx`
- [ ] **Step 1:** Wrap `useDb` with Zustand `persist` (key `imts-db`, version bump to invalidate stale demo data). Do the same for domain stores that hold demo data.
- [ ] **Step 2:** Add a "Reset demo data" action in System utilities that clears storage and reloads seed.
- [ ] **Step 3:** Remove any remaining in-scope `placeholder(...)` menu entries; confirm every menu item routes to a real screen.
- [ ] **Step 4 (verify):** build passes; edit data → reload → edits persist; Reset restores seed; no placeholders remain for in-scope modules.

### Task 9.2: End-to-end coherence + final build
- [ ] **Step 1:** Verify the seeded "golden path": one policy → transaction → debit note → GL posting → receipt/allocation → renewal (draft→commit) → claim → settlement → third-party recovery, with a co-insured policy and a motor certificate present.
- [ ] **Step 2:** `npm run build` clean; walk every route at `localhost:3001`.

## Self-Review (done)
- **Spec coverage:** every spec §Scope item maps to a phase (Foundation A→P1, B→P2, Accounting→P3, Reconciliation→P4, Coinsurance→P5, Certificates→P6, Company/Roles→P7, Recovery/Salvage→P8, persistence+success-criteria→P9). No gaps.
- **Placeholders:** none — verification steps are concrete (build + named screen behavior).
- **Type consistency:** `PolicyTransaction`/`policyTransactionId`, `Journal`/`JournalLine`, `Receipt`/`Bill`/`BillAllocation`, coinsurance and certificate types are referenced consistently across phases.
