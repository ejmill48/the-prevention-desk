/**
 * amend-golden-v1.13.mjs — the corpus-hash re-stamp after the
 * FF1-143 HOLD landing (Oct 31, 2026).
 *
 * THE SETTLED CHAIN THIS AMENDMENT FOLLOWS (v1.5 → v1.12 discipline):
 * when a bank landing moves the live corpus without touching a
 * golden case, the re-pin census proves the moved chunks carry zero
 * pins and zero questionId references, every question pin still
 * stamps its live chunk (0 stale), and the stale CERT set is
 * identical pre/post install — and the amendment then moves NO case
 * and NO pin, re-stamping the version's corpusHash only. v1.13 is
 * that amendment for the ff1-143 hold, executed at the App home
 * after the install, QA verifying on landing.
 *
 * THE LANDING IT FOLLOWS: ff1-143 (the smoke-alarm item — coverage
 * on every level and at every sleeping area, tested monthly,
 * whole-unit replacement at the manufacturer's service life; keyed
 * D; citation NFPA 1010 §6.3) is HELD OUT of the live bank by Eric's
 * ruling at the CEO seat (Oct 31, 2026, 11:41 PDT, tap) until a book
 * pinpoint exists — held, NOT deleted: the item survives verbatim in
 * the superseded ff1 landed artifact and in the hold record
 * (files/ff1-143 - HELD BY ERIC - Hold Record - 2026-10-31.md). The
 * landed FF-I bank went 150 → 149; the rebuilt corpus moved
 * 7b3bd730… → 6a40f0d0… by REMOVING exactly the one chunk q:ff1-143
 * and re-tagging exactly two chunks (q:ff1-148 · q:ff1-150) in the
 * depth field only — the corpus builder's derived sample-selection
 * spread over the 149-item bank; their bankHash, text, and citation
 * are byte-identical, and runtime sample membership re-derives from
 * sampleFor() in lib/tutor/grounding.ts — asserted in-script against
 * the pre-install witness artifact.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.12.json is READ, never written — the prior version stays
 * frozen beside v1.11, v1.10, v1.9 and v1.8; this script asserts the
 * input file's sha256 is the v1.12 of record (544d75be…) before
 * amending and re-hashes it after the write. Output is
 * golden-v1.13.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.13.json. The gate-lib
 * ACTIVE pointer moves LAST, separately, after this file is
 * verified readable (QA's version-landing lesson, Run 21's stop).
 * No production file is touched; no provider is called; this script
 * fires no run. Run 25's pending adjudication reads on v1.8,
 * untouched; v1.13 governs future runs only.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V112_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V113_PATH = join(GATE_DIR, "golden-v1.13.json");
const V112_SHA_OF_RECORD = "544d75be485078df1509c902c4e0a621ac276385eeb8b99d1a79889e0b6e0a09";
const LIVE_CORPUS_OF_RECORD = "6a40f0d0999803f29666086e8a547eaba9de823394ee76c6e73a11896dab63d5";
const OLD_CORPUS_SHA_OF_RECORD = "7b3bd730546af57e3e2d1986ea3534c95d022ed57c779e224d0c63cb3532fc30";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-WHYWEAK7-2026-10-31.json",
);
const REMOVED_ID = "ff1-143";
const REMOVED_CHUNK = `q:${REMOVED_ID}`;
const RETAGGED_IDS = ["ff1-148", "ff1-150"];
const RETAGGED_CHUNKS = RETAGGED_IDS.map((id) => `q:${id}`);
const TOUCHED_IDS = [REMOVED_ID, ...RETAGGED_IDS];
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.12 of record.
const v112Bytes = readFileSync(GOLDEN_V112_PATH);
if (sha256(v112Bytes) !== V112_SHA_OF_RECORD) {
  throw new Error(`golden-v1.12.json sha is ${sha256(v112Bytes)} — not the v1.12 of record; refusing to amend a moved prior`);
}
const v112 = readJson(GOLDEN_V112_PATH, null);
if (!v112) throw new Error("golden-v1.12.json missing — nothing to amend");
if (v112.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.12's stamp is not the pre-hold corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the hold-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the hold-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-hold corpus witness is not the 7b3bd730… artifact of record; refusing");
}
const oldCorpus = JSON.parse(oldCorpusBytes.toString("utf8"));
const chunksOf = (c) => c.chunks ?? c;
const liveById = new Map(chunksOf(liveCorpus).map((c) => [c.id, c]));
const oldById = new Map(chunksOf(oldCorpus).map((c) => [c.id, c]));
if (liveById.size !== oldById.size - 1) throw new Error(`chunk count moved ${oldById.size} → ${liveById.size} — not exactly one removal; refusing`);
const chunkHashOf = (c) => c.bankHash ?? sha256(Buffer.from(c.text ?? "", "utf8"));
const removed = [...oldById.keys()].filter((id) => !liveById.has(id));
const added = [...liveById.keys()].filter((id) => !oldById.has(id));
if (JSON.stringify(removed) !== JSON.stringify([REMOVED_CHUNK]) || added.length !== 0) {
  throw new Error(`install chunk removal set is ${JSON.stringify(removed)} / additions ${JSON.stringify(added)} — not exactly [${REMOVED_CHUNK}] removed, none added; refusing`);
}
const hashDelta = [];
for (const [id, now] of liveById) {
  const before = oldById.get(id);
  if (chunkHashOf(before) !== chunkHashOf(now)) hashDelta.push(id);
}
if (hashDelta.length !== 0) {
  throw new Error(`install changed chunk hashes ${JSON.stringify(hashDelta)} — a hold removes, it does not change chunk content; refusing`);
}
// The only surviving-chunk field movement: depth re-tags on exactly
// the two named chunks (the builder's derived sample spread).
const fieldDelta = [];
for (const [id, now] of liveById) {
  const before = oldById.get(id);
  const fields = [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(now[k]));
  if (fields.length) fieldDelta.push([id, fields]);
}
if (JSON.stringify(fieldDelta.map(([id]) => id).sort()) !== JSON.stringify([...RETAGGED_CHUNKS].sort())
  || fieldDelta.some(([, fields]) => fields.join(",") !== "depth")) {
  throw new Error(`install field delta is ${JSON.stringify(fieldDelta)} — not exactly the depth-only re-tags on ${RETAGGED_CHUNKS.join(" · ")}; refusing`);
}

// The census, asserted: the held item and the two re-tagged chunks
// are not golden cases, none is pinned, and none occurs anywhere in
// the prior golden file (raw-text limb — verified in the hold
// record's census).
const v112Text = v112Bytes.toString("utf8");
for (const id of TOUCHED_IDS) {
  if (v112Text.includes(id)) {
    throw new Error(`${id} occurs in golden-v1.12.json — the raw-text census fails; refusing`);
  }
}
for (const kase of v112.cases) {
  if (TOUCHED_IDS.includes(kase.questionId)) {
    throw new Error(`${kase.id}: a touched item IS a golden case — a conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (pin.chunkId === REMOVED_CHUNK || RETAGGED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id}/${pin.chunkId}: a touched chunk IS pinned — a conform is owed, outside this act; refusing`);
    }
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v112.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-hold corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

// The stale CERT pin set must be identical pre/post install (the
// install caused none of it) — asserted against both corpora.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v112.cases) {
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
  act: "golden v1.13 — the post-FF1143HOLD re-stamp (App home, Oct 31, 2026; chair's re-pin census after the ff1-143 HELD BY ERIC install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.12.json", sha256: V112_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v112.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the FF1143HOLD install removed exactly 1 chunk (${REMOVED_CHUNK}) of 819 and changed NO surviving chunk's bankHash or text, asserted in-script against the pre-install witness (tutor-corpus-LANDED-WHYWEAK7-2026-10-31.json, 7b3bd730…) — the only surviving-chunk movement is the depth-only re-tag on ${RETAGGED_CHUNKS.join(" · ")} (the corpus builder's derived sample-selection spread over the 149-item FF-I bank; runtime sample membership re-derives from sampleFor() and is unaffected). The removed item ff1-143 is HELD BY ERIC (CEO seat, Oct 31, 2026, 11:41 PDT) until a book pinpoint exists — and ff1-143 is NOT a golden case: zero pins · zero questionId references · zero raw-text occurrences in golden-v1.12.json (asserted in-script; the same zero holds for ff1-148 and ff1-150). Stale question pins against the post-install corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (7b3bd730… → 6a40f0d0…). No scored run was in flight; Run 25's pending adjudication reads on v1.8, untouched — v1.13 governs future runs only.",
);

const golden = {
  version: "1.13",
  supersedes: { file: "golden-v1.12.json", version: "1.12", corpusHash: v112.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v112.corpus,
  amendment: {
    spec: "THE POST-FF1143HOLD RE-STAMP (Oct 31, 2026) — the chair's re-pin census following the ff1-143 HELD BY ERIC install, executed at the App home, QA verifying on landing. The install (2026-10-31 corpus build; landed via LANDED-MANIFEST the same day) moved the live corpus 7b3bd730… → 6a40f0d0… by removing exactly one chunk — q:ff1-143, the smoke-alarm item held out of the live FF-I bank by Eric's ruling at the CEO seat (Oct 31, 2026, 11:41 PDT, tap) until a book pinpoint exists (NFPA 1010 §6.3's locus verified against the book; the hold lifts only on that evidence, through the seat) — and re-tagging exactly two chunks (q:ff1-148 · q:ff1-150) in the depth field only, their bankHash, text, and citation byte-identical. The held item is NOT deleted: it survives verbatim in the superseded ff1 landed artifact (ff1-LANDED-WHYWEAK7-2026-10-31.json, da600fc4…) and in the hold record. The census behind this act (files/ff1-143 - HELD BY ERIC - Hold Record - 2026-10-31.md) proves by content comparison: ff1-143 is not a golden case (zero pins · zero questionId references · zero raw-text occurrences in golden-v1.12.json — the golden census was asserted FIRST, before the corpus was touched), the same zero holds for the two re-tagged items, every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), the stale cert-pin set is unchanged across the install, and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Run 25's pending adjudication reads on v1.8 and is untouched; v1.13 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: 7b3bd730… → 6a40f0d0…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.13.json.",
    priorAmendment: v112.amendment,
  },
  counts: v112.counts,
  cases: v112.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v112.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v112.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V113_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.13.json"), log);

// Post-write guards: the prior stays frozen, the new file reads back.
if (sha256(readFileSync(GOLDEN_V112_PATH)) !== V112_SHA_OF_RECORD) {
  throw new Error("golden-v1.12.json moved during the act — the frozen prior is breached");
}
const back = readJson(GOLDEN_V113_PATH, null);
if (!back || back.corpusHash !== LIVE_CORPUS_OF_RECORD || back.cases.length !== v112.cases.length) {
  throw new Error("golden-v1.13.json does not read back as written; the ACTIVE pointer must NOT move");
}
console.log(`golden v1.13 authored — corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${LIVE_CORPUS_OF_RECORD.slice(0, 8)}… · ${v112.cases.length} cases carried byte-identical · 0 stale question pins of ${qPins} · stale cert set unchanged (${staleCertAfter.length}) · v1.12 frozen at ${V112_SHA_OF_RECORD.slice(0, 8)}…`);
