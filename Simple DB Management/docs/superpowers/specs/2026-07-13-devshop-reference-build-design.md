# Design Spec — Dev-Shop Reference Build (Image Insurance broker app)

**Date:** 2026-07-13
**App:** `Simple DB Management` (Next.js 16 + React + Tailwind + Zustand, in-memory)
**Goal of this pass:** turn the existing front-end prototype into an *exhaustive, faithful reference build* of the Image Insurance broker system, so the outsourced dev shop builds the real (AWS/Postgres) system **to it**. Grounded in the reverse-engineered 154-table ground truth (`../../Rebuild v2 (ground-truth)/schema.sql`, `../../RECONCILED_SPEC.md`).

## Context & why
The app was built from ~140 UI screenshots and models a plausible subset. Reverse-engineering the legacy binary revealed the app is missing whole back-office subsystems (accounting/GL, coinsurance, reconciliation, certificates) and the versioned policy-transaction architecture. This pass closes that gap so the running app is a trustworthy specification.

## Scope
**In scope (this pass): everything missing**, built as reference-grade interactive screens with faithful types, realistic seed, and the key flows:
1. Foundation A — explicit **versioned Policy-Transaction** model
2. Foundation B — **dev-reference spec annotations** on every screen
3. **Accounting / General Ledger** (double-entry, receipts, bill allocation, day-close, Tally-sync view)
4. **Reconciliation** (bank + insurer statement matching) — currently placeholder
5. **Coinsurance** (policy side + claim side)
6. **Motor / AKI certificates** (issue, print, cancel)
7. **Company Setup + User Roles** — currently placeholder
8. **Third-party recovery + Salvage/valuation**

**Out of scope (this pass):** production backend, real database/persistence beyond `localStorage`, authentication, AWS deployment, and 1:1 fidelity of every one of the 154 legacy tables' columns. The authoritative full data model remains `schema.sql`; the app carries a representative-faithful subset.

