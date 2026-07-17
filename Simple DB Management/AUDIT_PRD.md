# Smart Insure — UI/Interaction Audit & PRD

**Prepared:** 2026-07-08
**Purpose:** A UI/interaction-level audit of the legacy "Smart Insure" desktop application (Image Insurance Brokers Ltd), reviewed screenshot-by-screenshot, to catch buttons, micro-interactions, dialogs and behavioral details that a data-model-only spec would miss. Companion to `Image Insurance - DB Schema/DATABASE_SCHEMA.md` (data model); this document covers screens, controls, and behavior.

**Source material:** 155 screenshots across three folders (`Claims/` 34, `Marine/` 12, `Underwriting/` 109), minus 12 exact/near-duplicate images (skipped, noted below) and 1 irrelevant WhatsApp image not part of the software. **143 unique screens/states were opened and visually reviewed** for this audit — a strong majority of the full set, and effectively all non-duplicate content.

**Duplicates skipped (filename contained "DUPLICATE", confirmed redundant with an already-reviewed image):**
- Claims: Claim Registration Motor form (Claim Category dropdown open); Claim Registration Motor (policy detail, no error); Claim Registration Motor (same Claim Category error dialog); Claims Registration menu (Motor/Marine/Medical/Misc/WIBA); Claims Registration submenu (Motor/Marine/Medical/Misc/WIBA)
- Underwriting: Clients Master (Edit Record tooltip); Debit Note Misc (Interest And Sum popup, Fire stock VAT); Print options dropdown (Risk Note/Debit Note/Communication Letter/Motor Requisition Form); Risk Note document (clauses 14-23, page 1); Risk Note popup zoomed (clauses/warranties/excesses, All Risks); Underwriting menu (Transactions-New submenu, none selected); Underwriting Transactions New submenu (Miscellaneous highlighted)

---

## 1. Inventory (exhaustive, by module)

### 1.0 Global app shell / navigation (all screens)

- Title bar: `Smart Insure IMAGE INSURANCE BROKERS LTD (01-01-2010 To 31-12-2037)` — shows company + active fiscal window on every window.
- Top menu bar, consistently present: **System | Masters | Underwriting | Claims | Reconciliation | Reports | Help**.
- Every data-entry form (Clients Master, Insurers Master, Agents Master, Risk Classes, Policy Creation, Debit Note, Claim Registration, etc.) shares an identical toolbar row of icons directly under its own title bar:
  - Book/open icon (List/Search)
  - Pencil/edit icon — tooltip confirmed: **"Edit Record (Ctrl+E)"**
  - Scissors icon (Cut)
  - Floppy-disk icon — tooltip confirmed: **"Save Current Record (Ctrl+S)"**
  - Red-X icon — tooltip confirmed: **"Cancel Changes (Ctrl+Z)"**
  - Hand-pointing-left icon — tooltip confirmed: **"Move to First Record (Ctrl+F)"**
  - Hand-pointing icon — tooltip confirmed: **"Move to Previous Record (Ctrl+P)"**
  - Two more hand-pointing icons (unlabeled in captured screenshots — inferred Move Next / Move Last by symmetry, not directly confirmed)
  - Red circular icon (likely Close/Exit — not directly confirmed by tooltip)
- Status bar at bottom of every window: company name (left), current user (e.g. "Admin"), record mode indicator (**"New Record"** / **"Edit Record"** / sometimes **"Error!"**), current system date, current time, CAPS/NUM/INS lock indicators, and a taskbar weather widget (desktop chrome, not app-relevant).
- Many entry forms show a blue status/help bar at the very bottom of the window with in-context text, e.g. **"Note: Press Alt + C To Create/Ammend New Master Field"** [sic, typo in original] on Policy Creation screens — a keyboard-shortcut hint for inline master-data creation from within a transactional screen.
- Browse/search popups (triggered by "..." buttons next to lookup fields) open a small floating **"Browse"** window: type-ahead text box, live-filtered list, and a record-count label (e.g. "2222_ Records Found", "39_ Records Found", "8_ Records Found", "46_ Records Found"), with **Ok / Cancel** buttons.
- Generic **List/Search** popup (different from the small Browse popup) used for master-table admin lookups: has **Query** / **Find** collapsible bars, a **Result** data grid, and a footer message like **"51 record(s) found. search complete."** / **"947 record(s) found. search complete."** / **"56 record(s) found. search complete."**; **Close** button.

### 1.1 System menu

- **System** menu items: Change Company, User Role, Users Setup, Settings, Import Masters From Tally, **Utilities ▸** (Backup, Restore, Compact & Repair, Check & Update Database, Set Year End, Audit Setup, Audit Log Purge), Import Masters From File, Day Closing, Change Password, Log Off, Exit.
- **Backup Database** dialog: fields "Backup File Path" (+ "..." browse), "Backup File Name"; **Ok / Cancel** buttons.
  - Confirmation dialog on success: **"Message"** popup, info icon, text **"Database Backup taken Successfully."**, single **Ok** button.

### 1.2 Masters menu

- Full menu list confirmed via two separate screenshots (top portion cropped differently each time): **Company Setup, Clients, Insurers, Agents, Risk Classes ▸** (Risk Note Detail, Risk Class Category, Risk Classes, Risk Clauses), **Cover Types, Policy Status, Buisiness Type** [sic], **Motor Policy ▸** (Vehicle Make, Vehicle Body, Motor Status Type, Motor Certificate Generation), **Claim Status, Loss Adjuster, Employees, Claim Settlement Mode, Claims Category, Documents, Currency Setup, Renewal Clauses, Account Details, Policy Comments, Branch Master, Ledger Master, Other Charges, Currency Exchange Rate, Garage, Binder Details, Client Status, Ledger Opening, Letter Type ▸** (Template, Body), **DVStatus, Introduced By, Direct Payment Mode Remarks, Religion Master, Valuer Master**.

**Clients Master screen**
- Fields: Category (dropdown: Individual/Company), Client Group (dropdown + "..." browse), Title (dropdown Mr./Ms./Mrs./M/s) + Initial, First Name, Middle Name, Last Name, Client Name, Ledger Name, Client Print Name, Account No (+ "..." browse), C/o or Contact Person, PIN, Occupation, Town, Address (multiline scrollable), P.O. Box, Physical Address (multiline), Fax No., Postal Code, Branch (dropdown), Telephone, Mobile, DOB/DOI, ClientStatus (dropdown), Email, In Active? (checkbox), Other Personal Info (multiline), Instructions, Reason For In Active (multiline), Introduced By (dropdown), Religion (dropdown, default "N/A"), Prefered Insurer (dropdown, default "None").
- Confirmed toolbar tooltips on this exact screen: Cancel Changes (Ctrl+Z), Edit Record (Ctrl+E), Move to First Record (Ctrl+F), Move to Previous Record (Ctrl+P), Save Current Record (Ctrl+S).
- Sample populated record observed: "JOHN KAMAU (MR.)", Client Group "Sundry Debtors", full address/PIN/email filled in — confirms real production data used for the audit.

