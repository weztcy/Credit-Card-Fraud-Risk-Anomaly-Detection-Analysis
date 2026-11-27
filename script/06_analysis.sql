-- ============================================================================
-- 06_analysis.sql
-- Stage 7: Quantitative Fraud Risk, Statistical Separation & Anomaly Analysis
-- ============================================================================

-- 1. All 28 PCA Components + Amount + Elapsed Seconds:
--    Pearson correlation with is_fraud, Class 0/1 means, SDs, Welch t-stat, Cohen's d
WITH melted AS (
    SELECT is_fraud, 'V1'  AS feature, v1  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V2'  AS feature, v2  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V3'  AS feature, v3  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V4'  AS feature, v4  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V5'  AS feature, v5  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V6'  AS feature, v6  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V7'  AS feature, v7  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V8'  AS feature, v8  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V9'  AS feature, v9  AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V10' AS feature, v10 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V11' AS feature, v11 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V12' AS feature, v12 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V13' AS feature, v13 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V14' AS feature, v14 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V15' AS feature, v15 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V16' AS feature, v16 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V17' AS feature, v17 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V18' AS feature, v18 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V19' AS feature, v19 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V20' AS feature, v20 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V21' AS feature, v21 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V22' AS feature, v22 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V23' AS feature, v23 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V24' AS feature, v24 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V25' AS feature, v25 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V26' AS feature, v26 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V27' AS feature, v27 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'V28' AS feature, v28 AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'Amount' AS feature, amount AS val FROM fact_transactions_clean UNION ALL
    SELECT is_fraud, 'PCA_L2_Norm' AS feature, pca_l2_norm AS val FROM fact_transactions_clean
),
stats AS (
    SELECT
        feature,
        CORR(val, is_fraud) AS pearson_r,
        COUNT(*) FILTER (WHERE is_fraud = 0) AS n0,
        AVG(val) FILTER (WHERE is_fraud = 0) AS mean0,
        STDDEV_SAMP(val) FILTER (WHERE is_fraud = 0) AS sd0,
        COUNT(*) FILTER (WHERE is_fraud = 1) AS n1,
        AVG(val) FILTER (WHERE is_fraud = 1) AS mean1,
        STDDEV_SAMP(val) FILTER (WHERE is_fraud = 1) AS sd1
    FROM melted
    GROUP BY feature
)
SELECT
    feature,
    ROUND(pearson_r, 4) AS pearson_r,
    ROUND(ABS(pearson_r), 4) AS abs_r,
    ROUND(mean0, 4) AS legit_mean,
    ROUND(sd0, 4) AS legit_sd,
    ROUND(mean1, 4) AS fraud_mean,
    ROUND(sd1, 4) AS fraud_sd,
    ROUND((mean1 - mean0) / SQRT(((n1 - 1)*sd1*sd1 + (n0 - 1)*sd0*sd0) / (n1 + n0 - 2)), 4) AS cohens_d,
    ROUND((mean1 - mean0) / SQRT((sd1*sd1 / n1) + (sd0*sd0 / n0)), 2) AS welch_t
FROM stats
ORDER BY ABS(pearson_r) DESC;

-- 2. PCA L2 Norm Decile Risk Lift & Cumulative Fraud Capture
WITH baseline AS (
    SELECT 1.0 * SUM(is_fraud) / COUNT(*) AS base_rate
    FROM fact_transactions_clean
),
deciled AS (
    SELECT
        NTILE(10) OVER (ORDER BY pca_l2_norm ASC) AS norm_decile,
        pca_l2_norm,
        amount,
        is_fraud
    FROM fact_transactions_clean
)
SELECT
    d.norm_decile,
    ROUND(MIN(d.pca_l2_norm), 2) AS min_norm,
    ROUND(MAX(d.pca_l2_norm), 2) AS max_norm,
    COUNT(*) AS tx_count,
    SUM(d.is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(d.is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND((1.0 * SUM(d.is_fraud) / COUNT(*)) / b.base_rate, 2) AS lift_vs_baseline,
    ROUND(100.0 * SUM(d.is_fraud) / SUM(SUM(d.is_fraud)) OVER (), 2) AS fraud_capture_pct,
    ROUND(SUM(CASE WHEN d.is_fraud = 1 THEN d.amount ELSE 0 END), 2) AS fraud_amount
FROM deciled d
CROSS JOIN baseline b
GROUP BY d.norm_decile, b.base_rate
ORDER BY d.norm_decile DESC;

-- 3. Top Risk-Band Triage Evaluation (SQL Rule-Based Anomaly Tiers)
WITH scored AS (
    SELECT
        transaction_id,
        amount,
        is_fraud,
        pca_l2_norm,
        v14, v17, v12, v10,
        CASE
            WHEN pca_l2_norm >= 12.0 AND (v14 <= -3.0 OR v17 <= -3.0) THEN 'Tier 1: Kritis'
            WHEN pca_l2_norm >= 8.0  OR v14 <= -3.0 OR v17 <= -3.0    THEN 'Tier 2: Tinggi'
            WHEN pca_l2_norm >= 5.5  OR v12 <= -2.5 OR v10 <= -2.5    THEN 'Tier 3: Sedang'
            ELSE 'Tier 4: Rendah'
        END AS risk_tier
    FROM fact_transactions_clean
),
baseline AS (
    SELECT
        COUNT(*) AS total_tx,
        SUM(is_fraud) AS total_fraud,
        SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END) AS total_fraud_amt
    FROM fact_transactions_clean
)
SELECT
    s.risk_tier,
    COUNT(*) AS tx_count,
    ROUND(100.0 * COUNT(*) / b.total_tx, 2) AS alert_volume_pct,
    SUM(s.is_fraud) AS fraud_caught,
    ROUND(100.0 * SUM(s.is_fraud) / b.total_fraud, 2) AS fraud_recall_pct,
    ROUND(100.0 * SUM(s.is_fraud) / COUNT(*), 2) AS precision_pct,
    ROUND(SUM(CASE WHEN s.is_fraud = 1 THEN s.amount ELSE 0 END), 2) AS fraud_amount_caught,
    ROUND(100.0 * SUM(CASE WHEN s.is_fraud = 1 THEN s.amount ELSE 0 END) / b.total_fraud_amt, 2) AS fraud_amount_share_pct
FROM scored s
CROSS JOIN baseline b
GROUP BY s.risk_tier, b.total_tx, b.total_fraud, b.total_fraud_amt
ORDER BY MIN(s.risk_tier);

-- 4. Hourly 24h Cycle Fraud Risk & Lift
WITH baseline AS (
    SELECT 1.0 * SUM(is_fraud) / COUNT(*) AS base_rate
    FROM fact_transactions_clean
)
SELECT
    f.hour_of_cycle,
    COUNT(*) AS tx_count,
    SUM(f.is_fraud) AS fraud_count,
    ROUND(100.0 * SUM(f.is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
    ROUND((1.0 * SUM(f.is_fraud) / COUNT(*)) / b.base_rate, 2) AS risk_lift,
    ROUND(SUM(CASE WHEN f.is_fraud = 1 THEN f.amount ELSE 0 END), 2) AS fraud_amount
FROM fact_transactions_clean f
CROSS JOIN baseline b
GROUP BY f.hour_of_cycle, b.base_rate
ORDER BY f.hour_of_cycle;
