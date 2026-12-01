# Credit Card Fraud Risk & Anomaly Detection Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-SQL-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-DuckDB-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-Analytical_SQL_%7C_Views-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Next.js_%7C_Tailwind_CSS-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Interactive_SQL_Web_App-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_DuckDB-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

Credit Card Fraud Risk & Anomaly Detection Analysis is an end-to-end SQL analytics project that audits, cleans, models, and visualizes transaction-level payment risk across 284,807 raw and 283,726 deduplicated credit card records spanning a 48-hour observation window. Executed locally on DuckDB using PostgreSQL-compatible analytical SQL scripts and analytical views, the project quantifies multivariate PCA anomaly distance (`pca_l2_norm`), temporal risk concentration, dual-regime monetary exposure, and deterministic 4-tier triage rules, culminating in an interactive dark-mode executive web dashboard and a 15-slide presentation deck.

## Business Understanding

Credit card payment ecosystems operate under extreme class imbalance, where fraudulent transactions account for only `0.1667%` of clean transaction volume (`473` out of `283,726` unique records) yet represent `58,591.39` in direct financial exposure (`0.2334%` of total transaction value). Uniform manual inspection overwhelms fraud operations with investigator alert fatigue, while naive amount thresholds miss high-frequency micro-value card-testing attacks.

- **Problem Statement:** How to isolate temporal risk windows, monetary exposure regimes, and multivariate PCA anomaly signals via transparent SQL rules that capture the maximum share of fraud cases and financial losses while keeping alert volume below `5%` of total traffic.
- **Objective 1 — Incident Reconciliation:** Measure exact baseline fraud incidence and monetary exposure before and after removing identical 31-column duplicate records.
- **Objective 2 — Temporal Concentration:** Identify recurring high-risk hours across the 48-hour observation period (`hour_elapsed` 0–47) and relative 24-hour cycle (`hour_of_cycle` 0–23).
- **Objective 3 — Monetary Segmentation:** Contrast fraud case frequency against monetary loss concentration across transaction amount tiers, including zero-amount and micro-value (`<= 1.00`) transactions.
- **Objective 4 — Statistical Separation:** Rank all 28 anonymized PCA components (`V1`–`V28`) and the composite Euclidean anomaly score (`pca_l2_norm`) using Pearson correlation, Cohen's *d*, and Welch *t*-statistics.
- **Objective 5 — Operational Triage:** Evaluate a 4-tier SQL rule framework (`Tier 1: Kritis` through `Tier 4: Rendah`) on recall, precision, alert share, and captured fraud exposure.

## Dataset & Data Sources

The primary dataset (`dataset/creditcard.csv`) is a single flat table of labeled credit card transactions recorded over `172,792` elapsed seconds (`~48 hours`), featuring `28` anonymized PCA numerical components (`V1`–`V28`), relative `Time`, transaction `Amount`, and verified binary `Class` (`0` = Legitimate, `1` = Fraud). Derived clean and feature-engineered outputs are stored in DuckDB (`dataset/creditcard_fraud.duckdb`) and exported as reproducible CSV deliverables.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---|---|---|
| `dataset/creditcard.csv` | Raw Credit Card Transaction Log | 48-hour relative window (`0`–`172,792` sec; Analysis Year: `2026`) | 284,807 | 31 | CSV |
| `dataset/creditcard_cleaned.csv` | Deduplicated Analytical Output (`fact_transactions_clean`) | 48-hour relative window (`0`–`172,792` sec) | 283,726 | 32 | CSV |
| `dataset/creditcard_transformed_features.csv` | SQL Feature-Engineered Matrix | 48-hour relative window (`0`–`172,792` sec) | 283,726 | 14 | CSV |
| `dataset/creditcard_fraud.duckdb` | Local Analytical Database (`raw`, `stg`, `fact`, `vw_*`) | 48-hour relative window (`0`–`172,792` sec) | 283,726 (clean fact) | 42 (fact table) | DuckDB |

