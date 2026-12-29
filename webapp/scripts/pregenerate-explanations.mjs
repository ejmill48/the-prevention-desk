#!/usr/bin/env node
/**
 * Step 3 pre-generation: warm the shared explanation cache for every
 * shipped single-answer question (spec §2.4) by calling
 * POST /api/tutor/explain as an all-access dev user. Generation happens
 * once per question on the server; re-running is a no-op sweep (every
 * call returns cached:true).
 *
 * Usage:
 *   node scripts/pregenerate-explanations.mjs --base-url http://localhost:3100
 *   node scripts/pregenerate-explanations.mjs --provider anthropic-batch --confirm-spend --manifest-out ./explanation-batch-manifest.json
 *
 * --provider mock (default): route-warming against a running server — the
 *   server's own provider config decides what generates (the mock locally;
 *   Anthropic once the sitting env is live). This is how the cache is
 *   warmed in every environment without a second code path.
 * --provider anthropic-batch: submits ONE Anthropic Batch API job (50% off,
 *   spec §1.3) with one request per explainable question. Requires
 *   ANTHROPIC_API_KEY and the explicit --confirm-spend flag — a key in
 *   the environment alone never submits a paid batch (Inc220). Without
 *   the key this mode prints the sitting instructions and exits 2; it
 *   never fakes a submission. A successful submission writes the
 *   required --manifest-out provenance file (batch id, prompt version,
 *   model, and every request's bank_hash at submission time).
 *   scripts/import-explanation-batch.mjs refuses results without that
 *   manifest, so a bank or prompt edit between submission and import
 *   cannot be falsely stamped current (Inc221).
 *
 * Parity law (Inc220): the batch path is a second explain-material
 * construction, so it must not drift from the runtime one. Inc218
 * de-lettered lib/tutor/provider.ts (options unlabeled, correct-answer
 * text only, rationale de-lettered, no-letter instruction) while this
 * script still sent authored A–D labels, a lettered correct-answer
 * line, the raw rationale, the pre-Inc218 system prompt, and the old
 * 800-token cap — a sitting-phase batch would have re-created the
 * exact lettered cache Inc218/219 cured. The material below mirrors
 * provider.ts line for line, the rationale runs through the shipped
 * deletterOptionReferences (lib/option-letters.ts, zero-import so this
 * script imports the real helper), EXPLAIN_SYSTEM is byte-identical
 * to provider.ts (journey pin J-tutor-pregen-parity), and max_tokens
 * matches the provider's 2500 completeness ceiling.
 *
 * Scope: single-answer, unflagged, CITED records with an in-range
 * key only. The 20 EMT TEI records (multi/order, answerIndex:-1,
 * held from seating at Inc197) are excluded from BOTH modes — the
 * canonical explain material is single-answer shaped, and warming
 * them would cache an explanation built on an undefined correct
 * answer. Uncited records are excluded too (Inc223): ff2-099 is
 * held from seating pending its PLI citation and Inc222 removed
 * it from the grounding corpus, but this script reads the banks
 * directly, so without the citation fence a batch would still
 * generate — and the importer would still cache — a canonical
 * explanation for an item the Desk does not seat, with no
 * Reference where every seated explanation closes with its own.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanCitation, stripFlagText } from "../lib/citation.ts";
import { deletterOptionReferences } from "../lib/option-letters.ts";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const provider = opt("--provider", "mock");
const baseUrl = opt("--base-url", "http://localhost:3100").replace(/\/$/, "");
const confirmSpend = args.includes("--confirm-spend");
const manifestOut = opt("--manifest-out", null);

// Canonical bank-record hash — byte-identical formula to
// lib/questions.ts bankHashOf and scripts/build-tutor-corpus.mjs.
const bankHashOf = (q) =>
  createHash("sha256")
    .update(
      JSON.stringify([
        q.stem,
        q.options,
        q.answerIndex,
        q.explanation,
        q.citation ?? null,
        q.answerIndices ?? null,
        q.correctOrder ?? null,
      ]),
      "utf8",
    )
    .digest("hex");

const BANK_FILES = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
const questions = BANK_FILES.flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${f}.json`), "utf8")),
);
const explainable = questions.filter(
  (q) =>
    !q.flagged &&
    cleanCitation(q.citation) &&
    (q.type ?? "single") === "single" &&
    Number.isInteger(q.answerIndex) &&
    q.answerIndex >= 0 &&
    q.answerIndex < q.options.length,
);
console.log(
  `Bank: ${questions.length} questions across ${BANK_FILES.length} files; ` +
    `${explainable.length} explainable single-answer, ` +
    `${questions.length - explainable.length} excluded (TEI/uncited/flagged/invalid key).`,
);

// Byte-identical to EXPLAIN_SYSTEM in lib/tutor/provider.ts — the
// journey battery compares the two strings exactly. Edit both or
// neither, and move PROMPT_VERSION when the prompt changes.
const EXPLAIN_SYSTEM = `You are "Talk to Dispatch", the Prevention Desk's tutor, writing the ONE canonical explanation for a practice question — it will be cached and shown to every student who asks about this question.

Write a short teaching explanation (2 short paragraphs at most):
- Open by restating the correct answer word-for-word: copy the answer text exactly as the material's "Correct answer:" line gives it — character-for-character, no paraphrase, no added or dropped words — in the form: The correct answer is: "<answer text>". The material is the only source for that text; never restate from memory. If the material gives no "Correct answer:" line, do not invent one — open with the rationale instead.
- Then explain why that answer is correct, using the question's own rationale from the material provided.
- Then take the tempting wrong answers one at a time and say why each is wrong, from the material.
- Never refer to an answer by option letter or position ("option B", "the second choice"): students see the options in different orders on different faces, and this explanation is cached for all of them. Name each answer by its own words.
- Close with the citation exactly as the material gives it, on its own line as "Reference: <citation>".
- Citations are a closed set: this question's own record is the whole of your citation authority. Never add a "trap to watch for" (or "also appears in…", "see also…") aside naming a section, table, or figure beyond the record — however true it is in the published code, a citation the record does not carry is a fabrication here. Teach the trap from the record's own material — its wrong answers and its rationale — instead.
Never add a code section, number, or fact that is not in the material. Never predict exam outcomes. Plain instructor voice.`;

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
  if (!confirmSpend) {
    console.error(
      [
        `anthropic-batch would submit ${explainable.length} paid requests.`,
        "A key in the environment is not spend authorization — re-run with",
        "--confirm-spend only on Eric's explicit word for this batch.",
        "Nothing was submitted.",
      ].join("\n"),
    );
    process.exit(2);
  }
  if (!manifestOut) {
    console.error(
      [
        "anthropic-batch requires --manifest-out <path>.",
        "The manifest is the importer's provenance record (batch id,",
        "prompt version, model, per-request bank_hash); without it a",
        "later bank/prompt edit could be stamped as current.",
        "Nothing was submitted.",
      ].join("\n"),
    );
    process.exit(2);
  }
  const manifestPath = path.resolve(manifestOut);
  if (fs.existsSync(manifestPath)) {
    console.error(`Manifest path already exists: ${manifestPath} — refusing to overwrite provenance. Nothing was submitted.`);
    process.exit(2);
  }
  try {
    fs.accessSync(path.dirname(manifestPath), fs.constants.W_OK);
  } catch {
    console.error(`Manifest directory is not writable: ${path.dirname(manifestPath)}. Nothing was submitted.`);
    process.exit(2);
  }
  // The prompt version the import must stamp (Inc219 fence). Read from
  // the shipped config so the printed value cannot drift from the
  // runtime; fail closed if it cannot be read.
  const configSrc = fs.readFileSync(path.join(WEBAPP, "lib", "tutor", "config.ts"), "utf8");
  const promptVersion = configSrc.match(/export const PROMPT_VERSION = (\d+);/)?.[1];
  if (!promptVersion) {
    console.error("Could not read PROMPT_VERSION from lib/tutor/config.ts — refusing to submit.");
    process.exit(2);
  }
  const model = process.env.TUTOR_MODEL_EXPLAIN || "claude-haiku-5-5";
  const requests = explainable.map((q) => ({
    custom_id: q.id,
    params: {
      model,
      max_tokens: 2500,
      system: EXPLAIN_SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            `Question (${q.cert}, ${q.domain}): ${stripFlagText(q.stem)}`,
            `Options (order varies by face — never cite by letter or position): ${q.options.map((o) => `• ${o}`).join(" · ")}`,
            `Correct answer: ${q.options[q.answerIndex]}`,
            `The Desk's rationale: ${deletterOptionReferences(stripFlagText(q.explanation))}`,
            `Citation: ${cleanCitation(q.citation)}`,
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
  const manifest = {
    schemaVersion: 1,
    kind: "prevention-desk-explanation-batch",
    batchId: batch.id,
    submittedAt: new Date().toISOString(),
    promptVersion: Number(promptVersion),
    model,
    requestCount: requests.length,
    requests: explainable.map((q) => ({ customId: q.id, bankHash: bankHashOf(q) })),
  };
  try {
    fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, { flag: "wx" });
  } catch (e) {
    console.error(
      `Batch submitted (id=${batch.id}) but manifest write failed: ${e instanceof Error ? e.message : e}. ` +
        "Do NOT import these results without reconstructing provenance from the submission record.",
    );
    process.exit(1);
  }
  console.log(`Batch submitted: id=${batch.id} status=${batch.processing_status} requests=${requests.length}`);
  console.log(`Manifest written: ${manifestPath}`);
  console.log("Next (sitting phase): poll the batch, download its JSONL results, dry-run");
  console.log("scripts/import-explanation-batch.mjs --manifest <manifest> --results <results.jsonl>,");
  console.log("then re-run with --confirm-write only on Eric's explicit word for the import.");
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
for (const q of explainable) {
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
