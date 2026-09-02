import { buildAuditGaps, buildPrompt } from "../src/index.js";
import type { LeadData, OutreachConfig } from "../src/index.js";

const lead: LeadData = {
  business_name: "Bright Smile Dental",
  owner_name: "Dr. Alex Kim",
  city: "Queens",
  niche: "dental",
  has_online_booking: false,
  comm_complaint_count: 2,
};

const config: OutreachConfig = {
  companyName: "Northwind Outreach",
  agentName: "Riley",
  proposition: "we make sure every after-hours patient inquiry gets booked",
  voice: "warm, professional",
  forbiddenPhrases: [],
};

console.log("Inferred gaps:");
for (const gap of buildAuditGaps(lead)) console.log(` - ${gap}`);

console.log("\nVoice prompt:\n");
console.log(buildPrompt(lead, "voice", config));
