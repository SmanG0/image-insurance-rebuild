# Rebuild v2 — Ground-Truth Schema

This supersedes the earlier `Scoping Docs (Inferred)/schema/schema.sql`. That version was **inferred from ~140 UI screenshots** and modelled 60 tables. This version is grounded in the **actual 154-table legacy system** reverse-engineered from the Tally Insure (Bitplus/VB6) binary, its 324 Crystal Reports, and the real DB-structure export.

## What's here
- **`schema.sql`** — a modern PostgreSQL schema (target: AWS RDS/Aurora), **73 tables, 170 foreign keys**. ✅ Validated — loads clean into PostgreSQL 16.

## What changed vs the inferred rebuild
| | Inferred (v1) | Ground-truth (v2) |
|---|---|---|
| Basis | UI screenshots | Real DB structure + binary + reports |
| Tables | 60 (guessed) | 73 (consolidating 154 real legacy tables) |
| Accounting / GL | 1 table | Full double-entry: journals, lines, vouchers, bills, allocations, receipts, reconciliation, day-close, bounced cheques |
| Policy model | flat rows | Transaction-versioned (policy → transaction stream) |
| Coinsurance | absent | modelled on policy + claim sides |
| Renewals | absent | `lifecycle_status` draft workflow (replaces 15+ legacy `_renewal` tables) |
| Motor certificates (AKI) | absent | present |
| Claims | status lookups only | registration → progress → settlement → recovery → salvage |
| Multi-company/branch/period | absent | present |
| Audit | (as legacy) | append-only `audit_log` (fixes the purgeable-audit weakness) |

## Legacy 154 → modern 73: the consolidation decisions
The modern schema is **not** a 1:1 copy — it deliberately collapses legacy artifacts:
- **`*_renewal` shadow tables (15+)** → a single `lifecycle_status` (`draft`/`active`/`superseded`) on `policy_transactions`. A renewal is drafted in place, not in a parallel table set.
- **`*fc` foreign-currency variants** → `currency_id` + `exchange_rate` columns on the base tables.
- **`tbldeleted*` shadow tables** → soft delete (`deleted_at`) + `audit_log`.
- **base-vs-`trans` table doubling** (e.g. `tblPolicyRiskNotes` + `tblPolicyTransRiskNotes`) → single child tables keyed to `policy_transaction_id`.
- **Legacy int codes** (`PolicyCode`, `CoCode`, …) → UUID PKs, with a `legacy_code` column on every table for one-to-one migration mapping.
- **Audit boilerplate** (`UserID/EntryDate/CSysDate/HostName/ApplicationName`) → `created_at/by`, `updated_at/by`, and `audit_log`.
- **Dropped**: `tblmenus`, `tblpagesetup`, `tbltmpbrokeragesummary`, `tblpolcytransdetail` (misspelled dup), and the report-engine tables (`tblreports/fields/group` → handled by a BI layer, not core schema).

## Fidelity — what's confirmed vs proposed
Each table/column in `schema.sql` is tagged:
- `[XLSX]` — confirmed from the real DB-structure export (27 tables, incl. the full `risks` rating engine, `policies`, `clients`, `ledger_accounts`).
- `[MDB]` — confirmed from `Deafult Masters.mdb` (14 master tables).
- `[RPT]` — column names recovered from Crystal Report bindings (e.g. `claims`, `policy_transactions`, `sub_policies`, `motor_vehicle_details`).
- `[BIN]` — table known to exist; columns are a **modern design proposal** to be verified/completed against the schema-only DB export.

Confirmed column detail (`[XLSX]`+`[MDB]`+`[RPT]`) currently backs ~41% of tables. The `[BIN]` tables are structurally correct (right entity, right relationships) but their exact columns/types await the schema export.

## The one input that finishes this
A **schema-only export of the live SQL Server DB** (structure only — zero rows, zero PII) completes every `[BIN]` table's columns/types/keys and lifts the data model to ~100%. See `../EXTRACTION_SCORECARD.md` for the exact request to send Nikhil. That is the step from a 6/10 to a 7/10.

## Highlights worth reviewing with the dev shop
- **`risks`** carries the entire rating engine (per-risk commission rates, basic rate, minimum premium, stamp duty, PCF, VAT, sum-insured grid config, AKI certificate eligibility) — pricing lives in reference data, not in code.
- **`policy_transactions`** is the versioned heart: every new/renewal/endorsement/refund is an immutable row; `passed_to_accounting` is the Tally hand-off flag.
- **Accounting (section 10)** is the largest subsystem and the biggest single build item — it's what a screenshot-only estimate would badly under-price.
