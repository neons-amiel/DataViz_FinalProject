import type { CSSProperties } from "react";
import { PH, pct, shortBracket } from "@/lib/format";

/** Shared look for every chart tooltip: light grey card, dark text, always on top. */
export const TOOLTIP = {
  contentStyle: {
    backgroundColor: "#F3F4F6",
    border: `1px solid ${PH.grid}`,
    borderRadius: 6,
    fontSize: 13,
    padding: "8px 12px",
  } satisfies CSSProperties,
  labelStyle: { color: PH.ink, fontWeight: 600, marginBottom: 4 } satisfies CSSProperties,
  itemStyle: { color: PH.ink, padding: 0 } satisfies CSSProperties,
  wrapperStyle: { zIndex: 20, outline: "none" } satisfies CSSProperties,
};

type Item = { name?: unknown; value?: unknown; color?: string };
type Props = { active?: boolean; payload?: readonly Item[]; label?: unknown };

/** Tooltip for the stacked spending-mix chart: swatches, top-of-stack first, compact. */
export function MixTooltip({ active, payload, label }: Props) {
  if (!active || !payload?.length) return null;
  const items = [...payload].reverse();
  return (
    <div
      className="rounded-md border border-line px-3 py-2 text-[13px] text-ink"
      style={{ backgroundColor: "#F3F4F6" }}
    >
      <p className="mb-1.5 font-semibold">Monthly income: {shortBracket(label)}</p>
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={String(item.name)} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0" style={{ background: item.color }} />
            <span className="flex-1">{String(item.name)}</span>
            <span className="pl-4 font-medium tabular-nums">{pct(Number(item.value))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
