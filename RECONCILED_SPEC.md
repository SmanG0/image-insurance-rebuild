# Image Insurance Brokers — Reconciled System Specification

**What this is:** the earlier rebuild spec (inferred from ~140 UI screenshots) reconciled against **ground truth extracted from the actual application binary** (`Tally Insure New.exe`, a VB6 app by Bitplus, white-labeled "Smart Insure") and its 324 Crystal Reports. No client data was used — everything here is structure, not records.

**Provenance of each fact:**
- `[XLSX]` — column-level detail from the real DB structure export Nikhil provided (`Real DB Export/Tally Insure Database Structure.xlsx`), 27 tables.
- `[BIN]` — table names, screen names, and menu structure extracted from the compiled binary (UTF-16 string analysis).
- `[RPT]` — the 324 Crystal Report definition files.
- `[INF]` — the earlier screenshot-inferred rebuild (`Scoping Docs (Inferred)/`).

---

## 1. Headline reconciliation

| Measure | Inferred rebuild `[INF]` | Ground truth | Gap |
|---|---|---|---|
| Database tables | 60 | **154+** `[BIN]` | +94 tables, mostly whole subsystems |
| Tables with column-level detail | 60 (inferred columns) | **27 confirmed** `[XLSX]` | 127 tables are name+purpose only |
| Application screens | ~35 seen in screenshots | **174 forms** `[BIN]` | full UI surface now known |
| Menu functions | partial | **64 menu entries** `[BIN]` | full navigation map |
| Reports / printed outputs | a handful seen | **324 report definitions** `[RPT]` | full output requirement |

The inferred rebuild captured the **master/lookup tables and a flattened policy-and-claim model**. It missed the transactional and financial engine that is the actual core of a broking platform, because that machinery never surfaces cleanly in screenshots.

---

## 2. Data model — 154 tables by subsystem

`✅` = full column-level detail available `[XLSX]`. Unmarked = name and purpose known `[BIN]`, columns still needed (from the DB export).

### 2.1 Masters & reference data
`tblclients ✅`, `tblclientsgroup ✅`, `tblclientstatus`, `tblclient` (legacy), `tblname`, `tblinsurers ✅`, `tblinsurersgroup ✅`, `tblcoinsurers`, `tblagents ✅`, `tblfinancers`, `tblintroducedby`, `tblemployee`, `tblgarage ✅`, `tbllossadjuster ✅`, `tblbusinesstypes`, `tblreligiondetails`, `tblcovertypes ✅`, `tblvehiclemake ✅`, `tblvehiclebody ✅`, `tblvehiclestatustype`, `tblriskclasscategories ✅`, `tblriskclassmemos ✅`, `tblriskclauses ✅`, `tblrisks ✅`, `tblrenewalclauses`, `tblclaimstatus ✅`, `tblclaimcategories ✅`, `tblclaimsettlementmode ✅`, `tbldvstatus ✅`, `tblpolicystatus`, `tbldocumentsmaster ✅`, `tblrequireddocuments`, `tblforeigncurrencies`, `tblcurrencyratemaster`

### 2.2 Company, system & configuration
`tblcompany ✅`, `tblcompanylist`, `tblcompanydates`, `tblbranches`, `tblmonths`, `tblsettings`, `tblpagesetup`, `tblbackuplog`, `tblmenus`
> **Rebuild implication:** multi-company + multi-branch + explicit financial-period (`tblcompanydates`, `tblmonths`) is baked in. The new system needs a company/branch tenancy model and period-close, not a single flat org.

### 2.3 Security & access control
`tblusers`, `tbluserrole ✅`, `tbluserrights ✅`, `tbluserrolerights ✅`

### 2.4 Quotations
`tblquotations ✅`, `tblquotationriskdetail`, `tblquotationriskclauses`, `tblquotationsinterestandsum`, `tblquotationsaccountingdetail`

### 2.5 Policy core & sub-policy (transaction-versioned)
`tblmainpolicy`, `tblpolicydetail ✅`, `tblpolicytransdetail`, `tblpolcytransdetail` (note: misspelled table in their live schema — carry or clean up deliberately), `tblsubpolicydetail`, `tblsubpolicydetailfc`, `tblmarinepolicydetail`, `tblmarinepolicytransdetail`, `tblmotorpolicytransdetail`, `tblmotorvehicledetail`, `tblmotorvehicledetailothercharge`
> **Rebuild implication — the single most important design decision:** the model is **transaction-versioned**. A policy (`tblmainpolicy`/`tblpolicydetail`) owns a stream of transaction records (`tblpolicytransdetail`) — one per new/endorsement/renewal/refund/addendum. Sub-policies (per vehicle/risk) mirror the same pattern. The inferred rebuild treated a policy as a single mutable row; the real system keeps an immutable transaction history. This must be decided up front — it touches every downstream table.

