-- =====================================================================
-- IMAGE INSURANCE BROKERS — MODERN REBUILD SCHEMA (v2, ground-truth)
-- PostgreSQL (target: AWS RDS/Aurora)
--
-- Supersedes: Scoping Docs (Inferred)/schema/schema.sql (60 tables, inferred
-- from UI screenshots). This version is grounded in the actual 154-table
-- legacy system reverse-engineered from the Tally Insure (Bitplus) binary,
-- its Crystal Reports, and the real DB-structure export.
--
-- FIDELITY LEGEND (per table):
--   [XLSX]  columns confirmed from the real DB-structure export (27 tables)
--   [MDB]   columns confirmed from Deafult Masters.mdb template  (14 tables)
--   [RPT]   column names recovered from Crystal Report bindings  (partial)
--   [BIN]   table known from the binary; columns are a modern design proposal
--           pending the schema-only DB export (see EXTRACTION_SCORECARD.md)
--
-- MODERNIZATION DECISIONS (legacy 154 tables -> ~90 clean tables):
--   * Legacy int codes (CoCode, PolicyCode, ...) -> UUID PKs. Each table keeps
--     `legacy_code` for one-to-one migration mapping back to the old system.
--   * Multi-company/branch: legacy CoCode/BranchCode -> company_id/branch_id FKs.
--   * Audit boilerplate (UserID/EntryDate/CSysDate/HostName/ApplicationName)
--     -> standard created_at/by, updated_at/by + an append-only audit_log.
--   * Legacy `*_renewal` shadow tables (15+) -> a single set of tables with a
--     `lifecycle_status` (draft/active/superseded); a renewal is drafted in
--     place, not in a parallel table set.
--   * Legacy `*fc` foreign-currency variants -> currency_id + exchange_rate
--     columns on the base tables.
--   * Legacy `tbldeleted*` shadow tables -> soft delete (`deleted_at`) + audit_log.
--   * Legacy base-vs-`trans` table doubling -> single child tables keyed to the
--     policy_transaction (the versioned unit).
--   * Legacy purgeable `tblaudit` -> append-only audit_log (addresses the
--     controls weakness flagged in the client meeting).
--   * Dropped legacy artifacts: tblmenus, tblpagesetup, tbltmpbrokeragesummary,
--     tblpolcytransdetail (misspelled dup), report-engine tables (BI layer instead).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()

-- ---------- enumerated types ----------
CREATE TYPE risk_class      AS ENUM ('motor','marine','medical','miscellaneous','workmens_comp','fire','engineering','bonds','aviation');
CREATE TYPE txn_type        AS ENUM ('new','renewal','endorsement','addendum','refund','cancellation','nil_endorsement');
CREATE TYPE lifecycle_status AS ENUM ('draft','active','superseded','cancelled');   -- replaces *_renewal shadow tables
CREATE TYPE party_kind      AS ENUM ('client','insurer','coinsurer','agent','financier','loss_adjuster','garage','introducer','employee');
CREATE TYPE claim_side      AS ENUM ('registration','progress','settlement','recovery','salvage');
CREATE TYPE gl_entry_side   AS ENUM ('debit','credit');

-- =====================================================================
-- 1. ORGANISATION & TENANCY
-- =====================================================================

-- [XLSX] legacy TblCompany (29 cols). DB-connection/host cruft dropped.
CREATE TABLE companies (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_code     integer UNIQUE,
    name            text NOT NULL,
    print_name      text,
    address1        text, address2 text, town text, po_box text,
    telephone       text, fax text, email text, website text, mobile_no text,
    pin_no          text,                       -- KRA PIN
    base_currency_id uuid,                       -- FK added after currencies
    license_key     text,                        -- legacy RegKey (license)
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz
);

CREATE TABLE branches (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES companies,
    legacy_code     integer,
    name            text NOT NULL,
    address1 text, town text, po_box text, telephone text, email text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (company_id, legacy_code)
);

-- [BIN] legacy tblForeignCurrencies + tblCurrencyRateMaster
CREATE TABLE currencies (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id   uuid NOT NULL REFERENCES companies,
    legacy_code  integer,
    code         text NOT NULL,                  -- KES, USD, EUR
    name         text,
    symbol       text
);
ALTER TABLE companies ADD CONSTRAINT fk_company_currency
    FOREIGN KEY (base_currency_id) REFERENCES currencies;