*(Note: Raw CSV files exceeding GitHub's 100 MB threshold and local `.duckdb` binaries are excluded from version control via `.gitignore` and regenerated directly via the SQL pipeline.)*

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Query & Analytics Language | Analytical SQL | Schema design, deduplication, feature engineering, statistical tests, and triage views |
| Analytical Database Engine | DuckDB | Local high-speed columnar execution of SQL scripts and read-only server queries |
| Web Dashboard Framework | Next.js & React | Interactive single-page dark-mode analytics dashboard and API route handler |
| Application Language & Styling | TypeScript & Tailwind CSS | Type-safe DuckDB payload querying, responsive grid layout, and custom SVG visualizations |
| UI Iconography | Lucide React | Semantic KPI indicators, filter controls, and risk status icons |
| Visual Export & Presentation | Playwright & Canva | High-resolution full-page dashboard PNG export and 15-slide executive deck authoring |

## Analytical Workflow

The project follows the standardized 10-stage Data Analytics lifecycle, with every stage documented in `reports/` and backed by reproducible SQL artifacts in `scripts/`.

| No. | Workflow | Status | Documentation |
|---:|---|---|---|
| 1 | Business Understanding | Mandatory (Completed) | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory (Completed) | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory (Completed) | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20%26%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional (Performed) | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional (Performed) | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory (Completed) | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) |
| 7 | Statistical Analysis | Conditional (Performed) | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory (Completed) | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory (Completed) | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20%26%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory (Completed) | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Data profiling in [03_data_quality.sql](scripts/03_data_quality.sql) confirmed `100%` structural completeness (`0` NULL, NaN, or Infinity values across all 31 columns) and `100%` domain validity (`0` negative `Time`, negative `Amount`, or invalid `Class` labels, and `0` conflicting class labels across identical feature vectors). The sole data hygiene issue requiring intervention was `1,081` exact 31-column duplicate excess rows (`0.3796%` of raw rows across `773` duplicate groups), which were isolated in `stg_transactions` and removed from `fact_transactions_clean` via [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) while preserving all statistical amount outliers and valid zero-amount authorization checks.

| Dataset Stage | Total Rows | Fraud Rows | Legitimate Rows | Fraud Rate (%) | Total Amount | Fraud Amount |
|---|---:|---:|---:|---:|---:|---:|
| Raw (`raw_transactions`) | 284,807 | 492 | 284,315 | 0.1727% | 25,162,590.01 | 60,127.97 |
| Clean (`fact_transactions_clean`) | 283,726 | 473 | 283,253 | 0.1667% | 25,102,001.68 | 58,591.39 |
| Difference Removed (`CLN-01`) | -1,081 | -19 | -1,062 | -0.0060 pp | -60,588.33 | -1,536.58 |

1. Assign deterministic surrogate keys (`transaction_id`, `raw_row_number`) using `ROW_NUMBER() OVER ()` in `stg_transactions`.
2. Partition across all 31 raw columns (`Time`, `V1`–`V28`, `Amount`, `Class`) to compute `duplicate_group_size` and `duplicate_seq`.
3. Flag rows with `duplicate_seq > 1` as `is_exact_duplicate = TRUE` in staging (`1,081` rows) and filter `is_exact_duplicate = FALSE` into `fact_transactions_clean`.
4. Retain all `1,808` clean zero-amount records (`25` fraud) and high-value statistical outliers (`Amount > 184.51` Tukey IQR fence) because extreme values carry critical financial risk signals.

## Data Transformation & Preparation

In [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) and [07_views.sql](scripts/07_views.sql), the deduplicated transaction table was enriched with temporal cycle decompositions, monetary risk tiers, and unsupervised multivariate PCA anomaly scores without modifying the source dataset.

| Derived Variable | SQL Logic | Data Type | Analytical Purpose |
|---|---|---|---|
| `day_index` | `CASE WHEN elapsed_seconds < 86400 THEN 1 ELSE 2 END` | `INTEGER` | Compare Day 1 vs. Day 2 pattern consistency |
| `hour_elapsed` & `hour_of_cycle` | `FLOOR(elapsed_seconds / 3600.0)` and modulo `86400` | `INTEGER` | Map 48-hour timeline and recurring 24-hour cycle |
| `time_block` | 6-hour buckets (`00-05`, `06-11`, `12-17`, `18-23`) | `VARCHAR` | Group low-traffic vs. peak-traffic risk windows |
| `log_amount` & `is_zero_amount` | `LN(amount + 1.0)` and `(amount = 0.0)` | `DOUBLE` / `BOOLEAN` | Stabilize skew and isolate zero-value authorizations |
| `amount_tier` | 6 buckets (`0 (Nol)`, `0.01 - 10`, ..., `> 1,000`) | `VARCHAR` | Separate micro-frequency fraud from macro-loss exposure |
| `pca_l2_norm` | `SQRT(v1^2 + v2^2 + ... + v28^2)` | `DOUBLE` | Quantify 28D Euclidean distance from normal transaction center |
| `pca_extreme_count` | Count of `V1`–`V28` dimensions with `ABS(vi) > 3` | `INTEGER` | Measure simultaneous multi-axis anomaly concentration |
| `risk_tier` | 4-tier SQL rule cascade (`Tier 1: Kritis` to `Tier 4: Rendah`) | `VARCHAR` | Prioritize investigation queues by precision and recall |

