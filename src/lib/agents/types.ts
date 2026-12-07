import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared types for the agent workflow. Each agent has a Zod schema that
// describes the JSON it must return; the Anthropic API enforces that shape
// (structured outputs), so the orchestrator can trust the data it receives.
// ---------------------------------------------------------------------------

// Vendor categories the workflow researches and budgets for. These match the
// "category" values in the vendors table.
export const RESEARCH_CATEGORIES = [
  "venue",
  "catering",
  "decor",
  "photography",
] as const;
export type ResearchCategory = (typeof RESEARCH_CATEGORIES)[number];

// What the contact form sends in (one row of intake_requests, minus ids).
export type IntakeInput = {
  client_name: string;
  email: string;
  phone: string | null;
  event_type: string;
  event_date: string | null;
  guest_count: number | null;
  budget: number | null;
  has_venue: boolean;
  venue_name: string | null;
  notes: string | null;
};

// ---- Agent 1: Intake ------------------------------------------------------
export const StructuredIntakeSchema = z.object({
  client_name: z.string(),
  event_type: z.enum(["wedding", "corporate", "milestone", "other"]),
  event_date: z.string().nullable().describe("ISO date YYYY-MM-DD, or null"),
  guest_count: z.number().nullable(),
  budget_cad: z.number().nullable().describe("Total budget in CAD, or null"),
  has_venue: z.boolean(),
  venue_name: z.string().nullable(),
  style_notes: z
    .array(z.string())
    .describe("Style, theme or vibe preferences found in the notes"),
  priorities: z
    .array(z.string())
    .describe("What the client says matters most to them"),
  flags: z.array(
    z.object({
      field: z.string(),
      severity: z.enum(["missing", "unrealistic", "unclear"]),
      message: z.string(),
    }),
  ),
});
export type StructuredIntake = z.infer<typeof StructuredIntakeSchema>;

// ---- Agent 3: Budget ------------------------------------------------------
const AllocationLine = z.object({ amount: z.number(), percent: z.number() });

export const BudgetAssessmentSchema = z.object({
  fits_guest_count: z
    .boolean()
    .describe(
      "false only if the budget cannot deliver a reasonable event for this guest count even after sensible trade-offs",
    ),
  assessment: z.enum(["comfortable", "tight", "insufficient"]),
  cost_per_guest: z.number().nullable(),
  allocation: z.object({
    venue: AllocationLine,
    catering: AllocationLine,
    decor: AllocationLine,
    photography: AllocationLine,
    coordination: AllocationLine,
  }),
  rationale: z.string(),
  minimum_realistic_budget: z.number().nullable(),
  alternatives: z.array(
    z.object({ option: z.string(), tradeoff: z.string() }),
  ),
});
export type BudgetAssessment = z.infer<typeof BudgetAssessmentSchema>;

// ---- Agent 2: Vendor research --------------------------------------------
export type VendorCandidate = {
  id: string; // "partner:<uuid>" or "places:<google place id>"
  source: "partner" | "google_places";
  category: ResearchCategory;
  name: string;
  address: string | null;
  website: string | null;
  rating: number | null;
  rating_count: number | null;
  price_from: number | null;
  price_to: number | null;
  // Partner venue prices are PER GUEST all-inclusive packages (taken from the
  // venues' 2026-2027 wedding package PDFs). null means the unit is unknown.
  price_unit: "per_guest" | null;
  capacity: number | null;
  package_details: string | null;
  description: string | null;
};

// What the model returns: only IDs of candidates it picked, plus its reasons.
// The code then attaches the real data, so the model can't invent a vendor.
export const ShortlistPicksSchema = z.object({
  picks: z.array(
    z.object({
      candidate_id: z.string(),
      category: z.enum(RESEARCH_CATEGORIES),
      why_it_fits: z.string(),
      watch_outs: z.string().nullable(),
    }),
  ),
  notes: z.string(),
});

export type ShortlistItem = VendorCandidate & {
  why_it_fits: string;
  watch_outs: string | null;
};

export type ResearchResult = {
  categories_searched: ResearchCategory[];
  partner_candidates: number;
  places_candidates: number;
  shortlist: ShortlistItem[];
  notes: string;
  warnings: string[];
};

// ---- Agent 4: Report ------------------------------------------------------
export const ReportSchema = z.object({
  headline: z.string(),
  summary: z.string(),
  client_snapshot: z.string(),
  risks_and_flags: z.array(z.string()),
  budget_commentary: z.string(),
  vendor_commentary: z.string(),
  next_steps: z.array(z.string()),
  follow_up_questions: z.array(z.string()),
});
export type Report = z.infer<typeof ReportSchema>;

// Every agent returns its data plus token usage so the orchestrator can log it.
export type AgentUsage = { input_tokens: number; output_tokens: number };
export type AgentResult<T> = { data: T; usage: AgentUsage };

// ---- Budget benchmarks (computed in code, handed to the Budget agent) -------
export type BudgetBenchmarks = {
  guests: number;
  total_budget_cad: number;
  // REAL: derived live from partner venue packages in the vendors table.
  venue_catering: {
    source: string;
    venues_considered: string[];
    // true when no partner venue is big enough for the guest count
    no_partner_fits_capacity: boolean;
    cheapest_per_guest: number;
    midpoint_per_guest: number;
    highest_per_guest: number;
  };
  // PLACEHOLDER: not sourced yet (decor, photography, coordination).
  other_lines_placeholder: Record<
    "decor" | "photography" | "coordination",
    { min: number; typical: number }
  >;
  // Decision thresholds the Budget agent judges against (CAD).
  floor_total_cad: number; // below this: "insufficient"
  comfortable_total_cad: number; // at or above this: "comfortable"
  // How many guests the client's CURRENT budget covers at the cheapest
  // partner package (after the placeholder minimums for the other lines).
  max_guests_current_budget_supports: number;
};

// ---- Orchestrator output ----------------------------------------------------
export type WorkflowLogEntry = {
  at: string; // ISO timestamp
  elapsed_ms: number; // since the workflow started
  kind: "workflow" | "agent" | "data" | "branch";
  name: string;
  status: "started" | "ok" | "error" | "fired" | "not_fired" | "skipped";
  message: string;
  duration_ms?: number;
  usage?: AgentUsage;
};

export type WorkflowPath = "full" | "venue_booked" | "budget_gap";

export type WorkflowResult = {
  intake: StructuredIntake;
  budget: BudgetAssessment;
  benchmarks: BudgetBenchmarks;
  research: ResearchResult | null; // null when the budget-gap branch skipped it
  report: Report;
  branches: { venue_booked: boolean; budget_gap: boolean };
  path: WorkflowPath;
  log: WorkflowLogEntry[];
  totals: { duration_ms: number; input_tokens: number; output_tokens: number };
};

// What is stored in reports.report_json. A failed run is stored too (with the
// log up to the failure), so the coordinator can see it instead of an intake
// silently having no report.
export type StoredReport =
  | { status: "complete"; result: WorkflowResult }
  | { status: "failed"; error: string; log: WorkflowLogEntry[] };
