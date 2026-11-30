"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import type { StepLog as Entry } from "@/lib/cleanFIES";

/** Reveals the pipeline log one step at a time, like a live run. */
export default function StepLog({ log }: { log: Entry[] }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    const id = setInterval(() => {
      setShown((n) => {
        if (n >= log.length) {
          clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, 140);
    return () => clearInterval(id);
  }, [log]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">Cleaning log</h3>
        <span className="text-sm tabular-nums text-muted">
          {Math.min(shown, log.length)} / {log.length} steps
        </span>
      </div>
      <ol className="overflow-hidden rounded-lg border border-line">
        {log.slice(0, shown).map((entry, i) => (
          <li
            key={entry.step}
            className="flex gap-4 border-b border-line bg-paper px-5 py-3 last:border-b-0"
          >
            <span className="w-6 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-ph-red">
              {String(i + 1).padStart(2, "0")}
            </span>
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-ph-blue" strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="font-medium">{entry.step}</p>
              <p className="text-sm text-muted">{entry.detail}</p>
            </div>
            {entry.removed ? (
              <span className="self-center whitespace-nowrap rounded bg-ph-red px-2 py-0.5 text-xs font-semibold text-white">
                −{entry.removed.toLocaleString()} rows
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
