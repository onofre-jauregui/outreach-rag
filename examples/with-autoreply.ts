import { generateAutoReply } from "../src/index.js";
import type { LLMClient } from "../src/index.js";

// In production, wrap your Anthropic / OpenAI / OpenRouter SDK to match this shape.
const fakeClient: LLMClient = {
  async complete({ system, user }) {
    // Pretend we called an LLM. In a real app, return the assistant text.
    return `Hi Jane — here's how the selection process works in plain terms. Cycles open every quarter and the criteria are listed at the link below. Apply for the next round and we'll review.`;
  },
};

const result = await generateAutoReply(fakeClient, {
  channel: "email",
  senderName: "Jane Doe",
  body: "Why wasn't I picked again? This is the second time.",
  config: {
    programName: "Acme Members Program",
    selectionCriteria: "Open to active local members in good standing.",
    brandVoiceNotes: "Warm, factual, no jargon.",
  },
});

console.log(result);
