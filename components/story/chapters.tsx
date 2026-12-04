"use client";

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useStory } from "./StoryContext";
import {
  Block,
  ClassName,
  Empty,
  Legend,
  MultiBars,
  NestedBars,
  ValueBars,
  cents,
  count,
  money,
  niceMax,
  percent,
} from "./viz";
import {
  CATEGORIES,
  CLASS_COLORS,
  FAMILY_SIZES,
  HEAT_STEPS,
  averageBudget,
  equalBins,
  familyGroup,
  foodBurden,
  foodBurdenByFamilySize,
  heatStep,
  income,
  monthly,
  regionFoodBurden,
  sample,
  type BoxStat,
  type Budget,
  type ClassSummary,
} from "@/lib/story";
import { INCOME_CLASS_ORDER, REGIONS, type CleanRow } from "@/lib/fies";
import { MAP_VIEWBOX, REGION_PATHS } from "@/lib/phMap";

const by = <T,>(xs: T[], f: (x: T) => number) => [...xs].sort((a, b) => f(b) - f(a));
const B = ({ children }: { children: ReactNode }) => <strong>{children}</strong>;

/* =================================================================== */
/* Takeaways (left-hand copy of each spread)                           */
/* =================================================================== */

export function Takeaway({ chapter }: { chapter: number }) {
  const { active, rows } = useStory();
  if (!active.length) return <>Select at least one income class to see this chapter.</>;
  const first = active[0];
  const last = active[active.length - 1];
  const one = active.length === 1;

  switch (chapter) {
    case 1:
      return one ? (
        <>For {first.cls} households, a median of <B>{cents(first.foodBurden)}</B> of every ₱100 goes to food.</>
      ) : (
        <>
          Out of every ₱100, food takes <B>{cents(first.foodBurden)}</B> for {first.cls} households — but only{" "}
          <B>{cents(last.foodBurden)}</B> for {last.cls} households.
        </>
      );
    case 2: {
      const most = by(active, (g) => g.n)[0];
      return (
        <>
          <B>{percent(most.share)}</B> of all households are {most.cls === "Poor" ? "Poor" : `in the ${most.cls}`}.{" "}
          {!one && (
            <>
              The median {last.cls} household earns <B>{money(last.income)}</B> a month,{" "}
              {(last.income / first.income).toFixed(0)}× the {money(first.income)} of a {first.cls} household.
            </>
          )}
        </>
      );
    }
    case 3: {
      const top = by(active, (g) => g.categories[0])[0];
      return (
        <>
          Food is the biggest slice for every class, peaking at <B>{percent(top.categories[0])}</B> of income for {top.cls}{" "}
          households. Education and healthcare each take around 1–2% or less.
        </>
      );
    }
    case 4:
      return one ? (
        <>
          A {first.cls} household spends a median of <B>{money(first.food)}</B> a month on food; rice alone takes{" "}
          <B>{percent(first.riceBurden)}</B> of income.
        </>
      ) : (
        <>
          {last.cls} households spend more on food in pesos (<B>{money(last.food)}</B> vs {money(first.food)} a month), yet it
          is only <B>{percent(last.foodBurden)}</B> of their income, against <B>{percent(first.foodBurden)}</B> for{" "}
          {first.cls} households.
        </>
      );
    case 5: {
      const top = by(active, (g) => g.basic)[0];
      return (
        <>
          Food, housing and water take <B>{percent(top.basic)}</B> of income for {top.cls} households, leaving a median of{" "}
          <B>{money(top.beyond)}</B> a month for everything else.
        </>
      );
    }
    case 6:
      return one ? (
        <>A {first.cls} household spends <B>{money(first.perMember.education)}</B> a month on education per family member.</>
      ) : (
        <>
          Per family member, {last.cls} households spend <B>{money(last.perMember.education)}</B> a month on education;{" "}
          {first.cls} households spend <B>{money(first.perMember.education)}</B>.
        </>
      );
    case 7: {
      const regions = regionFoodBurden(rows).filter((r) => r.n);
      const ranked = by(regions, (r) => r.median);
      const hi = ranked[0];
      const lo = ranked[ranked.length - 1];
      return (
        <>
          Food burden is highest in <B>{hi.name}</B> ({percent(hi.median)} of income) and lowest in <B>{lo.name}</B> (
          {percent(lo.median)}). It also rises with family size.
        </>
      );
    }
    case 8:
      return <>Pick an income class, region and family size to see how a typical household&rsquo;s monthly peso is split.</>;
    case 9: {
      const ranked = by(active, (g) => g.basic);
      const hi = ranked[0];
      const lo = ranked[ranked.length - 1];
      return one ? (
        <>For {hi.cls} households, basic necessities take <B>{percent(hi.basic)}</B> of income at the median.</>
      ) : (
        <>
          Basic necessities take <B>{percent(hi.basic)}</B> of income for {hi.cls} households and{" "}
          <B>{percent(lo.basic)}</B> for {lo.cls} households — the gap that shapes everything else.
        </>
      );
    }
  }
  return null;
}

