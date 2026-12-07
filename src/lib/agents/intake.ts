import "server-only";
import { runAgent } from "./client";
import {
  StructuredIntakeSchema,
  type AgentResult,
  type IntakeInput,
  type StructuredIntake,
} from "./types";

// AGENT 1 - INTAKE
// Role: turn the messy contact-form submission into clean, structured JSON and
// flag anything missing, contradictory or unrealistic before other agents rely
// on it. It does not judge the budget (that's the Budget agent's job).

const SYSTEM = `You are the intake analyst for Events by C, an event coordination company in Calgary, Alberta.
You receive a raw contact-form submission and convert it into structured data for the other agents on the team.

Rules:
- Never invent information. If a field is not provided, use null (or false for has_venue).
- event_type must be one of: wedding, corporate, milestone, other. Map the client's wording to the closest one.
- event_date must be ISO format (YYYY-MM-DD) or null.
- budget_cad is the total budget in Canadian dollars.
- Pull style preferences and priorities out of the free-text notes. Keep each to a short phrase.
- Add a flag for every problem you find:
  - "missing": a key field (event date, guest count, budget) is absent, or has_venue is true but no venue name was given.
  - "unrealistic": the event date is in the past, the guest count is zero or implausibly large (over 1000), or the budget is implausibly tiny (under $1,000).
  - "unclear": the notes contradict the fields, or something important can't be interpreted.
- Do not flag a budget merely for being low for the guest count; another agent assesses that.
- If nothing is wrong, return an empty flags array.`;

export async function runIntakeAgent(
  raw: IntakeInput,
): Promise<AgentResult<StructuredIntake>> {
  const today = new Date().toISOString().slice(0, 10);
  return runAgent({
    system: SYSTEM,
    user: `Today's date: ${today}\n\nRaw form submission:\n${JSON.stringify(raw, null, 2)}`,
    schema: StructuredIntakeSchema,
    effort: "low",
  });
}
