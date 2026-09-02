import { describe, it, expect } from "vitest";
import { renderSocialDraft } from "../src/generation/social-template.js";
import type { LeadData, OutreachConfig } from "../src/types.js";

const config: OutreachConfig = {
  companyName: "Northwind",
  agentName: "Riley",
  proposition: "we capture missed leads",
  voice: "",
  forbiddenPhrases: [],
};

describe("renderSocialDraft", () => {
  it("ends with a question to invite a reply", () => {
    const lead: LeadData = { business_name: "Acme Co", has_online_booking: false };
    const dm = renderSocialDraft(lead, config);
    expect(dm.trim().endsWith("?")).toBe(true);
  });

  it("uses lowercase peer-to-peer opener", () => {
    const lead: LeadData = { business_name: "Acme Co", owner_name: "Jane", has_online_booking: false };
    const dm = renderSocialDraft(lead, config);
    expect(dm.startsWith("hey")).toBe(true);
  });
});
