#!/usr/bin/env node
/**
 * Learning Loop weekly digest inputs (files/Learning Loop - 2026-10-17.md;
 * Keeper cron §5c). Compiles the aggregate, anonymized behavior signals
 * the Keeper turns into evolution-backlog PROPOSALS (learning proposes,
 * Eric approves — this script decides nothing):
 *
 *   1. Per-question attempt/miss rates (production: attempt_answers).
 *   2. "Flag this question" queue contents (question_flags, migration 0007).
 *   3. Weakest-domain rollup across attempts (Desk Check patterns).
 *   4. Declared exam editions (profiles.exam_editions, migration 0011) —
 *      the booking-split instrument from the Exam-Edition Tab: how many
 *      members declare the 2024 code year vs the 2021 default. The 2024
 *      FI-I variant bank's build trigger is >=15% declared-2024 among
 *      FI-I declarers in a month; the Keeper reports the split, the
 *      trigger decides nothing by itself (Eric's queue).
 *   Tutor sampling is a separate export (scripts/tutor-sme-export.mjs);
 *   the funnel itself (pages → samples → buy clicks → checkouts) lives in
 *   GoatCounter, not in this script.
 *
 * Dev mode: reads webapp/.devdb.json. NOTE the dev store's attempt records
 * are run summaries (domain scores, no per-answer rows), so per-question
 * miss rates are NOT computable locally — the script says so and computes
 * what the data honestly supports (domain rollup + the flag queue).
 *
 * Production: the dev file doesn't exist — the script prints the
 * equivalent Supabase SQL to run in the SQL editor (service-role data
 * never leaves through this script), mirroring tutor-sme-export.mjs.
 *
 * Pre-launch there is no data at all; the Keeper records "Learning Loop:
 * pre-launch, no data" and this script is not expected to invent any.
 *
 * Usage: node scripts/learning-loop-digest.mjs [--days 28] [--min-attempts 10]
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
const days = opt("--days", 28);
const minAttempts = opt("--min-attempts", 10);

const dbPath = path.join(WEBAPP, ".devdb.json");
if (!fs.existsSync(dbPath)) {
  console.log(
    [
      "No dev store found — production mode. Run this SQL in the Supabase",
      "SQL editor (service role) and feed the output to the Keeper digest:",
      "",
      `-- Per-question miss rates (last ${days} days, >= ${minAttempts} attempts)`,
      "select aa.question_id,",
      "       count(*) as attempts,",
      "       sum(case when aa.correct then 0 else 1 end) as misses,",
      "       round(100.0 * sum(case when aa.correct then 0 else 1 end) / count(*), 1) as miss_pct",
      "from public.attempt_answers aa",
      "join public.attempts a on a.id = aa.attempt_id",
      `where a.created_at >= now() - interval '${days} days'`,
      "group by aa.question_id",
      `having count(*) >= ${minAttempts}`,
      "order by miss_pct desc, attempts desc",
      "limit 50;",
      "",
      "-- Flag-this-question queue (the SME's user-raised feed)",
      "select question_id, count(*) as flags,",
      "       array_agg(note order by created_at) filter (where note <> '') as notes",
      "from public.question_flags",
      "group by question_id order by flags desc, question_id;",
      "select created_at, question_id, note from public.question_flags",
      "order by created_at desc limit 50;",
      "",
      "-- Weakest-domain rollup (points lost per domain, last " + days + " days)",
      "select elem ->> 'domain' as domain,",
      "       sum((elem ->> 'total')::int) as asked,",
      "       sum((elem ->> 'correct')::int) as correct",
      "from public.attempts a, jsonb_array_elements(a.domain_scores) as elem",
      `where a.created_at >= now() - interval '${days} days'`,
      "group by 1 order by (sum((elem ->> 'total')::int) - sum((elem ->> 'correct')::int)) desc;",
      "",
      "-- Declared exam editions (Exam-Edition Tab, migration 0011): the",
      "-- booking split. FI-I is the only cert with an edition today;",
      "-- '(unset)' reads as the 2021 posture. Build trigger for the",
      "-- 2024 variant bank: >=15% declared-2024 among FI-I declarers.",
      "select coalesce(nullif(exam_editions ->> 'fi1', ''), '(unset)') as fi1_edition,",
      "       count(*) as members",
      "from public.profiles",
      "group by 1 order by 1;",
    ].join("\n"),
  );
  process.exit(0);
}

const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
const attempts = Array.isArray(db.attempts) ? db.attempts : [];
const flags = Array.isArray(db.questionFlags) ? db.questionFlags : [];

console.log(`# Learning Loop digest (dev store) — ${new Date().toISOString()}`);
console.log("");
console.log(`Attempts recorded: ${attempts.length}`);
const byCert = {};
for (const a of attempts) byCert[a.cert] = (byCert[a.cert] ?? 0) + 1;
for (const [cert, n] of Object.entries(byCert).sort()) console.log(`  ${cert}: ${n}`);
console.log("");
console.log("Per-question miss rates: NOT computable from the dev store (attempt");
console.log("records are run summaries). Production computes them from");
console.log("attempt_answers — run this script where .devdb.json is absent to");
console.log("get the SQL.");
console.log("");
console.log("## Weakest-domain rollup (points lost across all recorded runs)");
const lost = new Map();
for (const a of attempts) {
  for (const d of a.domainScores ?? []) {
    const cur = lost.get(d.domain) ?? { asked: 0, correct: 0 };
    cur.asked += d.total;
    cur.correct += d.correct;
    lost.set(d.domain, cur);
  }
}
if (lost.size === 0) console.log("  (no domain data)");
for (const [domain, v] of [...lost.entries()].sort((x, y) => y[1].asked - y[1].correct - (x[1].asked - x[1].correct))) {
  console.log(`  ${domain}: ${v.correct}/${v.asked} correct (${v.asked - v.correct} lost)`);
}
console.log("");
console.log(`## Flag-this-question queue (${flags.length} flag${flags.length === 1 ? "" : "s"})`);
if (flags.length === 0) console.log("  (empty)");
const byQ = new Map();
for (const f of flags) byQ.set(f.questionId, (byQ.get(f.questionId) ?? 0) + 1);
for (const [qid, n] of [...byQ.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${qid}: ${n}`);
for (const f of flags) {
  if (f.note) console.log(`  - ${f.questionId}: "${f.note}" (${f.createdAt})`);
}

console.log("");
console.log("## Declared exam editions (Exam-Edition Tab — the booking split)");
const profiles = db.profiles && typeof db.profiles === "object" ? Object.values(db.profiles) : [];
const fi1Split = { "2021": 0, "2024": 0, unset: 0 };
for (const p of profiles) {
  const ed = p && p.examEditions && typeof p.examEditions === "object" ? p.examEditions.fi1 : undefined;
  if (ed === "2024") fi1Split["2024"]++;
  else if (ed === "2021") fi1Split["2021"]++;
  else fi1Split.unset++;
}
const declarers = fi1Split["2021"] + fi1Split["2024"];
console.log(`  FI-I profiles: ${profiles.length} — declared 2021: ${fi1Split["2021"]} · declared 2024: ${fi1Split["2024"]} · unset (2021 posture): ${fi1Split.unset}`);
if (declarers > 0) {
  const pct2024 = Math.round((1000 * fi1Split["2024"]) / declarers) / 10;
  console.log(`  Declared-2024 share among declarers: ${pct2024}% (2024 variant-bank build trigger: >=15%)`);
} else {
  console.log("  No FI-I declarations yet — the split reads once members use the tab.");
}
