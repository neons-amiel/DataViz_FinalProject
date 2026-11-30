import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  insight?: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function ChartCard({ title, subtitle, insight, children, className = "" }: Props) {
  return (
    <div className={`flex flex-col rounded-lg border border-line bg-paper ${className}`}>
      <div className="border-b border-line px-5 py-4">
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex-1 px-3 py-4">{children}</div>
      {insight && (
        <div className="flex gap-3 border-t border-line px-5 py-3 text-sm">
          <span className="w-1 shrink-0 bg-ph-gold" aria-hidden />
          <p className="text-muted">{insight}</p>
        </div>
      )}
    </div>
  );
}
