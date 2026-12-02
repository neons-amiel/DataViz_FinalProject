"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartColumn,
  House,
  GitCompareArrows,
  LayoutDashboard,
  BookOpen,
  Newspaper,
  FileSpreadsheet,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { useData } from "./DataProvider";
import { CHAPTERS } from "@/lib/story";

type NavItem = { href: string; label: string; icon: LucideIcon; needsData?: boolean; chapters?: boolean };

const NAV: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, needsData: true },
  { href: "/story/1", label: "The Story", icon: Newspaper, needsData: true, chapters: true },
  { href: "/compare", label: "Original vs Cleaned", icon: GitCompareArrows, needsData: true },
  { href: "/how-it-works", label: "How it Works", icon: BookOpen },
];

function Brand() {
  return (
    <Link href="/" className="flex items-start gap-3">
      <ChartColumn className="mt-0.5 h-6 w-6 shrink-0 text-ph-gold" strokeWidth={2.25} />
      <span className="text-sm font-bold leading-snug tracking-tight text-white">
        Family Income and Expenditure Survey <span className="text-ph-gold">Explorer</span>
      </span>
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data } = useData();

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-5 pt-5">
        <Brand />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2">
        <ul className="space-y-1">
          {NAV.map(({ href, label, icon: Icon, needsData, chapters }) => {
            const active = chapters ? pathname.startsWith("/story") : pathname === href;
            const waiting = needsData && !data;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 rounded-md border-l-4 px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-ph-gold bg-white text-ph-blue"
                      : "border-transparent text-white hover:bg-ph-blue-dark"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
                  <span className="flex-1">{label}</span>
                  {waiting && (
                    <span className={`text-[11px] font-normal ${active ? "text-muted" : "text-white/60"}`}>
                      upload first
                    </span>
                  )}
                </Link>
                {chapters && data && (
                  <ol className="mb-1 ml-5 mt-1 space-y-0.5 border-l border-white/25 pl-2">
                    {CHAPTERS.map((c, i) => {
                      const href = `/story/${i + 1}`;
                      const on = pathname === href;
                      return (
                        <li key={c.title}>
                          <Link
                            href={href}
                            onClick={onNavigate}
                            className={`flex gap-2 rounded px-2 py-1 text-[12.5px] leading-snug transition-colors ${
                              on ? "bg-white font-semibold text-ph-blue" : "text-white/80 hover:bg-ph-blue-dark hover:text-white"
                            }`}
                          >
                            <span className={`w-4 shrink-0 tabular-nums ${on ? "text-ph-red" : "text-ph-gold"}`}>{i + 1}</span>
                            <span>{c.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-4 px-4 pb-16">
        {data && (
          <div className="rounded-md border border-white/25 p-3 text-white">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-ph-gold" />
              <p className="truncate text-sm font-medium" title={data.fileName}>
                {data.fileName}
              </p>
            </div>
            <p className="mt-1 text-xs text-white/70">
              {data.result.rows.length.toLocaleString()} clean households
            </p>
          </div>
        )}
        <p className="text-xs leading-relaxed text-white/70">
          Data source: Philippine Statistics Authority (PSA), Family Income and Expenditure Survey.
          Independent student project — not affiliated with PSA.
        </p>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 z-30 hidden h-screen w-60 shrink-0 bg-ph-blue md:block">
        <div className="absolute inset-y-0 right-0 flex w-1.5 flex-col" aria-hidden>
          <div className="flex-1 bg-ph-red" />
          <div className="h-24 bg-ph-gold" />
        </div>
        <div className="h-full pr-1.5">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b-4 border-ph-red bg-ph-blue px-4 py-3 md:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="ml-3 rounded p-1.5 text-white hover:bg-ph-blue-dark"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-60 border-r-4 border-ph-red bg-ph-blue">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-3 rounded p-1.5 text-white hover:bg-ph-blue-dark"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
