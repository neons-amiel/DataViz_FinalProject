import Papa from "papaparse";

export type CleanRow = Record<string, string | number | null>;

// Lookup tables and field order from Dataset Cleaning.tflx.
const regions = new Map([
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

const incomeBands = [
  [0, 109_200, "Poor"],
  [109_200, 218_400, "Low-income class"],
  [218_400, 436_800, "Lower middle-income class"],
  [436_800, 764_400, "Middle middle-income class"],
  [764_400, 1_310_400, "Upper middle-income class"],
  [1_310_400, 2_184_000, "Upper-income class"],
  [2_184_000, 20_000_000, "Rich"],
] as const;

const incomeField = "Total Household Income";
const foodField = "Total Food Expenditure";
const familySizeField = "Total Number of Family members";
const employedField = "Total number of family members employed";
const youngChildrenField = "Members with age less than 5 year old";
const olderChildrenField = "Members with age 5 - 17 years old";
const incomeSourceField = "Main Source of Income";
const educationField = "Household Head Highest Grade Completed";
const occupationField = "Household Head Occupation";
const workerClassField = "Household Head Class of Worker";

const textCorrections = new Map<string, ReadonlyMap<string, string>>([
  [incomeSourceField, new Map([["Enterpreneurial Activities", "Entrepreneurial Activities"]])],
  [educationField, new Map([["Engineering and Engineering trades Programs", "Engineering and Engineering Trades Programs"]])],
  [occupationField, new Map([["NA", "Unemployed"]])],
  [workerClassField, new Map([["Self-employed wihout any employee", "Self-employed without any employee"]])],
]);

const surveyFields = [
  [incomeField, "integer"],
  [incomeSourceField, "text"],
  ["Household Head Age", "integer"],
  [educationField, "text"],
  ["Household Head Job or Business Indicator", "text"],
  [occupationField, "text"],
  [workerClassField, "text"],
  ["Type of Household", "text"],
  [familySizeField, "integer"],
  [employedField, "integer"],
  [foodField, "integer"],
  ["Total Rice Expenditure", "integer"],
  ["Meat Expenditure", "integer"],
  ["Bread and Cereals Expenditure", "integer"],
  ["Total Fish and  marine products Expenditure", "integer"],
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
  ["Total Income from Entrepreneurial Acitivites", "integer"],
] as const;

function parseInteger(value: string): number | null {
  const trimmed = value.trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(trimmed)) return null;
  const number = Number(trimmed.replaceAll(",", ""));
  return Number.isSafeInteger(number) ? number : null;
}

/**
 * Clean a raw FIES CSV in the browser using the Tableau Prep rules.
 *
 * @param file A CSV File from a file input or a drop event.
 * @returns The cleaned rows, or an empty array if no rows match the rules.
 * @throws Rejects if the file cannot be read, the CSV is malformed, or required
 * columns are missing.
 *
 * @example
 * ```ts
 * import { cleanFIES } from "@/lib/cleanFIES";
 *
 * // Inside an async file input handler
 * const file = event.currentTarget.files?.[0];
 * if (file) {
 *   const rows = await cleanFIES(file);
 *   console.log(rows);
 * }
 * ```
 */
export async function cleanFIES(file: File): Promise<CleanRow[]> {
  const csv = await file.text().catch((cause: unknown) => {
    throw new Error("Could not read the FIES CSV file.", { cause });
  });
  const { data, errors } = Papa.parse<string[]>(csv, {
    delimiter: ",",
    skipEmptyLines: true,
  });

  if (errors.length > 0) {
    throw new Error(`Invalid FIES CSV: ${errors[0].message}`);
  }

  const headers = data[0];
  if (!headers) throw new Error("The FIES CSV is missing its header row.");

  const headerNames = new Set(headers);
  if (headerNames.size !== headers.length) {
    throw new Error("The FIES CSV contains duplicate column names.");
  }

  const requiredFields = [
    "Region",
    ...surveyFields.map(([field]) => field),
    youngChildrenField,
    olderChildrenField,
  ];
  const missingFields = requiredFields.filter((field) => !headerNames.has(field));
  if (missingFields.length > 0) {
    throw new Error(`Missing required FIES columns: ${missingFields.join(", ")}`);
  }

  const regionIndex = headers.indexOf("Region");
  const incomeIndex = headers.indexOf(incomeField);
  const educationIndex = headers.indexOf(educationField);
  const occupationIndex = headers.indexOf(occupationField);
  const youngChildrenIndex = headers.indexOf(youngChildrenField);
  const olderChildrenIndex = headers.indexOf(olderChildrenField);
  const outputFields = surveyFields.map(([field, type]) => ({
    field,
    type,
    index: headers.indexOf(field),
  }));
  const cleanedRows: CleanRow[] = [];

  for (let index = 1; index < data.length; index++) {
    const row = data[index];
    if (row.length !== headers.length) {
      throw new Error(
        `Invalid FIES CSV at record ${index + 1}: expected ${headers.length} fields, found ${row.length}.`,
      );
    }

    const regionCode = row[regionIndex].split("-", 1)[0].trim();
    const region = regions.get(regionCode);
    if (!region) continue;

    const income = parseInteger(row[incomeIndex]);
    if (income === null) continue;
    const band = incomeBands.find(([min, max]) => income >= min && income < max);
    if (!band) continue;

    if (!row[educationIndex].trim() || !row[occupationIndex].trim()) continue;

    const [islandGroup, regionName] = region;
    const cleaned: CleanRow = {
      "Food Expenditure Flag": "Valid",
      "Island Group": islandGroup,
      "Region Code": regionCode,
      "Region Name": regionName,
      "Income classification": band[2],
    };

    for (const { field, type, index: fieldIndex } of outputFields) {
      const value = row[fieldIndex];
      if (field === incomeField) {
        cleaned[field] = income;
      } else if (type === "integer") {
        cleaned[field] = parseInteger(value);
      } else {
        cleaned[field] = value.trim() ? (textCorrections.get(field)?.get(value) ?? value) : null;
      }
    }

    const familySize = cleaned[familySizeField];
    const employed = cleaned[employedField];
    if (typeof familySize === "number") {
      if (typeof employed === "number" && employed > familySize) continue;

      const youngChildren = parseInteger(row[youngChildrenIndex]);
      const olderChildren = parseInteger(row[olderChildrenIndex]);
      if (youngChildren !== null && olderChildren !== null && youngChildren + olderChildren > familySize) {
        continue;
      }
    }

    const food = cleaned[foodField];
    if (typeof food === "number" && food > income) {
      cleaned["Food Expenditure Flag"] = "Flagged";
    }

    cleanedRows.push(cleaned);
  }

  return cleanedRows;
}
