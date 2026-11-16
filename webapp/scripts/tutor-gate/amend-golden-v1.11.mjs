/**
 * amend-golden-v1.11.mjs — the corpus-hash re-stamp after the ff1-112
 * citation pinpoint conform (Oct 31, 2026).
 *
 * THE SETTLED CHAIN THIS AMENDMENT FOLLOWS (v1.5 → v1.10 discipline):
 * when a bank landing moves the live corpus by changing chunks that
 * are NOT golden cases, the re-pin census proves the changed chunks
 * carry zero pins and zero questionId references, every question pin
 * still stamps its live chunk (0 stale), and the stale CERT set is
 * identical pre/post install — and the amendment then moves NO case
 * and NO pin, re-stamping the version's corpusHash only. v1.11 is
 * that amendment for the ff1-112 pinpoint conform, executed at the
 * App home after the install, QA verifying on landing.
 *
 * THE CONFORM IT FOLLOWS: ff1-112's citation gained the page
 * pinpoint — "IFSTA Essentials 8e, Ch. 14, p. 696 (Fire Suppression —
 * fire attack)" — charged at the pair on QA's pinpoint check;
 * citation field only, the item otherwise byte-identical (the
 * Oct 30 re-key stands untouched). The citation string lives inside
 * the corpus's hashed chunk content (bankHashOf hashes the
 * citation), so the install moved the live corpus c91ea632… →
 * 693da30e… by changing exactly the q:ff1-112 chunk (bankHash +
 * citation; its text unchanged) — asserted in-script against the
 * pre-install witness artifact.
 *
 * THE CENSUS FORM, ADAPTED HONESTLY: the v1.9/v1.10 raw-text limb
 * ("the changed id occurs nowhere in the prior file") does NOT hold
 * here and is not asserted — ff1-112's id rides golden-v1.10.json's
 * inherited amendment-provenance narrative from the Oct 30 cure.
 * The census instead proves structurally: zero of the 210 cases
 * carry the id as questionId, zero case pins reference its chunk,
 * and zero occurrences exist in the serialized cases payload; every
 * remaining occurrence is collected and named as amendment-narrative.
 * That is the same fact the raw-text limb proved for the WHY items —
 * the changed chunk touches no case — proven the way this item's
 * history allows.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.10.json is READ, never written — the prior version stays
 * frozen beside v1.9 and v1.8; this script asserts the input file's
 * sha256 is the v1.10 of record (3de7ddfb…) before amending and
 * re-hashes it after the write. Output is golden-v1.11.json + the
 * authoring log at hidden_files/tutor-gate/authoring-log-v1.11.json.
 * The gate-lib ACTIVE pointer moves LAST, separately, after this
 * file is verified readable (QA's version-landing lesson, Run 21's
 * stop). No production file is touched; no provider is called;
 * this script fires no run. Run 25's pending adjudication reads on
 * v1.8, untouched; v1.11 governs future runs only.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V110_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V111_PATH = join(GATE_DIR, "golden-v1.11.json");
const V110_SHA_OF_RECORD = "3de7ddfb444365f481faa2de3ef67dadd685c5816e33b88955db71b095ba8b38";
const LIVE_CORPUS_OF_RECORD = "693da30eb5673bb72c4b85ebefd43bb495947cffa71c18c28a758c9527f833fd";
const OLD_CORPUS_SHA_OF_RECORD = "c91ea632b40e9743402a6edff496de9078528a91589f200d3db2a5cce720e2eb";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-WHYFI1-2026-10-31.json",
);
const CHANGED_CHUNKS = ["q:ff1-112"];
const CHANGED_IDS = ["ff1-112"];
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.10 of record.
const v110Bytes = readFileSync(GOLDEN_V110_PATH);
if (sha256(v110Bytes) !== V110_SHA_OF_RECORD) {
  throw new Error(`golden-v1.10.json sha is ${sha256(v110Bytes)} — not the v1.10 of record; refusing to amend a moved prior`);
}
const v110 = readJson(GOLDEN_V110_PATH, null);
if (!v110) throw new Error("golden-v1.10.json missing — nothing to amend");
if (v110.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.10's stamp is not the pre-pinpoint corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the pinpoint-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the pinpoint-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-pinpoint corpus witness is not the c91ea632… artifact of record; refusing");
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
  throw new Error(`install chunk delta is ${JSON.stringify(delta)} — not exactly the one ff1-112 chunk; refusing`);
}
// The one changed chunk moved in bankHash + citation ONLY, text identical.
{
  const before = oldById.get("q:ff1-112");
  const now = liveById.get("q:ff1-112");
  const fields = [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(now[k]));
  if (fields.sort().join(",") !== "bankHash,citation") {
    throw new Error(`q:ff1-112 field delta is ${fields} — not bankHash + citation only; refusing`);
  }
  if (before.text !== now.text) throw new Error("q:ff1-112 chunk text moved — not a citation-only delta; refusing");
}

// The pinpoint adjudication, asserted: the conformed chunk is not a
// golden case, it is not pinned, and it occurs nowhere in case data.
// (The raw-text limb of v1.9/v1.10 is replaced by the structural census
// + the named narrative census — see the header.)
if (JSON.stringify(v110.cases).includes("ff1-112")) {
  throw new Error("ff1-112 occurs inside the serialized cases payload — the narrative-only census fails; refusing");
}
for (const kase of v110.cases) {
  if (CHANGED_IDS.includes(kase.questionId)) {
    throw new Error(`${kase.id}: the conformed ff1 item IS a golden case — a conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (CHANGED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id}/${pin.chunkId}: the conformed ff1 chunk IS pinned — a conform is owed, outside this act; refusing`);
    }
  }
}
// Every occurrence of the id outside the cases payload rides the
// amendment-provenance narrative — collected and named, never smoothed.
const narrativeHits = [];
{
  const walk = (node, path) => {
    if (typeof node === "string") {
      if (node.includes("ff1-112")) narrativeHits.push(path);
    } else if (Array.isArray(node)) node.forEach((v, i) => walk(v, `${path}[${i}]`));
    else if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) if (k !== "cases") walk(v, path ? `${path}.${k}` : k);
    }
  };
  walk(v110, "");
  if (!narrativeHits.length) {
    throw new Error("ff1-112: the inherited narrative mentions are absent — the census shape changed; refusing");
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v110.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-pinpoint corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

// The stale CERT pin set must be identical pre/post install (the
// install caused none of it) — asserted against both corpora.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v110.cases) {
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
  act: "golden v1.11 — the post-pinpoint-conform re-stamp (App home, Oct 31, 2026; chair's re-pin census after the ff1-112 citation pinpoint install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.10.json", sha256: V110_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v110.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the ff1-112-pinpoint install changed exactly 1 chunk (q:ff1-112) of 819, asserted in-script against the pre-install witness (tutor-corpus-LANDED-WHYFI1-2026-10-31.json, c91ea632…) — in bankHash + citation only, the chunk's text unchanged. The conform is citation-only (IFSTA Essentials 8e, Ch. 14 → Ch. 14, p. 696; the Oct 30 re-key untouched), and the chunk is not a golden case — zero pins, zero questionId references, zero occurrences in the serialized cases payload (asserted in-script); the id's only occurrences in golden-v1.10.json ride the inherited amendment-provenance narrative (${narrativeHits.join(" · ")}). Stale question pins against the post-install corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (c91ea632… → 693da30e…). No scored run was in flight; Run 25's pending adjudication reads on v1.8, untouched — v1.11 governs future runs only.",
);

const golden = {
  version: "1.11",
  supersedes: { file: "golden-v1.10.json", version: "1.10", corpusHash: v110.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v110.corpus,
  amendment: {
    spec: "THE POST-PINPOINT-CONFORM RE-STAMP (Oct 31, 2026) — the chair's re-pin census following the ff1-112 citation pinpoint conform install, executed at the App home, QA verifying on landing. The install (2026-10-31 corpus build; landed via LANDED-MANIFEST the same day) moved the live corpus c91ea632… → 693da30e… by changing exactly one chunk — the FF-I item whose citation gained the page pinpoint (IFSTA Essentials 8e, Ch. 14, p. 696) on QA's pinpoint check, charged at the pair; the item is otherwise byte-identical (the Oct 30 re-key stands untouched: key 'Applying water on the fire as quickly as possible, and choosing the entry point based on wind, size-up, and a 360° survey of conditions', answerIndex 1). The census behind this act (files/ff1-112 - Citation Pinpoint Conform Record - 2026-10-31.md) proves by content comparison: the conformed chunk is not a golden case (zero pins · zero questionId references · zero occurrences in the cases payload — the item's id occurs in golden-v1.10.json only inside the inherited amendment-provenance narrative of the Oct 30 cure, never in case data), every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), the stale cert-pin set is unchanged across the install, and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Run 25's pending adjudication reads on v1.8 and is untouched; v1.11 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: c91ea632… → 693da30e…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.11.json.",
    priorAmendment: v110.amendment,
  },
  counts: v110.counts,
  cases: v110.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v110.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v110.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V111_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.11.json"), log);

// Post-write frozen-prior proof: v1.10 must still hash to the record.
const v110ShaAfter = sha256(readFileSync(GOLDEN_V110_PATH));
if (v110ShaAfter !== V110_SHA_OF_RECORD) {
  throw new Error(`golden-v1.10.json moved during the act (${v110ShaAfter}) — frozen-prior discipline broken`);
}
const v111Sha = sha256(readFileSync(GOLDEN_V111_PATH));
console.log("golden v1.11 written: golden-v1.11.json");
console.log(`sha256: ${v111Sha}`);
console.log(`re-stamp: corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${nowHash.slice(0, 8)}… · pins moved 0 · cases carried identical ${golden.cases.length}/${v110.cases.length}`);
console.log(`narrative-only ff1-112 occurrences in v1.10: ${narrativeHits.join(" · ")}`);
console.log(`stale cert pins (named residue, unchanged): ${staleCertAfter.length}`);
console.log(`golden-v1.10.json sha after: ${v110ShaAfter} (frozen, unchanged)`);
