import "server-only";
import { runAgent } from "./client";
import {
  BudgetAssessmentSchema,
  type AgentResult,
  type BudgetAssessment,
  type BudgetBenchmarks,
  type StructuredIntake,
  type VendorCandidate,
} from "./types";

// AGENT 3 - BUDGET
// Role: split the budget across venue, catering, decor, photography and
// coordination, and decide whether the budget is realistic for the guest
// count. Its `fits_guest_count` answer triggers the "budget gap" branch in the
// orchestrator.

// ===========================================================================
// WHERE EACH BENCHMARK COMES FROM  (so you can defend every number)
// ===========================================================================
//
// 1. VENUE + CATERING  ->  REAL DATA, computed live from the database.
//    Source: the `vendors` table, rows where is_partner = true and
//    category = 'venue'. Those rows were entered from the partner golf clubs'
//    actual 2026 and 2027 wedding package PDFs. For each venue,
//    price_from / price_to is the PER-GUEST all-inclusive package price
//    (food and some beverage included), e.g. $120 to $150 per guest.
//    These are PARTNER venues: they give us current, verified pricing, and they
//    pay Events by C a referral fee only if the client books with them. We use
//    their pricing because it is real data, and that relationship is disclosed
//    to clients (see vendor-research.ts and the Transparency band on the site).
//    Because the packages bundle venue AND food, the realism test is done on
//    the combined venue + catering amount, not on each line separately.
//    - Only venues whose capacity fits the guest count are used. If none fit,
//      we use all of them and set no_partner_fits_capacity = true.
//    - cheapest_per_guest = lowest price_from  -> used for the FLOOR.
//    - midpoint_per_guest = average of each venue's midpoint -> used for the
//      COMFORTABLE line.
//    Known limits: these are WEDDING packages, applied to every event type as
//    the best available anchor. The floor is a lower bound: it leaves out
//    service charges (18% at some clubs), tax, and Springbank Links' separate
//    facility fees. The agent reads those from package_details.
//    If the client already has a venue, the same anchor is used as a proxy for
//    what their venue + catering will cost.
//
// 2. DECOR, PHOTOGRAPHY, COORDINATION  ->  PLACEHOLDERS, NOT SOURCED.
//    These are rough guesses so the workflow can run end to end. Replace them
//    with real numbers (waiting on Carter). They only add a small amount to
//    the floor and comfortable thresholds, so the real venue + catering data
//    drives the verdict.
// ===========================================================================

// PLACEHOLDER (item 2 above). CAD per event: the least that is realistic, and
// a typical spend.
export const OTHER_LINE_BENCHMARKS_PLACEHOLDER: BudgetBenchmarks["other_lines_placeholder"] =
  {
    decor: { min: 1500, typical: 4000 },
    photography: { min: 2000, typical: 4500 },
    coordination: { min: 1500, typical: 3500 },
  };

const round = (n: number) => Math.round(n);

// Turns the partner venue rows (item 1) and the placeholders (item 2) into the
// numbers the Budget agent judges against. Pure code, no AI.
export function computeBenchmarks(
  intake: StructuredIntake,
  partnerVenues: VendorCandidate[],
): BudgetBenchmarks {
  if (intake.guest_count == null || intake.budget_cad == null) {
    throw new Error("guest_count and budget_cad are required for benchmarks");
  }
  const guests = intake.guest_count;

  const priced = partnerVenues.filter(
    (v) => v.category === "venue" && v.price_from != null && v.price_to != null,
  );
  if (priced.length === 0) {
    throw new Error(
      "No priced partner venues in the vendors table, so the venue + catering benchmark can't be computed",
    );
  }

  const fitting = priced.filter((v) => v.capacity == null || v.capacity >= guests);
  const noneFit = fitting.length === 0;
  const used = noneFit ? priced : fitting;

  const cheapest = Math.min(...used.map((v) => v.price_from!));
  const highest = Math.max(...used.map((v) => v.price_to!));
  const midpoint =
    used.reduce((sum, v) => sum + (v.price_from! + v.price_to!) / 2, 0) /
    used.length;

  const other = OTHER_LINE_BENCHMARKS_PLACEHOLDER;
  const otherMin = other.decor.min + other.photography.min + other.coordination.min;
  const otherTypical =
    other.decor.typical + other.photography.typical + other.coordination.typical;

  const budget = intake.budget_cad;
  return {
    guests,
    total_budget_cad: budget,
    venue_catering: {
      source:
        "Partner venue packages in the vendors table (2026-2027 wedding package PDFs), per-guest all-inclusive prices",
      venues_considered: used.map((v) => v.name),
      no_partner_fits_capacity: noneFit,
      cheapest_per_guest: round(cheapest),
      midpoint_per_guest: round(midpoint),
      highest_per_guest: round(highest),
    },
    other_lines_placeholder: other,
    floor_total_cad: round(guests * cheapest + otherMin),
    comfortable_total_cad: round(guests * midpoint + otherTypical),
    max_guests_current_budget_supports: Math.max(
      0,
      Math.floor((budget - otherMin) / cheapest),
    ),
  };
}

