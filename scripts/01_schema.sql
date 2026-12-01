-- ============================================================================
-- 01_schema.sql
-- Credit Card Fraud Risk & Anomaly Detection Analysis
-- Relational schema definition (PostgreSQL-compatible analytical SQL,
-- executed locally on DuckDB v1.5.6.0).
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS fraud_analytics;

-- 1. Raw landing table (immutable source mirror, exact 31 columns from CSV)
-- Note: Raw CSV has no natural transaction_id; uniqueness is not enforced here.
DROP TABLE IF EXISTS raw_transactions;
CREATE TABLE raw_transactions (
    "Time"   DOUBLE PRECISION NOT NULL,
    "V1"     DOUBLE PRECISION NOT NULL,
    "V2"     DOUBLE PRECISION NOT NULL,
    "V3"     DOUBLE PRECISION NOT NULL,
    "V4"     DOUBLE PRECISION NOT NULL,
    "V5"     DOUBLE PRECISION NOT NULL,
    "V6"     DOUBLE PRECISION NOT NULL,
    "V7"     DOUBLE PRECISION NOT NULL,
    "V8"     DOUBLE PRECISION NOT NULL,
    "V9"     DOUBLE PRECISION NOT NULL,
    "V10"    DOUBLE PRECISION NOT NULL,
    "V11"    DOUBLE PRECISION NOT NULL,
    "V12"    DOUBLE PRECISION NOT NULL,
    "V13"    DOUBLE PRECISION NOT NULL,
    "V14"    DOUBLE PRECISION NOT NULL,
    "V15"    DOUBLE PRECISION NOT NULL,
    "V16"    DOUBLE PRECISION NOT NULL,
    "V17"    DOUBLE PRECISION NOT NULL,
    "V18"    DOUBLE PRECISION NOT NULL,
    "V19"    DOUBLE PRECISION NOT NULL,
    "V20"    DOUBLE PRECISION NOT NULL,
    "V21"    DOUBLE PRECISION NOT NULL,
    "V22"    DOUBLE PRECISION NOT NULL,
    "V23"    DOUBLE PRECISION NOT NULL,
    "V24"    DOUBLE PRECISION NOT NULL,
    "V25"    DOUBLE PRECISION NOT NULL,
    "V26"    DOUBLE PRECISION NOT NULL,
    "V27"    DOUBLE PRECISION NOT NULL,
    "V28"    DOUBLE PRECISION NOT NULL,
    "Amount" DOUBLE PRECISION NOT NULL,
    "Class"  INTEGER NOT NULL CHECK ("Class" IN (0, 1))
);

-- 2. Staging table preserving all rows with surrogate ID & duplicate tracking
DROP TABLE IF EXISTS stg_transactions;
CREATE TABLE stg_transactions (
    transaction_id       BIGINT PRIMARY KEY,
    raw_row_number       BIGINT NOT NULL,
    elapsed_seconds      DOUBLE PRECISION NOT NULL CHECK (elapsed_seconds >= 0),
    v1  DOUBLE PRECISION NOT NULL, v2  DOUBLE PRECISION NOT NULL, v3  DOUBLE PRECISION NOT NULL,
    v4  DOUBLE PRECISION NOT NULL, v5  DOUBLE PRECISION NOT NULL, v6  DOUBLE PRECISION NOT NULL,
    v7  DOUBLE PRECISION NOT NULL, v8  DOUBLE PRECISION NOT NULL, v9  DOUBLE PRECISION NOT NULL,
    v10 DOUBLE PRECISION NOT NULL, v11 DOUBLE PRECISION NOT NULL, v12 DOUBLE PRECISION NOT NULL,
    v13 DOUBLE PRECISION NOT NULL, v14 DOUBLE PRECISION NOT NULL, v15 DOUBLE PRECISION NOT NULL,
    v16 DOUBLE PRECISION NOT NULL, v17 DOUBLE PRECISION NOT NULL, v18 DOUBLE PRECISION NOT NULL,
    v19 DOUBLE PRECISION NOT NULL, v20 DOUBLE PRECISION NOT NULL, v21 DOUBLE PRECISION NOT NULL,
    v22 DOUBLE PRECISION NOT NULL, v23 DOUBLE PRECISION NOT NULL, v24 DOUBLE PRECISION NOT NULL,
    v25 DOUBLE PRECISION NOT NULL, v26 DOUBLE PRECISION NOT NULL, v27 DOUBLE PRECISION NOT NULL,
    v28 DOUBLE PRECISION NOT NULL,
    amount               DOUBLE PRECISION NOT NULL CHECK (amount >= 0),
    is_fraud             INTEGER NOT NULL CHECK (is_fraud IN (0, 1)),
    duplicate_group_size INTEGER NOT NULL CHECK (duplicate_group_size >= 1),
    duplicate_seq        INTEGER NOT NULL CHECK (duplicate_seq >= 1),
    is_exact_duplicate   BOOLEAN NOT NULL
);

