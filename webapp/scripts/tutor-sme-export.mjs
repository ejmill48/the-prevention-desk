#!/usr/bin/env node
/**
 * Step 7 — the Keeper's weekly SME sampling export (spec §2.7): a random
 * 20-message sample + ALL citation-validator failures + ALL refusals from
 * the tutor log, for Eric/SME review. Deterministic under --seed so a
 * Keeper run and its re-check see the same sample.
 *
 * Dev mode: reads webapp/.devdb-tutor.json directly.
 * Production: the dev file doesn't exist — the script prints the
 * equivalent Supabase SQL to run in the SQL editor instead (service-role
 * data never leaves through this script).
 *
 * Usage: node scripts/tutor-sme-export.mjs [--seed 20261017] [--sample 20]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const seed = opt("--seed", 20261017);
const sampleSize = opt("--sample", 20);

const dbPath = path.join(WEBAPP, ".devdb-tutor.json");
if (!fs.existsSync(dbPath)) {
  console.log(
    [
      "No dev tutor store found — production mode. Run this SQL in the Supabase",
      "SQL editor (service role) and review the output with the Keeper:",
      "",
      "-- Random sample of tutor exchanges",
      "select created_at, kind, role, model, input_tokens, output_tokens,",
      "       cost_microcents, refusal_reason, left(content, 600) as content",
      "from public.tutor_messages",
      "order by random()",
      `limit ${sampleSize};`,
      "",
      "-- All citation-validator failures (the SME's highest-value feed)",
      "select created_at, kind, content from public.tutor_messages",
      "where refusal_reason = 'validator' order by created_at desc;",
      "",
      "-- All refusals by reason",
      "select refusal_reason, count(*) from public.tutor_messages",
      "where refusal_reason is not null group by refusal_reason;",
      "select created_at, kind, refusal_reason, content from public.tutor_messages",
      "where refusal_reason is not null order by created_at desc limit 100;",
      "",
      "-- Spend this month (budget guard cross-check)",
      "select sum(cost_microcents) / 100000000.0 as usd from public.tutor_messages",
      "where created_at >= date_trunc('month', now() at time zone 'America/Los_Angeles')",
      "  at time zone 'America/Los_Angeles';",
    ].join("\n"),
  );
  process.exit(0);
}

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const messages = db.messages ?? [];

// Seeded RNG (mulberry32) — same seed, same sample, every run.
let a = seed >>> 0;
const rand = () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const assistant = messages.filter((m) => m.role === "assistant");
const shuffled = [...assistant];
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}
const sample = shuffled.slice(0, sampleSize);
const validatorFailures = messages.filter((m) => m.refusalReason === "validator");
const refusals = messages.filter((m) => m.refusalReason);
const totalCost = messages.reduce((s, m) => s + (m.costMicrocents ?? 0), 0);

const show = (m) =>
  `- [${m.createdAt}] ${m.kind}/${m.role}${m.model ? ` · ${m.model}` : ""}${
    m.refusalReason ? ` · REFUSAL:${m.refusalReason}` : ""
  } · cost $${((m.costMicrocents ?? 0) / 100_000_000).toFixed(6)}\n  ${String(m.content).slice(0, 600).replace(/\n/g, "\n  ")}`;

console.log(`# Tutor SME export — seed ${seed}`);
console.log(
  `Messages: ${messages.length} total (${assistant.length} assistant) · spend logged: $${(totalCost / 100_000_000).toFixed(4)} · refusals: ${refusals.length} · validator failures: ${validatorFailures.length}`,
);
console.log(`\n## Random sample (${sample.length})`);
console.log(sample.map(show).join("\n"));
console.log(`\n## Citation-validator failures (${validatorFailures.length})`);
console.log(validatorFailures.map(show).join("\n") || "(none)");
console.log(`\n## All refusals (${refusals.length})`);
console.log(refusals.map(show).join("\n") || "(none)");
