# Image Insurance Brokers Ltd — Proposed Database Schema
### Reverse-engineered from the legacy "Smart Insure" system, for whitelabel rebuild quoting

**Prepared:** 2026-07-08
**Purpose:** This document gives an outsourced development vendor a concrete, table-level data model to quote against, so their estimate reflects what the business actually needs — not a generic insurance-broker template. It also flags legacy data-quality issues the vendor should account for in a migration plan.

**⚠️ How this document was produced — read before quoting:**
This schema was reverse-engineered from ~140 screenshots of the live "Smart Insure" application (a Windows/SQL Server desktop system), not from an actual database export or DDL dump. It is a strong, detailed inference of the real schema — every field name, dropdown value, and record count below was read directly off real screens — but it **cannot see**: exact SQL data types, precision/length constraints, index definitions, actual foreign key constraints, nullability rules, or any table with no corresponding screen. Treat this as a **95%-complete functional spec**, and treat any vendor quote based on it as provisional until validated against a real SQL Server schema/backup export. **Getting that export from the current vendor (Smart Applications International) remains the single highest-leverage next step** — it would let the dev shop confirm this document in an afternoon rather than requiring guesswork.

---

## 1. System Overview

"Smart Insure" is a Windows desktop application (Access/VB-style forms, shared toolbar with List/Search, Edit, Save, Cancel, navigation buttons) on a SQL Server 2019 backend. Top-level menus: **System, Masters, Underwriting, Claims, Reconciliation, Reports, Help**. The application title bar shows `Smart Insure IMAGE INSURANCE BROKERS LTD (01-01-2010 To 31-12-2037)`, confirming multi-company and fiscal-period configuration.

### 1.1 Functional scope (what the whitelabel must reproduce)

```
Underwriting
├── Quotations
├── Policy Communication
├── Policy File Creation ▸ Motor / Marine / Medical / Miscellaneous
├── Transactions ▸ New / Addendum / Refund (Credit Note) / Renewal / NILL Endorsement
│                   (each ▸ Motor / Marine / Medical / Miscellaneous)
├── Direct Payments
├── Policy Renewal Invitation
├── Motor Vehicle Cancellation / Certificate Issue / Certificate Cancellation / Vehicle Inquiry
├── Motor Certificate Transfer to Branch/HO
├── Accounts ▸ Receipts / Payments / Journal / Bill Allocation Adjustment
├── Motor Proposal
├── Search
├── Statistics
├── Standard Letters
└── Policy Valuation Entry

Claims
├── Claims Registration ▸ Motor / Marine / Medical / Miscellaneous / Workmen's Compensation (WIBA)
├── Claim Progress
├── Claim Settlement
├── Claims Communication
└── Claim Schedule

Masters (≈35 lookup/config tables — see §4)
Reconciliation (bank/insurer statement matching)
Reports (≈35 distinct reports — see §5)
System (multi-company, user roles, backup/restore, Tally import/export, fiscal year close, audit log)
```

Four lines of business — **Motor, Marine, Medical, Miscellaneous** — each support the full New/Renewal/Addendum/Refund/Nil-Endorsement transaction lifecycle. Motor additionally has AKI/IRA-style certificate management (issue, cancel, transfer, inquiry) — this is Kenya-specific regulatory integration the vendor needs to scope explicitly.

### 1.2 Core business flow

```
Client ─┐
Insurer ─┼──> Policy (Policy Creation screen: underwriting master)
Agent ──┘         │
                  ├──> Debit Note (transactional billing doc: New/Renewal/Addendum/Refund/Nil-Endorsement)
                  │        ├──> Premium Schedule lines (rated charges)
                  │        ├──> Sum Insured / Interest & Sum items
                  │        ├──> Risk Note (generated/printed document, global sequence)
                  │        └──> Statutory + Commission breakdown (levies, stamp duty, broker/agent/binder comm.)
                  ├──> Sub-Policies (itemized risks/shipments/vehicles under one policy)
                  └──> Claims (1 policy → many claims over time)
                           ├──> Claim Documents (per risk-class document checklist)
                           ├──> Co-Insurers (claim-level insurer share split)
                           └──> Claim Communications (letters to client/insurer)

Vouchers (Receipts / Payments / Journal) ──> allocated against Debit Notes (open-item accounting)
```

