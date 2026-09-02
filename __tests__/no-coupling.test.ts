import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC_DIR = join(__dirname, "..", "src");

const FORBIDDEN = [
  "OMII",
  "OH-mee",
  "Emma",
  "Real Producers",
  "RealProducers",
  "Producers",
  "onofre",
  "ghl",
  "GHL",
  "Christine",
  "supabase",
  "Supabase",
  "twilio",
  "Twilio",
  "fastify",
  "Fastify",
  "next/server",
  "langfuse",
  "Langfuse",
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

describe("no upstream coupling in src/", () => {
  const files = walk(SRC_DIR).filter((f) => f.endsWith(".ts"));

  for (const token of FORBIDDEN) {
    it(`does not contain "${token}"`, () => {
      const offenders: string[] = [];
      for (const file of files) {
        const content = readFileSync(file, "utf8");
        if (content.includes(token)) {
          offenders.push(file.replace(SRC_DIR, "src"));
        }
      }
      expect(offenders).toEqual([]);
    });
  }
});