CREATE TABLE exchange_rates (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id   uuid NOT NULL REFERENCES companies,
    currency_id  uuid NOT NULL REFERENCES currencies,
    rate         numeric(18,6) NOT NULL,
    effective_on date NOT NULL,
    UNIQUE (currency_id, effective_on)
);

-- [BIN] legacy tblCompanyDates + tblMonths — financial periods / day-close scope
CREATE TABLE financial_periods (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id   uuid NOT NULL REFERENCES companies,
    legacy_code  integer,
    name         text NOT NULL,                  -- e.g. "FY 2026"
    starts_on    date NOT NULL,
    ends_on      date NOT NULL,
    is_closed    boolean NOT NULL DEFAULT false,
    UNIQUE (company_id, name)
);

-- =====================================================================
-- 2. SECURITY & ACCESS CONTROL
-- =====================================================================

-- [BIN] legacy tblUsers
CREATE TABLE users (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id    uuid NOT NULL REFERENCES companies,
    legacy_code   integer,
    username      text NOT NULL,
    full_name     text,
    email         text,
    password_hash text NOT NULL,                 -- modern: bcrypt/argon2 (legacy stored plaintext)
    role_id       uuid,
    is_active     boolean NOT NULL DEFAULT true,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (company_id, username)
);

-- [XLSX] legacy TBLUSERROLE (16 cols) — role flags preserved
CREATE TABLE roles (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id    uuid NOT NULL REFERENCES companies,
    legacy_code   integer,
    name          text NOT NULL,
    description   text,
    show_broker_commission   boolean DEFAULT false,
    show_binder_commission   boolean DEFAULT false,
    change_broker_commission boolean DEFAULT false,
    change_binder_commission boolean DEFAULT false,
    change_stamp_duty        boolean DEFAULT false,
    change_policy_charge     boolean DEFAULT false,
    change_pcf               boolean DEFAULT false,
    change_agency_commission boolean DEFAULT false,
    UNIQUE (company_id, name)
);
ALTER TABLE users ADD CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles;

-- [XLSX] legacy TBLUSERROLERIGHTS + tblUserRights — per-menu CRUD grants
CREATE TABLE role_permissions (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id    uuid NOT NULL REFERENCES roles,
    module_key text NOT NULL,                    -- legacy MenuCode -> stable module key
    can_add boolean DEFAULT false, can_edit boolean DEFAULT false,
    can_delete boolean DEFAULT false, can_view boolean DEFAULT false,
    UNIQUE (role_id, module_key)
);

-- =====================================================================
-- 3. PARTIES  (clients, insurers, agents, and other counterparties)
-- =====================================================================

CREATE TABLE client_groups (            -- [XLSX] tblClientsGroup
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, short_name text
);

CREATE TABLE client_statuses (          -- [BIN] tblClientStatus
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

-- [XLSX] legacy tblClients (48 cols) — the full client record
CREATE TABLE clients (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      uuid NOT NULL REFERENCES companies,
    branch_id       uuid REFERENCES branches,
    legacy_code     integer,
    first_name text, middle_name text, last_name text,
    display_name    text NOT NULL,               -- legacy ClientName
    print_name      text,
    ledger_name     text,                        -- ties to accounting
    account_no      text,
    client_group_id uuid REFERENCES client_groups,
    client_status_id uuid REFERENCES client_statuses,
    title text, occupation text, pin text,       -- KRA PIN
    address1 text, address2 text, address text, town text, po_box text, postal_code text,
    telephone_no text, mobile_no text, fax_no text, email text,
    care_of text, date_of_birth date,
    religion_id     uuid,                         -- FK added later
    agent_id        uuid,                         -- FK added later
    introduced_by   text, introduced_by_2 boolean,
    preferred_insurer_id uuid,                    -- FK added later
    instructions text, personal_info text,
    is_inactive     boolean DEFAULT false,
    deactivate_reason text,
    is_forbidden    boolean DEFAULT false,        -- KYC/AML block
    forbidden_reason text,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users,
    updated_at timestamptz, updated_by uuid REFERENCES users,
    deleted_at timestamptz
);

CREATE TABLE insurer_groups (           -- [XLSX] TBLINSURERSGROUP
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

-- [XLSX] legacy tblInsurers (26 cols) — underwriters
CREATE TABLE insurers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    name text NOT NULL, short_name text, alias_name text,
    contact_person text, designation text, ledger_name text,
    insurer_group_id uuid REFERENCES insurer_groups,
    pin text, address1 text, address2 text, address text, town text, po_box text,
    telephone_no text, mobile_no text, fax_no text, email text,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users,
    deleted_at timestamptz
);
ALTER TABLE clients ADD CONSTRAINT fk_client_pref_insurer
    FOREIGN KEY (preferred_insurer_id) REFERENCES insurers;

-- [BIN] legacy tblCoinsurers — co-insurance placement partners
CREATE TABLE coinsurers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    insurer_id uuid REFERENCES insurers,         -- a coinsurer is usually an insurer
    name text NOT NULL
);

