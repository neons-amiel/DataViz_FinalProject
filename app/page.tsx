import HomeUpload from "@/components/HomeUpload";

export default function Home() {
  return (
    <section className="flex min-h-screen items-center">
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-ph-red">
            CSCI 177i · Data Visualization
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            See how Filipino families
            <br />
            <span className="text-ph-blue">earn and spend.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted">
            Upload the PSA&rsquo;s Family Income and Expenditure Survey file. We clean it
            automatically and turn it into interactive dashboards.
          </p>
          <div className="mt-8 flex items-center gap-3 text-sm text-muted">
            <span className="h-px w-10 bg-ph-gold" aria-hidden />
            Runs in your browser — your file never leaves your computer.
          </div>
        </div>
        <HomeUpload />
      </div>
    </section>
  );
}
