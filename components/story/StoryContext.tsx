"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useData } from "../DataProvider";
import { INCOME_CLASS_ORDER, type CleanRow } from "@/lib/fies";
import { rowsByClass, summarizeClasses, type ClassSummary } from "@/lib/story";

type StoryContext = {
  rows: CleanRow[];
  /** Summaries for all 7 classes, computed once per upload. */
  groups: ClassSummary[];
  byClass: Map<string, CleanRow[]>;
  /** Classes ticked in "Compare income classes" (shared by every chapter). */
  selected: Set<string>;
  setSelected: (s: Set<string>) => void;
  /** Selected classes that have households. */
  active: ClassSummary[];
  activeRows: CleanRow[];
};

const Ctx = createContext<StoryContext | null>(null);

export function useStory() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStory must be used inside <StoryProvider>");
  return ctx;
}

/** Computes the class summaries once and keeps the class selection while moving between chapters. */
export default function StoryProvider({ children }: { children: ReactNode }) {
  const { data } = useData();
  const rows = useMemo(() => data?.result.rows ?? [], [data]);
  const groups = useMemo(() => summarizeClasses(rows), [rows]);
  const byClass = useMemo(() => rowsByClass(rows), [rows]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(INCOME_CLASS_ORDER));

  const value = useMemo(() => {
    const active = groups.filter((g) => selected.has(g.cls) && g.n > 0);
    const activeRows = active.flatMap((g) => byClass.get(g.cls) ?? []);
    return { rows, groups, byClass, selected, setSelected, active, activeRows };
  }, [rows, groups, byClass, selected]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
