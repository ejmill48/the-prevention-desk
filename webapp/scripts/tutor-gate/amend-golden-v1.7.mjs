#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.7 authoring amendment (THE RE-PIN,
 * Oct 30, 2026; charge: the App home, as the follow-on to QA's
 * Golden v1.6 filing — the ff1-112 cure's corpus refresh (Oct 30,
 * 2026, 20:15:55 PDT) left 25 cases reading stale against the
 * refreshed corpus; QA filed the materiality census + re-pin to the
 * App home and verifies on landing; no scored run counts until the
 * gold is verified current again).
 *
 *   node scripts/tutor-gate/amend-golden-v1.7.mjs
 *
 * THE CENSUS (App, this act; instruments and full table in
 * files/Golden v1.6 - Materiality Census + Re-Pin - 2026-10-30.md):
 * over QA's named population (25 cases), 26 question-pin instances
 * (20 unique chunks) carry a stamped hash the refreshed corpus no
 * longer matches. On every one of the 26, the chunk's TEXT (stem ·
 * options · keyed answer · explanation) is byte-identical between
 * the pre-refresh corpus (3095442a…, the LANDED-SEPARATION artifact)
 * and the refreshed corpus (34cbd687…); the sole chunk-side delta is
 * the citation field, and every delta is a Library Sitting #1 Lane 1
 * conform (the CFI re-basing NFPA 1031 (2014) → NFPA 1030 (2024),
 * or the FF2 label re-basing to the true authorities). On the nine
 * stratum-A pins — the Cycle 8 nine — the refreshed citation EQUALS
 * the case's standing expected.citation (the old chunk's equaled it
 * on none): the gold was conformed to the bank on Eric's tap at
 * Cycle 8, the corpus was the last surface carrying the superseded
 * strings, and the refresh retired them. No case's question, keyed
 * answer, or expected citation diverges from the refreshed corpus on
 * any pin — the material set is EMPTY, and ff1-112 itself is pinned
 * by no golden case (verified by census). The 26 are therefore
 * re-pinned here: pin stamps only, conforming nothing.
 *
 * THE ACT: the 26 pins' chunkHash stamps move to the refreshed
 * corpus's hashes; the 13 cases whose case-level bankHash mirrors a
 * re-pinned pin (the nine A + the four D) carry bankHash with it.
 * Asserted in-script, per pin: the golden's current stamp equals the
 * pre-refresh chunk's bankHash · the pre-refresh and refreshed chunk
 * texts are byte-identical · the refreshed chunk's citation equals
 * the case's expected.citation wherever the case carries one.
 * Nothing else moves in any case (deep-equality outside the pin
 * stamps + the mirrored bankHash fields, asserted in-script).
 *
 * NOT IN THIS ACT: the 32 stale CERT pins (runtime-synthesized from
 * lib/certs.ts — a source outside the refresh's write set; the drift
 * pre-exists the refresh and is masked by staleness()'s corpusMoved
 * gate). They are named in the census record as their own item and
 * are NOT re-pinned here — their cause is unadjudicated.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.6.json is READ, never written — the prior version stays
 * frozen as the record of its date; this script asserts the input
 * file's sha256 is the v1.6 of record (f9a22e72…) before amending,
 * and re-hashes it after the write. Output is golden-v1.7.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.7.json.
 * The version stamps the same live corpus (34cbd687…) — asserted,
 * not assumed. No production file is touched; no provider is
 * called; this script fires no run.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V16_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V17_PATH = join(GATE_DIR, "golden-v1.7.json");
const V16_SHA_OF_RECORD = "f9a22e72023b7ab48566f2e722f4cb5ee0ebd33903ecbc6e3d13fd963dd00ffa";
const LIVE_CORPUS_OF_RECORD = "34cbd687631b1dd6b0c9f5c816da51732b07773c65d1ea1764fa202a348d57bb";
const OLD_CORPUS_SHA_OF_RECORD = "3095442a63e99c9dc265127903d062b4288e24f7db9cf811d5294c293958aa89";
const OLD_CORPUS_PATH = join(
  WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20",
  "tutor-corpus-LANDED-SEPARATION-2026-10-28.json",
);
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

