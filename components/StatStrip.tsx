const stats = [
  { value: "41,470", label: "households out of 41,544 (74 inconsistent rows removed)" },
  { value: "60 → 36", label: "columns kept for analysis" },
  { value: "17", label: "regions, 3 island groups" },
  { value: "7", label: "PSA income classes added" },
];

export default function StatStrip() {
  return (
    <section className="border-b border-line bg-wash">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="py-8">
            <p className="text-3xl font-bold tracking-tight">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="mx-auto max-w-6xl px-6 pb-6 text-xs text-muted">
        Figures from our reference run on the original FIES dataset.
      </p>
    </section>
  );
}
