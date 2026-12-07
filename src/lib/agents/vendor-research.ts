import "server-only";
import { runAgent } from "./client";
import { fetchPartnerVendors, searchPlaces } from "./sources";
import {
  ShortlistPicksSchema,
  type AgentResult,
  type BudgetAssessment,
  type ResearchCategory,
  type ResearchResult,
  type ShortlistItem,
  type StructuredIntake,
  type VendorCandidate,
} from "./types";

// AGENT 2 - VENDOR RESEARCH
// Role: build a shortlist of vendors for the categories it is told to research.
// Step 1 (code): read our partner vendors from Supabase.
// Step 2 (code): search Google Places for more Calgary vendors.
// Step 3 (AI):   pick the best few per category and explain why, using the
//                client's needs and the budget the Budget agent allocated.
// The AI can only pick from the candidate list by ID, so it can't invent a
// vendor; the code attaches the real details afterwards.
//
// WHY PARTNERS RANK HIGHER (two reasons, both true, both disclosed):
//  1. VERIFIED DATA. Partner venues give us their current pricing and
//     availability, so we can check a real fit against the client's budget.
//     Google Places results have no price or capacity, so they are guesses.
//  2. REFERRAL FEE. Partners pay Events by C a referral fee, but only if the
//     client books with them. That is a financial interest, so it is disclosed:
//     every partner is labelled "Partner" in the report, the report tells the
//     coordinator to say so to the client, and the website explains it. Because
//     of this interest, partner status may only ever break ties between options
//     that fit equally well. It must never rescue a partner that doesn't fit.
//  3. COMPARISON. So the client can weigh partners against an outside option,
//     every venue shortlist includes at least one non-partner venue whenever
//     one exists. The prompt asks for it and Step 5 below guarantees it.

const MAX_PER_CATEGORY = 3;

const SYSTEM = `You are the vendor researcher for Events by C, an event coordination company in Calgary, Alberta.
You receive a client request, a budget allocation, and a list of candidate vendors (our partners plus results from Google Places).
Choose the best candidates for each category you are asked to cover.

Rules:
- Pick ONLY from the provided candidates, referencing them by their exact candidate_id. Never invent a vendor.
- Pick at most ${MAX_PER_CATEGORY} per category. Aim for at least one pick in every category you were asked to cover whenever any candidate is plausible; only skip a category if nothing could reasonably work, and say why in notes.
- Copy each candidate_id exactly as given. Never make up or alter an ID.
- Partner vendors (source "partner") rank above Google Places results of similar fit, for two reasons. First, we hold verified, current pricing and capacity for them, so their fit can be checked against the client's budget instead of guessed. Second, partners pay Events by C a referral fee if the client books with them; that relationship is disclosed to the client, which is why partner status may only break ties. Fit always comes first: never pick a partner that does not fit (for example capacity below the guest count, or a price far above the allocation) when a non-partner fits better, and never describe a partner as better than the facts support.
- Whenever any non-partner venue (source "google_places") is a plausible candidate, include at least one in your venue picks, so the client can compare the partner options against an outside venue. It may rank below the partners. When partner venues are also on your shortlist, say in why_it_fits that it is included for comparison; otherwise just say why it fits.
- Do not mention the referral fee in why_it_fits or watch_outs. The report flags partner picks separately so the coordinator can disclose the relationship.
- Partner venue prices are PER GUEST, all-inclusive packages (food and some drinks included), not rental fees. estimated_package_total_cad is already price x guest count; use it, and compare it to the combined venue + catering allocation, not the venue line alone. Service charges (for example 18%), tax and facility fees are described in package_details; mention them in watch_outs when they are material.
- For venues, check capacity against the guest count (package_details notes seasonal differences). Never pick a partner venue whose capacity is below the guest count unless nothing else fits, and then say so. If the client's guest count exceeds every partner venue's capacity, say that in notes.
- For Google Places results there is no price or capacity data, so say that in watch_outs.
- If a partner venue is picked, a separate catering pick for the same event may be unnecessary because the package includes food. Still pick caterers if candidates exist, but mention this overlap in notes.
- Prefer higher ratings with a meaningful number of reviews.
- why_it_fits: one or two sentences tied to this client's request.
- watch_outs: anything the coordinator should verify, or null.
- notes: one short sentence on the overall shortlist.`;

