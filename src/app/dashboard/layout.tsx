import type { Metadata } from "next";
import { RehydrationGate } from "@/src/components/providers";

// Private area: keep every dashboard route out of search results.
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <RehydrationGate>{children}</RehydrationGate>;
}
