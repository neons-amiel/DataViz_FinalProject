export default function Footer() {
  return (
    <footer>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold text-ink">FIES Explorer</span> · CSCI
          177i Data Visualization final project
        </p>
        <p>Ateneo de Manila University</p>
      </div>
      <div className="flex h-1" aria-hidden>
        <div className="flex-1 bg-ph-blue" />
        <div className="flex-1 bg-ph-red" />
        <div className="w-24 bg-ph-gold" />
      </div>
    </footer>
  );
}
