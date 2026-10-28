/**
 * CORRECTIONS LOG — data generator (Proof-Artifact Wave 1, Artifact D;
 * re-pointed by the Artifact D Re-Point Cure, Oct 26, 2026).
 *
 * The public corrections log renders from ONE data module —
 * lib/corrections-log-data.ts — and that module is GENERATED from
 * the Challenge Desk's challenge record, never hand-typed:
 *
 *   lib/challenge-record.json
 *
 * SOURCE OF RECORD (ruling: Artifact D conflict, SIDE A — Eric's
 * tap, Oct 26, 2026; plan of record: files/Proof-Artifact Plan -
 * 2026-10-26.md §D as corrected by Review 002 Decision 4): the
 * public log's source is the CHALLENGE RECORD ONLY — challenges ·
 * outcomes · pulls · days-to-decision, beginning at launch. No other
 * register feeds this page, in whole or in part. The record is
 * EMPTY until the Challenge Desk opens at launch; an empty record
 * generates the log's honest zero state.
 *
 * THE RECORD'S SHAPE (one object per challenge, written by the
 * Challenge Desk close-out — spec §5's store, projected to the
 * fields the log needs):
 *   id · filedAt · itemId · track · state
 *   ackAt · pulled · pulledAt
 *   outcome · decidedAt · daysToDecision · whatChanged
 * state ∈ filed | acknowledged | in-review | decided.
 * outcome (decided only) ∈ corrected | retired | stands.
 *
 * PUBLICATION RULE: only DECIDED challenges publish, projected to
 * the public tier by WHITELIST — date · question ID · track ·
 * outcome · pulled · days to decision · what changed. Challenger
 * names, emails, challenge bodies, and decision reasoning are not
 * read into the output even if the record carries them (the spec
 * §5 store does); the harness asserts none can appear.
 *
 * SHAPE DISCIPLINE: the record is validated strictly — a missing
 * field, a wrong type, an unknown state/outcome, or a decided
 * challenge without its decision fields FAILS generation loud
 * rather than rendering a partial log.
 *
 * Run:  node scripts/corrections-log-generate.mjs
 * Check: node scripts/corrections-log-harness.mjs  (re-derives the
 * payload from the record and diffs — drift fails)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const webappRoot = resolve(here, "..");

const recordPath = resolve(webappRoot, "lib/challenge-record.json");
const recordRaw = readFileSync(recordPath, "utf8");
const recordSha = createHash("sha256").update(recordRaw).digest("hex");

let record;
try {
  record = JSON.parse(recordRaw);
} catch (e) {
  console.error(`FAIL: challenge record is not valid JSON: ${e.message}`);
  process.exit(1);
}
if (typeof record !== "object" || record === null || !Array.isArray(record.challenges)) {
  console.error("FAIL: challenge record must be an object carrying a challenges array");
  process.exit(1);
}

const STATES = new Set(["filed", "acknowledged", "in-review", "decided"]);
const OUTCOMES = new Set(["corrected", "retired", "stands"]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateLabel = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTH_LABELS[m - 1]} ${d}, ${y}`;
};

function validate(c, i) {
  const at = `challenge record [${i}]${c && typeof c.id === "string" ? ` (${c.id})` : ""}`;
  const bad = (msg) => { throw new Error(`${at}: ${msg}`); };
  if (typeof c !== "object" || c === null || Array.isArray(c)) bad("entry is not an object");
  if (typeof c.id !== "string" || c.id.length === 0) bad("id must be a non-empty string");
  if (typeof c.filedAt !== "string" || !ISO_DATE.test(c.filedAt)) bad("filedAt must be an ISO date");
  if (typeof c.itemId !== "string" || c.itemId.length === 0) bad("itemId must be a non-empty string");
  if (typeof c.track !== "string" || c.track.length === 0) bad("track must be a non-empty string");
  if (!STATES.has(c.state)) bad(`state "${c.state}" is not a known challenge state`);
  if (c.ackAt !== null && (typeof c.ackAt !== "string" || !ISO_DATE.test(c.ackAt))) bad("ackAt must be an ISO date or null");
  if (typeof c.pulled !== "boolean") bad("pulled must be a boolean");
  if (c.pulledAt !== null && (typeof c.pulledAt !== "string" || !ISO_DATE.test(c.pulledAt))) bad("pulledAt must be an ISO date or null");
  if (c.pulled && typeof c.pulledAt !== "string") bad("pulled is true but pulledAt is not a date");
  if (c.state === "decided") {
    if (!OUTCOMES.has(c.outcome)) bad(`decided challenge's outcome "${c.outcome}" is not corrected | retired | stands`);
    if (typeof c.decidedAt !== "string" || !ISO_DATE.test(c.decidedAt)) bad("decided challenge must carry an ISO decidedAt");
    if (c.decidedAt < c.filedAt) bad("decidedAt precedes filedAt");
    if (!Number.isInteger(c.daysToDecision) || c.daysToDecision < 0) bad("decided challenge must carry daysToDecision (integer ≥ 0, business days)");
    if (c.outcome === "stands") {
      if (c.whatChanged !== null && c.whatChanged !== "") bad("an item that stands carries no what-changed line");
    } else if (typeof c.whatChanged !== "string" || c.whatChanged.trim().length === 0) {
      bad(`outcome "${c.outcome}" must carry the public what-changed line`);
    }
  } else {
    if (c.outcome !== null || c.decidedAt !== null || c.daysToDecision !== null) {
      bad("an undecided challenge carries decision fields — shape drift");
    }
  }
}

record.challenges.forEach(validate);
const ids = record.challenges.map((c) => c.id);
if (new Set(ids).size !== ids.length) {
  console.error("FAIL: challenge record carries duplicate challenge IDs");
  process.exit(1);
}

/* ---- project DECIDED challenges to the public tier (whitelist) ---- */
const decided = record.challenges
  .filter((c) => c.state === "decided")
  .sort((a, b) => (a.decidedAt === b.decidedAt ? (a.id < b.id ? -1 : 1) : a.decidedAt < b.decidedAt ? -1 : 1));

