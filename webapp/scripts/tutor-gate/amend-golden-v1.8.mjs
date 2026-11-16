#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.8 authoring amendment (THE POST-ff2
 * RE-STAMP, Oct 30, 2026; charge: the App home — the ff2-047 + ff2-097
 * re-key cures' install (2026-10-31T03:58Z, on the chair's release
 * after Run 21 completed) moved the live corpus 34cbd687… →
 * 00efb626… under golden v1.7's stamps; the chair's re-pin census
 * follows the install before any further scored run).
 *
 *   node scripts/tutor-gate/amend-golden-v1.8.mjs
 *
 * THE CENSUS (App, this act; full table in files/Golden v1.7 -
 * Post-ff2 Re-Pin Census - 2026-10-30.md): the install changed
 * EXACTLY TWO chunks in the corpus — q:ff2-047 (the LCAN re-key) and
 * q:ff2-097 (the location-first MAYDAY conform) — both MATERIAL in
 * content (stem/keyed-answer text + citation), both changed under
 * Eric's Oct 27, 2026 book-governs ruling (the cure of record:
 * files/ff2-047 + ff2-097 - Re-Key Cures - Build Record -
 * 2026-10-30.md). NEITHER chunk is a golden case: verified by census
 * — zero pins reference either chunkId, no case carries either as
 * its questionId, and the raw golden-v1.7.json text contains zero
 * occurrences of "ff2-047" or "ff2-097". The ff2 adjudication is
 * therefore the ff1-112 form: the install's cause touches no case's
 * pins or expectations; there is nothing to conform. Every question
 * pin in v1.7 (all q: pins across 210 cases) still stamps the live
 * chunk's hash — STALE QUESTION PINS: 0, asserted in-script per pin.
 * The material-by-ruling set inside the gold is EMPTY because the
 * ruled items are not in the gold.
 *
 * THE ACT: no pin moves, no case moves (deep-equality of cases
 * asserted in-script). The version's top-level corpusHash re-stamps
 * 34cbd687… → 00efb626… so the gold again stamps the live corpus of
 * record — the same re-stamp limb v1.7's amendment performed for its
 * corpus. Per-case corpusHash provenance stamps are left untouched,
 * as v1.7 left them.
 *
 * NOT IN THIS ACT: the 32 stale CERT pins (runtime-synthesized from
 * lib/certs.ts — outside the ff2 install's write set; the stale cert
 * set post-install is byte-identical to the pre-install census set,
 * so the install caused none of it). They remain the named residue
 * of the v1.7 census §6, cause unadjudicated, NOT re-pinned here.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.7.json is READ, never written — the prior version stays
 * frozen; this script asserts the input file's sha256 is the v1.7
 * of record (acd65720…) before amending and re-hashes it after the
 * write. Output is golden-v1.8.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.8.json. The gate-lib
 * ACTIVE pointer moves LAST, separately, after this file is verified
 * readable (QA's version-landing lesson, Run 21's stop). No
 * production file is touched; no provider is called; this script
 * fires no run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V17_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V18_PATH = join(GATE_DIR, "golden-v1.8.json");
const V17_SHA_OF_RECORD = "acd65720af39cfd7331ab848d0db51e12b9713bf385d2e16c277427f428930b4";
const LIVE_CORPUS_OF_RECORD = "00efb626514b01401e0e497bb4dc1e1c773d13722ed2c51a67da13fd10a0fbd8";
const OLD_CORPUS_SHA_OF_RECORD = "34cbd687631b1dd6b0c9f5c816da51732b07773c65d1ea1764fa202a348d57bb";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-FF1112CURE-2026-10-30.json",
);
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.7 of record.
const v17Bytes = readFileSync(GOLDEN_V17_PATH);
if (sha256(v17Bytes) !== V17_SHA_OF_RECORD) {
  throw new Error(`golden-v1.7.json sha is ${sha256(v17Bytes)} — not the v1.7 of record; refusing to amend a moved prior`);
}
const v17 = readJson(GOLDEN_V17_PATH, null);
if (!v17) throw new Error("golden-v1.7.json missing — nothing to amend");
if (v17.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.7's stamp is not the pre-ff2 corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the ff2-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the ff2-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-ff2 corpus witness is not the 34cbd687… artifact of record; refusing");
}
const oldCorpus = JSON.parse(oldCorpusBytes.toString("utf8"));
const chunksOf = (c) => c.chunks ?? c;
const liveById = new Map(chunksOf(liveCorpus).map((c) => [c.id, c]));
const oldById = new Map(chunksOf(oldCorpus).map((c) => [c.id, c]));
if (liveById.size !== oldById.size) throw new Error("chunk count moved across the install; refusing");
const chunkHashOf = (c) => c.bankHash ?? sha256(Buffer.from(c.text ?? "", "utf8"));
const delta = [];
for (const [id, now] of liveById) {
  const before = oldById.get(id);
  if (!before || chunkHashOf(before) !== chunkHashOf(now)) delta.push(id);
}
if (JSON.stringify(delta.sort()) !== JSON.stringify(["q:ff2-047", "q:ff2-097"])) {
  throw new Error(`install chunk delta is ${JSON.stringify(delta)} — not exactly the two ff2 cure chunks; refusing`);
}

