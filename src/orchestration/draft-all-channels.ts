import type { DraftResult, LeadData, OutreachConfig } from "../types.js";
import { OutreachConfigSchema } from "../types.js";
import { renderEmailDraft } from "../generation/email-template.js";
import { renderSmsDraft } from "../generation/sms-template.js";
import { renderSocialDraft } from "../generation/social-template.js";

/**
 * Compose channel-specific drafts in one call. Pure function — no I/O, no LLM.
 * Use the per-channel renderers directly if you only need one.
 */
export function draftAllChannels(lead: LeadData, config: OutreachConfig): DraftResult {
  const parsed = OutreachConfigSchema.parse(config);
  return {
    email: renderEmailDraft(lead, parsed),
    sms: renderSmsDraft(lead, parsed),
    social: renderSocialDraft(lead, parsed),
  };
}
