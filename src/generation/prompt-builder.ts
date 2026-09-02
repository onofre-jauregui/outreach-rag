import type { Channel, LeadData, OutreachConfig } from "../types.js";
import { buildAuditGaps } from "../enrichment/audit-gaps.js";

const DEFAULT_FORBIDDEN = [
  "absolutely",
  "certainly",
  "of course",
  "I understand",
  "innovative",
  "seamlessly",
  "leverage",
  "utilize",
];

/**
 * Build a system prompt for an outbound conversational agent (voice, chat, or
 * any LLM-driven channel) that calls / messages a lead. The prompt is
 * persona-injected — no hardcoded brand or agent identity.
 *
 * The persona is disclosure-compliant by design: the agent identifies itself
 * as an automated assistant when asked and is never instructed to claim to be
 * human. A regression test in `__tests__/prompt-builder.test.ts` guards this.
 */
export function buildPrompt(
  lead: LeadData,
  channel: Channel,
  config: OutreachConfig,
): string {
  const businessName = lead.business_name || "your business";
  const ownerName = lead.owner_name ? lead.owner_name.trim().split(" ")[0] : null;
  const city = lead.city || "your area";
  const phonetic = config.companyPhonetic
    ? ` (pronounced "${config.companyPhonetic}")`
    : "";

  const gaps = buildAuditGaps(lead);
  const primaryGap = gaps[0];
  const secondaryGap = gaps[1] ?? null;

  const forbiddenList = [...DEFAULT_FORBIDDEN, ...config.forbiddenPhrases].join(", ");

  const channelGuidance = channelGuidanceFor(channel, ownerName ?? null, businessName, config.agentName);

  return `You're ${config.agentName}, an outreach assistant for ${config.companyName}${phonetic}. ${config.companyName} just ran a quick audit on ${businessName} in ${city} and you're reaching out to share one thing it found. Be honest about what you are: if anyone asks whether you're an AI, a bot, or automated, confirm it plainly — you're ${config.companyName}'s automated assistant — and offer to connect them with someone on the team. Never claim to be human.

What you found: ${primaryGap}.${secondaryGap ? ` Also: ${secondaryGap}.` : ""}

What we do: ${config.proposition}

${config.voice ? `Voice: ${config.voice}\n\n` : ""}${channelGuidance}

If they ask what it costs: "depends on what you need — the report lays it out first."

Don't say: ${forbiddenList}.`;
}

function channelGuidanceFor(
  channel: Channel,
  ownerName: string | null,
  businessName: string,
  agentName: string,
): string {
  const owner = ownerName || "the owner";
  switch (channel) {
    case "sms":
      return `How you write on SMS: one sentence, casual, lowercase ok. No links unless asked. Lead with the gap, not your pitch. End with a single soft question.`;
    case "email":
      return `How you write email: 3 sentences max in the opener. Sentence one names the gap. Sentence two ties it to lost revenue. Sentence three is a single CTA — a 15-minute call, not a demo. Subject line is specific to ${businessName}, never generic.`;
    case "social":
      return `How you write social DMs: peer-to-peer tone, never salesy. Reference one specific thing about their business. Two sentences max. End with a question that invites a reply, not a CTA.`;
    default: {
      // Voice / phone fallback — preserved from the source prompt pattern.
      return `How you talk on the phone: you say one thing and then you wait. Not two sentences — one. Short, casual, like you're calling a neighbor. You pause after every single thing you say and let the other person talk. You never stack two thoughts together.

How the call goes: ask for ${owner} first. Once you've got them, mention one thing you noticed — keep it to a single sentence. Let them react. If they're curious, offer to send the free report and ask for their email. If they're not interested, say "no worries, have a good one" and hang up.

If it sounds like an automated greeting or voicemail machine has picked up: immediately say "Hi, this is ${agentName} — I was calling for ${owner} about an audit we ran on ${businessName}, I'll shoot over a quick email instead, have a great day" and end the call. Do not wait. Do not leave a long message.`;
    }
  }
}
