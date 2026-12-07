import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/reports";
import { ReportView } from "@/components/dashboard/report-view";
import { NoAccess } from "@/components/dashboard/no-access";

export const metadata = { title: "Report | Events by C" };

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
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
      <Link href="/dashboard/reports" className="text-sm underline opacity-70">
        &larr; All reports
      </Link>
      <Suspense fallback={<p className="mt-8 opacity-70">Loading report...</p>}>
        <Report params={params} />
      </Suspense>
    </main>
  );
}
