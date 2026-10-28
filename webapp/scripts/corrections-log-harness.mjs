/**
 * CORRECTIONS LOG HARNESS (Proof-Artifact Wave 1, Artifact D;
 * re-pointed by the Artifact D Re-Point Cure, Oct 26, 2026).
 *
 * Proves the public log's data module cannot drift from — or
 * outrun — its ONLY source, the Challenge Desk's challenge record
 * (lib/challenge-record.json):
 *   1. Re-derives the published payload from the record in-process
 *      (an independent projection, not the generator's code) and
 *      diffs it against the checked-in lib/corrections-log-data.ts,
 *      meta included. Any drift fails.
 *   2. Census: published entries == the record's DECIDED
 *      challenges, numbered 1..N in decision order; the record
 *      sha256 in the module header matches the record on disk.
 *   3. Public-tier guards: no email address, no challenger
 *      identity/body/reasoning field anywhere in the module; every
 *      entry carries a valid outcome, an integer days-to-decision
 *      ≥ 0, and a what-changed line if and only if it did not
 *      stand.
 *   4. Source discipline: neither this harness's data path nor the
 *      generated module nor the log page names the social
 *      program's register — the challenge record is the only
 *      source (ruling: Artifact D conflict, SIDE A, Oct 26, 2026).
 *
 * Run: node scripts/corrections-log-harness.mjs  → exit 0 = pass.
 */
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webappRoot = resolve(here, "..");
let failures = 0;
const fail = (msg) => { failures++; console.error(`FAIL: ${msg}`); };

/* ---- the source of record ---- */
const recordRaw = readFileSync(resolve(webappRoot, "lib/challenge-record.json"), "utf8");
const recordSha = createHash("sha256").update(recordRaw).digest("hex");
const record = JSON.parse(recordRaw);
if (!record || !Array.isArray(record.challenges)) fail("challenge record carries no challenges array");
const challenges = record.challenges ?? [];

/* ---- independent re-derivation of the published payload ---- */
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateLabel = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${MONTH_LABELS[m - 1]} ${d}, ${y}`; };
const decided = challenges
  .filter((c) => c.state === "decided")
  .sort((a, b) => (a.decidedAt === b.decidedAt ? (a.id < b.id ? -1 : 1) : a.decidedAt < b.decidedAt ? -1 : 1));
const expected = decided.map((c, i) => ({
  n: i + 1,
  id: c.id,
  date: c.decidedAt,
  dateLabel: dateLabel(c.decidedAt),
  filedDate: c.filedAt,
  filedDateLabel: dateLabel(c.filedAt),
  itemId: c.itemId,
  track: c.track,
  outcome: c.outcome,
  pulled: c.pulled,
  daysToDecision: c.daysToDecision,
  whatChanged: c.outcome === "stands" ? "" : c.whatChanged,
}));
const expectedMeta = {
  decidedCount: expected.length,
  pulledCount: expected.filter((e) => e.pulled).length,
  correctedCount: expected.filter((e) => e.outcome === "corrected").length,
  retiredCount: expected.filter((e) => e.outcome === "retired").length,
  standsCount: expected.filter((e) => e.outcome === "stands").length,
  firstDate: expected.length ? expected[0].date : null,
  lastDate: expected.length ? expected[expected.length - 1].date : null,
};

/* ---- the checked-in module ---- */
const dataSrc = readFileSync(resolve(webappRoot, "lib/corrections-log-data.ts"), "utf8");
if (!dataSrc.includes(`record sha256 ${recordSha}`)) fail("module header's record sha256 does not match the challenge record on disk");
const payloadStart = dataSrc.indexOf("= [");
const entries = JSON.parse(dataSrc.slice(payloadStart + 2, dataSrc.lastIndexOf("];") + 1).replace(/;\s*$/, ""));
const metaStart = dataSrc.indexOf("CHALLENGE_LOG_META = {");
const meta = JSON.parse(dataSrc.slice(metaStart + "CHALLENGE_LOG_META = ".length, dataSrc.indexOf("} as const;", metaStart) + 1));

/* 1+2 — drift + census */
if (JSON.stringify(entries) !== JSON.stringify(expected)) fail("published payload differs from an independent re-derivation of the challenge record");
if (JSON.stringify(meta) !== JSON.stringify(expectedMeta)) fail(`module meta differs from the record's counts (module ${JSON.stringify(meta)} vs record ${JSON.stringify(expectedMeta)})`);
if (entries.length !== decided.length) fail(`published ${entries.length} entries vs ${decided.length} decided challenges in the record`);
entries.forEach((e, i) => { if (e.n !== i + 1) fail(`entry at index ${i} is numbered ${e.n}, expected ${i + 1}`); });
if (new Set(entries.map((e) => e.id)).size !== entries.length) fail("duplicate challenge IDs in the published payload");

/* 3 — public-tier guards */
if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(dataSrc)) fail("an email address appears in the log data module — the public log carries none");
for (const banned of ["challengerEmail", "challenger_email", "decisionReasoning", "decision_reasoning"]) {
  if (dataSrc.includes(banned)) fail(`private field "${banned}" appears in the public data module`);
}
for (const e of entries) {
  if (!["corrected", "retired", "stands"].includes(e.outcome)) fail(`entry ${e.id}: outcome "${e.outcome}" is not a public outcome`);
  if (!Number.isInteger(e.daysToDecision) || e.daysToDecision < 0) fail(`entry ${e.id}: daysToDecision ${e.daysToDecision} is not an integer ≥ 0`);
  if (typeof e.pulled !== "boolean") fail(`entry ${e.id}: pulled is not a boolean`);
  if (e.outcome === "stands" && e.whatChanged !== "") fail(`entry ${e.id}: the item stands but a what-changed line is published`);
  if (e.outcome !== "stands" && !(typeof e.whatChanged === "string" && e.whatChanged.trim().length > 0)) fail(`entry ${e.id}: outcome ${e.outcome} publishes no what-changed line`);
  if (e.date < e.filedDate) fail(`entry ${e.id}: decision date precedes filing date`);
}

/* 4 — source discipline: the social register is never a source */
const genSrc = readFileSync(resolve(here, "corrections-log-generate.mjs"), "utf8");
const pageSrc = readFileSync(resolve(webappRoot, "app/corrections/page.tsx"), "utf8");
for (const [name, src] of [["generator", genSrc], ["data module", dataSrc], ["log page", pageSrc]]) {
  if (/CORRECTION-LOG|second-muse|31ecf38d/i.test(src)) fail(`${name} still references the social program's register — the challenge record is the log's only source`);
}

console.log(failures === 0
  ? `corrections-log harness: PASS — ${entries.length} decided challenge(s) published from the challenge record · payload re-derived and identical · public tier clean · zero state is a valid state`
  : `corrections-log harness: ${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
