/**
 * compare.ts — what the cleaning changed between the raw upload and the
 * cleaned table, for the "Original vs Cleaned" page.
 */

import { RAW, REGIONS, REMOVED_COLUMN_GROUPS, regionCode, type CleanRow, type RawRow } from "./fies";
import { householdsByClass } from "./aggregate";

export type RegionLabelChange = {
  raw: string;
  code: string;
  name: string;
  island: string;
  households: number;
  change: string; // "No change", "Typo fixed", ...
};

export type OccupationCount = { occupation: string; households: number; changed: boolean };

export type Comparison = {
  rows: { raw: number; clean: number };
  columns: { raw: number; clean: number };
  regionLabels: RegionLabelChange[];
  relabelledOccupations: number;
  topOccupationsRaw: OccupationCount[];
  topOccupationsClean: OccupationCount[];
  incomeClasses: { cls: string; households: number }[];
  removedColumnGroups: typeof REMOVED_COLUMN_GROUPS;
};

function describeChange(raw: string, code: string, name: string): string {
  const notes: string[] = [];
  if (raw !== raw.trim()) notes.push("Stray space removed");
  const rawName = raw.includes("-") ? raw.split("-").slice(1).join("-").trim() : "";
  if (!rawName && name !== code) notes.push("Full name added");
  else if (rawName && rawName !== name) notes.push("Typo fixed");
  return notes.length ? notes.join(" · ") : "No change";
}

function topCounts(values: string[], n: number, changedValue: string): OccupationCount[] {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([occupation, households]) => ({ occupation, households, changed: occupation === changedValue }));
}

export function compareRawVsClean(raw: RawRow[], clean: CleanRow[], rawColumnCount: number): Comparison {
  // Region labels as they appear in the raw file
  const labelCounts = new Map<string, number>();
  for (const r of raw) {
    const label = r[RAW.region] ?? "";
    labelCounts.set(label, (labelCounts.get(label) ?? 0) + 1);
  }
  const order = [...REGIONS.keys()];
  const regionLabels = [...labelCounts.entries()]
    .map(([label, households]) => {
      const code = regionCode(label);
      const [island, name] = REGIONS.get(code) ?? ["—", "Unknown region"];
      return { raw: label, code, name, island, households, change: describeChange(label, code, name) };
    })
    .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));

  const rawOccupations = raw.map((r) => r[RAW.occupation] ?? "");
  const cleanOccupations = clean.map((r) => String(r["Household Head Occupation"] ?? ""));

  return {
    rows: { raw: raw.length, clean: clean.length },
    columns: { raw: rawColumnCount, clean: clean[0] ? Object.keys(clean[0]).length : 0 },
    regionLabels,
    relabelledOccupations: rawOccupations.filter((o) => o === "NA").length,
    topOccupationsRaw: topCounts(rawOccupations, 6, "NA"),
    topOccupationsClean: topCounts(cleanOccupations, 6, "Unemployed"),
    incomeClasses: householdsByClass(clean),
    removedColumnGroups: REMOVED_COLUMN_GROUPS,
  };
}
