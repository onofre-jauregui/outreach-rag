import { describe, it, expect } from "vitest";
import { draftAllChannels } from "../src/orchestration/draft-all-channels.js";
import type { LeadData, OutreachConfig } from "../src/types.js";

const lead: LeadData = {
  business_name: "Acme Co",
  owner_name: "Jane Doe",
  has_online_booking: false,
};

const config: OutreachConfig = {
  companyName: "Northwind",
  agentName: "Riley",
  proposition: "we capture missed leads",
  voice: "",
  forbiddenPhrases: [],
};

describe("draftAllChannels", () => {
  it("produces drafts for every channel", () => {
    const result = draftAllChannels(lead, config);
    expect(result.email.subject).toBeDefined();
    expect(result.email.body).toBeDefined();
    expect(typeof result.sms).toBe("string");
    expect(typeof result.social).toBe("string");
  });

  it("rejects malformed config via Zod parsing", () => {
    expect(() =>
      draftAllChannels(lead, { ...config, companyName: "" } as OutreachConfig),
    ).not.toThrow(); // empty string still parses
    expect(() =>
      // @ts-expect-error — intentionally malformed
      draftAllChannels(lead, { agentName: "Riley" }),
    ).toThrow();
  });
});
