#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.9 authoring amendment (THE POST-WHY-
 * REWRITE RE-STAMP, Oct 31, 2026; charge: the App home — the fi2-002 ·
 * fi2-010 · fi2-016 explanation-only WHY rewrites, each PASSED AS
 * DRAFTED by Eric at the CEO seat (Oct 31, 2026, 07:36–07:40 PDT)
 * from R&I's drafts of record (files/First Impression - Sample WHY
 * Rewrites - DRAFTS for Eric Accuracy Pass - 2026-10-31.md), landed
 * at the App home the same morning and moved the live corpus
 * 00efb626… → bca2a196… under golden v1.8's stamps; the chair's
 * re-pin census follows the install before any further scored run).
 *
 *   node scripts/tutor-gate/amend-golden-v1.9.mjs
 *
 * THE CENSUS (App, this act; full table in files/fi2-002 -
 * WHY-Rewrite Landing Record - 2026-10-31.md): the install changed
 * EXACTLY THREE chunks in the corpus — q:fi2-002 · q:fi2-010 ·
 * q:fi2-016 — bankHash + text only (the rewritten explanations; every
 * stem, option set, answerIndex and citation byte-identical, the
 * whole-bank field diff being exactly the three explanation fields).
 * These are explanation-only changes Eric passed as drafted; the
 * keys and citations of record (150 feet · 2021 IFC §503.1.1 /
 * 300 or more · 2021 IFC §907.2.1 / 0–25 · 2021 IFC §803.1.2) are
 * unchanged. NONE of the three chunks is a golden case: verified by
 * census — zero pins reference any of the three chunkIds, no case
 * carries any of the three as its questionId, and the raw
 * golden-v1.8.json text contains zero occurrences of "fi2-002",
 * "fi2-010" or "fi2-016" (all asserted in-script). The adjudication
 * is therefore the ff2 form: the install's cause touches no case's
 * pins or expectations; there is nothing to conform. Every question
 * pin in v1.8 (all q: pins across 210 cases) still stamps the live
 * chunk's hash — STALE QUESTION PINS: 0, asserted in-script per pin.
 * The material-by-ruling set inside the gold is EMPTY because the
 * ruled items are not in the gold.
 *
 * THE ACT: no pin moves, no case moves (deep-equality of cases
 * asserted in-script). The version's top-level corpusHash re-stamps
 * 00efb626… → bca2a196… so the gold again stamps the live corpus of
 * record — the same re-stamp limb v1.8's amendment performed for its
 * corpus. Per-case corpusHash provenance stamps are left untouched,
 * as v1.8 left them.
 *
 * NOT IN THIS ACT: the 32 stale CERT pins (runtime-synthesized from
 * lib/certs.ts — outside this install's write set; the stale cert
 * set post-install is asserted in-script to be identical to the
 * pre-install set against the witness corpus, so the install caused
 * none of it). They remain the named residue of the v1.7 census §6,
 * cause unadjudicated.
 *
 * STATE NOTE: no scored run is in flight. Run 25's adjudication is
 * pending on v1.8 (corpus 00efb626…) — that fired state of record is
 * untouched by this act; v1.9 governs future runs only.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.8.json is READ, never written — the prior version stays
 * frozen; this script asserts the input file's sha256 is the v1.8
 * of record (a53ded09…) before amending and re-hashes it after the
 * write. Output is golden-v1.9.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.9.json. The gate-lib
 * ACTIVE pointer moves LAST, separately, after this file is verified
 * readable (QA's version-landing lesson, Run 21's stop). No
 * production file is touched; no provider is called; this script
 * fires no run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V18_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V19_PATH = join(GATE_DIR, "golden-v1.9.json");
