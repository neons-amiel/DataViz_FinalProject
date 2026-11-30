"use client";

import { useRef, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  X,
  ArrowRight,
  CircleAlert,
  LoaderCircle,
} from "lucide-react";

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Props = {
  onRun: (file: File) => void;
  busy: boolean;
  status: string | null;
  error: string | null;
};

export default function UploadBox({ onRun, busy, status, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function pick(f: File | undefined) {
    if (!f || busy) return;
    if (!f.name.toLowerCase().endsWith(".csv")) {
      setPickError("Please choose a .csv file.");
      setFile(null);
      return;
    }
    setPickError(null);
    setFile(f);
  }

  function clear() {
    setFile(null);
    setPickError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const shownError = pickError ?? error;

  return (
    <div className="rounded-lg border border-line bg-paper p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Upload dataset</h2>
        <span className="text-xs text-muted">.csv · FIES format</span>
      </div>

      <div
        role="button"
        tabIndex={0}
        aria-disabled={busy}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!busy && (e.key === "Enter" || e.key === " ")) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-12 text-center transition-colors ${
          busy
            ? "cursor-not-allowed border-line"
            : dragging
              ? "cursor-pointer border-ph-blue bg-wash"
              : "cursor-pointer border-line hover:border-ph-blue"
        }`}
      >
        <Upload className="mb-3 h-8 w-8 text-ph-blue" strokeWidth={1.75} />
        <p className="font-medium">
          Drag your CSV here, or <span className="text-ph-blue underline">browse</span>
        </p>
        <p className="mt-1 text-sm text-muted">e.g. Family Income and Expenditure.csv</p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>

      {shownError && (
        <p className="mt-3 flex items-start gap-2 text-sm text-ph-red">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{shownError}</span>
        </p>
      )}

      {file && (
        <div className="mt-4 flex items-center gap-3 rounded-md border border-line px-4 py-3">
          <FileSpreadsheet className="h-5 w-5 shrink-0 text-ph-blue" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted">{formatSize(file.size)}</p>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={clear}
              aria-label="Remove file"
              className="rounded p-1 text-muted hover:text-ph-red"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => file && onRun(file)}
        disabled={!file || busy}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-ph-blue px-4 py-3 font-semibold text-white transition-colors hover:bg-ph-blue-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        {busy ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            {status ?? "Working…"}
          </>
        ) : (
          <>
            Clean &amp; visualize
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </div>
  );
}