1. Standardize raw column names to snake_case (`elapsed_seconds`, `amount`, `is_fraud`, `v1`–`v28`) and add readable `class_label` (`Legitimate` / `Fraud`).
2. Compute temporal attributes (`day_index`, `hour_elapsed`, `hour_of_cycle`, `time_block`) from `elapsed_seconds`.
3. Derive monetary indicators (`log_amount`, `is_zero_amount`, `amount_tier`) and multivariate PCA anomaly metrics (`pca_l2_norm`, `pca_extreme_count`).
4. Materialize seven analytical views (`vw_kpi_summary`, `vw_hourly_timeline`, `vw_cycle_hour_risk`, `vw_amount_tier_risk`, `vw_pca_feature_separation`, `vw_risk_triage_summary`, `vw_scored_transactions`) and export `dataset/creditcard_transformed_features.csv`.

## Statistical Analysis

Two-class statistical separation across all `283,726` unique transactions (`283,253` Legitimate vs. `473` Fraud) was evaluated in [06_analysis.sql](scripts/06_analysis.sql) using Pearson correlation (`r`), pooled effect size (Cohen's *d*), and Welch's unequal-variance *t*-statistic, supplemented by `NTILE(10)` decile lift analysis on `pca_l2_norm`.

| Rank | Feature | Pearson `r` | Legit Mean | Fraud Mean | Cohen's `d` | Welch `t` | Signal Direction |
|---:|---|---:|---:|---:|---:|---:|---|
| 1 | `V17` | -0.3135 | 0.0110 | -6.4633 | -8.0924 | -20.21 | Strong negative shift |
| 2 | `V14` | -0.2934 | 0.0117 | -6.8359 | -7.5222 | -35.01 | Strong negative shift |
| 3 | `PCA_L2_Norm` | +0.2521 | 4.7435 | 21.8932 | +6.3870 | +23.82 | Strong positive shift |
| 4 | `V12` | -0.2507 | 0.0095 | -6.1033 | -6.3482 | -29.01 | Strong negative shift |
| 5 | `V10` | -0.2070 | 0.0077 | -5.4533 | -5.1856 | -25.23 | Strong negative shift |
| 6 | `V16` | -0.1872 | 0.0078 | -4.0010 | -4.6709 | -22.75 | Strong negative shift |
| 7 | `V3` | -0.1823 | 0.0129 | -6.7296 | -4.5453 | -21.22 | Strong negative shift |
| 8 | `V7` | -0.1723 | 0.0104 | -5.1759 | -4.2887 | -16.45 | Strong negative shift |
| 9 | `V11` | +0.1491 | -0.0060 | +3.7163 | +3.6952 | +30.28 | Strong positive shift |
| 10 | `V4` | +0.1293 | -0.0104 | +4.4726 | +3.1969 | +33.95 | Strong positive shift |
| — | `Amount` | +0.0058 | 88.4136 | 123.8719 | +0.1416 | +2.96 | Weak linear correlation (bimodal) |

```sql
-- Compute Welch t-statistic & Cohen's d across unpivoted PCA features and PCA_L2_Norm
SELECT
    feature,
    ROUND(pearson_r, 4) AS pearson_r,
    ROUND(mean0, 4) AS legit_mean,
    ROUND(mean1, 4) AS fraud_mean,
    ROUND((mean1 - mean0) / SQRT(((n1 - 1)*sd1*sd1 + (n0 - 1)*sd0*sd0) / (n1 + n0 - 2)), 4) AS cohens_d,
    ROUND((mean1 - mean0) / SQRT((sd1*sd1 / n1) + (sd0*sd0 / n0)), 2) AS welch_t
FROM stats
ORDER BY ABS(pearson_r) DESC;
```

## Data Dictionary

Key fields across the raw source log (`raw_transactions`) and the analytical fact table (`fact_transactions_clean`) are summarized below.

| Field | Data Type | Description |
|---|---|---|
| `transaction_id` | `BIGINT` | Deterministic surrogate primary key assigned sequentially during staging |
| `elapsed_seconds` (`Time`) | `DOUBLE PRECISION` | Seconds elapsed since the first recorded transaction (`0.0` to `172,792.0`) |
| `day_index` | `INTEGER` | Relative 24-hour observation block (`1` = 0–24h, `2` = 24–48h) |
| `hour_elapsed` | `INTEGER` | Continuous elapsed hour across the 48-hour window (`0`–`47`) |
| `hour_of_cycle` | `INTEGER` | Modulo-24 hour within each daily cycle (`0`–`23`) |
| `time_block` | `VARCHAR(32)` | Six-hour cycle partition (`00-05`, `06-11`, `12-17`, `18-23`) |
| `v1` – `v28` | `DOUBLE PRECISION` | 28 anonymized numerical components derived via PCA |
| `amount` (`Amount`) | `DOUBLE PRECISION` | Transaction monetary value (`0.00` to `25,691.16`; currency unspecified in CSV) |
| `amount_tier` | `VARCHAR(32)` | Six-tier monetary segment from `0 (Nol)` to `> 1,000` |
| `pca_l2_norm` | `DOUBLE PRECISION` | Euclidean L2 norm across `V1`–`V28` measuring multivariate deviation |
| `pca_extreme_count` | `INTEGER` | Count of PCA components per transaction where `ABS(vi) > 3` (`0`–`28`) |
| `is_fraud` (`Class`) | `INTEGER` | Verified target label (`0` = Legitimate, `1` = Fraud) |

## SQL Queries

The analytical pipeline relies on modular, PostgreSQL-compatible SQL scripts in `scripts/`. Below is the 4-tier operational triage classification logic from [07_views.sql](scripts/07_views.sql) that powers both `vw_risk_triage_summary` and the interactive drill-down dashboard:

```sql
-- 4-Tier Rule-Based Anomaly Triage (vw_risk_triage_summary in scripts/07_views.sql)
SELECT
    s.risk_tier,
    COUNT(*) AS tx_count,
    ROUND(100.0 * COUNT(*) / b.total_tx, 2) AS alert_volume_pct,
    SUM(s.is_fraud) AS fraud_caught,
    ROUND(100.0 * SUM(s.is_fraud) / b.total_fraud, 2) AS fraud_recall_pct,
    ROUND(100.0 * SUM(s.is_fraud) / COUNT(*), 2) AS precision_pct,
    ROUND(SUM(CASE WHEN s.is_fraud = 1 THEN s.amount ELSE 0 END), 2) AS fraud_amount_caught,
    ROUND(100.0 * SUM(CASE WHEN s.is_fraud = 1 THEN s.amount ELSE 0 END) / b.total_fraud_amt, 2) AS fraud_amount_share_pct
FROM (
    SELECT
        transaction_id, amount, is_fraud,
        CASE
            WHEN pca_l2_norm >= 12.0 AND (v14 <= -3.0 OR v17 <= -3.0) THEN 'Tier 1: Kritis'
            WHEN pca_l2_norm >= 8.0  OR v14 <= -3.0 OR v17 <= -3.0    THEN 'Tier 2: Tinggi'
            WHEN pca_l2_norm >= 5.5  OR v12 <= -2.5 OR v10 <= -2.5    THEN 'Tier 3: Sedang'
            ELSE 'Tier 4: Rendah'
        END AS risk_tier
    FROM fact_transactions_clean
) s
CROSS JOIN (
    SELECT COUNT(*) AS total_tx, SUM(is_fraud) AS total_fraud,
           SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END) AS total_fraud_amt
    FROM fact_transactions_clean
) b
GROUP BY s.risk_tier, b.total_tx, b.total_fraud, b.total_fraud_amt
ORDER BY MIN(s.risk_tier);
```

Full SQL source scripts: [01_schema.sql](scripts/01_schema.sql) | [02_load_data.sql](scripts/02_load_data.sql) | [03_data_quality.sql](scripts/03_data_quality.sql) | [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) | [05_eda.sql](scripts/05_eda.sql) | [06_analysis.sql](scripts/06_analysis.sql) | [07_views.sql](scripts/07_views.sql).

## Data Pipeline & ETL

Raw transaction logs flow through a deterministic SQL ELT pipeline in DuckDB that preserves source immutability, flags exact duplicates in staging, materializes engineered features in `fact_transactions_clean`, and exposes seven read-only analytical views consumed dynamically by the dashboard API.

```mermaid
flowchart LR
    A["dataset/creditcard.csv<br/>(284,807 raw rows)"] --> B["01_schema.sql & 02_load_data.sql<br/>raw_transactions"]
    B --> C["03_data_quality.sql<br/>Completeness & Duplicate Audit"]
    C --> D["04_cleaning_transformation.sql<br/>stg_transactions (1,081 dupes flagged)"]
    D --> E["fact_transactions_clean<br/>(283,726 clean rows + PCA L2 Norm)"]
    E --> F["05_eda.sql & 06_analysis.sql<br/>Welch t, Cohen's d, Deciles"]
    E --> G["07_views.sql<br/>7 Analytical Views (vw_*)"]
    G --> H["dashboard/sql/<br/>Next.js API & Executive UI"]
```

1. **Schema & Ingestion:** Define landing, staging, and fact tables via `01_schema.sql` and load `dataset/creditcard.csv` into `raw_transactions` via `02_load_data.sql`.
2. **Quality Profiling:** Execute `03_data_quality.sql` to verify zero missing/invalid values and count exact 31-column duplicate groups.
3. **Deduplication & Feature Engineering:** Populate `stg_transactions` and `fact_transactions_clean` via `04_cleaning_transformation.sql`, exporting `creditcard_cleaned.csv` and `creditcard_transformed_features.csv`.
4. **Statistical Modeling & Analytical Views:** Run `05_eda.sql`, `06_analysis.sql`, and `07_views.sql` to compute statistical separation, decile lift, and 4-tier triage views queried live by `dashboard/sql/src/lib/db.ts`.

## Dashboard

The interactive dark-mode analytics dashboard provides fraud operations teams, risk managers, and executive stakeholders with live visibility into transaction volume, anomaly separation, temporal spikes, and tiered alert efficiency. Built with Next.js, TypeScript, and Tailwind CSS querying DuckDB views server-side via `/api/dashboard`, the application connects SQL risk modeling directly to operational decision-making.

![Credit Card Fraud Risk Interactive Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page dashboard layout opens with a global filter toolbar and five executive KPI cards across the top, followed by three analytical charts covering 24-hour cycle risk, nominal dual-regime shares, and top PCA feature separation, and concludes with PCA L2 norm decile capture, the 4-tier triage summary matrix, a top-anomaly transaction drill-down table, and synthesized action cards.

**Key Performance Indicators (KPIs):**
- **Clean Transactions (`283,726`):** Unique deduplicated transaction count reconciled against `284,807` raw records (`-1,081` exact duplicates removed).
- **Fraud Volume & Baseline Rate (`473` / `0.1667%`):** Verified fraud count and baseline population incidence rate across the 48-hour window.
- **Total Fraud Exposure (`58,591.39`):** Aggregate monetary value of fraudulent transactions, representing `0.2334%` of total clean volume (`25,102,001.68`).
- **PCA L2 Norm Anomaly Ratio (`4.62x`):** Mean multivariate Euclidean distance of fraud (`21.89`) relative to legitimate transactions (`4.74`), with Cohen's *d* = `6.39`.
- **Tier 1 Critical Triage Efficiency (`67.65%` Recall / `41.29%` Precision):** Fraud capture rate and alert precision achieved while flagging only `0.27%` (`775` alerts) of total traffic and capturing `64.19%` of total fraud exposure.

**Interactive Features & Slicers:**
- **Observation Window Selector (`day`):** Toggle dynamically between the full `48 Hours`, `Day 1 (0–24h)`, and `Day 2 (24–48h)` to verify temporal pattern stability.
- **Amount Tier Filter (`amountTier`):** Isolate any of the six monetary brackets (`0 (Nol)`, `0.01 - 10`, `10.01 - 50`, `50.01 - 200`, `200.01 - 1,000`, `> 1,000`).
- **Risk Tier Filter (`riskTier`):** Drill down into `Tier 1: Kritis`, `Tier 2: Tinggi`, `Tier 3: Sedang`, or `Tier 4: Rendah` across KPI cards, hourly charts, and the anomaly table.
- **Transaction Class Filter (`classFilter`):** Switch between `All`, `Fraud`, and `Legitimate` transactions, paired with a one-click `Reset` control, section anchor navigation, and interactive chart tooltips.

**Deliverable & Access Links:**
- **Dashboard Source Application:** [dashboard/sql/](dashboard/sql/)
- **DuckDB Query Layer:** [dashboard/sql/src/lib/db.ts](dashboard/sql/src/lib/db.ts)
- **Full-Page Dashboard Export:** [dashboard/exports/dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)
- **Backing SQL Views:** [scripts/07_views.sql](scripts/07_views.sql)

## Data Visualizations

The complete investigative narrative is presented across 15 sequential analytical slides (`Slide 01` through `Slide 15` in `screenshots/`), translating raw SQL metrics, statistical separation tests, and risk-tier simulations into clear executive visuals:

### Slide 01 — Executive Summary & Baseline Fraud Exposure

![Slide 01 — Executive Summary & Baseline Fraud Exposure](screenshots/Slide%2001.webp)

This summary visual anchors the core scale of the investigation: `283,726` deduplicated transactions, `473` confirmed fraud cases (`0.1667%` baseline rate), and `58,591.39` in total fraud exposure. Highlighting how a tiny fraction of events drives concentrated financial loss establishes why precision triage is essential to avoid overwhelming fraud analysts.

### Slide 02 — Class Imbalance & Operational Alert Fatigue

![Slide 02 — Class Imbalance & Operational Alert Fatigue](screenshots/Slide%2002.webp)

Comparing `99.8333%` legitimate transactions against `0.1667%` fraudulent events illustrates the operational tension between investigator alert fatigue and unmitigated financial loss. Uniform transaction screening wastes review capacity on benign activity, motivating risk-weighted SQL filtering rules.

### Slide 03 — Five Core Analytical Questions

![Slide 03 — Five Core Analytical Questions](screenshots/Slide%2003.webp)

This framework slide structures the investigation around five measurable SQL questions: peak temporal risk windows, dominant monetary loss segments, strongest PCA separating axes, priority queue density, and long-term threshold drift control. Each analytical branch maps directly to reproducible queries in `scripts/05_eda.sql` and `scripts/06_analysis.sql`.

### Slide 04 — Dataset Architecture & 48-Hour Scope

![Slide 04 — Dataset Architecture & 48-Hour Scope](screenshots/Slide%2004.webp)

The dataset overview maps the single flat input table of `284,807` raw rows and `31` columns spanning `48` relative hours (`0`–`172,792` seconds), grouped into `Time`, anonymized PCA features `V1`–`V28`, `Amount`, and binary `Class`. Documenting the absence of explicit merchant IDs or calendar timestamps clarifies why behavioral anomaly detection centers on PCA geometry and relative cycles.

### Slide 05 — Data Quality Audit & Exact Deduplication

![Slide 05 — Data Quality Audit & Exact Deduplication](screenshots/Slide%2005.webp)

Quality reconciliation confirms `100%` column completeness (`0` nulls or domain violations) while isolating `1,081` exact 31-column duplicate rows (`1,062` legitimate and `19` fraud) to yield `283,726` unique analytical records. Retaining all extreme monetary outliers preserves authentic loss tails without distorting correlation or precision estimates.

### Slide 06 — Five-Stage Analytical SQL Methodology

![Slide 06 — Five-Stage Analytical SQL Methodology](screenshots/Slide%2006.webp)

This pipeline diagram traces the analytical progression from raw-to-clean reconciliation and SQL feature engineering through Welch's unequal-variance *t*-test, Cohen's *d* effect sizing, and 4-tier risk triage evaluation. Pairing significance tests with effect size and decile capture ensures both statistical rigor and operational practicality.

### Slide 07 — Asymmetric Fraud Amount Distribution

![Slide 07 — Asymmetric Fraud Amount Distribution](screenshots/Slide%2007.webp)

Contrasting the `473` fraud events reveals an extreme right-skewed distribution where the mean fraud amount (`123.87`) is more than `12x` higher than the median (`9.82`). While legitimate transactions have a higher median (`22.00`), fraudulent activity splits sharply between frequent micro-tests and occasional high-value withdrawals.

### Slide 08 — Relative 24-Hour Cycle Risk Concentration (Hours 00–05)

![Slide 08 — Relative 24-Hour Cycle Risk Concentration (Hours 00–05)](screenshots/Slide%2008.webp)

Plotting transaction volume against normalized fraud risk across the 24-hour relative cycle exposes an inverse relationship during early cycle hours `00`–`05`, where fraud risk reaches `2.89x` baseline (`0.4823%`) despite low overall traffic. Hour `02` (`1.4510%`, `8.70x` lift) and Hour `04` (`1.0436%`, `6.26x` lift) repeat across both Day 1 and Day 2.

### Slide 09 — Dual Monetary Regimes: Micro-Frequency vs. Macro-Loss

![Slide 09 — Dual Monetary Regimes: Micro-Frequency vs. Macro-Loss](screenshots/Slide%2009.webp)

Side-by-side shares across amount buckets reveal two distinct fraud regimes: transactions `<= 10` drive `50.32%` of all fraud incidents (`238` cases, led by `1.3827%` fraud rate at `Amount = 0.00`), whereas transactions `> 200` generate `78.31%` of total monetary losses (`45,884.66`). Consequently, micro transactions require automated velocity controls while macro anomalies call for low-friction step-up authentication.

### Slide 10 — PCA Anomaly Distance Concentration by Decile

![Slide 10 — PCA Anomaly Distance Concentration by Decile](screenshots/Slide%2010.webp)

Ranking all `283,726` transactions into deciles of `pca_l2_norm` demonstrates that the top decile (`D10`, scores `6.50`–`209.91`) captures `89.85%` of all fraud cases (`425` of `473`) and `91.69%` of total fraud exposure (`53,719.60`). Features `V17`, `V14`, `PCA_L2_Norm`, and `V12` exhibit the strongest statistical separation between classes.

### Slide 11 — Risk-Tiered Friction & Response Framework

![Slide 11 — Risk-Tiered Friction & Response Framework](screenshots/Slide%2011.webp)

Operational controls are mapped into three progressive response bands—passive monitoring for low-risk traffic (`Tier 4`), lightweight OTP/3DS step-up verification for moderate-to-high anomalies (`Tier 2`–`3`), and priority hold/review for critical multi-axis alerts (`Tier 1`). Differentiating friction by risk tier prevents unnecessary declines on high-value legitimate cardholders.

### Slide 12 — Four-Step Operational Action Plan

![Slide 12 — Four-Step Operational Action Plan](screenshots/Slide%2012.webp)

The implementation roadmap translates analytical findings into four concrete priorities: deploying a `Tier 1` critical review queue from `pca_l2_norm` and `V14`/`V17`, separating micro card-testing velocity rules from macro step-up policies, establishing investigator SLA feedback loops, and instituting quarterly threshold drift calibration.

### Slide 13 — Alert Volume Compression & Fraud Capture Impact

![Slide 13 — Alert Volume Compression & Fraud Capture Impact](screenshots/Slide%2013.webp)

Synthesizing `Tier 1` and `Tier 2` coverage shows that `86.89%` of all fraud incidents (`411` cases) and `83.99%` of total financial exposure (`49,212.80`) are concentrated within just `5.03%` of total transaction traffic (`14,276` alerts). This represents a `17.3x` selection efficiency gain over unprioritized screening, establishing a clear path from shadow-mode piloting to scale-up.

### Slide 14 — Mathematical Definitions & Row Reconciliation Appendix

![Slide 14 — Mathematical Definitions & Row Reconciliation Appendix](screenshots/Slide%2014.webp)

The technical appendix formalizes the core SQL formulas—`PCA L2 Norm = SQRT(SUM(Vi^2))`, `Fraud Rate = Fraud / Clean Transactions`, and `Risk Lift = Segment Rate / Baseline Rate`—alongside the visual reconciliation bar confirming exact alignment between `284,807` raw rows and `283,726` deduplicated analysis records.

### Slide 15 — Technical Reference & Methodology Summary

![Slide 15 — Technical Reference & Methodology Summary](screenshots/Slide%2015.webp)

The closing appendix card consolidates the scope boundaries and analytical caveats documented across the pipeline, reinforcing that all findings reflect associative patterns within an anonymized 48-hour log and require out-of-time validation before production enforcement.

## Key Findings & Insights

- **Extreme Multivariate Concentration:** Fraudulent transactions average a `pca_l2_norm` of `21.893` (`4.62x` higher than legitimate transactions at `4.744`) and trigger `8.518` extreme PCA dimensions (`|Vi| > 3`) compared to `0.374` for legitimate activity (`22.8x` ratio).
- **High-Precision Tier 1 Triage:** Isolating `Tier 1: Kritis` (`pca_l2_norm >= 12.0` and `V14 <= -3.0 OR V17 <= -3.0`) flags only `0.27%` of transactions (`775` alerts) while capturing `67.65%` of all fraud cases (`320`) and `64.19%` of fraud losses (`37,612.13`) at `41.29%` precision.
- **Dual-Regime Monetary Split:** Micro transactions `<= 10` drive `50.32%` of fraud volume (with `Amount = 0.00` reaching `1.3827%` fraud rate, `8.29x` baseline, and `0.01–1.00` reaching `0.5119%`), while macro transactions `> 200` drive `78.31%` of financial losses (`45,884.66`).
- **Recurring Early-Cycle Vulnerability:** Relative hours `00`–`05` carry a `0.4823%` fraud rate (`2.89x` baseline), peaking at `hour_of_cycle = 02` (`1.4510%`, `8.70x` lift) and `hour_of_cycle = 04` (`1.0436%`, `6.26x` lift) consistently across both Day 1 and Day 2.

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Top PCA Feature Separation | `V17` (`r = -0.3135`, `d = -8.09`), `V14` (`r = -0.2934`, `d = -7.52`), `PCA_L2_Norm` (`r = +0.2521`, `d = +6.39`) | Strongest statistical discriminators for transparent SQL rule thresholds |
| Top Decile PCA Capture (`D10`) | `89.85%` fraud cases (`425/473`) & `91.69%` exposure (`53,719.60`) in top `10%` (`pca_l2_norm >= 6.50`) | Multivariate Euclidean distance captures nearly 9 in 10 frauds without supervised black-box models |
| Combined Tier 1 + Tier 2 Coverage | `86.89%` recall (`411/473`), `83.99%` loss share (`49,212.80`), `5.03%` alert volume (`14,276` tx) | Achieves `17.3x` inspection efficiency over random review while leaving `77.83%` traffic in low-risk `Tier 4` (`0.0154%` rate) |
| Zero & Micro Card-Testing Signal | `Amount = 0.00`: `1.3827%` rate (`25` frauds); `0.01–1.00`: `0.5119%` rate (`146` frauds) | Elevated incidence on micro amounts aligns with automated stolen-card validity probing |
| High-Value Loss Concentration | `200.01–1,000` (`55.72%` loss) + `> 1,000` (`22.59%` loss) = `78.31%` total fraud exposure | Just `10.14%` of transaction volume accounts for nearly four-fifths of monetary damage |

## Reporting & Business Recommendations

SQL rule-based triage anchored on multivariate PCA anomaly distance (`pca_l2_norm`) and top separating components (`V14`, `V17`, `V12`, `V10`) demonstrates that high fraud coverage does not require unmanageable alert volume, provided interventions differentiate between micro card-testing and high-value legitimate cardholders. Because all metrics are derived from an in-sample 48-hour anonymized log without card IDs or investigation cost tables, operational deployment should proceed via shadow-mode validation.

1. **Deploy Priority `Tier 1: Kritis` Review Queue (High Priority — 0–30 Days):** Route transactions matching `pca_l2_norm >= 12.0` and (`V14 <= -3.0` or `V17 <= -3.0`) to an instant priority hold/review queue, capturing `67.65%` of historical fraud cases and `64.19%` of monetary losses from just `0.27%` of traffic (`41.29%` precision).
2. **Enforce Anti-Card-Testing Controls on Zero & Micro Amounts (High Priority — 30–60 Days):** Apply velocity checks and step-up challenges on `Amount <= 1.00` transactions exhibiting `pca_l2_norm >= 5.5` or occurring during `hour_of_cycle` `00`–`05` (`36.15%` of total fraud cases), while whitelisting verified recurring merchant zero-auth flows.
3. **Protect High-Value Transactions (`> 200`) with Low-Friction Step-Up Auth (Medium Priority — 60–90 Days):** Trigger biometric or push-notification 3DS verification rather than hard declines for `> 200` transactions falling into `Tier 2: Tinggi` (`0.67%` precision), safeguarding `78.31%` of monetary exposure without blocking genuine big-ticket spenders.
4. **Institute Out-of-Time Validation & Concept Drift Monitoring (Strategic — Quarterly):** Backtest SQL thresholds on multi-month production streams and track Population Stability Index (PSI) across `pca_l2_norm`, `V14`, and `V17` to re-calibrate boundaries as fraud tactics evolve.

## Analysis Presentation

An executive 15-slide presentation deck summarizing business context, data quality reconciliation, statistical findings, tiered triage performance, and the 4-step operational action plan is exported in both editable PowerPoint and distribution-ready PDF formats inside `presentation/`:

- **Executive Summary & Problem Context:** Slides 1–4 framing class imbalance (`0.1667%` fraud rate), `58,591.39` exposure, and the five analytical questions.
- **Data Audit & Methodology:** Slides 5–7 documenting `284,807` -> `283,726` deduplication, statistical separation testing, and SQL triage design.
- **Key Findings & Action Plan:** Slides 8–15 detailing `00`–`05` temporal lift (`2.89x`), micro-vs-macro duality, `D10` PCA capture (`89.85%`), tiered response matrix, and P1–P4 roadmap.
- **PowerPoint Deck (`.pptx`):** [Credit Card Fraud Risk & Anomaly Detection Analysis.pptx](presentation/Credit%20Card%20Fraud%20Risk%20%26%20Anomaly%20Detection%20Analysis.pptx)
- **PDF Presentation (`.pdf`):** [Credit Card Fraud Risk & Anomaly Detection Analysis.pdf](presentation/Credit%20Card%20Fraud%20Risk%20%26%20Anomaly%20Detection%20Analysis.pdf)

## Reproducibility & Execution

To reproduce the DuckDB analytical database, CSV exports, and interactive Next.js dashboard locally, ensure DuckDB CLI (`duckdb`), Node.js (`>= 20`), and `dataset/creditcard.csv` are available in the workspace.

1. **Clone the repository and navigate to the project root:**
   ```bash
   git clone https://github.com/weztcy/Credit-Card-Fraud-Risk-Anomaly-Detection-Analysis.git
   cd "Credit Card Fraud Risk & Anomaly Detection Analysis"
   ```
2. **Place the raw dataset (`creditcard.csv`) inside `dataset/` and build the DuckDB analytical database by executing scripts `01` through `07` in sequence:**
   ```bash
   duckdb dataset/creditcard_fraud.duckdb < scripts/01_schema.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/02_load_data.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/03_data_quality.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/04_cleaning_transformation.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/05_eda.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/06_analysis.sql
   duckdb dataset/creditcard_fraud.duckdb < scripts/07_views.sql
   ```
3. **Install dashboard dependencies and launch the interactive Next.js SQL dashboard:**
   ```bash
   cd dashboard/sql
   npm install
   npm run build
   npm run start
   ```
4. **Open the local dashboard in your browser:** Navigate to `http://localhost:3000` (or test the JSON API directly at `/api/dashboard?day=1&riskTier=Tier%201%3A%20Kritis`).

## Contributing

Contributions to extend out-of-time validation queries, additional anomaly scoring metrics, or dashboard visualizations are welcome through the following workflow:

1. Fork the repository.
2. Create a feature branch for your change (`git checkout -b feature/your-feature`).
3. Make your changes to SQL scripts, reports, or dashboard components.
4. Validate SQL execution in DuckDB and verify `npm run build` inside `dashboard/sql/`.
5. Commit and push your branch to your fork.
6. Open a pull request with a clear explanation of the analytical or visual improvements.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