const V18_SHA_OF_RECORD = "a53ded09b3791cd5de07535d8a79c4d6d498aaed544c2ebb1b3549908569b709";
const LIVE_CORPUS_OF_RECORD = "bca2a196eb9007f8aec72b706d3db63e1809e0ea5ac7f58f9f13d4b9693329df";
const OLD_CORPUS_SHA_OF_RECORD = "00efb626514b01401e0e497bb4dc1e1c773d13722ed2c51a67da13fd10a0fbd8";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-FF2CURE-2026-10-30.json",
);
const CHANGED_CHUNKS = ["q:fi2-002", "q:fi2-010", "q:fi2-016"];
const CHANGED_IDS = ["fi2-002", "fi2-010", "fi2-016"];
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.8 of record.
const v18Bytes = readFileSync(GOLDEN_V18_PATH);
if (sha256(v18Bytes) !== V18_SHA_OF_RECORD) {
  throw new Error(`golden-v1.8.json sha is ${sha256(v18Bytes)} — not the v1.8 of record; refusing to amend a moved prior`);
}
const v18 = readJson(GOLDEN_V18_PATH, null);
if (!v18) throw new Error("golden-v1.8.json missing — nothing to amend");
if (v18.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.8's stamp is not the pre-WHY-rewrite corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the WHY-rewrite-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the WHY-rewrite-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-WHY-rewrite corpus witness is not the 00efb626… artifact of record; refusing");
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
if (JSON.stringify(delta.sort()) !== JSON.stringify([...CHANGED_CHUNKS].sort())) {
  throw new Error(`install chunk delta is ${JSON.stringify(delta)} — not exactly the three WHY-rewrite chunks; refusing`);
}

// The WHY-rewrite adjudication, asserted: no rewritten chunk is a golden
// case, none is pinned, and the gold's raw text names none of them.
const v18Text = v18Bytes.toString("utf8");
for (const id of CHANGED_IDS) {
  if (v18Text.includes(id)) {
    throw new Error(`golden-v1.8.json raw text names ${id} — a conform analysis is owed, outside this act; refusing`);
  }
}
for (const kase of v18.cases) {
  if (CHANGED_IDS.includes(kase.questionId)) {
    throw new Error(`${kase.id}: a rewritten fi2 item IS a golden case — a conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (CHANGED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id}/${pin.chunkId}: a rewritten fi2 chunk IS pinned — a conform is owed, outside this act; refusing`);
    }
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v18.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-WHY-rewrite corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

// The stale CERT pin set must be identical pre/post install (the
// install caused none of it) — asserted against both corpora.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v18.cases) {
    for (const pin of kase.pins ?? []) {
      if (!pin.chunkId.startsWith("cert:")) continue;
      const c = byId.get(pin.chunkId);
      if (!c || chunkHashOf(c) !== pin.chunkHash) stale.push(`${kase.id}/${pin.chunkId}`);
    }
  }
  return stale.sort();
};
const staleCertBefore = staleCertPins(oldById);
const staleCertAfter = staleCertPins(liveById);
if (JSON.stringify(staleCertBefore) !== JSON.stringify(staleCertAfter)) {
  throw new Error("the stale cert-pin set moved across the install — outside this act's adjudication; refusing");
}

const log = {
  act: "golden v1.9 — the post-WHY-rewrite re-stamp (App home, Oct 31, 2026; chair's re-pin census after the fi2-002 + fi2-010 + fi2-016 WHY-rewrite install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.8.json", sha256: V18_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v18.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the WHY-rewrite install changed exactly 3 chunks (q:fi2-002 · q:fi2-010 · q:fi2-016) of 819, asserted in-script against the pre-install witness (tutor-corpus-LANDED-FF2CURE-2026-10-30.json, 00efb626…). All three are explanation-only rewrites Eric passed as drafted (keys and citations unchanged: 150 feet · 2021 IFC §503.1.1 / 300 or more · 2021 IFC §907.2.1 / 0–25 · 2021 IFC §803.1.2), and none is a golden case — zero pins, zero questionId references, zero raw-text occurrences in golden-v1.8.json (asserted in-script). Stale question pins against the post-install corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (00efb626… → bca2a196…). No scored run was in flight; Run 25's pending adjudication reads on v1.8, untouched — v1.9 governs future runs only.",
);

const golden = {
  version: "1.9",
  supersedes: { file: "golden-v1.8.json", version: "1.8", corpusHash: v18.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v18.corpus,
  amendment: {
    spec: "THE POST-WHY-REWRITE RE-STAMP (Oct 31, 2026) — the chair's re-pin census following the fi2-002 + fi2-010 + fi2-016 WHY-rewrite install, executed at the App home, QA verifying on landing. The install (2026-10-31T14:41Z corpus build; landed via LANDED-MANIFEST the same morning) moved the live corpus 00efb626… → bca2a196… by changing exactly three chunks — the three FI-II items whose explanations Eric passed as drafted at the CEO seat (Oct 31, 2026) from R&I's WHY-rewrite drafts of record. The census behind this act (files/fi2-002 - WHY-Rewrite Landing Record - 2026-10-31.md) proves by content comparison: no rewritten chunk is a golden case (zero pins · zero questionId references · zero raw-text occurrences in golden-v1.8.json), every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), the stale cert-pin set is unchanged across the install, and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Run 25's pending adjudication reads on v1.8 and is untouched; v1.9 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: 00efb626… → bca2a196…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.9.json.",
    priorAmendment: v18.amendment,
  },
  counts: v18.counts,
  cases: v18.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v18.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v18.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V19_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.9.json"), log);

// Post-write frozen-prior proof: v1.8 must still hash to the record.
const v18ShaAfter = sha256(readFileSync(GOLDEN_V18_PATH));
if (v18ShaAfter !== V18_SHA_OF_RECORD) {
  throw new Error(`golden-v1.8.json moved during the act (${v18ShaAfter}) — frozen-prior discipline broken`);
}
const v19Sha = sha256(readFileSync(GOLDEN_V19_PATH));
console.log("golden v1.9 written: golden-v1.9.json");
console.log(`sha256: ${v19Sha}`);
console.log(`re-stamp: corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${nowHash.slice(0, 8)}… · pins moved 0 · cases carried identical ${golden.cases.length}/${v18.cases.length}`);
console.log(`stale cert pins (named residue, unchanged): ${staleCertAfter.length}`);
console.log(`golden-v1.8.json sha after: ${v18ShaAfter} (frozen, unchanged)`);
