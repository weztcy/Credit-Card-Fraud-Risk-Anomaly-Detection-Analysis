import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

function resolveDbPath(): string {
  if (process.env.FRAUD_DB_PATH) {
    return process.env.FRAUD_DB_PATH;
  }
  return path.resolve(process.cwd(), "..", "..", "dataset", "creditcard_fraud.duckdb");
}

async function runQuery<T>(sql: string): Promise<T[]> {
  const dbPath = resolveDbPath();
  const { stdout } = await execFileAsync(
    "duckdb",
    [dbPath, "-readonly", "-json", "-c", sql],
    { maxBuffer: 10 * 1024 * 1024 }
  );
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  return JSON.parse(trimmed) as T[];
}

export interface DashboardFilters {
  day: "all" | "1" | "2";
  amountTier: string;
  riskTier: string;
  classFilter: "all" | "1" | "0";
  limit: number;
}

const ALLOWED_AMOUNT_TIERS = new Set([
  "all",
  "0 (Nol)",
  "0.01 - 10",
  "10.01 - 50",
  "50.01 - 200",
  "200.01 - 1,000",
  "> 1,000",
]);

const ALLOWED_RISK_TIERS = new Set([
  "all",
  "Tier 1: Kritis",
  "Tier 2: Tinggi",
  "Tier 3: Sedang",
  "Tier 4: Rendah",
]);

function escapeSqlLiteral(val: string): string {
  return `'${val.replace(/'/g, "''")}'`;
}

function buildWhereClause(filters: DashboardFilters): string {
  const clauses: string[] = [];
  if (filters.day === "1" || filters.day === "2") {
    clauses.push(`day_index = ${Number(filters.day)}`);
  }
  if (ALLOWED_AMOUNT_TIERS.has(filters.amountTier) && filters.amountTier !== "all") {
    clauses.push(`amount_tier = ${escapeSqlLiteral(filters.amountTier)}`);
  }
  if (ALLOWED_RISK_TIERS.has(filters.riskTier) && filters.riskTier !== "all") {
    clauses.push(`risk_tier = ${escapeSqlLiteral(filters.riskTier)}`);
  }
  if (filters.classFilter === "1" || filters.classFilter === "0") {
    clauses.push(`is_fraud = ${Number(filters.classFilter)}`);
  }
  return clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
}

