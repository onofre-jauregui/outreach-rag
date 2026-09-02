import type { LeadData, OutreachConfig } from "../types.js";
import { buildAuditGaps } from "../enrichment/audit-gaps.js";

/**
 * Render a social DM draft (Instagram / X-style). Two sentences max, no CTA —
 * ends with a soft question to invite a reply.
 */
export function renderSocialDraft(lead: LeadData, config: OutreachConfig): string {
  const business = lead.business_name || "your business";
  const [primary] = buildAuditGaps(lead);
  const owner = lead.owner_name ? lead.owner_name.trim().split(" ")[0] : null;
  const opener = owner ? `hey ${owner}` : `hey`;

  return `${opener}, was checking out ${business} and noticed ${primary}. is that something you've been meaning to fix or is it intentional?`;
}