## Non-negotiable constraints
- **Stays front-end.** State remains Zustand; no server/DB. Add `localStorage` persistence only (survive reloads).
- **Follow existing patterns.** Per-module full-page routes (`/masters`, `/underwriting`, …), MDI popups within pages via `WindowHost`, one Zustand store per domain (`useDb`, plus new slices/stores), seed-driven data (`lib/data/seed.ts`), and the "only fields the screens surface" type philosophy.
- **This is NOT the Next.js you know** (per app's `AGENTS.md`) — read `node_modules/next/dist/docs/` before writing framework code.

## Architecture — how new work slots in
```
src/app/<module>/page.tsx        ← new routes: /accounting, /reconciliation, /certificates
src/components/<module>/*.tsx    ← screens + popups (mirror masters/, underwriting/, claims/)
src/lib/types.ts                 ← new entity interfaces (representative-faithful)
src/lib/data/seed.ts             ← realistic seed arrays for each new entity
src/lib/store/useDb.ts           ← new state slices + add/update actions (or a new domain store)
src/lib/calculations/*.ts        ← posting logic (accounting), allocation, cert numbering
src/components/desktop/menuConfig.tsx ← wire menu items to real routes (drop placeholders)
src/components/devref/*          ← Foundation B: spec-annotation overlay
```
Each new module = types → seed → store slice → route/screens → key flow → menu wiring → spec annotation. Each lands complete and demoable.

## Foundation A — Versioned Policy-Transaction model
**Problem:** today a "transaction" is implicit in `DebitNote.businessType` (`New|Renewal|Addendum|Refund|NillEndorsement`); `Policy` is a flat mutable row; `SubPolicy` keys to `policyId`. The real system is transaction-versioned.

**Design:** introduce `PolicyTransaction` as the unit between `Policy` and its artifacts.
- `PolicyTransaction { id, policyId, txnType, lifecycleStatus, transactionDate, commencement/expiry/inception, currency, exchangeRate, premium & commission amounts, passedToAccounting }`.
- `lifecycleStatus: 'draft' | 'active' | 'superseded' | 'cancelled'` — a **renewal is drafted in place** (`draft`) then committed (`active`, prior → `superseded`). This replaces the legacy `*_renewal` shadow tables and formalises the renewal workflow already hinted at by `RenewalPackagePreview`.
- Re-key: `DebitNote` becomes the printable document *of* a transaction (`policyTransactionId`); `SubPolicy`, risk notes, clauses, sums, other-charges, and accounting entries key to `policyTransactionId`.
- Migration of existing seed: wrap each seeded debit note's transaction identity into a `PolicyTransaction`; keep `DebitNote` fields that are document-specific.

**Why first:** accounting postings, reconciliation allocations, coinsurance shares, and the renewal flow all attach to the transaction. Building them before this refactor would bolt them onto the wrong parent.

## Foundation B — Dev-reference spec annotations
**Purpose:** make the running app a navigable spec. A global "Dev Reference" toggle (status-bar switch) reveals, per screen, a small panel: the **legacy form(s)** it implements (e.g. `frmMotorPolicyDetail`), the **v2 schema table(s)** it maps to (e.g. `policy_transactions`, `sub_policies`), and notable fields/rules. Backed by a static `screenSpec` registry (`src/components/devref/registry.ts`) keyed by route/screen id. Off by default; zero impact on normal demo.

## Subsystem designs (summary — full detail per module in the implementation plan)
Each cites its legacy tables/forms and v2 schema target.

- **Accounting / GL** — `ledger_accounts` (chart of accounts, auto-created per party), `journals`+`journal_lines` (double-entry), `receipts`/`receiptDetails`, `bills`+`bill_allocations`, `vouchers`, `day_closings`. Screens: Ledger master, Journal/voucher entry, Receipts & payments, Bill allocation, Day-close, and a **Tally-sync view** driven by the `passedToAccounting` flag on transactions. Posting logic in `lib/calculations/posting.ts` (premium → debtor/creditor/commission/levy postings). Legacy: `TBLLEDGERMASTER`, `tblJournals`, `tblTransLedgers/Vouchers`, `tblReceipts`, `tblBillAllocations`, `tblDayClosing`. **Largest module.**
- **Reconciliation** — `reconciliations` + `reconciliation_allocations`; bank-statement and insurer-statement matching screens (replace the two placeholders). Match transactions/receipts against a statement; show matched/unmatched. Legacy: `tblReconciliation*`.
- **Coinsurance** — `policy_coinsurers` (share %, leader, premium share) on a transaction; `claim_coinsurers` on a claim. UI: a coinsurance panel in policy creation (when `hasCoInsurers`) and in claim registration. Legacy: `tblPolicyTransCoinsurersDetail`, `tblClaim*CoinsurersDetail`.
- **Motor / AKI certificates** — `motor_certificates` (issue/valid dates, type A–H from the risk's `certificateTypes`, print, cancel). Screens: certificate generation from a motor sub-policy, print preview, cancellation. Legacy: `tblMotorVehicleCertificates*`.
- **Company Setup + User Roles** — real screens for `companies`/`branches`/`financialPeriods` and `roles`/`rolePermissions` (per-module CRUD grants, mirroring the confirmed `TBLUSERROLE`/`TBLUSERROLERIGHTS` flag set). Replaces the two System placeholders.
- **Third-party recovery + Salvage** — `third_party_recoveries` and `salvage_valuations` (bidders) attached to a claim. Screens within the claims module. Legacy: `tblThirdPartyRecovery`, `tblValuationRequest`/`tblBidders`.

## Data, seed, persistence
- **Types:** extend `src/lib/types.ts` with the new interfaces at representative-faithful fidelity; annotate each with the v2 table it mirrors. Keep the demo-subset philosophy.
- **Seed:** extend `src/lib/data/seed.ts` with realistic, internally-consistent records (a handful of policies carried through transaction → debit note → accounting postings → a claim → a settlement), so the demo tells a coherent story end-to-end.
- **Persistence:** wrap `useDb` (and domain stores) with Zustand `persist` middleware → `localStorage`, with a "Reset demo data" action in System utilities.

## Success criteria
1. Every menu item routes to a real screen — no `ComingSoonPanel` placeholders remain for in-scope modules.
2. A single seeded policy can be followed end-to-end: quote/policy → transaction → debit note → **GL postings** → receipt → renewal (draft→commit) → claim → settlement → **third-party recovery**, with **coinsurance** and a **motor certificate** where applicable.
3. Every screen exposes its legacy-form + v2-table mapping via the Dev Reference toggle.
4. Data survives reload; "Reset demo data" restores seed.
5. `npm run build` passes; no TypeScript errors.

## Phasing (for the implementation plan)
1. Foundation A (PolicyTransaction refactor + seed migration)
2. Foundation B (Dev Reference registry + overlay)
3. Accounting / GL
4. Reconciliation
5. Coinsurance
6. Motor / AKI certificates
7. Company Setup + User Roles
8. Third-party recovery + Salvage
9. Persistence + reset + final menu wiring + build check

## Risks
- **Foundation A is a cross-cutting refactor** touching existing underwriting screens and seed. Mitigate by doing it first, in isolation, with the existing underwriting flows re-verified before moving on.
- **Accounting scope creep** — keep postings representative (the common premium/commission/levy entries + receipts), not a general-ledger engine. Depth beyond that is documented in `schema.sql`, not built.
- **Not a git repo** — recommend `git init` before the refactor so changes are revertable (pending user OK).
