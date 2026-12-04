/**
 * fies.ts — column names, lookup tables and category orders for the
 * Family Income and Expenditure Survey (FIES) dataset.
 *
 * The cleaning follows the Tableau Prep flow (Finals-Dataset-Cleaning.tflx)
 * and produces DataCleaned.csv — the file the Tableau workbook uses.
 */

/** A row exactly as Papa Parse reads it from the raw CSV (header: true). */
export type RawRow = Record<string, string>;

/* ------------------------------------------------------------------ */
/* Raw columns                                                         */
/* ------------------------------------------------------------------ */

export const RAW = {
  region: "Region",
  income: "Total Household Income",
  food: "Total Food Expenditure",
  age: "Household Head Age",
  education: "Household Head Highest Grade Completed",
  occupation: "Household Head Occupation",
  members: "Total Number of Family members",
  employed: "Total number of family members employed",
  under5: "Members with age less than 5 year old",
  age5to17: "Members with age 5 - 17 years old",
} as const;

/** Columns kept from the raw file, in output order, with their type. */
export const SURVEY_FIELDS = [
  ["Total Household Income", "integer"],
  ["Main Source of Income", "text"],
  ["Household Head Age", "integer"],
  ["Household Head Highest Grade Completed", "text"],
  ["Household Head Job or Business Indicator", "text"],
  ["Household Head Occupation", "text"],
  ["Household Head Class of Worker", "text"],
  ["Type of Household", "text"],
  ["Total Number of Family members", "integer"],
  ["Total number of family members employed", "integer"],
  ["Total Food Expenditure", "integer"],
  ["Total Rice Expenditure", "integer"],
  ["Meat Expenditure", "integer"],
  ["Bread and Cereals Expenditure", "integer"],
  ["Total Fish and  marine products Expenditure", "integer"], // double space is in the source file
  ["Fruit Expenditure", "integer"],
  ["Vegetables Expenditure", "integer"],
  ["Restaurant and hotels Expenditure", "integer"],
  ["Alcoholic Beverages Expenditure", "integer"],
  ["Tobacco Expenditure", "integer"],
  ["Clothing, Footwear and Other Wear Expenditure", "integer"],
  ["Housing and water Expenditure", "integer"],
  ["Imputed House Rental Value", "integer"],
  ["Medical Care Expenditure", "integer"],
  ["Transportation Expenditure", "integer"],
  ["Communication Expenditure", "integer"],
  ["Education Expenditure", "integer"],
  ["Miscellaneous Goods and Services Expenditure", "integer"],
  ["Special Occasions Expenditure", "integer"],
  ["Crop Farming and Gardening expenses", "integer"],
  ["Total Income from Entrepreneurial Acitivites", "integer"], // typo is in the source file
] as const;

export type SurveyField = (typeof SURVEY_FIELDS)[number][0];

/** Every raw column the pipeline needs. Uploads missing any of these are rejected. */
export const REQUIRED_RAW_COLUMNS: string[] = [
  RAW.region,
  ...SURVEY_FIELDS.map(([f]) => f),
  // Dropped from the output, but needed for the household-size check
  RAW.under5,
  RAW.age5to17,
];

/** Spelling fixes the flow applies to category labels: column → [raw, fixed][]. */
export const TEXT_FIXES: [column: string, from: string, to: string][] = [
  ["Main Source of Income", "Enterpreneurial Activities", "Entrepreneurial Activities"],
  ["Household Head Class of Worker", "Self-employed wihout any employee", "Self-employed without any employee"],
  [
    "Household Head Highest Grade Completed",
    "Engineering and Engineering trades Programs",
    "Engineering and Engineering Trades Programs",
  ],
];

/** Added column: "Flagged" when a household's food spending is above its income. */
export const FOOD_FLAG = "Food Expenditure Flag";
export type FoodFlag = "Valid" | "Flagged";

