#!/usr/bin/env node
/**
 * Sitting-phase importer for Anthropic Batch explanation results
 * (Increment 221, Dec 26, 2026).
 *
 * Inc220 made the batch material safe to submit and Inc219 fenced the
 * cache by bank_hash + prompt_version, but the import step itself was
 * still a printed instruction. A hand import could stamp explanations
 * generated from an older bank/prompt as current, or cache a draft the
 * runtime explain path would have refused. This script is that import,
 * fail-closed:
 *
 *   node scripts/import-explanation-batch.mjs \
 *     --manifest ./explanation-batch-manifest.json \
 *     --results ./explanation-batch-results.jsonl
 *
 * Default is DRY-RUN: validate everything, write nothing, no network.
 * The write needs the explicit --confirm-write flag (Eric's word for
 * this import) plus NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY in the environment. Credentials are read
 * from the environment only and never printed.
 *
 * Provenance law: the manifest written by
 * scripts/pregenerate-explanations.mjs at submission time is required.
 * Its promptVersion must equal the live PROMPT_VERSION and every
 * request's bankHash must equal the current bank record's hash, or
 * the whole import refuses — an explanation generated from superseded
 * material is never stamped current, and a stale import never
 * overwrites a current cache row.
 *
 * Validation law: every succeeded result crosses the same fences the
 * runtime explain path applies before caching (lib/tutor/service.ts):
 * citation family validation, the exact item citation fence,
 * empty-serve, completeness (including stop_reason=max_tokens), and
 * prediction language — run through the shipped zero-import
 * validators (lib/tutor/explain-validation.ts), not ports. The batch
 * shape adds its own canonical checks: verbatim correct-answer
 * restatement first, no option-letter or option-position references
 * (display order varies by face), and the exact closing Reference
 * line. Any invalid succeeded result refuses the WHOLE import;
 * errored/canceled/expired results are counted and skipped, never
 * cached.
 *
 * Scope law (Inc223): the explainable scope is CITED records only,
 * matching pre-generation. An uncited record (ff2-099, held from
 * seating pending its PLI citation, out of the corpus since
 * Inc222) named in a manifest refuses the whole import as out of
 * scope — a batch submitted before the fence cannot cache a
 * canonical explanation for an item the Desk does not seat.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { cleanCitation, stripFlagText } from "../lib/citation.ts";
import { deletterOptionReferences } from "../lib/option-letters.ts";
import {
  allowedReferences,
  containsPrediction,
  isEmptyServe,
  isTruncatedServe,
  itemAdmittedReferences,
  validateCitations,
  validateItemCitations,
} from "../lib/tutor/explain-validation.ts";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const manifestArg = opt("--manifest");
const resultsArg = opt("--results");
const confirmWrite = args.includes("--confirm-write");

function refuse(message) {
  console.error(`Import refused: ${message}`);
  console.error("Nothing was written.");
  process.exit(2);
}

if (!manifestArg || !resultsArg) {
  refuse(
    "usage: import-explanation-batch.mjs --manifest <manifest.json> --results <results.jsonl> [--confirm-write]",
  );
}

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

// --- manifest (submission provenance) -------------------------------------
let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path.resolve(manifestArg), "utf8"));
} catch (e) {
  refuse(`manifest unreadable (${e instanceof Error ? e.message : e})`);
}
if (
  manifest?.schemaVersion !== 1 ||
  manifest?.kind !== "prevention-desk-explanation-batch" ||
  typeof manifest?.batchId !== "string" ||
  !manifest.batchId ||
  !Number.isInteger(manifest?.promptVersion) ||
  typeof manifest?.model !== "string" ||
  !manifest.model ||
  !Array.isArray(manifest?.requests) ||
  manifest.requests.length === 0 ||
  manifest.requestCount !== manifest.requests.length
) {
  refuse("manifest shape invalid (schemaVersion/kind/batchId/promptVersion/model/requests)");
}
const manifestById = new Map();
for (const r of manifest.requests) {
  if (
    typeof r?.customId !== "string" ||
    !r.customId ||
    typeof r?.bankHash !== "string" ||
    !/^[0-9a-f]{64}$/.test(r.bankHash)
  ) {
    refuse("manifest request entry invalid (customId/bankHash)");
  }
  if (manifestById.has(r.customId)) refuse(`manifest repeats customId ${r.customId}`);
  manifestById.set(r.customId, r.bankHash);
}

const configSrc = fs.readFileSync(path.join(WEBAPP, "lib", "tutor", "config.ts"), "utf8");
const livePromptVersion = Number(configSrc.match(/export const PROMPT_VERSION = (\d+);/)?.[1]);
if (!Number.isInteger(livePromptVersion)) refuse("could not read live PROMPT_VERSION");
if (manifest.promptVersion !== livePromptVersion) {
  refuse(
    `manifest promptVersion ${manifest.promptVersion} != live PROMPT_VERSION ${livePromptVersion} — ` +
      "the prompt/material moved after submission; regenerate instead of importing stale explanations",
  );
}

// --- current bank scope ----------------------------------------------------
const BANK_FILES = ["fi1", "fi2", "cfi", "ff1", "ff2", "emt", "fi2-timed"];
const questions = BANK_FILES.flatMap((f) =>
  JSON.parse(fs.readFileSync(path.join(WEBAPP, "data", "questions", `${f}.json`), "utf8")),
);
const explainableById = new Map(
  questions
    .filter(
      (q) =>
        !q.flagged &&
        cleanCitation(q.citation) &&
        (q.type ?? "single") === "single" &&
        Number.isInteger(q.answerIndex) &&
        q.answerIndex >= 0 &&
        q.answerIndex < q.options.length,
    )
    .map((q) => [q.id, q]),
);
for (const [customId, bankHash] of manifestById) {
  const q = explainableById.get(customId);
  if (!q) refuse(`manifest request ${customId} is not in the current explainable scope`);
  if (bankHashOf(q) !== bankHash) {
    refuse(
      `bank record ${customId} changed after batch submission (manifest bankHash != current) — ` +
        "regenerate instead of stamping a stale explanation current",
    );
  }
}

// --- results JSONL ---------------------------------------------------------
let resultLines;
try {
  resultLines = fs
    .readFileSync(path.resolve(resultsArg), "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);
} catch (e) {
  refuse(`results unreadable (${e instanceof Error ? e.message : e})`);
}
const seen = new Set();
const rows = [];
const skipped = { errored: 0, canceled: 0, expired: 0 };
const invalid = [];

const POSITION_REFERENCE =
  /\b(?:first|second|third|fourth|fifth|last)\s+(?:option|choice|answer)\b|\boption\s+(?:one|two|three|four|five)\b/i;

for (const [index, line] of resultLines.entries()) {
  let entry;
  try {
    entry = JSON.parse(line);
  } catch {
    refuse(`results line ${index + 1} is not JSON`);
  }
  const customId = entry?.custom_id;
  if (typeof customId !== "string" || !manifestById.has(customId)) {
    refuse(`results line ${index + 1} carries unknown custom_id ${JSON.stringify(customId)}`);
  }
  if (seen.has(customId)) refuse(`results repeat custom_id ${customId}`);
  seen.add(customId);

  const type = entry?.result?.type;
  if (type === "errored" || type === "canceled" || type === "expired") {
    skipped[type] += 1;
    continue;
  }
  if (type !== "succeeded") {
    invalid.push(`${customId}: unknown result type ${JSON.stringify(type)}`);
    continue;
  }

  const q = explainableById.get(customId);
  const message = entry.result.message;
  const text = (Array.isArray(message?.content) ? message.content : [])
    .filter((b) => b?.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("\n")
    .trim();
  const model = typeof message?.model === "string" && message.model ? message.model : null;
  const problems = [];
  if (!model) problems.push("missing message model");
  if (isEmptyServe(text)) problems.push("empty explanation");
  if (isTruncatedServe(text, message?.stop_reason === "max_tokens")) {
    problems.push("truncated explanation");
  }
  if (containsPrediction(text)) problems.push("prediction language");

  // Canonical batch shape (EXPLAIN_SYSTEM contract): verbatim
  // restatement first, answers named by their words, exact Reference.
  const correct = q.options[q.answerIndex];
  if (!text.startsWith(`The correct answer is: "${correct}".`)) {
    problems.push("opening is not the verbatim correct-answer restatement");
  }
  if (deletterOptionReferences(text) !== text || POSITION_REFERENCE.test(text)) {
    problems.push("option-letter or option-position reference");
  }
  const citation = cleanCitation(q.citation);
  const lastLine = text.slice(text.lastIndexOf("\n") + 1).trim();
  if (lastLine !== `Reference: ${citation}`) {
    problems.push("closing Reference line is not the record citation exactly");
  }

  // The runtime explain fences, on the item's own material. The
  // runtime allowed set also reads the question chunk (stem + correct
  // answer + rationale + citation — the same record), so this set is
  // the same references, never wider.
  const material = [q.citation, q.stem, q.options.join("\n"), q.explanation];
  const allowed = allowedReferences([], material);
  const admitted = itemAdmittedReferences(material);
  const v = validateCitations(text, allowed);
  if (!v.ok) problems.push(`citation validation: ${v.bad.join(", ")}`);
  const fence = validateItemCitations(text, admitted);
  if (!fence.ok) problems.push(`item citation fence: ${fence.bad.join(", ")}`);
  if (stripFlagText(text) !== text) problems.push("flag annotation in explanation");

  if (problems.length > 0) {
    invalid.push(`${customId}: ${problems.join("; ")}`);
    continue;
  }
  rows.push({
    question_id: customId,
    explanation: text,
    citation,
    model,
    prompt_version: manifest.promptVersion,
    bank_hash: manifestById.get(customId),
  });
}

const missing = [...manifestById.keys()].filter((id) => !seen.has(id));
if (missing.length > 0) {
  refuse(
    `results are incomplete: ${missing.length} manifest request(s) missing ` +
      `(first: ${missing.slice(0, 5).join(", ")})`,
  );
}
if (invalid.length > 0) {
  console.error(`Import refused: ${invalid.length} succeeded result(s) failed validation:`);
  for (const line of invalid.slice(0, 20)) console.error(`  ${line}`);
  if (invalid.length > 20) console.error(`  …and ${invalid.length - 20} more`);
  console.error("Nothing was written. Regenerate the refused items; do not hand-edit cache rows.");
  process.exit(2);
}

console.log(
  `Batch ${manifest.batchId}: ${rows.length} validated explanation(s) ready, ` +
    `${skipped.errored} errored / ${skipped.canceled} canceled / ${skipped.expired} expired skipped, ` +
    `prompt_version=${manifest.promptVersion}, bank_hash provenance current for every row.`,
);

if (!confirmWrite) {
  console.log("Dry-run only — nothing written, no network call. Re-run with --confirm-write");
  console.log("only on Eric's explicit word for this import.");
  process.exit(0);
}
if (rows.length === 0) refuse("no validated rows to write");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !serviceKey) {
  refuse("write requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment");
}
let endpoint;
try {
  endpoint = new URL("/rest/v1/tutor_explanations", supabaseUrl);
} catch {
  refuse("NEXT_PUBLIC_SUPABASE_URL is not a valid URL");
}
if (endpoint.protocol !== "https:" && endpoint.hostname !== "localhost") {
  refuse("Supabase URL must be https (localhost excepted)");
}

const generatedAt = new Date().toISOString();
let written = 0;
for (let i = 0; i < rows.length; i += 100) {
  const chunk = rows.slice(i, i + 100).map((r) => ({ ...r, generated_at: generatedAt }));
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: serviceKey,
      authorization: `Bearer ${serviceKey}`,
      "content-type": "application/json",
      prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(chunk),
  });
  if (!res.ok) {
    console.error(
      `Import stopped: Supabase upsert failed (${res.status}) after ${written} row(s) written. ` +
        "The import is idempotent — fix the cause and re-run the same manifest/results.",
    );
    process.exit(1);
  }
  written += chunk.length;
}
console.log(`Imported ${written} explanation row(s) into tutor_explanations.`);
