-- ============================================================================
-- 02_load_data.sql
-- Load raw CSV from dataset/creditcard.csv into raw_transactions without
-- modifying the source file.
-- PostgreSQL equivalent:
--   \copy raw_transactions FROM 'dataset/creditcard.csv' WITH (FORMAT csv, HEADER true);
-- ============================================================================

DELETE FROM raw_transactions;

INSERT INTO raw_transactions
SELECT
    CAST("Time" AS DOUBLE PRECISION),
    CAST("V1" AS DOUBLE PRECISION),  CAST("V2" AS DOUBLE PRECISION),  CAST("V3" AS DOUBLE PRECISION),
    CAST("V4" AS DOUBLE PRECISION),  CAST("V5" AS DOUBLE PRECISION),  CAST("V6" AS DOUBLE PRECISION),
    CAST("V7" AS DOUBLE PRECISION),  CAST("V8" AS DOUBLE PRECISION),  CAST("V9" AS DOUBLE PRECISION),
    CAST("V10" AS DOUBLE PRECISION), CAST("V11" AS DOUBLE PRECISION), CAST("V12" AS DOUBLE PRECISION),
    CAST("V13" AS DOUBLE PRECISION), CAST("V14" AS DOUBLE PRECISION), CAST("V15" AS DOUBLE PRECISION),
    CAST("V16" AS DOUBLE PRECISION), CAST("V17" AS DOUBLE PRECISION), CAST("V18" AS DOUBLE PRECISION),
    CAST("V19" AS DOUBLE PRECISION), CAST("V20" AS DOUBLE PRECISION), CAST("V21" AS DOUBLE PRECISION),
    CAST("V22" AS DOUBLE PRECISION), CAST("V23" AS DOUBLE PRECISION), CAST("V24" AS DOUBLE PRECISION),
    CAST("V25" AS DOUBLE PRECISION), CAST("V26" AS DOUBLE PRECISION), CAST("V27" AS DOUBLE PRECISION),
    CAST("V28" AS DOUBLE PRECISION),
    CAST("Amount" AS DOUBLE PRECISION),
    CAST("Class" AS INTEGER)
FROM read_csv('dataset/creditcard.csv', header = true, auto_detect = true);

-- Verification check
SELECT
    COUNT(*) AS loaded_rows,
    SUM(CASE WHEN "Class" = 1 THEN 1 ELSE 0 END) AS fraud_rows,
    SUM(CASE WHEN "Class" = 0 THEN 1 ELSE 0 END) AS legitimate_rows,
    MIN("Time") AS min_time_sec,
    MAX("Time") AS max_time_sec,
    ROUND(SUM("Amount"), 2) AS total_amount
FROM raw_transactions;
