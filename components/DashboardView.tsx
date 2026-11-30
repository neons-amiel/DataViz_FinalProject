"use client";

import { useData } from "./DataProvider";
import EmptyState from "./EmptyState";
import ResultsHeader from "./ResultsHeader";
import Dashboard from "./dashboard/Dashboard";

export default function DashboardView() {
  const { data } = useData();
  if (!data) return <EmptyState title="Main Dashboard" />;
  return (
    <>
      <ResultsHeader
        eyebrow="Main Dashboard"
        title="How Filipino families earn and spend"
        data={data}
        link={{ href: "/compare", label: "See what cleaning changed" }}
      />
      <Dashboard rows={data.result.rows} />
    </>
  );
}
