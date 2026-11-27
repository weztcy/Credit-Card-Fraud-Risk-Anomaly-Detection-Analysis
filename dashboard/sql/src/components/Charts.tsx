"use client";

import React, { useState } from "react";

export interface CycleHourPoint {
  hour_of_cycle: number;
  tx_count: number;
  fraud_count: number;
  fraud_rate_pct: number;
  risk_lift: number;
  fraud_amount: number;
}

export interface AmountTierPoint {
  amount_tier: string;
  tx_count: number;
  tx_share_pct: number;
  fraud_count: number;
  fraud_share_pct: number;
  fraud_rate_pct: number;
  risk_lift: number;
  fraud_amount: number;
  fraud_amount_share_pct: number;
}

export interface PcaFeaturePoint {
  feature: string;
  pearson_r: number;
  abs_r: number;
  legit_mean: number;
  fraud_mean: number;
  cohens_d: number;
  welch_t: number;
}

export interface DecilePoint {
  norm_decile: number;
  min_norm: number;
  max_norm: number;
  tx_count: number;
  fraud_count: number;
  fraud_rate_pct: number;
  fraud_capture_pct: number;
  fraud_amt_capture_pct: number;
}

const fmtInt = (v: unknown) =>
  new Intl.NumberFormat("id-ID").format(Math.round(Number(v) || 0));

const fmtDec = (v: unknown, d = 2) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).format(Number(v) || 0);

