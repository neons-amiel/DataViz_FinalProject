"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import UploadBox from "./UploadBox";
import StepLog from "./StepLog";
import CleaningImpact from "./dashboard/CleaningImpact";
import Dashboard from "./dashboard/Dashboard";
import { processFile, type Processed } from "@/lib/process";
import { FIESSchemaError, toCSV } from "@/lib/cleanFIES";

export default function Workspace() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Processed | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function run(file: File) {
    setBusy(true);
    setError(null);
    setData(null);
    try {
      const processed = await processFile(file, setStatus);
      setData(processed);
    } catch (e) {
      if (e instanceof FIESSchemaError) {
        setError(
          `This doesn't look like a FIES file. Missing ${e.missing.length} column${e.missing.length > 1 ? "s" : ""}: ${e.missing.slice(0, 5).join(", ")}${e.missing.length > 5 ? "…" : ""}`,
        );
      } else {
        setError(e instanceof Error ? e.message : "Something went wrong while processing the file.");
      }
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }

  useEffect(() => {
    if (data) resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [data]);

  function download() {
    if (!data) return;
    const blob = new Blob([toCSV(data.result.rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = data.fileName.replace(/\.csv$/i, "") + "_cleaned.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-ph-red">
              CSCI 177i · Data Visualization
            </p>
            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Upload the survey.
              <br />
              <span className="text-ph-blue">Get clean dashboards.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
              Drop in a Family Income and Expenditure Survey (FIES) CSV. Every cleaning step we
              first explored by hand in Tableau runs automatically, then the dashboards appear.
            </p>
            <div className="mt-8 flex items-center gap-3 text-sm text-muted">
              <span className="h-px w-10 bg-ph-gold" aria-hidden />
              Runs entirely in your browser — your file is never uploaded to a server.
            </div>
          </div>
          <UploadBox onRun={run} busy={busy} status={status} error={error} />
        </div>
      </section>

      {data && (
        <div ref={resultsRef} className="scroll-mt-4">
          {/* Results header */}
          <section className="border-b border-line">
            <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 pt-12 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-ph-red">Results</p>
                <h2 className="mt-1 text-3xl font-bold tracking-tight">{data.fileName}</h2>
                <p className="mt-2 text-muted">
                  {data.result.inputRows.toLocaleString()} households in →{" "}
                  <span className="font-semibold text-ink">
                    {data.result.rows.length.toLocaleString()}
                  </span>{" "}
                  clean households out
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={download}
                  className="flex items-center gap-2 rounded-md bg-ph-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-ph-blue-dark"
                >
                  <Download className="h-4 w-4" />
                  Download cleaned CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setData(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-ph-blue"
                >
                  <RotateCcw className="h-4 w-4" />
                  New file
                </button>
              </div>
            </div>
            <div className="mx-auto max-w-6xl px-6 py-10">
              <StepLog log={data.result.log} />
            </div>
          </section>

          <CleaningImpact comparison={data.comparison} removed={data.result.removed} />
          <Dashboard rows={data.result.rows} />
        </div>
      )}
    </>
  );
}
