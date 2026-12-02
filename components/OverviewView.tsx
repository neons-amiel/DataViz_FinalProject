"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { ArrowRight, Home, Wallet, Utensils, ShoppingBasket, Users } from "lucide-react";
import { useData } from "./DataProvider";
import EmptyState from "./EmptyState";
import ResultsHeader from "./ResultsHeader";
import { useStory } from "./story/StoryContext";
import { Block, ValueBars, count, money, niceMax, percent } from "./story/viz";
import { CHAPTERS, regionFoodBurden, summarize } from "@/lib/story";
import { INCOME_CLASSES } from "@/lib/fies";

export default function OverviewView() {
  const { data } = useData();
  const { rows, groups } = useStory();

  const overall = useMemo(() => summarize(rows, rows.length, "All households", -1), [rows]);
  const regions = useMemo(
    () => regionFoodBurden(rows).filter((r) => r.n).sort((a, b) => b.median - a.median),
    [rows],
  );
  const foodOverIncome = useMemo(
    () => rows.filter((r) => (r["Total Food Expenditure"] as number) >= (r["Total Household Income"] as number)).length,
    [rows],
  );

  if (!data) return <EmptyState title="Overview" />;
  const poor = groups.find((g) => g.cls === "Poor");
  const present = groups.filter((g) => g.n > 0);

  const kpis = [
    { icon: Home, label: "Households", value: count(rows.length) },
    { icon: Wallet, label: "Median monthly income", value: money(overall.income) },
    { icon: Utensils, label: "Median share of income on food", value: percent(overall.foodBurden) },
    { icon: ShoppingBasket, label: "Food, housing & water", value: percent(overall.basic), note: "median share of income" },
    { icon: Users, label: "Households classed Poor", value: percent(poor?.share ?? 0) },
  ];

  const faq: [string, ReactNode][] = [
    [
      "What is this data?",
      <>The Family Income and Expenditure Survey (FIES) by the Philippine Statistics Authority. Each row is one household: its income, what it spends on food, housing, transport and more, and who heads it. This file has {count(rows.length)} households across 17 regions.</>,
    ],
    [
      "Are the amounts monthly or yearly?",
      <>The survey records yearly totals. Pesos are shown <strong>per month</strong> (yearly ÷ 12) so they are easier to relate to. Percentages are the same either way.</>,
    ],
    [
      "What does “food burden” mean?",
      <>The share of a household&rsquo;s income spent on food: food spending ÷ income × 100. It is worked out for each household, then summarised with the median.</>,
    ],
    [
      "Why medians instead of averages?",
      <>A median is the middle household, so a few extreme cases can&rsquo;t pull it around. That matters here: {count(foodOverIncome)} households report spending as much on food as they earn, or more (living on savings, loans or help from family). Averages are used only in the budget explorer (Chapter 8), so its parts add up to the total.</>,
    ],
    [
      "What are the income classes?",
      <>
        PSA&rsquo;s seven classes, based on yearly family income:{" "}
        {INCOME_CLASSES.map((c, i) => (
          <span key={c.label}>
            {i > 0 && "; "}
            {c.label} {i === INCOME_CLASSES.length - 1 ? `₱${c.min.toLocaleString()}+` : `₱${c.min.toLocaleString()}–${c.max.toLocaleString()}`}
          </span>
        ))}
        .
      </>,
    ],
    [
      "How was the data cleaned?",
      <>Region text was split into a code and joined to PSA&rsquo;s region list, income was matched to PSA&rsquo;s classes, &ldquo;NA&rdquo; occupations became &ldquo;Unemployed&rdquo;, and out-of-scope columns were dropped. See <Link href="/compare">Original vs Cleaned</Link> and <Link href="/how-it-works">How it Works</Link>.</>,
    ],
    [
      "Is my file uploaded anywhere?",
      <>No. Everything runs in your browser; the file never leaves your computer.</>,
    ],
  ];

  return (
    <>
      <ResultsHeader
        eyebrow="Overview"
        title="Filipino household budgets at a glance"
        data={data}
        link={{ href: "/story/1", label: "Read the story" }}
      />
      <div className="story">
        <div className="mx-auto max-w-6xl px-6 py-8">
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
            {kpis.map(({ icon: Icon, label, value, note }) => (
              <div key={label} className="bg-paper p-5">
                <div className="flex items-center gap-2 text-sm text-muted">
                  <Icon className="h-4 w-4 shrink-0 text-ph-blue" strokeWidth={1.75} />
                  {label}
                </div>
                <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
                {note && <p className="text-xs text-muted">{note}</p>}
              </div>
            ))}
          </div>

          {/* Quick facts */}
          <div className="mt-8 grid gap-x-10 lg:grid-cols-2">
            <Block title="Who's in each income class" subtitle="Share of all households">
              <ValueBars items={present} value={(g) => g.share} max={niceMax(Math.max(...present.map((g) => g.share)))} format={percent} color="var(--red)" />
            </Block>
            <Block title="Food's share of income" subtitle="Median food burden by income class">
              <ValueBars items={present} value={(g) => g.foodBurden} max={100} format={percent} color="var(--gold-dark)" />
            </Block>
            <Block title="Median monthly income" subtitle="By income class">
              <ValueBars items={present} value={(g) => g.income} max={niceMax(Math.max(...present.map((g) => g.income)))} format={money} color="var(--blue)" />
            </Block>
            <Block title="Food burden by region" subtitle="Highest and lowest median share of income spent on food">
              <div className="grid gap-6 sm:grid-cols-2">
                {[
                  ["Highest", regions.slice(0, 3)],
                  ["Lowest", regions.slice(-3).reverse()],
                ].map(([label, list]) => (
                  <div key={label as string}>
                    <p className="mb-2 text-sm font-semibold">{label as string}</p>
                    <ul className="space-y-2 text-sm">
                      {(list as typeof regions).map((r) => (
                        <li key={r.code} className="flex justify-between gap-3 border-b border-line pb-1.5">
                          <span>{r.name}</span>
                          <strong className="tabular-nums">{percent(r.median)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="viz-note">
                <Link href="/story/7">See all 17 regions on the map →</Link>
              </p>
            </Block>
          </div>

          {/* Chapters */}
          <section className="mt-10">
            <div className="issue-line">
              <span>The story in nine chapters</span>
              <span>Read in order, or jump to any chapter</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CHAPTERS.map((c, i) => (
                <Link
                  key={c.title}
                  href={`/story/${i + 1}`}
                  className="group flex flex-col rounded-md border border-line bg-paper p-4 hover:border-ph-blue"
                >
                  <span className="text-xs font-bold uppercase tracking-wider text-ph-red">Chapter {String(i + 1).padStart(2, "0")}</span>
                  <span className="serif mt-1 text-lg font-bold leading-snug">{c.title}</span>
                  <span className="mt-1 flex-1 text-sm text-muted">{c.dek}</span>
                  <span className="mt-3 flex items-center gap-1 text-sm font-semibold text-ph-blue">
                    Read <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="faq mt-10 max-w-3xl">
            <div className="issue-line">
              <span>Frequently asked questions</span>
              <span />
            </div>
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
