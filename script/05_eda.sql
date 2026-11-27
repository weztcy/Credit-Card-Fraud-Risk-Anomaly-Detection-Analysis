-- ============================================================================
-- 05_eda.sql
-- Stage 6: Exploratory Data Analysis (EDA) on fact_transactions_clean
-- ============================================================================

-- 1. Univariate Class Distribution (Cleaned vs Deduplicated)
SELECT
    class_label,
    COUNT(*) AS tx_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 4) AS tx_share_pct,
    ROUND(SUM(amount), 2) AS total_amount,
    ROUND(100.0 * SUM(amount) / SUM(SUM(amount)) OVER (), 4) AS amount_share_pct,
    ROUND(AVG(amount), 2) AS avg_amount,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY amount), 2) AS median_amount,
    ROUND(AVG(pca_l2_norm), 3) AS avg_pca_norm,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY pca_l2_norm), 3) AS median_pca_norm,
    ROUND(AVG(pca_extreme_count), 3) AS avg_extreme_pca_dims
FROM fact_transactions_clean
GROUP BY class_label, is_fraud
ORDER BY is_fraud;

-- 2. Day 1 vs Day 2 Comparison (each 24-hour block of the 48-hour window)
SELECT
    day_index,
    COUNT(*) AS tx_count,
    SUM(is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(amount), 2) AS total_amount,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount
FROM fact_transactions_clean
GROUP BY day_index
ORDER BY day_index;

-- 3. Time Block Exploration
SELECT
    time_block,
    COUNT(*) AS tx_count,
    SUM(is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount,
    ROUND(AVG(amount), 2) AS avg_amount
FROM fact_transactions_clean
GROUP BY time_block
ORDER BY MIN(hour_of_cycle);

-- 4. Amount Tier Exploration
SELECT
    amount_tier,
    COUNT(*) AS tx_count,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    SUM(is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(is_fraud) / SUM(SUM(is_fraud)) OVER (), 2) AS fraud_count_share_pct,
    ROUND(100.0 * SUM(is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount,
    ROUND(100.0 * SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END) /
          SUM(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END)) OVER (), 2) AS fraud_amt_share_pct
FROM fact_transactions_clean
GROUP BY amount_tier
ORDER BY MIN(amount);

-- 5. Zero-Amount & Micro-Amount (<= 1.00) Anomaly Check
SELECT
    CASE
        WHEN amount = 0 THEN '0.00 (Zero Amount)'
        WHEN amount > 0 AND amount <= 1.0 THEN '0.01 - 1.00 (Micro-Test)'
        WHEN amount > 1.0 AND amount <= 10.0 THEN '1.01 - 10.00'
        WHEN amount > 10.0 AND amount <= 100.0 THEN '10.01 - 100.00'
        WHEN amount > 100.0 AND amount <= 500.0 THEN '100.01 - 500.00'
        ELSE '> 500.00'
    END AS micro_bucket,
    COUNT(*) AS tx_count,
    SUM(is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2) AS fraud_amount
FROM fact_transactions_clean
GROUP BY micro_bucket
ORDER BY MIN(amount);

-- 6. PCA Extreme Dimension Count Distribution
SELECT
    CASE
        WHEN pca_extreme_count = 0 THEN '0 dimensi ekstrem'
        WHEN pca_extreme_count BETWEEN 1 AND 2 THEN '1-2 dimensi ekstrem'
        WHEN pca_extreme_count BETWEEN 3 AND 5 THEN '3-5 dimensi ekstrem'
        WHEN pca_extreme_count BETWEEN 6 AND 10 THEN '6-10 dimensi ekstrem'
        ELSE '> 10 dimensi ekstrem'
    END AS extreme_bucket,
    COUNT(*) AS tx_count,
    SUM(is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(is_fraud) / COUNT(*), 4) AS fraud_rate_pct
FROM fact_transactions_clean
GROUP BY extreme_bucket
ORDER BY MIN(pca_extreme_count);
