import type { Metadata } from "next";
import DashboardView from "@/components/DashboardView";

export const metadata: Metadata = { title: "Main Dashboard" };

export default function Page() {
  return <DashboardView />;
}
