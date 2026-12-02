/**
 * story.ts — the numbers behind the nine story chapters.
 *
 * Every "burden" is worked out per household first (spending ÷ income × 100)
 * and then summarised with the median of the group, as in the chapter specs.
 * Peso amounts are shown per month: the survey's yearly figures ÷ 12.
 */

import { INCOME_CLASS_ORDER, REGIONS, type CleanRow } from "./fies";

/* ------------------------------------------------------------------ */
/* Basics                                                              */
/* ------------------------------------------------------------------ */

const n = (r: CleanRow, col: keyof CleanRow) => (r[col] as number) ?? 0;
export const income = (r: CleanRow) => n(r, "Total Household Income");
export const monthly = (yearly: number) => yearly / 12;
const pctOf = (spend: number, inc: number) => (inc > 0 ? (100 * spend) / inc : 0);

export const foodBurden = (r: CleanRow) => pctOf(n(r, "Total Food Expenditure"), income(r));
export const riceBurden = (r: CleanRow) => pctOf(n(r, "Total Rice Expenditure"), income(r));
export const basicBurden = (r: CleanRow) =>
  pctOf(n(r, "Total Food Expenditure") + n(r, "Housing and water Expenditure"), income(r));
export const beyondBasics = (r: CleanRow) =>
  income(r) - n(r, "Total Food Expenditure") - n(r, "Housing and water Expenditure");
export const familySize = (r: CleanRow) => n(r, "Total Number of Family members");