### 2.6 Policy attributes (per policy & per transaction)
`tblpolicyrisknotes`, `tblpolicyriskclauses`, `tblpolicyinterestandsum`, `tblpolicycomments`, `tblpolicydocuments`, `tblpolicytransrisknotes`, `tblpolicytransriskclauses`, `tblpolicytransinterestandsum`, `tblpolicytransothercharge`, `tblriskmemodetail`, `tblrisksdoculist`, `tblriskspremiumschedule`, `tblothercharge`
> Note the doubling: a base set (`tblpolicy…`) and a per-transaction set (`tblpolicytrans…`). Same versioning principle as 2.5.

### 2.7 Renewal shadow workspace
`tblpolicytransdetail_renewal`, `tblpolicytransaccountingdetail_renewal`, `tblpolicytranscoinsurersdetail_renewal`, `tblpolicytransinterestandsum_renewal`, `tblpolicytransothercharge_renewal`, `tblpolicytransriskclauses_renewal`, `tblpolicytransrisknotes_renewal`, `tblsubpolicydetail_renewal`, `tblsubpolicytransaccountingdetail_renewal`, `tbldeletedpolicytransdetail_renewal`, `tblrenewalhistory`, `tblrenewalhistory_renewal`, `tblaibchanges`, `tblaibchanges_renewal`, `tblaudit_renewal`
> **Rebuild implication:** the legacy app stages an entire draft renewal in a parallel `_renewal` copy of every core table, then commits it. This is a workflow/versioning concern the modern rebuild can solve more cleanly (draft status flag, or an event-sourced renewal), but the *requirement* — edit a full renewal without touching the live policy until confirmed — is real and must be designed for.

### 2.8 Coinsurance
`tblcoinsurers`, `tblpolicytranscoinsurersdetail`, `tblclaimcoinsurersdetail`, `tblclaimsettlementcoinsurersdetail`, `tblclaimregistrationdetailcoinsurer`
> **Rebuild implication:** risk is split across multiple underwriters on both the policy and the claim side. Entirely absent from the inferred rebuild. Non-negotiable for this broker (their insurer list confirmed co-insured placements).

### 2.9 Motor certificates (AKI) & motor proposal
`tblmotorvehiclecertificates`, `tblmotorvehiclecertificatescancel`, `tblmotorvehiclecertificatesdetail`, `tblmotorvehiclecertificatesissue`, `tblmotorvehiclecertificatesprint`, `tblmotorvehiclecertificatesprintdetail`, `tblmotorproposal`, `tblmotorproposalbroker`, `tblmotorproposalinsurer`, `tblmotorproposalvehdetails`
> Statutory motor certificate issuance/printing/cancellation (AKI) and the motor proposal capture flow.

### 2.10 Claims engine
`tblclaimregistrationdetail`, `tblclaimregistrationdetailcoinsurer`, `tblclaimsettlementdetail`, `tblclaimprogress`, `tblclaimsaudit`, `tbldeletedclaimsregistrationdetail`, `tblthirdpartyrecovery`, `tblvaluationrequest`, `tblbidders`, `tblbidderdetails`
> The inferred rebuild had claim *status/category lookups* only. The real engine covers registration → progress tracking → settlement → third-party recovery → salvage/valuation (bidders), across all classes (motor/marine/medical/misc/WC).

### 2.11 Accounting / general ledger / finance
`tbljournals`, `tbltransledgers`, `tbltransvouchers`, `tblledgermaster ✅`, `tblledgermaster_p`, `tblledgermaster_s`, `tblledgeropening`, `tblaccountdetails`, `tblpolicyaccountingdetail`, `tblpolicytransaccountingdetail`, `tblpolicytransaccountingdetailfc`, `tblquotationsaccountingdetail`, `tblsubpolicytransaccountingdetail`, `tblsubpolicytransaccountingdetailfc`, `tblbillmasters`, `tblbillallocations`, `tblbillallocationadjustment`, `tblreceipts`, `tblreceiptdetails`, `tbldirectpayment`, `tbldirectpaymentmoderemark`, `tblclientbouncedcheques`, `tblreconciliation`, `tblreconciliationmaster`, `tblreconciliationallocations`, `tblreconciliationvoucher`, `tbldayclosing`, `tblltavoucher`, `tblltavoucherdetails`, `tbltmpbrokeragesummary`
> **Rebuild implication — the biggest hidden subsystem.** This is a full double-entry ledger with journals, vouchers, bill allocation, receipting, bank reconciliation, day-closing, and foreign-currency accounting (`…fc`). It is what feeds the **Tally sync**. The inferred rebuild had one `tblledgermaster`. Building this is likely the largest single line item in any quote — and the reason "just rebuild the forms" would badly under-price the job.

