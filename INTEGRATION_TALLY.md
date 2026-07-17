# Tally Integration — "Post to Tally" (for the dev shop)

**What this covers:** how the accounting sync (the "Post to Tally" action in the rebuild) actually connects to Tally, the network architecture options, the voucher-import XML shape mapped to our schema, and the open decisions the client must answer before this can be quoted firmly.

**Status in the prototype:** the reference app's "Post to Tally" button currently just flips an in-memory `passedToAccounting` flag and generates a local double-entry journal. This document specifies what would sit behind it in the real AWS build.

---

## 1. What Tally exposes (there is no cloud REST API)

Tally (Tally.ERP 9 / TallyPrime) is an on-prem desktop app. Its integration surface:

| Mechanism | Direction | Use for | Notes |
|---|---|---|---|
| **XML over HTTP gateway** | read + **write** | Posting vouchers in; pulling ledgers/reports out | **The primary path.** Tally set to "act as server", listens on a port (default **9000**) on the LAN. POST an XML envelope, get XML back. |
| **ODBC driver** | read | Reconciliation / reporting pulls | SQL-style read access to Tally data. Not for writing. |
| **TDL (Tally Definition Language)** | in-Tally | Customizing Tally behavior/import maps | Only if logic must live inside Tally. |

**Ground-truth confirmation:** the legacy Smart Insure system already integrates this way — the `TblCompany` table carries `TallyServerIP` and `TallyServerPort` columns, i.e. it posts vouchers to a Tally instance over the network by IP + port. The rebuild replicates that boundary.

---

## 2. The network architecture is the real decision

Tally's gateway listens on the **office LAN**, on a Windows machine, and must **never** be exposed to the public internet. The rebuild runs on **AWS**. Three ways to bridge cloud → on-prem Tally:

### Option A — On-prem connector agent (recommended)
A small service on the office network (ideally the same machine as Tally). The cloud app enqueues postings; the agent consumes them, translates to Tally XML, and posts to `http://localhost:9000` locally.

```
[AWS rebuild app]--(HTTPS, authenticated)-->[queue / outbox]<--(poll)--[on-prem agent]--(XML/HTTP)-->[Tally :9000]
```

- Tally never touches the internet.
- Retries, failures, and Tally/office downtime are handled off the app's critical path (postings back up in the queue, drain when Tally is reachable).
- Clean audit trail of what was posted vs pending (mirrors our `tally_sync_log` table).

### Option B — Site-to-site VPN
Connect the AWS VPC to the office network so the app reaches the Tally host directly. Was in the original client brief (S2S VPN). Simpler conceptually, but posting synchronously across a VPN to a desktop Tally is fragile — a slow or asleep office PC stalls the app. If used, still post asynchronously (queue + worker), never inline with a user action.

### Option C — Relocate Tally to a cloud VM
App and Tally co-located. Uncommon, licensing-sensitive, usually not worth it.

**Recommendation:** Option A. It decouples the two systems, survives office downtime, and keeps Tally off the internet.

---

## 3. Voucher-import XML — mapped to our schema

Our `journals` + `journal_lines` map almost one-to-one onto a Tally voucher. A premium posting journal becomes one `VOUCHER` with its ledger lines:

```xml
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>Image Insurance Brokers Ltd</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <!-- one VOUCHER per journal (journals.id) -->
          <VOUCHER VCHTYPE="Journal" ACTION="Create">
            <DATE>20260624</DATE>                       <!-- journal.journalDate (YYYYMMDD) -->
            <VOUCHERTYPENAME>Journal</VOUCHERTYPENAME>
            <VOUCHERNUMBER>JV-2026-00001</VOUCHERNUMBER> <!-- journal.journalNo -->
            <NARRATION>Premium Renewal — 24/02/IMG/070/PC/28364</NARRATION>

            <!-- one ALLLEDGERENTRIES.LIST per journal_line -->
            <!-- Tally convention: ISDEEMEDPOSITIVE=Yes AND a NEGATIVE amount = DEBIT -->
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Acme Machinery &amp; Tools Ltd</LEDGERNAME>  <!-- ledger_accounts.name (DEBTOR) -->
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>-26408.13</AMOUNT>                                 <!-- debit → negative -->
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Intra Africa Assurance Co Ltd</LEDGERNAME>     <!-- insurer creditor -->
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>23625.00</AMOUNT>                                  <!-- credit → positive -->
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Commission Income</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>2625.00</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>Statutory Levies Control</LEDGERNAME>
              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
              <AMOUNT>158.13</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
```

