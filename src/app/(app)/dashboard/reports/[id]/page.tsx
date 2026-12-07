import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/reports";
import { ReportView } from "@/components/dashboard/report-view";
import { NoAccess } from "@/components/dashboard/no-access";

export const metadata = { title: "Client Report" };

async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getReport(id);
  if (result.access === "denied") return <NoAccess />;
  if (!result.data) notFound();
  return <ReportView report={result.data} />;
}

export default function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 lg:py-16">
      <Link
        href="/dashboard/reports"
        className="type-label text-muted transition-colors hover:text-accent"
      >
        &larr; All reports
      </Link>
      <Suspense fallback={<p className="type-body mt-10 text-muted">Loading report...</p>}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
