"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Brush,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Home, Wallet, Utensils, Users, RotateCcw } from "lucide-react";
import ChartCard from "./ChartCard";
import { TOOLTIP, MixTooltip } from "./tooltip";
import RangeSlider from "./RangeSlider";
import type { CleanRow } from "@/lib/fies";
import { ISLAND_GROUPS } from "@/lib/fies";
import {
  AGE_SLIDER_MAX,
  AGE_SLIDER_MIN,
  DEFAULT_FILTERS,
  INCOME_SLIDER_MAX,
  SPENDING_CATEGORIES,
  applyFilters,
  byHeadAge,
  foodShareByClass,
  incomeByEducation,
  incomeByRegion,
  kpis,
  spendingMixByClass,
  type Filters,
} from "@/lib/aggregate";
import { ISLAND_COLORS, PH, SPENDING_COLORS, count, peso, pesoShort, pct, shortClass } from "@/lib/format";

const axis = { fontSize: 12, fill: PH.muted };

export default function Dashboard({ rows }: { rows: CleanRow[] }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const deferred = useDeferredValue(filters);
  const stale = deferred !== filters;

  const view = useMemo(() => {
    const f = applyFilters(rows, deferred);
    return {
      kpi: kpis(f),
      engel: foodShareByClass(f),
      regions: incomeByRegion(f),
      mix: spendingMixByClass(f),
      age: byHeadAge(f),
      education: incomeByEducation(f),
    };
  }, [rows, deferred]);

  const isDefault =
    filters.island === "All" &&
    filters.income[0] === DEFAULT_FILTERS.income[0] &&
    filters.income[1] === DEFAULT_FILTERS.income[1] &&
    filters.age[0] === DEFAULT_FILTERS.age[0] &&
    filters.age[1] === DEFAULT_FILTERS.age[1];

  const engelValid = view.engel.filter((b) => b.households > 0);
  const poorest = engelValid[0];
  const richest = engelValid[engelValid.length - 1];

  return (
    <section>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <p className="max-w-3xl text-muted">
          Filter by island group, monthly income and the household head&rsquo;s age. Every chart
          updates together.
        </p>

        {/* Filters */}
        <div className="z-10 mt-6 md:sticky md:top-0 rounded-lg border border-line bg-paper p-5">
          <div className="grid gap-6 md:grid-cols-[auto_1fr_1fr_auto] md:items-end">
            <div>
              <span className="mb-2 block text-sm font-medium">Island group</span>
              <div className="flex overflow-hidden rounded-md border border-line">
                {(["All", ...ISLAND_GROUPS] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, island: g }))}
                    className={`border-r border-line px-3 py-1.5 text-sm font-medium last:border-r-0 ${
                      filters.island === g ? "bg-ph-blue text-white" : "bg-paper text-ink hover:bg-wash"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <RangeSlider
              label="Monthly household income"
              min={0}
              max={INCOME_SLIDER_MAX}
              step={1000}
              value={filters.income}
              onChange={(income) => setFilters((f) => ({ ...f, income }))}
              format={(v) => (v >= INCOME_SLIDER_MAX ? `${pesoShort(v)}+` : pesoShort(v))}
            />
            <RangeSlider
              label="Household head age"
              min={AGE_SLIDER_MIN}
              max={AGE_SLIDER_MAX}
              step={1}
              value={filters.age}
              onChange={(age) => setFilters((f) => ({ ...f, age }))}
              format={(v) => String(v)}
            />
            <button
              type="button"
              disabled={isDefault}
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="flex items-center justify-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm font-medium hover:border-ph-blue disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        <div className={`transition-opacity ${stale ? "opacity-60" : ""}`}>
          {/* KPIs */}
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-4">
            {[
              { icon: Home, label: "Households", value: count(view.kpi.households) },
              { icon: Wallet, label: "Median monthly income", value: peso(view.kpi.medianIncome) },
              { icon: Utensils, label: "Median food share", value: pct(view.kpi.medianFoodShare) },
              { icon: Users, label: "Poor households (PSA class)", value: pct(view.kpi.poorShare) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-paper p-5">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Icon className="h-4 w-4 text-ph-blue" strokeWidth={1.75} />
                  {label}
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
              </div>
            ))}
          </div>

          {view.kpi.households === 0 ? (
            <p className="mt-6 rounded-lg border border-line p-10 text-center text-muted">
              No households match these filters.
            </p>
          ) : (
            <>
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Engel's law */}
                <ChartCard
                  title="The poorer the household, the more goes to food"
                  subtitle="Median share of income spent on food, by PSA income class"
                  insight={
                    poorest && richest && poorest !== richest ? (
                      <>
                        A typical {shortClass(poorest.cls).toLowerCase()} household spends{" "}
                        <strong className="text-ink">{pct(poorest.foodShare, 0)}</strong> of income
                        on food; a typical {shortClass(richest.cls).toLowerCase()} household spends{" "}
                        <strong className="text-ink">{pct(richest.foodShare, 0)}</strong> — Engel&rsquo;s
                        law in Philippine data.
                      </>
                    ) : undefined
                  }
                >
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={view.engel} margin={{ left: 8, right: 16, top: 16, bottom: 4 }}>
                      <CartesianGrid vertical={false} stroke={PH.grid} />
                      <XAxis dataKey="cls" tick={axis} interval={0} tickFormatter={shortClass} />
                      <YAxis tick={axis} tickFormatter={(v) => pct(Number(v), 0)} width={48} />
                      <Tooltip {...TOOLTIP} formatter={(v) => pct(Number(v))} labelFormatter={(l) => String(l)} />
                      <ReferenceLine
                        y={view.kpi.medianFoodShare}
                        stroke={PH.red}
                        strokeDasharray="4 4"
                        label={{ value: "Overall median", position: "insideTopRight", fontSize: 11, fill: PH.red }}
                      />
                      <Bar dataKey="foodShare" name="Food share" fill={PH.blue} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                {/* Spending mix */}
                <ChartCard
                  title="Where the money goes"
                  subtitle="Share of total spending by category, per PSA income class"
                  insight="As income rises, food shrinks as a share of spending while transport, education and housing grow."
                >
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={view.mix} margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
                      <CartesianGrid vertical={false} stroke={PH.grid} />
                      <XAxis dataKey="cls" tick={axis} interval={0} tickFormatter={shortClass} />
                      <YAxis
                        tick={axis}
                        tickFormatter={(v) => pct(Number(v), 0)}
                        domain={[0, 1]}
                        width={48}
                      />
                      <Tooltip wrapperStyle={TOOLTIP.wrapperStyle} content={(p) => <MixTooltip active={p.active} payload={p.payload} label={p.label} />} />
                      <Legend
                        wrapperStyle={{ fontSize: 12 }}
                        iconSize={10}
                        formatter={(v) => <span style={{ color: PH.ink }}>{v}</span>}
                      />
                      {SPENDING_CATEGORIES.map(({ key }) => (
                        <Bar key={key} dataKey={key} stackId="mix" fill={SPENDING_COLORS[key]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              {/* Age line with brush slider */}
              <ChartCard
                className="mt-6"
                title="Income and food share across the household head's life"
                subtitle="Median monthly income and median food share by age of household head — drag the slider below the chart to zoom into an age range"
                insight="Thin age groups (very young or very old heads) have few households, so their lines are noisier."
              >
                <ResponsiveContainer width="100%" height={340}>
                  <LineChart key={view.age.length} data={view.age} margin={{ left: 8, right: 8, top: 8, bottom: 4 }}>
                    <CartesianGrid vertical={false} stroke={PH.grid} />
                    <XAxis dataKey="label" tick={axis} minTickGap={16} />
                    <YAxis
                      yAxisId="income"
                      tick={axis}
                      tickFormatter={(v) => pesoShort(Number(v))}
                      width={64}
                    />
                    <YAxis
                      yAxisId="food"
                      orientation="right"
                      tick={axis}
                      tickFormatter={(v) => pct(Number(v), 0)}
                      width={48}
                    />
                    <Tooltip
                      {...TOOLTIP}
                      labelFormatter={(l) => `Head age ${l}`}
                      formatter={(v, name) =>
                        name === "Food share" ? pct(Number(v)) : peso(Number(v))
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line
                      yAxisId="income"
                      type="monotone"
                      dataKey="medianIncome"
                      name="Median monthly income"
                      stroke={PH.blue}
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      yAxisId="food"
                      type="monotone"
                      dataKey="foodShare"
                      name="Food share"
                      stroke={PH.red}
                      strokeWidth={2}
                      dot={false}
                    />
                    <Brush dataKey="label" height={28} stroke={PH.blue} travellerWidth={10} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Regions */}
                <ChartCard
                  title="Median monthly income by region"
                  subtitle="Colored by island group"
                >
                  <div className="mb-2 flex gap-4 px-2 text-xs text-muted">
                    {ISLAND_GROUPS.map((g) => (
                      <span key={g} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5" style={{ background: ISLAND_COLORS[g] }} />
                        {g}
                      </span>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={Math.max(220, view.regions.length * 26)}>
                    <BarChart
                      data={view.regions}
                      layout="vertical"
                      margin={{ left: 8, right: 24, top: 4, bottom: 4 }}
                    >
                      <CartesianGrid horizontal={false} stroke={PH.grid} />
                      <XAxis type="number" tick={axis} tickFormatter={(v) => pesoShort(Number(v))} />
                      <YAxis type="category" dataKey="region" tick={axis} width={140} interval={0} />
                      <Tooltip
                        {...TOOLTIP}
                        formatter={(v) => peso(Number(v))}
                        labelFormatter={(l) => view.regions.find((r) => r.region === l)?.name ?? String(l)}
                      />
                      <Bar dataKey="medianIncome" name="Median monthly income" barSize={14}>
                        {view.regions.map((r) => (
                          <Cell key={r.region} fill={ISLAND_COLORS[r.island]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>

                {/* Education */}
                <ChartCard
                  title="Median monthly income by head's education"
                  subtitle="The 46 survey values grouped into 9 levels for this chart"
                >
                  <ResponsiveContainer width="100%" height={Math.max(220, view.regions.length * 26)}>
                    <BarChart
                      data={view.education}
                      layout="vertical"
                      margin={{ left: 8, right: 24, top: 4, bottom: 4 }}
                    >
                      <CartesianGrid horizontal={false} stroke={PH.grid} />
                      <XAxis type="number" tick={axis} tickFormatter={(v) => pesoShort(Number(v))} />
                      <YAxis type="category" dataKey="level" tick={axis} width={170} interval={0} />
                      <Tooltip {...TOOLTIP} formatter={(v) => peso(Number(v))} />
                      <Bar dataKey="medianIncome" name="Median monthly income" fill={PH.blue} barSize={16} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
