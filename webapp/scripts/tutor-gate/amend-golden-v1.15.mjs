/**
 * amend-golden-v1.15.mjs — THE COMBINED AMENDMENT: the Line 2
 * cfi-029 citation conform + the censused FF-I growth ingestion +
 * the three depth-only re-tags, in ONE motion (Nov 4, 2026).
 *
 * THE SETTLED CHAIN THIS AMENDMENT FOLLOWS (v1.7's re-pin discipline
 * + v1.13's census discipline + v1.14's witness discipline): the
 * seat's Line 2 determinations struck bank item cfi-029's citation
 * (NFPA 30 (2021) §4.3, as carried in NFPA 1 (2021) Ch. 66) for the
 * in-set verdict — NFPA 1 (2024) Ch. 66 "Flammable and Combustible
 * Liquids", §§66.1–66.28. Slippy built the conform branch-side
 * (slippy/line2-cfi029-conform @ fcbf7f72); App's pass landed the
 * line byte-exact in the live bank (P1; cfi.json 76ecce42… →
 * 890aa12e…, exactly one field of one item — citation only) and then
 * STOPPED at proviso (2) of QA's original adjudication frame: any
 * corpus rebuild carries more than the one charged chunk, because
 * the corpus of record (built Oct 31, 2026) never ingested the FF-I
 * growth items the live bank has carried since the growth landing,
 * and three sample chunks re-tag in depth when the growth shifts
 * the deterministic sample selection (the v1.13 phenomenon). The
 * stopped pass restored corpus + manifest byte-exact and preserved
 * the rebuild as witness (rebuilt corpus dfc3a159…; record:
 * ~/workspace/tmp-build/cfi029-pass/PASS-RECORD.md). QA reproduced
 * the whole census in its own process and issued the COMBINED
 * AMENDMENT FRAME v1.15 (files/Line 2 cfi-029 - Combined Amendment
 * Frame v1.15 (QA) - 2026-11-04.md), extending proviso (2) to (2′):
 * the rebuild's delta is exactly the censused set, satisfied by a
 * ruled rebuild reproducing dfc3a159… byte-exact — any other hash
 * reopens the stop and the frame does not attach. QA certified
 * continuity WHOLE over the combined set on those terms; the seat
 * ratified the extended frame and ordered the combined pass fired
 * between runs, the streak CONTINUING on the amended golden (Runs
 * 29–32 certified tutor BEHAVIOR against this corpus; a one-line
 * citation truth-correction is not a behavior failure).
 *
 * THE NAMED SET (the ONLY movement this amendment carries):
 * (1) q:cfi-029 — bankHash e9e6488e… → 9392d950… and citation →
 *     the conformed text; pinned by exactly one golden case,
 *     E2-004, whose pin re-stamps in this act.
 * (2) Nine ADDED chunks — q:ff1-fe-001…008, q:ff1-fe-010 (fe-009
 *     held out, correctly absent): the FF-I growth ingestion.
 *     Zero-pin census asserted in-script: no golden case pins any
 *     of these ids; nothing stales on their arrival. Chunks
 *     818 → 827 · questions 745 → 754.
 * (3) Three depth-only re-tags — q:ff1-015 · q:ff1-116 · q:ff1-123:
 *     the depth field only, bankHash IDENTICAL on all three; no
 *     pin can stale, since a question chunk's hash is its bankHash.
 * REMOVED: none. Glossary: proven not a delta (byte-identical
 * across the rebuild). The manifest's sole movement beyond the
 * corpusHash/count stamps is its generatedAt build clock.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.14.json is READ, never written — the prior version stays
 * frozen; this script asserts the input file's sha256 is the v1.14
 * of record (5a90e8cc…) before amending and re-hashes it after the
 * write. Output is golden-v1.15.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.15.json. The gate-lib
 * ACTIVE pointer moves LAST, separately, after this file is verified
 * readable. The streak continuity act records in the gate state in
 * the same motion (streak.json: fingerprint corpusHash re-stamped,
 * the certified streak standing at 3, the adjudication inscribed).
 * No provider is called; this script fires no run. Run 33 (tonight,
 * Nov 5 00:05 PT) reads the amended lineage BY DESIGN under the
 * ratified frame. QA's reproduction (bankHashOf values, the
 * chunk-diff, the re-stamp targets) precedes any fire of the fifth
 * composition; if any term of the frame fails at the act, the
 * certification does not attach and the seat's HOLD governs.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V114_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V115_PATH = join(GATE_DIR, "golden-v1.15.json");
const V114_SHA_OF_RECORD = "5a90e8cc502c95b7f478b529771c8b10ea42c8adfecb27f71972c4c1244cda2d";
const OLD_CORPUS_SHA_OF_RECORD = "2ec52f55fd4ba3ec367d38b29f6e5a277bee478d1071fde1c833bad601033eaa";
const NEW_CORPUS_SHA_OF_RECORD = "dfc3a159bc6838303fd78afddfd3b703b28e595608ded6e9ef1c6684f2a06186";
const BANK_SHA_BEFORE = "76ecce427b0134c75a5f22fa4d40be3357f4ce8fffceaef26f35be160e024dc4";
const BANK_SHA_AFTER = "890aa12efbceede7633ee44948b68660632bdc2ad4ac4b3ea087398192a362bd";
const OLD_CFI029_BANKHASH = "e9e6488e442a7e971d485538afc085b2685adadf7e05d1f025be5af2e5d081d1";
const NEW_CFI029_BANKHASH = "9392d9506ccb51c9c7cc5ffc159e20650fc76daac9b1eb632e0481955d35472b";
const CITATION_FROM = "NFPA 30 (2021) §4.3 (classification of liquids), as carried in NFPA 1 (2021), Ch. 66";
const CITATION_TO = "NFPA 1 (2024) Ch. 66 \"Flammable and Combustible Liquids\", §§66.1–66.28";
const ADDED_CHUNKS = [
  "q:ff1-fe-001", "q:ff1-fe-002", "q:ff1-fe-003", "q:ff1-fe-004", "q:ff1-fe-005",
  "q:ff1-fe-006", "q:ff1-fe-007", "q:ff1-fe-008", "q:ff1-fe-010",
];
const RETAGGED_CHUNKS = ["q:ff1-015", "q:ff1-116", "q:ff1-123"];
const PASS_DIR = join(WEBAPP, "..", "..", "..", "tmp-build", "cfi029-pass");
const OLD_CORPUS_PATH = join(PASS_DIR, "before", "corpus.json");
const WITNESS_REBUILT_PATH = join(PASS_DIR, "rebuilt-corpus.json");
const OLD_BANK_PATH = join(PASS_DIR, "before", "cfi.json");

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const sha256Text = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const chunkHashOf = (c) => c.bankHash ?? sha256(Buffer.from(c.text ?? "", "utf8"));
// bankHashOf, inlined verbatim from scripts/build-tutor-corpus.mjs
// (importing the builder would execute its writes). Spec §2.4 form.
const bankHashOf = (q) => sha256Text(JSON.stringify([
  q.stem, q.options, q.answerIndex, q.explanation, q.citation ?? null,
  q.answerIndices ?? null, q.correctOrder ?? null,
]));

// Frozen-prior guard: the file being amended must be the v1.14 of record.
const v114Bytes = readFileSync(GOLDEN_V114_PATH);
if (sha256(v114Bytes) !== V114_SHA_OF_RECORD) {
  throw new Error(`golden-v1.14.json sha is ${sha256(v114Bytes)} — not the v1.14 of record; refusing to amend a moved prior`);
}
const v114 = readJson(GOLDEN_V114_PATH, null);
if (!v114) throw new Error("golden-v1.14.json missing — nothing to amend");
if (v114.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.14's stamp is not the pre-amendment corpus — this act follows the ratified v1.15 frame only; refusing");
}

// Proviso (2′) by identity: the live corpus IS the witness rebuild,
// byte-exact, and the manifest stamps its hash.
const liveCorpusBytes = readFileSync(join(WEBAPP, "data/tutor/corpus.json"));
if (sha256(liveCorpusBytes) !== NEW_CORPUS_SHA_OF_RECORD) {
  throw new Error(`live corpus is ${sha256(liveCorpusBytes).slice(0, 8)}… — not the ruled rebuild (${NEW_CORPUS_SHA_OF_RECORD.slice(0, 8)}…); the stop reopens; refusing`);
}
const witnessBytes = readFileSync(WITNESS_REBUILT_PATH);
if (sha256(witnessBytes) !== NEW_CORPUS_SHA_OF_RECORD || !liveCorpusBytes.equals(witnessBytes)) {
  throw new Error("live corpus is not byte-identical to the preserved witness rebuild; refusing");
}
if (currentCorpusHash() !== NEW_CORPUS_SHA_OF_RECORD) {
  throw new Error("the manifest does not stamp dfc3a159… — the ruled rebuild is not installed; refusing");
}

// The pre-amendment corpus witness must be the corpus of record.
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-amendment corpus witness is not the 2ec52f55… artifact of record; refusing");
}
const liveCorpus = JSON.parse(liveCorpusBytes.toString("utf8"));
const oldCorpus = JSON.parse(oldCorpusBytes.toString("utf8"));
const chunksOf = (c) => c.chunks ?? c;
const liveById = new Map(chunksOf(liveCorpus).map((c) => [c.id, c]));
const oldById = new Map(chunksOf(oldCorpus).map((c) => [c.id, c]));

// THE CHUNK CENSUS — the delta must be exactly the named set.
const added = [...liveById.keys()].filter((id) => !oldById.has(id)).sort();
const removed = [...oldById.keys()].filter((id) => !liveById.has(id)).sort();
if (JSON.stringify(added) !== JSON.stringify([...ADDED_CHUNKS].sort())) {
  throw new Error(`added chunks ${JSON.stringify(added)} — not the nine growth chunks of the frame; refusing`);
}
if (removed.length) throw new Error(`removed chunks ${JSON.stringify(removed)} — the frame removes none; refusing`);
const movedFields = new Map(); // chunkId -> sorted differing field names
for (const [id, now] of liveById) {
  const before = oldById.get(id);
  if (!before) continue;
  const fields = [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(now[k])).sort();
  if (fields.length) movedFields.set(id, fields);
}
const movedIds = [...movedFields.keys()].sort();
const expectedMoved = ["q:cfi-029", ...RETAGGED_CHUNKS].sort();
if (JSON.stringify(movedIds) !== JSON.stringify(expectedMoved)) {
  throw new Error(`moved chunks ${JSON.stringify(movedIds)} — not the frame's named set (q:cfi-029 + the three re-tags); refusing`);
}
if (JSON.stringify(movedFields.get("q:cfi-029")) !== JSON.stringify(["bankHash", "citation"])) {
  throw new Error(`q:cfi-029 moved fields ${JSON.stringify(movedFields.get("q:cfi-029"))} — bankHash + citation only; refusing`);
}
const cfiOld = oldById.get("q:cfi-029"); const cfiNew = liveById.get("q:cfi-029");
if (cfiOld.bankHash !== OLD_CFI029_BANKHASH || cfiNew.bankHash !== NEW_CFI029_BANKHASH) {
  throw new Error("q:cfi-029's bankHash does not move e9e6488e… → 9392d950… as adjudicated; refusing");
}
if (cfiNew.citation !== CITATION_TO || cfiOld.text !== cfiNew.text) {
  throw new Error("q:cfi-029's citation is not the conformed text, or its chunk text moved; refusing");
}
const retagDetail = [];
for (const id of RETAGGED_CHUNKS) {
  if (JSON.stringify(movedFields.get(id)) !== JSON.stringify(["depth"])) {
    throw new Error(`${id} moved fields ${JSON.stringify(movedFields.get(id))} — depth only; refusing`);
  }
  const b = oldById.get(id); const n = liveById.get(id);
  if (b.bankHash !== n.bankHash) throw new Error(`${id}: bankHash moved on a depth re-tag — a pin could stale; refusing`);
  retagDetail.push({ chunkId: id, field: "depth", from: b.depth, to: n.depth, bankHash: n.bankHash });
}

// Bank-level materiality: the live CFI bank differs from the pre-pass
// bank in exactly one field of exactly one item — cfi-029.citation —
// and bankHashOf reproduces both chunk stamps off the bank items.
const oldBankBytes = readFileSync(OLD_BANK_PATH);
if (sha256(oldBankBytes) !== BANK_SHA_BEFORE) throw new Error("the pre-pass bank witness is not the 76ecce42… artifact; refusing");
const liveBankBytes = readFileSync(join(WEBAPP, "data/questions/cfi.json"));
if (sha256(liveBankBytes) !== BANK_SHA_AFTER) throw new Error(`live cfi.json is ${sha256(liveBankBytes).slice(0, 8)}… — not P1's landed bank (890aa12e…); refusing`);
const oldBank = new Map(JSON.parse(oldBankBytes.toString("utf8")).map((q) => [q.id, q]));
const liveBank = new Map(JSON.parse(liveBankBytes.toString("utf8")).map((q) => [q.id, q]));
if (oldBank.size !== liveBank.size) throw new Error("the CFI bank's item count moved; refusing");
for (const [id, o] of oldBank) {
  const n = liveBank.get(id);
  if (!n) throw new Error(`bank item ${id} missing after P1; refusing`);
  const diffs = [...new Set([...Object.keys(o), ...Object.keys(n)])].filter((k) => JSON.stringify(o[k]) !== JSON.stringify(n[k]));
  if (id === "cfi-029") {
    if (JSON.stringify(diffs) !== JSON.stringify(["citation"]) || o.citation !== CITATION_FROM || n.citation !== CITATION_TO) {
      throw new Error("cfi-029's bank diff is not exactly the citation conform; refusing");
    }
  } else if (diffs.length) {
    throw new Error(`bank item ${id} moved fields ${JSON.stringify(diffs)} — P1 was one field of one item; refusing`);
  }
}
if (bankHashOf(oldBank.get("cfi-029")) !== OLD_CFI029_BANKHASH) throw new Error("bankHashOf(old cfi-029) does not reproduce e9e6488e…; refusing");
if (bankHashOf(liveBank.get("cfi-029")) !== NEW_CFI029_BANKHASH) throw new Error("bankHashOf(new cfi-029) does not reproduce 9392d950…; refusing");

// Zero-pin census on the growth chunks + the sole-pin census on
// q:cfi-029, over the golden of record.
for (const kase of v114.cases) {
  for (const pin of kase.pins ?? []) {
    if (ADDED_CHUNKS.includes(pin.chunkId)) {
      throw new Error(`${kase.id} pins growth chunk ${pin.chunkId} — the zero-pin census fails; refusing`);
    }
  }
}
const cfi029Pinners = v114.cases.filter((c) => (c.pins ?? []).some((p) => p.chunkId === "q:cfi-029")).map((c) => c.id);
if (JSON.stringify(cfi029Pinners) !== JSON.stringify(["E2-004"])) {
  throw new Error(`q:cfi-029 is pinned by ${JSON.stringify(cfi029Pinners)} — E2-004 alone in the frame; refusing`);
}

// The stale CERT pin set must be identical pre/post install (v1.14 form).
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v114.cases) {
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

// No case message or expected text anywhere quotes the struck
// citation (the conform carries no Class I message limb).
const goldenText = JSON.stringify(v114.cases);
if (goldenText.includes("NFPA 30 (2021)")) {
  throw new Error("a golden case quotes the struck citation — a message limb the frame does not name; refusing");
}

// The re-pin, case by case — exactly one pin stamp moves.
const log = {
  act: "golden v1.15 — THE COMBINED AMENDMENT (App home, Nov 4, 2026): the Line 2 cfi-029 citation conform + the censused FF-I growth ingestion + the three depth-only re-tags, in one motion under QA's Combined Amendment Frame v1.15 (proviso 2′; continuity certified whole by QA; ratified at the seat)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.14.json", sha256: V114_SHA_OF_RECORD },
  frame: "files/Line 2 cfi-029 - Combined Amendment Frame v1.15 (QA) - 2026-11-04.md",
  delta: [],
  carriedUnchanged: 0,
  notes: [],
};
const strip = (c) => {
  const y = JSON.parse(JSON.stringify(c));
  for (const p of y.pins ?? []) delete p.chunkHash;
  delete y.bankHash;
  return JSON.stringify(y);
};
const cases = v114.cases.map((kase) => {
  const next = JSON.parse(JSON.stringify(kase));
  let touched = false;
  for (const pin of next.pins ?? []) {
    if (pin.chunkId === "q:cfi-029") {
      if (kase.id !== "E2-004") throw new Error(`${kase.id} pins q:cfi-029 — outside the frame; refusing`);
      if (pin.chunkHash !== chunkHashOf(cfiOld)) {
        throw new Error(`E2-004/q:cfi-029: stamp ${pin.chunkHash.slice(0, 8)}… is not the pre-amendment chunk bankHash; refusing`);
      }
      log.delta.push({ class: "pin-restamp", id: kase.id, chunkId: pin.chunkId, field: "pins.chunkHash", from: pin.chunkHash, to: chunkHashOf(cfiNew) });
      pin.chunkHash = chunkHashOf(cfiNew);
      touched = true;
    } else if (pin.chunkId.startsWith("q:")) {
      const live = liveById.get(pin.chunkId);
      if (!live || chunkHashOf(live) !== pin.chunkHash) {
        throw new Error(`${kase.id}/${pin.chunkId}: a question pin outside the named set reads stale against the ruled rebuild — outside this act; refusing`);
      }
    }
  }
  // The case-level bankHash moves only where it mirrors a re-pinned
  // pin's old stamp (v1.14 rule). E2-004's is null; assert none moves.
  if (next.bankHash != null) {
    const hit = log.delta.find((d) => d.id === kase.id && d.from === next.bankHash);
    if (hit) throw new Error(`${kase.id}: a mirrored bankHash move exists — the frame names none (E2-004's bankHash is null); refusing`);
  }
  if (strip(next) !== strip(kase)) throw new Error(`${kase.id}: a field besides the pin stamp moved; refusing`);
  if (!touched) log.carriedUnchanged++;
  return next;
});
for (const id of ADDED_CHUNKS) log.delta.push({ class: "growth-ingestion", chunkId: id, note: "new chunk id — zero golden pins (census asserted in-script); ingested from the live FF-I bank at its verified pin" });
for (const d of retagDetail) log.delta.push({ class: "depth-retag", ...d, note: "depth field only — bankHash identical; no pin can stale" });
const pinDelta = log.delta.filter((d) => d.class === "pin-restamp");
if (pinDelta.length !== 1) throw new Error(`pin re-stamps ${pinDelta.length} — exactly one (E2-004/q:cfi-029) in the frame; refusing`);
const carriedChunks = oldById.size - movedIds.length;
log.notes.push(
  `Census basis (App, this act; QA reproduced in its own process under the frame): the ruled rebuild reproduces the stopped pass's witness byte-exact — live corpus sha256 dfc3a159… == witness rebuilt-corpus.json, satisfying proviso (2′) by identity. Chunk census against the corpus of record (2ec52f55…, preserved at the pass's before-copies): ADDED exactly the nine FF-I growth chunks q:ff1-fe-001…008 + q:ff1-fe-010 (fe-009 held out, correctly absent — the corpus of record never ingested the growth landing; chunks 818 → 827, questions 745 → 754) · REMOVED none · MOVED exactly four: q:cfi-029 (bankHash + citation only, chunk text identical) and q:ff1-015 / q:ff1-116 / q:ff1-123 (depth only, bankHash identical — the v1.13 re-tag phenomenon). ${carriedChunks} chunks carried byte-identical. Zero-pin census: no golden case pins any growth chunk id. Bank materiality: the live CFI bank differs from the pre-pass bank (76ecce42…) in exactly one field of one item (cfi-029.citation, "${CITATION_FROM}" → "${CITATION_TO}"); bankHashOf reproduced in-script off both bank items (e9e6488e… == E2-004's pin exactly → 9392d950…, the re-stamp). The manifest's only non-content movement is its generatedAt build clock; glossary.json byte-identical across the rebuild (c03b7473…) — not a delta.`,
  `The one pin re-stamp: E2-004 / q:cfi-029 e9e6488e442a… → 9392d9506ccb…, its old stamp asserted equal to the pre-amendment chunk's bankHash before moving. E2-004's case-level bankHash is null — no mirrored move exists or was made; its per-case corpusHash authoring stamp (3095442a…) is never re-stamped (standing discipline). No golden case quotes the struck citation anywhere (asserted: "NFPA 30 (2021)" occurs zero times in v1.14) — the conform carries no message limb. Every other question pin is asserted LIVE against the ruled rebuild at its v1.14 stamp; deep-equality outside the one pin stamp is asserted per case.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set). They remain the named residue of the v1.7 census §6, cause unadjudicated. Counts unchanged (210 authored · 180 nightly · 30 held-out). The version's corpusHash re-stamps 2ec52f55… → dfc3a159…. The golden's descriptive corpus block is carried from v1.14 unchanged (authoring-era stamp, as v1.14 itself carried v1.13's; the live tutor manifest reads 754 questions / 827 chunks after this rebuild). The streak continuity act records in the gate state in the same motion: streak.json's fingerprint corpusHash re-stamps to dfc3a159… and the certified streak stands at 3, continuing on the amended golden per the seat's word (QA's reasoning: Runs 29–32 certified tutor behavior against this corpus; a one-line citation truth-correction + a censused growth ingestion is not a behavior failure, and a reset would price it as one). Run 33 (tonight) reads the amended lineage by design. QA's reproduction precedes any fire of the fifth composition (delta: data/questions/cfi.json + data/tutor/corpus.json + data/tutor/manifest.json off the fourth's worded args b10db272…, fired in order after the fourth lands).`,
);

const golden = {
  version: "1.15",
  supersedes: { file: "golden-v1.14.json", version: "1.14", corpusHash: v114.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: NEW_CORPUS_SHA_OF_RECORD,
  corpus: v114.corpus,
  amendment: {
    spec: "THE COMBINED AMENDMENT (Nov 4, 2026) — Line 2 / cfi-029, executed at the App home under QA's Combined Amendment Frame v1.15, ratified at the seat, QA reproducing before any fire. The seat's Line 2 determinations struck cfi-029's citation (NFPA 30 (2021) §4.3 as carried in NFPA 1 (2021) Ch. 66) for NFPA 1 (2024) Ch. 66 §§66.1–66.28; the line landed byte-exact in the bank (890aa12e…) in App's pass, which then STOPPED at the original proviso (2) — any rebuild carries more than the charged chunk — restored corpus + manifest byte-exact, and preserved its rebuild as witness (dfc3a159…). QA reproduced the census whole (chunk-diff · bankHashOf both values · zero-pin census) and issued the combined frame: proviso (2′) names the delta as exactly the censused set — q:cfi-029 (bankHash + citation) · the nine FF-I growth chunks the Oct 31 corpus never ingested (new ids, zero golden pins) · the three depth-only re-tags q:ff1-015/116/123 (bankHash identical; no pin can stale) — satisfied by a ruled rebuild reproducing dfc3a159… byte-exact (any other hash reopens the stop; the frame does not attach). This amendment re-stamps exactly one pin (E2-004 / q:cfi-029, e9e6488e… → 9392d950…, asserted against the witness chunk before moving) and the version corpusHash (2ec52f55… → dfc3a159…); every other case carries byte-identical (deep-equality outside the pin stamp asserted in-script); the stale cert-pin set is asserted identical pre/post install (the v1.7 §6 residue, not this act). Continuity is certified WHOLE over the combined set by QA on the frame's terms; the streak continues on the amended golden (the continuity act is recorded in streak.json in the same motion — fingerprint re-stamped, certified streak standing at 3). Run 33 tonight reads the amended lineage by design. NOT in this amendment: any case's expected, behavior, message, heldOut, stratum, or per-case corpusHash authoring stamp · the stale cert pins · any bank beyond cfi-029's one citation field.",
    changes: `1 pin re-stamped (E2-004 / q:cfi-029) + the version corpusHash re-stamp 2ec52f55… → dfc3a159… · the corpus delta it follows: 9 growth chunks ingested (zero-pin) · 3 depth-only re-tags (bankHash identical) · 814 chunks carried byte-identical. ${log.carriedUnchanged} cases carried byte-identical. The full delta is in authoring-log-v1.15.json.`,
    priorAmendment: v114.amendment,
  },
  counts: v114.counts,
  cases,
};

writeJson(GOLDEN_V115_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.15.json"), log);

// Post-write guards: the prior stays frozen, the new file reads back.
if (sha256(readFileSync(GOLDEN_V114_PATH)) !== V114_SHA_OF_RECORD) {
  throw new Error("golden-v1.14.json moved during the act — the frozen prior is breached");
}
const back = readJson(GOLDEN_V115_PATH, null);
if (!back || back.corpusHash !== NEW_CORPUS_SHA_OF_RECORD || back.cases.length !== v114.cases.length) {
  throw new Error("golden-v1.15.json does not read back as written; the ACTIVE pointer must NOT move");
}
const e2004 = back.cases.find((c) => c.id === "E2-004");
const pin = (e2004.pins ?? []).find((p) => p.chunkId === "q:cfi-029");
if (!pin || pin.chunkHash !== NEW_CFI029_BANKHASH) {
  throw new Error("E2-004's q:cfi-029 pin does not read back at 9392d950…; the ACTIVE pointer must NOT move");
}
console.log(`golden v1.15 authored — corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${NEW_CORPUS_SHA_OF_RECORD.slice(0, 8)}… · 1 pin re-stamped (E2-004/q:cfi-029) · 9 growth chunks ingested (zero-pin) · 3 depth re-tags · ${log.carriedUnchanged} cases carried byte-identical · stale cert set unchanged (${staleCertAfter.length}) · v1.14 frozen at ${V114_SHA_OF_RECORD.slice(0, 8)}…`);