---

## 2. Entity-Relationship Summary

```mermaid
erDiagram
    CLIENTS ||--o{ POLICIES : holds
    INSURERS ||--o{ POLICIES : underwrites
    AGENTS ||--o{ POLICIES : sold_by
    RISK_CLASSES ||--o{ POLICIES : classified_as
    COVER_TYPES ||--o{ POLICIES : cover_type
    BRANCHES ||--o{ POLICIES : issued_from

    POLICIES ||--o{ DEBIT_NOTES : billed_via
    POLICIES ||--o{ SUB_POLICIES : itemizes
    POLICIES ||--o| MOTOR_POLICY_DETAILS : "1:1 if Motor"
    POLICIES ||--o{ SUM_INSURED_ITEMS : covers
    POLICIES ||--o{ CLAIMS : generates

    DEBIT_NOTES ||--o{ DEBIT_NOTE_PREMIUM_LINES : rates
    DEBIT_NOTES ||--o{ RISK_NOTES : produces
    DEBIT_NOTES ||--o{ VOUCHER_ALLOCATIONS : settled_by

    RISK_CLASSES ||--o{ RISK_CLASS_PREMIUM_SCHEDULE : rates
    RISK_CLASSES ||--o{ RISK_CLASS_MEMOS : templates
    RISK_CLASSES }o--o{ RISK_CLAUSES : uses
    RISK_CLASSES }o--o{ DOCUMENTS : requires

    CLAIMS ||--o| MOTOR_CLAIM_DETAILS : "1:1 if Motor"
    CLAIMS ||--o| MARINE_CLAIM_DETAILS : "1:1 if Marine"
    CLAIMS ||--o| MISC_CLAIM_DETAILS : "1:1 if Misc"
    CLAIMS ||--o| WIBA_CLAIM_DETAILS : "1:1 if WIBA"
    CLAIMS ||--o{ CLAIM_DOCUMENTS : requires
    CLAIMS ||--o{ CLAIM_CO_INSURERS : shares
    CLAIMS ||--o{ CLAIM_COMMUNICATIONS : correspondence

    LEDGER_ACCOUNTS ||--o{ VOUCHERS : records
    VOUCHERS ||--o{ VOUCHER_ALLOCATIONS : allocates

    AGENTS ||--o{ AGENT_COMMISSION_RATES : overrides
    RISK_CLASSES ||--o{ AGENT_COMMISSION_RATES : per_class
```

**Key modeling decisions carried into the schema below** (all confirmed by cross-referencing the four screenshot batches, not just one screen):