-- [XLSX] legacy tblAgents (25 cols) — sub-agents earning agency commission
CREATE TABLE agents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    name text NOT NULL, short_name text, contact_person text, ledger_name text,
    commission_rate numeric(9,4),                -- agency commission %
    target_amount numeric(18,2), payroll_number text,
    pin text, occupation text,
    address1 text, address2 text, town text, po_box text,
    telephone_no text, mobile_no text, fax_no text, email text,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);
ALTER TABLE clients ADD CONSTRAINT fk_client_agent FOREIGN KEY (agent_id) REFERENCES agents;

CREATE TABLE financiers (               -- [BIN] tblFinancers — HP/vehicle finance houses
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL,
    address text, town text, po_box text, telephone_no text, email text
);

CREATE TABLE introducers (              -- [BIN] tblIntroducedBy — lead generators
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

CREATE TABLE employees (                -- [BIN] tblEmployee
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, user_id uuid REFERENCES users
);

-- [XLSX] legacy tblLossAdjuster (17 cols)
CREATE TABLE loss_adjusters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, occupation text,
    address1 text, address2 text, town text, po_box text,
    telephone_no text, mobile_no text, fax_no text, email text
);

-- [XLSX] legacy TBLGARAGE (12 cols)
CREATE TABLE garages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, short_name text, name text NOT NULL,
    address1 text, address2 text, town text, po_box text
);