/** Raw columns dropped by the flow, grouped by why they were dropped. */
export const REMOVED_COLUMN_GROUPS: { group: string; reason: string; columns: string[] }[] = [
  {
    group: "Housing",
    reason: "Dwelling characteristics — outside an income-and-spending study",
    columns: [
      "Type of Building/House",
      "Type of Roof",
      "Type of Walls",
      "House Floor Area",
      "House Age",
      "Number of bedrooms",
      "Tenure Status",
    ],
  },
  {
    group: "Utilities & assets",
    reason: "Appliance and vehicle counts measure wealth, not income or spending",
    columns: [
      "Toilet Facilities",
      "Electricity",
      "Main Source of Water Supply",
      "Number of Television",
      "Number of CD/VCD/DVD",
      "Number of Component/Stereo set",
      "Number of Refrigerator/Freezer",
      "Number of Washing Machine",
      "Number of Airconditioner",
      "Number of Car, Jeep, Van",
      "Number of Landline/wireless telephones",
      "Number of Cellular phone",
      "Number of Personal Computer",
      "Number of Stove with Oven/Gas Range",
      "Number of Motorized Banca",
      "Number of Motorcycle/Tricycle",
    ],
  },
  {
    group: "Household profile",
    reason: "Not used in the analysis",
    columns: [
      "Household Head Sex",
      "Household Head Marital Status",
      "Members with age less than 5 year old",
      "Members with age 5 - 17 years old",
      "Agricultural Household indicator",
    ],
  },
  {
    group: "Region text",
    reason: "Replaced by a clean Region Code and Region Name",
    columns: ["Region"],
  },
];

/* ------------------------------------------------------------------ */
/* Cleaned output: the 36 columns of DataCleaned.csv                   */
/* ------------------------------------------------------------------ */

export const CLEAN_COLUMNS = [
  FOOD_FLAG,
  "Island Group",
  "Region Code",
  "Region Name",
  "Income classification",
  ...SURVEY_FIELDS.map(([f]) => f),
] as const;

export type CleanColumn = typeof FOOD_FLAG | "Island Group" | "Region Code" | "Region Name" | "Income classification" | SurveyField;
export type CleanRow = Record<CleanColumn, string | number | null>;

/* ------------------------------------------------------------------ */
/* Lookups (from the flow's two lookup CSVs)                           */
/* ------------------------------------------------------------------ */

export const ISLAND_GROUPS = ["Luzon", "Visayas", "Mindanao"] as const;
export type IslandGroup = (typeof ISLAND_GROUPS)[number];

/** Region code → [island group, region name]. Order = official region order. */
export const REGIONS = new Map<string, [IslandGroup, string]>([
  ["NCR", ["Luzon", "National Capital Region"]],
  ["CAR", ["Luzon", "Cordillera Administrative Region"]],
  ["I", ["Luzon", "Ilocos Region"]],
  ["II", ["Luzon", "Cagayan Valley"]],
  ["III", ["Luzon", "Central Luzon"]],
  ["IVA", ["Luzon", "CALABARZON"]],
  ["IVB", ["Luzon", "MIMAROPA"]],
  ["V", ["Luzon", "Bicol Region"]],
  ["VI", ["Visayas", "Western Visayas"]],
  ["VII", ["Visayas", "Central Visayas"]],
  ["VIII", ["Visayas", "Eastern Visayas"]],
  ["IX", ["Mindanao", "Zamboanga Peninsula"]],
  ["X", ["Mindanao", "Northern Mindanao"]],
  ["XI", ["Mindanao", "Davao Region"]],
  ["XII", ["Mindanao", "SOCCSKSARGEN"]],
  ["Caraga", ["Mindanao", "Caraga"]],
  ["ARMM", ["Mindanao", "Autonomous Region in Muslim Mindanao"]],
]);

/** PSA income classes by yearly family income. Lower bound inclusive, upper exclusive. */
export const INCOME_CLASSES = [
  { label: "Poor", min: 0, max: 109_200 },
  { label: "Low-income class", min: 109_200, max: 218_400 },
  { label: "Lower middle-income class", min: 218_400, max: 436_800 },
  { label: "Middle middle-income class", min: 436_800, max: 764_400 },
  { label: "Upper middle-income class", min: 764_400, max: 1_310_400 },
  { label: "Upper-income class", min: 1_310_400, max: 2_184_000 },
  { label: "Rich", min: 2_184_000, max: 20_000_000 },
] as const;
export const INCOME_CLASS_ORDER: string[] = INCOME_CLASSES.map((c) => c.label);

/** Tableau's TRIM(SPLIT([Region], "-", 1)). */
export function regionCode(region: string): string {
  return region.split("-")[0].trim();
}

/* ------------------------------------------------------------------ */
/* Display-only grouping (used by charts, not by the cleaning)         */
/* ------------------------------------------------------------------ */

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

/** Groups the 46 raw "Highest Grade Completed" values into 9 levels for charts. */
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
  if (/Programs$/.test(v) || /^Other Programs/.test(v)) return "College graduate";
  return null;
}
