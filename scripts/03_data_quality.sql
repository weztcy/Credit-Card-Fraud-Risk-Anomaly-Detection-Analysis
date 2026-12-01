-- ============================================================================
-- 03_data_quality.sql
-- Comprehensive Data Profiling & Quality Assessment on raw_transactions
-- ============================================================================

-- 1. Row count & Class balance
SELECT
    COUNT(*) AS total_rows,
    SUM(CASE WHEN "Class" = 0 THEN 1 ELSE 0 END) AS legitimate_count,
    SUM(CASE WHEN "Class" = 1 THEN 1 ELSE 0 END) AS fraud_count,
    ROUND(100.0 * SUM(CASE WHEN "Class" = 1 THEN 1 ELSE 0 END) / COUNT(*), 4) AS fraud_rate_pct
FROM raw_transactions;

-- 2. Completeness check (NULL and NaN/Inf detection across key & PCA fields)
SELECT
    SUM(CASE WHEN "Time"   IS NULL OR isnan("Time")   OR isinf("Time")   THEN 1 ELSE 0 END) AS bad_time,
    SUM(CASE WHEN "Amount" IS NULL OR isnan("Amount") OR isinf("Amount") THEN 1 ELSE 0 END) AS bad_amount,
    SUM(CASE WHEN "Class"  IS NULL THEN 1 ELSE 0 END) AS null_class,
    SUM(CASE WHEN "V1"  IS NULL OR isnan("V1")  THEN 1 ELSE 0 END) AS bad_v1,
    SUM(CASE WHEN "V14" IS NULL OR isnan("V14") THEN 1 ELSE 0 END) AS bad_v14,
    SUM(CASE WHEN "V17" IS NULL OR isnan("V17") THEN 1 ELSE 0 END) AS bad_v17,
    SUM(CASE WHEN "V28" IS NULL OR isnan("V28") THEN 1 ELSE 0 END) AS bad_v28
FROM raw_transactions;

-- 3. Domain validity checks
SELECT
    SUM(CASE WHEN "Time" < 0 THEN 1 ELSE 0 END) AS negative_time_count,
    SUM(CASE WHEN "Amount" < 0 THEN 1 ELSE 0 END) AS negative_amount_count,
    SUM(CASE WHEN "Amount" = 0 THEN 1 ELSE 0 END) AS zero_amount_count,
    SUM(CASE WHEN "Amount" = 0 AND "Class" = 1 THEN 1 ELSE 0 END) AS zero_amount_fraud,
    SUM(CASE WHEN "Amount" = 0 AND "Class" = 0 THEN 1 ELSE 0 END) AS zero_amount_legit,
    SUM(CASE WHEN "Class" NOT IN (0, 1) THEN 1 ELSE 0 END) AS invalid_class_count
FROM raw_transactions;

-- 4. Exact duplicate check across all 31 columns
WITH dup_groups AS (
    SELECT
        "Time", "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
        "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
        "V21","V22","V23","V24","V25","V26","V27","V28","Amount","Class",
        COUNT(*) AS grp_size
    FROM raw_transactions
    GROUP BY ALL
)
SELECT
    COUNT(*) AS unique_signatures,
    SUM(grp_size) AS total_raw_rows,
    SUM(grp_size - 1) AS exact_duplicate_excess_rows,
    SUM(CASE WHEN grp_size > 1 THEN 1 ELSE 0 END) AS duplicate_group_count,
    SUM(CASE WHEN grp_size > 1 THEN grp_size ELSE 0 END) AS rows_in_duplicate_groups,
    SUM(CASE WHEN "Class" = 1 THEN grp_size - 1 ELSE 0 END) AS duplicate_fraud_excess_rows,
    SUM(CASE WHEN "Class" = 0 THEN grp_size - 1 ELSE 0 END) AS duplicate_legit_excess_rows,
    MAX(grp_size) AS max_group_size
FROM dup_groups;

-- 5. Descriptive statistics for Time and Amount by Class
SELECT
    "Class",
    COUNT(*) AS n,
    ROUND(MIN("Amount"), 2) AS min_amt,
    ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY "Amount"), 2) AS q1_amt,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY "Amount"), 2) AS median_amt,
    ROUND(AVG("Amount"), 2) AS mean_amt,
    ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY "Amount"), 2) AS q3_amt,
    ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY "Amount"), 2) AS p95_amt,
    ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY "Amount"), 2) AS p99_amt,
    ROUND(MAX("Amount"), 2) AS max_amt,
    ROUND(STDDEV_SAMP("Amount"), 2) AS sd_amt,
    ROUND(SUM("Amount"), 2) AS total_amt
FROM raw_transactions
GROUP BY "Class"
ORDER BY "Class";

-- 6. IQR Outlier Assessment on Amount (global fences)
WITH iqr_bounds AS (
    SELECT
        PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY "Amount") AS q1,
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY "Amount") AS q3
    FROM raw_transactions
),
fences AS (
    SELECT
        q1, q3, (q3 - q1) AS iqr,
        q3 + 1.5 * (q3 - q1) AS upper_fence_15,
        q3 + 3.0 * (q3 - q1) AS upper_fence_30
    FROM iqr_bounds
)
SELECT
    ROUND(f.q1, 2) AS q1,
    ROUND(f.q3, 2) AS q3,
    ROUND(f.iqr, 2) AS iqr,
    ROUND(f.upper_fence_15, 2) AS upper_fence_15_iqr,
    ROUND(f.upper_fence_30, 2) AS upper_fence_30_iqr,
    SUM(CASE WHEN r."Amount" > f.upper_fence_15 THEN 1 ELSE 0 END) AS outliers_15_iqr,
    ROUND(100.0 * SUM(CASE WHEN r."Amount" > f.upper_fence_15 THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_outliers_15_iqr,
    SUM(CASE WHEN r."Amount" > f.upper_fence_30 THEN 1 ELSE 0 END) AS extreme_outliers_30_iqr,
    SUM(CASE WHEN r."Amount" > f.upper_fence_15 AND r."Class" = 1 THEN 1 ELSE 0 END) AS fraud_above_15_iqr
FROM raw_transactions r
CROSS JOIN fences f
GROUP BY f.q1, f.q3, f.iqr, f.upper_fence_15, f.upper_fence_30;

-- 7. Check whether identical (Time, V1..V28, Amount) ever appear with conflicting Class labels
WITH feature_conflict AS (
    SELECT
        "Time", "V1","V2","V3","V4","V5","V6","V7","V8","V9","V10",
        "V11","V12","V13","V14","V15","V16","V17","V18","V19","V20",
        "V21","V22","V23","V24","V25","V26","V27","V28","Amount",
        COUNT(DISTINCT "Class") AS distinct_classes
    FROM raw_transactions
    GROUP BY ALL
)
SELECT COUNT(*) AS conflicting_label_groups
FROM feature_conflict
WHERE distinct_classes > 1;
