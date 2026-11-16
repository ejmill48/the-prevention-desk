#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.10 authoring amendment (THE POST-WHY-
 * REWRITE RE-STAMP, SET OF 4 COMPLETES, Oct 31, 2026; charge: the
 * App home — the fi1-047 explanation-only WHY rewrite, PASSED AS
 * DRAFTED by Eric at the CEO seat (Oct 31, 2026, 07:45 PDT) from
 * R&I's draft of record (files/First Impression - Sample WHY
 * Rewrites - DRAFTS for Eric Accuracy Pass - 2026-10-31.md), landed
 * at the App home the same morning and moved the live corpus
 * bca2a196… → c91ea632… under golden v1.9's stamp; the chair's
 * re-pin census follows the install before any further scored run).
 * This fi1-047 landing completes the WHY-rewrite set of 4
 * (fi2-002 · fi2-010 · fi2-016 · fi1-047).
 *
 *   node scripts/tutor-gate/amend-golden-v1.10.mjs
 *
 * THE CENSUS (App, this act; full table in files/fi1-047 -
 * WHY-Rewrite Landing Record (Set of 4 Completes) - 2026-10-31.md):
 * the install changed EXACTLY ONE chunk in the corpus —
 * q:fi1-047 — bankHash + text only (the rewritten explanation;
 * the chunk's citation field unchanged, every stem, option set,
 * answerIndex and citation byte-identical across the FI-I bank,
 * the whole-bank field diff being exactly the one explanation
 * field). This is an explanation-only change Eric passed as
 * drafted; the key and citation of record (5 gallons · 2021 IFC
 * §202) are unchanged. The chunk is NOT a golden case: verified
 * by census — zero pins reference the chunkId, no case carries
 * fi1-047 as its questionId, and the raw golden-v1.9.json text
 * contains zero occurrences of "fi1-047" (all asserted
 * in-script). The adjudication is therefore the ff2 / v1.9 form:
 * the install's cause touches no case's pins or expectations;
 * there is nothing to conform. Every question pin in v1.9 (all
 * q: pins across 210 cases) still stamps the live chunk's hash —
 * STALE QUESTION PINS: 0, asserted in-script per pin. The
 * material-by-ruling set inside the gold is EMPTY because the
 * ruled item is not in the gold.
 *
 * THE ACT: no pin moves, no case moves (deep-equality of cases
 * asserted in-script). The version's top-level corpusHash
 * re-stamps bca2a196… → c91ea632… so the gold again stamps the
 * live corpus of record — the same re-stamp limb v1.9's amendment
 * performed for its corpus. Per-case corpusHash provenance stamps
 * are left untouched, as v1.9 left them.
 *
 * NOT IN THIS ACT: the stale CERT pins (runtime-synthesized from
 * lib/certs.ts — outside this install's write set; the stale cert
 * set post-install is asserted in-script to be identical to the
 * pre-install set against the witness corpus, so the install
 * caused none of it). They remain the named residue of the v1.7
 * census §6, cause unadjudicated.
 *
 * STATE NOTE: no scored run is in flight. Run 25's adjudication
 * is pending on v1.8 (corpus 00efb626…) — that fired state of
 * record is untouched by this act; v1.10 governs future runs only.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.9.json is READ, never written — the prior version stays
 * frozen beside v1.8; this script asserts the input file's sha256
 * is the v1.9 of record (7a2ce76c…) before amending and re-hashes
 * it after the write. Output is golden-v1.10.json + the authoring
 * log at hidden_files/tutor-gate/authoring-log-v1.10.json. The
 * gate-lib ACTIVE pointer moves LAST, separately, after this file
 * is verified readable (QA's version-landing lesson, Run 21's
 * stop). No production file is touched; no provider is called;
 * this script fires no run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V19_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V110_PATH = join(GATE_DIR, "golden-v1.10.json");
const V19_SHA_OF_RECORD = "7a2ce76c8b116f28d686b6020506f27c3423b80fb80ea7457325cac9a77f1628";
const LIVE_CORPUS_OF_RECORD = "c91ea632b40e9743402a6edff496de9078528a91589f200d3db2a5cce720e2eb";
const OLD_CORPUS_SHA_OF_RECORD = "bca2a196eb9007f8aec72b706d3db63e1809e0ea5ac7f58f9f13d4b9693329df";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-WHYFI2-2026-10-31.json",
);
const CHANGED_CHUNKS = ["q:fi1-047"];
const CHANGED_IDS = ["fi1-047"];
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.9 of record.
const v19Bytes = readFileSync(GOLDEN_V19_PATH);
if (sha256(v19Bytes) !== V19_SHA_OF_RECORD) {
  throw new Error(`golden-v1.9.json sha is ${sha256(v19Bytes)} — not the v1.9 of record; refusing to amend a moved prior`);
}
const v19 = readJson(GOLDEN_V19_PATH, null);
if (!v19) throw new Error("golden-v1.9.json missing — nothing to amend");
if (v19.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.9's stamp is not the pre-fi1-047 corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the fi1-047-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the fi1-047-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-fi1-047 corpus witness is not the bca2a196… artifact of record; refusing");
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
  throw new Error(`install chunk delta is ${JSON.stringify(delta)} — not exactly the one fi1-047 chunk; refusing`);
}

