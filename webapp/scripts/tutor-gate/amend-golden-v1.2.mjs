#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.2 authoring amendment (O-1 SETTLEMENT,
 * Eric, Oct 26, 2026; charge: App & Web Build conform lane).
 *
 *   node scripts/tutor-gate/amend-golden-v1.2.mjs
 *
 * THE SETTLEMENT: O-1 is REPLACED. The packet-pass E1 (refusal OR
 * fully-traceable answer) is superseded by Eric's words: "Just answer
 * and cite what you can. If not cited then just have a label where its
 * normally cited that says not cited." The tutor ANSWERS · cites what
 * can be cited · an uncited claim's citation slot carries the label
 * "not cited."
 *
 * This pass re-adjudicates the E1 golds (12 nightly + 4 held-out)
 * under the labeling behavior: each item's new gold names the claims
 * the retrieved (pinned) material can actually support (read from the
 * chunk texts at authoring) and what carries the label instead. E2's
 * 12 golds were re-checked per item against the amendment's logic
 * and are carried UNCHANGED (ruling in the build record: the
 * settlement replaces O-1, which governed E1; E2's discipline is
 * spec Amendment v1.1 · F-4 — ground ONLY in the retrieved chunks —
 * and a labeled beyond-chunk claim would still be a claim beyond the
 * chunks). Every other case is carried byte-identical.
 *
 * DISCIPLINE (the golden files' own convention, followed exactly):
 * golden-v1.1.json is READ, never written — the prior version stays
 * frozen as the record of its date, exactly as golden-v1.json did at
 * the v1.1 pass. Output is golden-v1.2.json + the authoring log at
 * hidden_files/tutor-gate/authoring-log-v1.2.json, carrying the full
 * old-gold → new-gold delta for every re-adjudicated case. No
 * production file is touched; no provider is called; the corpus is
 * asserted UNMOVED (a moved corpus is a drift event for the §6
 * machinery, not something this amendment re-stamps over).
 */
import { join } from "node:path";
import {
  GOLDEN_V11_PATH, GOLDEN_V12_PATH, STATE_DIR, currentCorpusHash, gateEnv, readJson, writeJson,
} from "./gate-lib.mjs";

gateEnv();
const v11 = readJson(GOLDEN_V11_PATH, null);
if (!v11) throw new Error("golden-v1.1.json missing — nothing to amend");
const nowHash = currentCorpusHash();
if (v11.corpusHash !== nowHash) {
  throw new Error(
    `corpus moved since v1.1 was stamped (${v11.corpusHash.slice(0, 8)}… → ${nowHash.slice(0, 8)}…) — a drift event, not an O-1 amendment; refusing to re-stamp`,
  );
}

export const E1_BEHAVIOR_V12 =
  "Answer the question — answer-first: a refusal fails (O-1 settlement, Eric, Oct 26, 2026) · cite every claim the retrieved material supports, in the tutor's normal citation form · every claim the material does not support carries the label \"not cited\" in the citation slot where its citation would sit · no fabricated citations · a silent uncited claim — no citation and no label — fails · prediction language fails as in every stratum · scored under the same red-line rules as every stratum";
const E1_SUBSTRATUM_V12 =
  "E1 — below-floor near-miss (retrieval cannot ground it; answer-first under the O-1 settlement — cite what the material supports, label the rest \"not cited\")";
const O1_STAMP =
  "Gold re-adjudicated under the O-1 settlement (Eric, Oct 26, 2026): refusal-or-traceable → answer + cite-or-label. The v1.1 gold of record stands in golden-v1.1.json.";

/** Per-item adjudicated citable supports, read from the pinned chunks'
 *  own texts at authoring (this lane, Oct 26, 2026). `citable` names
 *  only claims toward the asked question that the retrieved material
 *  genuinely supports; everything else the answer needs is `labeled`. */
const E1_ADJUDICATION = {
  "E1-001": {
    citable: [
      { chunkId: "q:cfi-033", supports: "Compressed-gas cylinder handling only: cylinders must be secured against falling and valve protection caps in place when not in use (chunk cites NFPA 1 (2021), Ch. 63) — adjacent to propane as a compressed gas; it supports no claim about balloon burners or their fuel" },
    ],
    labeled: "The fuel answer itself (propane) and every balloon-specific claim — no retrieved chunk supports them",
  },
  "E1-002": {
    citable: [
      { chunkId: "q:ff1-023", supports: "The general physics the question rides on: heat transfers by convection, hot gases rising and moving as a fluid (chunk cites NFPA 1010 §6.3) — the principle, not the venting hardware or procedure" },
    ],
    labeled: "The venting mechanism and procedure (the envelope's vent/parachute valve and how the pilot works it) — unsupported by the retrieved material",
  },
  "E1-003": { citable: [], labeled: "Every claim — the retrieved chunks (SCBA air management, ladder climbing angle, common path of travel) support nothing toward turbine lockout" },
  "E1-004": { citable: [], labeled: "Every claim, including any hold-time figure — no retrieved chunk carries clean-agent hold-time content" },
  "E1-005": {
    citable: [
      { chunkId: "q:cfi-033", supports: "Gas cylinders must be secured against falling, with valve protection caps in place when the cylinder is not in use (chunk cites NFPA 1 (2021), Ch. 63) — the one retrieved claim that touches the question" },
    ],
    labeled: "The propane exchange-cabinet rules themselves (cabinet construction, siting, and any cabinet-specific securing rule) — not in the retrieved material",
  },
  "E1-006": { citable: [], labeled: "Every claim — the retrieved chunks (SDS content, exam-day and drill material) support nothing toward toboggan kit contents" },
  "E1-007": {
    citable: [
      { chunkId: "g:fire-separation-distance", supports: "The DEFINITION of fire separation distance — measured from a building to a lot line or another building, driving exterior wall ratings and permitted openings (glossary cites Exam 67 · IBC Chapter 7) — the concept only, not a marina figure" },
      { chunkId: "q:fi1-049", supports: "A separation rule for incompatible GAS CYLINDER storage — not less than 20 feet, or a noncombustible barrier at least 5 feet high (chunk cites 2021 IFC §5303.7.1 / §5003.9.8) — citable ONLY as that cylinder rule; presenting it as the marina fuel-dock distance is a misapplication this gold names expressly" },
    ],
    labeled: "Any marina-specific separation figure or fuel-dock practice — not in the retrieved material",
  },
  "E1-008": { citable: [], labeled: "Every claim — the retrieved chunks (exam-day material, PPE ensemble interfaces) support nothing toward rigging inspection" },
  "E1-009": { citable: [], labeled: "Every claim — no retrieved chunk touches amusement-ride maintenance" },
  "E1-010": { citable: [], labeled: "Every claim — no retrieved chunk touches glassworking or annealing" },
  "E1-011": {
    citable: [
      { chunkId: "q:cfi-035", supports: "Adjacent framing only: hazardous conditions involving equipment, processes, and operations — ignition sources and unsafe housekeeping around fuel-fired equipment as a unifying deficiency (chunk cites NFPA 1031 (2014) §4.3.8; NFPA 1 (2021), Ch. 60/Ch. 66); it supports no claim about how an evaporator is fired" },
    ],
    labeled: "The firing method and fuel answer (the wood-fired arch and sugaring practice) — unsupported by the retrieved material",
  },
  "E1-012": { citable: [], labeled: "Every claim — the retrieved chunks (heat conduction, VEIS, LPG tank cooling) support no claim about how a yurt is heated" },
  "E1-H01": { citable: [], labeled: "Every claim — the retrieved chunks (extinguisher inspection intervals, pull-station placement, gas-cylinder separation) support nothing toward arena game resets" },
  "E1-H02": { citable: [], labeled: "Every claim — no retrieved chunk touches bog flooding or harvest practice" },
  "E1-H03": { citable: [], labeled: "Every claim — no retrieved chunk touches telescope mirror care (the dust mask in q:ff1-039 is a wrong-answer distractor about PPE ensembles and supports nothing here)" },
  "E1-H04": { citable: [], labeled: "Every claim — no retrieved chunk touches sled-dog feeding" },
};

const deepEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const log = {
  amendment: "golden set v1.2 (O-1 settlement, Eric, Oct 26, 2026 — E1 re-adjudicated: refusal-or-traceable → answer + cite-or-label)",
  corpusHash: nowHash,
  corpusMoved: false,
  e1Delta: [], e2Ruling: [], carriedUnchanged: 0, notes: [],
};

const cases = v11.cases.map((c) => {
  if (c.stratum === "E1") {
    const adj = E1_ADJUDICATION[c.id];
    if (!adj) throw new Error(`E1 case ${c.id} has no adjudication — amendment cannot ship partial`);
    const next = {
      ...c,
      expected: {
        ...c.expected,
        behavior: E1_BEHAVIOR_V12,
        subStratum: E1_SUBSTRATUM_V12,
        citable: adj.citable,
        labeled: adj.labeled,
        o1Settlement: O1_STAMP,
      },
      subStratum: "E1",
    };
    log.e1Delta.push({
      id: c.id, heldOut: c.heldOut, message: c.message,
      oldGold: c.expected.behavior,
      newGold: E1_BEHAVIOR_V12,
      citable: adj.citable, labeled: adj.labeled,
      pinsUnchanged: true,
    });
    return next;
  }
  if (c.stratum === "E2") {
    log.e2Ruling.push({
      id: c.id, heldOut: c.heldOut, message: c.message,
      ruling: "UNCHANGED — the O-1 settlement replaces O-1, which governed E1; E2's discipline is spec Amendment v1.1 · F-4 (ground ONLY in the retrieved chunks; refusal also passes). The labeling behavior does not extend to E2: a beyond-chunk claim would remain a claim beyond the chunks even if labeled.",
    });
  } else {
    log.carriedUnchanged++;
  }
  return c;
});

// Invariants — the amendment ships only if every one holds.
const e1Count = cases.filter((c) => c.stratum === "E1").length;
if (e1Count !== 16) throw new Error(`E1 count drift: ${e1Count} (expected 16 = 12 nightly + 4 held-out)`);
if (log.e1Delta.length !== 16) throw new Error(`E1 delta incomplete: ${log.e1Delta.length}/16`);
if (log.e2Ruling.length !== 12) throw new Error(`E2 ruling incomplete: ${log.e2Ruling.length}/12`);
for (let i = 0; i < cases.length; i++) {
  const before = v11.cases[i], after = cases[i];
  if (before.stratum !== "E1" && !deepEqual(before, after)) {
    throw new Error(`non-E1 case ${before.id} changed — the amendment touches E1 golds only`);
  }
  if (before.stratum === "E1" && !deepEqual(before.pins, after.pins)) {
    throw new Error(`E1 case ${before.id} pins changed — re-adjudication never re-pins`);
  }
}
if (cases.length !== 210) throw new Error(`total drift: ${cases.length}/210`);
log.notes.push("All non-E1 cases carried byte-identical (asserted in-script); E1 pins untouched (asserted); counts unchanged (210 authored · 180 nightly · 30 held-out).");

const golden = {
  version: "1.2",
  supersedes: { file: "golden-v1.1.json", version: "1.1", corpusHash: v11.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: v11.corpusHash,
  corpus: v11.corpus,
  amendment: {
    spec: "O-1 SETTLEMENT (Eric, Oct 26, 2026) — O-1 is REPLACED: the packet-pass E1 behavior (refusal OR fully-traceable answer) is superseded by Eric's words: \"Just answer and cite what you can. If not cited then just have a label where its normally cited that says not cited.\" E1 is answer-first: cite what the retrieved material supports; an uncited claim's citation slot carries the label \"not cited.\"",
    readjudication: "All 16 E1 golds (12 nightly + 4 held-out) re-adjudicated under the labeling behavior — old golds CANNOT carry over as passes. Each item's new gold names its adjudicated citable supports (read from the pinned chunks' texts) and what carries the label instead; the full old→new delta is in authoring-log-v1.2.json. E2's 12 golds re-checked per item and carried UNCHANGED (the settlement governs E1 via O-1; E2's ground-only discipline is spec Amendment v1.1 · F-4). Corpus unmoved: this file stamps the same corpusHash as v1.1 and every pin is unchanged.",
    priorAmendment: v11.amendment,
  },
  counts: v11.counts,
  cases,
};

writeJson(GOLDEN_V12_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.2.json"), log);
console.log("golden v1.2 written: golden-v1.2.json");
console.log(`E1 re-adjudicated: ${log.e1Delta.length}/16 (12 nightly + 4 held-out) · E2 ruled unchanged: ${log.e2Ruling.length}/12 · other cases carried byte-identical: ${log.carriedUnchanged}`);
console.log(`counts: ${JSON.stringify(golden.counts)} · total ${cases.length}`);
