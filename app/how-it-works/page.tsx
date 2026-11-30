import type { Metadata } from "next";
import HowItWorks from "@/components/HowItWorks";
import PipelineSteps from "@/components/PipelineSteps";
import StatStrip from "@/components/StatStrip";

export const metadata: Metadata = { title: "How it Works" };

export default function Page() {
  return (
    <>
      <HowItWorks />
      <StatStrip />
      <PipelineSteps />
      <section>
        <div className="mx-auto max-w-6xl px-6 py-12 text-sm text-muted">
          Data source: Philippine Statistics Authority (PSA), Family Income and Expenditure Survey
          (FIES). This is an independent student project and is not affiliated with or endorsed by
          the PSA.
        </div>
      </section>
    </>
  );
}
