import { draftAllChannels } from "../src/index.js";
import type { LeadData, OutreachConfig } from "../src/index.js";

const lead: LeadData = {
  business_name: "Sunset Plumbing",
  owner_name: "Maria Lopez",
  city: "Brooklyn",
  niche: "plumbing",
  has_online_booking: false,
};

const config: OutreachConfig = {
  companyName: "Northwind Outreach",
  agentName: "Riley",
  proposition: "we book missed-lead calls into your calendar 24/7",
  voice: "friendly, peer-to-peer, never salesy",
  forbiddenPhrases: [],
  replyToEmail: "riley@northwind.example",
};

const drafts = draftAllChannels(lead, config);

console.log("--- EMAIL ---");
console.log(`Subject: ${drafts.email.subject}`);
console.log(drafts.email.body);
console.log("\n--- SMS ---");
console.log(drafts.sms);
console.log("\n--- SOCIAL ---");
console.log(drafts.social);