const entries = decided.map((c, i) => ({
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

const count = (outcome) => entries.filter((e) => e.outcome === outcome).length;
const meta = {
  decidedCount: entries.length,
  pulledCount: entries.filter((e) => e.pulled).length,
  correctedCount: count("corrected"),
  retiredCount: count("retired"),
  standsCount: count("stands"),
  firstDate: entries.length ? entries[0].date : null,
  lastDate: entries.length ? entries[entries.length - 1].date : null,
};

const out = `/**
 * THE PUBLIC CORRECTIONS LOG — generated data. DO NOT HAND-EDIT.
 *
 * Generated by scripts/corrections-log-generate.mjs from the
 * Challenge Desk's challenge record — the log's ONLY source:
 *   lib/challenge-record.json
 *   (record sha256 ${recordSha})
 * Only DECIDED challenges publish, projected to the public tier:
 * date · question ID · track · outcome · pulled · days to
 * decision · what changed. The record begins accumulating when
 * the Challenge Desk opens at launch; until then this module is
 * the log's honest zero state (no entries). Re-generate after any
 * record change; the harness (scripts/corrections-log-harness.mjs)
 * re-derives this module from the record and fails on drift.
 */

export interface ChallengeLogEntry {
  /** The log's own sequence number, in decision order. */
  n: number;
  /** The challenge ID of record. */
  id: string;
  /** ISO date the decision landed (the log entry's date). */
  date: string;
  /** The date in label form, e.g. "Oct 26, 2026". */
  dateLabel: string;
  /** ISO date the challenge was filed. */
  filedDate: string;
  /** The filing date in label form. */
  filedDateLabel: string;
  /** The challenged question's item ID. */
  itemId: string;
  /** The item's track. */
  track: string;
  /** corrected — the item was wrong and fixed · retired — the
   *  item was wrong and removed · stands — the challenge was
   *  reviewed and the item stands. */
  outcome: "corrected" | "retired" | "stands";
  /** True if the question was pulled from scoring at any point
   *  while the challenge was open (first-check pull or the
   *  overdue auto-pull). */
  pulled: boolean;
  /** Business days from filing to decision, as recorded at
   *  close-out — measured against the published 10-day clock. */
  daysToDecision: number;
  /** What changed, in the log's terms. Empty when the item
   *  stands (nothing changed). */
  whatChanged: string;
}

export const CHALLENGE_LOG_META = ${JSON.stringify(meta, null, 2)} as const;

export const CHALLENGE_LOG_ENTRIES: ChallengeLogEntry[] = ${JSON.stringify(entries, null, 2)};
`;

const dest = resolve(webappRoot, "lib/corrections-log-data.ts");
writeFileSync(dest, out);
console.log(`corrections-log-data.ts written: ${entries.length} decided challenge(s) published from ${record.challenges.length} record entr(ies) · record sha256 ${recordSha.slice(0, 12)}… · ${dest}`);
