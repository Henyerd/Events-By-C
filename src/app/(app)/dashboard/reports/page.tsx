import { Suspense } from "react";
import Link from "next/link";
import { listReports } from "@/lib/reports";
import { PathBadge, formatCad, formatDate } from "@/components/dashboard/report-bits";
import { NoAccess } from "@/components/dashboard/no-access";

export const metadata = { title: "Client Reports" };

const th = "type-label py-3 pr-6 text-left font-medium text-muted";
const td = "type-small py-4 pr-6 align-top";

async function ReportList() {
  const result = await listReports();
  if (result.access === "denied") return <NoAccess />;
  const reports = result.data;

  if (reports.length === 0) {
    return (
      <p className="type-body mt-10 text-muted">
        No reports yet. They appear here about a minute after someone submits
        the{" "}
        <Link href="/contact" className="underline hover:text-accent">
          contact form
        </Link>
        .
      </p>
    );
  }

  return (
    <div className="mt-10 overflow-x-auto border-t border-stone">
      <table className="w-full min-w-[44rem]">
        <thead>
          <tr className="border-b border-stone">
            <th className={th}>Client</th>
            <th className={th}>Event</th>
            <th className={`${th} text-right`}>Guests</th>
            <th className={`${th} text-right`}>Budget</th>
            <th className={th}>Outcome</th>
            <th className={`${th} pr-0`}>Received</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id} className="border-b border-stone/70 transition-colors hover:bg-sand/50">
              <td className={td}>
                <Link
                  href={`/dashboard/reports/${r.id}`}
                  className="type-h4 underline-offset-4 hover:text-accent hover:underline"
                >
                  {r.intake?.client_name ?? "Unknown client"}
                </Link>
              </td>
              <td className={`${td} capitalize`}>
                {r.intake?.event_type ?? "-"}
                {r.intake?.event_date && (
                  <span className="block text-muted">{r.intake.event_date}</span>
                )}
              </td>
              <td className={`${td} text-right tabular-nums`}>{r.intake?.guest_count ?? "-"}</td>
              <td className={`${td} text-right tabular-nums`}>{formatCad(r.intake?.budget)}</td>
              <td className={td}>
                <PathBadge status={r.status} path={r.path} />
              </td>
              <td className={`${td} whitespace-nowrap pr-0 text-muted`}>{formatDate(r.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 lg:py-20">
      <p className="type-eyebrow text-accent">Admin</p>
      <h1 className="type-h2 mt-3">Client reports</h1>
      <p className="type-lead mt-4 max-w-2xl text-muted">
        One report for every contact form submission, written by the agent
        workflow.
      </p>
      <Suspense fallback={<p className="type-body mt-10 text-muted">Loading reports...</p>}>
        <ReportList />
      </Suspense>
    </main>
  );
}
