"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import ChartCard from "./ChartCard";
import { TOOLTIP } from "./tooltip";
import { OVERFLOW_BIN, type Comparison } from "@/lib/compare";
import type { RemovalBreakdown } from "@/lib/cleanFIES";
import { PH, count, pct } from "@/lib/format";

type Props = { comparison: Comparison; removed: RemovalBreakdown };

const axis = { fontSize: 12, fill: PH.muted };

export default function CleaningImpact({ comparison: c, removed }: Props) {
  const rawTop = [...c.regions].sort((a, b) => a.rawRank - b.rawRank)[0];
  const cleanTop = c.regions[0];
  const moved = c.regions.filter((r) => r.rawRank !== r.cleanRank).length;
  const totalRemoved = removed.reduce((s, r) => s + r.count, 0);

  return (
    <section className="border-b border-line bg-wash">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">
          Same chart, different conclusion
        </h2>
        <p className="mt-3 max-w-3xl text-muted">
          Every chart here is computed twice — once on the raw upload, once on the cleaned data.
          The raw file can draw the same dashboards, but some of them give the wrong answer.
        </p>

        {/* Headline */}
        {rawTop && cleanTop && rawTop.code !== cleanTop.code && (
          <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            <div className="bg-paper p-6">
              <p className="text-sm font-medium text-muted">Raw data says the most food-burdened region is</p>
              <p className="mt-2 text-2xl font-bold">{rawTop.region}</p>
              <p className="mt-1 text-sm text-muted">
                {pct(rawTop.raw)} of income on food — inflated by impossible rows
              </p>
            </div>
            <div className="border-l-4 border-ph-blue bg-paper p-6">
              <p className="text-sm font-medium text-muted">Cleaned data shows it is actually</p>
              <p className="mt-2 text-2xl font-bold text-ph-blue">{cleanTop.region}</p>
              <p className="mt-1 text-sm text-muted">
                {pct(cleanTop.clean)} of income on food · {moved} of {c.regions.length} regions
                change rank after cleaning
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Food share by region, raw vs clean */}
          <ChartCard
            title="Food share of income by region"
            subtitle="Average share of household income spent on food — raw vs cleaned"
            insight={
              <>
                Grey bars include households that spent more on food than they earned. They sit
                mostly in a few regions, which pushes those regions up the ranking.
              </>
            }
          >
            <ResponsiveContainer width="100%" height={520}>
              <BarChart
                data={c.regions}
                layout="vertical"
                margin={{ left: 8, right: 24, top: 4, bottom: 4 }}
                barGap={2}
              >
                <CartesianGrid horizontal={false} stroke={PH.grid} />
                <XAxis
                  type="number"
                  tick={axis}
                  tickFormatter={(v) => pct(Number(v), 0)}
                  domain={[0, "auto"]}
                />
                <YAxis type="category" dataKey="region" tick={axis} width={150} interval={0} />
                <Tooltip
                  {...TOOLTIP}
                  formatter={(v) => pct(Number(v))}
                  labelFormatter={(label) => {
                    const r = c.regions.find((x) => x.region === label);
                    return r ? `${label} (raw label: "${r.rawLabel}")` : String(label);
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="raw" name="Raw" fill={PH.raw} barSize={9} />
                <Bar dataKey="clean" name="Cleaned" fill={PH.blue} barSize={9} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Rank changes */}
          <ChartCard
            title="Ranking before and after"
            subtitle="Rank by food share (1 = highest share of income on food)"
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="px-2 py-2 font-medium">Region</th>
                  <th className="px-2 py-2 text-right font-medium">Raw</th>
                  <th className="px-2 py-2 text-right font-medium">Clean</th>
                  <th className="px-2 py-2" />
                </tr>
              </thead>
              <tbody>
                {c.regions.map((r) => {
                  const delta = r.rawRank - r.cleanRank;
                  return (
                    <tr key={r.code} className="border-t border-line">
                      <td className="px-2 py-1.5">{r.region}</td>
                      <td className="px-2 py-1.5 text-right tabular-nums text-muted">#{r.rawRank}</td>
                      <td className="px-2 py-1.5 text-right font-semibold tabular-nums">
                        #{r.cleanRank}
                      </td>
                      <td className="w-14 px-2 py-1.5">
                        {delta > 0 ? (
                          <span className="flex items-center gap-0.5 text-xs font-semibold text-ph-blue">
                            <ArrowUp className="h-3.5 w-3.5" />
                            {delta}
                          </span>
                        ) : delta < 0 ? (
                          <span className="flex items-center gap-0.5 text-xs font-semibold text-ph-red">
                            <ArrowDown className="h-3.5 w-3.5" />
                            {-delta}
                          </span>
                        ) : (
                          <Minus className="h-3.5 w-3.5 text-line" />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ChartCard>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Histogram */}
          <ChartCard
            title="Households by food share"
            subtitle="Number of households in each food-share band"
            insight={
              <>
                {count(c.rawOver100)} raw households spend 100% or more of their income on food —
                one at {pct(c.rawMaxFoodShare, 0)}. Cleaning removes them; the rest of the
                distribution is unchanged.
              </>
            }
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={c.histogram} margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke={PH.grid} />
                <XAxis dataKey="bin" tick={{ ...axis, fontSize: 11 }} interval={0} angle={-30} textAnchor="end" height={50} />
                <YAxis tick={axis} tickFormatter={(v) => count(Number(v))} width={56} />
                <Tooltip {...TOOLTIP} formatter={(v) => count(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="raw" name="Raw" fill={PH.raw}>
                  {c.histogram.map((b) => (
                    <Cell key={b.bin} fill={b.bin === OVERFLOW_BIN ? PH.red : PH.raw} />
                  ))}
                </Bar>
                <Bar dataKey="clean" name="Cleaned" fill={PH.blue} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Removal rules */}
          <ChartCard
            title={`${count(totalRemoved)} invalid households removed`}
            subtitle="Rows that cannot be true, by the rule that caught them"
            insight="Each rule flags a record that contradicts itself — these are data-entry errors, not unusual households."
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={removed}
                layout="vertical"
                margin={{ left: 8, right: 32, top: 4, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} stroke={PH.grid} />
                <XAxis type="number" tick={axis} allowDecimals={false} />
                <YAxis type="category" dataKey="rule" tick={{ ...axis, fontSize: 11 }} width={170} interval={0} />
                <Tooltip {...TOOLTIP} formatter={(v) => count(Number(v))} />
                <Bar dataKey="count" name="Rows removed" fill={PH.red} barSize={22} label={{ position: "right", fontSize: 12, fill: PH.ink }} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Small facts */}
        <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
          <div className="bg-paper p-5">
            <p className="text-2xl font-bold tabular-nums">
              {c.education.raw} <span className="text-muted">→</span>{" "}
              <span className="text-ph-blue">{c.education.clean}</span>
            </p>
            <p className="mt-1 text-sm text-muted">
              education categories — a 46-bar chart becomes readable, and duplicates like
              &ldquo;Engineering trades&rdquo; / &ldquo;Engineering Trades&rdquo; merge
            </p>
          </div>
          <div className="bg-paper p-5">
            <p className="text-2xl font-bold tabular-nums">
              {pct(c.avgFoodShare.raw)} <span className="text-muted">→</span>{" "}
              <span className="text-ph-blue">{pct(c.avgFoodShare.clean)}</span>
            </p>
            <p className="mt-1 text-sm text-muted">national average food share</p>
          </div>
          <div className="bg-paper p-5">
            <p className="text-2xl font-bold tabular-nums">{c.regionLabelsFixed.length}</p>
            <p className="mt-1 text-sm text-muted">
              region labels fixed:{" "}
              {c.regionLabelsFixed.map((l, i) => (
                <span key={l}>
                  {i > 0 && ", "}
                  <code className="rounded bg-wash px-1">&ldquo;{l}&rdquo;</code>
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
