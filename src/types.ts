import { z } from "zod";

// ─── Lead data ────────────────────────────────────────────────────────────────

/**
 * Generic lead shape used across prompt builders, gap inference, and form fill.
 * All fields except `business_name` are optional — adapt your upstream data
 * source with whatever signals you have.
 */
export const LeadDataSchema = z.object({
  id: z.string().optional(),
  business_name: z.string(),
  owner_name: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  niche: z.string().nullable().optional(),
  qualification_score: z.number().nullable().optional(),
  lead_tier: z.string().nullable().optional(),
  has_online_booking: z.boolean().nullable().optional(),
  has_chat_widget: z.boolean().nullable().optional(),
  comm_complaint_count: z.number().nullable().optional(),
  is_running_google_ads: z.boolean().nullable().optional(),
  website_url: z.string().nullable().optional(),
});
export type LeadData = z.infer<typeof LeadDataSchema>;

// ─── Outreach config ──────────────────────────────────────────────────────────

/**
 * Configuration injected into every prompt builder, template, and classifier.
 * Replaces the formerly hardcoded brand values from the source repos so the
 * library stays vendor-neutral.
 */
export const OutreachConfigSchema = z.object({
  /** Your company / agency name (e.g. "Acme Outreach"). */
  companyName: z.string(),
  /** Display name for the AI agent or human persona sending outreach. */
  agentName: z.string(),
  /** One-sentence value proposition shown in prompts. */
  proposition: z.string(),
  /** Free-form voice and tone notes injected into prompts. */
  voice: z.string().default(""),
  /** Reply-to email address used in form-fill and email signatures. */
  replyToEmail: z.string().email().optional(),
  /** Phonetic spelling hint for the company name (optional). */
  companyPhonetic: z.string().optional(),
  /** Words/phrases the agent should never use. */
  forbiddenPhrases: z.array(z.string()).default([]),
});
export type OutreachConfig = z.infer<typeof OutreachConfigSchema>;

// ─── Channel + classification ─────────────────────────────────────────────────

export const ChannelSchema = z.enum(["sms", "email", "social", "voice"]);
export type Channel = z.infer<typeof ChannelSchema>;

export const SentimentSchema = z.enum(["positive", "negative", "neutral"]);
export type Sentiment = z.infer<typeof SentimentSchema>;

export const SubtypeSchema = z.enum(["informational", "emotional"]);
export type Subtype = z.infer<typeof SubtypeSchema>;

export const ActionSchema = z.enum(["autoreply", "escalate", "log_only"]);
export type Action = z.infer<typeof ActionSchema>;

export const TriggerFlagSchema = z.enum([
  "personal_attack",
  "legal_threat",
  "media_threat",
  "named_individual",
  "repeat_sender",
  "public_forum",
  "discrimination_claim",
]);
export type TriggerFlag = z.infer<typeof TriggerFlagSchema>;

// ─── Draft results ────────────────────────────────────────────────────────────

export interface EmailDraft {
  subject: string;
  body: string;
}

export interface DraftResult {
  email: EmailDraft;
  sms: string;
  social: string;
}

// ─── Inbound + classification (for autoreply / escalation) ────────────────────

export interface InboundMessage {
  message_id: string;
  channel: Channel;
  sender_name: string;
  sender_handle: string;
  body: string;
  thread_id?: string | null;
  is_public_forum?: boolean;
}

export interface ClassificationResult {
  sentiment: Sentiment;
  sentiment_confidence: number;
  subtype: Subtype | null;
  subtype_confidence: number | null;
  trigger_flags: TriggerFlag[];
  action: Action;
  reply_body: string | null;
  processed_at: string;
}

export interface EscalationSummary {
  priority: "high" | "medium" | "low";
  one_line_summary: string;
  sender_intent: string;
  emotional_state: "angry" | "upset" | "disappointed" | "confrontational" | "confused";
  specific_asks: string[];
  risk_flags: string[];
  suggested_response_angle: string;
  do_not_auto_reply_reason: string;
}

// ─── Voice / live-session abstraction ─────────────────────────────────────────

export interface TranscriptLine {
  role: "assistant" | "user";
  text: string;
  timestamp: number;
}

/**
 * Abstract live agent session. Telephony-specific identifiers (call SIDs,
 * stream IDs, etc.) are intentionally absent — wire those in via your adapter.
 */
export interface AgentSession {
  sessionId: string;
  leadId: string;
  lead: LeadData;
  startedAt: Date;
  transcript: TranscriptLine[];
  answeredBy: "human" | "machine" | "unknown" | null;
}
