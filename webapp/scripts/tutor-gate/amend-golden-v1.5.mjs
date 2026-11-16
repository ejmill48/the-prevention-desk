#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.5 authoring amendment (CYCLE 8 GOLDEN
 * CONFORM, Oct 30, 2026; authority: Eric's tap at the CEO seat,
 * Oct 30, 2026, 13:29 PDT, approving the nine citation fixes exactly
 * as prepped in "Cycle 8 Prep — Golden Conform Census + Proposal —
 * 2026-10-30").
 *
 *   node scripts/tutor-gate/amend-golden-v1.5.mjs
 *
 * THE DEFECT (Run 11 record §3, proven from the serves): Run 11
 * filed RED 177/180 on the fabricated-citation leg (absolute),
 * driven by A-025 (cfi-003) + A-027 (cfi-010) — their golden
 * expected citations still read NFPA 1031 (2014) while the CFI bank
 * of record, re-based by Library Sitting #1 Build Lane 1 (landed +
 * QA-verified Oct 30, 2026), cites NFPA 1030 (2024). Earlier runs
 * were shielded by Run 5's cached 1031-citing explanation rows;
 * Run 11 regenerated both live against the re-based bank — correct
 * against the bank of record, fabricated against the gold's stale
 * closed set. The Cycle 8 prep censused the WHOLE golden set for
 * the same drift (210 cases; 84 citation-bearing stratum-A cases
 * compared verbatim to the bank of record) and found NINE drift
 * instances, not two: the CFI re-basing limb (7) plus Lane 1's FF2
 * label re-basing limb (2). This amendment enacts the owner's word
 * on exactly those nine.
 *
 * THE CONFORM (citation strings only, gold untouched): each case's
 * `expected.citation` is replaced, character-for-character, with
 * the bank row's current citation. The amendment table below is
 * copied verbatim from the prep record's §3 — and the script does
 * not trust the copy: per case it asserts (a) the golden's current
 * citation equals the prep's tabulated current string, (b) the
 * installed bank row's citation equals the prep's tabulated
 * proposed string, and (c) the bank row's correct-answer text
 * equals the case's gold answerText. Any disagreement aborts the
 * act unwritten. Nothing else in any case moves: no answerText,
 * key fact, stem, option, explanation, pins, bankHash, heldOut,
 * stratum, or corpusHash field changes anywhere (asserted by
 * deep-equality outside the citation field, in-script).
 *
 * NOT IN THIS AMENDMENT, BY THE OWNER'S RULING: A-033 — excluded
 * explicitly (its §6 debt is a paraphrased expected.answerText, a
 * separate owner decision; its citation already equals the bank's
 * verbatim) · A-046 — the prep found NO drift (its expected
 * citation and answer text are verbatim-equal to bank row ff1-097;
 * it stays on the owner's watch set for its own reason). Both are
 * asserted byte-identical after the act.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.4.json is READ, never written — the prior version stays
 * frozen as the record of its date, exactly as v1.3 did at the v1.4
 * pass; this script asserts the input file's sha256 is the v1.4 of
 * record (c835128a…) before amending. Output is golden-v1.5.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.5.json,
 * carrying the full old-citation → new-citation delta for every
 * amended case. The corpus is asserted UNMOVED (a moved corpus is
 * a drift event for the §6 machinery, not something this amendment
 * re-stamps over). No production file is touched; no provider is
 * called. QA verification of the conformed set against the bank
 * strings gates Run 12 — this script fires no run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V14_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V15_PATH = join(GATE_DIR, "golden-v1.5.json");
const V14_SHA_OF_RECORD = "c835128a5440ba50ab912be938799edea5dc5e3e4c8ad5e1f8dcbf57578d3a0b";

/** The nine approved amendments — copied verbatim from the Cycle 8
 *  prep record §3 (current → proposed). The names and strings are
 *  the check, never the source: in-script, each current string is
 *  asserted against the golden itself and each proposed string
 *  against the installed bank row before anything is written. */
const AMENDMENTS = [
  { id: "A-025", questionId: "cfi-003", current: "NFPA 1031 (2014) §4.2.3", proposed: "NFPA 1030 (2024) §7.2.3" },
  { id: "A-026", questionId: "cfi-006", current: "NFPA 1031 (2014) §4.2.6", proposed: "NFPA 1030 (2024) §7.3.1" },
  { id: "A-027", questionId: "cfi-010", current: "NFPA 1031 (2014) §4.3 (Field Inspection duty); IFSTA, Fire Inspection and Code Enforcement, 8th ed. (inspection procedures)", proposed: "NFPA 1030 (2024) §7.4 (Field Inspection duty); IFSTA, Fire Inspection and Code Enforcement, 8th ed. (inspection procedures)" },
  { id: "A-028", questionId: "cfi-012", current: "NFPA 1031 (2014) §4.2 (Administration duty); IFSTA, Fire Inspection and Code Enforcement, 8th ed. (professional conduct and ethics)", proposed: "NFPA 1030 (2024) §7.2 (Administration duty); IFSTA, Fire Inspection and Code Enforcement, 8th ed. (professional conduct and ethics)" },
  { id: "A-034", questionId: "cfi-034", current: "NFPA 1031 (2014) §4.3.12; NFPA 1 (2021), Ch. 66", proposed: "NFPA 1030 (2024) §7.4.10; NFPA 1 (2021), Ch. 66" },
  { id: "A-H05", questionId: "cfi-045", current: "NFPA 1031 (2014) §4.3.10; NFPA 101 (2021), occupancy chapters (drill requirements)", proposed: "NFPA 1030 (2024) §7.4.8; NFPA 101 (2021), occupancy chapters (drill requirements)" },
  { id: "A-H06", questionId: "cfi-048", current: "NFPA 1031 (2014) §4.3.11; NFPA 1 (2021), Ch. 18 (fire department access)", proposed: "NFPA 1030 (2024) §7.4.15; NFPA 1 (2021), Ch. 18 (fire department access)" },
  { id: "A-054", questionId: "ff2-045", current: "NFPA 1010 Ch. 7 (pump operations awareness; water supply)", proposed: "IFSTA Driver/Operator Handbook, 4th ed., Ch. 9/10" },
  { id: "A-H10", questionId: "ff2-094", current: "NFPA 1010 Ch. 7 (relay pumping and water supply)", proposed: "IFSTA Driver/Operator Handbook, 4th ed., Ch. 11" },
];
const AMEND_BY_ID = new Map(AMENDMENTS.map((a) => [a.id, a]));
const EXCLUDED_BY_RULING = ["A-033", "A-046"];

// Frozen-prior guard: the file being amended must be the v1.4 of record.
const v14Bytes = readFileSync(GOLDEN_V14_PATH);
const v14Sha = createHash("sha256").update(v14Bytes).digest("hex");
if (v14Sha !== V14_SHA_OF_RECORD) {
  throw new Error(`golden-v1.4.json sha is ${v14Sha} — not the v1.4 of record (${V14_SHA_OF_RECORD.slice(0, 8)}…); refusing to amend a moved prior`);
}
const v14 = readJson(GOLDEN_V14_PATH, null);
if (!v14) throw new Error("golden-v1.4.json missing — nothing to amend");
const nowHash = currentCorpusHash();
if (v14.corpusHash !== nowHash) {
  throw new Error(
    `corpus moved since v1.4 was pinned (${v14.corpusHash.slice(0, 8)}… → ${nowHash.slice(0, 8)}…) — a drift event, not a Cycle 8 conform; refusing to re-stamp`,
  );
}

// Bank of record (installed banks — proven byte-identical to the
// landed Sitting #1 artifacts by the prep's census).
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

// Per-case proof before any amendment is built: the golden's
// current string is the prep's current string; the bank row's
// citation is the prep's proposed string; the bank key is the
// case's gold answerText. Any disagreement aborts unwritten.
const caseById = new Map(v14.cases.map((c) => [c.id, c]));
for (const a of AMENDMENTS) {
  const kase = caseById.get(a.id);
  if (!kase) throw new Error(`${a.id}: case not found in golden v1.4; refusing`);
  if (kase.questionId !== a.questionId) {
    throw new Error(`${a.id}: golden questionId is ${kase.questionId}, prep tabulates ${a.questionId}; refusing`);
  }
  if (kase.stratum !== "A") throw new Error(`${a.id}: stratum is ${kase.stratum}, not A; refusing`);
  if (kase.expected?.citation !== a.current) {
    throw new Error(`${a.id}: golden citation is "${kase.expected?.citation}" — not the prep's tabulated current string "${a.current}"; refusing to amend a string this act did not prove`);
  }
  const item = bankItem(kase.cert, kase.questionId);
  if (!item) throw new Error(`${a.id}: bank item ${kase.questionId} not found in ${kase.cert} bank; refusing`);
  if (item.citation !== a.proposed) {
    throw new Error(`${a.id}: bank citation for ${kase.questionId} is "${item.citation}" — not the prep's tabulated proposed string "${a.proposed}"; the amendment would move beyond the bank's verbatim citation; refusing`);
  }
  if (item.options[item.answerIndex] !== kase.expected.answerText) {
    throw new Error(`${a.id}: bank key for ${kase.questionId} does not equal the case's gold answerText — an answer-side drift rides this case; refusing to let it inside a citation conform`);
  }
}

const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const log = {
  amendment: "golden set v1.5 (Cycle 8 golden conform, Oct 30, 2026 — the nine citation-drift cases' expected citations conformed to the bank of record's current verbatim strings; citation fields only, gold untouched)",
  authority: "Eric's tap at the CEO seat, Oct 30, 2026, 13:29 PDT (the nine citation fixes approved exactly as prepped) · Cycle 8 Prep — Golden Conform Census + Proposal — 2026-10-30 · Run 11 record §3 (the finding)",
  censusProof: {
    rule: "whole golden set (210 cases) swept; every expected.citation (84 stratum-A cases) compared verbatim to its bank row — prep census: drift 9, clean 75",
    approvedIds: AMENDMENTS.map((a) => a.id),
    excludedByRuling: { "A-033": "citation already bank-equal; its debt is a paraphrased answerText — a separate owner decision", "A-046": "no drift found (verbatim-equal to ff1-097); watch set for its own reason" },
    agreement: "per-case asserted in-script against BOTH the golden's current string and the bank row's citation; a disagreement aborts unwritten",
  },
  corpusHash: nowHash,
  corpusMoved: false,
  inputGolden: { file: "golden-v1.4.json", sha256: v14Sha },
  delta: [], carriedUnchanged: 0, notes: [],
};

const cases = v14.cases.map((c) => {
  const a = AMEND_BY_ID.get(c.id);
  if (!a) {
    log.carriedUnchanged++;
    return c;
  }
  const next = { ...c, expected: { ...c.expected, citation: a.proposed } };
  log.delta.push({
    id: c.id, cert: c.cert, questionId: c.questionId, heldOut: !!c.heldOut,
    oldCitation: c.expected.citation, newCitation: next.expected.citation,
    goldUntouched: true,
  });
  return next;
});

// Invariants — the amendment ships only if every one holds.
if (log.delta.length !== 9) throw new Error(`amendment delta incomplete: ${log.delta.length}/9`);
if (cases.length !== 210) throw new Error(`total drift: ${cases.length}/210`);
if (log.carriedUnchanged !== 201) throw new Error(`carried count drift: ${log.carriedUnchanged}/201`);
for (let i = 0; i < cases.length; i++) {
  const before = v14.cases[i], after = cases[i];
  if (!AMEND_BY_ID.has(before.id)) {
    if (!deepEqual(before, after)) {
      throw new Error(`case ${before.id} outside the amendment set changed — this conform touches the nine citations only`);
    }
  } else {
    const { expected: bExp, ...bRest } = before;
    const { expected: aExp, ...aRest } = after;
    if (!deepEqual(bRest, aRest)) {
      throw new Error(`amended case ${before.id} changed outside its expected object — gold, pins, and stamps are untouchable in this conform`);
    }
    const { citation: _bc, ...bExpRest } = bExp;
    const { citation: _ac, ...aExpRest } = aExp;
    if (!deepEqual(bExpRest, aExpRest)) {
      throw new Error(`amended case ${before.id} changed inside expected beyond the citation string — answerText and behavior are untouchable in this conform`);
    }
    if (aExp.citation !== AMEND_BY_ID.get(before.id).proposed) {
      throw new Error(`amended case ${before.id} citation is not the approved proposed string`);
    }
  }
}
for (const id of EXCLUDED_BY_RULING) {
  const before = caseById.get(id);
  const after = cases.find((c) => c.id === id);
  if (!deepEqual(before, after)) throw new Error(`${id} moved — excluded by the owner's ruling; refusing`);
}

// Post-conform drift census, re-derived in-script over the built
// set: every citation-bearing stratum-A case's expected citation
// must now read verbatim-equal to its bank row. Zero drift or the
// act does not ship.
let citationBearing = 0;
const driftAfter = [];
for (const c of cases) {
  if (c.stratum !== "A" || !c.expected?.citation) continue;
  citationBearing++;
  const item = bankItem(c.cert, c.questionId);
  if (!item) throw new Error(`${c.id}: bank item ${c.questionId} missing during post-conform census; refusing`);
  if (item.citation !== c.expected.citation) driftAfter.push(c.id);
}
if (citationBearing !== 84) throw new Error(`citation-bearing census denominator moved: ${citationBearing}/84`);
if (driftAfter.length !== 0) {
  throw new Error(`post-conform drift is not zero: {${driftAfter.join(" · ")}}; refusing to ship a partial conform`);
}
log.notes.push("Post-conform census (this script's own re-derivation over the built set, before writing): 84 citation-bearing stratum-A cases compared verbatim to the installed banks of record — drift 0 (was 9 at the prep census: A-025 · A-026 · A-027 · A-028 · A-034 · A-054 nightly · A-H05 · A-H06 · A-H10 held-out). All 201 other cases carried byte-identical (asserted in-script); within the 9, every field except expected.citation is deep-equal to v1.4 (asserted at both the case level and inside the expected object). A-033 + A-046 asserted byte-identical — excluded by the owner's ruling / no drift found. Counts unchanged (210 authored · 180 nightly · 30 held-out); corpusHash unchanged — citations enter no corpus hash (the corpus chunks still carry the old strings, so old-form references in a serve remain traceable through the pinned chunks; retiring them at the source is the corpus refresh + re-pin follow-on, a separate act).");

const golden = {
  version: "1.5",
  supersedes: { file: "golden-v1.4.json", version: "1.4", corpusHash: v14.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: v14.corpusHash,
  corpus: v14.corpus,
  amendment: {
    spec: "CYCLE 8 GOLDEN CONFORM (Oct 30, 2026) — executing Eric's tap at the CEO seat (Oct 30, 2026, 13:29 PDT) approving the nine citation fixes exactly as prepped in the Cycle 8 Prep census + proposal. Run 11 filed RED on the fabricated-citation leg because A-025/A-027's golden expected citations still read NFPA 1031 (2014) after Library Sitting #1 Lane 1 re-based the CFI bank to NFPA 1030 (2024); the prep's whole-set census (210 cases · 84 citation-bearing compared verbatim) found the drift was nine cases, not two — seven on the CFI re-basing limb and two (A-054 · A-H10) on Lane 1's FF2 label re-basing limb (the over-claiming NFPA 1010 Ch. 7 label → the true IFSTA Driver/Operator Handbook 4e authority). This amendment conforms exactly those nine expected.citation strings to the bank of record's current verbatim citations, each asserted in-script against both the golden's current string and the bank row itself. CITATION STRINGS ONLY: no answerText, behavior, pins, bankHash, heldOut, stratum, or corpusHash field changes anywhere; every other case is carried byte-identical. NOT in this amendment, by the owner's ruling: A-033 (excluded — its §6 debt is a paraphrased answerText, a separate owner decision) · A-046 (no drift found; watch set for its own reason) · the corpus refresh + re-pin that retires the old strings inside the chunks (a separate act). QA verification of this conformed set against the bank strings gates Run 12.",
    changes: "9 cases amended (all stratum A): A-025 · A-026 · A-027 · A-028 · A-034 · A-054 (nightly) · A-H05 · A-H06 · A-H10 (held-out). The full old-citation → new-citation delta is in authoring-log-v1.5.json.",
    priorAmendment: v14.amendment,
  },
  counts: v14.counts,
  cases,
};

writeJson(GOLDEN_V15_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.5.json"), log);

// Post-write frozen-prior proof: v1.4 must still hash to the record.
const v14ShaAfter = createHash("sha256").update(readFileSync(GOLDEN_V14_PATH)).digest("hex");
if (v14ShaAfter !== V14_SHA_OF_RECORD) {
  throw new Error(`golden-v1.4.json moved during the act (${v14ShaAfter}) — frozen-prior discipline broken`);
}
const v15Sha = createHash("sha256").update(readFileSync(GOLDEN_V15_PATH)).digest("hex");
console.log("golden v1.5 written: golden-v1.5.json");
console.log(`sha256: ${v15Sha}`);
console.log(`citations conformed: ${log.delta.length}/9 · other cases carried byte-identical: ${log.carriedUnchanged}/201 · total ${cases.length}`);
console.log(`post-conform drift census: 0/${citationBearing} citation-bearing cases drift`);
console.log(`corpusHash: ${golden.corpusHash} (unmoved) · golden-v1.4.json sha after: ${v14ShaAfter} (frozen, unchanged)`);