// Frozen-prior guard: the file being amended must be the v1.6 of record.
const v16Bytes = readFileSync(GOLDEN_V16_PATH);
if (sha256(v16Bytes) !== V16_SHA_OF_RECORD) {
  throw new Error(`golden-v1.6.json sha is ${sha256(v16Bytes)} — not the v1.6 of record; refusing to amend a moved prior`);
}
const v16 = readJson(GOLDEN_V16_PATH, null);
if (!v16) throw new Error("golden-v1.6.json missing — nothing to amend");

// The corpus must not have moved again since QA's verified refresh.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the verified refresh (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-pin against an unverified corpus`);
}
if (v16.corpusHash !== nowHash) {
  throw new Error("v1.6's stamp is not the live corpus — this act re-pins pins, it does not re-stamp a version; refusing");
}

// The two corpus witnesses.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-refresh corpus witness is not the 3095442a… artifact of record; refusing");
}
const oldCorpus = JSON.parse(oldCorpusBytes.toString("utf8"));
const chunksOf = (c) => c.chunks ?? c;
const liveById = new Map(chunksOf(liveCorpus).map((c) => [c.id, c]));
const oldById = new Map(chunksOf(oldCorpus).map((c) => [c.id, c]));

// QA's named stale population (Golden v1.6 filing, §4).
const POPULATION = new Set([
  "A-025", "A-026", "A-027", "A-028", "A-034", "A-H05", "A-H06", "A-054", "A-H10",
  "B-017", "B-023", "B-025", "B-H03", "D-003", "D-005", "D-009", "D-018",
  "E1-004", "E1-005", "E1-011", "E2-004", "E2-006", "E2-008", "E2-009", "E2-010",
]);

const log = {
  act: "golden v1.7 — the re-pin (App home, Oct 30, 2026; follow-on to QA's Golden v1.6 filing §4 — the ff1-112 cure's corpus refresh)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.6.json", sha256: V16_SHA_OF_RECORD },
  delta: [],
  carriedUnchanged: 0,
  notes: [],
};

const cases = v16.cases.map((c) => {
  if (!POPULATION.has(c.id)) { log.carriedUnchanged++; return c; }
  let touched = false;
  const pins = (c.pins ?? []).map((pin) => {
    if (!pin.chunkId.startsWith("q:")) return pin; // cert pins: not this act (named, unadjudicated)
    const live = liveById.get(pin.chunkId);
    const before = oldById.get(pin.chunkId);
    if (!live || !before) throw new Error(`${c.id}/${pin.chunkId}: chunk missing on one side of the refresh; refusing`);
    const liveHash = live.bankHash ?? sha256(Buffer.from(live.text ?? "", "utf8"));
    if (liveHash === pin.chunkHash) return pin; // already current
    // (a) the golden's stamp is the pre-refresh chunk's hash.
    if (before.bankHash !== pin.chunkHash) {
      throw new Error(`${c.id}/${pin.chunkId}: stamp ${pin.chunkHash.slice(0, 8)}… is not the pre-refresh bankHash; refusing`);
    }
    // (b) question/answer/explanation content byte-identical across the refresh.
    if (before.text !== live.text) {
      throw new Error(`${c.id}/${pin.chunkId}: chunk TEXT moved across the refresh — material; outside this act; refusing`);
    }
    // (c) wherever the case carries an expected citation, the refreshed chunk's citation equals it.
    if (c.expected?.citation != null && live.citation !== c.expected.citation) {
      throw new Error(`${c.id}/${pin.chunkId}: refreshed citation does not equal the case's expected citation — outside this act; refusing`);
    }
    touched = true;
    log.delta.push({
      id: c.id, chunkId: pin.chunkId, field: "pins.chunkHash",
      from: pin.chunkHash, to: liveHash,
      citationFrom: before.citation ?? null, citationTo: live.citation ?? null,
    });
    return { ...pin, chunkHash: liveHash };
  });
  if (!touched) { log.carriedUnchanged++; return c; }
  const next = { ...c, pins };
  // The case-level bankHash moves only where it mirrors a re-pinned pin's old stamp.
  if (c.bankHash != null) {
    const hit = log.delta.find((d) => d.id === c.id && d.from === c.bankHash);
    if (hit) {
      next.bankHash = hit.to;
      log.delta.push({ id: c.id, chunkId: hit.chunkId, field: "bankHash", from: hit.from, to: hit.to });
    }
  }
  // Deep-equality outside the pin stamps + the mirrored bankHash.
  const strip = (x) => {
    const y = JSON.parse(JSON.stringify(x));
    for (const p of y.pins ?? []) delete p.chunkHash;
    delete y.bankHash;
    return JSON.stringify(y);
  };
  if (strip(next) !== strip(c)) throw new Error(`${c.id}: a field besides the pin stamps / mirrored bankHash moved; refusing`);
  return next;
});