export async function getDashboardPayload(rawFilters: Partial<DashboardFilters>) {
  const filters: DashboardFilters = {
    day: rawFilters.day === "1" || rawFilters.day === "2" ? rawFilters.day : "all",
    amountTier:
      rawFilters.amountTier && ALLOWED_AMOUNT_TIERS.has(rawFilters.amountTier)
        ? rawFilters.amountTier
        : "all",
    riskTier:
      rawFilters.riskTier && ALLOWED_RISK_TIERS.has(rawFilters.riskTier)
        ? rawFilters.riskTier
        : "all",
    classFilter:
      rawFilters.classFilter === "1" || rawFilters.classFilter === "0"
        ? rawFilters.classFilter
        : "all",
    limit: Math.min(Math.max(Number(rawFilters.limit) || 12, 5), 30),
  };

  const whereSql = buildWhereClause(filters);

  const [
    baselineKpiRows,
    filteredKpiRows,
    cycleHours,
    amountTiers,
    pcaFeatures,
    normDeciles,
    riskTriage,
    topTransactions,
  ] = await Promise.all([
    runQuery<Record<string, number | string>>(`SELECT * FROM vw_kpi_summary;`),
    runQuery<Record<string, number | string>>(`
      SELECT
        COUNT(*) AS tx_count,
        COALESCE(SUM(is_fraud), 0) AS fraud_count,
        COALESCE(SUM(CASE WHEN is_fraud = 0 THEN 1 ELSE 0 END), 0) AS legit_count,
        COALESCE(ROUND(100.0 * SUM(is_fraud) / NULLIF(COUNT(*), 0), 4), 0) AS fraud_rate_pct,
        COALESCE(ROUND(SUM(amount), 2), 0) AS total_amount,
        COALESCE(ROUND(SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END), 2), 0) AS fraud_amount,
        COALESCE(ROUND(100.0 * SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END) / NULLIF(SUM(amount), 0), 4), 0) AS fraud_amount_share_pct,
        COALESCE(ROUND(AVG(CASE WHEN is_fraud = 1 THEN pca_l2_norm END), 2), 0) AS fraud_avg_pca_norm,
        COALESCE(ROUND(AVG(CASE WHEN is_fraud = 0 THEN pca_l2_norm END), 2), 0) AS legit_avg_pca_norm
      FROM vw_scored_transactions
      ${whereSql};
    `),
    runQuery<Record<string, number>>(`
      WITH base AS (
        SELECT NULLIF(1.0 * SUM(is_fraud) / NULLIF(COUNT(*), 0), 0) AS r
        FROM vw_scored_transactions
        ${whereSql}
      )
      SELECT
        v.hour_of_cycle,
        COUNT(*) AS tx_count,
        COALESCE(SUM(v.is_fraud), 0) AS fraud_count,
        COALESCE(ROUND(100.0 * SUM(v.is_fraud) / NULLIF(COUNT(*), 0), 4), 0) AS fraud_rate_pct,
        COALESCE(ROUND((1.0 * SUM(v.is_fraud) / NULLIF(COUNT(*), 0)) / b.r, 2), 0) AS risk_lift,
        COALESCE(ROUND(SUM(CASE WHEN v.is_fraud = 1 THEN v.amount ELSE 0 END), 2), 0) AS fraud_amount
      FROM vw_scored_transactions v
      CROSS JOIN base b
      ${whereSql}
      GROUP BY v.hour_of_cycle, b.r
      ORDER BY v.hour_of_cycle;
    `),
    runQuery<Record<string, number | string>>(`SELECT * FROM vw_amount_tier_risk ORDER BY sort_key;`),
    runQuery<Record<string, number | string>>(
      `SELECT * FROM vw_pca_feature_separation ORDER BY abs_r DESC LIMIT 10;`
    ),
    runQuery<Record<string, number>>(`
      WITH deciled AS (
        SELECT
          NTILE(10) OVER (ORDER BY pca_l2_norm ASC) AS norm_decile,
          pca_l2_norm,
          amount,
          is_fraud
        FROM fact_transactions_clean
      ),
      tot AS (
        SELECT SUM(is_fraud) AS tf, SUM(CASE WHEN is_fraud = 1 THEN amount ELSE 0 END) AS tfa
        FROM fact_transactions_clean
      )
      SELECT
        d.norm_decile,
        ROUND(MIN(d.pca_l2_norm), 2) AS min_norm,
        ROUND(MAX(d.pca_l2_norm), 2) AS max_norm,
        COUNT(*) AS tx_count,
        SUM(d.is_fraud) AS fraud_count,
        ROUND(100.0 * SUM(d.is_fraud) / COUNT(*), 4) AS fraud_rate_pct,
        ROUND(100.0 * SUM(d.is_fraud) / t.tf, 2) AS fraud_capture_pct,
        ROUND(100.0 * SUM(CASE WHEN d.is_fraud = 1 THEN d.amount ELSE 0 END) / t.tfa, 2) AS fraud_amt_capture_pct
      FROM deciled d
      CROSS JOIN tot t
      GROUP BY d.norm_decile, t.tf, t.tfa
      ORDER BY d.norm_decile ASC;
    `),
    runQuery<Record<string, number | string>>(`SELECT * FROM vw_risk_triage_summary;`),
    runQuery<Record<string, number | string>>(`
      SELECT
        transaction_id,
        day_index,
        hour_of_cycle,
        ROUND(amount, 2) AS amount,
        amount_tier,
        is_fraud,
        class_label,
        pca_l2_norm,
        pca_extreme_count,
        v14,
        v17,
        v12,
        risk_tier
      FROM vw_scored_transactions
      ${whereSql}
      ORDER BY pca_l2_norm DESC, amount DESC
      LIMIT ${filters.limit};
    `),
  ]);

  return {
    filters,
    baselineKpi: baselineKpiRows[0] ?? {},
    filteredKpi: filteredKpiRows[0] ?? {},
    cycleHours,
    amountTiers,
    pcaFeatures,
    normDeciles,
    riskTriage,
    topTransactions,
  };
}
