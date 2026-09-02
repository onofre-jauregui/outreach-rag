import type { Channel, EscalationSummary } from "../types.js";
import type { LLMClient } from "./autoreply.js";

export interface EscalationConfig {
  /** Persona / program the escalation is being summarized for. */
  programName: string;
  /** Model identifier passed through to the LLM client. */
  model?: string;
}

function buildSystemPrompt(programName: string): string {
  return `You prepare triage summaries for messages escalated to the ${programName}
program director. These are messages the automated system decided
needed human handling — usually angry, personal, or high-stakes.

Your job: give the director everything they need to respond in 10 seconds or
less of reading.

Return ONLY valid JSON:

{
  "priority": "high" | "medium" | "low",
  "one_line_summary": "<15 words max>",
  "sender_intent": "<what do they actually want>",
  "emotional_state": "<one descriptor: angry | upset | disappointed | confrontational | confused>",
  "specific_asks": [<concrete things they want, if any>],
  "risk_flags": [<"legal", "media", "public_post", "repeat_sender", "named_other_party", "discrimination_claim">],
  "suggested_response_angle": "<one sentence of draft advice — do NOT write the reply>",
  "do_not_auto_reply_reason": "<why this was escalated>"
}

Priority scoring:
- "high" = legal threats, media threats, discrimination claims, public posts
  visible to others, or repeat escalations from same sender
- "medium" = personal attacks, strong anger, demands for specific action
- "low" = frustrated but not threatening, mostly vent

Never draft the actual reply. The director writes that themselves.`;
}

/**
 * Build an escalation triage summary via injected LLM client.
 */
export async function generateEscalationSummary(
  client: LLMClient,
  args: {
    channel: Channel;
    senderName: string;
    senderHandle: string;
    priorCount: number;
    body: string;
    config: EscalationConfig;
  },
): Promise<EscalationSummary> {
  const { channel, senderName, senderHandle, priorCount, body, config } = args;

  const userPrompt = `Channel: ${channel}
Sender: ${senderName} (${senderHandle})
Prior message count from this sender: ${priorCount}
Message:
---
${body}
---`;

  const text = await client.complete({
    system: buildSystemPrompt(config.programName),
    user: userPrompt,
    model: config.model,
    maxTokens: 512,
    temperature: 0,
  });

  try {
    return JSON.parse(text) as EscalationSummary;
  } catch {
    throw new Error(`Escalation classifier returned invalid JSON: ${text}`);
  }
}
