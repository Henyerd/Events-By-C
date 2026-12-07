import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

// Private pages: keep them out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

// Shell for every signed-in page. Uses the same light palette as the marketing
// site, so the dashboard stays light even when the device is in dark mode.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-paper font-sans text-ink">
      <DashboardHeader />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
