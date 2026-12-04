import {
  ShieldCheck,
  Scissors,
  Columns3,
  UserX,
  Briefcase,
  Map as MapIcon,
  Layers,
  Funnel,
  ListOrdered,
  SpellCheck,
  Users,
  Flag,
  type LucideIcon,
} from "lucide-react";

type Step = { icon: LucideIcon; name: string; detail: string };

const steps: Step[] = [
  { icon: ShieldCheck, name: "Validate schema", detail: "Stop early if any of the 34 required FIES columns are missing." },
  { icon: Scissors, name: "Split region", detail: "“IVA - CALABARZON” → Region Code “IVA”; stray spaces trimmed." },
  { icon: Columns3, name: "Remove irrelevant columns", detail: "Housing, utilities & appliances, kid counts and the agricultural flag." },
  { icon: UserX, name: "Remove head sex & marital status", detail: "Not used in the income-and-spending analysis." },
  { icon: Briefcase, name: "Relabel missing occupation", detail: "Occupation “NA” becomes “Unemployed”." },
  { icon: SpellCheck, name: "Fix category spelling", detail: "“Enterpreneurial”, “wihout” and “Engineering trades” corrected." },
  { icon: MapIcon, name: "Add Island Group & Region Name", detail: "Join to PSA's 17-region list — fixes “Zasmboanga”, expands “NCR”, “CAR”, “ARMM”." },
  { icon: Layers, name: "Add income classification", detail: "Join yearly income to PSA's 7 classes, Poor to Rich." },
  { icon: Funnel, name: "Remove blank education / occupation", detail: "Rows missing either value are dropped." },
  { icon: Users, name: "Remove inconsistent household sizes", detail: "Rows with more employed members, or more children, than family members are dropped." },
  { icon: Flag, name: "Flag food spending above income", detail: "New “Food Expenditure Flag” column: “Flagged” or “Valid”. Flagged rows are kept." },
  { icon: ListOrdered, name: "Select & order columns", detail: "36 columns in a fixed order — the same layout as DataCleaned.csv." },
];

export default function PipelineSteps() {
  return (
    <section className="border-b border-line bg-wash">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight">Cleaning pipeline</h2>
        <p className="mt-3 max-w-2xl text-muted">
          The same steps as our Tableau Prep flow, in the same order — run automatically on every upload.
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
