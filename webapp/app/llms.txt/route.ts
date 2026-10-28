import { buildLlmsTxt } from "@/lib/source-facts";

/**
 * Run #36 — llms.txt (Oct 26, 2026), GENERATED from the sourced-facts
 * feed (lib/source-facts.ts): the handler holds no facts of its own,
 * so this file can never drift from the edition checker or the
 * comparison page — all three print the feed's claims. The feed is
 * pure data, so this handler prerenders at build time.
 *
 * N-05 binds the contents: no prices anywhere in the generated text
 * (llms.txt is not one of the four public price surfaces) and no
 * doubtful-status facts (the feed's own discipline — unverifiable
 * claims never enter it). scripts/source-facts-harness.mjs proves
 * the served text equals the feed's claims, verbatim.
 */
export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