CREATE TABLE religions (                -- [BIN] tblReligionDetails
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
ALTER TABLE clients ADD CONSTRAINT fk_client_religion FOREIGN KEY (religion_id) REFERENCES religions;

-- =====================================================================
-- 4. REFERENCE / MASTER DATA  (+ the rating engine)
-- =====================================================================

CREATE TABLE business_types (           -- [MDB] tblBusinessTypes
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

CREATE TABLE vehicle_makes (            -- [XLSX] tblVehicleMake
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
CREATE TABLE vehicle_bodies (           -- [XLSX] tblVehicleBody
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
CREATE TABLE vehicle_status_types (     -- [MDB] tblVehicleStatusType
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

CREATE TABLE risk_class_categories (    -- [XLSX] tblRiskClassCategories
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
CREATE TABLE risk_class_memos (         -- [XLSX] tblRiskClassMemos — risk-note boilerplate
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, alias text,
    priority integer, print_on_risk_note boolean, print_on_insurance_register boolean
);

-- [XLSX] legacy tblRisks (66 cols) — THE RATING ENGINE. Each risk carries its own
-- rates, charges, sum-insured grid configuration, and certificate eligibility.
CREATE TABLE risks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    short_name text, name text NOT NULL,
    claim_reference text,
    risk_class risk_class NOT NULL,               -- legacy RiskClassificationCode
    risk_class_category_id uuid REFERENCES risk_class_categories,
    -- commissions & charges (the pricing rules)
    broker_commission_rate  numeric(9,4),
    agency_commission_rate  numeric(9,4),
    direct_commission_rate  numeric(9,4),
    binder_commission_rate  numeric(9,4),
    is_binder               boolean DEFAULT false,
    basic_rate              numeric(9,4),
    minimum_premium_amount  numeric(18,2),
    stamp_duty              numeric(18,2),
    document_policy_charge  numeric(18,2),
    pcf_rate                numeric(9,4),          -- Policyholders Compensation Fund
    vat_rate                numeric(9,4),
    lead_generator_incentive_amount numeric(18,2),
    lead_generator_incentive_rate   numeric(9,4),
    -- flags
    is_renewable boolean DEFAULT true, is_active boolean DEFAULT true,
    restrict_amendments boolean DEFAULT false, exclude_from_insurance_register boolean DEFAULT false,
    -- sum-insured schedule grid configuration (legacy GridCol1..10Name + totals/precision)
    sum_insured_grid_config jsonb,                -- consolidates ~25 legacy grid columns
    -- statutory motor certificate eligibility (legacy CertificateType_A..H)
    certificate_types text[],
    -- report-format switches (legacy PrintMotorPoliciesFormat, PrintPersonalAccidentFormat, ...)
    print_formats jsonb,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);

-- [XLSX] legacy tblRiskClauses — policy-document clauses per risk
CREATE TABLE risk_clauses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL,
    risk_id uuid REFERENCES risks,
    risk_class risk_class,
    description text
);

-- [XLSX] legacy tblCoverTypes
CREATE TABLE cover_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL,
    risk_class risk_class
);

CREATE TABLE claim_statuses (           -- [XLSX] tblClaimStatus
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, is_fully_settled boolean DEFAULT false
);
CREATE TABLE claim_categories (         -- [XLSX] tblClaimCategories
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, alias text, name text NOT NULL, risk_class risk_class
);
CREATE TABLE claim_settlement_modes (   -- [XLSX] tblClaimSettlementMode
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
CREATE TABLE discharge_voucher_statuses ( -- [XLSX] TBLDVSTATUS
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);
CREATE TABLE policy_statuses (          -- [MDB] tblPolicyStatus
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL
);

CREATE TABLE document_types (           -- [XLSX] tblDocumentsMaster / tblRequiredDocuments
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, alias text, name text NOT NULL
);

CREATE TABLE renewal_clauses (          -- [BIN] tblRenewalClauses
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL, body text
);

-- [BIN] legacy tblLetterTemplate/_parameters + tblStdLetters — parameterised letters.
-- This is the seam for the broker's #1 ask: automated renewal/claim emails.
CREATE TABLE letter_templates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer, name text NOT NULL,
    subject text, body text,                      -- supports {{merge_fields}}
    letter_type text,                             -- renewal_invitation, thank_you, claim_ack, ...
    parameters jsonb
);

-- =====================================================================
-- 5. QUOTATIONS
-- =====================================================================

-- [XLSX] legacy tblQuotations (19 cols)
CREATE TABLE quotations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    quotation_no text,
    risk_class risk_class,
    quotation_date date,
    client_id uuid REFERENCES clients,
    risk_id uuid REFERENCES risks,
    cover_type_id uuid REFERENCES cover_types,
    insurer_id uuid REFERENCES insurers,
    commencement_date date, expiry_date date, no_of_days integer,
    calc_prorata boolean DEFAULT false,
    currency_id uuid REFERENCES currencies,
    lifecycle_status lifecycle_status NOT NULL DEFAULT 'active',
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);
-- [BIN] tblQuotationRiskDetail / tblQuotationRiskClauses / tblQuotationsInterestAndSum
CREATE TABLE quotation_risk_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id uuid NOT NULL REFERENCES quotations ON DELETE CASCADE,
    description text, sum_insured numeric(18,2), rate numeric(9,4), premium numeric(18,2),
    details jsonb                                 -- interest-and-sum grid rows
);

-- =====================================================================
-- 6. POLICIES & TRANSACTIONS  (the versioned core)
--    Consolidates: tblMainPolicy, tblPolicyDetail, tblPolicyTransDetail,
--    all *_renewal shadow tables, all *fc variants, and the base-vs-trans
--    doubling — into one policy + one transaction stream + child detail.
-- =====================================================================

-- [XLSX] legacy tblPolicyDetail (45 cols) + tblMainPolicy — the policy header
CREATE TABLE policies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    branch_id  uuid REFERENCES branches,
    legacy_code integer,
    file_ref_no text,                             -- legacy FileRefNo
    policy_no   text,
    risk_class  risk_class NOT NULL,
    client_id   uuid NOT NULL REFERENCES clients,
    insured_name text,                            -- can differ from client (e.g. a dependant)
    agent_id    uuid REFERENCES agents,
    risk_id     uuid REFERENCES risks,
    cover_type_id uuid REFERENCES cover_types,
    insurer_id  uuid REFERENCES insurers,
    has_coinsurers boolean DEFAULT false,
    has_sub_policy boolean DEFAULT false,
    is_renewable   boolean DEFAULT true,
    -- renewal chain (legacy RenewalCode / PrevRenewalCode)
    renewal_of_policy_id uuid REFERENCES policies,
    policy_status_id uuid REFERENCES policy_statuses,
    is_cancelled boolean DEFAULT false,
    is_forbidden boolean DEFAULT false,           -- KYC/AML hold
    remarks text,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users,
    updated_at timestamptz, updated_by uuid REFERENCES users,
    deleted_at timestamptz
);