-- 3. Cleaned & feature-engineered analytical fact table (deduplicated)
DROP TABLE IF EXISTS fact_transactions_clean;
CREATE TABLE fact_transactions_clean (
    transaction_id       BIGINT PRIMARY KEY,
    elapsed_seconds      DOUBLE PRECISION NOT NULL,
    day_index            INTEGER NOT NULL,
    hour_elapsed         INTEGER NOT NULL,
    hour_of_cycle        INTEGER NOT NULL,
    time_block           VARCHAR(32) NOT NULL,
    amount               DOUBLE PRECISION NOT NULL,
    log_amount           DOUBLE PRECISION NOT NULL,
    is_zero_amount       BOOLEAN NOT NULL,
    amount_tier          VARCHAR(32) NOT NULL,
    is_fraud             INTEGER NOT NULL,
    class_label          VARCHAR(16) NOT NULL,
    pca_l2_norm          DOUBLE PRECISION NOT NULL,
    pca_extreme_count    INTEGER NOT NULL,
    v1  DOUBLE PRECISION NOT NULL, v2  DOUBLE PRECISION NOT NULL, v3  DOUBLE PRECISION NOT NULL,
    v4  DOUBLE PRECISION NOT NULL, v5  DOUBLE PRECISION NOT NULL, v6  DOUBLE PRECISION NOT NULL,
    v7  DOUBLE PRECISION NOT NULL, v8  DOUBLE PRECISION NOT NULL, v9  DOUBLE PRECISION NOT NULL,
    v10 DOUBLE PRECISION NOT NULL, v11 DOUBLE PRECISION NOT NULL, v12 DOUBLE PRECISION NOT NULL,
    v13 DOUBLE PRECISION NOT NULL, v14 DOUBLE PRECISION NOT NULL, v15 DOUBLE PRECISION NOT NULL,
    v16 DOUBLE PRECISION NOT NULL, v17 DOUBLE PRECISION NOT NULL, v18 DOUBLE PRECISION NOT NULL,
    v19 DOUBLE PRECISION NOT NULL, v20 DOUBLE PRECISION NOT NULL, v21 DOUBLE PRECISION NOT NULL,
    v22 DOUBLE PRECISION NOT NULL, v23 DOUBLE PRECISION NOT NULL, v24 DOUBLE PRECISION NOT NULL,
    v25 DOUBLE PRECISION NOT NULL, v26 DOUBLE PRECISION NOT NULL, v27 DOUBLE PRECISION NOT NULL,
    v28 DOUBLE PRECISION NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_fact_clean_fraud ON fact_transactions_clean (is_fraud);
CREATE INDEX IF NOT EXISTS idx_fact_clean_hour  ON fact_transactions_clean (hour_elapsed);
CREATE INDEX IF NOT EXISTS idx_fact_clean_tier  ON fact_transactions_clean (amount_tier);
