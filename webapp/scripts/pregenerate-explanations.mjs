#!/usr/bin/env node
/**
 * Step 3 pre-generation: warm the shared explanation cache for all 350
 * shipped questions (spec §2.4) by calling POST /api/tutor/explain as an
 * all-access dev user. Generation happens once per question on the server;
 * re-running is a no-op sweep (every call returns cached:true).
 *
 * Usage:
 *   node scripts/pregenerate-explanations.mjs --base-url http://localhost:3100
 *   node scripts/pregenerate-explanations.mjs --provider anthropic-batch
 *
 * --provider mock (default): route-warming against a running server — the
 *   server's own provider config decides what generates (the mock locally;
 *   Anthropic once the sitting env is live). This is how the cache is
 *   warmed in every environment without a second code path.
 * --provider anthropic-batch: submits ONE Anthropic Batch API job (50% off,
 *   spec §1.3) with one request per question. Requires ANTHROPIC_API_KEY —
 *   which does not exist until Eric's launch sitting. Without the key this
 *   mode prints the sitting instructions and exits 2; it never fakes a
 *   submission. Batch RESULTS still have to be imported into
 *   tutor_explanations (a sitting-phase step, after the key exists).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const provider = opt("--provider", "mock");
const baseUrl = opt("--base-url", "http://localhost:3100").replace(/\/$/, "");

const BANK_FILES = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
const questions = BANK_FILES.flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${f}.json`), "utf8")),
);
console.log(`Bank: ${questions.length} questions across ${BANK_FILES.length} files.`);

if (provider === "anthropic-batch") {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error(
      [
        "anthropic-batch requires ANTHROPIC_API_KEY — no key exists yet.",
        "It is created at the launch sitting (Eric: Anthropic Console account,",
        "$20 starter credit, $50/mo account limit, key 'prevention-desk-prod'",
        "entered via Secure Vault as the Vercel env var). Until then, warm the",
        "cache with the default route-warming mode against the mock provider.",
      ].join("\n"),
    );
    process.exit(2);
  }
  const model = process.env.TUTOR_MODEL_EXPLAIN || "claude-haiku-5-5";
  const requests = questions.map((q) => ({
    custom_id: q.id,
    params: {
      model,
      max_tokens: 800,
      system:
        "You are \"Ask the Desk\", the Prevention Desk's tutor, writing the ONE canonical explanation for a practice question. Open with why the correct answer is correct, using the rationale provided. Then say why each tempting wrong answer is wrong, from the material. Close with the citation exactly as given, on its own line as \"Reference: <citation>\". Never add a code section, number, or fact that is not in the material. Never predict exam outcomes.",
      messages: [
        {
          role: "user",
          content: [
            `Question (${q.cert}, ${q.domain}): ${q.stem}`,
            `Options: ${q.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join(" · ")}`,
            `Correct answer: ${String.fromCharCode(65 + q.answerIndex)}. ${q.options[q.answerIndex]}`,
            `The Desk's rationale: ${q.explanation}`,
            `Citation: ${q.citation ?? "(none on file)"}`,
          ].join("\n"),
        },
      ],
    },
  }));
  const res = await fetch("https://api.anthropic.com/v1/message-batches", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ requests }),
  });
  if (!res.ok) {
    console.error(`Batch submit failed: ${res.status} ${await res.text().catch(() => "")}`);
    process.exit(1);
  }
  const batch = await res.json();
  console.log(`Batch submitted: id=${batch.id} status=${batch.processing_status} requests=${requests.length}`);
  console.log("Next (sitting phase): poll the batch, download results, and import each");
  console.log("succeeded result into tutor_explanations with its bank_hash (lib/tutor/cache.ts).");
  process.exit(0);
}

// --- default: route warming -------------------------------------------------
const b64url = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
const reg = await fetch(`${baseUrl}/api/dev/register`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "tutor-pregen@pdtest.invalid", displayName: "Tutor Pre-generation" }),
});
if (!reg.ok) {
  console.error(
    `Dev register failed (${reg.status}). Route-warming needs a dev-mode server ` +
      `(no Supabase env) with TUTOR_ENABLED=1. In production, warm the cache from ` +
      `the signed-in all-access account instead.`,
  );
  process.exit(1);
}
const { userId } = await reg.json();
const now = new Date().toISOString();
const cookie =
  `pd_session=${b64url({ id: userId, email: "tutor-pregen@pdtest.invalid" })}; ` +
  `pd_ent=${b64url([
    {
      id: "pregen-all-access",
      userId,
      productSlug: "all-access",
      source: "admin",
      orderId: null,
      startsAt: now,
      expiresAt: null,
    },
  ])}`;

let generated = 0;
let cached = 0;
let failed = 0;
for (const q of questions) {
  const res = await fetch(`${baseUrl}/api/tutor/explain`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ questionId: q.id }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 200 && data.explanation) {
    if (data.cached) cached += 1;
    else generated += 1;
  } else {
    failed += 1;
    console.error(`  FAIL ${q.id}: ${res.status} ${data.error ?? ""}`);
  }
}
console.log(`Pre-generation sweep: ${generated} generated, ${cached} already cached, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