### Field mapping
| Rebuild (`schema.sql` / prototype) | Tally XML |
|---|---|
| `journals.journalNo` | `VOUCHERNUMBER` |
| `journals.journalDate` | `DATE` (format `YYYYMMDD`) |
| `journals.narration` | `NARRATION` |
| `journal_lines.ledgerAccountId` → `ledger_accounts.name` | `LEDGERNAME` (**by name, not id — see §4**) |
| `journal_lines.side = debit` | negative `AMOUNT` |
| `journal_lines.side = credit` | positive `AMOUNT` |
| `policy_transactions.passedToAccounting` | set `true` only after Tally returns a success response |

Tally responds with an XML envelope containing `<CREATED>` / `<ALTERED>` counts and a `<LINEERROR>` on failure — the connector must parse this and only flip `passedToAccounting` on confirmed success, logging failures to `tally_sync_log`.

> ⚠️ **Version caveat:** exact tags differ slightly between Tally.ERP 9 and TallyPrime, and the debit/credit sign convention (`ISDEEMEDPOSITIVE` + amount sign) is a known foot-gun — validate against the client's actual Tally instance before trusting this shape. Confirm which version they run.

---

## 4. Two things that always break Tally integrations

- **Masters are matched by NAME, not id.** Tally posts against a `LEDGERNAME` string. Every client / insurer / agent ledger in the rebuild must correspond to an existing ledger in Tally, or be created there first. The legacy system has an entire **"Import Tally Masters"** screen (`frmImportTallyMasters` / `tblImportTallyMasters`) for exactly this. The rebuild needs the same master-sync step (push new/changed ledgers to Tally before posting vouchers that reference them), or postings silently fail or misfile. Budget for a master-sync flow, not just voucher posting.
- **Voucher type + open period.** The `VOUCHERTYPENAME` must exist in Tally and the `DATE` must fall in an open Tally period. This is why the rebuild's financial-period and day-close pieces matter — the two systems' periods have to stay aligned.

---

## 5. Open decisions the client must answer (blocks a firm quote)

1. **Which Tally version?** TallyPrime vs Tally.ERP 9 — changes the XML details and the connector library.
2. **Does Tally stay on-prem, or can it move?** Determines Option A vs B vs C above.
3. **System of record:** Does the new system become the book of record with Tally as a downstream export? Does Tally stay the book of record and the app feeds it? Or is Tally dropped once the rebuild's own GL is trusted? **This is the biggest cost lever** — it turns the integration from "bulletproof near-real-time sync" into "nightly batch export" (or nothing), which the dev shop prices very differently.
4. **Posting cadence:** real-time per transaction, or batched (e.g. nightly / on day-close)? Batched + queued is cheaper and more resilient.

---

## 6. Recommended build shape (if Tally is retained)

- **Async, queue-backed.** App writes to an outbox/queue; never posts to Tally inline with a user action.
- **On-prem connector agent** (Option A) drains the queue, does master-sync-then-voucher-post, parses Tally's response, writes results to `tally_sync_log`, flips `passedToAccounting` only on confirmed success.
- **Idempotency:** key each voucher by `journalNo` so re-sends don't double-post.
- **Reconciliation:** periodic ODBC/XML read-back from Tally to confirm the app's view matches Tally's ledgers (feeds the reconciliation module).