/* =================================================================== */
/* Figures                                                             */
/* =================================================================== */

export function Figures({ chapter }: { chapter: number }) {
  const { active } = useStory();
  if (chapter !== 7 && chapter !== 8 && !active.length) {
    return <Empty>Select at least one income class under &ldquo;Compare income classes&rdquo;.</Empty>;
  }
  switch (chapter) {
    case 1: return <Chapter1 items={active} />;
    case 2: return <Chapter2 items={active} />;
    case 3: return <Chapter3 items={active} />;
    case 4: return <Chapter4 items={active} />;
    case 5: return <Chapter5 items={active} />;
    case 6: return <Chapter6 items={active} />;
    case 7: return <Chapter7 />;
    case 8: return <Chapter8 />;
    case 9: return <Chapter9 items={active} />;
  }
  return null;
}

/* Chapter 1 ----------------------------------------------------------- */
function Tree({ g }: { g: ClassSummary }) {
  return (
    <figure className="tree">
      <h3>{g.cls}</h3>
      <div className="tree-plot" aria-hidden>
        <div className="tree-food" style={{ width: `${g.foodBurden}%` }}>
          <strong>{money(g.foodBurden)}</strong>
        </div>
      </div>
      <figcaption className="tree-caption">
        <span>Food <strong>{cents(g.foodBurden)}</strong></span>
        <span>Everything else <strong>{cents(100 - g.foodBurden)}</strong></span>
      </figcaption>
    </figure>
  );
}

function Chapter1({ items }: { items: ClassSummary[] }) {
  const main = items.length > 2 ? [items[0], items[items.length - 1]] : items;
  const more = items.filter((g) => !main.includes(g));
  return (
    <Block title="What ₱100 has to cover" subtitle="Median share of every ₱100 of income spent on food, by income class">
      <div className="treemaps tree-pair">{main.map((g) => <Tree key={g.cls} g={g} />)}</div>
      {more.length > 0 && <div className="treemaps">{more.map((g) => <Tree key={g.cls} g={g} />)}</div>}
      <Legend items={[["Food", "var(--gold)"], ["Everything else", "var(--slate)"]]} />
    </Block>
  );
}

/* Chapter 2 ----------------------------------------------------------- */
function Chapter2({ items }: { items: ClassSummary[] }) {
  const { rows } = useStory();
  const shareMax = niceMax(Math.max(...items.map((g) => g.share)));
  const incomeMax = niceMax(Math.max(...items.map((g) => g.income)));
  return (
    <Block title="Households and incomes by class" subtitle={`Share of all ${count(rows.length)} households · Median monthly household income`}>
      <div className="bar-table">
        <div className="bar-row two bar-headers">
          <span>Income class</span>
          <span>Share of households</span>
          <span>Median monthly income</span>
        </div>
        {items.map((g) => (
          <div key={g.cls} className="bar-row two">
            <ClassName name={g.cls} color={g.color} />
            <BarCell value={g.share} max={shareMax} format={percent} color="var(--red)" />
            <BarCell value={g.income} max={incomeMax} format={money} color="var(--blue)" />
          </div>
        ))}
      </div>
    </Block>
  );
}

function BarCell(props: { value: number; max: number; format: (v: number) => string; color: string }) {
  const width = Math.max(0, Math.min(100, (100 * props.value) / props.max));
  return (
    <span className="bar-measure">
      <span className="bar-track" aria-hidden>
        <span className="bar-fill" style={{ width: `${width}%`, background: props.color }} />
      </span>
      <span className="bar-value">{props.format(props.value)}</span>
    </span>
  );
}