**Insurers Master screen**
- Fields: Insurer Group (dropdown + browse), Short Name, Name, Alias Name, Contact Person, Designation, Ledger Name, Occupation, PIN, Address (2 lines), Town, P.O. Box, Telephone, Mobile, Fax, Email.
- List/Search result grid columns: InsurerCode, InsurerName, ContactPerson, LedgerName, CategoryCode, Occupation, PIN, Address1 — 51 records (matches DB doc).

**Agents Master screen**
- Fields: Agents Code, Payroll No., Name, Contact Person, Ledger Name, Alias Name, Category (dropdown, e.g. "AGENTS"), Occupation, PIN, Address, Town, Telephone, P.O. Box, Mobile, Fax, Email.
- Right-hand panel: **Agent Commission Detail** grid — Sr No | Risk Class | A/Comm % | Mgmt Fees % — one row pre-populated per every risk class in the system (MVAC In Patient, MVAC Out Patient, African Air Rescue, All Risk, All Risks, Boiler, Bond, Burglary & Hold-Up, Carrier's Liability, Cash In Transit, Comprehensive, Contractor Plants & Machinery, Contractors All Risks, Contractors Performance Bond, Directors And Officers Liability, Domestic Package (HHC), etc.) — confirms per-agent, per-risk-class commission override is a full matrix, not sparse.

**Risk Classes screen** (the rating engine)
- Header fields: Risk Code, Short Name, Claim Ref, Description, Classification (dropdown: Miscellaneous/Motor/etc.), Category (dropdown), Is Binder? (checkbox), Inactive (checkbox), Restrict Ammendments? [sic] (checkbox).
- Commission Rates (%) box: Broker, Agency, Direct, Binder.
- Tabs: **Risk Note Details | Other Details | Premium Schedule | Document List for Claim Reg. | More Details**
  - *Risk Note Details*: "Select All" checkbox + scrollable checklist of RiskClassMemoName items (Additional Details, Area limit, Area Limits, Basis Of Valuation, Benefits, Cert./Cover Note No., Clauses/Warranties/…, Conveyance, Cover Summary, Cover-F&T/ICC(b), Cover-TPO/ICC(c), Declaration No., Drivers, Use, Policy, Vessel, Open Cover No., Section A/D/G/J/M, Marks & Nos., etc.); right pane shows free-text memo body for the selected item; footer button **"Print Risk Note Template"**.
  - *Other Details*: No Of Interest & Sum Grid Cols, No Of First Description Cols, Column 1 (Text) label, Column 2–4 (Number) labels each with decimal-places box + "Show Total" checkbox + "Numeric?" checkbox, Column 5/6 (Text), Column 7/8 (Text); checkboxes: Show Interest And Sum Group, Print Totals For Sum Insured on Insurance Register, Exclude From Insurance Register, Supress Sun Insured On Schedule [sic].
  - *Premium Schedule*: Basic Premium, Rate(%), Minimum Premium, Renewable? (Yes/No dropdown); grid — Premium Description | Free Limit | Rate (%) | Prorate (Yes/No) — rows e.g. No Claim Disc., Political & Terrorism, Riot & Strike, S.R.C.C./War, Special Perils, Windscreen, Radio Cassette; footer: Stamp Duty Amount, Policy Charge Amount, Lead Gen. Amount, Lead Gen. Rate, VAT Rate.
  - *Document List for Claim Reg.*: "Select All" + checklist of claim-document names (Alarm report form, Assessors report, Bank statement for three months preceeding the date of loss, Cash sale receipts/ETR Receipts, Certificate of dependancy, Certificate of dependency (LD 132) duly completed, Certificate of examination and test of vehicle, Certified copy of payslip for the last three months prior to the injury, copy certificate of incorporation, Copy Form of surrrender of deceased's National ID card to civil registrar, copy of agreement contract between the insured and the suspect, Copy of burial permit, Copy of certified cheque (Being payment to the labour office), …).
  - *More Details*: "Renewal Letter Details" — single-select radio group: Print Motor Policies Format When Printing Renewal Letter? / Print Domestic Package Format… / Print Club Mans Insurance Format… / Print Personal Accident Cover Format… (none selected in the observed screenshot).
- List/Search grid of all Risk Classes (56 records): RiskCode, RiskShortName, RiskName, ClaimReferer [sic], classification/category codes, BrokerCommisionRate, AgencyCommisionRate, DirectCommisionRate, mGridCols, GridCol1Name, GridCol2Name — confirms the per-risk-class dynamic-grid config is visible/editable from this same master list.
- **Data-quality confirmation:** Risk Code 4 (ALLR / "ALL RISKS", Classification=Miscellaneous, Category=ALL RISKS, Broker Comm 10%) vs Risk Code 49 (ALLR / "ALL RISK", Classification=Miscellaneous, **Category blank**, **all commission rates 0.00**) — visually confirms the duplicate/abandoned Risk Code flagged in the DB schema doc.

**Vehicle Body master** (Masters ▸ Motor Policy ▸ Vehicle Body): minimal add/edit popup — Code (auto, greyed), Name (free text). Confirms this is a flat unstructured lookup, consistent with the DB doc's pollution warning (33 rows, rows 24–33 actually vehicle makes).

**List/Search browse screens for other master lookups** (all use the same List/Search chrome): Policy Status (5 populated rows: Current, Cancelled, Lapsed, Endorsement, File Closed As No Claim — plus 2 unused numbered slots), Cover Types (39 records incl. "Toyota Landcruiser" bad-data row confirmed visually sitting among real cover types like Marine Cargo/Marine Hull), Risk Clauses (947 records, columns RiskClauseName / RiskCode / RiskClauseDescription), Vehicle Body (33 records, rows 24+ visibly polluted with vehicle makes e.g. "Isuzu Dmax"), Vehicle Make (726 records, visibly polluted e.g. "B.M.W Saloon", "Toyota Mark 2 Saloon", "Mercedes Benz C180 Kompressor" — confirms Make+Model+Body conflation).

### 1.3 Underwriting menu & screens

- Full **Underwriting** menu confirmed: **Quotations ▸, Policy Communication, Policy File Creation ▸** (Motor, Marine, Medical, Miscellaneous), **Transactions ▸** (New ▸ Motor/Marine/Medical/Miscellaneous, Addendum ▸, Refund (Credit Note) ▸, Renewal ▸ Motor/Marine/Medical/Miscellaneous, NILL Endorsement ▸), **Direct Payments, Policy Renewal Invitation ▸, Motor Vehicle Cancellation, Motor Certificate Issue, Motor Certificate Cancellation, Motor Vehicle Inquiry, Accounts ▸** (Receipts, Payments, Journal, Bill Allocation Adjustment ▸), **Motor Proposal, Search ▸, Statistics, Standard Letters, Policy Valuation Entry, Motor Certificate Transfer to Branch/HO**.

**Policy Creation — Motor Policy**
- Fields: File Ref No (+ "F2" hint button, + "Documents" button top-right, greyed until saved), Transaction Date.
- Policy Detail: Client Name (+ "..." browse), Insured, Agent (dropdown — includes synthetic **"DIRECT BUSINESS"** entry confirming the sentinel no-agent record), Risk Class (dropdown — Motor Commercial (Comprehensive), Motor Commercial (T.P.O), Motor Contigency Liability [sic], Motor Cycle, Motor Cycle (T.P.O), Motor P.S.V (Comprehensive), Motor P.S.V (T.P.O), Motor Private (Comp), Motor Private (T.P.O), Motor Trade, MTR.P.T.A Cover), Cover Type (dropdown — Carrier's Liability, Comprehensive, East African Cover, Fire & Theft, Motor Cycle, Third Party Only, **"Toyota Landcruiser"** [bad data confirmed live in this dropdown], Tuk Tuk), Insurer (dropdown, alphabetic type-ahead — African Merchant Ass. Co Ltd, AIG Kenya Insurance Co. Ltd, APA Insurance Co Ltd, Apollo Life Insurance Ltd, Blue Shield Insuratne [sic] Co. Ltd, British American Insurance Co., Cannon Assurance (K) Ltd, CFC Life Assurance Co. Ltd, …), Policy No, Branch (dropdown), Policy Status (radio: Current/Canceled), Commencement Date, Expiry Date, Days (auto), Inception Date, Broker Comm. Rate, Agent Comm. Rate, Binder Comm. Rate, Is Cancel? (dropdown), Renewable? (dropdown), Calc. Prorata? (dropdown), Remarks (multiline).
- Footer note on every Policy Creation window: **"Note: Press Alt + C To Create/Ammend New Master Field"**.

**Policy Creation — Miscellaneous Policy**
- Identical layout/fields to Motor variant (confirms DB doc's "pixel-for-pixel identical" observation), except Risk Class dropdown lists Miscellaneous classes (African Air Rescue, All Risk, All Risks, Boiler, Bond, Burglary & Hold-Up, Carrier's Liability, Cash In Transit…).
- File Ref No accepts arbitrary free text in practice — observed values: `T.B.A - SUMMIT`, `ALL RISKS - MARY`, `MC:153035` — confirms inconsistent numbering scheme.
- Risk Class = "MARINE" observed here, confirming Marine is modeled as a Risk Class value inside the generic Misc Policy screen, not a separate business-line screen.

**Debit Note — Motor Policy / Miscellaneous Policy** (the core transactional billing screen)
- Title bar top-right shows **3 unlabeled numeric codes** (e.g. "85583 93416 91337", "91576 93635 91576", "93650" alone in another) on every Debit Note screen — visually confirms the open question in the DB doc about what these represent; likely RiskNoteID / DebitNoteID / a third linked ID, but no labels are shown anywhere in the UI.
- Fields: File Ref No (+F2, + a small "C" button next to it — likely "Clear"), Transaction Date, Eff. From.
- Policy Detail block: Client Name, Insured, Insurer, Risk Class, Policy No, Branch, Commencement Date, Expiry Date, Days (+Refresh button), Renewal From/To + Days, Currency (defaults "KSHS") + exchange-rate box, Endorsement No, Ins D/N No, D/N No (system-assigned), Days.
- **Business Type**: radio group — New / Renewal / Addendum / NILL Endorsement / Refund (Credit Note) — plus an adjacent small numeric sequence box (endorsement/instance number).
- Checkbox: "Is Financed?"
- Tabs vary slightly by business line:
  - Motor: **Sub Policy Detail | Premium Schedule | Total Premium Details | Co-Insurers**
  - Miscellaneous/Marine: **Sub Policy Detail | Premium Details | Total Premium Details**
  - *Sub Policy Detail*: grid Sr No | Name | Gross | Other Charges | Total Due; Add / Edit / Delete buttons; Remarks field (auto-populated e.g. "MOTO/24/02/IMG/070/PC/28364", "MARN/MC:153035").
  - *Premium Schedule* (Motor): grid columns Free Limit | Basic Premium | Rate(%) | Sum Insured | F.A.P. | Premium | **Comment** (dropdown per row: **Can enhance / Fixed / Free / No Cover / Optional**) | F.A.P Before No Claim Disc; rows: No Claim Disc, Political & Terrorism, Riot & Strike, S.R.C.C./War, Special Perils, Windscreen, Radio/Cassette, Car Enhancements, P.L.L Per Person.
  - *Premium Details* (Misc/Marine): Basic Premium row (Rate%, Sum Insured, F.A.P.) + grid rows Riot & Strike / Other Charge1 / Other Charge2 / Special Discount (each with a "BP" flag column, indicating charge computed off Basic Premium); footer Gross Premium, Other Charge, Total Due.
  - *Total Premium Details*: **Statutory Details** box (Gross Premium, Training Levy rate+amt, PCF rate+amt, Stamp Duty, Document/Policy Charge, Other Charge, Total Due) alongside **Broker Commission** box (Broker Comm., Agent Comm., Binder Comm., Operational Cost, W/H Tax, Excise Duty + "Excise Duty Paid By Client" checkbox).
- Bottom-left button row present on every Debit Note screen: **Schedule | Risk Details | Debit Note Narration | Print Documents | Documents**.
  - "Print Documents" opens a small dropdown menu (confirmed twice): **Risk Note / Debit Note / Communication Letter / Motor Requisition Form**.
- Checkboxes near the footer: "Print Pro Rata on Risk and Debit Note", "Print on Preprinted Paper".
- Red helper text shown on-screen: **"ON RENEWAL SYSTEM WILL CALCULATE ON LAST UPDATED RATINGS"**.

**Sub Policy Creation popup** (opened via "Add" on the Sub Policy Detail grid)
- Fields: File Ref No (readonly), Insured (readonly), "Add Sub Policy" button, Sub Policy Name (editable/dropdown) + "Refresh" button.
- Tabs: **Premium Details | General**.
  - Premium Details: Prev. Sum Insured, New Sum Insured, Basic Premium row (Rate%, Sum Insured, F.A.P., Premium, Prorate?) + Riot & Strike / Other Charge1 / Other Charge2 / Special Discount rows; footer Gross Premium, Other Charge, B.P Amount Before No Claim Disc., Total Due.
  - Buttons: **Save, Close**.

**Interest And Sum popup** (Miscellaneous Debit Note — itemized sum-insured schedule)
- Grid: Item No | Description | Amount (KSHS) — free-text description field, observed real entries: "On stock in trade consisting of all kinds of hardware" (7,500,000.00), "On furniture, fixtures and fittings, computers, U.P.S," (1,500,000.00), "Add 16% VAT on items No. 1 & 2" (1,440,000.00); also "On iPhone 17Pro, Serial No. D70VXCN2OL,IMEI No…" (175,000.00) on a separate policy.
- Footer: Total Amount (auto-sum).
- Small row-management icons (add/edit/delete) top-right of the grid.
- Buttons: **Export Template, Import Schedule, Ok, Cancel**.

**Communication To Client/Insurer popup** (Debit Note ▸ Print Documents ▸ Communication Letter)
- Fields: Our Letter Ref No, Date, File Ref No (+F2), Communication To (dropdown, e.g. "Insurer"), Subject (auto-filled multiline, e.g. "ALL RISKS POLICY NO :T.B.A ... INSURED : MARY ANNE WATSON"), Details tabs (Letter Details free text — auto-filled boilerplate e.g. "We Thank you For the CoverNote No.03288 / We Enclose herewith the following documents / 1)Risk Note NO.93506 / 2). Schedule of premium calculation. / Kindly issue the policy document."), Prepared By: ADMINISTRATOR.
- Checkboxes: Print on Full Paper, Print on Preprinted Paper; button: **Print Letter**.

**Policy Transaction Search popup** (Debit Note ▸ search existing transactions)
- Grid: Search Criteria | Value — Business Type, Client Name, File Ref. No., Policy No., Insurer Name, Sub Policy Name, DNote No, Cover Note No.
- Search button + Top Records numeric field (default 100).
- Results grid columns: DNoteNo, TransactionDate, Transaction Type (e.g. "SHORT PERIO…" truncated = Short Period), ClientName, PolicyNo, FileRefNo — 17 records example for "Acme Machinery & Tools".
- Buttons: **Export, Cancel** (no direct "Open" button visible in this popup — likely double-click row to load).

**Reports (Underwriting) — full Reports dialog**
- Fields: Report Name (dropdown, long alphabetized list — combined across screenshots: Active Sub Policy Report, Agents Non Financed Commission Payment report, Brokers Commission Report, Bulk Debit/Credit Notes, Bulk Renewal Proposal Report, Bulk Risk Notes, Client Details, Client Portfolio (Detailed), Client Portfolio (Summary), Commission On DirectPayments, Day Book, Debit Note Summary, Other Charge Details, Policies Creation History, Policies Deleted History, Policies Transactions Deleted History, Policies Transactions History, Production Analysis, Quotation Report, Receipt And Payment Details, Reconciliation Report, Renewal Instructions To Insurer, Renewal Invitation Letter, Renewal List, Risk Clauses, Risk Ratio Analysis, Risk Ratio Analysis (Monthly), Risk Ratio Analysis (Yearly), Underwriting Register, Underwriting Register Summary), From Date, To Date, Sort By (appears only for some report types e.g. Policies Creation History).
- Filter By box (fields shown vary by report): Insurer, Risks, Clients (+"..." browse), Policy No, Branch, Buisiness [sic], User, Ledger, Receipt/Payment.
- Checkbox: "Print on Preprinted Paper".
- Progress bar with live % during generation (observed at 69%) + status line "Transactions Processed: N".
- Buttons: **Preview, Cancel**.
- **Top-level Reports menu** (separate from the dialog): Underwriting Reports, Claim Reports, Bulk Motor Certificate Printing, **Ledger Report ▸** (Ledger Account, Aging Summary), **Client/Insurer Outstanding ▸** (Bill wise Outstanding, Client Outstanding), **Voucher Report ▸** (Voucher Register, Unallocated Items Report), Claim Ageing Report, Post To Tally, Reconcilliation Reports [sic], Excise Duty Report, Valuation Report, Policy Tracking Report, Client Portfolio Report, Broker Commission Receivable Report, Audit Log Preview.

**Printed output documents observed:**
- **Risk Note**: iMAGE INSURANCE BROKERS LTD letterhead; "RISK NOTE NO. [n]" or "RENEWAL RISK NOTE NO. [n]"; table of Insured's Name/address, Class Of Policy, Policy No, Period, Cover Summary (free text), Interest & Sums Insured (Reg No + Sum Insured rows, totalled), Drivers clause, numbered Clauses/Warranties/Excesses list (up to 23 items observed for Motor Private Comp), Insurer name, itemized Premium table (Free Limit/Charged Limit | Rate | Premium | Comment, where Comment shows Free/Fixed/Optional/Can enhance per line), statutory totals (T/L, PHCF, Stamp Duty), **Total Premium Due**; footer disclaimer text, "For :IMAGE INSURANCE BROKERS LTD" signature block with company-stamp graphic and "AUTHORISED SIGNATORY" line. Print-preview toolbar: first/prev/next/last page, stop, two print icons, zoom % dropdown, "Total: N" / current page indicator.
  - **Confirmed reprintable/versioned**: Risk Note No. 87866 for Summit Metal Ltd appeared twice with two different Period ranges (18-06-2025 to 28-02-2026, and 01-03-2026 to 28-02-2027) — same Risk Note number, different snapshot.
- **Renewal Invitation Letter**: letterhead, date, client address, "RE: INSURANCE RENEWALS", intro sentence with renewal date, itemized table (Policy No | Details | Reg No | Sum Insured | Premium), grand total; for a Medical-only client the table collapses to a single "Medical Insurance / As Per Policy" line plus a bolded note about Insurance Act premium-in-advance requirement; signed by "VISHAL TAANK, MANAGING DIRECTOR" in one letter variant.
- **Renewal List**: "IMAGE INSURANCE BROKERS LTD / Renewal List From [date] To [date] / Insurer: [name]" header; grouped-by-client table (No. | Insured/Policy No | Risk | Reg No | Cert. No | Renewal Date | Sum Insured | Premium) with Sub Total per client and Grand Total per insurer; observed risk types include Political & Terrorism, Work Injury Benefit Act (WIBA), Employer's Liability (Common Law).
- Letter to insurer confirmed with "OUR REF: IIB/[year]/[seq]" numbering (e.g. IIB/2025/1329, IIB/2026/7085) and "Kindly issue the policy document." boilerplate for certificate-confirmation letters.

### 1.4 Claims menu & screens

- **Claims** menu confirmed: **Claims Registration ▸** (Motor Claim Registration ▸, Marine Claim Registration ▸, Medical Claim Registration ▸, Miscellaneous Claim Registration ▸, Workmen's Compensation Claims Registration ▸), **Claim Progress, Claim Settlement, Claims Communication, Claim Schedule**.

**Claim Registration — Motor Claim**
- Header: File Ref No (+F2), Transaction Date, Policy Code, ClaimRegistration Code (system-assigned).
- Policy Detail: Client Name, Insured, Risk Class, Cover Type, Insurer, Policy No, Claim Category (dropdown: CIT, Contractor Plants & Machinery, Domestic Package (HHC), Fidelity Guarantee, Motor Own Damage Claims, Motor Radio Cassette Claims, Motor Stolen Claims, Motor Third Party Claims).
- Right column: Insurance Period (from/to), Insurer Claim No, Broker Claim No, Sub Policy Details box (Sum Insured, Rate), Vehicle Reg No (dropdown), Other Details, "Written Off" checkbox, "Theft" checkbox, Currency + rate.
- Tabs: **General | Remarks | Co-Insurers | SAL Schedule**.
  - General: Date Of Loss, Time Of Loss, Claimed Amount, Date Reported (Broker) / (Insurer), Loss Adjuster Appointed + Ref No, Police Station Reported To, Garage (dropdown) + Date in / Date Out, Status (free text, e.g. "PENDING"), Excess Amount + Date + Status, Settled Amount + Date, checkboxes "Discharge Voucher Awaited" / "Awaited", radio "Credit Note" / "Cheque".
- Bottom buttons: **Required Documents | Risk Clauses | Print Claims Sheet | Print Letter**; checkbox "Print on Preprinted Paper".
- **Error dialog confirmed**: title "Error", warning icon, text **"Please Specify Claim Category"**, single **Ok** button — triggered on Save when Claim Category is left blank (status bar showed "Error!" at the same moment).

**Claim Registration — Miscellaneous Claim**
- Same Policy Detail header pattern as Motor.
- Tabs: **General | Discharge Voucher | Remarks | Co-Insurers**.
  - General: Date Of Loss, Time Of Loss, Claimed Amount, Date Reported (Broker)/(Insurer), Loss Adjuster + Ref No, "Where Damage or Loss Occured" [sic] (with "..." expand button), "How Loss or Damage Occured" (expand button), Police Station Reported To, Status, Injury To, Settled Amount + Date + Status, checkboxes Discharge Voucher Awaited/Awaited, radio Credit Note/Cheque.
  - Co-Insurers tab grid: Sr No | Insurer | Share (%) | Claimed Amount | Settled Amount | Policy No.

**Claim Registration — Marine Policy** (richest claim screen, 6 tabs)
- Same Policy Detail header pattern.
- Tabs: **Loss Details | Actions | Status | Discharge Voucher | Settlement and Recovery | Co-Insurers**.
  - Actions: Reported To, Loss Adjuster (dropdown) + Ref No, Police Station, Date Reported, Date Handled, "Action Taken" (expand "..."), "Action Arranged" (expand "..."), Remarks (expand "...").
  - Status: Status (dropdown), Policy Premium + Date, Premium Paid, Premium Outs[tanding], Previous Claim (browse "..." — self-referencing link to a prior claim on the same policy).
  - Discharge Voucher: Number, Discharge Voucher Date, Date Received From Insurer, Date Sent To Insured, Date Received From Insured, Date Sent To Insurer, checkboxes Discharge Voucher Awaited/Awaited, radio Credit Note/Cheque, Status dropdown.
  - Settlement and Recovery: Date, Reference, Mode (dropdown), Settled Amount, Cheque Sent Date, Cheque Received Date, Recovery Date, Claimed Amount, Amount.
  - **Note:** the Loss Details tab content itself was not captured in any screenshot (see Open Questions).

**Workmen's Compensation Claim Registration**
- Fields: File Ref No (Policy No), Transaction Date, Insured, Claim Category (dropdown), Insurer Claim No, Broker Claim No, Injury To, Date Of Injury, Status, checkboxes Discharge Voucher Awaited/Awaited, radio Credit Note/Cheque, Currency, Medical Amount, W/C Amount, Claimed Amount, Settled Amount, Case No.
- Tabs: **Discharge Voucher | Co-Insurers | Remarks** (Discharge Voucher sub-fields identical to Marine's).

**Communications For Claims popup** (per-claim letter drafting, also reachable from Claims ▸ Claims Communication)
- Fields: Our Letter Ref No (e.g. "IIB/2026/7085"), Date, Claim Ref No (dropdown, pre-filled from claim), Communication To (dropdown: Insurer), Subject (multiline, auto-filled with claim/policy/vehicle summary), tabs **Letter Details | CC Details** (each a free-text box — Letter Details holds the letter body; CC Details held boilerplate "Kindly let us have the following documents:-" in the observed example), Prepared By (free text, "ADMINISTRATOR").
- Checkboxes: Print CC Details, Separate Letter, Print on Full Paper, Print on Preprinted Paper; button **Print Letter**.

**Select Documents popup** ("Required Documents" button on any Claim Registration screen)
- Grid: checkbox | Document Name | Receipt Date | Remarks.
- Example Motor checklist: Copy of driver's driving licence, Copy of log book, Enclosed claim form duly completed, signed and stam[ped], Excess cheque, Original police abstract report.

**Motor Policy Search** (Claims module, pre-registration lookup)
- Fields: Client Name (+"..."), File Ref. No. (+"..."), Cover Type (+"..."), Sub Policy Name (+"..."), Client Acc No (+"..."); Risk Type locked to "Motor"; Risk Class. Name (+"..."), Insurer Name (+"..."), Search By, Top Records (default 100); **Search** button.
- Results grid columns: PolicyNo, FileRefNo, SubPolicyName, WrittenOff, ClientName, Insu[rer]…
- Status text: "Record(s) found." (generic, no count shown when 0 results — see Open Questions) / "1 Record(s) found." when populated.
- Buttons: **Export, Policy File Creation, Transactions, Cancel** — confirms this search screen can directly launch Policy File Creation or a Transaction from a found record.
- Browse sub-popups from the "..." buttons showed live counts: Client Name → "2222_ Records Found"; Cover Type → "39_ Records Found"; File Ref No → "8_ Records Found"; Sub Policy Name → "46_ Records Found".

**Policy Claim Search** (search claims across a client/policy)
- Grid: Search Criteria | Value — Claim Classification (e.g. "Motor"), Client Name, Insurer Name, File Ref. No., Policy No, Insurer Claim No, Broker Claim No; checkbox "Filter By Injury Date:".
- **Search** button + Top Records field.
- Results grid: InsurerClaimNo, BrokerClaimNo, PolicyNo, TransactionDate, DateOfLoss, ClientName — paginated ("Record: N of M").
- Buttons: **Export, Claim Registration, Cancel**.
- Confirmed example: 9 claims found for "Datasync Limited" spanning transaction dates 2016 through 2026 on a single vehicle policy — matches the DB schema doc's cited example exactly.

**Print preview — letter to insurer reporting a motor accident**
- Standard letterhead (iMAGE INSURANCE BROKERS LTD logo), date, "OUR REF: [ref]", insurer address block, "RE: MOTOR VEHICLE ACCIDENT ON [date]. UNDER POLICY NO : [x] CLAIM NO : [x] [Reg] - [Make/Model] - [Body] INSURED : [name]", body ("We regret to inform you that the above motor vehicle was involved in an accident… We will let you have the relevant claim documents shortly. In the meanwhile kindly register the claim."), signed "FOR:IMAGE INSURANCE BROKERS LTD" with signature.
- Print-preview toolbar identical pattern to Underwriting print previews (page nav, print icons, zoom%).

### 1.5 Marine-specific screens

- **Claims Registration menu** confirms a dedicated "Marine Claim Registration" submenu entry (parallel to Motor/Medical/Misc/WIBA).
- **Debit Note — Miscellaneous Policy with Risk Class = MARN/MARINE**: identical screen chrome to the generic Misc Debit Note (confirms Marine is a Risk Class value, not its own screen) — observed fields: Statutory Details (Gross Premium 66,454; Training Levy 0.200% = 133; PCF 0.250% = 166; Stamp Duty 0 or 11,080 depending on transaction — confirms Stamp Duty varies per-transaction, not a flat constant) and Broker Commission (Broker Comm. 17.500% = 11,629; W/H Tax 581.00).
- **Sub Policy Creation popup** used identically for Marine sub-policies (e.g., naming pattern "MCN 65449").
- **Marine claim registration tabs** (Actions/Status/Discharge Voucher/Settlement and Recovery) reviewed above under Claims §1.4.

---

## 2. PRD — synthesized requirements

Grouped by priority. Each item states what the screen/flow must do, its required fields/controls, and the states/behaviors it must support.

### CORE — Masters

1. **Clients Master**
   - CRUD form with ~30 fields (see inventory above); Category toggle (Individual/Company) should conditionally show/hide name-part fields vs. company-name fields.
   - Standard record navigation toolbar (First/Previous/Next/Last/Save/Cancel/Edit) with keyboard shortcuts (Ctrl+E edit, Ctrl+S save, Ctrl+Z cancel, Ctrl+F first, Ctrl+P previous) — must be implemented consistently across every master/transaction screen, not just Clients.
   - "In Active?" flag + free-text "Reason For In Active" field.
   - Browse/typeahead popup for Client Group, Introduced By, Prefered Insurer (dropdown-with-search pattern, not a plain `<select>`, given lists can run into the thousands).
   - Must support ~2,200+ client records without perceptible lag in the browse popup.

2. **Insurers Master, Agents Master**
   - Same CRUD chrome as Clients.
   - Agents Master must support a full commission-rate matrix (per agent × per risk class), pre-seeded with every active risk class row, editable inline.
   - Must support a synthetic "Direct Business" agent record (no-agent sentinel) selectable everywhere Agent is chosen.

3. **Risk Classes (rating engine) — highest-complexity master**
   - Must support: base identity fields + commission rates; a configurable, ordered checklist-with-freetext-memo system for Risk Note content (Risk Note Details tab) that is later copied per-policy and snapshotted per-print (per DB doc); a dynamic column-configuration system for the Sum-Insured/Interest grid (Other Details tab: N columns, per-column label/type/decimals/show-total); a rating table (Premium Schedule) with free-limit/rate/prorate-flag per charge type; a claim-document-checklist tied to Claims Registration (Document List for Claim Reg.); and a single-select Renewal Letter Format choice (More Details tab).
   - Must prevent/flag duplicate Risk Codes with the same short name (the legacy system currently allows this — Risk Code 4 vs 49 both "ALLR").
   - Must support "Is Binder?", "Inactive", "Restrict Ammendments?" flags that alter downstream transaction behavior (exact behavioral rules not observable from screenshots — flag for stakeholder walkthrough).

4. **Lookup masters (Insurers, Cover Types, Vehicle Make, Vehicle Body, Policy Status, Risk Clauses, Claims Category, Documents, Garage, Loss Adjuster, Branch, Ledger, Currency, Religion, Valuer, etc.)**
   - Simple Code+Name CRUD for most; must support a generic "List/Search" browse UI reusable across all of them, with live filter/find and a result-count status line.
   - Vehicle Make / Vehicle Body / Cover Types **must be normalized in the rebuild** (see DB doc §6) — do not replicate the legacy free-text pollution; provide a migration/cleanup path instead of a straight import.

### CORE — Policy Creation / Underwriting Transactions

5. **Policy Creation (Motor / Marine / Medical / Miscellaneous)**
   - One generic form (per DB doc, Motor and Miscellaneous are pixel-identical; Marine is a Risk Class value inside Miscellaneous) with a Motor-specific 1:1 child section (vehicle reg/make/body) shown only when Risk Class classification = Motor.
   - Fields: File Ref No (free text, no format validation — legacy shows both structured e.g. `25/02/IMG/070/PC/64414` and ad hoc e.g. `T.B.A - SUMMIT`, `ALL RISKS - MARY`), Client, Insured, Agent, Risk Class, Cover Type, Insurer, Policy No, Branch, Policy Status (Current/Cancelled radio), Commencement/Expiry/Inception dates with auto-calculated Days, per-transaction commission rate overrides (Broker/Agent/Binder), Is Cancel?, Renewable?, Calc. Prorata?, Remarks.
   - Must support creating new master records inline (Alt+C shortcut in legacy) from lookup fields without leaving the transaction screen.

6. **Debit Note (New / Renewal / Addendum / Refund / NILL Endorsement, × Motor/Marine/Medical/Miscellaneous)**
   - This is the core billing-transaction screen and must support:
     - Business Type radio selection driving downstream calc behavior (New vs Renewal recalculates on last updated ratings per the on-screen warning).
     - Full statutory + commission breakdown: Gross Premium, Training Levy (rate configurable, default 0.20%), PCF (rate configurable, default 0.25%), Stamp Duty (**must be per-transaction-editable, not a flat constant** — observed values ranged 0 to 11,080 on similar transactions), Document/Policy Charge, Other Charge, Broker/Agent/Binder Commission (rate + computed amount), Operational Cost, W/H Tax, Excise Duty (+ "paid by client" flag).
     - A rated-charge grid (Premium Schedule for Motor; Premium Details for Misc/Marine) with a per-line **Comment** state machine: Fixed / Free / Optional / Can enhance / No Cover — this state must gate whether the line's Rate/Sum Insured/Premium fields are editable or system-computed.
     - Sub-Policy management (Add/Edit/Delete) as a nested itemization under the Debit Note, generic across all business lines (vehicles, shipments, contractor items) — sub-policy naming prefix convention should be preserved or replaced with an explicit type field.
     - Interest & Sum itemization popup (free-text description + amount per item, e.g. individual insured items on an All-Risks policy) with an editable running total, plus Export Template / Import Schedule for bulk entry.
     - Print Documents action exposing exactly four outputs: **Risk Note, Debit Note, Communication Letter, Motor Requisition Form** — each must be individually selectable from one control (dropdown/menu), not four separate buttons.
     - A distinct "Schedule", "Risk Details", "Debit Note Narration", and generic "Documents" (attachment) action, all persistently visible at the bottom of the screen.
     - Title bar must surface the internal linked-transaction IDs in some human-readable form (legacy shows 2-3 raw numeric codes with no label — the rebuild should label them, e.g. "Debit Note #93650").
   - Must generate a **Communication To Client/Insurer** letter directly from the Debit Note context (auto-filled subject/body referencing the policy/cover note), with Print on Full Paper / Print on Preprinted Paper options.
   - Must support a Policy Transaction Search (filter by Business Type, Client, File Ref, Policy No, Insurer, Sub Policy, DNote No, Cover Note No) that can jump back into a found transaction.

7. **Risk Note generation**
   - Must be **data-driven from Risk Class configuration**, not hardcoded per document: Cover Summary text, numbered Clauses/Warranties/Excesses list, and the premium breakdown table (with the same Fixed/Free/Optional/Can-enhance comment states as the Debit Note) all pulled from the policy's snapshot of Risk Class Memos.
   - Must be **versioned/reprintable**: the same Risk Note number must be able to be regenerated with an updated period/date range without losing the original historical print (confirmed: Risk Note No. 87866 existed with two different period ranges).
   - Print output must include: insured details block, class of policy, policy no, period, cover summary, interest & sums insured (itemized + totalled), drivers clause, numbered clauses, insurer name, itemized premium table with statutory totals and Total Premium Due, and a signature/stamp block.

8. **Core toolbar/navigation** (applies to every master and transaction screen)
   - Standard record navigation (First/Previous/Next/Last), Edit, Save, Cancel with the exact keyboard shortcuts observed (Ctrl+E/S/Z/F/P) — users have likely built muscle memory around these; preserve or clearly remap.
   - A consistent "New Record" / "Edit Record" mode indicator and an "Error!" state indicator in the status bar (or equivalent toast/banner in the rebuild).
   - Validation errors must be modal and specific (e.g. "Please Specify Claim Category") rather than silent failures.

### CORE — Claims Registration

9. **Claim Registration (Motor / Marine / Medical / Miscellaneous / WIBA)**
   - Base fields shared across all: File Ref No/Policy lookup (F2), Transaction Date, Client Name, Insured, Risk Class, Cover Type, Insurer, Policy No, Claim Category, Insurance Period, Insurer/Broker Claim No, Currency, Sum Insured/Rate (read from policy).
   - **Claim Category is a required field** — must block save with a clear error if blank (legacy: "Please Specify Claim Category").
   - Class-specific child sections, each on its own tab set (per DB doc, these genuinely diverge and should be separate child tables, not one wide schema):
     - Motor: General (loss/report dates, loss adjuster, police station, garage in/out dates, excess, settled amount, written-off/theft flags) | Remarks | Co-Insurers | SAL Schedule.
     - Miscellaneous: General (adds "where/how loss occurred" long-text fields, injury-to field) | Discharge Voucher | Remarks | Co-Insurers.
     - Marine (richest — 6 tabs): Loss Details | Actions (loss adjuster, action taken/arranged) | Status (policy premium tracking, link to a previous claim on the same policy) | Discharge Voucher | Settlement and Recovery (cheque/recovery dates, settlement mode) | Co-Insurers.
     - WIBA/Workmen's Compensation: flat field set (Injury To, Date Of Injury, Medical Amount, W/C Amount, Case No) + Discharge Voucher | Co-Insurers | Remarks.
     - Medical: **not observed in any screenshot — must be confirmed with the client before build** (see Open Questions).
   - Co-Insurers grid (Insurer, Share %, Claimed Amount, Settled Amount, Policy No) must be supported on every claim type for co-insurance splits.
   - Discharge Voucher sub-flow (Number, Voucher Date, 4 tracking dates for insurer/insured round-trip, Awaited flag, Settlement Mode radio Credit Note/Cheque) is shared across Misc/Marine/WIBA and should be a reusable component.
   - "Required Documents" action opens a checklist (checkbox + Receipt Date + Remarks per document), pre-populated from the Risk Class's claim-document configuration.
   - "Print Claims Sheet" and "Print Letter" actions on every claim screen; "Risk Clauses" quick-reference action on Motor claims.
   - Must support a claims-communication sub-flow (letter draft: Our Ref No, Claim Ref, Communication To Insurer/Client, Subject, Letter Details/CC Details tabs, Prepared By, print-options checkboxes) launchable both from the claim screen and from a standalone "Claims Communication" menu entry.

10. **Policy/Claim search screens**
    - Motor Policy Search: multi-field filter (Client, File Ref, Cover Type, Sub Policy, Client Acc No, Risk Class, Insurer) each with a live-count browse popup; results actionable directly into Policy File Creation or Transactions.
    - Policy Claim Search: filter by Claim Classification + Client/Insurer/File Ref/Policy/Claim No, with an optional injury-date filter; results actionable into Claim Registration; must support one policy having many claims across many years (confirmed 9 claims / 10 years on one policy).

### SECONDARY — Reports

11. **Generic Reports engine**
    - One Report dialog shell reused for ~30 report types, with a Report Name selector driving which Filter By fields appear (Insurer/Risks/Clients/Business/User/Policy No/Branch/Ledger/Receipt-Payment — not all shown for every report).
    - Must support From/To date range, "Print on Preprinted Paper" toggle, a progress indicator during generation ("Transactions Processed: N", % bar), and a Preview action producing a paginated on-screen print preview (page nav, zoom %, print button).
    - Full report catalog to build against (see DB doc §5 for the complete ~35-report list); this audit additionally visually confirms: Renewal List (grouped by insurer, sub/grand totals), Renewal Invitation Letter (client-facing, itemized policies due), Policies Creation History, Bulk Risk Notes, Bulk Renewal Proposal Report, Client Portfolio (Detailed/Summary), Underwriting Register (+Summary), Risk Ratio Analysis (+Monthly/+Yearly), Ledger Account, Aging Summary, Bill wise Outstanding, Client Outstanding, Voucher Register, Unallocated Items Report.

12. **System utilities**
    - Backup/Restore/Compact & Repair/Check & Update Database/Set Year End/Audit Setup/Audit Log Purge as an admin-only menu.
    - Backup flow: file path + file name inputs, then a blocking success confirmation dialog.
    - **Recommend the rebuild make the audit log append-only / remove "Audit Log Purge"** per the DB doc's flagged control weakness — this is a deliberate change from legacy behavior, not a like-for-like port.

### SECONDARY — Search/Browse popups

13. **Generic "Browse" typeahead popup**
    - Reusable component: text input filters a list live, shows a running "N Records Found" count, Ok/Cancel. Used everywhere a foreign-key field has a "..." button (Client Name, Cover Type, File Ref No, Sub Policy Name, Insurer, Risk Class, etc.) — must perform acceptably against the largest observed lists (2,222 clients, 947 risk clauses, 726 vehicle makes).

14. **Generic "List/Search" admin popup**
    - Reusable component distinct from #13: has Query/Find bars, a full data grid (all columns, not just name), and a completion status line ("N record(s) found. search complete."). Used for master-table administration/browsing (Insurers list, Risk Classes list, Cover Types list, etc.).

### NICE-TO-HAVE (cosmetic-only / low functional value)

15. Desktop theme: teal/green gradient desktop background, Windows 10 taskbar, weather widget — purely environmental, not a functional requirement, but the client evidently runs this on multiple different physical monitors/machines (Lenovo, Dell, Samsung branded units observed) — **no product requirement**, just confirms this is a real multi-workstation office deployment.
16. MDI window chrome (minimize/maximize/close per child window, floating windows layered over each other) — nice-to-have if the rebuild is a true desktop app; irrelevant if rebuilt as a web app (tabs/routes would replace this).
17. Icon-only toolbar buttons with tooltip-on-hover as the *only* label — modern rebuild should favor labeled buttons or icon+tooltip with better discoverability, but this is a UX polish decision, not a functional gap.
18. Exact preservation of the legacy Debit Note title-bar numeric codes — cosmetic unless the business specifically needs those historical IDs for cross-referencing paper files (see Open Questions #1).

---

## 3. Open questions / ambiguities

1. **Marine Claim Registration — "Loss Details" tab contents were never captured.** All other tabs (Actions, Status, Discharge Voucher, Settlement and Recovery, Co-Insurers) were screenshotted, but the first tab's actual fields are unknown. Given Marine is the richest claim type, this is a meaningful gap — recommend a follow-up screenshot or a walkthrough with the client.
2. **Medical Claim Registration screen — no screenshot exists in the source set at all**, for either the Underwriting or Claims batch. The DB schema doc already flags this as inferred-not-confirmed; this UI audit cannot add anything beyond confirming the menu entry ("Medical Claim Registration ▸") exists. Needs direct client confirmation before the vendor scopes it.
3. **The 2-3 unlabeled numeric codes in every Debit Note title bar** were visually reconfirmed across multiple screenshots (different value sets each time, e.g. "85583 93416 91337" vs "91576 93635 91576" vs a single "93650") but never labeled anywhere in the UI. Still an open question — likely internal RiskNoteID/DebitNoteID/a third linked transaction ID, but unconfirmed.
4. **Exact tooltip text for the toolbar icons beyond the 5 confirmed** (Cancel Changes, Edit Record, Move to First Record, Move to Previous Record, Save Current Record) was not captured — the remaining icons (scissors/cut, book/list-search, and 1-2 additional hand-pointing icons, plus the red circular icon) appear on every screen but no screenshot caught their tooltip in a hover state. Their function was inferred from icon convention and position, not confirmed by hover text.
5. **The "Motor Policy Search — no records found" state's exact status-bar wording** is ambiguous: the filename claims "no records found" but the visible status text just reads "Record(s) found." with an empty grid and no visible count — unclear if the app shows "0 Record(s) found." or simply omits the number when zero. Worth clarifying in a live walkthrough.
6. **Behavioral effect of Risk Class flags "Is Binder?", "Restrict Ammendments?"** — these checkboxes exist on the Risk Class master but no screenshot shows a policy/debit-note screen visibly reacting to them (e.g. fields locking, a binder-specific workflow appearing). Their downstream logic is unconfirmed from the UI alone.
7. **The exact list of fields inside "Action Taken" / "Action Arranged" / "Where Damage or Loss Occured" / "How Loss or Damage Occured"** — these are all "..." expand-button fields (likely opening a larger free-text or structured sub-dialog) whose expanded content was never captured; only the collapsed field row was visible.
8. **Debit Note "C" button next to File Ref No** — appears consistently (e.g. `File Ref No: [text] [F2] [C]`) but its function was never demonstrated in an interaction (no before/after states shows what it clears or copies).
9. **Whether Cover Type is meant to be scoped per Risk Class or is genuinely global** — same open question as the DB schema doc; the UI shows one flat Cover Types dropdown/master list per business line, with no visible filtering by the selected Risk Class, but this wasn't tested end-to-end in the screenshots (e.g. selecting a Marine risk class and checking if the Cover Type list narrows).
10. **Print-preview outputs for "Motor Requisition Form" specifically** were never captured — the dropdown option is confirmed to exist (Risk Note / Debit Note / Communication Letter / Motor Requisition Form) but no example of the generated Motor Requisition Form document itself was in the screenshot set.
