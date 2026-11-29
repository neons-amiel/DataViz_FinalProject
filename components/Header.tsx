import { ChartColumn } from "lucide-react";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#pipeline", label: "Cleaning pipeline" },
];

export default function Header() {
  return (
    <header className="border-b border-line bg-paper">
      {/* Solid three-color rule */}
      <div className="flex h-1" aria-hidden>
        <div className="flex-1 bg-ph-blue" />
        <div className="flex-1 bg-ph-red" />
        <div className="w-24 bg-ph-gold" />
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="/" className="flex items-center gap-2">
          <ChartColumn className="h-6 w-6 text-ph-blue" strokeWidth={2.25} />
          <span className="text-lg font-bold tracking-tight">
            FIES <span className="text-ph-red">Explorer</span>
          </span>
        </a>
        <nav className="hidden gap-8 text-sm font-medium text-muted sm:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="transition-colors hover:text-ph-blue"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
