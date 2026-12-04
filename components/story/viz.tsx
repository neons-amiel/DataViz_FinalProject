import type { CSSProperties, ReactNode } from "react";
import { HEAT_STEPS } from "@/lib/story";

/* Formatters ---------------------------------------------------------- */
const whole = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 0 });
const centavo = new Intl.NumberFormat("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (v: number) => (Number.isFinite(v) ? `₱${whole.format(v)}` : "—");
export const cents = (v: number) => (Number.isFinite(v) ? `₱${centavo.format(v)}` : "—");
export const percent = (v: number) => (Number.isFinite(v) ? `${v.toFixed(1)}%` : "—");
export const count = (v: number) => v.toLocaleString("en-PH");

/* Layout -------------------------------------------------------------- */
export function Block({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <section className="viz">
      <div className="viz-head">
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function Legend({ items }: { items: [string, string][] }) {
  return (
    <div className="legend">
      {items.map(([label, color]) => (
        <span key={label} className="key" style={{ "--key": color } as CSSProperties}>
          {label}
        </span>
      ))}
    </div>
  );
}

/** Legend for a stepped color scale: low label, solid swatches, high label. */
export function StepLegend({ low, high, steps = HEAT_STEPS }: { low: string; high: string; steps?: string[] }) {
  return (
    <div className="legend">
      <span>{low}</span>
      <span className="steps" aria-hidden>
        {steps.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </span>
      <span>{high}</span>
    </div>
  );
}

/* Bars ---------------------------------------------------------------- */
export function Bar({
  value,
  max,
  format,
  color = "var(--blue)",
}: {
  value: number;
  max: number;
  format: (v: number) => string;
  color?: string;
}) {
  const width = Number.isFinite(value) && max > 0 ? Math.max(0, Math.min(100, (100 * value) / max)) : 0;
  return (
    <span className="bar-measure">
      <span className="bar-track" aria-hidden>
        <span className="bar-fill" style={{ width: `${width}%`, "--series": color } as CSSProperties} />
      </span>
      <span className="bar-value">{format(value)}</span>
    </span>
  );
}

export function ClassName({ name, color }: { name: string; color?: string }) {
  return (
    <span className="bar-name">
      {color && <i style={{ background: color }} aria-hidden />}
      {name}
    </span>
  );
}

type Item = { cls: string; color: string };

export function ValueBars<T extends Item>({
  items,
  value,
  max,
  format,
  color,
}: {
  items: T[];
  value: (t: T) => number;
  max: number;
  format: (v: number) => string;
  color?: string | ((t: T) => string);
}) {
  return (
    <div className="bar-table">
      {items.map((t) => (
        <div key={t.cls} className="bar-row">
          <ClassName name={t.cls} color={t.color} />
          <Bar value={value(t)} max={max} format={format} color={typeof color === "function" ? color(t) : color} />
        </div>
      ))}
    </div>
  );
}

export function MultiBars<T extends Item>({
  items,
  series,
  max,
  format,
}: {
  items: T[];
  series: [string, (t: T) => number, string][];
  max: number;
  format: (v: number) => string;
}) {
  return (
    <div className="bar-table">
      {items.map((t) => (
        <div key={t.cls} className="bar-row" role="group" aria-label={t.cls}>
          <ClassName name={t.cls} color={t.color} />
          <div className="bar-series">
            {series.map(([label, value, color]) => (
              <div key={label} className="bar-series-row">
                <span className="bar-series-label">{label}</span>
                <Bar value={value(t)} max={max} format={format} color={color} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * One full-width bar per class for a part-of-whole pair (e.g. rice within food):
 * the outer bar is the total share, the inner segment the part. Name and values
 * sit above the bar so it gets the whole width, even in a half-width column.
 */
export function NestedBars<T extends Item>({
  items,
  outer,
  inner,
  max,
  format,
}: {
  items: T[];
  outer: [string, (t: T) => number, string];
  inner: [string, (t: T) => number, string];
  max: number;
  format: (v: number) => string;
}) {
  const pct = (v: number) => (Number.isFinite(v) && max > 0 ? Math.max(0, Math.min(100, (100 * v) / max)) : 0);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  return (
    <div className="nest-table">
      {items.map((t) => {
        const o = outer[1](t);
        const i = inner[1](t);
        return (
          <div key={t.cls} className="nest-row" role="group" aria-label={`${t.cls}: ${outer[0]} ${format(o)}, ${inner[0]} ${format(i)}`}>
            <div className="nest-head">
              <ClassName name={t.cls} color={t.color} />
              <span className="nest-values">
                <span style={{ "--series": outer[2] } as CSSProperties}>{outer[0]} <b>{format(o)}</b></span>
                <span style={{ "--series": inner[2] } as CSSProperties}>{inner[0]} <b>{format(i)}</b></span>
              </span>
            </div>
            <div className="nest-track" aria-hidden>
              <span className="nest-outer" style={{ width: `${pct(o)}%`, background: outer[2] }} />
              <span className="nest-inner" style={{ width: `${pct(Math.min(i, o))}%`, background: inner[2] }} />
            </div>
          </div>
        );
      })}
      <div className="nest-axis" aria-hidden>
        {ticks.map((v) => (
          <span key={v} style={{ left: `${pct(v)}%` }}>{format(v).replace(".0%", "%")}</span>
        ))}
      </div>
    </div>
  );
}

/** Rounds a max up to a tidy number so bars leave a little headroom. */
export function niceMax(v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(v));
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * mag >= v * 1.05) ?? 10;
  return step * mag;
}
