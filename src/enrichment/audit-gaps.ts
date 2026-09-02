import type { LeadData } from "../types.js";

/**
 * Build a ranked list of plain-English web-presence gaps inferred from a lead's
 * signals. The first entry is the strongest, used as the primary hook in prompts.
 */
export function buildAuditGaps(lead: LeadData): string[] {
  const gaps: string[] = [];

  if (lead.has_online_booking === false) {
    gaps.push(
      "there's no online booking on the site, so anyone who finds you after hours has no way to schedule",
    );
  }
  if (typeof lead.comm_complaint_count === "number" && lead.comm_complaint_count > 0) {
    const n = lead.comm_complaint_count;
    gaps.push(
      `there are ${n} review${n > 1 ? "s" : ""} mentioning trouble reaching someone or not getting a call back`,
    );
  }
  if (lead.has_chat_widget === false) {
    gaps.push(
      "there's no chat or contact option on the site for people who don't want to call",
    );
  }
  if (lead.is_running_google_ads === true) {
    gaps.push(
      "the business is running Google Ads but the landing page has no way to book — paid traffic is hitting a dead end",
    );
  }

  if (gaps.length === 0) {
    const niche = (lead.niche || "").toLowerCase();
    gaps.push(getNicheDefault(niche));
    gaps.push("calls that go unanswered after hours have no fallback to capture the lead's info");
  }

  return gaps.slice(0, 2);
}

function getNicheDefault(niche: string): string {
  if (niche.includes("dental") || niche.includes("dentist")) {
    return "new patient inquiries after hours have no way to book — they go to whoever has online scheduling";
  }
  if (niche.includes("pest")) {
    return "urgent pest calls that go to voicemail during busy periods have no callback system";
  }
  if (niche.includes("plumb")) {
    return "after-hours plumbing calls have no way to capture contact info if no one answers";
  }
  if (niche.includes("hvac") || niche.includes("air")) {
    return "peak-season HVAC calls that go unanswered have no automated callback";
  }
  if (niche.includes("roof")) {
    return "estimate requests coming in after hours have no automated follow-up";
  }
  if (niche.includes("clean")) {
    return "recurring cleaning inquiries have no online booking path";
  }
  if (niche.includes("landscap") || niche.includes("lawn")) {
    return "seasonal inquiry spikes aren't being captured without a booking system";
  }
  if (niche.includes("electr")) {
    return "after-hours electrical calls have no way to capture the lead if no one answers";
  }
  if (niche.includes("real estate") || niche.includes("realtor")) {
    return "buyer and seller inquiries after hours have no instant response — speed to lead is critical";
  }
  if (niche.includes("med spa") || niche.includes("spa")) {
    return "appointment inquiries evenings and weekends have no booking option";
  }
  return "calls that go unanswered have no automated fallback to capture the lead's contact info";
}