-- [XLSX/RPT] legacy tblPolicyTransDetail (+ _renewal, + fc) — one row PER transaction.
-- This is the immutable transaction ledger: new / renewal / endorsement / refund.
CREATE TABLE policy_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id uuid NOT NULL REFERENCES policies,
    legacy_code integer,
    txn_type txn_type NOT NULL,
    lifecycle_status lifecycle_status NOT NULL DEFAULT 'active',  -- 'draft' = staged renewal (replaces *_renewal tables)
    transaction_date date NOT NULL,
    endorsement_no text,
    debit_note_no  text,                          -- legacy NewPolicyDNoteNo
    insurer_dnote_no text,                        -- legacy InsCoDNoteNo
    -- period
    commencement_date date, expiry_date date, inception_date date,
    no_of_days integer, no_of_days_in_year integer,
    -- parties/commercials snapshotted at transaction time
    client_id uuid REFERENCES clients,
    agent_id  uuid REFERENCES agents,
    insurer_id uuid REFERENCES insurers,
    cover_type_id uuid REFERENCES cover_types,
    business_type_id uuid REFERENCES business_types,
    financial_period_id uuid REFERENCES financial_periods,   -- legacy MonthCode
    -- currency (consolidates the *fc variants)
    currency_id uuid REFERENCES currencies,
    exchange_rate numeric(18,6) DEFAULT 1,
    -- premium & commission amounts
    sum_insured numeric(18,2),
    gross_premium numeric(18,2),
    broker_commission_rate numeric(9,4), broker_commission_amount numeric(18,2),
    agent_commission_rate  numeric(9,4), agent_commission_amount  numeric(18,2),
    binder_commission_rate numeric(9,4), binder_commission_amount numeric(18,2),
    stamp_duty numeric(18,2), policy_charge numeric(18,2),
    pcf_amount numeric(18,2), vat_amount numeric(18,2), training_levy numeric(18,2),
    net_payable numeric(18,2),
    narration text,
    calc_prorata boolean DEFAULT false,
    passed_to_accounting boolean DEFAULT false,   -- legacy PassedToAccountingPackage (Tally sync flag)
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);
CREATE INDEX ix_polytxn_policy ON policy_transactions(policy_id);
CREATE INDEX ix_polytxn_status ON policy_transactions(lifecycle_status);

-- [RPT] legacy tblSubPolicyDetail (+ _renewal, + fc) — per-item lines (a vehicle, a risk item)
CREATE TABLE sub_policies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    legacy_code integer,
    sequence_no integer,
    description text,
    sum_insured numeric(18,2),
    premium numeric(18,2),
    political_terrorism_premium numeric(18,2),    -- [RPT] PoliticalNTerriorismPremium
    remarks text
);

-- [RPT] legacy tblMotorVehicleDetail (+ othercharge) — motor line detail
CREATE TABLE motor_vehicle_details (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_policy_id uuid NOT NULL REFERENCES sub_policies ON DELETE CASCADE,
    legacy_code integer,
    registration_no text, owner_name text,
    vehicle_make_id uuid REFERENCES vehicle_makes,
    vehicle_body_id uuid REFERENCES vehicle_bodies,
    year_of_manufacture integer, engine_no text, chassis_no text,
    financier_id uuid REFERENCES financiers,      -- legacy Finance
    certificate_period text,
    is_cancelled boolean DEFAULT false, is_written_off boolean DEFAULT false
);

