import type { LeadData, OutreachConfig } from "../types.js";
import { buildAuditGaps } from "../enrichment/audit-gaps.js";

const SMS_SOFT_CAP = 160;

/**
 * Render a single-segment-aware SMS draft. Falls back to a shorter variant if
 * the full version overflows the GSM-7 single-segment limit.
 */
export function renderSmsDraft(lead: LeadData, config: OutreachConfig): string {
  const business = lead.business_name || "your business";
  const owner = lead.owner_name ? lead.owner_name.trim().split(" ")[0] : null;
  const [primary] = buildAuditGaps(lead);

  const lead_in = owner ? `Hey ${owner}` : "Hey";
  const full = `${lead_in} — ${config.agentName} from ${config.companyName}. ran a quick audit on ${business} and noticed ${primary}. worth a 15-min call?`;

  if (full.length <= SMS_SOFT_CAP) return full;

  // First fallback: drop the gap, keep the call to action.
  const trimmed = `${lead_in} — ${config.agentName} from ${config.companyName}. found a gap costing you leads on ${business}. 15-min call?`;
  if (trimmed.length <= SMS_SOFT_CAP) return trimmed;

  // Final fallback: drop business name, generic greeting.
  return `Hey — ${config.agentName} from ${config.companyName}. found a gap costing you leads. open to a 15-min call?`.slice(0, SMS_SOFT_CAP);
}