const SYSTEM = `You are the budget analyst for Events by C, an event coordination company in Calgary, Alberta.
You receive a structured client request, pre-computed budget benchmarks, and the partner venue data. You decide how the budget should be allocated and whether it is realistic for the guest count.

How to judge (use the pre-computed numbers; do not recompute them):
- The partner venue prices are PER GUEST and all-inclusive: each package bundles the venue and the food. So judge venue + catering TOGETHER against the benchmarks.
- floor_total_cad is the least a realistic event for this guest count would cost. comfortable_total_cad is a comfortable total.
  - total budget below floor_total_cad  -> assessment "insufficient"
  - at or above floor but below comfortable_total_cad -> "tight"
  - at or above comfortable_total_cad -> "comfortable"
- fits_guest_count: false ONLY when assessment is "insufficient". Otherwise true.
- The decor, photography and coordination benchmarks are rough placeholders. Say they are rough estimates. Never present them as sourced facts.
- Some partners add an 18% service charge and/or tax, and Springbank Links charges separate facility fees. These are described in each venue's package_details. Mention them where they matter to the budget.
- If no_partner_fits_capacity is true, say so in the rationale: no partner venue is big enough for the guest count.

Allocation:
- Allocate the TOTAL budget across exactly five lines: venue, catering, decor, photography, coordination. The amounts must add up to the total budget and the percents to 100.
- Because partner packages bundle food with the venue, split the combined venue + catering money sensibly between the two lines (for example, venue space and fees versus food and drink) and say that you did so.
- If the client already has a venue booked, keep a smaller venue line for venue-related extras (rentals, fees, upgrades) and say so in the rationale.

Other fields:
- cost_per_guest: total budget divided by guest count.
- minimum_realistic_budget: use floor_total_cad.
- alternatives: when assessment is "tight" or "insufficient", give 2 to 4 concrete options grounded in the numbers provided. For example: reduce the guest list to about max_guests_current_budget_supports (the most guests the client's CURRENT budget can cover at the cheapest partner package), raise the budget to about floor_total_cad (the least the CURRENT guest count needs), choose the cheapest suitable partner package, or simplify decor and photography. Each option needs a plain-language trade-off. Return an empty array when the budget is comfortable.
- Be honest and specific. Never invent vendors or prices. All amounts are in CAD.`;

export async function runBudgetAgent(
  intake: StructuredIntake,
  partnerVenues: VendorCandidate[],
  benchmarks: BudgetBenchmarks,
): Promise<AgentResult<BudgetAssessment>> {
  const venues = partnerVenues.map((v) => ({
    name: v.name,
    capacity: v.capacity,
    price_per_guest_from: v.price_from,
    price_per_guest_to: v.price_to,
    package_details: v.package_details,
  }));

  const result = await runAgent({
    system: SYSTEM,
    user: `Structured request:
${JSON.stringify(intake, null, 2)}

Pre-computed benchmarks (CAD):
${JSON.stringify(benchmarks, null, 2)}

Partner venues (real data, prices are per guest):
${JSON.stringify(venues, null, 2)}`,
    schema: BudgetAssessmentSchema,
    effort: "medium",
  });

  // Keep the two fields consistent: "does not fit" must mean "insufficient".
  result.data.fits_guest_count = result.data.assessment !== "insufficient";
  return result;
}
