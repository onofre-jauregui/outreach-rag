import { describe, it, expect } from "vitest";
import { buildAuditGaps } from "../src/enrichment/audit-gaps.js";

describe("buildAuditGaps", () => {
  it("flags missing online booking as the primary gap", () => {
    const gaps = buildAuditGaps({ business_name: "Acme Co", has_online_booking: false });
    expect(gaps[0]).toMatch(/online booking/i);
  });

  it("flags repeated communication complaints with correct pluralization", () => {
    const single = buildAuditGaps({ business_name: "Acme Co", comm_complaint_count: 1 });
    expect(single[0]).toMatch(/1 review /);

    const many = buildAuditGaps({ business_name: "Acme Co", comm_complaint_count: 4 });
    expect(many[0]).toMatch(/4 reviews/);
  });

  it("returns niche-specific defaults when no signals are set", () => {
    const dental = buildAuditGaps({ business_name: "Smiles", niche: "Dental Office" });
    expect(dental[0]).toMatch(/new patient/i);

    const realtor = buildAuditGaps({ business_name: "Brokerage", niche: "Real Estate" });
    expect(realtor[0]).toMatch(/buyer and seller/i);
  });

  it("never returns more than two gaps", () => {
    const gaps = buildAuditGaps({
      business_name: "Acme",
      has_online_booking: false,
      has_chat_widget: false,
      comm_complaint_count: 3,
      is_running_google_ads: true,
    });
    expect(gaps.length).toBeLessThanOrEqual(2);
  });
});
