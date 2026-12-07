import "server-only";
import { runIntakeAgent } from "@/lib/agents/intake";
import { runBudgetAgent } from "@/lib/agents/budget";
import { computeBenchmarks } from "@/lib/agents/budget";
import { runVendorResearchAgent } from "@/lib/agents/vendor-research";
import { runReportAgent } from "@/lib/agents/report";
import { fetchPartnerVendors } from "@/lib/agents/sources";
import {
  RESEARCH_CATEGORIES,
  type AgentResult,
  type AgentUsage,
  type IntakeInput,
  type ResearchResult,
  type WorkflowLogEntry,
  type WorkflowPath,
  type WorkflowResult,
} from "@/lib/agents/types";

// ---------------------------------------------------------------------------
// ORCHESTRATOR
// This is plain TypeScript, not an AI. It decides the order of the agents,
// passes each one's output to the next, and makes the branching decisions.
//
//   Intake agent
//        |
//   [BRANCH 1: venue already booked?]  -> decides which categories to research
//        |
//   Budget agent
//        |
//   [BRANCH 2: budget fits the guest count?]
//        |-- no  -> "budget gap" path: skip vendor research entirely and let
//        |          the report lead with the budget agent's alternatives
//        |-- yes -> Vendor research agent (skipping venues if branch 1 fired)
//        |
//   Report agent
//
// Every step is logged to the console and saved in the result, so the flow
// can be shown in a demo and re-read later from the stored report.
// ---------------------------------------------------------------------------

export class WorkflowInputError extends Error {}

// Thrown when the workflow fails part-way. Carries the log so far, so the
// failed run can still be saved and inspected.
export class WorkflowFailure extends Error {
  constructor(
    message: string,
    public log: WorkflowLogEntry[],
  ) {
    super(message);
  }
}

type Options = {
  // Called for each log entry as it happens (the console always prints too).
  onLog?: (entry: WorkflowLogEntry) => void;
};

export async function runWorkflow(
  input: IntakeInput,
  options: Options = {},
): Promise<WorkflowResult> {
  const log: WorkflowLogEntry[] = [];
  try {
    return await execute(input, options, log);
  } catch (err) {
    throw new WorkflowFailure(
      err instanceof Error ? err.message : String(err),
      log,
    );
  }
}