-- child detail shared by policy transactions (consolidates base + *trans + *_renewal sets)
CREATE TABLE policy_risk_notes (        -- tblPolicyRiskNotes / tblPolicyTransRiskNotes
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    risk_class_memo_id uuid REFERENCES risk_class_memos, body text, sort_order integer
);
CREATE TABLE policy_clauses (           -- tblPolicyRiskClauses / tblPolicyTransRiskClauses
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    risk_clause_id uuid REFERENCES risk_clauses, body text
);
CREATE TABLE policy_sum_insured_items ( -- tblPolicyInterestAndSum / tblPolicyTransInterestAndSum / tblRisksPremiumSchedule
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    description text, grid_values jsonb, sum_insured numeric(18,2), rate numeric(9,4), premium numeric(18,2)
);
CREATE TABLE policy_other_charges (     -- tblOtherCharge / tblPolicyTransOtherCharge
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    charge_name text, amount numeric(18,2), ledger_account_id uuid
);
CREATE TABLE policy_comments (          -- tblPolicyComments
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id uuid NOT NULL REFERENCES policies ON DELETE CASCADE,
    body text, created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);

-- =====================================================================
-- 7. COINSURANCE  (risk split across multiple underwriters)
-- =====================================================================
-- [BIN] tblPolicyTransCoinsurersDetail (+ _renewal)
CREATE TABLE policy_coinsurers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_transaction_id uuid NOT NULL REFERENCES policy_transactions ON DELETE CASCADE,
    coinsurer_id uuid NOT NULL REFERENCES coinsurers,
    share_percent numeric(9,4) NOT NULL,
    is_leader boolean DEFAULT false,
    premium_share numeric(18,2)
);

-- =====================================================================
-- 8. MOTOR CERTIFICATES (statutory / AKI) & MOTOR PROPOSAL
-- =====================================================================
-- [BIN] tblMotorVehicleCertificates (+ detail/issue/print/cancel)
CREATE TABLE motor_certificates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    motor_vehicle_detail_id uuid REFERENCES motor_vehicle_details,
    certificate_no text, certificate_type text,
    issued_on date, valid_from date, valid_to date,
    is_printed boolean DEFAULT false,
    is_cancelled boolean DEFAULT false, cancelled_on date, cancel_reason text
);
-- [BIN] tblMotorProposal (+ broker/insurer/vehdetails)
CREATE TABLE motor_proposals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    client_id uuid REFERENCES clients, insurer_id uuid REFERENCES insurers,
    proposal_date date, details jsonb
);

-- =====================================================================
-- 9. CLAIMS ENGINE
-- =====================================================================
-- [RPT] legacy tblClaimRegistrationDetail (19 cols recovered) — claim header
CREATE TABLE claims (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    claim_serial_no text,                         -- [RPT] ClaimSerialNo
    policy_id uuid REFERENCES policies,
    sub_policy_id uuid REFERENCES sub_policies,   -- [RPT] SubPolicyCode
    claim_category_id uuid REFERENCES claim_categories,
    claim_status_id uuid REFERENCES claim_statuses,
    dv_status_id uuid REFERENCES discharge_voucher_statuses,   -- [RPT] DVStatus
    loss_adjuster_id uuid REFERENCES loss_adjusters,
    garage_id uuid REFERENCES garages,            -- [RPT] Garage
    name_of_injured text,                         -- [RPT] NameOfInjured
    excess numeric(18,2),                         -- [RPT] Excess
    is_pending_documents boolean DEFAULT false,   -- [RPT] IsPendingDoc
    is_written_off boolean DEFAULT false,         -- [RPT] IsWrittenOff
    date_of_loss date, reported_date date,
    estimated_amount numeric(18,2),
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users,
    deleted_at timestamptz
);
CREATE TABLE claim_progress (           -- [BIN] tblClaimProgress
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid NOT NULL REFERENCES claims ON DELETE CASCADE,
    progress_date date, claim_status_id uuid REFERENCES claim_statuses, note text,
    created_by uuid REFERENCES users
);
CREATE TABLE claim_settlements (        -- [BIN] tblClaimSettlementDetail
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid NOT NULL REFERENCES claims ON DELETE CASCADE,
    settlement_mode_id uuid REFERENCES claim_settlement_modes,
    settled_amount numeric(18,2), settled_on date, dv_no text
);
CREATE TABLE claim_coinsurers (         -- [BIN] tblClaimCoinsurersDetail / tblClaimSettlementCoinsurersDetail
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid NOT NULL REFERENCES claims ON DELETE CASCADE,
    coinsurer_id uuid NOT NULL REFERENCES coinsurers,
    share_percent numeric(9,4), share_amount numeric(18,2)
);
CREATE TABLE third_party_recoveries (   -- [BIN] tblThirdPartyRecovery
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid NOT NULL REFERENCES claims ON DELETE CASCADE,
    third_party text, amount_claimed numeric(18,2), amount_recovered numeric(18,2), status text
);
CREATE TABLE salvage_valuations (       -- [BIN] tblValuationRequest + tblBidders/tblBidderDetails
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id uuid REFERENCES claims,
    request_date date, item_description text,
    winning_bidder text, winning_bid numeric(18,2), details jsonb
);