export function quantile(sortedValues: number[], q: number): number {
  if (!sortedValues.length) return NaN;
  const pos = (sortedValues.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return sortedValues[lo] + (sortedValues[hi] - sortedValues[lo]) * (pos - lo);
}
const sortNums = (xs: number[]) => Float64Array.from(xs).sort() as unknown as number[];
export const median = (xs: number[]) => quantile(sortNums(xs), 0.5);
export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

/* ------------------------------------------------------------------ */
/* Income classes                                                      */
/* ------------------------------------------------------------------ */

/** One solid color per class: red (poorest) through gold to navy (richest). */
export const CLASS_COLORS: Record<string, string> = {
  Poor: "#CE1126",
  "Low-income class": "#E2665A",
  "Lower middle-income class": "#E3A21A",
  "Middle middle-income class": "#B8960B",
  "Upper middle-income class": "#4D74C2",
  "Upper-income class": "#0038A8",
  Rich: "#00205F",
};

/** Spending categories used in chapters 3 and 8. */
export const CATEGORIES: { key: string; name: string; column: keyof CleanRow; color: string }[] = [
  { key: "food", name: "Food", column: "Total Food Expenditure", color: "#FCD116" },
  { key: "housing", name: "Housing & water", column: "Housing and water Expenditure", color: "#0038A8" },
  { key: "transport", name: "Transportation", column: "Transportation Expenditure", color: "#6684C9" },
  { key: "education", name: "Education", column: "Education Expenditure", color: "#CE1126" },
  { key: "health", name: "Healthcare", column: "Medical Care Expenditure", color: "#E58C97" },
  { key: "communication", name: "Communication", column: "Communication Expenditure", color: "#B8960B" },
  { key: "clothing", name: "Clothing", column: "Clothing, Footwear and Other Wear Expenditure", color: "#374151" },
];

export type ClassSummary = {
  cls: string;
  index: number;
  color: string;
  n: number;
  share: number; // % of all households
  income: number; // median monthly income
  food: number; // median monthly food spending
  foodBurden: number;
  riceBurden: number;
  basic: number; // median food + housing & water burden
  beyond: number; // median monthly income left after food, housing & water
  categories: number[]; // median % of income per CATEGORIES entry
  perMember: { education: number; health: number; communication: number }; // median monthly ₱ per member
  education: number; // median monthly education spending
  health: number; // median monthly healthcare spending
};

export function summarize(rows: CleanRow[], total: number, cls: string, index: number): ClassSummary {
  const perMember = (col: keyof CleanRow) => median(rows.map((r) => monthly(n(r, col)) / familySize(r)));
  return {
    cls,
    index,
    color: CLASS_COLORS[cls] ?? "#6B7280",
    n: rows.length,
    share: total ? (100 * rows.length) / total : 0,
    income: monthly(median(rows.map(income))),
    food: monthly(median(rows.map((r) => n(r, "Total Food Expenditure")))),
    foodBurden: median(rows.map(foodBurden)),
    riceBurden: median(rows.map(riceBurden)),
    basic: median(rows.map(basicBurden)),
    beyond: monthly(median(rows.map(beyondBasics))),
    categories: CATEGORIES.map((c) => median(rows.map((r) => pctOf(n(r, c.column), income(r))))),
    perMember: {
      education: perMember("Education Expenditure"),
      health: perMember("Medical Care Expenditure"),
      communication: perMember("Communication Expenditure"),
    },
    education: monthly(median(rows.map((r) => n(r, "Education Expenditure")))),
    health: monthly(median(rows.map((r) => n(r, "Medical Care Expenditure")))),
  };
}

export function rowsByClass(rows: CleanRow[]): Map<string, CleanRow[]> {
  const m = new Map<string, CleanRow[]>(INCOME_CLASS_ORDER.map((c) => [c, []]));
  for (const r of rows) m.get(String(r["Income classification"]))?.push(r);
  return m;
}

/** Summaries for all 7 classes (classes with no households have n = 0). */
export function summarizeClasses(rows: CleanRow[]): ClassSummary[] {
  const byClass = rowsByClass(rows);
  return INCOME_CLASS_ORDER.map((cls, i) => summarize(byClass.get(cls) ?? [], rows.length, cls, i));
}

/* ------------------------------------------------------------------ */
/* Family size, regions, distributions                                 */
/* ------------------------------------------------------------------ */

export const FAMILY_SIZES = ["1", "2", "3", "4", "5", "6+"] as const;
export const familyGroup = (r: CleanRow) => {
  const s = familySize(r);
  return s >= 6 ? "6+" : String(s);
};

export type RegionStat = { code: string; name: string; n: number; median: number };

export function regionFoodBurden(rows: CleanRow[]): RegionStat[] {
  const groups = new Map<string, number[]>([...REGIONS.keys()].map((c) => [c, []]));
  for (const r of rows) groups.get(String(r["Region Code"]))?.push(foodBurden(r));
  return [...REGIONS.entries()].map(([code, [, name]]) => {
    const values = groups.get(code) ?? [];
    return { code, name, n: values.length, median: values.length ? median(values) : NaN };
  });
}

export type BoxStat = { group: string; n: number; p5: number; q1: number; median: number; q3: number; p95: number };

/** Food burden spread by family size; whiskers are the 5th and 95th percentiles. */
export function foodBurdenByFamilySize(rows: CleanRow[]): BoxStat[] {
  const groups = new Map<string, number[]>(FAMILY_SIZES.map((g) => [g, []]));
  for (const r of rows) groups.get(familyGroup(r))!.push(foodBurden(r));
  return FAMILY_SIZES.map((group) => {
    const v = sortNums(groups.get(group)!);
    return {
      group,
      n: v.length,
      p5: quantile(v, 0.05),
      q1: quantile(v, 0.25),
      median: quantile(v, 0.5),
      q3: quantile(v, 0.75),
      p95: quantile(v, 0.95),
    };
  }).filter((b) => b.n > 0);
}

/** Evenly spaced sample for the scatter plot (drawing all 41k dots would be slow and unreadable). */
export function sample<T>(items: T[], max: number): T[] {
  if (items.length <= max) return items;
  const step = items.length / max;
  return Array.from({ length: max }, (_, i) => items[Math.floor(i * step)]);
}

/* ------------------------------------------------------------------ */
/* Explorer: average budget (means, so the parts add up to income)     */
/* ------------------------------------------------------------------ */

export type Budget = {
  n: number;
  income: number;
  rice: number;
  parts: { key: string; name: string; color: string; value: number }[];
  remaining: number;
};

export function averageBudget(rows: CleanRow[]): Budget | null {
  if (!rows.length) return null;
  const avg = (col: keyof CleanRow) => monthly(mean(rows.map((r) => n(r, col))));
  const inc = avg("Total Household Income");
  const parts = CATEGORIES.map((c) => ({ key: c.key, name: c.name, color: c.color, value: avg(c.column) }));
  return {
    n: rows.length,
    income: inc,
    rice: avg("Total Rice Expenditure"),
    parts,
    remaining: inc - parts.reduce((s, p) => s + p.value, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Color scales (solid steps, no gradients)                            */
/* ------------------------------------------------------------------ */

/** Sequential steps from cream through gold to deep red. */
export const HEAT_STEPS = ["#FFF8DC", "#FDE9A0", "#FCD116", "#F4A93A", "#E8743B", "#CE1126", "#8E0C1A"];

/** Fixed bins for the spending heatmap (small categories need fine steps near zero). */
export const HEAT_BINS = [1, 2, 5, 10, 20, 40]; // upper bounds; last step is 40%+

export function heatStep(value: number, bins: number[] = HEAT_BINS): number {
  const i = bins.findIndex((b) => value < b);
  return i === -1 ? bins.length : i;
}

/** Five equal-width bins between the lowest and highest value (for the map). */
export function equalBins(values: number[], steps = 5): number[] {
  const finite = values.filter(Number.isFinite);
  if (!finite.length) return [];
  const lo = Math.floor(Math.min(...finite));
  const hi = Math.ceil(Math.max(...finite));
  const width = Math.max(1, (hi - lo) / steps);
  return Array.from({ length: steps - 1 }, (_, i) => Math.round((lo + width * (i + 1)) * 10) / 10);
}

/* ------------------------------------------------------------------ */
/* Chapters                                                            */
/* ------------------------------------------------------------------ */

export const CHAPTERS = [
  {
    title: "Same Country, Different Realities",
    dek: "How much of every ₱100 goes to food",
    method:
      "Divide each household's Total Food Expenditure by its Total Household Income and multiply by 100. Each class shows the median of those percentages; the rest of the ₱100 is everything else.",
  },
  {
    title: "The Economic Divide",
    dek: "How households spread across the seven income classes",
    method:
      "Divide the number of households in each income classification by the total number of households and multiply by 100. Separately, take the median Total Household Income of each class (shown per month: yearly ÷ 12).",
  },
  {
    title: "Where Does the Money Go?",
    dek: "Seven spending categories, side by side",
    method:
      "For each category, divide each household's spending by its Total Household Income and multiply by 100. Each cell is the class median for that category; categories are summarised independently, so a row does not add up to 100%.",
  },
  {
    title: "The Price of Survival",
    dek: "Food and rice as a burden on income",
    method:
      "Food burden = Total Food Expenditure ÷ Total Household Income × 100. Rice burden = Total Rice Expenditure ÷ Total Household Income × 100. Absolute food spending is the median Total Food Expenditure per class (per month).",
  },
  {
    title: "Beyond Basic Necessities",
    dek: "What is left after food, housing and water",
    method:
      "Basic necessities burden = (Total Food Expenditure + Housing and water Expenditure) ÷ Total Household Income × 100. Income beyond these expenses = Total Household Income − food − housing and water, shown as the class median per month.",
  },
  {
    title: "The Inequality of Opportunity",
    dek: "Education, healthcare and communication per family member",
    method:
      "Divide each household's education, medical care and communication spending by its Total Number of Family members. Each bar is the class median of those per-member amounts (per month).",
  },
  {
    title: "One Country, Unequal Realities",
    dek: "Food burden across the 17 regions",
    method:
      "Each region's color is the median of household food burdens (Total Food Expenditure ÷ Total Household Income × 100) for the households matching the filters. The box plot shows food burden by family size: the box spans the 25th–75th percentiles, the line is the median, and whiskers reach the 5th and 95th percentiles.",
  },
  {
    title: "Where Does Your Peso Go?",
    dek: "Explore a typical household budget",
    method:
      "For the households matching your selection, take the average (mean) of income and of each spending category, per month. Averages are used here so the parts add up to the total; “Everything else” is income minus the seven categories shown, and includes other spending and savings. Rice is part of food.",
  },
  {
    title: "Moving Forward",
    dek: "Six measures, one picture",
    method:
      "Median monthly income, education and healthcare spending per class, plus the class medians of household food burden, rice burden and basic necessities burden.",
  },
] as const;

export const CHAPTER_COUNT = CHAPTERS.length;
