"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useData } from "../DataProvider";
import EmptyState from "../EmptyState";
import { useStory } from "./StoryContext";
import { Figures, Takeaway } from "./chapters";
import { CHAPTERS, CHAPTER_COUNT } from "@/lib/story";
import { INCOME_CLASS_ORDER } from "@/lib/fies";
import { count } from "./viz";

function PageTurn({ chapter }: { chapter: number }) {
  const prev = chapter > 1 ? chapter - 1 : null;
  const next = chapter < CHAPTER_COUNT ? chapter + 1 : null;
  return (
    <nav className="page-turn" aria-label="Chapter navigation">
      {prev ? (
        <Link className="button" href={`/story/${prev}`}>
          <ArrowLeft className="h-4 w-4" /> Previous
        </Link>
      ) : (
        <span className="button" aria-disabled="true"><ArrowLeft className="h-4 w-4" /> Previous</span>
      )}
      <span className="folio">Chapter {chapter} of {CHAPTER_COUNT}</span>
      {next ? (
        <Link className="button" href={`/story/${next}`}>
          Next <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <Link className="button" href="/dashboard">
          Back to overview <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}

function ClassPicker() {
  const { selected, setSelected, active, activeRows } = useStory();
  const toggle = (cls: string) => {
    const next = new Set(selected);
    if (next.has(cls)) next.delete(cls);
    else next.add(cls);
    setSelected(next);
  };
  return (
    <details className="compare">
      <summary>
        Compare income classes <span>{selected.size} of {INCOME_CLASS_ORDER.length} selected</span>
      </summary>
      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend className="sr-only">Income classifications</legend>
        <div className="filter-items">
          {INCOME_CLASS_ORDER.map((cls) => (
            <label key={cls}>
              <input type="checkbox" checked={selected.has(cls)} onChange={() => toggle(cls)} />
              {cls}
            </label>
          ))}
        </div>
        <div className="filter-foot">
          <span role="status">
            {active.length} classes · {count(activeRows.length)} households
          </span>
          <button type="button" className="text-button" onClick={() => setSelected(new Set(INCOME_CLASS_ORDER))}>
            Select all
          </button>
          <button type="button" className="text-button" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      </fieldset>
    </details>
  );
}

export default function StoryShell({ chapter }: { chapter: number }) {
  const router = useRouter();
  const { data } = useData();
  if (!data) return <EmptyState title="The story" />;
  const meta = CHAPTERS[chapter - 1];

  return (
    <div className="story">
      <div className="mx-auto max-w-6xl px-6 py-6">
        <header className="issue-line">
          <span>Where Does Your Peso Go?</span>
          <span>{data.fileName} · {count(data.result.rows.length)} households</span>
        </header>

        <div className="reading-tools">
          <label>
            Contents
            <select value={chapter} onChange={(e) => router.push(`/story/${e.target.value}`)}>
              {CHAPTERS.map((c, i) => (
                <option key={c.title} value={i + 1}>{i + 1}. {c.title}</option>
              ))}
            </select>
          </label>
          <ClassPicker />
        </div>

        <PageTurn chapter={chapter} />

        <article className="spread" aria-labelledby="chapter-heading">
          <div className="spread-copy">
            {chapter === 1 && (
              <>
                <p className="cover-title">Where Does Your Peso Go?</p>
                <p className="cover-deck">Follow ₱100 through Filipino household budgets.</p>
              </>
            )}
            <span className="chapter-number">Chapter {String(chapter).padStart(2, "0")}</span>
            <h2 id="chapter-heading">{meta.title}</h2>
            <p className="takeaway"><Takeaway chapter={chapter} /></p>
            <details className="method">
              <summary>How this was calculated</summary>
              <p>{meta.method}</p>
            </details>
          </div>
          <div className="spread-figures">
            <Figures chapter={chapter} />
          </div>
        </article>

        <PageTurn chapter={chapter} />
      </div>
    </div>
  );
}
