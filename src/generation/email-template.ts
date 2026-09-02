import type { EmailDraft, LeadData, OutreachConfig } from "../types.js";
import { buildAuditGaps } from "../enrichment/audit-gaps.js";

/**
 * Render a deterministic email draft from a lead + config, using the audit gap
 * as the hook. No LLM call — this is the rule-based fallback / template that
 * agents can also use as the base for further LLM rewriting.
 */
export function renderEmailDraft(lead: LeadData, config: OutreachConfig): EmailDraft {
  const business = lead.business_name || "your business";
  const owner = lead.owner_name ? lead.owner_name.trim().split(" ")[0] : null;
  const greeting = owner ? `Hi ${owner},` : "Hi,";

  const [primary] = buildAuditGaps(lead);
  const subject = `Quick audit on ${business}`;

  const replyTo = config.replyToEmail
    ? `\n\nReply to ${config.replyToEmail} if you want the full report.`
    : "";

  const body = `${greeting}

I came across ${business} and ran a quick audit on your online presence — ${primary}.

That's the kind of gap that quietly costs leads every week. ${config.proposition}

Worth a 15-minute call to walk you through what I found?${replyTo}

– ${config.agentName}, ${config.companyName}`;

  return { subject, body };
}
