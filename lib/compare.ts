/**
 * compare.ts — the same measures computed on the raw upload and on the
 * cleaned data, so the dashboard can show what cleaning changed.
 */

import { RAW, regionCode, type CleanRow, type RawRow } from "./fies";
import { shortRegion } from "./aggregate";

const toNum = (v: string | undefined) => Number(String(v ?? "").replaceAll(",", ""));

export type RegionComparison = {
  code: string;
  region: string; // cleaned label
  rawLabel: string; // label exactly as it appears in the raw file
  raw: number; // avg food share, raw
  clean: number; // avg food share, cleaned
  rawRank: number;
  cleanRank: number;
};

export type HistogramBin = { bin: string; raw: number; clean: number };

/** Label of the histogram bin holding households that spend 100%+ of income on food. */
export const OVERFLOW_BIN = "100%+";

export type Comparison = {
  regions: RegionComparison[];
  histogram: HistogramBin[];
  rawMaxFoodShare: number;
  rawOver100: number;
  education: { raw: number; clean: number };
  regionLabelsFixed: string[];
  avgFoodShare: { raw: number; clean: number };
};

function rank<T>(items: T[], value: (t: T) => number): Map<T, number> {
  const sorted = [...items].sort((a, b) => value(b) - value(a));
  return new Map(sorted.map((t, i) => [t, i + 1]));
}

export function compareRawVsClean(raw: RawRow[], clean: CleanRow[]): Comparison {
  // --- Raw measures (as a chart built straight on the raw file would compute them)
  const rawByCode = new Map<string, { label: string; sum: number; count: number }>();
  const rawShares: number[] = [];
  const rawEducation = new Set<string>();

  for (const r of raw) {
    const income = toNum(r[RAW.income]);
    const food = toNum(r[RAW.food]);
    if (!(income > 0) || !Number.isFinite(food)) continue;
    const share = food / income;
    rawShares.push(share);
    rawEducation.add(r[RAW.education] ?? "");
    const label = r[RAW.region] ?? "";
    const code = regionCode(label);
    const g = rawByCode.get(code) ?? { label, sum: 0, count: 0 };
    g.sum += share;
    g.count++;
    rawByCode.set(code, g);
  }

  // --- Clean measures
  const cleanByCode = new Map<string, { label: string; sum: number; count: number }>();
  const cleanShares: number[] = [];
  const cleanEducation = new Set<string>();
  for (const r of clean) {
    const label = r["Region"] as string;
    const code = regionCode(label);
    const share = r["Food Share"] as number;
    cleanShares.push(share);
    if (r["Head Educational Attainment"]) cleanEducation.add(r["Head Educational Attainment"] as string);
    const g = cleanByCode.get(code) ?? { label, sum: 0, count: 0 };
    g.sum += share;
    g.count++;
    cleanByCode.set(code, g);
  }

  const base = [...cleanByCode.entries()].map(([code, c]) => {
    const r = rawByCode.get(code);
    return {
      code,
      region: shortRegion(c.label),
      rawLabel: r?.label ?? c.label,
      raw: r ? r.sum / r.count : 0,
      clean: c.sum / c.count,
    };
  });
  const rawRanks = rank(base, (x) => x.raw);
  const cleanRanks = rank(base, (x) => x.clean);
  const regions: RegionComparison[] = base
    .map((x) => ({ ...x, rawRank: rawRanks.get(x)!, cleanRank: cleanRanks.get(x)! }))
    .sort((a, b) => a.cleanRank - b.cleanRank);

  // --- Food share histogram, 10-point bins plus one overflow bin
  const bins: HistogramBin[] = Array.from({ length: 10 }, (_, i) => ({
    bin: `${i * 10}–${i * 10 + 10}%`,
    raw: 0,
    clean: 0,
  }));
  bins.push({ bin: OVERFLOW_BIN, raw: 0, clean: 0 });
  const binIndex = (share: number) => Math.min(Math.floor(share * 10), 10);
  for (const v of rawShares) bins[binIndex(v)].raw++;
  for (const v of cleanShares) bins[binIndex(v)].clean++;

  const cleanLabels = new Set([...cleanByCode.values()].map((g) => g.label));
  const regionLabelsFixed = [...rawByCode.values()]
    .map((g) => g.label)
    .filter((label) => !cleanLabels.has(label));

  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

  return {
    regions,
    histogram: bins,
    rawMaxFoodShare: rawShares.reduce((m, v) => Math.max(m, v), 0),
    rawOver100: rawShares.filter((v) => v >= 1).length,
    education: { raw: rawEducation.size, clean: cleanEducation.size },
    regionLabelsFixed,
    avgFoodShare: { raw: avg(rawShares), clean: avg(cleanShares) },
  };
}
