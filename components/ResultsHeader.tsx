"use client";

import Link from "next/link";
import { Download, ArrowRight } from "lucide-react";
import { toCSV } from "@/lib/cleanFIES";
import type { Processed } from "@/lib/process";

type Props = {
  eyebrow: string;
  title: string;
  data: Processed;
  link: { href: string; label: string };
};

export default function ResultsHeader({ eyebrow, title, data, link }: Props) {
  function download() {
    const blob = new Blob([toCSV(data.result.rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = data.fileName.replace(/\.csv$/i, "") + "_cleaned.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-ph-red">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted">
            {data.fileName} · {data.result.inputRows.toLocaleString()} households in →{" "}
            <span className="font-semibold text-ink">
              {data.result.rows.length.toLocaleString()}
            </span>{" "}
            clean
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={link.href}
            className="flex items-center gap-2 rounded-md border border-line px-4 py-2.5 text-sm font-semibold hover:border-ph-blue"
          >
            {link.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={download}
            className="flex items-center gap-2 rounded-md bg-ph-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-ph-blue-dark"
          >
            <Download className="h-4 w-4" />
            Download cleaned CSV
          </button>
        </div>
      </div>
    </header>
  );
}