// The ff2 adjudication, asserted: neither cured chunk is a golden case.
for (const kase of v17.cases) {
  if (kase.questionId === "ff2-047" || kase.questionId === "ff2-097") {
    throw new Error(`${kase.id}: a cured ff2 item IS a golden case — material-by-ruling conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (pin.chunkId === "q:ff2-047" || pin.chunkId === "q:ff2-097") {
      throw new Error(`${kase.id}/${pin.chunkId}: a cured ff2 chunk IS pinned — material-by-ruling conform is owed, outside this act; refusing`);
    }
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v17.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-ff2 corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

const log = {
  act: "golden v1.8 — the post-ff2 re-stamp (App home, Oct 30, 2026; chair's re-pin census after the ff2-047 + ff2-097 install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.7.json", sha256: V17_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v17.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the ff2 install changed exactly 2 chunks (q:ff2-047 · q:ff2-097) of 819, asserted in-script against the pre-install witness. Both are material content changes under Eric's Oct 27, 2026 book-governs ruling (the cure of record), and neither is a golden case — zero pins, zero questionId references, zero raw-text occurrences in golden-v1.7.json (asserted in-script for pins/questionId). Stale question pins against the post-ff2 corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY.`,
  "NOT re-pinned in this act: 32 cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the ff2 install's write set; the post-install stale cert set is identical to the pre-install census set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.",
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (34cbd687… → 00efb626…).",
);

const golden = {
  version: "1.8",
  supersedes: { file: "golden-v1.7.json", version: "1.7", corpusHash: v17.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v17.corpus,
  amendment: {
    spec: "THE POST-ff2 RE-STAMP (Oct 30, 2026) — the chair's re-pin census following the ff2-047 + ff2-097 re-key install, executed at the App home, QA verifying on landing. The install (2026-10-31T03:58Z) moved the live corpus 34cbd687… → 00efb626… by changing exactly two chunks — the two cured items — under Eric's Oct 27, 2026 book-governs ruling. The census behind this act (files/Golden v1.7 - Post-ff2 Re-Pin Census - 2026-10-30.md) proves by content comparison: neither cured chunk is a golden case (zero pins · zero questionId references · zero raw-text occurrences in golden-v1.7.json), every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the 32 stale cert pins (runtime-synthesized from lib/certs.ts; the post-install stale cert set is identical to the pre-install census set — the install caused none of it; cause unadjudicated, named as their own item in the census record) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: 34cbd687… → 00efb626…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.8.json.",
    priorAmendment: v17.amendment,
  },
  counts: v17.counts,
  cases: v17.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v17.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v17.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V18_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.8.json"), log);

// Post-write frozen-prior proof: v1.7 must still hash to the record.
const v17ShaAfter = sha256(readFileSync(GOLDEN_V17_PATH));
if (v17ShaAfter !== V17_SHA_OF_RECORD) {
  throw new Error(`golden-v1.7.json moved during the act (${v17ShaAfter}) — frozen-prior discipline broken`);
}
const v18Sha = sha256(readFileSync(GOLDEN_V18_PATH));
console.log("golden v1.8 written: golden-v1.8.json");
console.log(`sha256: ${v18Sha}`);
console.log(`re-stamp: corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${nowHash.slice(0, 8)}… · pins moved 0 · cases carried identical ${golden.cases.length}/${v17.cases.length}`);
console.log(`golden-v1.7.json sha after: ${v17ShaAfter} (frozen, unchanged)`);