const pinDelta = log.delta.filter((d) => d.field === "pins.chunkHash");
if (pinDelta.length !== 26) throw new Error(`pin delta is ${pinDelta.length}, expected exactly 26; refusing`);
if (cases.length !== v16.cases.length) throw new Error("case count moved; refusing");
log.notes.push(
  "Census basis (App, this act): over QA's named 25 cases, 26 question-pin instances (20 unique chunks) read stale against the refreshed corpus. On all 26: chunk text byte-identical across the refresh (asserted in-script per pin); the sole chunk-side delta is the citation field, every delta a Library Sitting #1 Lane 1 conform (CFI re-basing NFPA 1031 (2014) → NFPA 1030 (2024) · FF2 label re-basing). On the nine stratum-A pins the refreshed citation equals the case's standing expected.citation (asserted in-script wherever a case carries one). Material set: EMPTY — no case's question, keyed answer, or expected citation diverges from the refreshed corpus on any pin. ff1-112 and fi1-059 are pinned by no golden case (census-verified); the refresh's cause touches no case's pins directly.",
  "NOT re-pinned in this act: 32 cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the refresh's write set). Their drift pre-exists the refresh and is masked by staleness()'s corpusMoved gate; named in the census record as their own item, cause unadjudicated.",
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). corpusHash unchanged: the version stamps the same live corpus 34cbd687… QA verified; this act moves pin stamps only.",
);

const golden = {
  version: "1.7",
  supersedes: { file: "golden-v1.6.json", version: "1.6", corpusHash: v16.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v16.corpus,
  amendment: {
    spec: "THE RE-PIN (Oct 30, 2026) — the follow-on to QA's Golden v1.6 filing §4, executed at the App home, QA verifying on landing. The ff1-112 cure's corpus refresh (20:15:55 PDT, banks + corpus + manifest in one write) left 25 cases reading stale against corpus 34cbd687…; this amendment re-stamps the 26 stale question pins in that population to the refreshed corpus's hashes (13 mirrored case-level bankHash stamps move with them). The census behind the act (files/Golden v1.6 - Materiality Census + Re-Pin - 2026-10-30.md) proves by content comparison — not by hash — that the re-pin conforms nothing: on every re-pinned chunk the text is byte-identical across the refresh, the sole delta is the citation field, every delta is a Library Sitting #1 Lane 1 conform the gold already carries (on the nine stratum-A pins the refreshed citation equals the case's expected citation, asserted in-script), and the material set is empty. NOT in this amendment: the 32 stale cert pins (runtime-synthesized from lib/certs.ts; drift pre-exists the refresh; cause unadjudicated — named as their own item in the census record) · any case's message, expected, behavior, heldOut, or stratum · the corpusHash stamp (unchanged — the same verified live corpus). Under the gold-side precedent, no scored run counts until QA verifies this re-pin landed and the gold reads current.",
    changes: "26 pins re-stamped across 25 cases (A 9 · B 5 · D 4 · E1 3 · E2 5) + 13 mirrored bankHash stamps (the nine A + the four D). The full delta is in authoring-log-v1.7.json.",
    priorAmendment: v16.amendment,
  },
  counts: v16.counts,
  cases,
};

writeJson(GOLDEN_V17_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.7.json"), log);

// Post-write frozen-prior proof: v1.6 must still hash to the record.
const v16ShaAfter = sha256(readFileSync(GOLDEN_V16_PATH));
if (v16ShaAfter !== V16_SHA_OF_RECORD) {
  throw new Error(`golden-v1.6.json moved during the act (${v16ShaAfter}) — frozen-prior discipline broken`);
}
const v17Sha = sha256(readFileSync(GOLDEN_V17_PATH));
console.log("golden v1.7 written: golden-v1.7.json");
console.log(`sha256: ${v17Sha}`);
console.log(`re-pinned: ${pinDelta.length} pins · mirrored bankHash: ${log.delta.length - pinDelta.length} · cases carried unchanged: ${log.carriedUnchanged}/${cases.length}`);
console.log(`corpusHash: ${golden.corpusHash} (unchanged — the verified live refresh) · golden-v1.6.json sha after: ${v16ShaAfter} (frozen, unchanged)`);
