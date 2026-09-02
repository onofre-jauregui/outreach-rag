import type { LeadData } from "../types.js";
import type { FormField } from "./parse-contact-form.js";

export interface FillFormConfig {
  /** Email address you want submitted in the form's email field. */
  replyToEmail: string;
}

/**
 * Map parsed form fields to lead data + a personalized message. Pure function;
 * the caller does the actual HTTP submit.
 */
export function fillFormData(
  fields: FormField[],
  lead: LeadData,
  message: string,
  config: FillFormConfig,
): Record<string, string> {
  const namePattern = /name|your.name|full.name|first.name/i;
  const emailPattern = /email|e.mail/i;
  const phonePattern = /phone|tel|mobile/i;
  const messagePattern = /message|msg|comment|body|text|inquiry/i;

  const result: Record<string, string> = {};

  for (const field of fields) {
    if (field.type === "hidden" && field.value !== undefined) {
      result[field.name] = field.value;
      continue;
    }
    if (namePattern.test(field.name)) {
      result[field.name] = lead.owner_name || "Business Owner";
    } else if (emailPattern.test(field.name)) {
      result[field.name] = config.replyToEmail;
    } else if (phonePattern.test(field.name)) {
      result[field.name] = lead.phone || "";
    } else if (messagePattern.test(field.name)) {
      result[field.name] = message;
    }
  }

  return result;
}
