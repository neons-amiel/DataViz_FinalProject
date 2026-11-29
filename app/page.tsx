import Header from "@/components/Header";
import UploadBox from "@/components/UploadBox";
import StatStrip from "@/components/StatStrip";
import HowItWorks from "@/components/HowItWorks";
import PipelineSteps from "@/components/PipelineSteps";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
            <div className="flex flex-col justify-center">
              <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-ph-red">
                CSCI 177i · Data Visualization
              </p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
                Upload the survey.
                <br />
                <span className="text-ph-blue">Get clean dashboards.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
                Drop in a Family Income and Expenditure Survey (FIES) CSV. Every
                cleaning step we first explored by hand in Tableau runs
                automatically, then the dashboards appear.
              </p>
              <div className="mt-8 flex items-center gap-3 text-sm text-muted">
                <span className="h-px w-10 bg-ph-gold" aria-hidden />
                Runs entirely in your browser — your file is never uploaded to a
                server.
              </div>
            </div>
            <UploadBox />
          </div>
        </section>

        <StatStrip />
        <HowItWorks />
        <PipelineSteps />
      </main>
      <Footer />
    </>
  );
}
