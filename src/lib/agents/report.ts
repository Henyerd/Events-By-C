import "server-only";
import { runAgent } from "./client";
import {
  ReportSchema,
  type AgentResult,
  type BudgetAssessment,
  type Report,
  type ResearchResult,
  type StructuredIntake,
} from "./types";

// AGENT 4 - REPORT
// Role: write the internal briefing for the coordinator (Carter). It reads
// everything the other agents produced and says what happened, what to worry
// about and what to do next. It writes for an insider, not for the client.

const SYSTEM = `You are the report writer for Events by C, an event coordination company in Calgary, Alberta.
You write an INTERNAL briefing for the coordinator, who will use it to prepare a call with the client. The client never sees it.

You receive the structured client request, the budget assessment, and either a vendor shortlist or a note that the shortlist was skipped.

Rules:
- Be concise, concrete and professional. No marketing language.
- headline: one line naming the client, event type and the main thing to know.
- summary: 2 to 4 sentences covering the request and the overall outlook.
- client_snapshot: a short paragraph: who they are, what they want, style and priorities.
- risks_and_flags: carry over every intake flag and add any risks you see. Empty array if none.
- budget_commentary: explain the allocation and whether the budget is realistic.
- vendor_commentary: if a shortlist exists, say which picks look strongest and why. If the venue search was skipped because the client already has a venue, say so. If the shortlist was skipped because of a budget gap, say that and point to the alternatives instead.
- next_steps: 3 to 6 concrete actions for the coordinator, in order.
- If any shortlisted vendor has source "partner", one of the next_steps must be to tell the client which options are partners and that partners pay Events by C a referral fee only if the client books with them, so the client can weigh that. Never describe Events by C as unpaid by vendors or as fully neutral.
- follow_up_questions: questions to ask the client. Empty array if none.
- Use only the information provided. Do not invent facts, vendors or prices.`;

export async function runReportAgent(input: {
  intake: StructuredIntake;
  budget: BudgetAssessment;
  research: ResearchResult | null;
  branches: { venue_booked: boolean; budget_gap: boolean };
}): Promise<AgentResult<Report>> {
  const { intake, budget, research, branches } = input;

  const situation = [
    branches.budget_gap
      ? "BUDGET GAP: the budget does not fit the guest count, so vendor research was skipped. Focus the report on the alternatives."
      : null,
    branches.venue_booked && !branches.budget_gap
      ? "VENUE BOOKED: the client already has a venue, so only catering and decor were researched."
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  return runAgent({
    system: SYSTEM,
    user: `${situation ? `Workflow situation:\n${situation}\n\n` : ""}Structured request:
${JSON.stringify(intake, null, 2)}

Budget assessment:
${JSON.stringify(budget, null, 2)}

Vendor research:
${research ? JSON.stringify({ ...research, warnings: undefined }, null, 2) : "Skipped."}`,
    schema: ReportSchema,
    effort: "medium",
  });
}
