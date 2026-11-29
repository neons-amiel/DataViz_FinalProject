/**
 * cleanFIES.ts
 *
 * Automated version of the cleaning process that produced CSCI_177i_Final_Clean.csv.
 * Input: raw rows from Papa Parse. Output: cleaned rows + a log of what each step did.
 *
 * TODO: implement the steps listed in components/PipelineSteps.tsx.
 */

export type RawRow = Record<string, string | number | null>;
export type CleanRow = Record<string, string | number | null>;

export type StepLog = {
  step: string;
  message: string;
};

export type CleanResult = {
  rows: CleanRow[];
  log: StepLog[];
};

export function cleanFIES(rows: RawRow[]): CleanResult {
  return { rows: rows as CleanRow[], log: [] };
}
