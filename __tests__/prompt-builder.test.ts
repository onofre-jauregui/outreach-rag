import { describe, it, expect } from "vitest";
import { buildPrompt } from "../src/generation/prompt-builder.js";
import type { LeadData, OutreachConfig } from "../src/types.js";

const lead: LeadData = {
  business_name: "Acme Plumbing",
  owner_name: "Jane Doe",
  city: "Brooklyn",
  niche: "plumbing",
  has_online_booking: false,
};

const config: OutreachConfig = {
  companyName: "Northwind Outreach",
  agentName: "Riley",
  proposition: "we book missed-lead calls into your calendar 24/7",
  voice: "friendly, peer-to-peer",
  forbiddenPhrases: [],
};

describe("buildPrompt", () => {
  it("injects company name and agent name", () => {
    const prompt = buildPrompt(lead, "voice", config);
    expect(prompt).toContain("Northwind Outreach");
    expect(prompt).toContain("Riley");
  });

  it("includes the primary audit gap", () => {
    const prompt = buildPrompt(lead, "voice", config);
    expect(prompt).toMatch(/online booking/i);
  });

  it("uses owner first name when calling out who to ask for", () => {
    const prompt = buildPrompt(lead, "voice", config);
    expect(prompt).toContain("Jane");
  });

  it("varies guidance per channel", () => {
    const sms = buildPrompt(lead, "sms", config);
    const email = buildPrompt(lead, "email", config);
    const social = buildPrompt(lead, "social", config);
    expect(sms).toMatch(/SMS/);
    expect(email).toMatch(/email/i);
    expect(social).toMatch(/social DMs/i);
  });

  it("includes the configured proposition", () => {
    const prompt = buildPrompt(lead, "email", config);
    expect(prompt).toContain("missed-lead calls");
  });

  it("never instructs concealment of automation, on any channel", () => {
    const channels = ["voice", "sms", "email", "social"] as const;
    for (const channel of channels) {
      const prompt = buildPrompt(lead, channel, config);
      // Must not instruct the model to pose as human or hide that it is automated.
      expect(prompt).not.toMatch(/real person/i);
      expect(prompt).not.toMatch(/never mention (ai|bots?)/i);
      // Must permit honest disclosure when asked.
      expect(prompt).toMatch(/automated assistant/i);
      expect(prompt).toMatch(/never claim to be human/i);
    }
  });
});
