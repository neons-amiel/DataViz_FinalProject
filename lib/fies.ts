/**
 * fies.ts — column names, lookup tables and category orders for the
 * Family Income and Expenditure Survey (FIES) dataset.
 */

/** A row exactly as Papa Parse reads it from the raw CSV (header: true). */
export type RawRow = Record<string, string>;

/* ------------------------------------------------------------------ */
/* Raw column names (as they appear in the original PSA CSV)           */
/* ------------------------------------------------------------------ */

export const RAW = {
  income: "Total Household Income",
  region: "Region",
  food: "Total Food Expenditure",
  mainSource: "Main Source of Income",
  agri: "Agricultural Household indicator",
  fish: "Total Fish and  marine products Expenditure", // note: double space in the raw file
  entrepreneurial: "Total Income from Entrepreneurial Acitivites", // note: typo in the raw file
  sex: "Household Head Sex",
  age: "Household Head Age",
  marital: "Household Head Marital Status",
  education: "Household Head Highest Grade Completed",
  jobIndicator: "Household Head Job or Business Indicator",
  occupation: "Household Head Occupation",
  classOfWorker: "Household Head Class of Worker",
  householdType: "Type of Household",
  familySize: "Total Number of Family members",
  under5: "Members with age less than 5 year old",
  age5to17: "Members with age 5 - 17 years old",
  employed: "Total number of family members employed",
} as const;

/** Expenditure columns that pass through unchanged (same name raw and clean). */
export const EXPENDITURE_COLUMNS = [
  "Bread and Cereals Expenditure",
  "Total Rice Expenditure",
  "Meat Expenditure",
  "Fruit Expenditure",
  "Vegetables Expenditure",
  "Restaurant and hotels Expenditure",
  "Alcoholic Beverages Expenditure",
  "Tobacco Expenditure",
  "Clothing, Footwear and Other Wear Expenditure",
  "Housing and water Expenditure",
  "Imputed House Rental Value",
  "Medical Care Expenditure",
  "Transportation Expenditure",
  "Communication Expenditure",
  "Education Expenditure",
  "Miscellaneous Goods and Services Expenditure",
  "Special Occasions Expenditure",
  "Crop Farming and Gardening expenses",
] as const;

/** Every raw column the pipeline needs. Uploads missing any of these are rejected. */
export const REQUIRED_RAW_COLUMNS: string[] = [
  ...Object.values(RAW),
  ...EXPENDITURE_COLUMNS,
];

/** Raw columns that must be read as numbers. */
export const NUMERIC_RAW_COLUMNS: string[] = [
  RAW.income,
  RAW.food,
  RAW.fish,
  RAW.entrepreneurial,
  RAW.age,
  RAW.familySize,
  RAW.under5,
  RAW.age5to17,
  RAW.employed,
  ...EXPENDITURE_COLUMNS,
];

/* ------------------------------------------------------------------ */
/* Cleaned output: the 42 columns of CSCI_177i_Final_Clean.csv         */
/* ------------------------------------------------------------------ */

export const CLEAN_COLUMNS = [
  "Island Group",
  "Region",
  "Household Head Sex",
  "Household Head Age",
  "Head Age Group",
  "Head Educational Attainment",
  "Household Head Marital Status",
  "Household Head Job or Business Indicator",
  "Household Head Occupation",
  "Household Head Class of Worker",
  "Type of Household",
  "Total Number of Family members",
  "Members with age less than 5 year old",
  "Members with age 5 - 17 years old",
  "Total number of family members employed",
  "Agricultural Household Indicator",
  "Total Household Income",
  "Monthly Household Income",
  "Income Bracket",
  "Main Source of Income",
  "Total Income from Entrepreneurial Activities",
  "Total Food Expenditure",
  "Food Share",
  "Bread and Cereals Expenditure",
  "Total Rice Expenditure",
  "Meat Expenditure",
  "Total Fish and marine products Expenditure",
  "Fruit Expenditure",
  "Vegetables Expenditure",
  "Restaurant and hotels Expenditure",
  "Alcoholic Beverages Expenditure",
  "Tobacco Expenditure",
  "Clothing, Footwear and Other Wear Expenditure",
  "Housing and water Expenditure",
  "Imputed House Rental Value",
  "Medical Care Expenditure",
  "Transportation Expenditure",
  "Communication Expenditure",
  "Education Expenditure",
  "Miscellaneous Goods and Services Expenditure",
  "Special Occasions Expenditure",
  "Crop Farming and Gardening expenses",
] as const;

