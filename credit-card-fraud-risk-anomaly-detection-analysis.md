# Portfolio Project Data — Credit Card Fraud Risk & Anomaly Detection Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/credit_card_fraud_risk/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "credit-card-fraud-risk-anomaly-detection-analysis",
  "code": "PRO-71 // DA-06",
  "title": "Credit Card Fraud Risk & Anomaly Detection Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Credit-Card-Fraud-Risk-Anomaly-Detection-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/credit_card_fraud_risk/banner.webp",
  "summary": "SQL-driven fraud risk analysis on 283,726 transactions using PCA L2 norm anomaly scoring and tiered triage rules capturing 86.89% of fraud.",
  "projectDescription": "End-to-end SQL fraud risk and anomaly detection study across 284,807 raw and 283,726 deduplicated credit card transactions in DuckDB. Combines PCA L2 norm distance scoring, statistical separation tests, temporal cycle profiling, and 4-tier triage rules with a Next.js executive dashboard.",
  "architectureSummary": "Raw CSV Log -> DuckDB SQL Cleaning & PCA Feature Engineering -> 7 Analytical Views -> Next.js Interactive Dashboard",
  "techStack": [
    "SQL",
    "DuckDB",
    "TypeScript",
    "Next.js",
    "React",
    "Tailwind CSS"
  ],
  "telemetryMatrix": {
    "projectType": "SQL Fraud Risk & Anomaly Analytics",
    "targetPlatform": "DuckDB Analytical Engine & Web Dashboard",
    "primaryDomain": "Financial Fraud & Risk Analytics",
    "architecturePipeline": "CSV -> DuckDB SQL Views -> Next.js UI",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "SQL Anomaly Detection & Risk Triage Study",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Credit Card Payments & Fraud Risk",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Payment processors face extreme class imbalance where fraudulent transactions represent just 0.1667% of volume yet drive concentrated monetary losses and severe investigator alert fatigue. Risk teams need interpretable SQL triage rules that isolate high-risk anomalies without disrupting legitimate cardholders.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Baseline Fraud Reconciliation",
      "description": "Quantify exact fraud incidence and monetary exposure across raw records versus deduplicated unique transactions.",
      "targetMetric": "100% Row Reconciliation"
    },
    {
      "title": "Temporal Risk Profiling",
      "description": "Identify recurring high-risk hours across the 48-hour observation window and relative 24-hour transaction cycle.",
      "targetMetric": "Relative Risk Lift"
    },
    {
      "title": "Monetary Regime Segmentation",
      "description": "Contrast transaction frequency against financial loss share across amount tiers from zero-value authorizations to macro withdrawals.",
      "targetMetric": "Fraud Exposure Share"
    },
    {
      "title": "PCA Multivariate Separation",
      "description": "Rank all 28 anonymized PCA components and Euclidean L2 norm distance between legitimate and fraudulent transactions.",
      "targetMetric": "Cohen's d & Welch t"
    },
    {
      "title": "Rule-Based Triage Optimization",
      "description": "Evaluate a 4-tier SQL classification rule targeting maximum fraud recall and loss coverage within a sub-5% alert budget.",
      "targetMetric": "Recall & Precision"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "Credit Card Fraud Transaction Log (creditcard.csv & DuckDB fact table)",
    "dataPeriod": "48-Hour Relative Window (0 to 172,792 seconds; Analysis Year 2026)",
    "recordsCount": "283,726 Clean Records (284,807 Raw)",
    "variablesCount": "31 Raw Columns / 42 Analytical Fact Columns",
    "description": "Transaction-level log containing elapsed seconds, 28 anonymized PCA features (V1-V28), transaction amount, and binary fraud labels (473 clean fraud cases totaling 58,591.39 in exposure)."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Completeness & Domain Integrity Audit",
      "description": "Verified zero NULL, NaN, Infinity, negative time, negative amount, or conflicting class labels across all 284,807 raw rows and 31 columns in DuckDB.",
      "badge": "Quality Audit"
    },
    {
      "step": "02",
      "title": "Exact 31-Column Deduplication",
      "description": "Assigned deterministic surrogate transaction IDs and removed 1,081 exact duplicate rows (1,062 legitimate, 19 fraud) across 773 groups to preserve observation independence.",
      "badge": "Deduplication"
    },
    {
      "step": "03",
      "title": "Outlier & Zero-Amount Retention",
      "description": "Preserved all 1,808 clean zero-amount records (25 fraud) and 31,904 raw Tukey IQR outliers so high-value loss tails and card-testing signals remained intact.",
      "badge": "Outlier Policy"
    },
    {
      "step": "04",
      "title": "Temporal, Monetary & PCA Feature Engineering",
      "description": "Engineered day index, 24-hour cycle hour, 6-hour time blocks, log amount, 6 amount tiers, 28D Euclidean pca_l2_norm, and simultaneous extreme dimension counts (|Vi| > 3).",
      "badge": "Feature Engineering"
    }
  ],
  "analyticalMethodology": {
    "summary": "The analytical workflow combines exact 31-column deduplication in SQL, multivariate Euclidean distance scoring across 28 anonymized PCA components, Welch t-tests and Cohen's d effect sizes, decile risk lift profiling, and deterministic 4-tier rule evaluation validated across DuckDB analytical views.",
    "methods": [
      {
        "name": "Multivariate PCA L2 Norm Scoring",
        "description": "Computed the 28-dimensional Euclidean distance from the zero-centered normal baseline alongside extreme dimension counts (|Vi| > 3) without using target labels.",
        "badge": "Anomaly Scoring"
      },
      {
        "name": "Welch t-Test & Cohen's d Separation",
        "description": "Measured unequal-variance mean separation and standardized effect sizes across all 28 PCA features, Amount, and PCA L2 Norm between legitimate and fraud classes.",
        "badge": "Statistical Testing"
      },
      {
        "name": "NTILE(10) Decile Lift Profiling",
        "description": "Partitioned clean transactions into ten PCA L2 norm deciles to quantify fraud recall, exposure concentration, and relative risk lift at the upper tail.",
        "badge": "Decile Analysis"
      },
      {
        "name": "Deterministic 4-Tier SQL Triage",
        "description": "Evaluated layered threshold rules combining pca_l2_norm with top discriminators (V17, V14, V12, V10) on alert volume, recall, precision, and monetary share.",
        "badge": "Risk Triage"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage SQL analytics lifecycle moving from business framing and DuckDB schema ingestion through statistical validation, Next.js dashboarding, and Canva executive reporting.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Business Framing",
        "title": "Business Understanding & KPI Definition",
        "description": "Defined five testable analytical questions, fraud rate KPIs, exposure share formulas, and anonymization constraints."
      },
      {
        "stepNumber": "02",
        "phase": "Data Ingestion",
        "title": "Schema Setup & Raw CSV Loading",
        "description": "Created landing, staging, and fact tables in DuckDB and ingested all 284,807 raw rows with zero source mutation."
      },
      {
        "stepNumber": "03",
        "phase": "Data Profiling",
        "title": "Quality, Completeness & Duplicate Audit",
        "description": "Confirmed 100% completeness and domain validity while identifying 1,081 exact duplicate rows across 31 columns."
      },
      {
        "stepNumber": "04",
        "phase": "Data Cleaning",
        "title": "Exact Deduplication & Reconciliation",
        "description": "Filtered exact duplicates to produce 283,726 clean transactions while retaining valid zero-amount and high-value outliers."
      },
      {
        "stepNumber": "05",
        "phase": "Data Preparation",
        "title": "SQL Feature Engineering & Analytical Views",
        "description": "Derived temporal cycles, monetary tiers, pca_l2_norm, and seven analytical DuckDB views for reproducible querying."
      },
      {
        "stepNumber": "06",
        "phase": "Exploratory Analysis",
        "title": "Temporal, Monetary & Anomaly Exploration",
        "description": "Uncovered early-cycle risk spikes (hours 00-05) and the bimodal split between micro card-testing and macro losses."
      },
      {
        "stepNumber": "07",
        "phase": "Statistical Analysis",
        "title": "Feature Separation & Triage Evaluation",
        "description": "Ranked V17, V14, PCA L2 Norm, and V12 via Cohen's d and validated Tier 1 and Tier 2 triage recall and precision."
      },
      {
        "stepNumber": "08",
        "phase": "Data Visualization",
        "title": "Interactive SQL Web Dashboard & Exports",
        "description": "Built a dark-mode Next.js dashboard backed by live DuckDB queries and verified high-resolution full-page PNG exports."
      },
      {
        "stepNumber": "09",
        "phase": "Insights & Strategy",
        "title": "Risk-Tiered Recommendations & Action Plan",
        "description": "Translated quantitative evidence into prioritized P1-P4 controls separating micro velocity checks from macro step-up auth."
      },
      {
        "stepNumber": "10",
        "phase": "Executive Reporting",
        "title": "15-Slide Presentation Deck Delivery",
        "description": "Synthesized all analytical evidence and action plans into exported PPTX and PDF executive presentation deliverables."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Executive Summary & Baseline Fraud Exposure",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Class Imbalance & Operational Alert Fatigue",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Five Core Analytical Questions",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Dataset Architecture & 48-Hour Scope",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Data Quality Audit & Exact Deduplication",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Five-Stage Analytical SQL Methodology",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Asymmetric Fraud Amount Distribution",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Relative 24-Hour Cycle Risk Concentration (Hours 00-05)",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Dual Monetary Regimes: Micro-Frequency vs. Macro-Loss",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "PCA Anomaly Distance Concentration by Decile",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Risk-Tiered Friction & Response Framework",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Four-Step Operational Action Plan",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Alert Volume Compression & Fraud Capture Impact",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Mathematical Definitions & Row Reconciliation Appendix",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Technical Reference & Methodology Summary",
      "imageUrl": "/images/projects/credit_card_fraud_risk/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "67.65%",
      "metricLabel": "Tier 1 Fraud Recall",
      "title": "High-Precision Critical Queue Efficiency",
      "description": "Tier 1 Critical rules flag just 0.27% of total volume (775 alerts) yet capture 320 of 473 fraud cases and 64.19% of total fraud exposure at 41.29% alert precision.",
      "impactTag": "Triage Efficiency"
    },
    {
      "metricValue": "86.89%",
      "metricLabel": "Tier 1+2 Combined Recall",
      "title": "17.3x Selection Lift Over Uniform Screening",
      "description": "Reviewing Tier 1 and Tier 2 combined covers only 5.03% of transactions (14,276 alerts) while capturing 86.89% of fraud incidents and 83.99% of financial losses.",
      "impactTag": "Alert Compression"
    },
    {
      "metricValue": "89.85%",
      "metricLabel": "Top Decile PCA Capture",
      "title": "Multivariate L2 Norm Tail Concentration",
      "description": "The top decile of pca_l2_norm (scores 6.50 to 209.91) isolates 425 fraud cases and 91.69% of exposure, with fraud averaging 4.62x higher L2 norm than legitimate activity.",
      "impactTag": "Anomaly Separation"
    },
    {
      "metricValue": "78.31%",
      "metricLabel": "Macro Loss Share (>200)",
      "title": "Dual Monetary Regime Between Frequency and Loss",
      "description": "Transactions above 200 represent 10.14% of traffic yet account for 78.31% of fraud losses (45,884.66), whereas amounts <= 10 drive 50.32% of fraud case count.",
      "impactTag": "Monetary Exposure"
    },
    {
      "metricValue": "8.70x",
      "metricLabel": "Cycle Hour 02 Risk Lift",
      "title": "Recurring Early-Cycle Vulnerability Window",
      "description": "Relative cycle hours 00-05 record a 0.4823% fraud rate (2.89x baseline), led by consistent spikes at cycle hour 02 (1.4510%) and hour 04 (1.0436%) across both days.",
      "impactTag": "Temporal Risk"
    },
    {
      "metricValue": "1.38%",
      "metricLabel": "Zero-Amount Fraud Rate",
      "title": "Elevated Card-Testing Signal on Micro Amounts",
      "description": "Zero-amount transactions experience an 8.29x baseline fraud rate (25 of 1,808 records) and 0.01-1.00 micro-amounts reach 0.5119%, aligning with stolen-card probing.",
      "impactTag": "Card Testing"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Deploy Priority Tier 1 Critical Triage Queue",
        "action": "Route transactions meeting pca_l2_norm >= 12.0 and (V14 <= -3.0 or V17 <= -3.0) to immediate hold or analyst priority review after out-of-time validation.",
        "priority": "HIGH"
      },
      {
        "title": "Enforce Velocity & Step-Up Controls on Micro Amounts",
        "action": "Apply velocity limits and authentication challenges to Amount <= 1.00 transactions exhibiting pca_l2_norm >= 5.5 or occurring during cycle hours 00-05.",
        "priority": "HIGH"
      },
      {
        "title": "Apply Low-Friction Step-Up Auth for High-Value Tier 2 Alerts",
        "action": "Use biometric or push-notification 3DS verification instead of hard blocks on > 200 transactions in Tier 2 to protect 78.31% of loss exposure without customer friction.",
        "priority": "MEDIUM"
      },
      {
        "title": "Establish Quarterly Concept Drift & Out-of-Time Calibration",
        "action": "Validate SQL thresholds on multi-month transaction streams and monitor Population Stability Index across pca_l2_norm, V14, and V17 quarterly.",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "Multivariate PCA distance scoring and dual-regime amount segmentation effectively overcome extreme class imbalance in payment monitoring. Reviewing just Tier 1 and Tier 2 alerts (5.03% of traffic) captures 86.89% of fraud cases and 83.99% of exposure, providing a transparent baseline for shadow-mode piloting."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "01_schema.sql",
      "format": "SQL"
    },
    {
      "name": "02_load_data.sql",
      "format": "SQL"
    },
    {
      "name": "03_data_quality.sql",
      "format": "SQL"
    },
    {
      "name": "04_cleaning_transformation.sql",
      "format": "SQL"
    },
    {
      "name": "05_eda.sql",
      "format": "SQL"
    },
    {
      "name": "06_analysis.sql",
      "format": "SQL"
    },
    {
      "name": "07_views.sql",
      "format": "SQL"
    },
    {
      "name": "creditcard_transformed_features.csv",
      "format": "CSV"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    },
    {
      "name": "Credit Card Fraud Risk & Anomaly Detection Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Credit Card Fraud Risk & Anomaly Detection Analysis.pdf",
      "format": "PDF"
    },
    {
      "name": "01-10 Analytical Workflow Reports",
      "format": "MD"
    }
  ]
}
```