### 2.12 Communications & letter templates
`tblcommunications ✅`, `tbllettertemplate`, `tbllettertemplate_parameters`, `tblstdletters`, `tblstdletters_parameters`
> Parameterised letter templates — this is the seam where the broker's #1 ask (automated renewal/claim emails) plugs in.

### 2.13 Report engine (data-driven)
`tblreports`, `tblreportfields`, `tblreportsgroup`
> **Rebuild implication:** the 324 reports are defined *in the database*, not hard-coded. The modern rebuild can decide to reproduce this as a report-builder or ship fixed reports — but the volume (§4) tells you the reporting workload is large regardless.

### 2.14 Audit & soft-delete
`tblaudit`, `tblclaimsaudit`, `tbldeletedpolicydetail`, `tbldeletedpolicytransdetail`
> Deleted records are moved to `tbldeleted*` shadow tables (soft delete). `tblaudit` is the purgeable audit trail already flagged as a controls weakness — the rebuild should replace it with an append-only, non-purgeable log.

---

## 3. Application feature map — 174 screens

Full form inventory grouped by function (from `[BIN]`). Each is a screen the rebuild must account for.

- **Login / security / setup:** frmLogin, frmChangePassword, frmPasswordConfirmation, frmUserRole, frmUsersSetup, frmUsersSetupRoleBased, frmCompanySetup, frmSelectCompany, frmBranchMaster, frmSetNewYear, frmSettingsNew, frmOthersettings, frmUtility, frmUpgrade, frmBackup, frmBackupNew, frmRestore
- **Client & party masters:** frmClientsMaster, frmClientsGroup, frmClientStatusMaster, frmClientSearch, frmClientDashboard, frmAgentsMaster, frmAgentPaymentsStatus, frmInsurersMaster, frmInsurersGroup, frmCoInsurers, frmFinanciers, frmIntroducedBy, frmEmployees, frmLossAdjuster, frmGarage, frmGarageDetailsTransfer, frmBidderDetails
- **Reference masters:** frmRiskClasses, frmRiskClassCategories, frmRiskClassMemos, frmRiskClauses, frmCoverTypes, frmVehicleMake, frmVehicleBody, frmBuisinessType, frmReligionmaster, frmClaimStatusMaster, frmClaimCategories, frmClaimSettlementMode, frmMotorStatusType, frmDVStatus, frmDocumentsMaster, frmLetterType, frmLetterTypeBody, frmRenewalClausesMaster, frmExchangeRate, frmForeignCurrency
- **Quotation:** frmQuotations, frmMotorProposal
- **Policy lifecycle:** frmPolicyFileCreation, frmMotorPolicyDetail, frmMotorPolicyDetail_Renewal, frmMotorSubPolicy, frmSubPolicy, frmSubPolicy_Renewal, frmSubPolicyMaster, frmSubPolicyCreation, frmSubPolicyTransaction, frmSubPolicyDuplicationRemoval, frmMotorVehicleDetail, frmMotorVehicleDetail (cancel variants), frmMiscellaneousPolicy, frmPolicyTransactions, frmPolicyStatus, frmPolicyComments, frmPolicyDocumentsList, frmRiskNote, frmRiskNote_Renewal, frmRiskNoteClauses, frmRenewalClauses, frmInterestAndSums, frmOtherCharge, frmMotorPolicySearch, frmMotorPolicyTransSearch (+ _Renewal), frmOutstandingSearch, frmVehicleInquiry
- **Motor certificates (AKI):** frmMotorCertificatePrinting, frmMotorCertificateReport, frmMotorVehicleCertificateGeneration, frmMotorCertificateCancellation, frmMotorCertificateBulkCancellation, frmCertificateIssueSearch
- **Claims (all classes):** frmClaimsRegister, frmMotorPolicyClaimRegistration (+Coinsurer, +Search), frmMarinePolicyClaimRegistration (+Coinsurer), frmMedicalPolicyClaimRegistration (+Coinsurer), frmMiscellaneousPolicyClaimRegistration (+Coinsurer), frmWorkmenCompensationClaimRegistration (+Coinsurer), frmClaimSettlement, frmClaimSettlementNew, frmClaimSettlementSearch, frmClaimProgress, frmClaimAgeingReport, frmClaimReports, frmThirdPartyRecovery, frmValuationReport
- **Accounting / finance:** frmLedgerMaster, frmLedgerOpening, frmLedgerReports, frmJournal, frmJournal_CreditNote, frmVoucherRegister, frmVoucherReports, frmVoucherSearch, frmReconcilation, frmReconciliation_New, frmReconciliationSingleEntry, frmRptReconciliation, frmBillAllocationSet, frmBillAllocationAdjustment, frmCreditNoteAdjustment, frmDayClosing, frmDirectPayments_Single, frmDirectPayments_Multiple, frmDirectPremiumPayments, frmDirectPaymentModeRemarks, frmRecieptAndPayments, frmBouncedCheques, frmAccountDetails, frmOtherChargeLedgerUpdate, frmVATModule, frmPostToTally
- **Communications:** frmCommunication, frmCommunicationClaims, frmCommunicationLettersRegister, frmSTDLetters, frmThankyouLetters
- **Documents / EDMS:** frmDocuments, frmUploadDocuments, frmDocumentsReceiptDetail
- **Import / export / Tally:** frmImportPolicyCreationDetails, frmImportReceiptDetails, frmImportTransactions, frmImportVehicles (+_Renewal), frmImportTallyMasters, frmExport, frmExportJX
- **Reporting engine:** frmReportsList, frmReportsGroup, frmReportsViewer, frmReportColumnFormatting, frmReportPrintPreview, frmEditReport, frmVerifyReports, frmVoucherReports, frmAnalysisReports, frmAnalysisReportsNew, frmStatistics, frmCrystalReportViewer
- **Utility / infra:** frmMain, frmBrowse, frmBrowseData, frmBrowseTransactions, frmTextEditor, frmWait, frmPopup, frmAbout

