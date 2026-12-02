/**
 * cleanFIES.ts — the automated version of the Tableau Prep flow
 * (Dataset_Cleaning.tflx) that produced DataSet_Updated.csv.
 *
 * Input:  raw rows from Papa Parse (header: true).
 * Output: the 35-column cleaned table, plus a step-by-step log for the UI.
 *
 * Steps run in the same order as the Tableau flow.
 */

import {
  CLEAN_COLUMNS,
  INCOME_CLASSES,
  RAW,
  REGIONS,
  REMOVED_COLUMN_GROUPS,
  REQUIRED_RAW_COLUMNS,
  SURVEY_FIELDS,
  regionCode,
  type CleanRow,
  type RawRow,
} from "./fies";

export type { CleanRow, RawRow } from "./fies";

export type StepLog = {
  step: string;
  detail: string;
  /** Rows removed by this step, if any. */
  removed?: number;
};

/** Rows dropped by each check (all zero for the reference FIES file). */
export type RemovalBreakdown = { rule: string; count: number }[];

export type CleanResult = {
  rows: CleanRow[];
  log: StepLog[];
  removed: RemovalBreakdown;
  inputRows: number;
};

export class FIESSchemaError extends Error {
  missing: string[];
  constructor(missing: string[]) {
    super(`Missing required FIES columns: ${missing.join(", ")}`);
    this.name = "FIESSchemaError";
    this.missing = missing;
  }
}

/** Whole numbers, optionally with thousands separators ("264352", "1,310,400"). */
function parseInteger(value: string | undefined): number | null {
  const trimmed = (value ?? "").trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(trimmed)) return null;
  const n = Number(trimmed.replaceAll(",", ""));
  return Number.isSafeInteger(n) ? n : null;
}

const isBlank = (v: string | undefined) => !(v ?? "").trim();
const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

/** Working row: raw text plus the fields the flow adds. */
type Row = { raw: RawRow; code: string; island?: string; regionName?: string; income?: number; incomeClass?: string };

export function cleanFIES(rawRows: RawRow[], headers?: string[]): CleanResult {
  const log: StepLog[] = [];

  // 1. Validate schema
  const present = new Set(headers ?? Object.keys(rawRows[0] ?? {}));
  const missing = REQUIRED_RAW_COLUMNS.filter((c) => !present.has(c));
  if (missing.length > 0) throw new FIESSchemaError(missing);
  log.push({
    step: "Validate schema",
    detail: `All ${REQUIRED_RAW_COLUMNS.length} required columns found.`,
  });

  // 2. Split Region → Region Code
  let rows: Row[] = rawRows.map((raw) => ({ raw: { ...raw }, code: regionCode(raw[RAW.region] ?? "") }));
  log.push({
    step: "Split region",
    detail: `"IVA - CALABARZON" → Region Code "IVA"; stray spaces trimmed (" ARMM" → "ARMM").`,
  });

  // 3–4. Remove out-of-scope columns (applied when columns are selected at the end)
  const dropped = REMOVED_COLUMN_GROUPS.filter((g) => g.group !== "Region text");
  log.push({
    step: "Remove irrelevant columns",
    detail: dropped.map((g) => `${g.columns.length} ${g.group.toLowerCase()}`).join(", ") + " columns dropped.",
  });

  // 5. Relabel missing occupation
  let relabelled = 0;
  for (const r of rows) {
    if (r.raw[RAW.occupation] === "NA") {
      r.raw[RAW.occupation] = "Unemployed";
      relabelled++;
    }
  }
  log.push({
    step: "Relabel missing occupation",
    detail: `${plural(relabelled, "household head")} with occupation "NA" relabelled "Unemployed".`,
  });

  // 6. Join region lookup → Island Group, Region Name (inner join)
  const beforeRegion = rows.length;
  rows = rows.filter((r) => {
    const match = REGIONS.get(r.code);
    if (!match) return false;
    [r.island, r.regionName] = match;
    return true;
  });
  const unknownRegion = beforeRegion - rows.length;
  log.push({
    step: "Add Island Group & Region Name",
    detail:
      `Joined ${REGIONS.size} PSA regions — e.g. "IX - Zasmboanga Peninsula" becomes "Zamboanga Peninsula".` +
      (unknownRegion ? ` ${plural(unknownRegion, "row")} with an unknown region removed.` : ""),
    removed: unknownRegion || undefined,
  });

  // 7. Join income classification (min ≤ income < max)
  const beforeIncome = rows.length;
  rows = rows.filter((r) => {
    const income = parseInteger(r.raw[RAW.income]);
    if (income === null) return false;
    const cls = INCOME_CLASSES.find((c) => income >= c.min && income < c.max);
    if (!cls) return false;
    r.income = income;
    r.incomeClass = cls.label;
    return true;
  });
  const badIncome = beforeIncome - rows.length;
  log.push({
    step: "Add income classification",
    detail:
      `Yearly income matched to ${INCOME_CLASSES.length} PSA classes, from Poor (below ₱109,200) to Rich (₱2,184,000 and above).` +
      (badIncome ? ` ${plural(badIncome, "row")} with missing or out-of-range income removed.` : ""),
    removed: badIncome || undefined,
  });

  // 8. Remove rows with blank education or occupation
  const beforeNulls = rows.length;
  rows = rows.filter((r) => !isBlank(r.raw[RAW.education]) && !isBlank(r.raw[RAW.occupation]));
  const blanks = beforeNulls - rows.length;
  log.push({
    step: "Remove blank education / occupation",
    detail: blanks ? `${plural(blanks, "row")} removed.` : "No blank values found — no rows removed.",
    removed: blanks || undefined,
  });

  // 9. Select & order columns
  const clean = rows.map((r) => {
    const out = {
      "Island Group": r.island!,
      "Region Code": r.code,
      "Region Name": r.regionName!,
      "Income classification": r.incomeClass!,
    } as CleanRow;
    for (const [field, type] of SURVEY_FIELDS) {
      const v = r.raw[field];
      if (field === RAW.income) out[field] = r.income!;
      else if (type === "integer") out[field] = parseInteger(v);
      else out[field] = isBlank(v) ? null : v;
    }
    return out;
  });
  log.push({
    step: "Select & order columns",
    detail: `${CLEAN_COLUMNS.length} columns kept, in a fixed order.`,
  });

  return {
    rows: clean,
    log,
    removed: [
      { rule: "Unknown region", count: unknownRegion },
      { rule: "Missing or out-of-range income", count: badIncome },
      { rule: "Blank education or occupation", count: blanks },
    ],
    inputRows: rawRows.length,
  };
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

export function formatValue(v: string | number | null): string {
  return v === null ? "" : String(v);
}

/** Cleaned rows → CSV text in the same layout as DataSet_Updated.csv. */
export function toCSV(rows: CleanRow[]): string {
  const esc = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
  const lines = [CLEAN_COLUMNS.map(esc).join(",")];
  for (const r of rows) {
    lines.push(CLEAN_COLUMNS.map((c) => esc(formatValue(r[c]))).join(","));
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}
