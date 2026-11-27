"use client";

import React, { useState, useTransition } from "react";
import {
  Activity,
  AlertTriangle,
  Clock,
  DollarSign,
  Filter,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  AmountTierChart,
  AmountTierPoint,
  CycleHourChart,
  CycleHourPoint,
  DecileCaptureChart,
  DecilePoint,
  PcaFeaturePoint,
  PcaSeparationChart,
} from "./Charts";

export interface DashboardData {
  filters: {
    day: "all" | "1" | "2";
    amountTier: string;
    riskTier: string;
    classFilter: "all" | "1" | "0";
    limit: number;
  };
  baselineKpi: Record<string, number | string>;
  filteredKpi: Record<string, number | string>;
  cycleHours: CycleHourPoint[];
  amountTiers: AmountTierPoint[];
  pcaFeatures: PcaFeaturePoint[];
  normDeciles: DecilePoint[];
  riskTriage: Array<Record<string, number | string>>;
  topTransactions: Array<Record<string, number | string>>;
}

const fmtInt = (v: unknown) =>
  new Intl.NumberFormat("id-ID").format(Math.round(Number(v) || 0));

const fmtDec = (v: unknown, d = 2) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(Number(v) || 0);

const AMOUNT_OPTIONS = [
  { value: "all", label: "Semua Segmen Nominal" },
  { value: "0 (Nol)", label: "0 (Nol)" },
  { value: "0.01 - 10", label: "0,01 – 10" },
  { value: "10.01 - 50", label: "10,01 – 50" },
  { value: "50.01 - 200", label: "50,01 – 200" },
  { value: "200.01 - 1,000", label: "200,01 – 1.000" },
  { value: "> 1,000", label: "> 1.000" },
];

const RISK_OPTIONS = [
  { value: "all", label: "Semua Tingkat Risiko" },
  { value: "Tier 1: Kritis", label: "Tier 1: Kritis" },
  { value: "Tier 2: Tinggi", label: "Tier 2: Tinggi" },
  { value: "Tier 3: Sedang", label: "Tier 3: Sedang" },
  { value: "Tier 4: Rendah", label: "Tier 4: Rendah" },
];

