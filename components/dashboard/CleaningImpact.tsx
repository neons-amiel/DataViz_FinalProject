"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, CircleCheck } from "lucide-react";
import ChartCard from "./ChartCard";
import { TOOLTIP } from "./tooltip";
import type { Comparison, OccupationCount } from "@/lib/compare";
import type { RemovalBreakdown } from "@/lib/cleanFIES";
import { ISLAND_COLORS, PH, count, shortClass } from "@/lib/format";

type Props = { comparison: Comparison; removed: RemovalBreakdown };

const axis = { fontSize: 12, fill: PH.muted };

function OccupationList({ title, items }: { title: string; items: OccupationCount[] }) {
  const max = Math.max(...items.map((i) => i.households), 1);
  return (
    <div>
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <ul className="space-y-2.5">
        {items.map((i) => (
          <li key={i.occupation}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className={`truncate ${i.changed ? "font-semibold" : ""}`} title={i.occupation}>
                {i.occupation === "NA" ? "“NA”" : i.occupation}
              </span>
              <span className="shrink-0 tabular-nums text-muted">{count(i.households)}</span>
            </div>
            <div className="mt-1 h-2 rounded bg-wash">
              <div
                className="h-2 rounded"
                style={{
                  width: `${(i.households / max) * 100}%`,
                  background: i.changed ? (i.occupation === "NA" ? PH.red : PH.blue) : PH.raw,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CleaningImpact({ comparison: c, removed }: Props) {
  const fixedLabels = c.regionLabels.filter((r) => r.change !== "No change").length;
  const rowsRemoved = removed.reduce((s, r) => s + r.count, 0);
  const columnsRemoved = c.removedColumnGroups.reduce((s, g) => s + g.columns.length, 0);

  const tiles = [
    { value: `${count(c.rows.raw)} → ${count(c.rows.clean)}`, label: rowsRemoved ? `households (${count(rowsRemoved)} removed)` : "households — every record passed the checks" },
    { value: `${c.columns.raw} → ${c.columns.clean}`, label: "columns — out-of-scope fields dropped, new fields added" },
    { value: `${fixedLabels} of ${c.regionLabels.length}`, label: "region labels standardised" },
    { value: count(c.relabelledOccupations), label: "“NA” occupations relabelled “Unemployed”" },
  ];

  return (
    <section className="border-b border-line bg-wash">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <h2 className="text-2xl font-bold tracking-tight">From raw survey file to analysis-ready table</h2>
        <p className="mt-3 max-w-3xl text-muted">
          The cleaning doesn&rsquo;t change anyone&rsquo;s income or spending. It makes the file
          consistent and readable: standard region names, PSA income classes, explicit labels and
          only the columns the analysis needs.
        </p>

        {/* Summary tiles */}
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
          {tiles.map((t) => (
            <div key={t.label} className="bg-paper p-5">
              <p className="text-2xl font-bold tabular-nums">{t.value}</p>
              <p className="mt-1 text-sm text-muted">{t.label}</p>
            </div>
          ))}
        </div>

        {/* Region labels */}
        <ChartCard
          className="mt-6"
          title="Region labels: before and after"
          subtitle="The raw Region text is split into a code, then joined to PSA's region list for a clean name and island group"
          insight="Without this, a map or region chart would show “Zasmboanga”, treat “ ARMM” (with a leading space) as its own label, and mix codes with full names."
        >
          <div className="overflow-x-auto px-2">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-muted">
                  <th className="px-2 py-2 font-medium">Raw label</th>
                  <th className="px-2 py-2" />
                  <th className="px-2 py-2 font-medium">Code</th>
                  <th className="px-2 py-2 font-medium">Region name</th>
                  <th className="px-2 py-2 font-medium">Island group</th>
                  <th className="px-2 py-2 font-medium">Change</th>
                </tr>
              </thead>
              <tbody>
                {c.regionLabels.map((r) => {
                  const changed = r.change !== "No change";
                  return (
                    <tr key={r.raw} className={`border-t border-line ${changed ? "bg-wash" : ""}`}>
                      <td className="px-2 py-1.5">
                        <code className="whitespace-pre rounded bg-paper px-1 text-xs">&ldquo;{r.raw}&rdquo;</code>
                      </td>
                      <td className="px-1 py-1.5 text-muted">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </td>
                      <td className="px-2 py-1.5 font-medium">{r.code}</td>
                      <td className="px-2 py-1.5">{r.name}</td>
                      <td className="px-2 py-1.5">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5" style={{ background: ISLAND_COLORS[r.island] ?? PH.raw }} />
                          {r.island}
                        </span>
                      </td>
                      <td className={`px-2 py-1.5 ${changed ? "font-semibold text-ph-red" : "text-muted"}`}>
                        {r.change}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ChartCard>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Income classes */}
          <ChartCard
            title="New field: PSA income classification"
            subtitle="Households in each class, from yearly income and PSA's thresholds"
            insight="The raw file only has a peso amount. Joining PSA's income thresholds turns it into seven classes that every dashboard can group by."
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={c.incomeClasses} margin={{ left: 8, right: 16, top: 20, bottom: 4 }}>
                <CartesianGrid vertical={false} stroke={PH.grid} />
                <XAxis dataKey="cls" tick={axis} interval={0} tickFormatter={shortClass} />
                <YAxis tick={axis} tickFormatter={(v) => count(Number(v))} width={56} />
                <Tooltip {...TOOLTIP} formatter={(v) => count(Number(v))} labelFormatter={(l) => String(l)} />
                <Bar dataKey="households" name="Households" fill={PH.blue}>
                  <LabelList dataKey="households" position="top" formatter={(v) => count(Number(v))} style={{ fontSize: 11, fill: PH.ink }} />
                  {c.incomeClasses.map((d) => (
                    <Cell key={d.cls} fill={d.cls === "Poor" ? PH.red : PH.blue} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Occupations */}
          <ChartCard
            title="Missing occupation made explicit"
            subtitle="Most common household-head occupations"
            insight={
              <>
                In the raw file the largest &ldquo;occupation&rdquo; was literally &ldquo;NA&rdquo; —{" "}
                {count(c.relabelledOccupations)} heads with no job. It now reads &ldquo;Unemployed&rdquo;
                instead of looking like missing data.
              </>
            }
          >
            <div className="grid gap-6 px-2 sm:grid-cols-2">
              <OccupationList title="Raw" items={c.topOccupationsRaw} />
              <OccupationList title="Cleaned" items={c.topOccupationsClean} />
            </div>
          </ChartCard>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Removed columns */}
          <ChartCard
            title={`${columnsRemoved} columns removed`}
            subtitle="Dropped because they are outside an income-and-spending study"
          >
            <div className="space-y-5 px-2">
              {c.removedColumnGroups.map((g) => (
                <div key={g.group}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-semibold">{g.group}</p>
                    <p className="text-sm tabular-nums text-muted">{g.columns.length}</p>
                  </div>
                  <p className="text-sm text-muted">{g.reason}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {g.columns.map((col) => (
                      <span key={col} className="rounded border border-line bg-paper px-2 py-0.5 text-xs">
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>

          {/* Validation checks */}
          <ChartCard
            title="Row checks"
            subtitle="Records are removed only if they fail one of these"
            insight={
              rowsRemoved === 0
                ? "Every household in this file passed — the cleaning keeps all records."
                : `${count(rowsRemoved)} households failed a check and were removed.`
            }
          >
            <ul className="space-y-3 px-2">
              {removed.map((r) => (
                <li key={r.rule} className="flex items-center gap-3 text-sm">
                  <CircleCheck
                    className={`h-5 w-5 shrink-0 ${r.count ? "text-ph-red" : "text-ph-blue"}`}
                    strokeWidth={1.75}
                  />
                  <span className="flex-1">{r.rule}</span>
                  <span className="tabular-nums text-muted">
                    {r.count ? `${count(r.count)} removed` : "0 removed"}
                  </span>
                </li>
              ))}
            </ul>
          </ChartCard>
        </div>
      </div>
    </section>
  );
}
