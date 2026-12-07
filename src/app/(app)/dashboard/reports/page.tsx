import { Suspense } from "react";
import Link from "next/link";
import { listReports } from "@/lib/reports";
import { PathBadge, formatCad, formatDate } from "@/components/dashboard/report-bits";
import { NoAccess } from "@/components/dashboard/no-access";

export const metadata = { title: "Reports | Events by C" };

async function ReportList() {
  const result = await listReports();
  if (result.access === "denied") return <NoAccess />;
  const reports = result.data;

  if (reports.length === 0) {
    return (
      <p className="mt-8 opacity-70">
        No reports yet. They appear here about a minute after someone submits
        the <Link href="/contact" className="underline">contact form</Link>.
      </p>
    );
  }

  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead>
          <tr className="border-b border-foreground/20 text-xs uppercase tracking-wider opacity-70">
            <th className="py-2 pr-4 font-medium">Client</th>
            <th className="py-2 pr-4 font-medium">Event</th>
            <th className="py-2 pr-4 font-medium">Guests</th>
            <th className="py-2 pr-4 font-medium">Budget</th>
            <th className="py-2 pr-4 font-medium">Outcome</th>
            <th className="py-2 font-medium">Received</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id} className="border-b border-foreground/10 hover:bg-foreground/5">
              <td className="py-3 pr-4">
                <Link href={`/dashboard/reports/${r.id}`} className="font-medium underline">
                  {r.intake?.client_name ?? "Unknown client"}
                </Link>
              </td>
              <td className="py-3 pr-4 capitalize">
                {r.intake?.event_type ?? "-"}
                {r.intake?.event_date ? ` · ${r.intake.event_date}` : ""}
              </td>
              <td className="py-3 pr-4">{r.intake?.guest_count ?? "-"}</td>
              <td className="py-3 pr-4">{formatCad(r.intake?.budget)}</td>
              <td className="py-3 pr-4">
                <PathBadge status={r.status} path={r.path} />
              </td>
              <td className="py-3 whitespace-nowrap opacity-70">{formatDate(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <Link href="/dashboard" className="text-sm underline opacity-70">
        &larr; Dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Client reports</h1>
      <p className="mt-1 opacity-70">
        Each report is written by the agent workflow when a client submits the
        contact form.
      </p>
      <Suspense fallback={<p className="mt-8 opacity-70">Loading reports...</p>}>
        <ReportList />
      </Suspense>
    </main>
  );
}
