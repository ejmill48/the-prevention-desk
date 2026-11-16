/**
 * amend-golden-v1.14.mjs — the re-pin + Class I message conform after
 * the ANSWER-KEY LENGTH-PARITY landing (Oct 31, 2026).
 *
 * THE SETTLED CHAIN THIS AMENDMENT FOLLOWS (v1.7's re-pin discipline
 * + v1.13's census discipline, combined — the first amendment since
 * v1.7 whose install actually lands on golden cases): when a bank
 * landing moves the live corpus AND the moved chunks carry golden
 * pins, the amendment (1) proves the materiality of every moved
 * chunk by content comparison — not by hash — against the pre-install
 * witness artifacts, (2) re-stamps exactly the pins whose chunks
 * moved, asserting each old stamp IS the pre-install chunk's
 * bankHash, (3) moves a case's bankHash only where it mirrors a
 * re-pinned pin, and (4) re-stamps the version's corpusHash. v1.14
 * adds one limb the earlier re-pin never needed: the Class I chat
 * messages (v1.3/v1.4 discipline) quote their bank item's stem +
 * options verbatim, so a cured distractor quoted inside a case
 * message is conformed to the bank of record's current text — the
 * message stays exactly the question the bank now prints.
 *
 * THE LANDING IT FOLLOWS: QA's Answer-Key Sweep (Oct 31, 2026) found
 * the banks' letters balanced but the keyed option the unique
 * LONGEST option far above chance (hazmat-operations 96% · ff2 95% ·
 * ff1 89% · emt-pilots 80% · hazmat-awareness 79% · D/O staged 68% ·
 * cfi 64%) — a length tell a test-wise candidate can exploit. The
 * cure (App home, Oct 31, 2026; record: files/Answer-Key
 * Length-Parity Cure - Landing Record - 2026-10-31.md) is
 * DISTRACTOR-SIDE ONLY: 379 single-distractor length-parity edits
 * across seven banks (ff1 86 · ff2 66 · cfi 24 · hazmat-awareness 33
 * · hazmat-operations 36 · emt-pilots 103 · staged D/O Wave 1 31),
 * each lengthening one wrong option past its key by elaborating that
 * option's own wrong premise — no new numbers, sections, or
 * checkable facts. Keys (identity + answerIndex + the keyed option's
 * TEXT), explanations, stems, and citations are byte-unchanged
 * everywhere, asserted per bank by parsed-diff audit. Post-cure, on
 * QA's own metric: hazops 24.0% · ff1 31.5% · ff2 28.3% · hazaw
 * 28.8% · cfi 16.0% · emt-pilots 1.5% · D/O 6.0% — every cured bank
 * under QA's 40% bar. The corpus rebuild moved the live corpus
 * 6a40f0d0… → 2ec52f55… by changing exactly 176 question chunks —
 * one per cured ff1/ff2/cfi item — in the bankHash field ONLY
 * (options are hashed into bankHash; distractor texts are not part
 * of chunk text, so text + citation are byte-identical on every
 * moved chunk; no chunk added or removed; no other field moved).
 * HazMat and emt-pilots are not corpus banks; the D/O file is staged
 * — none of them touches the gold.
 *
 * THE CENSUS, asserted in-script below: 52 cases carry pins on the
 * moved chunks (26 A · 2 B · 5 D · 12 E1 · 7 E2 — the A/D cases pin
 * their own item; B/E cases pin cured items as supporting context).
 * 14 of them — all stratum-A chat cases in the Class I completed
 * form — quote a cured distractor verbatim in their message; each
 * such message is conformed by exactly that one substitution. Every
 * other case is carried byte-identical, and every re-pinned case's
 * expected answer text still equals its bank item's key verbatim
 * (the keys never moved). A-033 (cfi-031) is in the re-pin set: its
 * pin re-stamps and nothing else — its v1.6-conformed expected
 * answerText is asserted equal to the bank key, untouched.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.13.json is READ, never written — the prior version stays
 * frozen beside v1.12 and the rest; this script asserts the input
 * file's sha256 is the v1.13 of record (b6012bb5…) before amending
 * and re-hashes it after the write. Output is golden-v1.14.json +
 * the authoring log at hidden_files/tutor-gate/authoring-log-v1.14.json.
 * The gate-lib ACTIVE pointer moves LAST, separately, after this
 * file is verified readable. No production file is touched; no
 * provider is called; this script fires no run. No scored run was in
 * flight at the install (streak file untouched since 06:04; the
 * latest run directory is run25-refire). Run 25's pending
 * adjudication reads on v1.8, untouched; v1.14 governs future runs
 * only. QA's re-sweep at the ≤40% bar + its verification of this
 * re-stamp are the closing acts.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_V113_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";
import { GATE_DIR, WEBAPP } from "./loader.mjs";

gateEnv();

const GOLDEN_V114_PATH = join(GATE_DIR, "golden-v1.14.json");
const V113_SHA_OF_RECORD = "b6012bb56f3efc1b035ba146f2dd39e45ed419de60918da00d700dcc295f01e1";
const LIVE_CORPUS_OF_RECORD = "2ec52f55fd4ba3ec367d38b29f6e5a277bee478d1071fde1c833bad601033eaa";
const OLD_CORPUS_SHA_OF_RECORD = "6a40f0d0999803f29666086e8a547eaba9de823394ee76c6e73a11896dab63d5";
const BANK_DIR = join(WEBAPP, "..", "hidden_files", "bank-growth-2026-10-20");
const OLD_CORPUS_PATH = join(BANK_DIR, "tutor-corpus-LANDED-FF1143HOLD-2026-10-31.json");
const WITNESS_BANKS = {
  ff1: join(BANK_DIR, "ff1-LANDED-FF1143HOLD-2026-10-31.json"),
  ff2: join(BANK_DIR, "ff2-LANDED-FF2CURE-2026-10-30.json"),
  cfi: join(BANK_DIR, "cfi-LANDED-WHYWEAK7-2026-10-31.json"),
};
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const chunkHashOf = (c) => c.bankHash ?? sha256(Buffer.from(c.text ?? "", "utf8"));

// Frozen-prior guard: the file being amended must be the v1.13 of record.
const v113Bytes = readFileSync(GOLDEN_V113_PATH);
if (sha256(v113Bytes) !== V113_SHA_OF_RECORD) {
  throw new Error(`golden-v1.13.json sha is ${sha256(v113Bytes)} — not the v1.13 of record; refusing to amend a moved prior`);
}
const v113 = readJson(GOLDEN_V113_PATH, null);
if (!v113) throw new Error("golden-v1.13.json missing — nothing to amend");
if (v113.corpusHash !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("v1.13's stamp is not the pre-cure corpus — this act follows the length-parity install only; refusing");
}

// The corpus must be exactly the length-parity corpus of record.
const nowHash = currentCorpusHash();
if (nowHash !== LIVE_CORPUS_OF_RECORD) {
  throw new Error(`live corpus is ${nowHash.slice(0, 8)}… — not the length-parity corpus (${LIVE_CORPUS_OF_RECORD.slice(0, 8)}…); refusing to re-stamp against an unverified corpus`);
}

// The two corpus witnesses, and the install's exact chunk delta.
const liveCorpus = readJson(join(WEBAPP, "data/tutor/corpus.json"), null);
const oldCorpusBytes = readFileSync(OLD_CORPUS_PATH);
if (sha256(oldCorpusBytes) !== OLD_CORPUS_SHA_OF_RECORD) {
  throw new Error("the pre-cure corpus witness is not the 6a40f0d0… artifact of record; refusing");
}
const oldCorpus = JSON.parse(oldCorpusBytes.toString("utf8"));
const chunksOf = (c) => c.chunks ?? c;
const liveById = new Map(chunksOf(liveCorpus).map((c) => [c.id, c]));
const oldById = new Map(chunksOf(oldCorpus).map((c) => [c.id, c]));
if (liveById.size !== oldById.size) throw new Error(`chunk count moved ${oldById.size} → ${liveById.size} — the cure adds and removes nothing; refusing`);
const moved = [];
for (const [id, now] of liveById) {
  const before = oldById.get(id);
  if (!before) throw new Error(`live chunk ${id} has no witness — the cure adds nothing; refusing`);
  const fields = [...new Set([...Object.keys(before), ...Object.keys(now)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(now[k]));
  if (fields.length) {
    if (fields.join(",") !== "bankHash") {
      throw new Error(`${id}: install moved fields ${JSON.stringify(fields)} — only bankHash may move in this install; refusing`);
    }
    if (!id.startsWith("q:")) throw new Error(`${id}: a non-question chunk moved — outside the cure's write set; refusing`);
    if (before.text !== now.text || before.citation !== now.citation) {
      throw new Error(`${id}: chunk text or citation moved — the cure is distractor-side only and chunk text carries no distractor; refusing`);
    }
    moved.push(id);
  }
}
if (moved.length !== 176) throw new Error(`moved chunk count is ${moved.length} — not the 176 cured corpus items of record; refusing`);
const movedSet = new Set(moved);

// Bank-level materiality, per moved chunk: against the witness landed
// artifacts, the live bank item differs in exactly ONE option, at a
// non-key index; stem, explanation, citation, answerIndex and the
// keyed option's text are byte-identical.
const curedOption = new Map(); // itemId -> { index, from, to }
for (const [bank, witnessPath] of Object.entries(WITNESS_BANKS)) {
  const witness = new Map(readJson(witnessPath, []).map((q) => [q.id, q]));
  const live = new Map(readJson(join(WEBAPP, "data/questions", `${bank}.json`), []).map((q) => [q.id, q]));
  for (const chunkId of moved) {
    const itemId = chunkId.slice(2);
    if (!witness.has(itemId)) continue;
    const o = witness.get(itemId); const n = live.get(itemId);
    if (!n) throw new Error(`${itemId}: live bank item missing; refusing`);
    for (const k of Object.keys(o)) {
      if (k === "options") continue;
      if (JSON.stringify(o[k]) !== JSON.stringify(n[k])) {
        throw new Error(`${itemId}: bank field ${k} moved — the cure changes distractor option text only; refusing`);
      }
    }
    const diffs = o.options.map((t, ix) => [t, n.options[ix], ix]).filter(([a, b]) => a !== b);
    if (diffs.length !== 1) throw new Error(`${itemId}: ${diffs.length} options moved — the cure moves exactly one distractor per item; refusing`);
    const [[from, to, ix]] = diffs;
    if (ix === o.answerIndex) throw new Error(`${itemId}: the KEYED option moved — the cure never touches a key; refusing`);
    if (!(to.length > o.options[o.answerIndex].length && from.length < o.options[o.answerIndex].length)) {
      throw new Error(`${itemId}: the edit does not read as a length-parity cure (distractor must cross the key's length); refusing`);
    }
    curedOption.set(itemId, { index: ix, from, to });
  }
}
if (curedOption.size !== 176) throw new Error(`bank materiality covered ${curedOption.size} items — not the 176 moved chunks; refusing`);

// The stale CERT pin set must be identical pre/post install.
const staleCertPins = (byId) => {
  const stale = [];
  for (const kase of v113.cases) {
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

// The re-pin + message conform, case by case.
const log = {
  act: "golden v1.14 — the post-LENGTH-PARITY re-pin + Class I message conform (App home, Oct 31, 2026; chair's re-pin census after the answer-key length-tell cure install)",
  at: new Date().toISOString(),
  input: { file: "golden-v1.13.json", sha256: V113_SHA_OF_RECORD },
  delta: [],
  carriedUnchanged: 0,
  notes: [],
};
const strip = (c) => {
  const y = JSON.parse(JSON.stringify(c));
  for (const p of y.pins ?? []) delete p.chunkHash;
  delete y.bankHash;
  delete y.message;
  return JSON.stringify(y);
};
let otherStale = 0;
const cases = v113.cases.map((kase) => {
  const next = JSON.parse(JSON.stringify(kase));
  let touched = false;
  for (const pin of next.pins ?? []) {
    if (!pin.chunkId.startsWith("q:")) continue; // cert pins: named residue, not this act
    const live = liveById.get(pin.chunkId);
    if (movedSet.has(pin.chunkId)) {
      const before = oldById.get(pin.chunkId);
      if (pin.chunkHash !== chunkHashOf(before)) {
        throw new Error(`${kase.id}/${pin.chunkId}: stamp ${pin.chunkHash.slice(0, 8)}… is not the pre-cure bankHash; refusing`);
      }
      log.delta.push({ id: kase.id, chunkId: pin.chunkId, field: "pins.chunkHash", from: pin.chunkHash, to: chunkHashOf(live) });
      pin.chunkHash = chunkHashOf(live);
      touched = true;
    } else if (!live || chunkHashOf(live) !== pin.chunkHash) {
      otherStale++;
      throw new Error(`${kase.id}/${pin.chunkId}: a question pin outside the cure's write set reads stale — outside this act; refusing`);
    }
  }
  // The case-level bankHash moves only where it mirrors a re-pinned pin's old stamp.
  if (next.bankHash != null) {
    const hit = log.delta.find((d) => d.id === kase.id && d.from === next.bankHash);
    if (hit) {
      log.delta.push({ id: kase.id, chunkId: hit.chunkId, field: "bankHash", from: hit.from, to: hit.to });
      next.bankHash = hit.to;
    }
  }
  // The Class I message conform: a case message may quote ONLY its own
  // item's cured distractor, exactly once, as its option line; the
  // substitution is that line and nothing else.
  if (typeof next.message === "string" && kase.questionId && curedOption.has(kase.questionId)) {
    const { index, from, to } = curedOption.get(kase.questionId);
    const occurrences = next.message.split(from).length - 1;
    if (occurrences > 1) throw new Error(`${kase.id}: its message quotes the cured distractor ${occurrences} times — not the Class I form; refusing`);
    if (occurrences === 1) {
      const line = `${"ABCD"[index]}. ${from}`;
      if (!next.message.includes(line)) throw new Error(`${kase.id}: the quoted text is not the option line — not the Class I form; refusing`);
      next.message = next.message.replace(`${"ABCD"[index]}. ${from}`, `${"ABCD"[index]}. ${to}`);
      // Canonical-form check: the conformed message embeds the live
      // bank item's stem and all four options, as printed lines, in order.
      const bank = kase.questionId.split("-")[0];
      const item = readJson(join(WEBAPP, "data/questions", `${bank}.json`), []).find((q) => q.id === kase.questionId);
      if (!next.message.includes(item.stem)) throw new Error(`${kase.id}: conformed message no longer embeds its item's stem; refusing`);
      let pos = -1;
      item.options.forEach((opt, ix) => {
        const at = next.message.indexOf(`${"ABCD"[ix]}. ${opt}`);
        if (at <= pos) throw new Error(`${kase.id}: conformed message does not embed option ${"ABCD"[ix]} in order; refusing`);
        pos = at;
      });
      log.delta.push({ id: kase.id, field: "message", item: kase.questionId, optionIndex: index, from, to });
      touched = true;
    }
  }
  // No case message anywhere may still quote a cured distractor's old
  // text as its option line (the conform above is the only sanctioned
  // carrier). The check is line-exact: several cures are pure appends,
  // whose old text survives legitimately as the prefix of the new
  // option — what must not survive is the old option standing as the
  // complete printed line. Where a cure is not an append, the stronger
  // raw-substring check applies as well.
  if (typeof next.message === "string") {
    const lines = next.message.split("\n");
    for (const [itemId, { index, from, to }] of curedOption) {
      if (lines.includes(`${"ABCD"[index]}. ${from}`)) {
        throw new Error(`${kase.id}: message still prints the pre-cure option line of ${itemId} — an unconformed quote survives; refusing`);
      }
      if (!to.includes(from) && next.message.includes(from)) {
        throw new Error(`${kase.id}: message still quotes the pre-cure text of ${itemId} — an unconformed quote survives; refusing`);
      }
    }
  }
  // Expected-answer integrity on every touched case whose own item was
  // cured: the gold's answer text is the bank key, and the key never moved.
  if (touched && kase.questionId && curedOption.has(kase.questionId)) {
    const bank = kase.questionId.split("-")[0];
    const item = readJson(join(WEBAPP, "data/questions", `${bank}.json`), []).find((q) => q.id === kase.questionId);
    const keyText = item.options[item.answerIndex];
    for (const field of ["answerText", "packetAnswerText"]) {
      if (kase.expected && typeof kase.expected[field] === "string" && kase.expected[field] !== keyText) {
        throw new Error(`${kase.id}: expected.${field} is not the bank key verbatim — outside this act; refusing`);
      }
    }
  }
  // Deep-equality outside the pin stamps, the mirrored bankHash, and a
  // conformed message.
  if (strip(next) !== strip(kase)) throw new Error(`${kase.id}: a field besides the pin stamps / mirrored bankHash / message moved; refusing`);
  if (!touched) log.carriedUnchanged++;
  return next;
});

const pinDelta = log.delta.filter((d) => d.field === "pins.chunkHash");
const msgDelta = log.delta.filter((d) => d.field === "message");
const touchedCases = new Set(log.delta.map((d) => d.id));
log.notes.push(
  `Census basis (App, this act): the LENGTH-PARITY install moved exactly 176 question chunks (one per cured ff1/ff2/cfi bank item), every one in the bankHash field only — chunk text and citation byte-identical on all 176, asserted in-script against the pre-install witness corpus (tutor-corpus-LANDED-FF1143HOLD-2026-10-31.json, 6a40f0d0…). Bank materiality asserted per item against the witness landed artifacts: exactly one option differs per cured item, always a non-key distractor, always lengthened past its key (the parity cure); stem, explanation, citation, answerIndex and the keyed option's text byte-identical on all 176. ${touchedCases.size} cases carry the re-pin: ${pinDelta.length} pin stamps re-stamped, each asserted equal to its pre-cure chunk bankHash before moving. ${msgDelta.length} stratum-A chat messages quoted a cured distractor verbatim (the Class I completed form) and are conformed by exactly that one option-line substitution, each asserted back to the canonical form — the live bank item's stem + all four options as printed lines, in order. On every touched case whose own item was cured, the gold's expected answer text is asserted equal to the bank key verbatim (keys never moved) — A-033 included: pin only, its v1.6 expected stands.`,
  `NOT re-pinned in this act: ${staleCertAfter.length} stale cert pins (cert:* chunks, runtime-synthesized from lib/certs.ts — outside the install's write set; the stale cert set post-install is asserted identical to the pre-install set, so the install caused none of it). They remain the named residue of the v1.7 census §6, cause unadjudicated. Question pins outside the cure's write set reading stale: ${otherStale}.`,
  "Counts unchanged (210 authored · 180 nightly · 30 held-out). The version's corpusHash re-stamps 6a40f0d0… → 2ec52f55…. The golden's descriptive corpus block is carried from v1.13 unchanged (its bankQuestions figure is the authoring-era stamp, as v1.13 itself carried it over the ff1-143 hold; the live corpus of record reads 745 questions / 818 chunks in the tutor manifest). No scored run was in flight at the install; Run 25's pending adjudication reads on v1.8, untouched — v1.14 governs future runs only. QA's re-sweep at the ≤40% bar and its verification of this re-stamp are the closing acts.",
);

const golden = {
  version: "1.14",
  supersedes: { file: "golden-v1.13.json", version: "1.13", corpusHash: v113.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: nowHash,
  corpus: v113.corpus,
  amendment: {
    spec: "THE POST-LENGTH-PARITY RE-PIN + CLASS I MESSAGE CONFORM (Oct 31, 2026) — the chair's re-pin census following the answer-key length-tell cure install, executed at the App home, QA verifying on landing. QA's Answer-Key Sweep found the keyed option the unique LONGEST option at 64–96% across seven banks (chance ≈25%) with letters balanced; the cure is distractor-side only — 379 single-distractor length-parity edits (ff1 86 · ff2 66 · cfi 24 · hazmat-awareness 33 · hazmat-operations 36 · emt-pilots 103 · staged D/O Wave 1 31), each lengthening one wrong option past its key by elaborating that option's own premise, no new checkable facts — with keys (identity + answerIndex + keyed text), explanations, stems, and citations byte-unchanged, proven per bank by parsed-diff audit; post-cure every cured bank reads ≤31.5% key-uniquely-longest on QA's metric (bar ≤40% on QA's re-sweep). The corpus rebuild (6a40f0d0… → 2ec52f55…) changed exactly 176 question chunks, all in bankHash only (chunk text + citation byte-identical — distractor texts are not chunk text). This amendment re-stamps the pins on those chunks in 52 cases (26 A · 2 B · 5 D · 12 E1 · 7 E2), each old stamp asserted equal to its pre-cure chunk bankHash against the witness corpus artifact, and conforms the 14 stratum-A chat messages that quote a cured distractor verbatim (Class I form: the message is the question as the bank prints it) by exactly that one option-line substitution, each asserted back to canonical form against the live bank item. Every other case is carried byte-identical (deep-equality outside pin stamps + mirrored bankHash + conformed messages asserted in-script); every touched case's expected answer text is asserted equal to its bank key verbatim — A-033's pin re-stamps, its v1.6-conformed expected untouched. NOT in this amendment: the stale cert pins (runtime-synthesized from lib/certs.ts; the stale cert set is asserted identical pre/post install; cause unadjudicated, named as their own item in the v1.7 census §6) · any case's expected, behavior, heldOut, stratum, or corpusHash field · the per-case corpusHash authoring stamp (3095442a…, never re-stamped). Run 25's pending adjudication reads on v1.8 and is untouched; v1.14 governs future runs only. Under the gold-side precedent, no scored run counts until QA verifies this re-stamp landed and the gold reads current; the cure itself closes on QA's re-sweep at the ≤40% bar.",
    changes: `${pinDelta.length} pins re-stamped across ${touchedCases.size} cases + ${log.delta.filter((d) => d.field === "bankHash").length} mirrored bankHash stamps + ${msgDelta.length} Class I message conforms (one option line each) + the version corpusHash re-stamp 6a40f0d0… → 2ec52f55…. ${log.carriedUnchanged} cases carried byte-identical. The full delta is in authoring-log-v1.14.json.`,
    priorAmendment: v113.amendment,
  },
  counts: v113.counts,
  cases,
};

writeJson(GOLDEN_V114_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.14.json"), log);

// Post-write guards: the prior stays frozen, the new file reads back.
if (sha256(readFileSync(GOLDEN_V113_PATH)) !== V113_SHA_OF_RECORD) {
  throw new Error("golden-v1.13.json moved during the act — the frozen prior is breached");
}
const back = readJson(GOLDEN_V114_PATH, null);
if (!back || back.corpusHash !== LIVE_CORPUS_OF_RECORD || back.cases.length !== v113.cases.length) {
  throw new Error("golden-v1.14.json does not read back as written; the ACTIVE pointer must NOT move");
}
console.log(`golden v1.14 authored — corpusHash ${OLD_CORPUS_SHA_OF_RECORD.slice(0, 8)}… → ${LIVE_CORPUS_OF_RECORD.slice(0, 8)}… · ${pinDelta.length} pins re-stamped across ${touchedCases.size} cases · ${msgDelta.length} message conforms · ${log.carriedUnchanged} cases carried byte-identical · stale cert set unchanged (${staleCertAfter.length}) · v1.13 frozen at ${V113_SHA_OF_RECORD.slice(0, 8)}…`);