export function DashboardClient({
  initialData,
  landscapeMode = false,
}: {
  initialData: DashboardData;
  landscapeMode?: boolean;
}) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [filters, setFilters] = useState(initialData.filters);
  const [isPending, startTransition] = useTransition();

  const applyFilter = (patch: Partial<DashboardData["filters"]>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    startTransition(async () => {
      const params = new URLSearchParams({
        day: next.day,
        amountTier: next.amountTier,
        riskTier: next.riskTier,
        classFilter: next.classFilter,
        limit: String(next.limit),
      });
      const res = await fetch(`/api/dashboard?${params.toString()}`);
      if (res.ok) {
        const json = (await res.json()) as DashboardData;
        setData(json);
      }
    });
  };

  const resetFilters = () =>
    applyFilter({
      day: "all",
      amountTier: "all",
      riskTier: "all",
      classFilter: "all",
    });

  const fk = data.filteredKpi;
  const bk = data.baselineKpi;
  const tier1 = data.riskTriage.find((r) => String(r.risk_tier).includes("Tier 1"));

  const fraudNorm = Number(fk.fraud_avg_pca_norm) || 0;
  const legitNorm = Number(fk.legit_avg_pca_norm) || 1;
  const normRatio = legitNorm > 0 ? fraudNorm / legitNorm : 0;

  const isFiltered =
    filters.day !== "all" ||
    filters.amountTier !== "all" ||
    filters.riskTier !== "all" ||
    filters.classFilter !== "all";

  const txRows = landscapeMode
    ? data.topTransactions.slice(0, 6)
    : data.topTransactions.slice(0, 10);

  return (
    <div
      className={`min-h-screen bg-[#070B14] text-slate-100 ${
        landscapeMode ? "px-5 py-3 max-w-[1920px] mx-auto" : "px-4 sm:px-6 lg:px-8 py-5 max-w-[1600px] mx-auto"
      }`}
    >
      {/* Header + Business Metadata + Global Filters */}
      <header
        className={`rounded-xl border border-slate-800/90 bg-[#0D1426]/95 backdrop-blur-sm ${
          landscapeMode ? "px-4 py-2.5 mb-2.5" : "px-5 py-4 mb-5"
        }`}
      >
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-rose-500/15 text-rose-300 border border-rose-500/30">
                <ShieldAlert className="w-3 h-3" />
                Pemantauan Risiko Fraud
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                Periode Analisis: 2026 · Jendela 48 Jam Relatif (0–172.792 dtk)
              </span>
              <span className="text-[11px] text-emerald-400/90 font-mono">
                Sumber: Data Transaksi Kartu Kredit Terverifikasi ({fmtInt(bk.clean_total_tx)} unik)
              </span>
            </div>
            <h1
              className={`font-bold tracking-tight text-slate-50 ${
                landscapeMode ? "text-xl" : "text-xl sm:text-2xl"
              }`}
            >
              Credit Card Fraud Risk &amp; Anomaly Detection Analysis
            </h1>
          </div>

          {/* Interactive Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-400 mr-1">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            <select
              aria-label="Filter Siklus Hari"
              value={filters.day}
              onChange={(e) => applyFilter({ day: e.target.value as "all" | "1" | "2" })}
              className="bg-[#131C33] border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400"
            >
              <option value="all">Semua Hari (48 Jam)</option>
              <option value="1">Hari 1 (0–24 Jam)</option>
              <option value="2">Hari 2 (24–48 Jam)</option>
            </select>

            <select
              aria-label="Filter Segmen Nominal"
              value={filters.amountTier}
              onChange={(e) => applyFilter({ amountTier: e.target.value })}
              className="bg-[#131C33] border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400"
            >
              {AMOUNT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Tingkat Risiko"
              value={filters.riskTier}
              onChange={(e) => applyFilter({ riskTier: e.target.value })}
              className="bg-[#131C33] border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400"
            >
              {RISK_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Kelas Transaksi"
              value={filters.classFilter}
              onChange={(e) =>
                applyFilter({ classFilter: e.target.value as "all" | "1" | "0" })
              }
              className="bg-[#131C33] border border-slate-700/80 text-slate-100 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-rose-400"
            >
              <option value="all">Semua Kelas</option>
              <option value="1">Fraud Saja</option>
              <option value="0">Legitimate Saja</option>
            </select>

            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
            {isPending && (
              <span className="text-[11px] font-mono text-amber-300 animate-pulse">
                Memuat...
              </span>
            )}
          </div>
        </div>

        {/* SPA Section Anchor Navigation (never hides sections) */}
        {!landscapeMode && (
          <nav
            aria-label="Navigasi Bagian Dashboard"
            className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-slate-800/80 text-[11px]"
          >
            <span className="text-slate-500 mr-1">Bagian:</span>
            {[
              { href: "#kpi", label: "Ringkasan KPI" },
              { href: "#analitik", label: "Pola Temporal, Nominal & PCA" },
              { href: "#triase", label: "Desil Anomali & Triase Risiko" },
              { href: "#insight", label: "Insight & Rekomendasi Aksi" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-2.5 py-1 rounded-md bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Row 1: 5 Executive KPI Cards */}
      <section
        id="kpi"
        className={`grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 ${
          landscapeMode ? "gap-2.5 mb-2.5" : "gap-3.5 mb-5"
        }`}
      >
        <div className="rounded-xl border border-slate-800 bg-[#0F1629] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Total Transaksi Bersih</span>
            <Activity className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold font-mono text-slate-50">
              {fmtInt(fk.tx_count)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Mentah {fmtInt(bk.raw_total_tx)} · -{fmtInt(bk.duplicate_rows_removed)} duplikat
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-[#0F1629] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Kasus &amp; Fraud Rate</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold font-mono text-rose-400">
              {fmtInt(fk.fraud_count)}{" "}
              <span className="text-sm font-semibold text-rose-300">
                ({fmtDec(fk.fraud_rate_pct, 4)}%)
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Baseline populasi bersih: 0,1667% (473 kasus)
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-[#0F1629] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Total Eksposur Fraud</span>
            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold font-mono text-amber-300">
              {fmtDec(fk.fraud_amount, 2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {fmtDec(fk.fraud_amount_share_pct, 2)}% dari total nilai {fmtDec(fk.total_amount, 0)}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-violet-500/30 bg-[#0F1629] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Rasio Anomali PCA L2 Norm</span>
            <TrendingUp className="w-3.5 h-3.5 text-violet-400" />
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold font-mono text-violet-300">
              {fmtDec(normRatio, 2)}x{" "}
              <span className="text-xs font-normal text-slate-300">
                ({fmtDec(fraudNorm, 1)} vs {fmtDec(legitNorm, 1)})
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Median Fraud 16,92 vs Sah 4,25 (d = 6,39)
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#0F1629] p-3 flex flex-col justify-between col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>Efisiensi Tier 1 Kritis</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-1">
            <div className="text-xl font-bold font-mono text-emerald-400">
              {fmtDec(tier1?.fraud_recall_pct ?? 67.65, 2)}%{" "}
              <span className="text-xs font-normal text-slate-300">
                Recall | {fmtDec(tier1?.precision_pct ?? 41.29, 2)}% Prec
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Hanya {fmtInt(tier1?.tx_count ?? 775)} alert (0,27% volume) → 64,19% nilai
            </div>
          </div>
        </div>
      </section>

      {/* Row 2: 3 Analytical Charts */}
      <section
        id="analitik"
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          landscapeMode ? "gap-2.5 mb-2.5" : "gap-4 mb-5"
        }`}
      >
        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[265px]" : "p-4 min-h-[295px]"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-rose-400" />
              Profil Risiko Siklus 24 Jam
            </h2>
            <span className="text-[10px] font-mono text-slate-400">Jam Relatif 00–23</span>
          </div>
          <div className="flex-1 min-h-0">
            <CycleHourChart data={data.cycleHours} compact={landscapeMode} />
          </div>
        </div>

        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[265px]" : "p-4 min-h-[295px]"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-slate-100">
              Dualisme Risiko Segmen Nominal
            </h2>
            <span className="text-[10px] font-mono text-slate-400">Kasus vs Kerugian</span>
          </div>
          <div className="flex-1 min-h-0">
            <AmountTierChart data={data.amountTiers} compact={landscapeMode} />
          </div>
        </div>

        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[265px]" : "p-4 min-h-[295px]"
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-slate-100">
              Separasi Fitur Anomali Multidimensi
            </h2>
            <span className="text-[10px] font-mono text-slate-400">V1–V28 &amp; L2 Norm</span>
          </div>
          <div className="flex-1 min-h-0">
            <PcaSeparationChart data={data.pcaFeatures} compact={landscapeMode} />
          </div>
        </div>
      </section>

      {/* Row 3: Decile Capture + Risk Triage Table + Top Anomalous Transactions */}
      <section
        id="triase"
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          landscapeMode ? "gap-2.5 mb-2.5" : "gap-4 mb-5"
        }`}
      >
        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[260px]" : "p-4 min-h-[280px]"
          }`}
        >
          <h2 className="text-sm font-semibold text-slate-100 mb-1">
            Konsentrasi Fraud per Desil PCA L2 Norm
          </h2>
          <div className="flex-1 min-h-0">
            <DecileCaptureChart data={data.normDeciles} compact={landscapeMode} />
          </div>
        </div>

        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[260px]" : "p-4 min-h-[280px]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Kinerja Triase Risiko 4-Tingkat
            </h2>
            <span className="text-[10px] font-mono text-emerald-400">
              Tier 1+2: 86,89% Recall
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1.5 font-medium">Tingkat</th>
                  <th className="py-1.5 font-medium text-right">Alert</th>
                  <th className="py-1.5 font-medium text-right">Fraud</th>
                  <th className="py-1.5 font-medium text-right">Recall</th>
                  <th className="py-1.5 font-medium text-right">Prec</th>
                  <th className="py-1.5 font-medium text-right">Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {data.riskTriage.map((row) => {
                  const tier = String(row.risk_tier);
                  const badgeColor = tier.includes("Tier 1")
                    ? "text-rose-300"
                    : tier.includes("Tier 2")
                    ? "text-amber-300"
                    : tier.includes("Tier 3")
                    ? "text-sky-300"
                    : "text-slate-400";
                  return (
                    <tr key={tier} className="hover:bg-slate-800/40">
                      <td className={`py-2 font-sans font-medium ${badgeColor}`}>
                        {tier}
                      </td>
                      <td className="py-2 text-right text-slate-200">
                        {fmtInt(row.tx_count)}
                        <span className="text-[10px] text-slate-500 ml-1">
                          ({fmtDec(row.alert_volume_pct, 1)}%)
                        </span>
                      </td>
                      <td className="py-2 text-right text-slate-100">
                        {fmtInt(row.fraud_caught)}
                      </td>
                      <td className="py-2 text-right text-emerald-300">
                        {fmtDec(row.fraud_recall_pct, 1)}%
                      </td>
                      <td className="py-2 text-right text-slate-300">
                        {fmtDec(row.precision_pct, 2)}%
                      </td>
                      <td className="py-2 text-right text-amber-300">
                        {fmtDec(row.fraud_amount_share_pct, 1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400">
            Aturan Tier 1 (L2 &ge; 12 &amp; V14/V17 &le; -3) menyaring 99,73% transaksi aman dan
            menahan 64,19% nilai kerugian.
          </div>
        </div>

        <div
          className={`lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] flex flex-col ${
            landscapeMode ? "p-3 h-[260px]" : "p-4 min-h-[280px]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-100">
              Daftar Transaksi Skor Anomali Tertinggi
            </h2>
            <span className="text-[10px] font-mono text-slate-400">
              Urut PCA L2 Norm
            </span>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-1 font-medium">ID</th>
                  <th className="py-1 font-medium text-right">Jam</th>
                  <th className="py-1 font-medium text-right">Nominal</th>
                  <th className="py-1 font-medium text-right">L2 Norm</th>
                  <th className="py-1 font-medium text-right">V14</th>
                  <th className="py-1 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {txRows.map((tx) => {
                  const isFraud = Number(tx.is_fraud) === 1;
                  return (
                    <tr key={String(tx.transaction_id)} className="hover:bg-slate-800/40">
                      <td className="py-1.5 text-slate-300">
                        #{String(tx.transaction_id)}
                      </td>
                      <td className="py-1.5 text-right text-slate-300">
                        H{tx.day_index}·{String(tx.hour_of_cycle).padStart(2, "0")}
                      </td>
                      <td className="py-1.5 text-right text-slate-100">
                        {fmtDec(tx.amount, 2)}
                      </td>
                      <td className="py-1.5 text-right text-violet-300">
                        {fmtDec(tx.pca_l2_norm, 1)}
                      </td>
                      <td className="py-1.5 text-right text-slate-300">
                        {fmtDec(tx.v14, 2)}
                      </td>
                      <td className="py-1.5 text-right font-sans">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            isFraud
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {isFraud ? "Fraud" : "Sah"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Row 4: Insights + Recommendations + Context & Limitations */}
      <section
        id="insight"
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          landscapeMode ? "gap-2.5 mb-2" : "gap-4 mb-4"
        }`}
      >
        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-300 mb-1.5">
            Temuan Utama &amp; Bukti Data
          </h2>
          <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
            <li>
              • <strong className="text-slate-100">Anomali Multidimensi:</strong> Desil ke-10{" "}
              <span className="font-mono">PCA L2 Norm</span> (&ge;6,50) mengisolasi{" "}
              <strong className="text-rose-300">89,85% kasus</strong> dan{" "}
              <strong className="text-amber-300">91,69% nilai kerugian</strong>.
            </li>
            <li>
              • <strong className="text-slate-100">Dualisme Nominal:</strong> Nominal &le;10
              memicu 50,32% kasus (0,00 mencatat rate 1,38%), sedangkan nominal &gt;200 menyumbang
              78,31% kerugian.
            </li>
            <li>
              • <strong className="text-slate-100">Pola Siklus Awal:</strong> Jam 02 (8,70x) &amp;
              Jam 04 (6,26x) berulang konsisten pada Hari 1 dan Hari 2.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1.5">
            Rekomendasi Aksi Prioritas
          </h2>
          <ul className="space-y-1 text-[11px] text-slate-300 leading-snug">
            <li>
              • <strong className="text-emerald-300">P1 Antrean Tier 1:</strong> Tinjau instan
              0,27% volume (775 alert) untuk menjangkau 64,19% eksposur (Precision 41,29%).
            </li>
            <li>
              • <strong className="text-emerald-300">P2 Anti-Card-Testing:</strong> Terapkan
              velocity check &amp; step-up pada transaksi 0,00–1,00 di jam 00–05.
            </li>
            <li>
              • <strong className="text-emerald-300">P3 Proteksi Nilai Besar:</strong> Gunakan
              tantangan OTP ringan pada nominal &gt;200 di Tier 2 agar pelanggan sah tidak terblokir.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0F1629] p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1.5">
            Konteks Data, Definisi &amp; Batasan
          </h2>
          <ul className="space-y-1 text-[11px] text-slate-400 leading-snug">
            <li>
              • <strong className="text-slate-200">Rekonsiliasi:</strong> 284.807 baris mentah →
              283.726 transaksi bersih (-1.081 duplikat eksak).
            </li>
            <li>
              • <strong className="text-slate-200">Definisi:</strong>{" "}
              <span className="font-mono">PCA L2 Norm = &radic;(&Sigma;Vi&sup2;)</span>;{" "}
              <span className="font-mono">Risk Lift</span> = rasio fraud rate segmen vs baseline
              0,1667%.
            </li>
            <li>
              • <strong className="text-slate-200">Batasan:</strong> Periode 48 jam relatif tanpa
              tanggal kalender/mata uang eksplisit; temuan bersifat asosiasi deskriptif, bukan
              hubungan kausal.
            </li>
          </ul>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-500 border-t border-slate-800/70 pt-2">
        <span>
          Disusun oleh Yohanes Dimas Pratama · Data Analyst · Periode Analisis 2026
        </span>
        <span>
          Ringkasan Eksekutif Pemantauan Risiko Transaksi Kartu Kredit (283.726 Transaksi Unik)
        </span>
      </footer>
    </div>
  );
}
