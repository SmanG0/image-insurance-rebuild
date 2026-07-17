-- =====================================================================
-- Image Insurance Brokers Ltd — Proposed Database Schema
-- Reverse-engineered from the legacy "Smart Insure" system (screenshots only,
-- not a real DB export). See ../DATABASE_SCHEMA.md for full context,
-- data-quality flags, and open questions before treating this as final.
--
-- Written in PostgreSQL syntax for portability/readability. The legacy
-- system runs on SQL Server 2019 — swap SERIAL/GENERATED for IDENTITY,
-- TEXT for NVARCHAR(MAX)/VARCHAR(n) with real lengths once confirmed, etc.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. SYSTEM
-- ---------------------------------------------------------------------

CREATE TABLE companies (
    id                  SERIAL PRIMARY KEY,
    name                TEXT NOT NULL,
    fiscal_year_start   DATE NOT NULL,
    fiscal_year_end     DATE NOT NULL,
    default_currency_id INT
);

CREATE TABLE branches (
    id          SERIAL PRIMARY KEY,
    company_id  INT NOT NULL REFERENCES companies(id),
    code        TEXT,
    name        TEXT NOT NULL
);

CREATE TABLE user_roles (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL
);

CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    username    TEXT NOT NULL UNIQUE,
    full_name   TEXT,
    role_id     INT REFERENCES user_roles(id),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    table_name  TEXT NOT NULL,
    record_id   TEXT NOT NULL,
    action      TEXT NOT NULL,          -- INSERT / UPDATE / DELETE
    changed_by  INT REFERENCES users(id),
    changed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    old_values  JSONB,
    new_values  JSONB
    -- NOTE: recommend this table be append-only (no DELETE/UPDATE grants to
    -- any application role) — the legacy audit log is admin-purgeable, which
    -- the client explicitly wants fixed in the rebuild.
);

-- ---------------------------------------------------------------------
-- 2. REFERENCE / LOOKUP TABLES
-- Most follow the same (id, code, name, is_active) shape; kept as
-- individual tables rather than one polymorphic lookup table so FKs
-- stay simple and each list can evolve independently.
-- ---------------------------------------------------------------------

CREATE TABLE currencies (
    id      SERIAL PRIMARY KEY,
    code    TEXT NOT NULL UNIQUE,      -- e.g. KSHS, USD
    name    TEXT NOT NULL
);

CREATE TABLE currency_exchange_rates (
    id              SERIAL PRIMARY KEY,
    currency_id     INT NOT NULL REFERENCES currencies(id),
    rate            NUMERIC(18,6) NOT NULL,
    effective_date  DATE NOT NULL
);

CREATE TABLE policy_status (
    id      SERIAL PRIMARY KEY,
    code    TEXT,
    name    TEXT NOT NULL              -- Current, Cancelled, Lapsed, Endorsement, File Closed As No Claim
);

CREATE TABLE business_lines (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Motor, Marine, Medical, Miscellaneous
);

CREATE TABLE cover_types (
    id                  SERIAL PRIMARY KEY,
    code                TEXT,
    name                TEXT NOT NULL,
    business_line_id    INT REFERENCES business_lines(id)
    -- DATA QUALITY: legacy data includes at least one garbage row
    -- ("Toyota Landcruiser") — exclude during migration, confirm with client.
);

CREATE TABLE vehicle_makes (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL
    -- DATA QUALITY: legacy table (726 rows) conflates Make+Model+Body
    -- free text ("Toyota Mark 2 Saloon"). Needs cleanup pass before use;
    -- see vehicle_models / vehicle_bodies below for the target normalized shape.
);

CREATE TABLE vehicle_models (
    id              SERIAL PRIMARY KEY,
    vehicle_make_id INT REFERENCES vehicle_makes(id),
    name            TEXT NOT NULL
    -- New in rebuild — legacy system has no clean equivalent (models are
    -- embedded in vehicle_makes free text). Populate via cleanup migration.
);

CREATE TABLE vehicle_bodies (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Pick Up, Lorry, Saloon, Station Wagon, Motor Cycle...
    -- DATA QUALITY: legacy table (33 rows) has ~10 rows that are actually
    -- makes/models, not body types. Clean up during migration.
);

