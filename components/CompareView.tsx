"use client";

import { useData } from "./DataProvider";
import EmptyState from "./EmptyState";
import ResultsHeader from "./ResultsHeader";
import StepLog from "./StepLog";
import CleaningImpact from "./dashboard/CleaningImpact";

export default function CompareView() {
  const { data } = useData();
  if (!data) return <EmptyState title="Original vs Cleaned" />;
  return (
    <>
      <ResultsHeader
        eyebrow="Original vs Cleaned"
        title="What cleaning changed"
        data={data}
        link={{ href: "/dashboard", label: "Back to dashboard" }}
      />
      <CleaningImpact comparison={data.comparison} removed={data.result.removed} />
      <section>
        <div className="mx-auto max-w-6xl px-6 py-16">
          <StepLog log={data.result.log} />
        </div>
      </section>
    </>
  );
}
