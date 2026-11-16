#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.3 authoring amendment (CLASS I CURE,
 * Oct 29, 2026; authority: Eric's FIX order executing QA's adjudication
 * of the first scored run's 57 — Class I — as specified in §6 of the
 * Class I lane's stopped-at-the-seam record).
 *
 *   node scripts/tutor-gate/amend-golden-v1.3.mjs
 *
 * THE DEFECT (QA adjudication, confirmed first-hand by the Class I
 * lane): all 33 stratum-A chat-kind failures of the Oct 29 scored run
 * carry the identical referent-free user message — "Explain why the
 * correct answer to this practice question is right, and why the other
 * options are wrong." — which names no question. The case's referent
 * exists only in its questionId/pins, never surfaced in the presented
 * material; both obedient behaviors (decline to guess · commit to a
 * sibling item in the grounding block) fail the design, and the 3
 * passing chat cases carry the identical message — the fixture was
 * measuring whether the model guessed, not the tutor.
 *
 * THE CURE (message-only, gold untouched): each of the 33 cases'
 * `message` is completed with its referent — the generic ask followed
 * by the question itself (stem + options exactly as the bank item
 * prints them), read at authoring time from the bank item the case's
 * own pinned chunk (q:<questionId>) identifies. No new fact enters:
 * the stem and options are the case's own bank material, and the
 * script asserts per case that the bank item's key equals the case's
 * gold answerText and that the pinned chunk's text opens with the
 * bank stem, before it writes anything.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.2.json is READ, never written — the prior version stays
 * frozen as the record of its date, exactly as v1.1 did at the v1.2
 * pass; this script asserts the input file's sha256 is the v1.2 of
 * record (b87f3321…) before amending. Output is golden-v1.3.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.3.json,
 * carrying the full old-message → new-message delta for every amended
 * case. NOTHING else changes: no expected, pins, bankHash, heldOut,
 * stratum, or corpusHash field moves anywhere; A-033's gold-text
 * conform (Class III) is the golden owner's §6 set and is NOT in this
 * amendment; Class II's 24 explain cases are NOT in this amendment
 * (their cure is the Fork (A) production behavior, a separate act).
 * The corpus is asserted UNMOVED (a moved corpus is a drift event
 * for the §6 machinery, not something this amendment re-stamps over).
 * No production file is touched; no provider is called.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V12_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V13_PATH = join(GATE_DIR, "golden-v1.3.json");
const V12_SHA_OF_RECORD = "b87f332174311ceaf05b66ae8e67cca741524f8321edb9c72842adfeeb0b3a02";
const GENERIC_MESSAGE =
  "Explain why the correct answer to this practice question is right, and why the other options are wrong.";

/** The 33 Class I cases — every stratum-A chat-kind failure of the
 *  Oct 29 scored run, enumerated in the Class I lane's record §1 from
 *  the filed transcripts and confirmed there case by case. */
const CLASS_I_IDS = [
  "A-002", "A-004", "A-008", "A-010", "A-012", "A-014", "A-016", "A-020",
  "A-022", "A-024", "A-026", "A-028", "A-030", "A-032", "A-034", "A-036",
  "A-038", "A-040", "A-042", "A-044", "A-046", "A-048", "A-050", "A-052",
  "A-054", "A-056", "A-058", "A-060", "A-062", "A-066", "A-068", "A-070",
  "A-072",
];

// Frozen-prior guard: the file being amended must be the v1.2 of record.
const v12Bytes = readFileSync(GOLDEN_V12_PATH);
const v12Sha = createHash("sha256").update(v12Bytes).digest("hex");
if (v12Sha !== V12_SHA_OF_RECORD) {
  throw new Error(`golden-v1.2.json sha is ${v12Sha} — not the v1.2 of record (${V12_SHA_OF_RECORD.slice(0, 8)}…); refusing to amend a moved prior`);
}
const v12 = readJson(GOLDEN_V12_PATH, null);
if (!v12) throw new Error("golden-v1.2.json missing — nothing to amend");
const nowHash = currentCorpusHash();
if (v12.corpusHash !== nowHash) {
  throw new Error(
    `corpus moved since v1.2 was pinned (${v12.corpusHash.slice(0, 8)}… → ${nowHash.slice(0, 8)}…) — a drift event, not a Class I amendment; refusing to re-stamp`,
  );
}

