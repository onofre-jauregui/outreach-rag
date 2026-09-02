import { describe, it, expect } from "vitest";
import { renderSmsDraft } from "../src/generation/sms-template.js";
import type { LeadData, OutreachConfig } from "../src/types.js";

const config: OutreachConfig = {
  companyName: "Northwind",
  agentName: "Riley",
  proposition: "we capture missed leads 24/7",
  voice: "",
  forbiddenPhrases: [],
};

describe("renderSmsDraft", () => {
  it("stays within a single SMS segment for a typical lead", () => {
    const lead: LeadData = { business_name: "Acme Co", owner_name: "Jane", has_online_booking: false };
    const sms = renderSmsDraft(lead, config);
    expect(sms.length).toBeLessThanOrEqual(160);
  });

  it("falls back to a trimmed variant when the long form would exceed the cap", () => {
    const lead: LeadData = {
      business_name: "Some Extremely Long Business Name Of Renown LLC",
      owner_name: "Christopher Alexander",
      has_online_booking: false,
      is_running_google_ads: true,
    };
    const sms = renderSmsDraft(lead, config);
    expect(sms.length).toBeLessThanOrEqual(160);
    expect(sms).toContain("Northwind");
  });
});
