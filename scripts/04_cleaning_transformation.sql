-- ============================================================================
-- 04_cleaning_transformation.sql
-- Stage 4 (Data Cleaning) & Stage 5 (Data Transformation)
-- Populates stg_transactions (all rows with duplicate flags) and
-- fact_transactions_clean (deduplicated analytical fact table with engineered
-- temporal, monetary, and PCA anomaly features).
-- ============================================================================

DELETE FROM stg_transactions;

WITH numbered AS (
    SELECT
        ROW_NUMBER() OVER () AS raw_row_number,
        "Time", "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
        "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
        "V21","V22","V23","V24","V25","V26","V27","V28","Amount","Class"
    FROM raw_transactions
),
dedup_ranked AS (
    SELECT
        *,
        COUNT(*) OVER (
            PARTITION BY "Time", "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
                         "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
                         "V21","V22","V23","V24","V25","V26","V27","V28","Amount","Class"
        ) AS duplicate_group_size,
        ROW_NUMBER() OVER (
            PARTITION BY "Time", "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
                         "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
                         "V21","V22","V23","V24","V25","V26","V27","V28","Amount","Class"
            ORDER BY raw_row_number
        ) AS duplicate_seq
    FROM numbered
)
INSERT INTO stg_transactions
SELECT
    raw_row_number AS transaction_id,
    raw_row_number,
    "Time" AS elapsed_seconds,
    "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
    "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
    "V21","V22","V23","V24","V25","V26","V27","V28",
    "Amount" AS amount,
    "Class" AS is_fraud,
    duplicate_group_size,
    duplicate_seq,
    (duplicate_seq > 1) AS is_exact_duplicate
FROM dedup_ranked;

DELETE FROM fact_transactions_clean;

INSERT INTO fact_transactions_clean
SELECT
    transaction_id,
    elapsed_seconds,
    CASE WHEN elapsed_seconds < 86400 THEN 1 ELSE 2 END AS day_index,
    CAST(FLOOR(elapsed_seconds / 3600.0) AS INTEGER) AS hour_elapsed,
    CAST(FLOOR((CAST(elapsed_seconds AS BIGINT) % 86400) / 3600.0) AS INTEGER) AS hour_of_cycle,
    CASE
        WHEN CAST(FLOOR((CAST(elapsed_seconds AS BIGINT) % 86400) / 3600.0) AS INTEGER) BETWEEN 0 AND 5  THEN '00-05 (Siklus Awal)'
        WHEN CAST(FLOOR((CAST(elapsed_seconds AS BIGINT) % 86400) / 3600.0) AS INTEGER) BETWEEN 6 AND 11 THEN '06-11 (Siklus Pagi-Relatif)'
        WHEN CAST(FLOOR((CAST(elapsed_seconds AS BIGINT) % 86400) / 3600.0) AS INTEGER) BETWEEN 12 AND 17 THEN '12-17 (Siklus Siang-Relatif)'
        ELSE '18-23 (Siklus Malam-Relatif)'
    END AS time_block,
    amount,
    LN(amount + 1.0) AS log_amount,
    (amount = 0.0) AS is_zero_amount,
    CASE
        WHEN amount = 0.0 THEN '0 (Nol)'
        WHEN amount > 0.0 AND amount <= 10.0 THEN '0.01 - 10'
        WHEN amount > 10.0 AND amount <= 50.0 THEN '10.01 - 50'
        WHEN amount > 50.0 AND amount <= 200.0 THEN '50.01 - 200'
        WHEN amount > 200.0 AND amount <= 1000.0 THEN '200.01 - 1,000'
        ELSE '> 1,000'
    END AS amount_tier,
    is_fraud,
    CASE WHEN is_fraud = 1 THEN 'Fraud' ELSE 'Legitimate' END AS class_label,
    SQRT(
        v1*v1 + v2*v2 + v3*v3 + v4*v4 + v5*v5 + v6*v6 + v7*v7 +
        v8*v8 + v9*v9 + v10*v10 + v11*v11 + v12*v12 + v13*v13 + v14*v14 +
        v15*v15 + v16*v16 + v17*v17 + v18*v18 + v19*v19 + v20*v20 + v21*v21 +
        v22*v22 + v23*v23 + v24*v24 + v25*v25 + v26*v26 + v27*v27 + v28*v28
    ) AS pca_l2_norm,
    (
        CASE WHEN ABS(v1) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v2) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v3) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v4) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v5) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v6) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v7) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v8) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v9) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v10) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v11) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v12) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v13) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v14) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v15) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v16) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v17) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v18) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v19) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v20) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v21) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v22) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v23) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v24) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v25) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v26) > 3 THEN 1 ELSE 0 END +
        CASE WHEN ABS(v27) > 3 THEN 1 ELSE 0 END + CASE WHEN ABS(v28) > 3 THEN 1 ELSE 0 END
    ) AS pca_extreme_count,
    v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13, v14,
    v15, v16, v17, v18, v19, v20, v21, v22, v23, v24, v25, v26, v27, v28
FROM stg_transactions
WHERE is_exact_duplicate = FALSE;

-- Before & After Cleaning Reconciliation
SELECT
    'Raw (Sebelum Cleaning)' AS stage,
    COUNT(*) AS total_rows,
    SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END) AS fraud_rows,
    SUM(CASE WHEN is_fraud = 0 THEN 1 ELSE 0 END) AS legit_rows,
    ROUND(100.0 * SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(amount), 2) AS total_amount,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount
FROM stg_transactions
UNION ALL
SELECT
    'Clean (Sesudah Deduplikasi)' AS stage,
    COUNT(*) AS total_rows,
    SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END) AS fraud_rows,
    SUM(CASE WHEN is_fraud = 0 THEN 1 ELSE 0 END) AS legit_rows,
    ROUND(100.0 * SUM(CASE WHEN is_fraud = 1 THEN 1 ELSE 0 END) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(amount), 2) AS total_amount,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount
FROM fact_transactions_clean;

-- Export cleaned & transformed derivatives to dataset/
COPY (
    SELECT
        transaction_id, elapsed_seconds AS "Time",
        v1 AS "V1", v2 AS "V2", v3 AS "V3", v4 AS "V4", v5 AS "V5",
        v6 AS "V6", v7 AS "V7", v8 AS "V8", v9 AS "V9", v10 AS "V10",
        v11 AS "V11", v12 AS "V12", v13 AS "V13", v14 AS "V14", v15 AS "V15",
        v16 AS "V16", v17 AS "V17", v18 AS "V18", v19 AS "V19", v20 AS "V20",
        v21 AS "V21", v22 AS "V22", v23 AS "V23", v24 AS "V24", v25 AS "V25",
        v26 AS "V26", v27 AS "V27", v28 AS "V28",
        amount AS "Amount", is_fraud AS "Class"
    FROM fact_transactions_clean
    ORDER BY transaction_id
) TO 'dataset/creditcard_cleaned.csv' (HEADER, DELIMITER ',');

COPY (
    SELECT
        transaction_id, elapsed_seconds, day_index, hour_elapsed, hour_of_cycle,
        time_block, amount, log_amount, is_zero_amount, amount_tier,
        is_fraud, class_label, pca_l2_norm, pca_extreme_count
    FROM fact_transactions_clean
    ORDER BY transaction_id
) TO 'dataset/creditcard_transformed_features.csv' (HEADER, DELIMITER ',');