CREATE TABLE claim_categories (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Motor Own Damage, Motor Theft, Fidelity Guarantee, CIT, ...
    -- Appears to be one global list shared across business lines, not
    -- scoped per risk class — confirm with client before restricting.
);

CREATE TABLE claim_status (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL
);

CREATE TABLE claim_settlement_modes (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Credit Note, Cheque
);

CREATE TABLE documents (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- master document catalog (claim requirements)
);

CREATE TABLE loss_adjusters (
    id              SERIAL PRIMARY KEY,
    name            TEXT NOT NULL,
    contact_details TEXT
);

CREATE TABLE garages (
    id              SERIAL PRIMARY KEY,
    name            TEXT NOT NULL,
    contact_details TEXT
);

CREATE TABLE binder_details (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL
);

CREATE TABLE client_status (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL
);

CREATE TABLE client_groups (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- e.g. "Sundry Debtors"
);

CREATE TABLE letter_templates (
    id              SERIAL PRIMARY KEY,
    letter_type     TEXT NOT NULL,     -- Template / Body split observed in menu
    name            TEXT NOT NULL,
    body            TEXT
);

CREATE TABLE dv_status (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Discharge Voucher status
);

CREATE TABLE religions (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL DEFAULT 'N/A'
);

CREATE TABLE valuers (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL,
    contact_details TEXT
);

CREATE TABLE other_charge_types (
    id      SERIAL PRIMARY KEY,
    name    TEXT NOT NULL              -- Other Charge 1/2/3
);

-- ---------------------------------------------------------------------
-- 3. PARTIES
-- ---------------------------------------------------------------------

