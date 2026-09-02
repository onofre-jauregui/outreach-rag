// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  LeadData,
  OutreachConfig,
  Channel,
  Sentiment,
  Subtype,
  Action,
  TriggerFlag,
  EmailDraft,
  DraftResult,
  InboundMessage,
  ClassificationResult,
  EscalationSummary,
  TranscriptLine,
  AgentSession,
} from "./types.js";

export {
  LeadDataSchema,
  OutreachConfigSchema,
  ChannelSchema,
  SentimentSchema,
  SubtypeSchema,
  ActionSchema,
  TriggerFlagSchema,
} from "./types.js";

// ─── Enrichment ───────────────────────────────────────────────────────────────
export { buildAuditGaps } from "./enrichment/audit-gaps.js";

// ─── Generation ───────────────────────────────────────────────────────────────
export { buildPrompt } from "./generation/prompt-builder.js";
export { renderEmailDraft } from "./generation/email-template.js";
export { renderSmsDraft } from "./generation/sms-template.js";
export { renderSocialDraft } from "./generation/social-template.js";

// ─── Orchestration ────────────────────────────────────────────────────────────
export { draftAllChannels } from "./orchestration/draft-all-channels.js";

// ─── Classifiers ──────────────────────────────────────────────────────────────
export { generateAutoReply } from "./classifiers/autoreply.js";
export type { LLMClient, AutoReplyConfig, AutoReplyResult } from "./classifiers/autoreply.js";
export { generateEscalationSummary } from "./classifiers/escalation.js";
export type { EscalationConfig } from "./classifiers/escalation.js";

// ─── Form fill ────────────────────────────────────────────────────────────────
export { parseContactForm } from "./form-fill/parse-contact-form.js";
export type { FormField, ParsedForm } from "./form-fill/parse-contact-form.js";
export { fillFormData } from "./form-fill/fill-form-data.js";
export type { FillFormConfig } from "./form-fill/fill-form-data.js";
