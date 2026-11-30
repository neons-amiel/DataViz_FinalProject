"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { processFile, type Processed } from "@/lib/process";
import { FIESSchemaError } from "@/lib/cleanFIES";

type DataContext = {
  data: Processed | null;
  busy: boolean;
  status: string | null;
  error: string | null;
  /** Processes the file; resolves true on success. */
  run: (file: File) => Promise<boolean>;
  clear: () => void;
};

const Ctx = createContext<DataContext | null>(null);

export function useData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useData must be used inside <DataProvider>");
  return ctx;
}

/** Holds the uploaded and cleaned dataset so every page in the sidebar can use it. */
export default function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Processed | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      setData(await processFile(file, setStatus));
      return true;
    } catch (e) {
      if (e instanceof FIESSchemaError) {
        const m = e.missing;
        setError(
          `This doesn't look like a FIES file. Missing ${m.length} column${m.length > 1 ? "s" : ""}: ${m.slice(0, 5).join(", ")}${m.length > 5 ? "…" : ""}`,
        );
      } else {
        setError(e instanceof Error ? e.message : "Something went wrong while processing the file.");
      }
      return false;
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }, []);

  const clear = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return (
    <Ctx.Provider value={{ data, busy, status, error, run, clear }}>{children}</Ctx.Provider>
  );
}
