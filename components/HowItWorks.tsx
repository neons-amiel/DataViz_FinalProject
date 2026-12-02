import { Upload, ListChecks, ChartColumn } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Upload",
    body: "Drop in a raw FIES CSV. The app checks that every required column is there before doing anything.",
    accent: "bg-ph-blue",
  },
  {
    icon: ListChecks,
    title: "Clean",
    body: "Our pipeline standardises region names, adds PSA income classes, relabels missing occupations and drops out-of-scope columns — no manual steps.",
    accent: "bg-ph-red",
  },
  {
    icon: ChartColumn,
    title: "Visualize",
    body: "Dashboards build from the cleaned data. Download the cleaned CSV if you want to use it elsewhere.",
    accent: "bg-ph-gold",
  },
];

export default function HowItWorks() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <h1 className="text-3xl font-bold tracking-tight">How it works</h1>
        <p className="mt-3 max-w-2xl text-muted">
          What took a sequence of joins, splits and filters in Tableau now runs
          as one automated pipeline.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, body, accent }, i) => (
            <div key={title} className="rounded-lg border border-line bg-paper">
              <div className={`h-1 rounded-t-lg ${accent}`} aria-hidden />
              <div className="p-6">
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-ph-blue" strokeWidth={1.75} />
                  <span className="text-sm font-semibold text-muted">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
