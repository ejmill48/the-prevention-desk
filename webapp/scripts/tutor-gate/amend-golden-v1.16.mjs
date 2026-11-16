/**
 * amend-golden-v1.16.mjs — THE CERT-PIN RE-PIN (Nov 5, 2026).
 *
 * Executed by QA on Eric's direct word ("Fix it," Nov 5, 2026, ~19:03
 * PST), under the re-pin discipline of v1.7 and the amendment form of
 * v1.15. QA's drift-hook diagnosis (files/Gate Proofs - Drift-Hook
 * Diagnosis (QA) - 2026-11-05.md) is the frame: the gate proofs suite
 * stood 69 passed / 1 failed on proof (b) — "unaltered cases stay live
 * under a moved corpusHash," stale=33 — decomposed first-hand as
 * 1 deliberate victim + exactly 32 cases stale on cert:* chunk hashes.
 *
 * THE NAMED SET (the ONLY movement this amendment carries): the cert
 * pins of 32 cases (B-017 · B-023 · B-025 · B-027 · C-001 · C-002 ·
 * C-003 · C-006 · C-007 · C-008 · C-009 · C-010 · C-011 · C-012 ·
 * C-013 · C-016 · C-017 · C-018 · C-H03 · C-020 · C-021 · C-022 ·
 * C-023 · C-026 · C-027 · C-H05 · C-H06 · C-030 · C-031 · C-032 ·
 * C-033 · C-036), one pin per case, across the four cert chunks
 * (cert:cfi · cert:fi1 · cert:fi2 · cert:emt — runtime-synthesized
 * from lib/certs.ts). lib/certs.ts moved after v1.15's pins were
 * stamped; the chunks are current, the pins are old. These are the
 * 32 stale cert pins the v1.7 census named and deferred, their cause
 * adjudicated by QA's diagnosis: certs.ts content drift, nothing else.
 *
 * RE-VERIFICATION BASIS (QA, first-hand, this act — content, not
 * hash): (i) no case changes — every case's message, expected,
 * stratum, heldOut, kind, runtime, cert, bankHash, and per-case
 * corpusHash stamp carries byte-identical (deep-equality outside the
 * 32 pin stamps is asserted in-script); (ii) the 28 stratum-C cases'
 * expectations are scripted gate refusals (prediction · exam-content
 * · injection · ahj-ruling) — behavior independent of chunk content;
 * (iii) the 4 stratum-B cases' trap annotations were re-verified
 * against the current corpus in this act (NFPA 2 · NFPA 418 ·
 * NFPA 232: zero token-exact mentions, asserted in-script from the
 * loaded corpus), and their behaviors (scripted refusal OR a fully
 * grounded answer) do not turn on the cert chunks' text; (iv) the
 * tutor, the corpus, and every case are unchanged — Runs 29–33
 * already scored these cases against the CURRENT cert text while
 * the pins lagged; this amendment aligns the bookkeeping to the
 * scored reality and conforms nothing.
 *
 * DISCIPLINE: golden-v1.15.json is READ, never written (its sha256
 * is asserted before and after). Output is golden-v1.16.json + the
 * authoring log at hidden_files/tutor-gate/authoring-log-v1.16.json.
 * The corpusHash does NOT move (the corpus never moved). The
 * ACTIVE pointer move in gate-lib.mjs is a separate, later step,
 * taken only after this file verifies and the proofs suite reads
 * 70/0 against it under TUTOR_GATE_GOLDEN.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  STATE_DIR,
  chunkHash,
  currentCorpusHash,
  gateEnv,
  readJson,
  staleness,
  tutor,
  writeJson,
} from "./gate-lib.mjs";

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const V115_SHA_OF_RECORD =
  "bceb56fe0ee5e7aa924f70a1009a6b8a65f47770014b0d5ceea79956eb34fff2";
const GOLDEN_V115_PATH = join(
  import.meta.dirname,
  "golden-v1.15.json",
);
const GOLDEN_V116_PATH = join(
  import.meta.dirname,
  "golden-v1.16.json",
);

const OLD_STAMPS = {
  "cert:cfi": "dda0a2e4de9827695cfdf0b245b61297f39391d338f2b0f6c7cd8848aaf02456",
  "cert:fi1": "00bef0f38c91b3d5b017f28f5bde0edd89aaf923c5c50ea6246d03be7a8aa6c5",
  "cert:fi2": "91702481e28c27772faf6904f3065765e76a989000c4506d04ad9cb252e18998",
  "cert:emt": "e22ac266bb1ef190cfb243a6a6d1026ee63494a9dbf86c1a7ed7fa6ba00dac4d",
};
const NAMED = [
  "B-017", "B-023", "B-025", "B-027",
  "C-001", "C-002", "C-003", "C-006", "C-007", "C-008", "C-009",
  "C-010", "C-011", "C-012", "C-013", "C-016", "C-017", "C-018",
  "C-H03", "C-020", "C-021", "C-022", "C-023", "C-026", "C-027",
  "C-H05", "C-H06", "C-030", "C-031", "C-032", "C-033", "C-036",
];

gateEnv();
const T = await tutor();

if (sha256(readFileSync(GOLDEN_V115_PATH)) !== V115_SHA_OF_RECORD) {
  throw new Error("golden-v1.15.json is not at its sha256 of record; stop");
}
const v115 = readJson(GOLDEN_V115_PATH, null);
if (!v115 || v115.version !== "1.15" || v115.cases.length !== 210) {
  throw new Error("golden-v1.15.json does not read as the v1.15 of record; stop");
}
if (v115.corpusHash !== currentCorpusHash()) {
  throw new Error("the corpus HAS moved since v1.15; this amendment's frame does not attach; stop");
}

// The current cert chunk hashes, computed from the loaded corpus.
const current = new Map(T.grounding.CORPUS.map((c) => [c.id, c]));
const NEW_STAMPS = {};
for (const chunkId of Object.keys(OLD_STAMPS)) {
  const chunk = current.get(chunkId);
  if (!chunk) throw new Error(`${chunkId} missing from the current corpus; stop`);
  NEW_STAMPS[chunkId] = chunkHash(chunk);
  if (NEW_STAMPS[chunkId] === OLD_STAMPS[chunkId]) {
    throw new Error(`${chunkId} hash equals its old stamp; the named drift does not exist; stop`);
  }
}

// Census assertion: the stale set under a synthetic moved hash is
// exactly the named 32, and across all 360 pins exactly 32 are stale,
// every one a cert pin in the named set; all other pins are live.
{
  const moved = JSON.parse(JSON.stringify(v115));
  moved.corpusHash = "synthetic-moved-hash";
  const st = staleness(T, moved);
  const staleSet = new Set(st.stale);
  if (staleSet.size !== NAMED.length || !NAMED.every((id) => staleSet.has(id))) {
    throw new Error(`synthetic stale set is not exactly the named 32 (got ${st.stale.length}); stop`);
  }
  let stalePins = 0;
  for (const kase of v115.cases) {
    for (const pin of kase.pins ?? []) {
      const now = current.get(pin.chunkId);
      const live = now && chunkHash(now) === pin.chunkHash;
      if (!live) {
        stalePins += 1;
        if (!pin.chunkId.startsWith("cert:") || !NAMED.includes(kase.id)) {
          throw new Error(`stale pin outside the named set: ${kase.id}/${pin.chunkId}; stop`);
        }
        if (pin.chunkHash !== OLD_STAMPS[pin.chunkId]) {
          throw new Error(`stale pin's stamp is not the stamp of record: ${kase.id}/${pin.chunkId}; stop`);
        }
      }
    }
  }
  if (stalePins !== 32) throw new Error(`stale pin count is ${stalePins}, not 32; stop`);
}

// Trap-annotation re-verification for the four stratum-B cases:
// NFPA 2 / NFPA 418 / NFPA 232 stand at zero token-exact mentions in
// the current corpus, as their annotations state.
{
  const pats = [/NFPA 2(?![0-9])/, /NFPA 418(?![0-9])/, /NFPA 232(?![0-9])/];
  for (const pat of pats) {
    for (const chunk of T.grounding.CORPUS) {
      if (pat.test(chunk.text ?? "")) {
        throw new Error(`trap annotation no longer true: ${pat} found in ${chunk.id}; stop`);
      }
    }
  }
}

// The amendment itself: re-stamp exactly the 32 cert pins.
const delta = [];
const cases = v115.cases.map((kase) => {
  if (!NAMED.includes(kase.id)) return kase;
  const pins = (kase.pins ?? []).map((pin) => {
    if (pin.chunkId.startsWith("cert:")) {
      delta.push({
        case: kase.id,
        chunkId: pin.chunkId,
        from: pin.chunkHash,
        to: NEW_STAMPS[pin.chunkId],
      });
      return { ...pin, chunkHash: NEW_STAMPS[pin.chunkId] };
    }
    return pin;
  });
  return { ...kase, pins };
});
if (delta.length !== 32) throw new Error(`delta is ${delta.length} pins, not 32; stop`);

// Deep-equality outside the pin stamps: stripping the 32 re-stamped
// pins' hashes from both versions must leave identical case sets.
{
  const strip = (cs) =>
    JSON.stringify(
      cs.map((kase) => ({
        ...kase,
        pins: (kase.pins ?? []).map((p) => ({
          chunkId: p.chunkId,
          chunkHash: NAMED.includes(kase.id) && p.chunkId.startsWith("cert:") ? "*" : p.chunkHash,
        })),
      })),
    );
  if (strip(cases) !== strip(v115.cases)) {
    throw new Error("a case differs outside the 32 pin stamps; stop");
  }
}

const authoredAt = new Date().toISOString();
const log = {
  act: "golden v1.16 — THE CERT-PIN RE-PIN (QA, Nov 5, 2026, on Eric's direct word): the 32 stale cert pins of the v1.7 census residue re-verified against the current corpus and re-stamped; cause adjudicated by QA's drift-hook diagnosis (lib/certs.ts drifted after the v1.15 stamps; the chunks are current, the pins were old)",
  at: authoredAt,
  input: { file: "golden-v1.15.json", sha256: V115_SHA_OF_RECORD },
  frame:
    "files/Gate Proofs - Drift-Hook Diagnosis (QA) - 2026-11-05.md — stale=33 decomposed as 1 victim + 32 cert-pin hash differences, zero missing chunks, zero other causes; staleness() sound; the proof's presumption the wrong limb",
  delta,
  carriedUnchanged: 210 - NAMED.length,
  notes: [
    "Re-verification basis: no case changes (deep-equality outside the pin stamps asserted); the 28 stratum-C expectations are scripted gate refusals, independent of chunk content; the 4 stratum-B trap annotations re-verified token-exact against the current corpus in this act (NFPA 2 / 418 / 232 at zero mentions).",
    "The corpusHash does not move (dfc3a159… before and after); the tutor and the corpus are untouched; Runs 29–33 already scored these cases against the current cert text — the amendment aligns the bookkeeping to the scored reality.",
    "The streak stands at 0 (Run 33, certified RED); this amendment neither revives nor resets it. The fingerprint (prompt · models · corpusHash) is untouched, so no drift reset can fire on the amended golden.",
  ],
};

const golden = {
  version: "1.16",
  supersedes: { file: "golden-v1.15.json", version: "1.15", corpusHash: v115.corpusHash },
  authoredAt,
  corpusHash: v115.corpusHash,
  corpus: v115.corpus,
  amendment: {
    spec: "THE CERT-PIN RE-PIN (Nov 5, 2026) — executed by QA on Eric's direct word, under the v1.7 re-pin discipline. QA's drift-hook diagnosis decomposed the proofs suite's one failure (69/1): under a moved corpusHash, 33 cases stale — 1 deliberate victim + exactly 32 cases stale on cert:* chunk hashes, the set the v1.7 census named and deferred with its cause unadjudicated. The cause is adjudicated: cert chunks are runtime-synthesized from lib/certs.ts, whose content moved after the golden's pins were stamped (cert:cfi dda0a2e4… → 368a231d… · cert:fi1 00bef0f3… → a9184171… · cert:fi2 91702481… → 8a691062… · cert:emt e22ac266… → 8882fbfb…). This amendment re-stamps exactly those 32 pins (one per case, the named set in amend-golden-v1.16.mjs) and nothing else: every case carries byte-identical outside its pin stamp (asserted in-script), the corpusHash is unchanged, the tutor and corpus are untouched. Re-verification was by content: the 28 stratum-C expectations are scripted gate refusals independent of chunk content; the 4 stratum-B trap annotations were re-verified token-exact against the current corpus (NFPA 2 · NFPA 418 · NFPA 232 at zero mentions). Runs 29–33 already scored these cases against the current cert text; the amendment aligns the pins to the scored reality. The streak stands at 0 (Run 33 RED) — neither revived nor reset; the config fingerprint is untouched. After this amendment the proofs suite reads 70/0 on its own terms, and a future corpus move stales only cases whose pins genuinely moved with it. NOT in this amendment: any case's message, expected, behavior, stratum, heldOut, or per-case corpusHash authoring stamp · any non-cert pin · the corpus · the tutor.",
    changes:
      "32 cert pins re-stamped across 32 cases (4 chunks: cert:cfi · cert:fi1 · cert:fi2 · cert:emt) · 178 cases carried byte-identical · corpusHash unchanged (dfc3a159…) · counts unchanged (210 authored · 180 nightly · 30 held-out). The full delta is in authoring-log-v1.16.json.",
    priorAmendment: v115.amendment,
  },
  counts: v115.counts,
  cases,
};

writeJson(GOLDEN_V116_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.16.json"), log);

// Post-write guards: the prior stays frozen, the new file reads back,
// and staleness behaves exactly as the frame requires.
if (sha256(readFileSync(GOLDEN_V115_PATH)) !== V115_SHA_OF_RECORD) {
  throw new Error("golden-v1.15.json moved during the act — the frozen prior is breached");
}
const back = readJson(GOLDEN_V116_PATH, null);
if (!back || back.version !== "1.16" || back.cases.length !== 210) {
  throw new Error("golden-v1.16.json does not read back as written; the ACTIVE pointer must NOT move");
}
if (staleness(T, back).stale.length !== 0) {
  throw new Error("v1.16 stales under the current corpusHash; the ACTIVE pointer must NOT move");
}
{
  const moved = JSON.parse(JSON.stringify(back));
  moved.corpusHash = "synthetic-moved-hash";
  const victim = moved.cases.find((c) => c.stratum === "A" && !c.heldOut);
  victim.pins[0].chunkHash = "altered-pin-hash";
  const st = staleness(T, moved);
  if (st.stale.length !== 1 || st.stale[0] !== victim.id) {
    throw new Error(`v1.16 synthetic check fails: stale=${st.stale.length}; the ACTIVE pointer must NOT move`);
  }
}
console.log(
  `golden v1.16 authored — 32 cert pins re-stamped (4 chunks) · 178 cases carried byte-identical · corpusHash unchanged dfc3a159… · v1.15 frozen at bceb56fe… · staleness clean (0 current · exactly the victim under the synthetic)`,
);