async function execute(
  input: IntakeInput,
  options: Options,
  log: WorkflowLogEntry[],
): Promise<WorkflowResult> {
  const startedAt = Date.now();

  const record = (
    kind: WorkflowLogEntry["kind"],
    name: string,
    status: WorkflowLogEntry["status"],
    message: string,
    extra: { duration_ms?: number; usage?: AgentUsage } = {},
  ) => {
    const entry: WorkflowLogEntry = {
      at: new Date().toISOString(),
      elapsed_ms: Date.now() - startedAt,
      kind,
      name,
      status,
      message,
      ...extra,
    };
    log.push(entry);
    const secs = (entry.elapsed_ms / 1000).toFixed(1).padStart(5);
    const tag = kind === "branch" ? "BRANCH" : kind.toUpperCase();
    const timing =
      extra.duration_ms != null ? ` (${(extra.duration_ms / 1000).toFixed(1)}s)` : "";
    console.log(`[workflow +${secs}s] ${tag} ${name} ${status}${timing}: ${message}`);
    options.onLog?.(entry);
  };

  // Runs one step, timing it and logging start / success / failure.
  async function step<T>(
    kind: "agent" | "data",
    name: string,
    startMessage: string,
    fn: () => Promise<T>,
    summarize: (value: T) => string,
  ): Promise<T> {
    record(kind, name, "started", startMessage);
    const t0 = Date.now();
    try {
      const value = await fn();
      const usage = (value as Partial<AgentResult<unknown>>)?.usage;
      record(kind, name, "ok", summarize(value), {
        duration_ms: Date.now() - t0,
        usage,
      });
      return value;
    } catch (err) {
      record(kind, name, "error", err instanceof Error ? err.message : String(err), {
        duration_ms: Date.now() - t0,
      });
      throw err;
    }
  }

  record("workflow", "start", "started", `Intake from ${input.client_name} (${input.event_type})`);

  // ---- Step 1: Intake agent -------------------------------------------------
  const intakeResult = await step(
    "agent",
    "intake",
    "Structuring the form submission",
    () => runIntakeAgent(input),
    (r) =>
      `${r.data.event_type}, ${r.data.guest_count ?? "?"} guests, budget ${r.data.budget_cad ?? "?"}, ${r.data.flags.length} flag(s)`,
  );
  const intake = intakeResult.data;

  // The budget agent can't judge without these. The contact form requires
  // them, so this only trips if something bypasses the form.
  if (intake.guest_count == null || intake.budget_cad == null) {
    throw new WorkflowInputError(
      "Guest count and budget are both required to run the workflow",
    );
  }

  // ---- BRANCH 1: does the client already have a venue? ------------------------
  const venueBooked = intake.has_venue;
  record(
    "branch",
    "venue_booked",
    venueBooked ? "fired" : "not_fired",
    venueBooked
      ? `Client already has a venue${intake.venue_name ? ` (${intake.venue_name})` : ""}: the venue search will be skipped`
      : "No venue booked: all categories will be researched",
  );

  // ---- Step 2: Budget agent ---------------------------------------------------
  // Partner venue pricing is used as a price benchmark here. This is not a
  // venue search for the client, so it runs on both sides of branch 1.
  const partnerVenues = await step(
    "data",
    "partner_venue_prices",
    "Reading partner venue packages from Supabase",
    () => fetchPartnerVendors(["venue"]),
    (rows) => `${rows.length} partner venue(s) loaded`,
  );
  const benchmarks = computeBenchmarks(intake, partnerVenues);

  const budgetResult = await step(
    "agent",
    "budget",
    "Allocating the budget and judging it against the guest count",
    () => runBudgetAgent(intake, partnerVenues, benchmarks),
    (r) =>
      `${r.data.assessment} (floor $${benchmarks.floor_total_cad.toLocaleString("en-CA")}, comfortable $${benchmarks.comfortable_total_cad.toLocaleString("en-CA")}), fits_guest_count=${r.data.fits_guest_count}`,
  );
  const budget = budgetResult.data;

  // ---- BRANCH 2: does the budget fit the guest count? -------------------------
  const budgetGap = !budget.fits_guest_count;
  record(
    "branch",
    "budget_gap",
    budgetGap ? "fired" : "not_fired",
    budgetGap
      ? `Budget does not fit ${intake.guest_count} guests: skipping vendor research and returning ${budget.alternatives.length} alternative(s) instead of a shortlist`
      : "Budget fits the guest count: running vendor research",
  );

  // ---- Step 3: Vendor research agent (only when there is no budget gap) -------
  let research: ResearchResult | null = null;
  if (budgetGap) {
    record("agent", "vendor_research", "skipped", "Skipped because of the budget gap");
  } else {
    const categories = RESEARCH_CATEGORIES.filter(
      (c) => !(venueBooked && c === "venue"),
    );
    try {
      const researchResult = await step(
        "agent",
        "vendor_research",
        `Researching: ${categories.join(", ")}`,
        () => runVendorResearchAgent({ intake, budget, categories }),
        (r) =>
          `${r.data.shortlist.length} vendor(s) shortlisted from ${r.data.partner_candidates} partner + ${r.data.places_candidates} Google Places candidates` +
          (r.data.warnings.length ? `, ${r.data.warnings.length} warning(s)` : ""),
      );
      research = researchResult.data;
    } catch (err) {
      // Research is the part most likely to fail (network, Google quota).
      // Carry on so the coordinator still gets a report.
      research = {
        categories_searched: [...categories],
        partner_candidates: 0,
        places_candidates: 0,
        shortlist: [],
        notes: `Vendor research failed (${err instanceof Error ? err.message : String(err)}). No shortlist is available.`,
        warnings: [],
      };
    }
  }

  // ---- Step 4: Report agent -----------------------------------------------------
  const branches = { venue_booked: venueBooked, budget_gap: budgetGap };
  const reportResult = await step(
    "agent",
    "report",
    "Writing the internal report",
    () => runReportAgent({ intake, budget, research, branches }),
    (r) => `"${r.data.headline}"`,
  );

  const path: WorkflowPath = budgetGap ? "budget_gap" : venueBooked ? "venue_booked" : "full";
  const usages = log.flatMap((e) => (e.usage ? [e.usage] : []));
  const totals = {
    duration_ms: Date.now() - startedAt,
    input_tokens: usages.reduce((n, u) => n + u.input_tokens, 0),
    output_tokens: usages.reduce((n, u) => n + u.output_tokens, 0),
  };
  record(
    "workflow",
    "finish",
    "ok",
    `Path: ${path}. ${(totals.duration_ms / 1000).toFixed(1)}s, ${totals.input_tokens} in / ${totals.output_tokens} out tokens`,
  );

  return {
    intake,
    budget,
    benchmarks,
    research,
    report: reportResult.data,
    branches,
    path,
    log,
    totals: { ...totals, duration_ms: Date.now() - startedAt },
  };
}