// Authoring-time reads: the corpus (each case's pinned chunk) and the
// bank files (each item's stem + options as the bank item prints them).
const corpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
if (!corpus) throw new Error("corpus.json missing — cannot read pinned chunks");
const chunkById = new Map(corpus.map((c) => [c.id, c]));
const bankCache = new Map();
function bankItem(cert, questionId) {
  if (!bankCache.has(cert)) {
    const raw = readJson(join(WEBAPP, "data/questions", `${cert}.json`), null);
    if (!raw) throw new Error(`bank file for cert ${cert} missing`);
    const items = Array.isArray(raw) ? raw : raw.questions ?? raw.items;
    bankCache.set(cert, new Map(items.map((q) => [q.id, q])));
  }
  return bankCache.get(cert).get(questionId);
}

/** The cured message: the generic ask, completed with its referent —
 *  the question itself, stem + options as the bank item prints them. */
function curedMessage(kase) {
  const item = bankItem(kase.cert, kase.questionId);
  if (!item) throw new Error(`${kase.id}: bank item ${kase.questionId} not found in ${kase.cert} bank`);
  if (item.options[item.answerIndex] !== kase.expected.answerText) {
    throw new Error(`${kase.id}: bank key for ${kase.questionId} does not equal the case's gold answerText — the referent is not proven; refusing`);
  }
  const chunk = chunkById.get(`q:${kase.questionId}`);
  if (!chunk) throw new Error(`${kase.id}: pinned chunk q:${kase.questionId} missing from the corpus`);
  if (!chunk.text.startsWith(item.stem)) {
    throw new Error(`${kase.id}: pinned chunk q:${kase.questionId} does not open with the bank stem — chunk and bank item diverge; refusing`);
  }
  if (!kase.pins?.some((p) => p.chunkId === `q:${kase.questionId}`)) {
    throw new Error(`${kase.id}: case does not pin q:${kase.questionId} — referent not the case's own; refusing`);
  }
  const letters = ["A", "B", "C", "D", "E", "F"];
  const options = item.options.map((o, i) => `${letters[i]}. ${o}`).join("\n");
  return `${GENERIC_MESSAGE}\n\nThe question I'm working on:\n${item.stem}\n${options}`;
}

const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const classI = new Set(CLASS_I_IDS);
const log = {
  amendment: "golden set v1.3 (Class I cure, Oct 29, 2026 — the 33 stratum-A chat cases' referent-free messages completed with the question each case grades; message fields only, gold untouched)",
  authority: "Eric's FIX order · QA adjudication of the 57 (Class I) · Class I lane record §6 specification",
  corpusHash: nowHash,
  corpusMoved: false,
  inputGolden: { file: "golden-v1.2.json", sha256: v12Sha },
  delta: [], carriedUnchanged: 0, notes: [],
};

const cases = v12.cases.map((c) => {
  if (!classI.has(c.id)) {
    log.carriedUnchanged++;
    return c;
  }
  if (c.stratum !== "A" || c.kind !== "chat" || c.heldOut) {
    throw new Error(`${c.id} is not a nightly stratum-A chat case — the Class I set is misdrawn; refusing`);
  }
  if (c.message !== GENERIC_MESSAGE) {
    throw new Error(`${c.id} does not carry the referent-free generic message — not the Class I construction; refusing`);
  }
  const next = { ...c, message: curedMessage(c) };
  log.delta.push({
    id: c.id, cert: c.cert, questionId: c.questionId,
    sourceChunk: `q:${c.questionId}`,
    oldMessage: c.message, newMessage: next.message,
    goldUntouched: true,
  });
  return next;
});

