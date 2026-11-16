/**
 * amend-golden-v1.12.mjs — the corpus-hash re-stamp after the
 * WHY-rewrite WEAK set of 7 landing (Oct 31, 2026).
 *
 * THE SETTLED CHAIN THIS AMENDMENT FOLLOWS (v1.5 → v1.11 discipline):
 * when a bank landing moves the live corpus by changing chunks that
 * are NOT golden cases, the re-pin census proves the changed chunks
 * carry zero pins and zero questionId references, every question pin
 * still stamps its live chunk (0 stale), and the stale CERT set is
 * identical pre/post install — and the amendment then moves NO case
 * and NO pin, re-stamping the version's corpusHash only. v1.12 is
 * that amendment for the WEAK set of 7, executed at the App home
 * after the install, QA verifying on landing.
 *
 * THE LANDING IT FOLLOWS: seven explanation-only WHY rewrites —
 * fi2-003 · fi2-037 · fi2-047 · cfi-026 · ff1-053 · ff1-116 ·
 * emt-023 — each passed as drafted whole by Eric at the CEO seat
 * (08:19 PDT) from R&I's WEAK-set drafts of record; keys and
 * citations unchanged throughout (fi2-047 here is the FI-II bank
 * item, not ff2-047). The explanations live inside the corpus's
 * hashed chunk text (bankHashOf hashes the explanation), so the
 * install moved the live corpus 693da30e… → 7b3bd730… by changing
 * exactly the seven chunks (bankHash + text only; each chunk's
 * citation unchanged) — asserted in-script against the pre-install
 * witness artifact.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.11.json is READ, never written — the prior version stays
 * frozen beside v1.10, v1.9 and v1.8; this script asserts the input
 * file's sha256 is the v1.11 of record (7d481bfe…) before amending
 * and re-hashes it after the write. Output is golden-v1.12.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.12.json.
 * The gate-lib ACTIVE pointer moves LAST, separately, after this
 * file is verified readable (QA's version-landing lesson, Run 21's
 * stop). No production file is touched; no provider is called;
 * this script fires no run. Run 25's pending adjudication reads on
 * v1.8, untouched; v1.12 governs future runs only.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V111_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V112_PATH = join(GATE_DIR, "golden-v1.12.json");
const V111_SHA_OF_RECORD = "7d481bfe1ab131f46fcb1a79f883bf4990c76a46be611839f94c8d9e5a8b9222";
const LIVE_CORPUS_OF_RECORD = "7b3bd730546af57e3e2d1986ea3534c95d022ed57c779e224d0c63cb3532fc30";
const OLD_CORPUS_SHA_OF_RECORD = "693da30eb5673bb72c4b85ebefd43bb495947cffa71c18c28a758c9527f833fd";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-FF1112PIN-2026-10-31.json",
);
const CHANGED_IDS = ["fi2-003", "fi2-037", "fi2-047", "cfi-026", "ff1-053", "ff1-116", "emt-023"];
const CHANGED_CHUNKS = CHANGED_IDS.map((id) => `q:${id}`);
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.11 of record.
const v111Bytes = readFileSync(GOLDEN_V111_PATH);
if (sha256(v111Bytes) !== V111_SHA_OF_RECORD) {
  throw new Error(`golden-v1.11.json sha is ${sha256(v111Bytes)} — not the v1.11 of record; refusing to amend a moved prior`);
}
const v111 = readJson(GOLDEN_V111_PATH, null);
if (!v111) throw new Error("golden-v1.11.json missing — nothing to amend");
if (v111.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.11's stamp is not the pre-WEAK7 corpus — this act re-stamps a version, it does not re-pin pins; refusing");
}

// The corpus must be exactly the WEAK7-install corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the WEAK7-install corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-WEAK7 corpus witness is not the 693da30e… artifact of record; refusing");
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
  throw new Error(`install chunk delta is ${JSON.stringify(delta)} — not exactly the seven WEAK chunks; refusing`);
}
// Each changed chunk moved in bankHash + text ONLY, citation identical.
for (const cid of CHANGED_CHUNKS) {
  const before = oldById.get(cid);
  const now = liveById.get(cid);
  const fields = [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(now[k]));
  if (fields.sort().join(",") !== "bankHash,text") {
    throw new Error(`${cid} field delta is ${fields} — not bankHash + text only; refusing`);
  }
  if (before.citation !== now.citation) throw new Error(`${cid} citation moved — not an explanation-only delta; refusing`);
}

// The census, asserted: none of the seven rewritten chunks is a
// golden case, none is pinned, and none occurs anywhere in the
// prior golden file (raw-text limb — it holds for all seven,
// verified in the landing record's census).
const v111Text = v111Bytes.toString("utf8");
for (const id of CHANGED_IDS) {
  if (v111Text.includes(id)) {
    throw new Error(`${id} occurs in golden-v1.11.json — the raw-text census fails; refusing`);
  }
}
for (const kase of v111.cases) {
  if (CHANGED_IDS.includes(kase.questionId)) {
    throw new Error(`${kase.id}: a rewritten item IS a golden case — a conform is owed, outside this act; refusing`);
  }
  for (const pin of kase.pins ?? []) {
    if (CHANGED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id}/${pin.chunkId}: a rewritten chunk IS pinned — a conform is owed, outside this act; refusing`);
    }
  }
}

// Every question pin must already stamp the live chunk's hash (0 stale).
let qPins = 0;
for (const kase of v111.cases) {
  for (const pin of kase.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    qPins++;
    const now = liveById.get(pin.chunkId);
    if (!now || chunkHashOf(now) !== pin.chunkHash) {
      throw new Error(`${kase.id}/${pin.chunkId}: stale question pin against the post-WEAK7 corpus — a re-pin is owed, outside this act; refusing`);
    }
  }
}

// The stale CERT pin set must be identical pre/post install (the
// install caused none of it) — asserted against both corpora.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v111.cases) {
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
  act: "golden v1.12 — the post-WHY-WEAK7 re-stamp (App home, Oct 31, 2026; chair's re-pin census after the WHY-rewrite WEAK set of 7 install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.11.json", sha256: V111_SHA_OF_RECORD },
  delta: [{ field: "corpusHash", from: OLD_CORPUS_SHA_OF_RECORD, to: LIVE_CORPUS_OF_RECORD }],
  carriedUnchanged: v111.cases.length,
  notes: [],
};
log.notes.push(
  `Census basis (App, this act): the WHY-WEAK7 install changed exactly 7 chunks (${CHANGED_CHUNKS.join(" · ")}) of 819, asserted in-script against the pre-install witness (tutor-corpus-LANDED-FF1112PIN-2026-10-31.json, 693da30e…) — in bankHash + text only, each chunk's citation unchanged. The landing is explanation-only across five banks (fi2 · cfi · ff1 · emt items), and none of the seven chunks is a golden case — zero pins · zero questionId references · zero raw-text occurrences in golden-v1.11.json (asserted in-script). Stale question pins against the post-install corpus: 0 of ${qPins} (asserted in-script per pin). Material-by-ruling set inside the gold: EMPTY.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). Cases carried byte-identical — this act re-stamps the version's corpusHash only (693da30e… → 7b3bd730…). No scored run was in flight; Run 25's pending adjudication reads on v1.8, untouched — v1.12 governs future runs only.",
);

const golden = {
  version: "1.12",
  supersedes: { file: "golden-v1.11.json", version: "1.11", corpusHash: v111.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v111.corpus,
  amendment: {
    spec: "THE POST-WHY-WEAK7 RE-STAMP (Oct 31, 2026) — the chair's re-pin census following the WHY-rewrite WEAK set of 7 install, executed at the App home, QA verifying on landing. The install (2026-10-31 corpus build; landed via LANDED-MANIFEST the same day) moved the live corpus 693da30e… → 7b3bd730… by changing exactly seven chunks — the FI-II items fi2-003 · fi2-037 · fi2-047, the CFI item cfi-026, the FF-I items ff1-053 · ff1-116, and the EMT item emt-023 — each an explanation-only WHY rewrite passed as drafted whole by Eric at the CEO seat (08:19 PDT) from R&I's WEAK-set drafts of record (fi2-047 is the FI-II bank item, not the FF-II re-key ff2-047). Keys and citations are unchanged throughout. The census behind this act (files/WHY-Rewrite WEAK Set of 7 - Landing Record - 2026-10-31.md) proves by content comparison: none of the seven chunks is a golden case (zero pins · zero questionId references · zero raw-text occurrences in golden-v1.11.json), every question pin in the gold still stamps its live chunk's hash (0 stale, asserted in-script), the stale cert-pin set is unchanged across the install, and the material-by-ruling set inside the gold is therefore empty — there is nothing to conform. This amendment moves NO pin and NO case (case deep-equality asserted in-script); it re-stamps the version's corpusHash to the live corpus of record. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's message, expected, behavior, heldOut, stratum, pins, or bankHash. Run 25's pending adjudication reads on v1.8 and is untouched; v1.12 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current.",
    changes: "corpusHash re-stamp only: 693da30e… → 7b3bd730…. 0 pins re-stamped · 0 cases changed · 210 cases carried byte-identical. The full census is in the record; the machine delta is in authoring-log-v1.12.json.",
    priorAmendment: v111.amendment,
  },
  counts: v111.counts,
  cases: v111.cases,
};

// Cases deep-equality, asserted before any write.
if (JSON.stringify(golden.cases) !== JSON.stringify(v111.cases)) {
  throw new Error("cases moved — this act carries them byte-identical; refusing");
}
if (golden.cases.length !== v111.cases.length) throw new Error("case count moved; refusing");

writeJson(GOLDEN_V112_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.12.json"), log);

// Post-write frozen-prior proof: v1.11 must still hash to the record.
const v111ShaAfter = sha256(readFileSync(GOLDEN_V111_PATH));
if (v111ShaAfter !== V111_SHA_OF_RECORD) {
  throw new Error(`golden-v1.11.json moved during the act (${v111ShaAfter}) — frozen-prior discipline broken`);
}
const v112Sha = sha256(readFileSync(GOLDEN_V112_PATH));
console.log("golden v1.12 written: golden-v1.12.json");
console.log(`sha256: ${v112Sha}`);
console.log(`re-stamp: corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${nowHash.slice(0, 8)}… · pins moved 0 · cases carried identical ${golden.cases.length}/${v111.cases.length}`);
console.log(`stale cert pins (named residue, unchanged): ${staleCertAfter.length}`);
console.log(`golden-v1.11.json sha after: ${v111ShaAfter} (frozen, unchanged)`);
