import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { IntakeInput, StoredReport } from "@/lib/agents/types";

// Data access for the dashboard. Every read checks the login itself instead of
// trusting that the proxy already did, and runs as the logged-in user, so the
// "read reports" row-level-security policy is what actually allows it.

async function authedClient() {
  // Login checks compare token expiry with the current time, which can't be
  // prerendered, so this must run at request time.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  return supabase;
}

type IntakeSummary = Pick<
  IntakeInput,
  "client_name" | "event_type" | "event_date" | "guest_count" | "budget"
>;

export type ReportListItem = {
  id: string;
  created_at: string;
  status: "complete" | "failed" | null;
  path: "full" | "venue_booked" | "budget_gap" | null;
  intake: IntakeSummary | null;
};

// PostgREST returns a to-one embed as an object, but guard against an array.
function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function listReports(): Promise<ReportListItem[]> {
  const supabase = await authedClient();
  // `report_json->>status` pulls single values out of the JSON so the list
  // doesn't download every full report.
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, created_at, status:report_json->>status, path:report_json->result->>path, intake_requests(client_name, event_type, event_date, guest_count, budget)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Could not load reports: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    created_at: row.created_at,
    status: row.status as ReportListItem["status"],
    path: row.path as ReportListItem["path"],
    intake: one(row.intake_requests as IntakeSummary | IntakeSummary[] | null),
  }));
}

export type ReportDetail = {
  id: string;
  created_at: string;
  stored: StoredReport;
  intake: (IntakeInput & { id: string; created_at: string }) | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getReport(id: string): Promise<ReportDetail | null> {
  const supabase = await authedClient();
  if (!UUID.test(id)) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("id, created_at, report_json, intake_requests(*)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load report: ${error.message}`);
  if (!data) return null;

  return {
    id: data.id,
    created_at: data.created_at,
    stored: data.report_json as StoredReport,
    intake: one(
      data.intake_requests as ReportDetail["intake"] | ReportDetail["intake"][],
    ),
  };
}
