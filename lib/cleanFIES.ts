/**
 * cleanFIES.ts — the automated version of the cleaning that produced
 * CSCI_177i_Final_Clean.csv.
 *
 * Input:  raw rows from Papa Parse (header: true).
 * Output: the 41,152 × 42 cleaned table (for the reference file), plus a
 *         step-by-step log for the UI.
 *
 * Every step is a small function so the pipeline reads like the list of
 * Tableau steps it replaces.
 */

import {
  AGE_GROUPS,
  CLEAN_COLUMNS,
  INCOME_BRACKETS,
  NUMERIC_RAW_COLUMNS,
  RAW,
  RENAMES,
  REGION_TO_ISLAND,
  REQUIRED_RAW_COLUMNS,
  TYPO_FIXES,
  groupEducation,
  labelAgri,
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

/** Breakdown of the rows dropped as invalid, by rule. */
export type RemovalBreakdown = {
  rule: string;
  count: number;
}[];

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

/** Working row while the pipeline runs: raw names plus new fields. */
type Row = Record<string, string | number | null>;

const num = (r: Row, col: string) => r[col] as number;
const str = (r: Row, col: string) => (r[col] ?? "") as string;

/* ------------------------------------------------------------------ */
/* Steps                                                               */
/* ------------------------------------------------------------------ */

function validateSchema(headers: string[]): StepLog {
  const present = new Set(headers);
  const missing = REQUIRED_RAW_COLUMNS.filter((c) => !present.has(c));
  if (missing.length > 0) throw new FIESSchemaError(missing);
  return {
    step: "Validate schema",
    detail: `All ${REQUIRED_RAW_COLUMNS.length} required columns found.`,
  };
}

function parseNumbers(rows: Row[]): [Row[], StepLog] {
  const out: Row[] = [];
  for (const r of rows) {
    let ok = true;
    for (const col of NUMERIC_RAW_COLUMNS) {
      const text = String(r[col] ?? "").replaceAll(",", "").trim();
      const n = text === "" ? NaN : Number(text);
      if (!Number.isFinite(n)) {
        ok = false;
        break;
      }
      r[col] = n;
    }
    if (ok) out.push(r);
  }
  const removed = rows.length - out.length;
  return [
    out,
    {
      step: "Read numbers",
      detail:
        removed === 0
          ? "All income, spending and household counts are valid numbers."
          : `${removed.toLocaleString()} rows had unreadable numbers and were removed.`,
      removed: removed || undefined,
    },
  ];
}

function fixTypos(rows: Row[]): StepLog {
  let changed = 0;
  for (const r of rows) {
    const region = str(r, RAW.region);
    const trimmed = region.trim();
    if (trimmed !== region) {
      r[RAW.region] = trimmed;
      changed++;
    }
    for (const { column, from, to } of TYPO_FIXES) {
      const v = str(r, column);
      if (v.includes(from)) {
        r[column] = v.replaceAll(from, to);
        changed++;
      }
    }
  }
  return {
    step: "Fix typos & spacing",
    detail: `${changed.toLocaleString()} values corrected (e.g. "Zasmboanga" → "Zamboanga", "Enterpreneurial" → "Entrepreneurial", stray spaces in " ARMM").`,
  };
}

function fillMissing(rows: Row[]): StepLog {
  let occupation = 0;
  let marital = 0;
  for (const r of rows) {
    const occ = str(r, RAW.occupation).trim();
    if (occ === "" || occ === "NA") {
      r[RAW.occupation] = "No Occupation";
      occupation++;
    }
    const cls = str(r, RAW.classOfWorker).trim();
    if (cls === "" || cls === "NA") r[RAW.classOfWorker] = "No Job/Business";
    if (str(r, RAW.marital).trim() === "Unknown") {
      r[RAW.marital] = null;
      marital++;
    }
  }
  return {
    step: "Label missing values",
    detail: `${occupation.toLocaleString()} heads with no job labelled "No Occupation" / "No Job/Business"; ${marital} "Unknown" marital status set to blank.`,
  };
}

function addIslandGroup(rows: Row[]): [Row[], StepLog] {
  const out: Row[] = [];
  for (const r of rows) {
    const island = REGION_TO_ISLAND[regionCode(str(r, RAW.region))];
    if (!island) continue;
    r["Island Group"] = island;
    out.push(r);
  }
  const removed = rows.length - out.length;
  return [
    out,
    {
      step: "Add Island Group",
      detail:
        `Every region mapped to Luzon, Visayas or Mindanao.` +
        (removed ? ` ${removed.toLocaleString()} rows with an unknown region removed.` : ""),
      removed: removed || undefined,
    },
  ];
}

function recodeAgri(rows: Row[]): StepLog {
  for (const r of rows) {
    r["Agricultural Household Indicator"] = labelAgri(String(r[RAW.agri] ?? ""));
  }
  return {
    step: "Recode agricultural flag",
    detail: `Codes 0 / 1 / 2 → "Non-agricultural" / "Agricultural" / "Non-agricultural".`,
  };
}

function addMonthlyIncome(rows: Row[]): StepLog {
  for (const r of rows) r["Monthly Household Income"] = num(r, RAW.income) / 12;
  return { step: "Monthly household income", detail: "Yearly income ÷ 12." };
}

function addIncomeBracket(rows: Row[]): StepLog {
  for (const r of rows) {
    const m = num(r, "Monthly Household Income");
    r["Income Bracket"] = INCOME_BRACKETS.find((b) => m < b.max)!.label;
  }
  return {
    step: "Income bracket",
    detail: `${INCOME_BRACKETS.length} monthly bands, from Below 10k to 120k and above.`,
  };
}

function addAgeGroup(rows: Row[]): StepLog {
  for (const r of rows) {
    const age = num(r, RAW.age);
    r["Head Age Group"] = AGE_GROUPS.find((g) => age < g.max)!.label;
  }
  return { step: "Head age group", detail: "Below 30, 30-44, 45-59, 60 and above." };
}

function groupEducationStep(rows: Row[]): StepLog {
  const rawValues = new Set<string>();
  let unmapped = 0;
  for (const r of rows) {
    const raw = str(r, RAW.education);
    rawValues.add(raw);
    const level = groupEducation(raw);
    if (!level) unmapped++;
    r["Head Educational Attainment"] = level;
  }
  return {
    step: "Group education",
    detail:
      `${rawValues.size} raw values collapsed into 9 levels.` +
      (unmapped ? ` ${unmapped} unrecognised values left blank.` : ""),
  };
}

function addFoodShare(rows: Row[]): StepLog {
  for (const r of rows) r["Food Share"] = num(r, RAW.food) / num(r, RAW.income);
  return { step: "Food share", detail: "Food expenditure ÷ total household income." };
}

const INVALID_RULES: { rule: string; test: (r: Row) => boolean }[] = [
  {
    rule: "Food spending ≥ total income",
    test: (r) => num(r, RAW.food) >= num(r, RAW.income),
  },
  {
    rule: "More employed members than family members",
    test: (r) => num(r, RAW.employed) > num(r, RAW.familySize),
  },
  {
    rule: "Household head younger than 15",
    test: (r) => num(r, RAW.age) < 15,
  },
  {
    rule: "More children than family members",
    test: (r) => num(r, RAW.under5) + num(r, RAW.age5to17) > num(r, RAW.familySize),
  },
];

function removeInvalidRows(rows: Row[]): [Row[], StepLog, RemovalBreakdown] {
  const counts = INVALID_RULES.map(({ rule }) => ({ rule, count: 0 }));
  const out: Row[] = [];
  for (const r of rows) {
    const failed = INVALID_RULES.findIndex(({ test }) => test(r));
    if (failed === -1) out.push(r);
    else counts[failed].count++;
  }
  const removed = rows.length - out.length;
  return [
    out,
    {
      step: "Remove invalid rows",
      detail: counts
        .filter((c) => c.count > 0)
        .map((c) => `${c.count.toLocaleString()} × ${c.rule.toLowerCase()}`)
        .join("; ") || "No invalid rows found.",
      removed: removed || undefined,
    },
    counts,
  ];
}

function selectColumns(rows: Row[]): [CleanRow[], StepLog] {
  const sourceOf = new Map<string, string>(
    Object.entries(RENAMES).map(([raw, clean]) => [clean, raw]),
  );
  // Derived columns already use their final names; the agri label is stored under its new name.
  sourceOf.delete("Agricultural Household Indicator");

  const out = rows.map((r) => {
    const clean = {} as CleanRow;
    for (const col of CLEAN_COLUMNS) {
      const v = r[sourceOf.get(col) ?? col];
      clean[col] = v === undefined || v === "" ? null : v;
    }
    return clean;
  });
  return [
    out,
    {
      step: "Select & order columns",
      detail: `Kept ${CLEAN_COLUMNS.length} columns for the income-and-spending analysis; dropped housing and appliance columns.`,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Pipeline                                                            */
/* ------------------------------------------------------------------ */

export function cleanFIES(rawRows: RawRow[], headers?: string[]): CleanResult {
  const log: StepLog[] = [];
  log.push(validateSchema(headers ?? Object.keys(rawRows[0] ?? {})));

  // Copy so the caller's raw rows stay untouched (they're used for the raw-vs-clean comparison).
  let rows: Row[] = rawRows.map((r) => ({ ...r }));
  let entry: StepLog;

  [rows, entry] = parseNumbers(rows);
  log.push(entry);
  log.push(fixTypos(rows));
  log.push(fillMissing(rows));
  [rows, entry] = addIslandGroup(rows);
  log.push(entry);
  log.push(recodeAgri(rows));
  log.push(addMonthlyIncome(rows));
  log.push(addIncomeBracket(rows));
  log.push(addAgeGroup(rows));
  log.push(groupEducationStep(rows));
  log.push(addFoodShare(rows));

  let removed: RemovalBreakdown;
  [rows, entry, removed] = removeInvalidRows(rows);
  log.push(entry);

  const [clean, selectEntry] = selectColumns(rows);
  log.push(selectEntry);

  return { rows: clean, log, removed, inputRows: rawRows.length };
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

/**
 * Formats a value the same way CSCI_177i_Final_Clean.csv does: decimals that
 * end within 9 places are written in full (0.4737625); longer ones are cut to
 * exactly 9 places, trailing zeros kept (0.875503160).
 */
export function formatValue(v: string | number | null): string {
  if (v === null) return "";
  if (typeof v !== "number") return v;
  if (Number.isInteger(v)) return String(v);
  const fixed = v.toFixed(9);
  return Number(fixed) === v ? String(v) : fixed;
}

/** Cleaned rows → CSV text (same columns, order and number format as the final CSV). */
export function toCSV(rows: CleanRow[]): string {
  const esc = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
  const lines = [CLEAN_COLUMNS.map(esc).join(",")];
  for (const r of rows) {
    lines.push(CLEAN_COLUMNS.map((c) => esc(formatValue(r[c]))).join(","));
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}