/* Chapter 3 ----------------------------------------------------------- */
function Chapter3({ items }: { items: ClassSummary[] }) {
  const labels = ["<1%", "1–2%", "2–5%", "5–10%", "10–20%", "20–40%", "40%+"];
  return (
    <Block title="Share of income spent on each category" subtitle="Median percentage of household income · darker = bigger share">
      <div className="table-scroll" role="region" aria-label="Spending heatmap" tabIndex={0}>
        <table className="heatmap">
          <thead>
            <tr>
              <th scope="col">Income class</th>
              {CATEGORIES.map((c) => (
                <th key={c.key} scope="col">{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((g) => (
              <tr key={g.cls}>
                <th scope="row">{g.cls}</th>
                {g.categories.map((v, i) => {
                  const step = heatStep(v);
                  return (
                    <td key={i} style={{ background: HEAT_STEPS[step], color: step >= 5 ? "#fff" : "#111827" }}>
                      {percent(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="legend">
        {HEAT_STEPS.map((c, i) => (
          <span key={c} className="key" style={{ "--key": c } as CSSProperties}>{labels[i]}</span>
        ))}
      </div>
      <p className="viz-note">Bins are uneven on purpose: most categories are under 5% of income, food is 8–57%.</p>
    </Block>
  );
}

/* Chapter 4 ----------------------------------------------------------- */
function Scatter({ items }: { items: ClassSummary[] }) {
  const { byClass } = useStory();
  const points = useMemo(() => {
    const all = items.flatMap((g) => byClass.get(g.cls) ?? []);
    return sample(all, 3000).map((r) => ({
      x: monthly(income(r)),
      y: foodBurden(r),
      color: CLASS_COLORS[String(r["Income classification"])],
      cls: String(r["Income classification"]),
    }));
  }, [items, byClass]);

  const left = 50, right = 690, top = 14, bottom = 268;
  const logMin = Math.log(800), logMax = Math.log(1_000_000);
  const x = (v: number) => left + ((Math.log(Math.max(v, 800)) - logMin) / (logMax - logMin)) * (right - left);
  const y = (v: number) => bottom - (Math.min(v, 100) / 100) * (bottom - top);
  const xTicks = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000];
  const fmtTick = (v: number) => (v >= 1_000_000 ? "₱1M" : `₱${v / 1000}k`);
  const capped = points.filter((p) => p.y > 100).length;

  return (
    <>
      <div className="chart-scroll table-scroll" role="region" aria-label="Income and food burden scatter plot" tabIndex={0}>
        <svg className="chart-svg" viewBox="0 0 720 330" role="img" aria-label={`Scatter plot of ${count(points.length)} households`}>
          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line className="gridline" x1={left} x2={right} y1={y(v)} y2={y(v)} />
              <text x={left - 8} y={y(v) + 4} textAnchor="end">{v}%</text>
            </g>
          ))}
          {xTicks.map((v) => (
            <g key={v}>
              <line className="gridline" x1={x(v)} x2={x(v)} y1={top} y2={bottom} />
              <text x={x(v)} y={290} textAnchor="middle">{fmtTick(v)}</text>
            </g>
          ))}
          <line className="axis" x1={left} x2={right} y1={bottom} y2={bottom} />
          <line className="axis" x1={left} x2={left} y1={top} y2={bottom} />
          {points.map((p, i) => (
            <circle key={i} cx={x(p.x).toFixed(1)} cy={y(p.y).toFixed(1)} r={2.4} fill={p.color} fillOpacity={0.55}>
              <title>{`${p.cls} · ${money(p.x)}/month · ${percent(p.y)} on food`}</title>
            </circle>
          ))}
          <text className="axis-title" x={(left + right) / 2} y={318} textAnchor="middle">Monthly household income (log scale)</text>
        </svg>
      </div>
      <Legend items={items.map((g) => [g.cls, g.color])} />
      <p className="viz-note">
        An evenly spaced sample of {count(points.length)} households is shown.
        {capped > 0 && ` ${count(capped)} households spending more than their income on food are pinned to the 100% line.`}
      </p>
    </>
  );
}

function Chapter4({ items }: { items: ClassSummary[] }) {
  return (
    <>
      <Block title="Income and food burden" subtitle="Each dot is a household; higher = more of its income goes to food">
        <Scatter items={items} />
      </Block>
      <div className="split-viz">
        <Block title="Food spending in pesos" subtitle="Median monthly food spending">
          <ValueBars items={items} value={(g) => g.food} max={niceMax(Math.max(...items.map((g) => g.food)))} format={money} color="var(--gold-dark)" />
        </Block>
        <Block title="Food and rice burden" subtitle="Median share of household income">
          <NestedBars
            items={items}
            outer={["Food", (g) => g.foodBurden, "var(--red)"]}
            inner={["Rice", (g) => g.riceBurden, "var(--gold)"]}
            max={niceMax(Math.max(...items.map((g) => g.foodBurden)))}
            format={percent}
          />
          <Legend items={[["Food (whole bar)", "var(--red)"], ["Rice (part of food)", "var(--gold)"]]} />
        </Block>
      </div>
    </>
  );
}

/* Chapter 5 ----------------------------------------------------------- */
function Chapter5({ items }: { items: ClassSummary[] }) {
  return (
    <Block title="How much is left after the basics?" subtitle="Each bar is 100% of household income">
      {items.map((g) => (
        <div key={g.cls} className="stack-row">
          <div className="stack-label">
            <strong>{g.cls}</strong>
            <span>{money(g.beyond)} left per month at the median</span>
          </div>
          <div className="stack" aria-hidden>
            <span style={{ width: `${g.basic}%`, background: "var(--gold)" }} />
            <span style={{ width: `${100 - g.basic}%`, background: "var(--blue-soft)" }} />
          </div>
          <div className="stack-values">
            <span>Food, housing & water {percent(g.basic)}</span>
            <span>Beyond basics {percent(100 - g.basic)}</span>
          </div>
        </div>
      ))}
      <Legend items={[["Food, housing & water", "var(--gold)"], ["Income beyond basics", "var(--blue-soft)"]]} />
    </Block>
  );
}

/* Chapter 6 ----------------------------------------------------------- */
function Chapter6({ items }: { items: ClassSummary[] }) {
  const { groups } = useStory();
  const max = niceMax(Math.max(...groups.flatMap((g) => [g.perMember.education, g.perMember.health, g.perMember.communication])));
  return (
    <Block title="Spending per family member" subtitle="Median monthly pesos per person">
      <MultiBars
        items={items}
        series={[
          ["Education", (g) => g.perMember.education, "var(--blue)"],
          ["Healthcare", (g) => g.perMember.health, "var(--red)"],
          ["Communication", (g) => g.perMember.communication, "var(--gold-dark)"],
        ]}
        max={max}
        format={money}
      />
    </Block>
  );
}

/* Chapter 7 ----------------------------------------------------------- */
function BoxPlot({ stats }: { stats: BoxStat[] }) {
  if (!stats.length) return <Empty>No households match this selection.</Empty>;
  const left = 54, right = 640;
  const x = (v: number) => left + (Math.min(Math.max(v, 0), 100) / 100) * (right - left);
  const rowH = 30;
  const height = 30 + stats.length * rowH + 20;
  return (
    <div className="chart-scroll table-scroll" role="region" aria-label="Food burden by family size" tabIndex={0}>
      <svg className="chart-svg" viewBox={`0 0 665 ${height}`} role="img" aria-label="Box plots of food burden by family size">
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line className="gridline" x1={x(v)} x2={x(v)} y1={8} y2={height - 26} />
            <text x={x(v)} y={height - 8} textAnchor="middle">{v}%</text>
          </g>
        ))}
        {stats.map((s, i) => {
          const y = 24 + i * rowH;
          return (
            <g key={s.group}>
              <text x={40} y={y + 4} textAnchor="end">{s.group}</text>
              <line x1={x(s.p5)} x2={x(s.p95)} y1={y} y2={y} stroke="#5b6b7c" />
              <line x1={x(s.p5)} x2={x(s.p5)} y1={y - 6} y2={y + 6} stroke="#5b6b7c" />
              <line x1={x(s.p95)} x2={x(s.p95)} y1={y - 6} y2={y + 6} stroke="#5b6b7c" />
              <rect x={x(s.q1)} y={y - 8} width={Math.max(1, x(s.q3) - x(s.q1))} height={16} fill="#e6ecf7" stroke="#0038a8" />
              <line x1={x(s.median)} x2={x(s.median)} y1={y - 8} y2={y + 8} stroke="#ce1126" strokeWidth={2.5} />
              <title>{`${s.group} member(s): median ${percent(s.median)}, middle half ${percent(s.q1)}–${percent(s.q3)}, ${count(s.n)} households`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Chapter7() {
  const { rows } = useStory();
  const [cls, setCls] = useState("");
  const [size, setSize] = useState("");
  const [region, setRegion] = useState("");

  const filtered = useMemo(
    () => rows.filter((r) => (!cls || r["Income classification"] === cls) && (!size || familyGroup(r) === size)),
    [rows, cls, size],
  );
  const stats = useMemo(() => regionFoodBurden(filtered), [filtered]);
  const bins = useMemo(() => equalBins(stats.map((s) => s.median)), [stats]);
  const colorFor = (v: number) => (Number.isFinite(v) ? MAP_STEPS[Math.min(heatStep(v, bins), MAP_STEPS.length - 1)] : "#d1d5db");
  const current = stats.find((s) => s.code === region);
  const boxRows = useMemo(
    () => rows.filter((r) => (!cls || r["Income classification"] === cls) && (!region || r["Region Code"] === region)),
    [rows, cls, region],
  );
  const box = useMemo(() => foodBurdenByFamilySize(boxRows), [boxRows]);
  const regionName = region ? REGIONS.get(region)?.[1] : "All regions";

  return (
    <Block title="Food burden across the Philippines" subtitle="Median share of income spent on food · 17-region layout used by the survey">
      <div className="local-controls">
        <label>
          Income class
          <select value={cls} onChange={(e) => setCls(e.target.value)}>
            <option value="">All classes</option>
            {INCOME_CLASS_ORDER.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>
          Family size
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">All family sizes</option>
            {FAMILY_SIZES.map((s) => <option key={s} value={s}>{s} {s === "1" ? "member" : "members"}</option>)}
          </select>
        </label>
        <button type="button" className="button" onClick={() => { setCls(""); setSize(""); setRegion(""); }}>
          Reset map
        </button>
      </div>

      <div className="map-layout">
        <div>
          <div className="map-shell">
            <svg viewBox={MAP_VIEWBOX} role="group" aria-label="Choropleth map of 17 Philippine regions">
              {stats.map((s) => (
                <path
                  key={s.code}
                  className="map-region"
                  d={REGION_PATHS[s.code]}
                  fill={colorFor(s.median)}
                  fillRule="evenodd"
                  role="button"
                  tabIndex={0}
                  aria-pressed={region === s.code}
                  aria-label={`${s.name}, ${s.n ? percent(s.median) : "no households"}`}
                  onClick={() => setRegion(region === s.code ? "" : s.code)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setRegion(region === s.code ? "" : s.code); }}
                >
                  <title>{`${s.name} · ${s.n ? percent(s.median) : "no households"}`}</title>
                </path>
              ))}
            </svg>
          </div>
          <div className="legend">
            {MAP_STEPS.map((c, i) => {
              const lo = i === 0 ? null : bins[i - 1];
              const hi = bins[i];
              const label = lo == null ? `< ${hi}%` : hi == null ? `${lo}%+` : `${lo}–${hi}%`;
              return bins.length ? <span key={c} className="key" style={{ "--key": c } as CSSProperties}>{label}</span> : null;
            })}
          </div>
        </div>
        <div>
          <div className="map-result" role="status">
            {current ? (
              <>
                <h3>{current.name}</h3>
                <p><strong>{percent(current.median)}</strong> median food burden</p>
                <p className="viz-note">{count(current.n)} matching households</p>
              </>
            ) : (
              <>
                <h3>Explore a region</h3>
                <p className="viz-note">Click a region on the map or in the list to see its median and focus the box plot below.</p>
              </>
            )}
          </div>
          <ul className="map-region-list">
            {by(stats, (s) => (Number.isFinite(s.median) ? s.median : -1)).map((s) => (
              <li key={s.code}>
                <button type="button" aria-pressed={region === s.code} onClick={() => setRegion(region === s.code ? "" : s.code)}>
                  <span>{s.name}</span>
                  <b>{s.n ? percent(s.median) : "—"}</b>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="box-wrap">
        <div className="viz-head">
          <h3>Food burden by family size</h3>
          <p>{regionName} · {cls || "All classes"} · box = middle half of households, red line = median, whiskers = 5th–95th percentile</p>
        </div>
        <BoxPlot stats={box} />
      </div>
    </Block>
  );
}

const MAP_STEPS = ["#FDE9A0", "#FCD116", "#F4A93A", "#E8743B", "#CE1126"];

/* Chapter 8 ----------------------------------------------------------- */
function BudgetCard({ title, meta, budget, alt }: { title: string; meta: string; budget: Budget | null; alt?: boolean }) {
  if (!budget) {
    return (
      <article className={`budget ${alt ? "alt" : ""}`}>
        <h3>{title}</h3>
        <p className="budget-meta">No households match this selection.</p>
      </article>
    );
  }
  const parts = [...budget.parts, { key: "rest", name: "Everything else", color: "#dfe5ec", value: budget.remaining }];
  return (
    <article className={`budget ${alt ? "alt" : ""}`}>
      <h3>{title}</h3>
      <p className="budget-meta">{count(budget.n)} households · {meta}</p>
      <p className="budget-income">{money(budget.income)}<span className="budget-meta"> / month</span></p>
      <div className="stack" aria-hidden>
        {parts.map((p) => (
          <span key={p.key} style={{ width: `${Math.max(0, (100 * p.value) / budget.income)}%`, background: p.color }} />
        ))}
      </div>
      <dl>
        {parts.map((p) => (
          <div key={p.key}>
            <dt><span className="key" style={{ "--key": p.color } as CSSProperties}>{p.name}</span></dt>
            <dd>{money(p.value)} <span className="budget-meta">· {percent((100 * p.value) / budget.income)}</span></dd>
          </div>
        ))}
        <div className="rice-line">
          <dt>Of food, rice</dt>
          <dd>{money(budget.rice)}</dd>
        </div>
      </dl>
    </article>
  );
}

function Chapter8() {
  const { rows } = useStory();
  const [cls, setCls] = useState("Poor");
  const [region, setRegion] = useState("");
  const [size, setSize] = useState("");

  const match = (r: CleanRow) =>
    (!cls || r["Income classification"] === cls) &&
    (!region || r["Region Code"] === region) &&
    (!size || familyGroup(r) === size);

  const mine = useMemo(() => averageBudget(rows.filter(match)), [rows, cls, region, size]); // eslint-disable-line react-hooks/exhaustive-deps
  const national = useMemo(() => averageBudget(rows), [rows]);
  const label = [cls || "All classes", region ? REGIONS.get(region)?.[1] : "All regions", size ? `${size} member${size === "1" ? "" : "s"}` : "Any family size"].join(" · ");

  return (
    <Block title="Explore a household budget" subtitle="Average monthly pesos for the households matching your selection">
      <div className="local-controls">
        <label>
          Income class
          <select value={cls} onChange={(e) => setCls(e.target.value)}>
            <option value="">All classes</option>
            {INCOME_CLASS_ORDER.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>
          Region
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">All regions</option>
            {[...REGIONS.entries()].map(([code, [, name]]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label>
          Family size
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            <option value="">Any family size</option>
            {FAMILY_SIZES.map((s) => <option key={s} value={s}>{s} {s === "1" ? "member" : "members"}</option>)}
          </select>
        </label>
        <button type="button" className="button" onClick={() => { setCls("Poor"); setRegion(""); setSize(""); }}>
          Reset
        </button>
      </div>
      <div className="explorer-grid">
        <BudgetCard title="Your selection" meta={label} budget={mine} />
        <BudgetCard title="All Filipino households" meta="National average, for comparison" budget={national} alt />
      </div>
    </Block>
  );
}

/* Chapter 9 ----------------------------------------------------------- */
function Chapter9({ items }: { items: ClassSummary[] }) {
  const { groups } = useStory();
  const maxOf = (f: (g: ClassSummary) => number) => niceMax(Math.max(...groups.map(f)));
  const metrics: [string, (g: ClassSummary) => number, (v: number) => string, string, number][] = [
    ["Monthly household income", (g) => g.income, money, "var(--blue)", maxOf((g) => g.income)],
    ["Food burden", (g) => g.foodBurden, percent, "var(--red)", 100],
    ["Rice burden", (g) => g.riceBurden, percent, "var(--gold-dark)", 100],
    ["Basic necessities burden", (g) => g.basic, percent, "var(--red)", 100],
    ["Monthly education spending", (g) => g.education, money, "var(--blue)", maxOf((g) => g.education)],
    ["Monthly healthcare spending", (g) => g.health, money, "var(--blue)", maxOf((g) => g.health)],
  ];
  return (
    <Block title="Six measures of household life" subtitle="Class medians · burdens are shares of income, pesos are per month">
      <div className="summary-metrics">
        {metrics.map(([name, value, format, color, max]) => (
          <div key={name} className="summary-metric">
            <h3>{name}</h3>
            <ValueBars items={items} value={value} max={max} format={format} color={color} />
          </div>
        ))}
      </div>
    </Block>
  );
}

