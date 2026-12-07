import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import type { AgentResult } from "./types";

// Every agent uses the same small, fast model.
export const AGENT_MODEL = "claude-haiku-5-5";

let client: Anthropic | null = null;
function getClient() {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    client = new Anthropic({ apiKey });
  }
  return client;
}

type RunAgentOptions<S extends z.ZodType> = {
  system: string; // the agent's role and rules
  user: string; // the data it works on
  schema: S; // the JSON shape it must return
  effort?: "low" | "medium" | "high"; // how hard the model thinks
  maxTokens?: number;
};

// One call to Claude that returns validated JSON. All four agents share this:
// each differs only in its system prompt, its input and its output schema.
export async function runAgent<S extends z.ZodType>({
  system,
  user,
  schema,
  effort = "low",
  maxTokens = 8000,
}: RunAgentOptions<S>): Promise<AgentResult<z.infer<S>>> {
  const response = await getClient().messages.parse({
    model: AGENT_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
    output_config: { effort, format: zodOutputFormat(schema) },
  });

  if (response.stop_reason === "refusal") {
    throw new Error("The model declined this request");
  }
  if (response.parsed_output == null) {
    throw new Error(
      `Agent returned no valid JSON (stop_reason: ${response.stop_reason})`,
    );
  }

  return {
    data: response.parsed_output as z.infer<S>,
    usage: {
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
    },
  };
}
