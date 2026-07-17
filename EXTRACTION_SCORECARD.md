# Extraction Scorecard — What This Exercise Gained

**Question:** on a 1–10 scale where **10 = what we have is enough to build the full replacement system**, where are we?

## Overall: **6 / 10**

Static, PII-free reverse-engineering has now been pushed to its practical ceiling. Trajectory:

```
Screenshot-only rebuild ............................ ~2 / 10
+ binary extraction (154 tables, 174 forms, reports) ~4 / 10
+ .mdb schema + 324-report field/relationship mining ~6 / 10   ← WE ARE HERE
+ schema-only DB export (all 154 tables' cols/types/keys) ..... ~7 / 10   ← next step, no PII
+ SQL Profiler on running app + rating/accounting logic ....... ~8.5 / 10
+ anonymized data for migration testing ....................... ~9–10 / 10
```

**We have taken this as far as the files alone allow.** The jump from 6 to 7 requires one thing the binary and reports physically cannot contain: the authoritative database schema (complete columns, data types, primary/foreign keys for all 154 tables). That lives only in the SQL Server catalog — obtainable as a **schema-only export with zero rows and zero PII** (see bottom).

---

## What the extra passes added (4 → 6)

- **+14 tables of full column/type detail** from `Deafult Masters.mdb` (the app's default-masters template) — 4 of them net new beyond the documented 27. Full detail now covers **31 tables**.
- **233 real column names across 51 tables** recovered from the 324 Crystal Report field bindings — including the transactional core (`tblpolicytransdetail`, `tblclaimregistrationdetail`, `tblpolicydetail`, `tblmotorvehicledetail`). Column-level info now touches **63 of 154 tables (41%)**, up from 27.
- **An empirical relationship map** — which tables each report joins = real foreign-key evidence (e.g. claims join to policy → client → insurer → loss-adjuster). This corroborates and corrects the inferred relationships.

All saved to `Ground Truth (binary + reports)/`.

---

## Scored by dimension

| # | Dimension | Was | Now | What's still missing for a full build |
|---|---|---|---|---|
| 1 | Table inventory | 10 | **10** | — complete |
| 2 | System architecture & relationships | 9 | **9** | report join-maps confirmed the shape; a few edge FKs unverified |
| 3 | Feature / screen inventory | 9 | **9** | — 174 forms + 64 menus enumerated |
| 4 | Screen-level behaviour | 3 | **3** | exact fields, validation, on-screen calcs per form |
| 5 | Column-level data model | 2 | **4** | types/keys + full column sets for 123 tables; 41% now have *some* columns but only 20% are complete |
| 6 | Business logic | 2 | **2** | rating, commission, accounting postings, endorsement/renewal math — the formulas |
| 7 | Report definitions | 4 | **6** | table+field usage now known per report; exact SQL/layout still inside each `.rpt` |
| 8 | Integrations (Tally / AKI / comms) | 2 | **2** | how the postings, certificate gen, and messaging actually work |
| 9 | Data & migration mapping | 0 | **0** | everything — waits for anonymized export, by design |

---

## The single step to 7: a schema-only DB export (no PII)

This is the whole gap. A schema-only export completes the column/type/key model for all 154 tables and takes dimension 5 from 4 → 9, moving the overall to **7**. It contains **no customer records**.

**Ask Nikhil for any one of these** (all produce structure only, zero rows):
1. **SSMS** → right-click database → **Tasks → Generate Scripts → Advanced → "Types of data to script = Schema only"** → one `.sql` file.
2. `mssql-scripter --schema-only -S <server> -d <db> -f schema.sql`
3. A dump of `INFORMATION_SCHEMA.COLUMNS` + `sys.foreign_keys` to CSV.

**Alternative (needs your explicit OK):** the same schema could be extracted from the quarantined `.bak` on the Desktop *without reading any customer data* — a schema-only extraction reads the structure catalog, not the rows. But that means opening the file you told me to quarantine, and it requires standing up a local SQL Server (Docker) to restore it. I will **not** touch that file unless you explicitly say to. The Nikhil route is cleaner, faster, and keeps the backup sealed.

## Beyond 7 (for completeness)
- **7 → 8.5:** run the app in a Windows VM with SQL Profiler capturing every query against anonymized data — yields the real business logic (dimensions 4, 6, 8). Blocker: the `tblcompany.RegKey` license check may be machine-bound — confirm with Nikhil it launches on a fresh VM.
- **8.5 → 10:** anonymized data export for migration mapping and acceptance testing (dimension 9).
