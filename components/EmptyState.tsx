import Link from "next/link";
import { Upload } from "lucide-react";

export default function EmptyState({ title }: { title: string }) {
  return (
    <section className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <Upload className="mx-auto h-8 w-8 text-ph-blue" strokeWidth={1.75} />
        <h1 className="mt-4 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted">Upload a FIES CSV on the Home page to see this view.</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-ph-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-ph-blue-dark"
        >
          Go to upload
        </Link>
      </div>
    </section>
  );
}