*(Full raw list of all 174 forms and 64 menu entries retained in the extraction working files.)*

---

## 4. Report catalog — 324 outputs by category

The reporting burden is concentrated exactly where the build effort is (claims, motor, renewals, accounting), not in the masters everyone starts with:

| Category | Count | | Category | Count |
|---|---|---|---|---|
| Claims (Claim + Claims) | **67** | | Audit trail | 22 |
| Motor | 40 | | Yearly | 18 |
| Pending | 30 | | Miscellaneous | 17 |
| Renewal | 26 | | Insurance | 11 |
| Production | 24 | | Communication | 10 |
| Client | 10 | | Reconciliation | 8 |
| Medical / Marine | 12 | | Day-closing | 6 |
| Quotation | 4 | | Debit/Endorsement/Bonds/Risk | ~10 |

Each `.rpt` embeds its own SQL query and field bindings — a further PII-free extraction pass (opening them in Crystal) yields the exact query behind every report.

---

## 5. Column-detail coverage & what still needs the DB export

Coverage after mining all PII-free static sources (the DB-structure xlsx, the `Deafult Masters.mdb` template, and the 324 Crystal Reports):

| Coverage tier | Count | % of 154 | Source |
|---|---|---|---|
| **Full** columns + types | **31** | ~20% | 27 `[XLSX]` + 14 `[MDB]` (4 net new: tblBusinessTypes, tblPolicyStatus, tblRiskMemoDetail, tblVehicleStatusType) |
| **Partial** — real column names, no types/keys | **32** | ~21% | recovered from report field bindings `[RPT]` (233 columns across 51 tables total) |
| **Name only** — no columns yet | **95** | ~59% | `[BIN]` |
| **Some column info (Full ∪ Partial)** | **63** | **41%** | — |

Supporting artifacts saved in `Ground Truth (binary + reports)/`:
- `schema_14_master_tables (from Deafult Masters.mdb).sql` — runnable `CREATE TABLE` DDL for 14 master tables (columns + Access types).
- `columns_recovered_from_reports.txt` — real column names per table, extracted from the 324 report field bindings.
- `table_join_map_from_reports.txt` — which tables each report joins together = an empirical **relationship / foreign-key map** (e.g. reports join `tblclaimregistrationdetail` ↔ `tblpolicydetail` ↔ `tblclients` ↔ `tblinsurers` ↔ `tbllossadjuster`).
- `all_154_tables.txt`, `all_174_forms.txt`, `all_64_menus.txt` — raw inventories.

> **Caveat on the "Partial" tier:** report bindings reveal only the columns a report *displays* — not the full column set, and no data types, primary keys, or foreign keys. Useful corroboration and relationship evidence, but not a buildable schema on its own.

**To finish the data model** (complete columns, types, PK/FK, indexes for all 154 tables), the one authoritative input is a **schema-only export of the live SQL Server database** — structure only, **zero rows, zero PII**. Fastest to obtain from Nikhil:
- SSMS → right-click the database → **Tasks → Generate Scripts → Script entire database → Advanced → "Types of data to script = Schema only"** → single `.sql` file; **or**
- `mssql-scripter --schema-only`; **or**
- an `INFORMATION_SCHEMA.COLUMNS` / `sys.foreign_keys` dump to CSV.

Any of these is one file, contains no customer records, and lifts the data model from 41% to ~100%.

**To finish the business logic** (premium rating, commission calculation, accounting postings, endorsement/renewal math, validation rules), the inputs are: (a) SQL Server Profiler traces while operating the running app against anonymized data, and (b) deeper decompilation of the VB6 rating/accounting routines. See `EXTRACTION_SCORECARD.md`.