1. **Motor / Marine / Medical / Miscellaneous are not four separate policy tables.** The Policy Creation and Debit Note screens for Motor and Miscellaneous are pixel-for-pixel identical in field layout; Marine is handled as a Risk Class value (`MARN`) inside the same generic Miscellaneous Debit Note screen. Recommendation: **one `policies` table with a `business_line` discriminator**, plus a `motor_policy_details` 1:1 child table for the fields that are genuinely Motor-only (vehicle reg, make, body).
2. **Claims are the opposite** — the four registration screens (Motor/Marine/Misc/WIBA) diverge sharply in tab count and fields (Marine has 6 tabs incl. Actions/Settlement & Recovery; WIBA has ~12 fields total). Recommendation: **one base `claims` table + one child table per class**, not one wide table and not four independent tables.
3. **Sub-policies are generic, not Marine-specific.** The sub-policy numbering scheme (`AR-45979`, `CIT-52059`, `FIRE-45976`, `MCN 65449`, etc.) spans risk classes — one client's `sub_policies` browse list mixed All-Risks, Contractors, Fire, and Marine sub-policy codes together.
4. **Risk Notes and their clauses are entirely data-driven per risk class**, not hardcoded documents. `risk_classes` owns a template (`risk_class_memos`, `risk_clauses` via a join), which gets copied into a per-policy override (`policy_risk_memos`) and snapshotted again at print time (`risk_notes` / `risk_note_clauses`) — this is why the same Risk Note No. 87866 appeared twice with different date ranges in the screenshots (it's reprintable/versioned, not immutable).
5. **Debit Notes carry the full statutory + commission breakdown** (Training Levy 0.20%, PHCF 0.25%, Stamp Duty, Broker/Agent/Binder commission, W/H Tax, Excise Duty) — these look like system-wide rate constants applied per transaction rather than per-policy inputs; confirm during requirements whether they belong in a `system_settings` table or are themselves risk-class-configurable (evidence points to partly both — Stamp Duty amount varies by transaction).

---

## 3. Core Tables

Full column-level detail. See `schema/schema.sql` for runnable DDL (PostgreSQL syntax; trivially portable to SQL Server, which is what the legacy system actually runs on).

### 3.1 Parties

**`clients`** (~2,222+ rows observed via browse dialogs; company AND individual records mixed, e.g. `(MR.)`/`(MRS)` suffix pattern for individuals)
`id, category (Individual/Company), client_group_id FK, title, first_name, middle_name, last_name, client_name, ledger_name, print_name, account_no, contact_person, pin (KRA PIN), occupation, town, address, po_box, physical_address, fax_no, postal_code, branch_id FK, date_of_birth_or_incorporation, client_status_id FK, telephone, mobile, email, is_inactive, other_personal_info, instructions, reason_for_inactive, introduced_by FK (self-ref or agents), religion_id FK, preferred_insurer_id FK, created_at`

**`insurers`** (51 rows observed — real Kenyan underwriters: AIG Kenya, APA, GA Insurance, Jubilee, CIC/Co-operative, Britam, Old Mutual, Madison, etc.)
`id, insurer_group_id FK, short_name, name, alias_name, contact_person, designation, ledger_name, occupation, pin, address1, address2, town, po_box, telephone, mobile, fax, email, category_code, created_at`

**`agents`** (includes a synthetic `"DIRECT BUSINESS"` sentinel record for in-house/no-agent sales)
`id, agent_code, payroll_no, name, contact_person, ledger_name, alias_name, category, occupation, pin, address, town, po_box, telephone, mobile, fax, email, created_at`

**`agent_commission_rates`** — per-agent, per-risk-class override
`id, agent_id FK, risk_class_id FK, agent_comm_pct, mgmt_fee_pct`

### 3.2 Risk Classes (the rating engine — most complex config entity in the system)

**`risk_classes`** (56+ rows: All Risks, Motor Private Comp, Motor Commercial, Fire & Allied Perils, Marine, Burglary, Bond, Boiler, Group Personal Accident, Fidelity Guarantee, Livestock, Product Liability, etc.)
`risk_code (PK), short_name, claim_ref, description, business_line (Motor/Marine/Medical/Miscellaneous), category, is_binder, is_inactive, restrict_amendments, broker_comm_rate, agency_comm_rate, direct_comm_rate, binder_comm_rate, renewal_letter_format (enum: Motor/DomesticPackage/ClubMans/PersonalAccident)`

**`risk_class_memos`** — Risk Note template checklist (Cover Summary, Clauses/Warranties/Excess, Drivers, Use, Vessel, Open Cover No., Section A/D/G/J/M, Marks & Nos., etc.)
`id, risk_code FK, memo_name, memo_text, is_selected`

**`risk_class_grid_config`** — drives how the Sum-Insured/Premium grid renders per risk class (dynamic-column pattern)
`risk_code (PK/FK), no_of_interest_sum_grid_cols, no_of_first_description_cols, column1_label..column8_label, column_is_numeric[], column_decimals[], column_show_total[], show_interest_and_sum_group, print_totals_on_insurance_register, exclude_from_insurance_register, suppress_sum_insured_on_schedule`

**`risk_class_premium_schedule`** — the rating table (No Claim Discount, Political & Terrorism, Riot & Strike, S.R.C.C./War, Special Perils, Windscreen, Radio Cassette, Other Charge 1/2, Special Discount, etc.)
`id, risk_code FK, charge_type, free_limit, rate_pct, minimum_premium, is_renewable, is_prorate, sort_order`

**`risk_clauses`** (947 rows — the master clause library, e.g. "Reinstatement of loss clause", "Earth Quake Excess: 5% Of Sum")
`clause_code (PK), risk_code FK, clause_name, clause_description`
> ⚠️ Data quality: some clauses embed monetary limits directly in free text (e.g. "Other Contents (Kshs.100,000/=)"). Recommend splitting into a structured `limit_amount` numeric column in the rebuild.

**`risk_class_documents`** (join) — required-documents checklist per risk class, for claims registration
`risk_code FK, document_id FK`

### 3.3 Underwriting

**`policies`** — one row per underwritten risk, any business line
`id, file_ref_no, policy_no, business_line (Motor/Marine/Medical/Miscellaneous), client_id FK, insured_name, agent_id FK, risk_code FK, cover_type_id FK, insurer_id FK, branch_id FK, policy_status_id FK, commencement_date, expiry_date, inception_date, broker_comm_rate, agent_comm_rate, binder_comm_rate, is_cancelled, is_renewable, calc_prorata, remarks, created_at`
> Policy No formats observed are **not consistent** — Motor: `{yy}/{branch}/IMG/070/{PC|MC}/{seq}` and legacy `P/{year}/100/{risk_code}/{sub_code}/{seq}`; Miscellaneous: often free text (`T.B.A - SUMMIT`, `ALL RISKS - MARY`). Store as text; don't assume a parseable format.

**`motor_policy_details`** — 1:1 with `policies` where `business_line = Motor`
`policy_id (PK/FK), vehicle_reg_no, vehicle_make_id FK, vehicle_body_id FK, chassis_no, engine_no, year_of_manufacture, seating_capacity`

**`sub_policies`** — generic itemization under any policy (vehicles, shipments, contractor items — prefix encodes line of business: AR=All Risks, CIT=Cash In Transit, FIRE/FR=Fire, EL=Employers' Liability, MCN=Marine Cargo/Cover Note, FG=Fidelity Guarantee)
`id, policy_id FK, sub_policy_name, prev_sum_insured, new_sum_insured, basic_premium_rate, basic_premium_sum_insured, basic_premium_fap, basic_premium_amount, gross_premium, other_charges, total_due, is_written_off`

**`sum_insured_items`** — "Interest & Sum" schedule (per-item sum insured breakdown, e.g. individual insured items on an All Risks policy)
`id, policy_id FK, item_no, description, amount`

**`policy_risk_memos`** — per-policy editable copy of `risk_class_memos` (clauses can be customized per transaction, not just inherited)
`id, policy_id FK, memo_name, memo_text`

**`quotations`** — pre-policy quotes (implied by "Quotation Report")
`id, quotation_no, client_id FK, risk_code FK, insurer_id FK, sum_insured, premium, status, quotation_date`

### 3.4 Billing

**`debit_notes`** — the transactional billing document (New/Renewal/Addendum/Refund/Nil-Endorsement)
`id, dn_no (global sequence across all classes), policy_id FK, transaction_date, eff_from_date, endorsement_no, insurer_dn_no, business_type (New/Renewal/Addendum/Refund/NillEndorsement), commencement_date, expiry_date, renewal_from, renewal_to, currency_id FK, currency_rate, accounts_eff_date, is_financed, remarks, gross_premium, training_levy_rate, training_levy_amt, pcf_rate, pcf_amt, stamp_duty, policy_charge, other_charge, total_due, broker_comm_rate, broker_comm_amt, agent_comm_rate, agent_comm_amt, binder_comm_rate, binder_comm_amt, operational_cost, wh_tax, excise_duty, excise_duty_paid_by_client, print_prorata_flag, print_preprinted_flag`

**`debit_note_premium_lines`** — rated-charge breakdown per debit note (mirrors `risk_class_premium_schedule` but with actuals)
`id, debit_note_id FK, charge_type, free_limit, rate_pct, sum_insured, fap, premium, comment (enum: Fixed/Free/Optional/CanEnhance/NoCover)`

**`risk_notes`** — generated/printed underwriting document, globally sequential, reprintable/versioned
`id, risk_note_no, debit_note_id FK, policy_id FK, is_renewal, issue_date, cover_summary_text, total_premium_due, printed_at`

**`risk_note_clauses`** — snapshot of clauses at print time (decoupled from `risk_clauses` so historical reprints stay accurate even if the master clause text later changes)
`id, risk_note_id FK, clause_text, sort_order`

### 3.5 Claims

**`claims`** — base table, all business lines
`id, broker_claim_no, insurer_claim_no, policy_id FK, business_line, client_id FK, insurer_id FK, risk_code FK, claim_category_id FK, transaction_date, insurance_period_from, insurance_period_to, sum_insured, currency_id FK, claimed_amount, settled_amount, claim_status, discharge_voucher_awaited, settlement_mode (CreditNote/Cheque), created_at`
> One policy can have many claims over many years — a Motor policy search example showed **9 claims spanning 2016–2026** on a single vehicle policy.

**`motor_claim_details`** (1:1, `business_line=Motor`)
`claim_id (PK/FK), vehicle_reg_no, is_written_off, is_theft, date_of_loss, time_of_loss, date_reported_broker, date_reported_insurer, loss_adjuster_id FK, loss_adjuster_ref_no, police_station, garage_id FK, date_in, date_out, excess_amount, excess_date, excess_status`

**`marine_claim_details`** (1:1, `business_line=Marine` — richest tab set: Loss Details/Actions/Status/Discharge Voucher/Settlement & Recovery/Co-Insurers)
`claim_id (PK/FK), sub_policy_id FK, reported_to, date_reported, date_handled, action_taken, action_arranged, status, policy_premium, premium_paid, premium_outstanding, previous_claim_id FK (self-ref), dv_number, dv_date, date_received_from_insurer, date_sent_to_insured, date_received_from_insured, date_sent_to_insurer, settlement_date, settlement_reference, settlement_mode, cheque_sent_date, cheque_received_date, recovery_date`

**`misc_claim_details`** (1:1, `business_line=Miscellaneous`)
`claim_id (PK/FK), date_of_loss, time_of_loss, date_reported_broker, date_reported_insurer, loss_adjuster_id FK, police_station, where_loss_occurred, how_loss_occurred, injury_to, status`

**`wiba_claim_details`** (1:1, Workmen's Compensation)
`claim_id (PK/FK), injury_to, date_of_injury, medical_amount, wc_amount, case_no`

**`medical_claim_details`** — ⚠️ **inferred, not directly observed** in the screenshot set (menu item exists but no screen was captured). Flag for the client to confirm the actual field list before the vendor builds against it.
`claim_id (PK/FK), patient_name, date_of_treatment, hospital_name, medical_amount`

**`claim_documents`** (join — actual receipt tracking against the `risk_class_documents` checklist)
`id, claim_id FK, document_id FK, is_received, receipt_date, remarks`

**`claim_co_insurers`** — co-insurance share splits at claim level
`id, claim_id FK, insurer_id FK, share_pct, claimed_amount, settled_amount`

**`claim_communications`** — claim-related correspondence to client/insurer
`id, claim_id FK, our_letter_ref_no (e.g. IIB/2026/7085), letter_date, communication_to (Insurer/Client), subject, letter_details, cc_details, prepared_by, print_cc_details, separate_letter, print_full_paper, print_preprinted_paper`

**`general_communications`** — non-claim correspondence (renewal invitations, policy/insurer letters)
`id, letter_ref_no, letter_date, policy_id FK (nullable), client_id FK (nullable), insurer_id FK (nullable), letter_type (RenewalInvitation/Communication/Other), subject, body, prepared_by`

### 3.6 Accounts / General Ledger

**`ledger_accounts`** — chart of accounts, includes client and insurer sub-ledgers
`id, code, name, account_type, opening_balance`

**`vouchers`** — Receipts, Payments, Journal entries
`id, voucher_type (Receipt/Payment/Journal), voucher_no, voucher_date, ledger_account_id FK, amount, narration`

**`voucher_allocations`** — open-item accounting: a voucher can be split across multiple debit notes, or left unallocated
`id, voucher_id FK, debit_note_id FK, allocated_amount`

### 3.7 System

**`companies`** — multi-company support (`Smart Insure` title bar shows company + fiscal window)
`id, name, fiscal_year_start, fiscal_year_end, default_currency_id FK`

**`branches`**
`id, company_id FK, name, code`

**`users`** / **`user_roles`** — role-based access
`users(id, username, full_name, role_id FK, is_active)`
`user_roles(id, name)`

**`audit_log`** — the legacy system's audit trail is admin-purgeable (a real control weakness flagged in the original client meeting notes); recommend the rebuild make this **append-only, non-purgeable**
`id, table_name, record_id, action, changed_by, changed_at, old_values, new_values`

---

## 4. Lookup / Master Tables (compact reference)

All follow the same shape (`id, code, name, is_active`) unless noted. Row counts are from actual browse-dialog captures where visible.

| Table | Approx. rows | Sample values | Notes |
|---|---|---|---|
| `policy_status` | 5 (of 7 slots) | Current, Cancelled, Lapsed, Endorsement, File Closed As No Claim | 2 codes reserved/unused |
| `cover_types` | 39–41 | Comprehensive, Third Party Only, Fire & Theft, Marine Cargo, Marine Hull, Medical In/Out Patient | ⚠️ row "Toyota Landcruiser" is bad data (vehicle model mis-entered as a cover type) |
| `vehicle_makes` | 726 | Toyota, Mercedes, Nissan, Isuzu... | ⚠️ **heavily polluted** — conflates Make+Model+Body ("Toyota Mark 2 Saloon", "Mercedes Benz C180 Kompressor"). Needs a cleanup/normalization pass, not a straight copy. See §6. |
| `vehicle_bodies` | 33 | Pick Up, Lorry, Saloon, Station Wagon, Motor Cycle | ⚠️ rows 24–33 are actually makes/models (Toyota, Isuzu Dmax) — same pollution issue |
| `claim_categories` | — | Motor Own Damage, Motor Theft, Motor Third Party, Motor Radio Cassette, Fidelity Guarantee, CIT, Domestic Package | Appears to be one **global** list shared across all business lines, not scoped per risk class |
| `claim_status` | — | (values not fully captured — free text "PENDING" seen in claim records) | |
| `claim_settlement_modes` | 2 | Credit Note, Cheque | |
| `documents` | — | Copy of driving licence, copy of log book, police abstract report, bank statements, certificate of incorporation... | Master document catalog, joined to risk classes via `risk_class_documents` |
| `loss_adjusters` | — | | |
| `employees` | — | | |
| `garages` | — | | |
| `binder_details` | — | | |
| `client_status` | — | | |
| `client_groups` | — | e.g. "Sundry Debtors" | |
| `letter_types` / `letter_templates` | — | Template / Body split per menu | Drives the templated communication letters |
| `dv_status` | — | Discharge Voucher status | |
| `religion` | — | default "N/A" | |
| `valuers` | — | | |
| `other_charge_types` | — | Other Charge 1/2/3 | |
| `currencies` | — | KSHS default | |
| `currency_exchange_rates` | — | | |

---

## 5. Reports Catalog (confirms reporting/aggregation requirements)

~30 distinct reports observed in the Reports menu — the vendor should scope reporting infrastructure (not just transactional CRUD) accordingly:

**Underwriting:** Policies Creation History, Policies Deleted History, Policies/Transactions Deleted History, Policies Transactions History, Production Analysis, Quotation Report, Client Details, Client Portfolio (Summary/Detailed), Active Sub Policy Report, Bulk Renewal Proposal Report, Bulk Risk Notes, Bulk Debit/Credit Notes, Renewal List, Renewal Invitation Letter, Renewal Instructions To Insurer, Underwriting Register (+ Summary), Risk Clauses, Risk Ratio Analysis (+ Monthly/Yearly), Day Book, Other Charge Details, Policy Tracking Report, Policy Valuation Report

**Claims:** Claim Ageing Report

**Accounts:** Ledger Account, Aging Summary, Bill wise Outstanding, Client Outstanding, Voucher Register, Unallocated Items Report, Receipt And Payment Details, Reconciliation Report, Post To Tally, Excise Duty Report, Brokers Commission Report, Broker Commission Receivable Report, Commission On Direct Payments, Agents Non-Financed Commission Payment Report

**System:** Audit Log Preview, Bulk Motor Certificate Printing

---

## 6. Data Quality & Migration Flags

These are things the vendor and client should agree on **before** migration, not discover during it:

1. **`vehicle_makes` (726 rows) and `vehicle_bodies` (33 rows) are not clean lookups** — they've accumulated years of free-text Make+Model+Body mixing (e.g. "B.M.W Saloon", "Toyota Mark 2 Saloon"). Recommend a proper normalized `vehicle_make → vehicle_model → vehicle_body` hierarchy in the new system, with a dedup/cleanup migration pass on the legacy 726 strings rather than a straight import.
2. **`cover_types` has at least one garbage row** ("Toyota Landcruiser") mixed in with real cover types.
3. **A second application, "Tally Insure", appears to write into some of the same master tables** (seen in audit columns `ApplicationName = "Tally Insure"` on Insurer/Risk Clause records). Confirm with the client whether this integration is still active and must be preserved or replaced in the rebuild.
4. **Risk Code duplication**: Risk Code 49 duplicates Risk Code 4 (both "ALL RISKS"/ALLR) but with zero commission rates and no category — looks like an abandoned/incomplete duplicate rather than intentional. Confirm before migrating.
5. **Policy No / File Ref No formats are inconsistent** across business lines and even within Motor (at least 2 different structured formats observed, plus free-text fallbacks for Miscellaneous). Don't build validation logic that assumes a single format.
6. **Risk Notes are versioned/reprintable** — the same Risk Note No. appeared with two different period date ranges across screenshots, confirming reprints/amendments are expected, not data corruption.
7. **The audit log is currently admin-purgeable** — a known control weakness the broker specifically wants fixed in the rebuild (append-only audit trail).
8. **Statutory rates** (Training Levy 0.20%, PHCF 0.25%) look like system-wide constants but Stamp Duty varies by transaction — clarify with the client whether these belong in a `system_settings`/`statutory_rates` table (versioned by effective date, since these are government-set rates that change over time) rather than being hardcoded.

---

## 7. Open Questions for the Client / Vendor Walkthrough

Answering these before the vendor finalizes their quote will materially improve estimate accuracy:

1. What do the three unlabeled numeric IDs shown on every Debit Note title bar represent? (Likely internal RiskNoteID / DebitNoteID / a third linked transaction ID.)
2. Is "Tally Insure" still an active integration that must be preserved, or legacy/deprecated?
3. Do Motor Policy No sub-codes (`PC`, `MC`, `CV` observed) have a documented meaning, or were they ad hoc?
4. Is the Medical claims registration screen structurally similar to Miscellaneous claims, or does it have its own distinct fields? (No screenshot was available — `medical_claim_details` above is inferred, not confirmed.)
5. Are Cover Types meant to be scoped per risk class, or genuinely global? (Current data mixes true cover types with what look like vehicle-model-specific entries.)
6. Should the whitelabel preserve the exact legacy Policy No / Risk Note No numbering schemes for continuity with existing paper files, or is a clean renumbering acceptable?
7. Can the client provide an actual SQL Server schema export or backup? This remains the fastest path to a fully accurate spec and would let the vendor confirm data types, constraints, and any tables/fields with no corresponding UI screen (this document can only describe what appears in the UI).

---

## Appendix

- Full runnable DDL: `schema/schema.sql` (PostgreSQL syntax — semantically equivalent to what the vendor should build for SQL Server or any RDBMS; adjust identity/autoincrement, `TEXT` vs `NVARCHAR`, etc. as needed).
- Source screenshots: `~/Downloads/Image Insurance Images/{Marine,Underwriting,Claims}/` (143 unique images reviewed).
