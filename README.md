# outreach-rag

[![CI](https://github.com/onofre-jauregui/outreach-rag/actions/workflows/test.yml/badge.svg)](https://github.com/onofre-jauregui/outreach-rag/actions/workflows/test.yml)

Pure-TypeScript building blocks for retrieval-augmented outreach.

Lead-aware prompt construction, multi-channel draft generation (email, SMS, social DM), web-presence gap inference, contact-form parsing, and config-injected auto-reply / escalation classifiers — all framework-free, dependency-light, and side-effect free.

> Carved out of production code that has run real outreach for local-service businesses. Vendor-neutral by design — no Twilio, Supabase, Next.js, or LLM-vendor coupling in `src/`.

## Install

Not on npm yet — build from source:

```bash
git clone https://github.com/onofre-jauregui/outreach-rag.git
cd outreach-rag
pnpm install
pnpm build   # emits dist/ (ESM + CJS + .d.ts)
```

Then depend on the checkout directly from your project:

```json
{ "dependencies": { "outreach-rag": "file:../outreach-rag" } }
```

or link it globally with `pnpm link --global` (run here), then `pnpm link --global outreach-rag` in the consumer.

## Quickstart

```ts
import { draftAllChannels } from "outreach-rag";
import type { LeadData, OutreachConfig } from "outreach-rag";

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
// → { email: { subject, body }, sms: string, social: string }
```

## API surface

### Generation

| Function | Purpose |
|---|---|
| `draftAllChannels(lead, config)` | Compose `{ email, sms, social }` drafts in one call. |
| `renderEmailDraft(lead, config)` | Deterministic email subject + body. |
| `renderSmsDraft(lead, config)` | Single-segment-aware SMS draft. |
| `renderSocialDraft(lead, config)` | Two-sentence social DM ending in a question. |
| `buildPrompt(lead, channel, config)` | System prompt for a conversational agent (voice / chat / LLM). |

### Enrichment

| Function | Purpose |
|---|---|
| `buildAuditGaps(lead)` | Infer ranked plain-English web-presence gaps from a lead's signals. |

### Classifiers (LLM-backed, adapter-injected)

| Function | Purpose |
|---|---|
| `generateAutoReply(client, args)` | Draft a guardrailed reply (word-cap, forbidden-phrase, named-individual checks). |
| `generateEscalationSummary(client, args)` | Build a structured triage summary for human review. |

Both take an `LLMClient` adapter:

```ts
interface LLMClient {
  complete(args: {
    system: string;
    user: string;
    model?: string;
    maxTokens?: number;
    temperature?: number;
  }): Promise<string>;
}
```

Wrap any SDK (Anthropic, OpenAI, OpenRouter, etc.) to match this shape.

### Form fill

| Function | Purpose |
|---|---|
| `parseContactForm(html, baseUrl)` | Score and extract the most likely contact form from a page. |
| `fillFormData(fields, lead, message, config)` | Map parsed fields → values; pure function, you do the HTTP submit. |

### Types

`LeadData`, `OutreachConfig`, `DraftResult`, `EmailDraft`, `Channel`, `Sentiment`, `Subtype`, `Action`, `TriggerFlag`, `EscalationSummary`, `TranscriptLine`, `AgentSession`, plus their Zod schemas (`LeadDataSchema`, `OutreachConfigSchema`, …).

## Architecture

```
                    ┌────────────────────────────────┐
                    │            LeadData            │
                    │  (your CRM / pipeline source)  │
                    └──────────────┬─────────────────┘
                                   │
                                   ▼
                    ┌────────────────────────────────┐
                    │      buildAuditGaps(lead)      │
                    │   ranked web-presence gaps     │
                    └──────────────┬─────────────────┘
                                   │
            ┌──────────────────────┼──────────────────────┐
            ▼                      ▼                      ▼
   ┌────────────────┐     ┌────────────────┐     ┌────────────────┐
   │ render*Draft   │     │  buildPrompt   │     │ parseContactForm│
   │ (email/sms/    │     │ (voice/chat    │     │ + fillFormData │
   │  social)       │     │  system msg)   │     │                │
   └───────┬────────┘     └───────┬────────┘     └───────┬────────┘
           │                      │                      │
           ▼                      ▼                      ▼
     channel adapters         LLM session            HTTP adapter
    (SES, Twilio, Meta)     (your SDK shim)         (your client)
```

The library is **pure transformation**. All I/O — sending email, dialing voice, hitting LLM endpoints, writing rows — lives in your adapter code.

## Compliance posture

Everything this library produces is a **draft for human review before sending** — it renders text and prompts, and never performs delivery itself. Put a review step in your adapter layer.

Generated personas never instruct concealment of automation: `buildPrompt` tells the agent to identify itself as an automated assistant when asked, and a regression test (`__tests__/prompt-builder.test.ts`) keeps it that way. Meeting the disclosure and consent rules of your jurisdiction and each channel's platform policies remains your responsibility.

## Channel adapter pattern

`outreach-rag` produces drafts and prompts. Wiring them to delivery is your job:

```ts
import { draftAllChannels } from "outreach-rag";

const drafts = draftAllChannels(lead, config);

await sesClient.sendEmail({ to: lead.email, ...drafts.email });
await twilioClient.messages.create({ to: lead.phone, body: drafts.sms });
await metaIgClient.sendDm(lead.instagram_handle, drafts.social);
```

For LLM-backed classifiers, write a 5-line adapter:

```ts
import Anthropic from "@anthropic-ai/sdk";
import type { LLMClient } from "outreach-rag";

const anthropic = new Anthropic();
const llm: LLMClient = {
  async complete({ system, user, model, maxTokens, temperature }) {
    const r = await anthropic.messages.create({
      model: model ?? "claude-sonnet-4-6",
      max_tokens: maxTokens ?? 512,
      temperature,
      system,
      messages: [{ role: "user", content: user }],
    });
    return r.content[0].type === "text" ? r.content[0].text : "";
  },
};
```

## Examples

See the `examples/` directory:
- `basic.ts` — multi-channel drafts in 20 lines
- `with-audit-gaps.ts` — gap inference + voice prompt
- `with-autoreply.ts` — guardrailed auto-reply with a fake LLM client

## Development

```bash
pnpm install
pnpm test         # vitest
pnpm typecheck    # tsc --noEmit
pnpm build        # tsup → dist/ (ESM + CJS + .d.ts)
```

## Contributing

PRs welcome. Ground rules:

1. **Zero runtime deps except `zod`.** If you need an SDK, accept it as an injected adapter.
2. **No vendor names in `src/`.** The `no-coupling.test.ts` test enforces this — keep it green.
3. **Pure functions whenever possible.** Side effects belong in the user's adapter layer.
4. **TypeScript strict mode.** No `any`, no `// @ts-ignore`.
5. **Tests first for behavior changes.** Use `vitest`.

## License

MIT — see [LICENSE](./LICENSE).