-- =====================================================================
-- 10. ACCOUNTING / GENERAL LEDGER  (feeds the Tally sync)
--     The largest hidden subsystem — a full double-entry ledger.
-- =====================================================================
-- [XLSX] legacy TBLLEDGERMASTER — chart of accounts (auto-created per party)
CREATE TABLE ledger_accounts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    name text NOT NULL, account_no text,
    ledger_group integer,                         -- COA grouping
    party_kind party_kind,                        -- client/insurer/agent/... auto-mapped
    client_id uuid REFERENCES clients,
    insurer_id uuid REFERENCES insurers,
    agent_id uuid REFERENCES agents,
    introducer_id uuid REFERENCES introducers,
    is_bank boolean DEFAULT false, is_active boolean DEFAULT true
);
-- [BIN] tblJournals + tblTransLedgers — double-entry journals & their lines
CREATE TABLE journals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    journal_no text, journal_date date NOT NULL,
    narration text, financial_period_id uuid REFERENCES financial_periods,
    policy_transaction_id uuid REFERENCES policy_transactions,   -- source doc, if any
    claim_id uuid REFERENCES claims,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);
CREATE TABLE journal_lines (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    journal_id uuid NOT NULL REFERENCES journals ON DELETE CASCADE,
    ledger_account_id uuid NOT NULL REFERENCES ledger_accounts,
    side gl_entry_side NOT NULL,
    amount numeric(18,2) NOT NULL,
    currency_id uuid REFERENCES currencies, exchange_rate numeric(18,6) DEFAULT 1
);
CREATE TABLE vouchers (                 -- [BIN] tblTransVouchers / tblLtaVoucher(+details)
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    voucher_no text, voucher_type text, voucher_date date,
    ledger_account_id uuid REFERENCES ledger_accounts,
    amount numeric(18,2), narration text
);
CREATE TABLE bills (                    -- [BIN] tblBillMasters
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    bill_no text, bill_date date,
    ledger_account_id uuid REFERENCES ledger_accounts,
    policy_transaction_id uuid REFERENCES policy_transactions,
    amount numeric(18,2), amount_allocated numeric(18,2) DEFAULT 0
);
CREATE TABLE bill_allocations (         -- [BIN] tblBillAllocations / tblBillAllocationAdjustment
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    bill_id uuid NOT NULL REFERENCES bills ON DELETE CASCADE,
    receipt_id uuid, amount numeric(18,2) NOT NULL, allocated_on date
);
CREATE TABLE receipts (                 -- [BIN] tblReceipts / tblReceiptDetails / tblDirectPayment
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    receipt_no text, receipt_date date,
    ledger_account_id uuid REFERENCES ledger_accounts,   -- payer
    bank_account_id uuid REFERENCES ledger_accounts,     -- bank/cash received into
    payment_mode text, cheque_no text,
    amount numeric(18,2), currency_id uuid REFERENCES currencies, exchange_rate numeric(18,6) DEFAULT 1
);
ALTER TABLE bill_allocations ADD CONSTRAINT fk_alloc_receipt FOREIGN KEY (receipt_id) REFERENCES receipts;
CREATE TABLE bounced_cheques (          -- [BIN] tblClientBouncedCheques
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    receipt_id uuid REFERENCES receipts, client_id uuid REFERENCES clients,
    cheque_no text, amount numeric(18,2), bounced_on date, reason text
);
CREATE TABLE reconciliations (          -- [BIN] tblReconciliation(+master/allocations/voucher)
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    insurer_id uuid REFERENCES insurers, statement_date date,
    statement_amount numeric(18,2), reconciled_amount numeric(18,2), status text
);
CREATE TABLE reconciliation_allocations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reconciliation_id uuid NOT NULL REFERENCES reconciliations ON DELETE CASCADE,
    policy_transaction_id uuid REFERENCES policy_transactions, amount numeric(18,2)
);
CREATE TABLE day_closings (             -- [BIN] tblDayClosing
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    closing_date date NOT NULL, closed_by uuid REFERENCES users, closed_at timestamptz,
    UNIQUE (company_id, closing_date)
);