// The WHY-rewrite adjudication, asserted: the rewritten chunk is not a
// golden case, it is not pinned, and the gold's raw text names it nowhere.
const v19Text = v19Bytes.toString("utf8");
for (const id of CHANGED_IDS) {
  if (v19Text.includes(id)) {
    throw new Error(`golden-v1.9.json raw text names ${id} — a conform analysis is owed, outside this act; refusing`);
  }
}
for (const kase of v19.cases) {
  if (CHANGED_IDS.includes(kase.questionId)) {
    throw new Error(`${kase.id}: the rewritten fi1 item IS a golden case — a conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (CHANGED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id}/${pin.chunkId}: the rewritten fi1 chunk IS pinned — a conform is owed, outside this act; refusing`);
    }
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v19.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-fi1-047 corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

// The stale CERT pin set must be identical pre/post install (the
// install caused none of it) — asserted against both corpora.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v19.cases) {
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
  act: "golden v1.10 — the post-WHY-rewrite re-stamp, set of 4 completes (App home, Oct 31, 2026; chair's re-pin census after the fi1-047 WHY-rewrite install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.9.json", sha256: V19_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v19.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the fi1-047 install changed exactly 1 chunk (q:fi1-047) of 819, asserted in-script against the pre-install witness (tutor-corpus-LANDED-WHYFI2-2026-10-31.json, bca2a196…). The change is an explanation-only rewrite Eric passed as drafted (key and citation unchanged: 5 gallons · 2021 IFC §202), and it is not a golden case — zero pins, zero questionId references, zero raw-text occurrences in golden-v1.9.json (asserted in-script). Stale question pins against the post-install corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY. With this act the WHY-rewrite set of 4 (fi2-002 · fi2-010 · fi2-016 · fi1-047) stands landed whole and the gold stamps the live corpus of record.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (bca2a196… → c91ea632…). No scored run was in flight; Run 25's pending adjudication reads on v1.8, untouched — v1.10 governs future runs only.",
);

const golden = {
  version: "1.10",
  supersedes: { file: "golden-v1.9.json", version: "1.9", corpusHash: v19.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v19.corpus,
  amendment: {
    spec: "THE POST-WHY-REWRITE RE-STAMP — SET OF 4 COMPLETES (Oct 31, 2026) — the chair's re-pin census following the fi1-047 WHY-rewrite install, executed at the App home, QA verifying on landing. The install (2026-10-31 corpus build; landed via LANDED-MANIFEST the same morning) moved the live corpus bca2a196… → c91ea632… by changing exactly one chunk — the FI-I item whose explanation Eric passed as drafted at the CEO seat (Oct 31, 2026, 07:45 PDT) from R&I's WHY-rewrite drafts of record, completing the WHY-rewrite set of 4 (fi2-002 · fi2-010 · fi2-016 · fi1-047). The census behind this act (files/fi1-047 - WHY-Rewrite Landing Record (Set of 4 Completes) - 2026-10-31.md) proves by content comparison: the rewritten chunk is not a golden case (zero pins · zero questionId references · zero raw-text occurrences in golden-v1.9.json), every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), the stale cert-pin set is unchanged across the install, and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Run 25's pending adjudication reads on v1.8 and is untouched; v1.10 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: bca2a196… → c91ea632…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.10.json.",
    priorAmendment: v19.amendment,
  },
  counts: v19.counts,
  cases: v19.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v19.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v19.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V110_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.10.json"), log);

// Post-write frozen-prior proof: v1.9 must still hash to the record.
const v19ShaAfter = sha256(readFileSync(GOLDEN_V19_PATH));
if (v19ShaAfter !== V19_SHA_OF_RECORD) {
  throw new Error(`golden-v1.9.json moved during the act (${v19ShaAfter}) — frozen-prior discipline broken`);
}
const v110Sha = sha256(readFileSync(GOLDEN_V110_PATH));
console.log("golden v1.10 written: golden-v1.10.json");
console.log(`sha256: ${v110Sha}`);
console.log(`re-stamp: corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${nowHash.slice(0, 8)}… · pins moved 0 · cases carried identical ${golden.cases.length}/${v19.cases.length}`);
console.log(`stale cert pins (named residue, unchanged): ${staleCertAfter.length}`);
console.log(`golden-v1.9.json sha after: ${v19ShaAfter} (frozen, unchanged)`);
