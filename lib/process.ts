/**
 * process.ts — upload → Papa Parse → cleanFIES → comparison.
 * Runs in the browser; nothing is sent to a server.
 */

import Papa from "papaparse";
import { cleanFIES, type CleanResult } from "./cleanFIES";
import { compareRawVsClean, type Comparison } from "./compare";
import type { RawRow } from "./fies";

export type Processed = {
  fileName: string;
  result: CleanResult;
  comparison: Comparison;
};

function parseCSV(file: File): Promise<{ rows: RawRow[]; headers: string[] }> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.replace(/^﻿/, "").trim(),
      complete: (res) => resolve({ rows: res.data, headers: res.meta.fields ?? [] }),
      error: (err) => reject(new Error(`Could not read the CSV: ${err.message}`)),
    });
  });
}

/** Lets the browser repaint (so status text updates) before heavy work. */
const nextFrame = () => new Promise((r) => setTimeout(r, 30));

export async function processFile(
  file: File,
  onStatus: (status: string) => void,
): Promise<Processed> {
  onStatus("Reading CSV…");
  await nextFrame();
  const { rows, headers } = await parseCSV(file);
  if (rows.length === 0) throw new Error("The CSV has no data rows.");

  onStatus(`Cleaning ${rows.length.toLocaleString()} households…`);
  await nextFrame();
  const result = cleanFIES(rows, headers);

  onStatus("Comparing raw and cleaned data…");
  await nextFrame();
  const comparison = compareRawVsClean(rows, result.rows, headers.length);

  return { fileName: file.name, result, comparison };
}
