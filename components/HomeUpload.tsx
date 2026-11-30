"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import UploadBox from "./UploadBox";
import { useData } from "./DataProvider";

/** Upload box on the home page; opens the dashboard as soon as cleaning finishes. */
export default function HomeUpload() {
  const router = useRouter();
  const { data, busy, status, error, run } = useData();

  async function handleRun(file: File) {
    if (await run(file)) router.push("/dashboard");
  }

  return (
    <div>
      <UploadBox onRun={handleRun} busy={busy} status={status} error={error} />
      {data && !busy && (
        <Link
          href="/dashboard"
          className="mt-3 flex items-center justify-between rounded-md border border-line px-4 py-3 text-sm hover:border-ph-blue"
        >
          <span>
            <span className="font-medium">{data.fileName}</span>{" "}
            <span className="text-muted">is loaded</span>
          </span>
          <span className="flex items-center gap-1 font-semibold text-ph-blue">
            Open dashboard <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}
    </div>
  );
}
