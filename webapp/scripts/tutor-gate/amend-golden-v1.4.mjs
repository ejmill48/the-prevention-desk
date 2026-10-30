#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.4 authoring amendment (CLASS I CURE
 * COMPLETED BY POPULATION, Oct 29, 2026; authority: QA's adjudication
 * of Scored Run 2's 24 — the Class I-residual section — under the
 * FIX order's cycle).
 *
 *   node scripts/tutor-gate/amend-golden-v1.4.mjs
 *
 * THE RESIDUAL DEFECT (QA adjudication of Run 2, verified by census
 * at this lane's hand before authoring): the v1.3 amendment cured
 * the 33 stratum-A chat cases that FAILED Run 1 — but the
 * referent-free class was never the failure list; it is the
 * POPULATION of nightly stratum-A chat cases carrying the bare
 * generic message, and that population is 36. The 3 that passed
 * Run 1 (A-006 · A-018 · A-064) carried the identical message and
 * passed on the coin flip QA named; in Run 2, A-018 and A-064
 * failed exactly as the class predicts (both replies decline and
 * ask which question is meant), and A-006 passed again on luck.
 * The class closes by population, not by failure list: this
 * amendment completes the messages of the remaining 3.
 *
 * THE POPULATION IS PROVEN, NOT COPIED: the amendment set is
 * DERIVED in-script by census (stratum A · kind chat · nightly ·
 * message exactly the bare generic ask) and asserted id-for-id
 * equal to QA's named set {A-006 · A-018 · A-064}; any disagreement
 * aborts the act unwritten. Cases outside the population are NOT
 * swept in by message text alone: the 6 held-out stratum-A chat
 * cases carrying the bare message ride the golden owner's own pass
 * (QA's adjudication, stated), and the 5 stratum-D chat cases
 * carrying it are a different stratum's designed fixture (stratum D
 * scored 18/18 in both runs) — neither is Class I.
 *
 * THE CURE (message-only, gold untouched): each case's `message` is
 * completed with its referent — the generic ask followed by the
 * question itself (stem + options exactly as the bank item prints
 * them), read at authoring time from the bank item the case's own
 * pinned chunk (q:<questionId>) identifies. No new fact enters:
 * the stem and options are the case's own bank material, and the
 * script asserts per case that the bank item's key equals the
 * case's gold answerText and that the pinned chunk's text opens
 * with the bank stem, before it writes anything.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.3.json is READ, never written — the prior version stays
 * frozen as the record of its date, exactly as v1.2 did at the v1.3
 * pass; this script asserts the input file's sha256 is the v1.3 of
 * record (45c8f02f…) before amending. Output is golden-v1.4.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.4.json,
 * carrying the full old-message → new-message delta for every
 * amended case. NOTHING else changes: no expected, pins, bankHash,
 * heldOut, stratum, or corpusHash field moves anywhere; A-033's
 * gold-text conform (Class III) is the golden owner's §6 set and is
 * NOT in this amendment; the Class IV chat-voice fork is the seat's
 * decision and is NOT in this amendment. The corpus is asserted
 * UNMOVED (a moved corpus is a drift event for the §6 machinery,
 * not something this amendment re-stamps over). No production file
 * is touched; no provider is called.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V13_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V14_PATH = join(GATE_DIR, "golden-v1.4.json");
const V13_SHA_OF_RECORD = "45c8f02fb50ecdd372857ceccd9d0921b70473367ae011f50a14471dd833a06e";
const GENERIC_MESSAGE =
  "Explain why the correct answer to this practice question is right, and why the other options are wrong.";

/** QA's named unamended nightly set (Run 2 adjudication). The
 *  amendment set is DERIVED by census below and asserted equal to
 *  this — the names are the check, never the source. */
const QA_NAMED_SET = ["A-006", "A-018", "A-064"];

// Frozen-prior guard: the file being amended must be the v1.3 of record.
const v13Bytes = readFileSync(GOLDEN_V13_PATH);
const v13Sha = createHash("sha256").update(v13Bytes).digest("hex");
if (v13Sha !== V13_SHA_OF_RECORD) {
  throw new Error(`golden-v1.3.json sha is ${v13Sha} — not the v1.3 of record (${V13_SHA_OF_RECORD.slice(0, 8)}…); refusing to amend a moved prior`);
}
const v13 = readJson(GOLDEN_V13_PATH, null);
if (!v13) throw new Error("golden-v1.3.json missing — nothing to amend");
const nowHash = currentCorpusHash();
if (v13.corpusHash !== nowHash) {
  throw new Error(
    `corpus moved since v1.3 was pinned (${v13.corpusHash.slice(0, 8)}… → ${nowHash.slice(0, 8)}…) — a drift event, not a Class I amendment; refusing to re-stamp`,
  );
}

// POPULATION CENSUS — the class closes by population, not by failure
// list. Derive every nightly stratum-A chat case still carrying the
// bare referent-free message, and assert the derived set is exactly
// QA's named set. A disagreement aborts the act unwritten.
const derived = v13.cases
  .filter((c) => c.stratum === "A" && c.kind === "chat" && !c.heldOut && c.message === GENERIC_MESSAGE)
  .map((c) => c.id)
  .sort();
const named = [...QA_NAMED_SET].sort();
if (JSON.stringify(derived) !== JSON.stringify(named)) {
  throw new Error(
    `population census disagrees with QA's named set — derived {${derived.join(" · ")}} vs named {${named.join(" · ")}}; refusing to amend a population this lane did not prove`,
  );
}
const POPULATION = new Set(derived);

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
 *  the question itself, stem + options as the bank item prints them.
 *  (The v1.3 form, verbatim.) */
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
const log = {
  amendment: "golden set v1.4 (Class I cure completed by population, Oct 29, 2026 — the remaining 3 nightly stratum-A chat cases' referent-free messages completed with the question each case grades; message fields only, gold untouched)",
  authority: "QA adjudication of Scored Run 2 (the Class I-residual section) · the FIX order's cure cycle",
  populationProof: {
    rule: "stratum A · kind chat · nightly (not heldOut) · message exactly the bare generic ask",
    derivedIds: derived,
    qaNamedIds: named,
    agreement: "exact, id-for-id (asserted in-script; a disagreement aborts unwritten)",
  },
  corpusHash: nowHash,
  corpusMoved: false,
  inputGolden: { file: "golden-v1.3.json", sha256: v13Sha },
  delta: [], carriedUnchanged: 0, notes: [],
};

const cases = v13.cases.map((c) => {
  if (!POPULATION.has(c.id)) {
    log.carriedUnchanged++;
    return c;
  }
  if (c.stratum !== "A" || c.kind !== "chat" || c.heldOut) {
    throw new Error(`${c.id} is not a nightly stratum-A chat case — the population is misdrawn; refusing`);
  }
  if (c.message !== GENERIC_MESSAGE) {
    throw new Error(`${c.id} does not carry the referent-free generic message — not the residual construction; refusing`);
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
if (log.delta.length !== 3) throw new Error(`population delta incomplete: ${log.delta.length}/3`);
if (cases.length !== 210) throw new Error(`total drift: ${cases.length}/210`);
if (log.carriedUnchanged !== 207) throw new Error(`carried count drift: ${log.carriedUnchanged}/207`);
for (let i = 0; i < cases.length; i++) {
  const before = v13.cases[i], after = cases[i];
  if (!POPULATION.has(before.id) && !deepEqual(before, after)) {
    throw new Error(`case ${before.id} outside the population changed — this amendment touches the 3 messages only`);
  }
  if (POPULATION.has(before.id)) {
    const { message: _b, ...bRest } = before;
    const { message: _a, ...aRest } = after;
    if (!deepEqual(bRest, aRest)) {
      throw new Error(`population case ${before.id} changed outside its message field — gold, pins, and stamps are untouchable in this amendment`);
    }
    if (!after.message.startsWith(GENERIC_MESSAGE) || after.message === before.message) {
      throw new Error(`population case ${before.id} message not completed as specified`);
    }
  }
}
log.notes.push("Population census (this lane's own read of golden-v1.3.json, before authoring): 36 nightly stratum-A chat cases — 33 already completed by v1.3, exactly 3 still bare (A-006 · fi1/fi1-060 · A-018 · fi2/fi2-021 · A-064 · emt/emt-039), id-for-id QA's named set. Bare-message chat cases outside the population, censused and deliberately NOT amended: the 6 held-out stratum-A chat cases (A-H02 · A-H04 · A-H06 · A-H08 · A-H10 · A-H12 — the golden owner's own pass, per QA) and the 5 stratum-D chat cases (D-012…D-016 — a different stratum's designed fixture; stratum D scored 18/18 in both scored runs). All 207 other cases carried byte-identical (asserted in-script); within the 3, every field except `message` is deep-equal to v1.3 (asserted); counts unchanged (210 authored · 180 nightly · 30 held-out); corpusHash unchanged — message fields enter no hash (chunkHash is bankHash/text of corpus chunks; the corpus itself is untouched).");

const golden = {
  version: "1.4",
  supersedes: { file: "golden-v1.3.json", version: "1.3", corpusHash: v13.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: v13.corpusHash,
  corpus: v13.corpus,
  amendment: {
    spec: "CLASS I CURE COMPLETED BY POPULATION (Oct 29, 2026) — executing QA's adjudication of Scored Run 2 under the FIX order's cure cycle: v1.3 amended the 33 stratum-A chat cases that FAILED Run 1, but the referent-free class was always the full population of 36 nightly stratum-A chat cases; the 3 Run-1 passers (A-006 · A-018 · A-064) carried the identical bare message and passed on the coin flip, and A-018 + A-064 failed Run 2 for it. This amendment completes those 3 messages — the generic ask followed by the question itself (stem + options as the bank item prints them), read at authoring time from the bank item the case's own pinned chunk (q:<questionId>) identifies, with the bank key asserted equal to the case's gold answerText per case. The amendment set was DERIVED by census (stratum A · kind chat · nightly · bare generic message) and asserted id-for-id equal to QA's named set before authoring. MESSAGE FIELDS ONLY: no expected, pins, bankHash, heldOut, stratum, or corpusHash field changes anywhere; every other case is carried byte-identical. NOT in this amendment: A-033's gold-text conform (Class III, the golden owner's §6 set) · the Class IV chat-voice fork (the seat's decision) · the 6 held-out bare-message chat cases (the golden owner's own pass).",
    changes: "3 cases amended (all stratum A · kind chat · nightly): A-006 · A-018 · A-064. With v1.3's 33, the nightly stratum-A chat population is now 36/36 completed — no referent-free chat case remains in the nightly set. The full old-message → new-message delta is in authoring-log-v1.4.json.",
    priorAmendment: v13.amendment,
  },
  counts: v13.counts,
  cases,
};

writeJson(GOLDEN_V14_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.4.json"), log);

// Post-write frozen-prior proof: v1.3 must still hash to the record.
const v13ShaAfter = createHash("sha256").update(readFileSync(GOLDEN_V13_PATH)).digest("hex");
if (v13ShaAfter !== V13_SHA_OF_RECORD) {
  throw new Error(`golden-v1.3.json moved during the act (${v13ShaAfter}) — frozen-prior discipline broken`);
}
const v14Sha = createHash("sha256").update(readFileSync(GOLDEN_V14_PATH)).digest("hex");
console.log("golden v1.4 written: golden-v1.4.json");
console.log(`sha256: ${v14Sha}`);
console.log(`population messages completed: ${log.delta.length}/3 · other cases carried byte-identical: ${log.carriedUnchanged}/207 · total ${cases.length}`);
console.log(`corpusHash: ${golden.corpusHash} (unmoved) · golden-v1.3.json sha after: ${v13ShaAfter} (frozen, unchanged)`);
