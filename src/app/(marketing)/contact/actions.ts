"use server";

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { runWorkflow, WorkflowFailure } from "@/lib/orchestrator";
import type { IntakeInput, StoredReport } from "@/lib/agents/types";
import type { ContactFormState } from "@/types";
import { VENDOR_CATEGORY_VALUES } from "@/lib/vendor-categories";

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
  client_name: z
    .string({ error: "Please enter your name" })
    .min(1, "Please enter your name")
    .max(120),
  email: z
    .string({ error: "Please enter your email" })
    .email("Please enter a valid email")
    .max(200),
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

// ---------------------------------------------------------------------------
// Vendor partner enquiries. A straight insert: no agent workflow, no report.
// ---------------------------------------------------------------------------

const VENDOR_FIELDS = [
  "business_name",
  "contact_name",
  "email",
  "phone",
  "category",
  "service_area",
  "website_url",
  "message",
] as const;

const VendorSchema = z.object({
  business_name: z
    .string({ error: "Please enter your business name" })
    .min(1, "Please enter your business name")
    .max(150),
  contact_name: z
    .string({ error: "Please enter a contact name" })
    .min(1, "Please enter a contact name")
    .max(120),
  email: z
    .string({ error: "Please enter your email" })
    .email("Please enter a valid email")
    .max(200),
  phone: z
    .string({ error: "Please enter a phone number we can reach you on" })
    .min(7, "Please enter a phone number we can reach you on")
    .max(40),
  category: z.enum(VENDOR_CATEGORY_VALUES, {
    error: "Please choose a category",
  }),
  service_area: z
    .string({ error: "Please tell us where you work" })
    .min(1, "Please tell us where you work")
    .max(200),
  website_url: z.string().max(300).optional(),
  message: z
    .string({ error: "Please tell us a little about what you offer" })
    .min(10, "Please tell us a little about what you offer")
    .max(3000, "Please keep this under 3000 characters"),
});

// "example.com" and "https://example.com" are both fine. Only http(s) is kept.
function normalizeWebsite(value: string): string | null {
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function submitVendorInquiry(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  // Same honeypot as the client form: real visitors never see this field.
  if (text(formData, "website")) return { success: true };

  const values: Record<string, string> = {};
  for (const key of VENDOR_FIELDS) values[key] = text(formData, key) ?? "";

  const parsed = VendorSchema.safeParse(
    Object.fromEntries(VENDOR_FIELDS.map((key) => [key, text(formData, key)])),
  );
  const fieldErrors: Record<string, string[] | undefined> = parsed.success
    ? {}
    : z.flattenError(parsed.error).fieldErrors;

  let website: string | null = null;
  if (parsed.success && parsed.data.website_url) {
    website = normalizeWebsite(parsed.data.website_url);
    if (!website) fieldErrors.website_url = ["Please enter a valid web address"];
  }
  if (!parsed.success || Object.keys(fieldErrors).length > 0) {
    return { fieldErrors, values };
  }
  const vendor = parsed.data;

  // Uses the visitor's own Supabase client, so the "submit vendor inquiry"
  // row-level-security policy is what permits the insert. It allows inserting
  // but not reading anything back, which is why no row is returned here.
  const supabase = await createClient();
  const { error } = await supabase.from("vendor_inquiries").insert({
    business_name: vendor.business_name,
    contact_name: vendor.contact_name,
    email: vendor.email,
    phone: vendor.phone,
    category: vendor.category,
    service_area: vendor.service_area,
    website,
    message: vendor.message,
  });
  if (error) {
    console.error("[vendor enquiry] saving failed:", error.message);
    return {
      error: "Sorry, something went wrong sending your details. Please try again, or email us directly.",
      values,
    };
  }

  return { success: true };
}
