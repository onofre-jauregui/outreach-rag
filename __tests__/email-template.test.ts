import { describe, it, expect } from "vitest";
import { renderEmailDraft } from "../src/generation/email-template.js";
import type { LeadData, OutreachConfig } from "../src/types.js";

const config: OutreachConfig = {
  companyName: "Northwind",
  agentName: "Riley",
  proposition: "we capture missed-lead calls 24/7",
  voice: "",
  forbiddenPhrases: [],
  replyToEmail: "riley@northwind.example",
};

describe("renderEmailDraft", () => {
  it("returns subject and body", () => {
    const lead: LeadData = { business_name: "Acme Co", owner_name: "Jane Doe" };
    const draft = renderEmailDraft(lead, config);
    expect(draft.subject).toContain("Acme Co");
    expect(draft.body).toContain("Jane");
    expect(draft.body).toContain("Northwind");
  });

  it("greets generically when no owner name is present", () => {
    const lead: LeadData = { business_name: "Acme Co" };
    const draft = renderEmailDraft(lead, config);
    expect(draft.body.startsWith("Hi,")).toBe(true);
  });

  it("includes reply-to email when configured", () => {
    const lead: LeadData = { business_name: "Acme Co" };
    const draft = renderEmailDraft(lead, config);
    expect(draft.body).toContain("riley@northwind.example");
  });
});
