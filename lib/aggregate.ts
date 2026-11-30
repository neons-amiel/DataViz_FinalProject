/**
 * aggregate.ts — turns cleaned rows into small, chart-ready summaries.
 */

import {
  EDUCATION_ORDER,
  INCOME_BRACKET_ORDER,
  ISLAND_GROUPS,
  regionCode,
  type CleanRow,
  type IslandGroup,
} from "./fies";

const n = (r: CleanRow, col: keyof CleanRow) => (r[col] as number) ?? 0;
const s = (r: CleanRow, col: keyof CleanRow) => (r[col] as string) ?? "";

/* ------------------------------------------------------------------ */
/* Filters                                                             */
/* ------------------------------------------------------------------ */

export const INCOME_SLIDER_MAX = 200_000; // ₱/month; the top of the slider means "and above"
export const AGE_SLIDER_MIN = 15;
export const AGE_SLIDER_MAX = 99;

export type Filters = {
  island: IslandGroup | "All";
  income: [number, number]; // monthly ₱
  age: [number, number];
};

export const DEFAULT_FILTERS: Filters = {
  island: "All",
  income: [0, INCOME_SLIDER_MAX],
  age: [AGE_SLIDER_MIN, AGE_SLIDER_MAX],
};

export function applyFilters(rows: CleanRow[], f: Filters): CleanRow[] {
  const [incMin, incMax] = f.income;
  const [ageMin, ageMax] = f.age;
  const noIncomeCap = incMax >= INCOME_SLIDER_MAX;
  return rows.filter((r) => {
    if (f.island !== "All" && r["Island Group"] !== f.island) return false;
    const m = n(r, "Monthly Household Income");
    if (m < incMin || (!noIncomeCap && m > incMax)) return false;
    const age = n(r, "Household Head Age");
    return age >= ageMin && age <= ageMax;
  });
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function groupBy<K extends string>(rows: CleanRow[], key: (r: CleanRow) => K) {
  const groups = new Map<K, CleanRow[]>();
  for (const r of rows) {
    const k = key(r);
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }
  return groups;
}

const mean = (rows: CleanRow[], col: keyof CleanRow) =>
  rows.length ? rows.reduce((sum, r) => sum + n(r, col), 0) / rows.length : 0;

/** "IVA - CALABARZON" → "CALABARZON", "NCR" → "NCR". */
export function shortRegion(region: string): string {
  const parts = region.split(" - ");
  return (parts[1] ?? parts[0]).trim();
}

/* ------------------------------------------------------------------ */
/* Summaries                                                           */
/* ------------------------------------------------------------------ */

export function kpis(rows: CleanRow[]) {
  return {
    households: rows.length,
    medianIncome: median(rows.map((r) => n(r, "Monthly Household Income"))),
    avgFoodShare: mean(rows, "Food Share"),
    agriShare: rows.length
      ? rows.filter((r) => r["Agricultural Household Indicator"] === "Agricultural").length /
        rows.length
      : 0,
  };
}

/** Engel's law: average food share for each monthly income bracket. */
export function foodShareByBracket(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => s(r, "Income Bracket"));
  return INCOME_BRACKET_ORDER.map((bracket) => {
    const g = groups.get(bracket) ?? [];
    return { bracket, foodShare: mean(g, "Food Share"), households: g.length };
  });
}

export function incomeByRegion(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => s(r, "Region"));
  return [...groups.entries()]
    .map(([region, g]) => ({
      region: shortRegion(region),
      island: g[0]["Island Group"] as IslandGroup,
      medianIncome: median(g.map((r) => n(r, "Monthly Household Income"))),
      foodShare: mean(g, "Food Share"),
      households: g.length,
    }))
    .sort((a, b) => b.medianIncome - a.medianIncome);
}

export const SPENDING_CATEGORIES: { key: string; columns: (keyof CleanRow)[] }[] = [
  { key: "Food", columns: ["Total Food Expenditure"] },
  { key: "Housing & water", columns: ["Housing and water Expenditure"] },
  { key: "Transport", columns: ["Transportation Expenditure"] },
  { key: "Education", columns: ["Education Expenditure"] },
  { key: "Medical", columns: ["Medical Care Expenditure"] },
  { key: "Communication", columns: ["Communication Expenditure"] },
  { key: "Clothing", columns: ["Clothing, Footwear and Other Wear Expenditure"] },
  {
    key: "Alcohol & tobacco",
    columns: ["Alcoholic Beverages Expenditure", "Tobacco Expenditure"],
  },
  {
    key: "Other",
    columns: [
      "Miscellaneous Goods and Services Expenditure",
      "Special Occasions Expenditure",
    ],
  },
];

/** Share of total spending going to each category, per income bracket. */
export function spendingMixByBracket(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => s(r, "Income Bracket"));
  return INCOME_BRACKET_ORDER.map((bracket) => {
    const g = groups.get(bracket) ?? [];
    const totals: Record<string, number> = {};
    let all = 0;
    for (const { key, columns } of SPENDING_CATEGORIES) {
      const t = g.reduce((sum, r) => sum + columns.reduce((x, c) => x + n(r, c), 0), 0);
      totals[key] = t;
      all += t;
    }
    const shares: Record<string, number | string> = { bracket };
    for (const { key } of SPENDING_CATEGORIES) shares[key] = all ? totals[key] / all : 0;
    return shares;
  });
}

/** Median monthly income and average food share for every household-head age. */
export function byHeadAge(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(Math.min(n(r, "Household Head Age"), 90)));
  return [...groups.entries()]
    .map(([age, g]) => ({
      age: Number(age),
      label: Number(age) >= 90 ? "90+" : age,
      medianIncome: median(g.map((r) => n(r, "Monthly Household Income"))),
      foodShare: mean(g, "Food Share"),
      households: g.length,
    }))
    .sort((a, b) => a.age - b.age);
}

export function incomeByEducation(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => s(r, "Head Educational Attainment"));
  return EDUCATION_ORDER.map((level) => {
    const g = groups.get(level) ?? [];
    return {
      level,
      medianIncome: median(g.map((r) => n(r, "Monthly Household Income"))),
      households: g.length,
    };
  });
}

export { ISLAND_GROUPS, regionCode };
