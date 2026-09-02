import { describe, it, expect } from "vitest";
import { generateAutoReply } from "../src/classifiers/autoreply.js";
import type { LLMClient } from "../src/classifiers/autoreply.js";

function fakeClient(reply: string): LLMClient {
  return {
    async complete() {
      return reply;
    },
  };
}

const config = {
  programName: "Acme",
  selectionCriteria: "must be local; must serve clients directly",
  brandVoiceNotes: "warm, factual",
};

describe("generateAutoReply guardrails", () => {
  it("passes a clean reply", async () => {
    const result = await generateAutoReply(fakeClient("Thanks for the note. Here's how it works: ..."), {
      channel: "email",
      senderName: "Jane",
      body: "Why wasn't I picked?",
      config,
    });
    expect(result.passed_guardrails).toBe(true);
  });

  it("fails on forbidden phrases", async () => {
    const result = await generateAutoReply(
      fakeClient("We guarantee you'll be picked next round."),
      { channel: "email", senderName: "Jane", body: "Why?", config },
    );
    expect(result.passed_guardrails).toBe(false);
    expect(result.guardrail_failure_reason).toMatch(/guarantee/);
  });

  it("fails when the reply exceeds the word cap", async () => {
    const longReply = Array(200).fill("word").join(" ");
    const result = await generateAutoReply(fakeClient(longReply), {
      channel: "email",
      senderName: "Jane",
      body: "Why?",
      config: { ...config, wordCap: 50 },
    });
    expect(result.passed_guardrails).toBe(false);
    expect(result.guardrail_failure_reason).toMatch(/word cap/);
  });

  it("fails when reply names a specific other individual", async () => {
    const result = await generateAutoReply(
      fakeClient("We chose agent Sarah Williams instead, sorry."),
      { channel: "email", senderName: "Jane", body: "Why?", config },
    );
    expect(result.passed_guardrails).toBe(false);
  });
});