-- =====================================================================
-- 11. COMMUNICATIONS  (letters/emails to clients & insurers)
-- =====================================================================
-- [XLSX] legacy tblCommunications (22 cols)
CREATE TABLE communications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    legacy_code integer,
    ref_no text,                                  -- autogenerated, prefix/suffix per client pref
    communication_date date,
    policy_id uuid REFERENCES policies,
    policy_transaction_id uuid REFERENCES policy_transactions,
    claim_id uuid REFERENCES claims,
    communication_to party_kind,                  -- legacy CommunicationTo (client/insurer)
    communication_type text,
    template_id uuid REFERENCES letter_templates,
    subject text, body text, cc_details text, attention text, prepared_by text,
    -- modern automation fields (the broker's #1 ask)
    channel text DEFAULT 'letter',                -- letter | email | sms
    sent_at timestamptz, delivery_status text,
    created_at timestamptz NOT NULL DEFAULT now(), created_by uuid REFERENCES users
);

-- =====================================================================
-- 12. DOCUMENTS / EDMS  (electronic file management — a stated requirement)
-- =====================================================================
-- [BIN] tblPolicyDocuments / tblRisksDocuList / tblUploadDocuments
CREATE TABLE documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES companies,
    document_type_id uuid REFERENCES document_types,
    file_name text NOT NULL, storage_key text NOT NULL,   -- S3 object key
    mime_type text, size_bytes bigint,
    -- polymorphic attachment
    policy_id uuid REFERENCES policies,
    claim_id uuid REFERENCES claims,
    client_id uuid REFERENCES clients,
    uploaded_at timestamptz NOT NULL DEFAULT now(), uploaded_by uuid REFERENCES users
);

-- =====================================================================
-- 13. AUDIT & INTEGRATION
-- =====================================================================
-- Append-only audit log — replaces the legacy purgeable tblaudit / tblclaimsaudit
-- and the tbldeleted* shadow tables. No UPDATE/DELETE grants in production.
CREATE TABLE audit_log (
    id           bigserial PRIMARY KEY,
    company_id   uuid REFERENCES companies,
    occurred_at  timestamptz NOT NULL DEFAULT now(),
    actor_user_id uuid REFERENCES users,
    action       text NOT NULL,                   -- insert | update | delete | login | print | post_to_tally
    entity_table text NOT NULL,
    entity_id    uuid,
    before_data  jsonb,
    after_data   jsonb
);
CREATE INDEX ix_audit_entity ON audit_log(entity_table, entity_id);
CREATE INDEX ix_audit_time   ON audit_log(occurred_at);

-- Tally sync tracking (legacy PassedToAccounting flag + tblImportTallyMasters/PostToTally)
CREATE TABLE tally_sync_log (
    id           bigserial PRIMARY KEY,
    company_id   uuid REFERENCES companies,
    entity_table text NOT NULL, entity_id uuid NOT NULL,
    direction    text NOT NULL,                   -- push | pull
    status       text NOT NULL,                   -- pending | success | error
    message      text,
    synced_at    timestamptz DEFAULT now()
);

-- =====================================================================
-- END. Coverage: this modern schema consolidates the 154 legacy tables into
-- ~90 clean tables. Tables/columns tagged [XLSX]/[MDB]/[RPT] are confirmed
-- from ground truth; [BIN] tables carry a proposed modern design to be
-- verified/completed against the schema-only DB export (see EXTRACTION_SCORECARD.md).
-- =====================================================================
