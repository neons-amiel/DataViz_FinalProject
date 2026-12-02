/**
 * aggregate.ts — turns cleaned rows into small, chart-ready summaries.
 *
 * Monthly income (yearly ÷ 12) and food share (food ÷ income) are worked out
 * here, at chart time; they are not columns of the cleaned dataset.
 * Food share uses medians, so a few extreme households can't skew a group.
 */

import {
  EDUCATION_ORDER,
  INCOME_CLASS_ORDER,
  REGIONS,
  groupEducation,
  type CleanRow,
  type IslandGroup,
} from "./fies";

const num = (r: CleanRow, col: keyof CleanRow) => (r[col] as number) ?? 0;

export const monthlyIncome = (r: CleanRow) => num(r, "Total Household Income") / 12;
export const foodShare = (r: CleanRow) => {
  const income = num(r, "Total Household Income");
  return income > 0 ? num(r, "Total Food Expenditure") / income : 0;
};

/* ------------------------------------------------------------------ */
/* Filters                                                             */
/* ------------------------------------------------------------------ */

export const INCOME_SLIDER_MAX = 200_000; // ₱/month; the top of the slider means "and above"
export const AGE_SLIDER_MIN = 9;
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
    const m = monthlyIncome(r);
    if (m < incMin || (!noIncomeCap && m > incMax)) return false;
    const age = num(r, "Household Head Age");
    return age >= ageMin && age <= ageMax;
  });
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function groupBy(rows: CleanRow[], key: (r: CleanRow) => string) {
  const groups = new Map<string, CleanRow[]>();
  for (const r of rows) {
    const k = key(r);
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }
  return groups;
}

/** Short chart label for a region: long official names fall back to the code. */
export function regionLabel(code: string): string {
  const name = REGIONS.get(code)?.[1] ?? code;
  return name.length > 22 ? code : name;
}

/* ------------------------------------------------------------------ */
/* Summaries                                                           */
/* ------------------------------------------------------------------ */

export function kpis(rows: CleanRow[]) {
  return {
    households: rows.length,
    medianIncome: median(rows.map(monthlyIncome)),
    medianFoodShare: median(rows.map(foodShare)),
    poorShare: rows.length
      ? rows.filter((r) => r["Income classification"] === "Poor").length / rows.length
      : 0,
  };
}

/** Engel's law: median food share for each PSA income class. */
export function foodShareByClass(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(r["Income classification"]));
  return INCOME_CLASS_ORDER.map((cls) => {
    const g = groups.get(cls) ?? [];
    return { cls, foodShare: median(g.map(foodShare)), households: g.length };
  });
}

export function householdsByClass(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(r["Income classification"]));
  return INCOME_CLASS_ORDER.map((cls) => ({ cls, households: groups.get(cls)?.length ?? 0 }));
}

export const SPENDING_CATEGORIES: { key: string; columns: (keyof CleanRow)[] }[] = [
  { key: "Food", columns: ["Total Food Expenditure"] },
  { key: "Housing & water", columns: ["Housing and water Expenditure"] },
  { key: "Transport", columns: ["Transportation Expenditure"] },
  { key: "Education", columns: ["Education Expenditure"] },
  { key: "Medical", columns: ["Medical Care Expenditure"] },
  { key: "Communication", columns: ["Communication Expenditure"] },
  { key: "Clothing", columns: ["Clothing, Footwear and Other Wear Expenditure"] },
  { key: "Alcohol & tobacco", columns: ["Alcoholic Beverages Expenditure", "Tobacco Expenditure"] },
  {
    key: "Other",
    columns: ["Miscellaneous Goods and Services Expenditure", "Special Occasions Expenditure"],
  },
];

/** Share of total spending going to each category, per income class. */
export function spendingMixByClass(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(r["Income classification"]));
  return INCOME_CLASS_ORDER.map((cls) => {
    const g = groups.get(cls) ?? [];
    const totals: Record<string, number> = {};
    let all = 0;
    for (const { key, columns } of SPENDING_CATEGORIES) {
      const t = g.reduce((sum, r) => sum + columns.reduce((x, c) => x + num(r, c), 0), 0);
      totals[key] = t;
      all += t;
    }
    const shares: Record<string, number | string> = { cls };
    for (const { key } of SPENDING_CATEGORIES) shares[key] = all ? totals[key] / all : 0;
    return shares;
  });
}

/** Median monthly income and median food share for every household-head age. */
export function byHeadAge(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(Math.min(Math.max(num(r, "Household Head Age"), 15), 90)));
  return [...groups.entries()]
    .map(([age, g]) => {
      const a = Number(age);
      return {
        age: a,
        label: a >= 90 ? "90+" : a <= 15 ? "≤15" : age,
        medianIncome: median(g.map(monthlyIncome)),
        foodShare: median(g.map(foodShare)),
        households: g.length,
      };
    })
    .sort((a, b) => a.age - b.age);
}

export function incomeByRegion(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => String(r["Region Code"]));
  return [...groups.entries()]
    .map(([code, g]) => ({
      region: regionLabel(code),
      name: String(g[0]["Region Name"]),
      island: g[0]["Island Group"] as IslandGroup,
      medianIncome: median(g.map(monthlyIncome)),
      households: g.length,
    }))
    .sort((a, b) => b.medianIncome - a.medianIncome);
}

/** Median monthly income by the head's education, grouped into 9 levels for display. */
export function incomeByEducation(rows: CleanRow[]) {
  const groups = groupBy(rows, (r) => groupEducation(String(r["Household Head Highest Grade Completed"] ?? "")) ?? "");
  return EDUCATION_ORDER.map((level) => {
    const g = groups.get(level) ?? [];
    return { level, medianIncome: median(g.map(monthlyIncome)), households: g.length };
  });
}