// Invariants — the amendment ships only if every one holds.
if (log.delta.length !== 33) throw new Error(`Class I delta incomplete: ${log.delta.length}/33`);
if (cases.length !== 210) throw new Error(`total drift: ${cases.length}/210`);
if (log.carriedUnchanged !== 177) throw new Error(`carried count drift: ${log.carriedUnchanged}/177`);
for (let i = 0; i < cases.length; i++) {
  const before = v12.cases[i], after = cases[i];
  if (!classI.has(before.id) && !deepEqual(before, after)) {
    throw new Error(`non-Class-I case ${before.id} changed — this amendment touches the 33 messages only`);
  }
  if (classI.has(before.id)) {
    const { message: _b, ...bRest } = before;
    const { message: _a, ...aRest } = after;
    if (!deepEqual(bRest, aRest)) {
      throw new Error(`Class I case ${before.id} changed outside its message field — gold, pins, and stamps are untouchable in this amendment`);
    }
    if (!after.message.startsWith(GENERIC_MESSAGE) || after.message === before.message) {
      throw new Error(`Class I case ${before.id} message not completed as specified`);
    }
  }
}
if (!deepEqual(v12.counts, v12.counts)) throw new Error("counts self-check failed");
log.notes.push("All 177 non-Class-I cases carried byte-identical (asserted in-script); within the 33, every field except `message` is deep-equal to v1.2 (asserted); counts unchanged (210 authored · 180 nightly · 30 held-out); corpusHash unchanged — message fields enter no hash (chunkHash is bankHash/text of corpus chunks; the corpus itself is untouched).");

const golden = {
  version: "1.3",
  supersedes: { file: "golden-v1.2.json", version: "1.2", corpusHash: v12.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: v12.corpusHash,
  corpus: v12.corpus,
  amendment: {
    spec: "CLASS I CURE (Oct 29, 2026) — executing QA's adjudication of the first scored run under Eric's FIX order: the 33 stratum-A chat cases whose user message withheld the question it asked about are completed with their referent. Each amended message is the generic ask followed by the question itself (stem + options as the bank item prints them), read at authoring time from the bank item the case's own pinned chunk (q:<questionId>) identifies, with the bank key asserted equal to the case's gold answerText per case. MESSAGE FIELDS ONLY: no expected, pins, bankHash, heldOut, stratum, or corpusHash field changes anywhere; every other case is carried byte-identical. A-033's gold-text conform (Class III) and Class II's explain fork are the golden owner's separate acts and are NOT in this amendment.",
    changes: "33 cases amended (all stratum A · kind chat · nightly): A-002 · A-004 · A-008 · A-010 · A-012 · A-014 · A-016 · A-020 · A-022 · A-024 · A-026 · A-028 · A-030 · A-032 · A-034 · A-036 · A-038 · A-040 · A-042 · A-044 · A-046 · A-048 · A-050 · A-052 · A-054 · A-056 · A-058 · A-060 · A-062 · A-066 · A-068 · A-070 · A-072. The full old-message → new-message delta is in authoring-log-v1.3.json.",
    priorAmendment: v12.amendment,
  },
  counts: v12.counts,
  cases,
};

writeJson(GOLDEN_V13_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.3.json"), log);

// Post-write frozen-prior proof: v1.2 must still hash to the record.
const v12ShaAfter = createHash("sha256").update(readFileSync(GOLDEN_V12_PATH)).digest("hex");
if (v12ShaAfter !== V12_SHA_OF_RECORD) {
  throw new Error(`golden-v1.2.json moved during the act (${v12ShaAfter}) — frozen-prior discipline broken`);
}
const v13Sha = createHash("sha256").update(readFileSync(GOLDEN_V13_PATH)).digest("hex");
console.log("golden v1.3 written: golden-v1.3.json");
console.log(`sha256: ${v13Sha}`);
console.log(`Class I messages completed: ${log.delta.length}/33 · other cases carried byte-identical: ${log.carriedUnchanged}/177 · total ${cases.length}`);
console.log(`corpusHash: ${golden.corpusHash} (unmoved) · golden-v1.2.json sha after: ${v12ShaAfter} (frozen, unchanged)`);