export function CycleHourChart({
  data,
  compact = false,
}: {
  data: CycleHourPoint[];
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<CycleHourPoint | null>(null);
  const w = 520;
  const h = compact ? 185 : 220;
  const pad = { top: 18, right: 36, bottom: 26, left: 36 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;

  const maxTx = Math.max(...data.map((d) => Number(d.tx_count)), 1);
  const maxRate = Math.max(...data.map((d) => Number(d.fraud_rate_pct)), 0.5);
  const barW = cw / Math.max(data.length, 1);

  const points = data.map((d, i) => {
    const x = pad.left + i * barW + barW / 2;
    const y = pad.top + ch - (Number(d.fraud_rate_pct) / maxRate) * ch;
    return { x, y, d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const baselineY = pad.top + ch - (0.1667 / maxRate) * ch;

  return (
    <div className="relative flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/40 border border-sky-400/60" />
            Volume Tx
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-rose-400" />
            Fraud Rate (%)
          </span>
        </div>
        {hovered ? (
          <span className="font-mono text-[10px] text-rose-300 bg-rose-950/50 border border-rose-500/30 px-1.5 py-0.5 rounded">
            Jam {String(hovered.hour_of_cycle).padStart(2, "0")}: {fmtInt(hovered.tx_count)} tx ·{" "}
            {fmtInt(hovered.fraud_count)} fraud ({fmtDec(hovered.fraud_rate_pct, 2)}% |{" "}
            {fmtDec(hovered.risk_lift, 1)}x)
          </span>
        ) : (
          <span className="font-mono text-[10px] text-amber-300">
            Puncak: Jam 02 (1,45% | 8,7x) & Jam 04 (1,04%)
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full flex-1 overflow-visible">
        {[0, 0.5, 1].map((t) => {
          const y = pad.top + ch * (1 - t);
          return (
            <g key={t}>
              <line
                x1={pad.left}
                y1={y}
                x2={w - pad.right}
                y2={y}
                stroke="#1E293B"
                strokeDasharray="3 3"
              />
              <text
                x={w - pad.right + 4}
                y={y + 3}
                fill="#94A3B8"
                fontSize="9"
                fontFamily="monospace"
              >
                {fmtDec(maxRate * t, 2)}%
              </text>
            </g>
          );
        })}

        {baselineY >= pad.top && baselineY <= pad.top + ch && (
          <line
            x1={pad.left}
            y1={baselineY}
            x2={w - pad.right}
            y2={baselineY}
            stroke="#64748B"
            strokeDasharray="4 3"
            strokeWidth="1"
          />
        )}

        {data.map((d, i) => {
          const bh = (Number(d.tx_count) / maxTx) * ch;
          const x = pad.left + i * barW + 2;
          const y = pad.top + ch - bh;
          const isHot = Number(d.risk_lift) >= 2.5;
          return (
            <g
              key={d.hour_of_cycle}
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={Math.max(barW - 4, 4)}
                height={Math.max(bh, 1)}
                rx="2"
                fill={isHot ? "rgba(244,63,94,0.28)" : "rgba(56,189,248,0.28)"}
                stroke={isHot ? "rgba(244,63,94,0.65)" : "rgba(56,189,248,0.45)"}
                strokeWidth="0.8"
              />
              {i % 3 === 0 && (
                <text
                  x={x + (barW - 4) / 2}
                  y={h - 8}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {String(d.hour_of_cycle).padStart(2, "0")}
                </text>
              )}
            </g>
          );
        })}

        <path
          d={linePath}
          fill="none"
          stroke="#F43F5E"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {points.map(({ x, y, d }) => {
          const isPeak = Number(d.risk_lift) >= 4;
          return (
            <circle
              key={`pt-${d.hour_of_cycle}`}
              cx={x}
              cy={y}
              r={isPeak ? 3.8 : 2.2}
              fill={isPeak ? "#FB7185" : "#F43F5E"}
              stroke="#070B14"
              strokeWidth="1"
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            />
          );
        })}
      </svg>
    </div>
  );
}

export function AmountTierChart({
  data,
  compact = false,
}: {
  data: AmountTierPoint[];
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<AmountTierPoint | null>(null);
  const w = 520;
  const h = compact ? 185 : 220;
  const pad = { top: 18, right: 16, bottom: 32, left: 36 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;

  const maxShare = Math.max(
    ...data.flatMap((d) => [Number(d.fraud_share_pct), Number(d.fraud_amount_share_pct)]),
    60
  );
  const groupW = cw / Math.max(data.length, 1);

  return (
    <div className="relative flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Pangsa Kasus (%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
            Pangsa Kerugian (%)
          </span>
        </div>
        {hovered ? (
          <span className="font-mono text-[10px] text-amber-300 bg-amber-950/40 border border-amber-500/30 px-1.5 py-0.5 rounded">
            {hovered.amount_tier}: {fmtInt(hovered.fraud_count)} kasus (
            {fmtDec(hovered.fraud_rate_pct, 2)}%) · Nilai {fmtDec(hovered.fraud_amount, 0)}
          </span>
        ) : (
          <span className="font-mono text-[10px] text-slate-400">
            Mikro &le;10: 50,3% kasus | &gt;200: 78,3% nilai
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full flex-1 overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.top + ch * (1 - t);
          return (
            <g key={t}>
              <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
              <text x={pad.left - 5} y={y + 3} textAnchor="end" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                {Math.round(maxShare * t)}%
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const gx = pad.left + i * groupW;
          const bw = Math.min(groupW * 0.34, 24);
          const hCase = (Number(d.fraud_share_pct) / maxShare) * ch;
          const hAmt = (Number(d.fraud_amount_share_pct) / maxShare) * ch;
          const cx1 = gx + groupW / 2 - bw - 2;
          const cx2 = gx + groupW / 2 + 2;

          return (
            <g
              key={d.amount_tier}
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <rect
                x={cx1}
                y={pad.top + ch - hCase}
                width={bw}
                height={Math.max(hCase, 2)}
                rx="2"
                fill="#F43F5E"
              />
              <rect
                x={cx2}
                y={pad.top + ch - hAmt}
                width={bw}
                height={Math.max(hAmt, 2)}
                rx="2"
                fill="#F59E0B"
              />
              {Number(d.fraud_share_pct) >= 15 && (
                <text
                  x={cx1 + bw / 2}
                  y={pad.top + ch - hCase - 4}
                  textAnchor="middle"
                  fill="#FDA4AF"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {fmtDec(d.fraud_share_pct, 0)}%
                </text>
              )}
              {Number(d.fraud_amount_share_pct) >= 18 && (
                <text
                  x={cx2 + bw / 2}
                  y={pad.top + ch - hAmt - 4}
                  textAnchor="middle"
                  fill="#FCD34D"
                  fontSize="8.5"
                  fontFamily="monospace"
                >
                  {fmtDec(d.fraud_amount_share_pct, 0)}%
                </text>
              )}
              <text
                x={gx + groupW / 2}
                y={h - 10}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize="9"
              >
                {d.amount_tier.replace("200.01 - 1,000", "200-1K").replace("0 (Nol)", "0")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function PcaSeparationChart({
  data,
  compact = false,
}: {
  data: PcaFeaturePoint[];
  compact?: boolean;
}) {
  const top = data.slice(0, compact ? 8 : 9);
  const maxAbs = Math.max(...top.map((d) => Number(d.abs_r)), 0.35);

  return (
    <div className="flex flex-col justify-between h-full gap-1">
      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-0.5">
        <span>Korelasi Pearson r &amp; Ukuran Efek (Cohen&apos;s d)</span>
        <span className="font-mono text-[10px] text-violet-300">Top {top.length} Sinyal</span>
      </div>
      <div className={`flex flex-col ${compact ? "gap-1" : "gap-1.5"} my-auto`}>
        {top.map((f) => {
          const r = Number(f.pearson_r);
          const pct = Math.min((Math.abs(r) / maxAbs) * 100, 100);
          const isPos = r >= 0;
          return (
            <div
              key={f.feature}
              className="grid grid-cols-[78px_1fr_112px] items-center gap-2 text-[10.5px]"
            >
              <span className="font-mono font-semibold text-slate-200 truncate">
                {f.feature}
              </span>
              <div className="h-3 bg-slate-900/90 border border-slate-800 rounded-sm overflow-hidden flex items-center">
                <div
                  className={`h-full rounded-sm ${
                    isPos
                      ? "bg-gradient-to-r from-violet-500 to-cyan-400"
                      : "bg-gradient-to-r from-rose-600 to-rose-400"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-right text-slate-300 whitespace-nowrap">
                r {r >= 0 ? "+" : ""}
                {fmtDec(r, 3)} | d {fmtDec(f.cohens_d, 1)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DecileCaptureChart({
  data,
  compact = false,
}: {
  data: DecilePoint[];
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<DecilePoint | null>(null);
  const w = 500;
  const h = compact ? 175 : 210;
  const pad = { top: 18, right: 16, bottom: 26, left: 36 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;
  const bw = cw / Math.max(data.length, 1);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-2 mb-1 text-[11px] text-slate-400">
        <span>Pangsa Tangkapan Kasus Fraud per Desil PCA L2 Norm</span>
        {hovered ? (
          <span className="font-mono text-[10px] text-violet-300 bg-violet-950/40 border border-violet-500/30 px-1.5 py-0.5 rounded">
            D{hovered.norm_decile} ({fmtDec(hovered.min_norm, 1)}–{fmtDec(hovered.max_norm, 1)}):{" "}
            {fmtInt(hovered.fraud_count)} fraud ({fmtDec(hovered.fraud_capture_pct, 1)}%)
          </span>
        ) : (
          <span className="font-mono text-[10px] text-emerald-400">
            Desil 10 (&ge;6,50): 89,85% Kasus &amp; 91,69% Nilai
          </span>
        )}
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full flex-1 overflow-visible">
        {[0, 25, 50, 75, 100].map((v) => {
          const y = pad.top + ch * (1 - v / 100);
          return (
            <g key={v}>
              <line x1={pad.left} y1={y} x2={w - pad.right} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
              <text x={pad.left - 5} y={y + 3} textAnchor="end" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                {v}%
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const cap = Number(d.fraud_capture_pct);
          const bh = (cap / 100) * ch;
          const x = pad.left + i * bw + 4;
          const y = pad.top + ch - bh;
          const isD10 = Number(d.norm_decile) === 10;
          return (
            <g
              key={d.norm_decile}
              onMouseEnter={() => setHovered(d)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width={Math.max(bw - 8, 8)}
                height={Math.max(bh, 2)}
                rx="3"
                fill={isD10 ? "#F43F5E" : "#6366F1"}
                fillOpacity={isD10 ? 0.95 : 0.45}
              />
              {isD10 && (
                <text
                  x={x + (bw - 8) / 2}
                  y={y - 4}
                  textAnchor="middle"
                  fill="#FDA4AF"
                  fontSize="9.5"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {fmtDec(cap, 1)}%
                </text>
              )}
              <text
                x={x + (bw - 8) / 2}
                y={h - 8}
                textAnchor="middle"
                fill={isD10 ? "#F8FAFC" : "#94A3B8"}
                fontSize="9.5"
                fontFamily="monospace"
              >
                D{d.norm_decile}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