export type CleanColumn = (typeof CLEAN_COLUMNS)[number];
export type CleanRow = Record<CleanColumn, string | number | null>;

/** Raw → clean column renames (everything else keeps its name). */
export const RENAMES: Record<string, CleanColumn> = {
  [RAW.agri]: "Agricultural Household Indicator",
  [RAW.entrepreneurial]: "Total Income from Entrepreneurial Activities",
  [RAW.fish]: "Total Fish and marine products Expenditure",
};

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

export const ISLAND_GROUPS = ["Luzon", "Visayas", "Mindanao"] as const;
export type IslandGroup = (typeof ISLAND_GROUPS)[number];

/** Region code (the part before " - ") → island group. */
export const REGION_TO_ISLAND: Record<string, IslandGroup> = {
  NCR: "Luzon",
  CAR: "Luzon",
  I: "Luzon",
  II: "Luzon",
  III: "Luzon",
  IVA: "Luzon",
  IVB: "Luzon",
  V: "Luzon",
  VI: "Visayas",
  VII: "Visayas",
  VIII: "Visayas",
  IX: "Mindanao",
  X: "Mindanao",
  XI: "Mindanao",
  XII: "Mindanao",
  Caraga: "Mindanao",
  ARMM: "Mindanao",
};

/** Text corrections applied to specific columns. */
export const TYPO_FIXES: { column: string; from: string; to: string }[] = [
  { column: RAW.region, from: "Zasmboanga", to: "Zamboanga" },
  { column: RAW.mainSource, from: "Enterpreneurial", to: "Entrepreneurial" },
  { column: RAW.classOfWorker, from: "wihout", to: "without" },
];

/** Monthly income bands, lowest first. Upper bound is exclusive. */
export const INCOME_BRACKETS = [
  { label: "Below 10k", max: 10_000 },
  { label: "10k-19,999", max: 20_000 },
  { label: "20k-39,999", max: 40_000 },
  { label: "40k-69,999", max: 70_000 },
  { label: "70k-119,999", max: 120_000 },
  { label: "120k and above", max: Infinity },
] as const;
export const INCOME_BRACKET_ORDER = INCOME_BRACKETS.map((b) => b.label);

export const AGE_GROUPS = [
  { label: "Below 30", max: 30 },
  { label: "30-44", max: 45 },
  { label: "45-59", max: 60 },
  { label: "60 and above", max: Infinity },
] as const;
export const AGE_GROUP_ORDER = AGE_GROUPS.map((g) => g.label);

export const EDUCATION_ORDER = [
  "No grade/Preschool",
  "Elementary undergraduate",
  "Elementary graduate",
  "High school undergraduate",
  "High school graduate",
  "Post-secondary",
  "College undergraduate",
  "College graduate",
  "Post-baccalaureate",
] as const;
export type EducationLevel = (typeof EDUCATION_ORDER)[number];

/** Groups the 46 raw "Highest Grade Completed" values into 9 levels. */
export function groupEducation(raw: string): EducationLevel | null {
  const v = raw.trim();
  if (v === "No Grade Completed" || v === "Preschool") return "No grade/Preschool";
  if (/^Grade [1-6]$/.test(v)) return "Elementary undergraduate";
  if (v === "Elementary Graduate") return "Elementary graduate";
  if (/^(First|Second|Third) Year High School$/.test(v)) return "High school undergraduate";
  if (v === "High School Graduate" || v === "Basic Programs") return "High school graduate";
  if (/Year Post Secondary$/.test(v)) return "Post-secondary";
  if (/^(First|Second|Third|Fourth) Year College$/.test(v)) return "College undergraduate";
  if (v === "Post Baccalaureate") return "Post-baccalaureate";
  // Degree programs ("Business and Administration Programs", "Health Programs", ...)
  if (/Programs$/.test(v) || /^Other Programs/.test(v)) return "College graduate";
  return null;
}

/** Raw agricultural indicator code → label. */
export function labelAgri(raw: string): string | null {
  const v = raw.trim();
  if (v === "1") return "Agricultural";
  if (v === "0" || v === "2") return "Non-agricultural";
  return null;
}

export function regionCode(region: string): string {
  return region.split(" - ")[0].trim();
}
