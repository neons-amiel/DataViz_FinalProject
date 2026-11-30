import {
  ShieldCheck,
  Hash,
  SpellCheck,
  Map as MapIcon,
  Tractor,
  Calendar,
  Layers,
  Users,
  GraduationCap,
  Briefcase,
  Utensils,
  Funnel,
  Columns3,
  type LucideIcon,
} from "lucide-react";

type Step = { icon: LucideIcon; name: string; detail: string };

const steps: Step[] = [
  { icon: ShieldCheck, name: "Validate schema", detail: "Stop early if any of the 37 required FIES columns are missing." },
  { icon: Hash, name: "Read numbers", detail: "Income, spending and household counts parsed as numbers." },
  { icon: SpellCheck, name: "Fix typos & spacing", detail: "“Zasmboanga” → “Zamboanga”, “Enterpreneurial” → “Entrepreneurial”, stray spaces." },
  { icon: Briefcase, name: "Label missing values", detail: "Heads with no job get “No Occupation” / “No Job/Business”." },
  { icon: MapIcon, name: "Add Island Group", detail: "Map each region to Luzon, Visayas or Mindanao." },
  { icon: Tractor, name: "Recode agricultural flag", detail: "Codes 0 / 1 / 2 become readable labels." },
  { icon: Calendar, name: "Monthly household income", detail: "Yearly income ÷ 12." },
  { icon: Layers, name: "Income bracket", detail: "Six monthly bands, from Below 10k to 120k and above." },
  { icon: Users, name: "Head age group", detail: "Below 30, 30–44, 45–59, 60 and above." },
  { icon: GraduationCap, name: "Group education", detail: "46 raw values collapsed into 9 readable levels." },
  { icon: Utensils, name: "Food share", detail: "Food expenditure ÷ total household income." },
  { icon: Funnel, name: "Remove invalid rows", detail: "Food spending ≥ income, more employed or children than members, head under 15." },
  { icon: Columns3, name: "Select & order columns", detail: "Keep the 42 columns used for the income-and-spending analysis." },
];

export default function PipelineSteps() {
  return (
    <section className="border-b border-line bg-wash">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight">Cleaning pipeline</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Every upload goes through the same steps, in the same order, so every
          dashboard uses the same definitions.
        </p>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          {steps.map(({ icon: Icon, name, detail }, i) => (
            <li key={name} className="flex gap-4 bg-paper p-5">
              <span className="w-6 shrink-0 pt-0.5 text-sm font-semibold tabular-nums text-ph-red">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-ph-blue" strokeWidth={1.75} />
              <div>
                <p className="font-semibold">{name}</p>
                <p className="mt-1 text-sm text-muted">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
