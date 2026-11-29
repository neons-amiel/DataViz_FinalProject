"use client";

import { useRef, useState } from "react";
import { Upload, FileSpreadsheet, X, ArrowRight, CircleAlert } from "lucide-react";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function pick(f: File | undefined) {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".csv")) {
      setError("Please choose a .csv file.");
      setFile(null);
      return;
    }
    setError(null);
    setFile(f);
  }

  function clear() {
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleRun() {
    // TODO: send `file` to the Web Worker → Papa Parse → cleanFIES → dashboards
  }

  return (
    <div className="rounded-lg border border-line bg-paper p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Upload dataset</h2>
        <span className="text-xs text-muted">.csv · FIES format</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-12 text-center transition-colors ${
          dragging
            ? "border-ph-blue bg-wash"
            : "border-line hover:border-ph-blue"
        }`}
      >
        <Upload className="mb-3 h-8 w-8 text-ph-blue" strokeWidth={1.75} />
        <p className="font-medium">
          Drag your CSV here, or <span className="text-ph-blue underline">browse</span>
        </p>
        <p className="mt-1 text-sm text-muted">
          e.g. Family Income and Expenditure.csv
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-sm text-ph-red">
          <CircleAlert className="h-4 w-4" />
          {error}
        </p>
      )}

      {file && (
        <div className="mt-4 flex items-center gap-3 rounded-md border border-line px-4 py-3">
          <FileSpreadsheet className="h-5 w-5 shrink-0 text-ph-blue" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted">{formatSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={clear}
            aria-label="Remove file"
            className="rounded p-1 text-muted hover:text-ph-red"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleRun}
        disabled={!file}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-ph-blue px-4 py-3 font-semibold text-white transition-colors hover:bg-ph-blue-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        Clean &amp; visualize
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
