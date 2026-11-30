import type { Metadata } from "next";
import CompareView from "@/components/CompareView";

export const metadata: Metadata = { title: "Original vs Cleaned" };

export default function Page() {
  return <CompareView />;
}
