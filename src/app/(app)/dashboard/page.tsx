import Link from "next/link";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 lg:py-20">
      <p className="type-eyebrow text-accent">Admin</p>
      <h1 className="type-h2 mt-3">Dashboard</h1>
      <p className="type-lead mt-4 max-w-2xl text-muted">
        Everything the contact form collects, analysed by the agent workflow
        and written up for you.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        <Link
          href="/dashboard/reports"
          className="group block border border-stone bg-white p-8 transition-colors hover:border-accent"
        >
          <h2 className="type-h3">Client reports</h2>
          <p className="type-body mt-3 text-muted">
            Each submission becomes a report with a budget assessment, a vendor
            shortlist and next steps.
          </p>
          <span className="type-label mt-6 inline-block border-b border-accent pb-1 text-accent">
            View reports
          </span>
        </Link>

        <Link
          href="/dashboard/vendors"
          className="group block border border-stone bg-white p-8 transition-colors hover:border-accent"
        >
          <h2 className="type-h3">Vendor enquiries</h2>
          <p className="type-body mt-3 text-muted">
            Venues, caterers and others asking to partner with us, newest first.
          </p>
          <span className="type-label mt-6 inline-block border-b border-accent pb-1 text-accent">
            View enquiries
          </span>
        </Link>
      </div>
    </main>
  );
}
