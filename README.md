# Image Insurance Brokers — System Rebuild

Reference package for rebuilding the insurance-broker back-office system currently run on the legacy **Tally Insure / "Smart Insure"** application (a Visual Basic 6 desktop app on SQL Server). This repository is the specification and working reference the development team should build the new (AWS-hosted) system against.

> **Note on data:** All customer names, PINs, emails, policy numbers, and vehicle registrations in this repository are **fabricated demo data**. No real client or policy information is included. The legacy vendor's proprietary binaries and reports are intentionally excluded.

## What's here

| Folder / file | What it is |
|---|---|
| **`RECONCILED_SPEC.md`** | The master spec — the real 154-table data model grouped into subsystems, the 174-screen feature map, and the 324-report catalog, reconciled against the original screenshot-based scoping. Start here. |
| **`EXTRACTION_SCORECARD.md`** | Honest assessment of how complete the reverse-engineering is (what's confirmed vs. still needed), and what inputs finish the picture. |
| **`INTEGRATION_TALLY.md`** | How the accounting sync to Tally ERP works — the XML/HTTP voucher format mapped to the schema, network architecture options, and open decisions. |
| **`Rebuild v2 (ground-truth)/`** | The modern target database schema (`schema.sql`, PostgreSQL, ~73 tables) + a README explaining the legacy→modern consolidation. **This is the schema to build to.** |
| **`Ground Truth (binary + reports)/`** | Raw structural evidence extracted from the legacy system: full table list (154), form list (174), menu list, recovered column names, table-join map, and master-table DDL. |
| **`Real DB Export/`** | The legacy database's real structure export (27 tables with full column/type/PK detail) — structure only, no data. |
| **`Scoping Docs (Inferred)/`** | The earlier scoping pass (inferred from UI screenshots) — superseded by `Rebuild v2` but useful for context and the pain-points write-up. |
| **`Simple DB Management/`** | A working **front-end reference build** (Next.js + React + TypeScript) demonstrating every module — masters, underwriting, versioned policy transactions, renewals, claims, accounting/GL, coinsurance, reconciliation, certificates, role-based access. Runs on in-memory demo data. **Build the real system to match this behaviour.** |

## Running the reference front-end

```bash
cd "Simple DB Management"
npm install
npm run dev
# open http://localhost:3000
```

It runs entirely in the browser on seeded demo data (no backend/database required). Toggle **"◆ Dev Reference"** in any module's top bar to see, per screen, which legacy form and which target schema table(s) it maps to.

## Fidelity legend

Throughout the docs and `schema.sql`, items are tagged by how they were confirmed:
- confirmed from the real DB structure export,
- confirmed from the legacy master-data template,
- recovered from the legacy report definitions, or
- known-to-exist with a proposed modern design (to be confirmed against a full schema export).

See `EXTRACTION_SCORECARD.md` for what's still needed to reach 100%.
