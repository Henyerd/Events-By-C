"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { runWorkflow, WorkflowFailure } from "@/lib/orchestrator";
import type { IntakeInput, StoredReport } from "@/lib/agents/types";
import type { ContactFormState } from "@/types";

const FIELDS = [
  "client_name",
  "email",
  "phone",
  "event_type",
  "event_date",
  "guest_count",
  "budget",
  "venue_name",
  "notes",
] as const;

// Server-side validation. The browser's `required` attributes are only a
// convenience; this is what actually protects the database and the AI calls.
const FormSchema = z.object({
  client_name: z.string().min(1, "Please enter your name").max(120),
  email: z.string().email("Please enter a valid email").max(200),
  phone: z.string().max(40).optional(),
  event_type: z.enum(["wedding", "corporate", "milestone", "other"], {
    error: "Please choose an event type",
  }),
  event_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid date")
    .optional(),
  guest_count: z.coerce
    .number({ error: "Please enter your guest count" })
    .int("Guest count must be a whole number")
    .min(1, "Guest count must be at least 1")
    .max(5000, "Please contact us directly for events this large"),
  budget: z.coerce
    .number({ error: "Please enter your budget" })
    .min(1, "Please enter your budget")
    .max(10_000_000, "Please contact us directly for budgets this large"),
  venue_name: z.string().max(200).optional(),
  notes: z.string().max(2000, "Please keep notes under 2000 characters").optional(),
});

// The page sets maxDuration = 120 (see ./page.tsx). If Vercel killed the
// function at that point, nothing would be saved and the intake would silently
// have no report. So the workflow gets a deadline 20s earlier: if it hasn't
// finished, we stop waiting and save a visible "failed" report instead.
const WORKFLOW_DEADLINE_MS = 100_000;

function withDeadline<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Workflow timed out after ${ms / 1000}s`)),
      ms,
    );
  });
  promise.catch(() => {}); // no unhandled rejection if it fails after we gave up
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

function text(formData: FormData, key: string): string | undefined {
  const value = formData.get(key);
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

export async function submitIntake(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // Honeypot: real visitors never see this field, bots tend to fill it in.
  // Pretend it worked so the bot learns nothing, but do no work.
  if (text(formData, "website")) return { success: true };

  const values: Record<string, string> = {};
  for (const key of FIELDS) values[key] = text(formData, key) ?? "";
  values.has_venue = formData.get("has_venue") ? "on" : "";

  const parsed = FormSchema.safeParse(
    Object.fromEntries(FIELDS.map((key) => [key, text(formData, key)])),
  );
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }
  const form = parsed.data;
  const hasVenue = formData.get("has_venue") === "on";

  const intake: IntakeInput = {
    client_name: form.client_name,
    email: form.email,
    phone: form.phone ?? null,
    event_type: form.event_type,
    event_date: form.event_date ?? null,
    guest_count: form.guest_count,
    budget: form.budget,
    has_venue: hasVenue,
    venue_name: hasVenue ? (form.venue_name ?? null) : null,
    notes: form.notes ?? null,
  };

  // Save the intake. This uses the visitor's own Supabase client, so the
  // "submit intake" row-level-security policy is what allows the insert (it
  // lets anyone submit the form but not read anything back). user_id is only
  // filled in when the visitor happens to be logged in.
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const intakeId = randomUUID(); // generated here because anonymous visitors can't read the row back
  const { error } = await supabase.from("intake_requests").insert({
    id: intakeId,
    user_id: auth?.claims?.sub ?? null,
    ...intake,
  });
  if (error) {
    console.error("[contact] saving intake failed:", error.message);
    return {
      error: "Sorry, something went wrong saving your request. Please try again.",
      values,
    };
  }

  // Run the agent workflow AFTER the response is sent, so the client gets an
  // instant "thank you" instead of waiting ~40 seconds for our internal
  // analysis. The function stays alive until this finishes (see maxDuration).
  // Reports are written with the secret key because the public can't write them.
  after(async () => {
    let stored: StoredReport;
    try {
      stored = {
        status: "complete",
        result: await withDeadline(runWorkflow(intake), WORKFLOW_DEADLINE_MS),
      };
    } catch (err) {
      console.error("[contact] workflow failed:", err);
      stored = {
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
        log: err instanceof WorkflowFailure ? err.log : [],
      };
    }
    const { error: saveError } = await createAdminClient()
      .from("reports")
      .insert({ intake_request_id: intakeId, report_json: stored });
    if (saveError) {
      console.error("[contact] saving report failed:", saveError.message);
    }
  });

  return { success: true };
}
