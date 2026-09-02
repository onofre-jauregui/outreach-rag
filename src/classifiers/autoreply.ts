import type { Channel } from "../types.js";

/**
 * Minimal LLM client interface. Pass an Anthropic SDK client, an OpenAI client
 * with a thin shim, or a fake for tests — anything that returns the assistant
 * text given a system prompt and user prompt.
 */
export interface LLMClient {
  complete(args: {
    system: string;
    user: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
  }): Promise<string>;
}

export interface AutoReplyConfig {
  /** Persona / program the agent is replying on behalf of. */
  programName: string;
  /** Free-text criteria the LLM can reference when explaining a decision. */
  selectionCriteria: string;
  /** Voice and tone notes. */
  brandVoiceNotes: string;
  /** Words / phrases that immediately fail the guardrail check. */
  forbiddenPhrases?: string[];
  /** Max words in a generated reply before guardrails fail. */
  wordCap?: number;
  /** Model identifier passed through to the LLM client. */
  model?: string;
}

export interface AutoReplyResult {
  reply_body: string;
  passed_guardrails: boolean;
  guardrail_failure_reason?: string;
}

const DEFAULT_FORBIDDEN = ["guarantee", "promise", "definitely will", "absolutely will"];
const DEFAULT_WORD_CAP = 150;

function buildSystemPrompt(config: AutoReplyConfig): string {
  return `You are writing on behalf of the ${config.programName} program director.
Your goal: respond to a sender who is frustrated and is asking how the process works.

Tone requirements (non-negotiable):
- ${config.brandVoiceNotes}
- Acknowledge their frustration without being patronizing
- Give the factual answer clearly
- Close with a clear next step
- Never defensive, never over-apologetic, never makes promises about future outcomes
- Never longer than ${config.wordCap ?? DEFAULT_WORD_CAP} words
- Never uses cliché openers like "I understand your frustration" or "thank you for reaching out"
- Match the formality level of the incoming message

Selection criteria you can reference:
${config.selectionCriteria}

Output ONLY the reply body. No subject line, no greeting placeholders, no
signature — those are appended programmatically per channel.`;
}

/**
 * Generate a guardrailed auto-reply with an injected LLM client and program identity.
 */
export async function generateAutoReply(
  client: LLMClient,
  args: {
    channel: Channel;
    senderName: string;
    body: string;
    config: AutoReplyConfig;
  },
): Promise<AutoReplyResult> {
  const { channel, senderName, body, config } = args;

  const userPrompt = `Channel: ${channel}
Sender name: ${senderName}
Original message:
---
${body}
---`;

  const replyBody = (
    await client.complete({
      system: buildSystemPrompt(config),
      user: userPrompt,
      model: config.model,
      maxTokens: 512,
      temperature: 0.3,
    })
  ).trim();

  const wordCap = config.wordCap ?? DEFAULT_WORD_CAP;
  const wordCount = replyBody.split(/\s+/).filter(Boolean).length;
  if (wordCount > wordCap) {
    return {
      reply_body: replyBody,
      passed_guardrails: false,
      guardrail_failure_reason: `Reply exceeds word cap (${wordCount} words, max ${wordCap})`,
    };
  }

  const forbidden = [...DEFAULT_FORBIDDEN, ...(config.forbiddenPhrases ?? [])];
  for (const phrase of forbidden) {
    if (replyBody.toLowerCase().includes(phrase.toLowerCase())) {
      return {
        reply_body: replyBody,
        passed_guardrails: false,
        guardrail_failure_reason: `Reply contains forbidden phrase: "${phrase}"`,
      };
    }
  }

  // Heuristic: catch references to a named third-party individual.
  const namedAgentPattern = /\b(agent|broker|client|customer)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/;
  if (namedAgentPattern.test(replyBody)) {
    return {
      reply_body: replyBody,
      passed_guardrails: false,
      guardrail_failure_reason: "Reply may reference another specific individual by name",
    };
  }

  return { reply_body: replyBody, passed_guardrails: true };
}