export async function runVendorResearchAgent(input: {
  intake: StructuredIntake;
  budget: BudgetAssessment;
  categories: readonly ResearchCategory[];
}): Promise<AgentResult<ResearchResult>> {
  const { intake, budget, categories } = input;
  const warnings: string[] = [];

  // Step 1: partner vendors from our database.
  const partner = await fetchPartnerVendors(categories);

  // Step 2: Google Places, one search per category, in parallel. A failed
  // search is recorded as a warning instead of crashing the whole workflow.
  const placesPerCategory = await Promise.all(
    categories.map(async (category) => {
      try {
        return await searchPlaces(category, intake.event_type);
      } catch (err) {
        warnings.push(
          `Google Places search failed for ${category}: ${err instanceof Error ? err.message : String(err)}`,
        );
        return [] as VendorCandidate[];
      }
    }),
  );
  const places = placesPerCategory.flat();

  const candidates = [...partner, ...places];
  const byId = new Map(candidates.map((c) => [c.id, c]));

  if (candidates.length === 0) {
    return {
      data: {
        categories_searched: [...categories],
        partner_candidates: 0,
        places_candidates: 0,
        shortlist: [],
        notes: "No candidates found.",
        warnings,
      },
      usage: { input_tokens: 0, output_tokens: 0 },
    };
  }

  // Step 3: the AI picks from the candidates.
  const { data: picks, usage } = await runAgent({
    system: SYSTEM,
    user: `Categories to cover: ${categories.join(", ")}

Client request:
${JSON.stringify(intake, null, 2)}

Budget allocation (CAD):
${JSON.stringify(budget.allocation, null, 2)}

Candidates:
${JSON.stringify(
  candidates.map((c) => ({
    candidate_id: c.id,
    source: c.source,
    category: c.category,
    name: c.name,
    rating: c.rating,
    rating_count: c.rating_count,
    price_from: c.price_from,
    price_to: c.price_to,
    price_unit: c.price_unit,
    estimated_package_total_cad:
      c.price_unit === "per_guest" &&
      c.price_from != null &&
      c.price_to != null &&
      intake.guest_count != null
        ? [c.price_from * intake.guest_count, c.price_to * intake.guest_count]
        : null,
    capacity: c.capacity,
    package_details: c.package_details,
  })),
  null,
  2,
)}`,
    schema: ShortlistPicksSchema,
    effort: "medium",
  });

  // Step 4 (code): attach real vendor data; drop anything not in the candidates.
  const shortlist: ShortlistItem[] = [];
  const perCategory: Record<string, number> = {};
  for (const pick of picks.picks) {
    const candidate = byId.get(pick.candidate_id);
    if (!candidate || !categories.includes(candidate.category)) {
      warnings.push(`Ignored unknown candidate "${pick.candidate_id}"`);
      continue;
    }
    if (shortlist.some((s) => s.id === candidate.id)) continue;
    if ((perCategory[candidate.category] ?? 0) >= MAX_PER_CATEGORY) continue;
    perCategory[candidate.category] = (perCategory[candidate.category] ?? 0) + 1;
    shortlist.push({
      ...candidate,
      why_it_fits: pick.why_it_fits,
      watch_outs: pick.watch_outs,
    });
  }

  // Step 5 (code): guarantee the comparison. If the venue picks contain no
  // non-partner venue but one exists, add the best-reviewed one. It goes on top
  // of the normal cap so no partner pick is dropped to make room.
  if (categories.includes("venue")) {
    const hasOutsideVenue = shortlist.some(
      (s) => s.category === "venue" && s.source !== "partner",
    );
    const outsideVenues = places.filter(
      (c) => c.category === "venue" && !shortlist.some((s) => s.id === c.id),
    );
    if (!hasOutsideVenue && outsideVenues.length > 0) {
      // Rating weighted by how many reviews back it up.
      const score = (c: VendorCandidate) =>
        (c.rating ?? 0) * Math.log10(1 + (c.rating_count ?? 0));
      const best = outsideVenues.reduce((a, b) => (score(b) > score(a) ? b : a));
      const lastVenue = shortlist.map((s) => s.category).lastIndexOf("venue");
      shortlist.splice(lastVenue + 1, 0, {
        ...best,
        why_it_fits:
          "Included so the client can compare the partner options against an outside venue.",
        watch_outs:
          "No price or capacity data is available for this venue, so confirm both directly before presenting it.",
      });
    }
  }

  return {
    data: {
      categories_searched: [...categories],
      partner_candidates: partner.length,
      places_candidates: places.length,
      shortlist,
      notes: picks.notes,
      warnings,
    },
    usage,
  };
}