CREATE TABLE insurers (
    id              SERIAL PRIMARY KEY,
    insurer_group_id INT,
    short_name      TEXT,
    name            TEXT NOT NULL,
    alias_name      TEXT,
    contact_person  TEXT,
    designation     TEXT,
    ledger_name     TEXT,
    occupation      TEXT,
    pin             TEXT,
    address1        TEXT,
    address2        TEXT,
    town            TEXT,
    po_box          TEXT,
    telephone       TEXT,
    mobile          TEXT,
    fax             TEXT,
    email           TEXT,
    category_code   INT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE agents (
    id              SERIAL PRIMARY KEY,
    agent_code      TEXT,
    payroll_no      TEXT,
    name            TEXT NOT NULL,      -- includes synthetic "DIRECT BUSINESS" sentinel row
    contact_person  TEXT,
    ledger_name     TEXT,
    alias_name      TEXT,
    category         TEXT,
    occupation      TEXT,
    pin             TEXT,
    address         TEXT,
    town            TEXT,
    po_box          TEXT,
    telephone       TEXT,
    mobile          TEXT,
    fax             TEXT,
    email           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE clients (
    id                          SERIAL PRIMARY KEY,
    category                   TEXT,               -- Individual / Company
    client_group_id            INT REFERENCES client_groups(id),
    title                       TEXT,
    first_name                  TEXT,
    middle_name                 TEXT,
    last_name                   TEXT,
    client_name                 TEXT NOT NULL,       -- concatenated display name
    ledger_name                 TEXT,
    print_name                  TEXT,
    account_no                  TEXT,
    contact_person              TEXT,
    pin                          TEXT,               -- KRA PIN
    occupation                  TEXT,
    town                         TEXT,
    address                      TEXT,
    po_box                       TEXT,
    physical_address             TEXT,
    fax_no                       TEXT,
    postal_code                  TEXT,
    branch_id                    INT REFERENCES branches(id),
    date_of_birth_or_incorporation DATE,
    client_status_id             INT REFERENCES client_status(id),
    telephone                    TEXT,
    mobile                       TEXT,
    email                        TEXT,
    is_inactive                  BOOLEAN NOT NULL DEFAULT FALSE,
    other_personal_info          TEXT,
    instructions                 TEXT,
    reason_for_inactive          TEXT,
    introduced_by_client_id       INT REFERENCES clients(id),
    introduced_by_agent_id        INT REFERENCES agents(id),
    religion_id                  INT REFERENCES religions(id),
    preferred_insurer_id          INT REFERENCES insurers(id),
    created_at                   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 4. RISK CLASSES (rating engine)
-- ---------------------------------------------------------------------

CREATE TABLE risk_classes (
    risk_code               SERIAL PRIMARY KEY,
    short_name              TEXT,               -- e.g. ALLR, MOTO, COMM, MARN
    claim_ref               TEXT,
    description             TEXT NOT NULL,       -- e.g. "ALL RISKS", "MOTOR PRIVATE (COMP)"
    business_line_id        INT REFERENCES business_lines(id),
    category                TEXT,
    is_binder               BOOLEAN NOT NULL DEFAULT FALSE,
    is_inactive              BOOLEAN NOT NULL DEFAULT FALSE,
    restrict_amendments      BOOLEAN NOT NULL DEFAULT FALSE,
    broker_comm_rate         NUMERIC(6,3) DEFAULT 0,
    agency_comm_rate         NUMERIC(6,3) DEFAULT 0,
    direct_comm_rate         NUMERIC(6,3) DEFAULT 0,
    binder_comm_rate         NUMERIC(6,3) DEFAULT 0,
    renewal_letter_format    TEXT               -- Motor / DomesticPackage / ClubMans / PersonalAccident
    -- DATA QUALITY: legacy data has a duplicate risk_code (49) for "ALL RISKS"
    -- alongside risk_code 4, with zero rates — confirm before migrating.
);

CREATE TABLE agent_commission_rates (
    id              SERIAL PRIMARY KEY,
    agent_id        INT NOT NULL REFERENCES agents(id),
    risk_code       INT NOT NULL REFERENCES risk_classes(risk_code),
    agent_comm_pct  NUMERIC(6,3) NOT NULL DEFAULT 0,
    mgmt_fee_pct    NUMERIC(6,3) NOT NULL DEFAULT 0,
    UNIQUE (agent_id, risk_code)
);

CREATE TABLE risk_class_memos (
    id          SERIAL PRIMARY KEY,
    risk_code   INT NOT NULL REFERENCES risk_classes(risk_code),
    memo_name   TEXT NOT NULL,     -- Cover Summary, Clauses/Warranties/Excess, Drivers, Use, Vessel...
    memo_text   TEXT,
    is_selected BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE risk_class_grid_config (
    risk_code                           INT PRIMARY KEY REFERENCES risk_classes(risk_code),
    no_of_interest_sum_grid_cols        INT,
    no_of_first_description_cols        INT,
    column1_label                        TEXT,
    column2_label                        TEXT,
    column3_label                        TEXT,
    column4_label                        TEXT,
    column5_label                        TEXT,
    column6_label                        TEXT,
    column7_label                        TEXT,
    column8_label                        TEXT,
    show_interest_and_sum_group           BOOLEAN DEFAULT FALSE,
    print_totals_on_insurance_register     BOOLEAN DEFAULT FALSE,
    exclude_from_insurance_register        BOOLEAN DEFAULT FALSE,
    suppress_sum_insured_on_schedule       BOOLEAN DEFAULT FALSE
);

CREATE TABLE risk_class_premium_schedule (
    id              SERIAL PRIMARY KEY,
    risk_code       INT NOT NULL REFERENCES risk_classes(risk_code),
    charge_type     TEXT NOT NULL,     -- No Claim Discount, Political & Terrorism, Riot & Strike, S.R.C.C./War, Special Perils, Windscreen, Radio Cassette, Other Charge1/2, Special Discount
    free_limit      NUMERIC(18,2),
    rate_pct        NUMERIC(8,4),
    minimum_premium NUMERIC(18,2),
    is_renewable    BOOLEAN DEFAULT TRUE,
    is_prorate      BOOLEAN DEFAULT TRUE,
    sort_order      INT
);

CREATE TABLE risk_clauses (
    clause_code         SERIAL PRIMARY KEY,
    risk_code           INT NOT NULL REFERENCES risk_classes(risk_code),
    clause_name         TEXT NOT NULL,
    clause_description  TEXT
    -- DATA QUALITY: some legacy clause names embed monetary limits as free
    -- text (e.g. "Other Contents (Kshs.100,000/=)"). Consider adding a
    -- structured limit_amount NUMERIC column and parsing these out.
);

CREATE TABLE risk_class_documents (
    risk_code   INT NOT NULL REFERENCES risk_classes(risk_code),
    document_id INT NOT NULL REFERENCES documents(id),
    PRIMARY KEY (risk_code, document_id)
);

-- ---------------------------------------------------------------------
-- 5. UNDERWRITING (policies)
-- ---------------------------------------------------------------------

CREATE TABLE policies (
    id                  SERIAL PRIMARY KEY,
    file_ref_no         TEXT NOT NULL,      -- NOT reliably parseable — free text in places (T.B.A - SUMMIT)
    policy_no           TEXT,
    business_line_id    INT NOT NULL REFERENCES business_lines(id),
    client_id           INT NOT NULL REFERENCES clients(id),
    insured_name        TEXT,               -- distinct from client (insured may differ from policyholder)
    agent_id            INT REFERENCES agents(id),
    risk_code           INT NOT NULL REFERENCES risk_classes(risk_code),
    cover_type_id       INT REFERENCES cover_types(id),
    insurer_id          INT NOT NULL REFERENCES insurers(id),
    branch_id           INT REFERENCES branches(id),
    policy_status_id    INT REFERENCES policy_status(id),
    commencement_date   DATE,
    expiry_date         DATE,
    inception_date      DATE,
    broker_comm_rate    NUMERIC(6,3),
    agent_comm_rate     NUMERIC(6,3),
    binder_comm_rate    NUMERIC(6,3),
    is_cancelled        BOOLEAN NOT NULL DEFAULT FALSE,
    is_renewable        BOOLEAN NOT NULL DEFAULT TRUE,
    calc_prorata        BOOLEAN NOT NULL DEFAULT TRUE,
    remarks             TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE motor_policy_details (
    policy_id           INT PRIMARY KEY REFERENCES policies(id),
    vehicle_reg_no      TEXT NOT NULL,
    vehicle_make_id     INT REFERENCES vehicle_makes(id),
    vehicle_model_id    INT REFERENCES vehicle_models(id),
    vehicle_body_id     INT REFERENCES vehicle_bodies(id),
    chassis_no          TEXT,
    engine_no           TEXT,
    year_of_manufacture INT,
    seating_capacity    INT
);

CREATE TABLE sub_policies (
    id                      SERIAL PRIMARY KEY,
    policy_id               INT NOT NULL REFERENCES policies(id),
    sub_policy_name         TEXT NOT NULL,   -- e.g. AR-45979, CIT-52059, FIRE-45976, MCN 65449
    prev_sum_insured        NUMERIC(18,2),
    new_sum_insured         NUMERIC(18,2),
    basic_premium_rate      NUMERIC(8,4),
    basic_premium_sum_insured NUMERIC(18,2),
    basic_premium_fap       NUMERIC(18,2),
    basic_premium_amount    NUMERIC(18,2),
    gross_premium           NUMERIC(18,2),
    other_charges           NUMERIC(18,2),
    total_due               NUMERIC(18,2),
    is_written_off          BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE sum_insured_items (
    id          SERIAL PRIMARY KEY,
    policy_id   INT NOT NULL REFERENCES policies(id),
    item_no     INT,
    description TEXT NOT NULL,
    amount      NUMERIC(18,2) NOT NULL
);

CREATE TABLE policy_risk_memos (
    id          SERIAL PRIMARY KEY,
    policy_id   INT NOT NULL REFERENCES policies(id),
    memo_name   TEXT NOT NULL,
    memo_text   TEXT
);

CREATE TABLE quotations (
    id              SERIAL PRIMARY KEY,
    quotation_no    TEXT NOT NULL,
    client_id       INT NOT NULL REFERENCES clients(id),
    risk_code       INT NOT NULL REFERENCES risk_classes(risk_code),
    insurer_id      INT REFERENCES insurers(id),
    sum_insured     NUMERIC(18,2),
    premium         NUMERIC(18,2),
    status          TEXT,
    quotation_date  DATE NOT NULL
);

-- ---------------------------------------------------------------------
-- 6. BILLING
-- ---------------------------------------------------------------------

CREATE TABLE debit_notes (
    id                          SERIAL PRIMARY KEY,
    dn_no                       BIGINT NOT NULL,   -- global sequence across all business lines
    policy_id                   INT NOT NULL REFERENCES policies(id),
    transaction_date            DATE NOT NULL,
    eff_from_date               DATE,
    endorsement_no              TEXT,
    insurer_dn_no               TEXT,
    business_type               TEXT NOT NULL,     -- New / Renewal / Addendum / Refund / NillEndorsement
    commencement_date           DATE,
    expiry_date                 DATE,
    renewal_from                DATE,
    renewal_to                  DATE,
    currency_id                 INT REFERENCES currencies(id),
    currency_rate               NUMERIC(18,6) DEFAULT 1,
    accounts_eff_date           DATE,
    is_financed                 BOOLEAN NOT NULL DEFAULT FALSE,
    remarks                     TEXT,
    gross_premium               NUMERIC(18,2),
    training_levy_rate           NUMERIC(6,3),      -- observed 0.20%
    training_levy_amt            NUMERIC(18,2),
    pcf_rate                     NUMERIC(6,3),       -- Policyholders Compensation Fund, observed 0.25%
    pcf_amt                      NUMERIC(18,2),
    stamp_duty                   NUMERIC(18,2),
    policy_charge                NUMERIC(18,2),
    other_charge                 NUMERIC(18,2),
    total_due                    NUMERIC(18,2),
    broker_comm_rate              NUMERIC(6,3),
    broker_comm_amt               NUMERIC(18,2),
    agent_comm_rate                NUMERIC(6,3),
    agent_comm_amt                 NUMERIC(18,2),
    binder_comm_rate               NUMERIC(6,3),
    binder_comm_amt                NUMERIC(18,2),
    operational_cost                NUMERIC(18,2),
    wh_tax                          NUMERIC(18,2),
    excise_duty                     NUMERIC(18,2),
    excise_duty_paid_by_client       BOOLEAN NOT NULL DEFAULT FALSE,
    print_prorata_flag               BOOLEAN NOT NULL DEFAULT FALSE,
    print_preprinted_flag            BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (dn_no)
);

CREATE TABLE debit_note_premium_lines (
    id              SERIAL PRIMARY KEY,
    debit_note_id   INT NOT NULL REFERENCES debit_notes(id),
    charge_type     TEXT NOT NULL,
    free_limit      NUMERIC(18,2),
    rate_pct        NUMERIC(8,4),
    sum_insured     NUMERIC(18,2),
    fap             NUMERIC(18,2),
    premium         NUMERIC(18,2),
    comment         TEXT               -- Fixed / Free / Optional / CanEnhance / NoCover
);

CREATE TABLE risk_notes (
    id                  SERIAL PRIMARY KEY,
    risk_note_no        BIGINT NOT NULL,  -- global sequence, shared New + Renewal
    debit_note_id       INT NOT NULL REFERENCES debit_notes(id),
    policy_id           INT NOT NULL REFERENCES policies(id),
    is_renewal          BOOLEAN NOT NULL DEFAULT FALSE,
    issue_date          DATE NOT NULL,
    cover_summary_text  TEXT,
    total_premium_due   NUMERIC(18,2),
    printed_at          TIMESTAMPTZ,
    UNIQUE (risk_note_no, printed_at)   -- allows versioned reprints
);

CREATE TABLE risk_note_clauses (
    id              SERIAL PRIMARY KEY,
    risk_note_id    INT NOT NULL REFERENCES risk_notes(id),
    clause_text     TEXT NOT NULL,
    sort_order      INT
);

-- ---------------------------------------------------------------------
-- 7. CLAIMS
-- ---------------------------------------------------------------------

CREATE TABLE claims (
    id                      SERIAL PRIMARY KEY,
    broker_claim_no         TEXT,
    insurer_claim_no        TEXT,
    policy_id               INT NOT NULL REFERENCES policies(id),
    business_line_id        INT NOT NULL REFERENCES business_lines(id),
    client_id               INT NOT NULL REFERENCES clients(id),
    insurer_id               INT NOT NULL REFERENCES insurers(id),
    risk_code                INT NOT NULL REFERENCES risk_classes(risk_code),
    claim_category_id         INT REFERENCES claim_categories(id),
    transaction_date          DATE NOT NULL,
    insurance_period_from     DATE,
    insurance_period_to       DATE,
    sum_insured               NUMERIC(18,2),
    currency_id               INT REFERENCES currencies(id),
    claimed_amount            NUMERIC(18,2),
    settled_amount            NUMERIC(18,2),
    claim_status_id           INT REFERENCES claim_status(id),
    discharge_voucher_awaited BOOLEAN NOT NULL DEFAULT FALSE,
    settlement_mode_id        INT REFERENCES claim_settlement_modes(id),
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE motor_claim_details (
    claim_id                INT PRIMARY KEY REFERENCES claims(id),
    vehicle_reg_no          TEXT,
    is_written_off          BOOLEAN NOT NULL DEFAULT FALSE,
    is_theft                BOOLEAN NOT NULL DEFAULT FALSE,
    date_of_loss            DATE,
    time_of_loss            TIME,
    date_reported_broker    DATE,
    date_reported_insurer   DATE,
    loss_adjuster_id        INT REFERENCES loss_adjusters(id),
    loss_adjuster_ref_no    TEXT,
    police_station          TEXT,
    garage_id               INT REFERENCES garages(id),
    date_in                 DATE,
    date_out                DATE,
    excess_amount           NUMERIC(18,2),
    excess_date             DATE,
    excess_status           TEXT
);

CREATE TABLE marine_claim_details (
    claim_id                INT PRIMARY KEY REFERENCES claims(id),
    sub_policy_id            INT REFERENCES sub_policies(id),
    reported_to              TEXT,
    date_reported             DATE,
    date_handled              DATE,
    action_taken              TEXT,
    action_arranged           TEXT,
    status                    TEXT,
    policy_premium            NUMERIC(18,2),
    premium_paid              NUMERIC(18,2),
    premium_outstanding       NUMERIC(18,2),
    previous_claim_id         INT REFERENCES claims(id),
    dv_number                 TEXT,
    dv_date                   DATE,
    date_received_from_insurer DATE,
    date_sent_to_insured       DATE,
    date_received_from_insured DATE,
    date_sent_to_insurer        DATE,
    settlement_date              DATE,
    settlement_reference         TEXT,
    settlement_mode_id            INT REFERENCES claim_settlement_modes(id),
    cheque_sent_date               DATE,
    cheque_received_date           DATE,
    recovery_date                   DATE
);

CREATE TABLE misc_claim_details (
    claim_id                INT PRIMARY KEY REFERENCES claims(id),
    date_of_loss             DATE,
    time_of_loss             TIME,
    date_reported_broker     DATE,
    date_reported_insurer    DATE,
    loss_adjuster_id         INT REFERENCES loss_adjusters(id),
    police_station           TEXT,
    where_loss_occurred      TEXT,
    how_loss_occurred        TEXT,
    injury_to                TEXT,
    status                   TEXT
);

CREATE TABLE wiba_claim_details (
    claim_id        INT PRIMARY KEY REFERENCES claims(id),
    injury_to       TEXT,
    date_of_injury  DATE,
    medical_amount  NUMERIC(18,2),
    wc_amount       NUMERIC(18,2),
    case_no         TEXT
);

-- INFERRED, not directly observed in the screenshot set — confirm actual
-- fields with the client/vendor before building against this table.
CREATE TABLE medical_claim_details (
    claim_id            INT PRIMARY KEY REFERENCES claims(id),
    patient_name        TEXT,
    date_of_treatment   DATE,
    hospital_name       TEXT,
    medical_amount      NUMERIC(18,2)
);

CREATE TABLE claim_documents (
    id              SERIAL PRIMARY KEY,
    claim_id        INT NOT NULL REFERENCES claims(id),
    document_id     INT NOT NULL REFERENCES documents(id),
    is_received     BOOLEAN NOT NULL DEFAULT FALSE,
    receipt_date    DATE,
    remarks         TEXT,
    UNIQUE (claim_id, document_id)
);

CREATE TABLE claim_co_insurers (
    id              SERIAL PRIMARY KEY,
    claim_id        INT NOT NULL REFERENCES claims(id),
    insurer_id      INT NOT NULL REFERENCES insurers(id),
    share_pct       NUMERIC(6,3),
    claimed_amount  NUMERIC(18,2),
    settled_amount  NUMERIC(18,2)
);

CREATE TABLE claim_communications (
    id                          SERIAL PRIMARY KEY,
    claim_id                    INT NOT NULL REFERENCES claims(id),
    our_letter_ref_no           TEXT NOT NULL,   -- e.g. IIB/2026/7085
    letter_date                 DATE NOT NULL,
    communication_to            TEXT NOT NULL,   -- Insurer / Client
    subject                     TEXT,
    letter_details              TEXT,
    cc_details                  TEXT,
    prepared_by                 INT REFERENCES users(id),
    print_cc_details             BOOLEAN NOT NULL DEFAULT FALSE,
    separate_letter               BOOLEAN NOT NULL DEFAULT FALSE,
    print_full_paper               BOOLEAN NOT NULL DEFAULT FALSE,
    print_preprinted_paper         BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE general_communications (
    id              SERIAL PRIMARY KEY,
    letter_ref_no   TEXT NOT NULL,
    letter_date     DATE NOT NULL,
    policy_id       INT REFERENCES policies(id),
    client_id       INT REFERENCES clients(id),
    insurer_id      INT REFERENCES insurers(id),
    letter_type     TEXT NOT NULL,     -- RenewalInvitation / Communication / Other
    subject         TEXT,
    body            TEXT,
    prepared_by     INT REFERENCES users(id)
);

-- ---------------------------------------------------------------------
-- 8. ACCOUNTS / GENERAL LEDGER
-- ---------------------------------------------------------------------

CREATE TABLE ledger_accounts (
    id               SERIAL PRIMARY KEY,
    code             TEXT NOT NULL UNIQUE,
    name             TEXT NOT NULL,
    account_type     TEXT NOT NULL,    -- client / insurer / expense / income / ...
    opening_balance  NUMERIC(18,2) NOT NULL DEFAULT 0
);

CREATE TABLE vouchers (
    id                SERIAL PRIMARY KEY,
    voucher_type      TEXT NOT NULL,   -- Receipt / Payment / Journal
    voucher_no        TEXT NOT NULL,
    voucher_date      DATE NOT NULL,
    ledger_account_id INT NOT NULL REFERENCES ledger_accounts(id),
    amount            NUMERIC(18,2) NOT NULL,
    narration         TEXT
);

CREATE TABLE voucher_allocations (
    id                SERIAL PRIMARY KEY,
    voucher_id        INT NOT NULL REFERENCES vouchers(id),
    debit_note_id     INT NOT NULL REFERENCES debit_notes(id),
    allocated_amount  NUMERIC(18,2) NOT NULL
);

-- ---------------------------------------------------------------------
-- Indexes on the highest-traffic FK / search columns
-- (non-exhaustive — vendor should tune based on actual query patterns)
-- ---------------------------------------------------------------------

CREATE INDEX idx_clients_client_name         ON clients (client_name);
CREATE INDEX idx_policies_client_id          ON policies (client_id);
CREATE INDEX idx_policies_insurer_id         ON policies (insurer_id);
CREATE INDEX idx_policies_file_ref_no        ON policies (file_ref_no);
CREATE INDEX idx_debit_notes_policy_id       ON debit_notes (policy_id);
CREATE INDEX idx_debit_notes_dn_no           ON debit_notes (dn_no);
CREATE INDEX idx_claims_policy_id            ON claims (policy_id);
CREATE INDEX idx_claims_client_id            ON claims (client_id);
CREATE INDEX idx_sub_policies_policy_id      ON sub_policies (policy_id);
CREATE INDEX idx_sub_policies_name           ON sub_policies (sub_policy_name);
