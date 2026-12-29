#!/usr/bin/env node
/**
 * BUILD ORIGINAL-POOL LAYER — Website Construction Increment 16
 * (design: ~/workspace/proactivity/original-pool-layer-design-2026-12-23.md).
 *
 * Wraps the legacy FF-II / FI-II question pools (data/questions/)
 * into the original-pool layer (data/canonical/original/) as
 * envelope-shaped bank files mirroring the recovered banks, plus
 * original-manifest.json pinning every layer file and source file.
 *
 * Custody rules (design §2/§4):
 *  - The `item` payload is the legacy record VERBATIM — wrapping is
 *    a container change, not a content change. Nothing is rewritten,
 *    re-keyed, or re-graded; reviewStatus labels ride along as-is.
 *  - FI-II edition deduplication is by record, not deletion: one
 *    envelope per distinct stem (191 from 484 gross), `alsoIn`
 *    naming every other copy. The seated payload is the FIRST
 *    occurrence in the source order below: 2021 carriers, ruled
 *    Dec 26 2026 (FI-II D2 recommended); 2024 copies ride in alsoIn.
 *  - bankOfRecord is "layered-both" and rulingReference carries
 *    Row 3 ruled C/B/B (Eric Miller, Dec 24 2026 20:24 PST, Gmail
 *    1a2ab71b736ccb9c), confirmed + propagation authorized Dec 26
 *    2026 14:53 PST. lib/canonical.ts readOriginalBank seats the
 *    labeled original layer after recovered in the Inc14 rotating
 *    window; heldFromSeating items (ff2-099) stay in custody,
 *    excluded from seating. DEV_ONLY_UNVERIFIED, SME NOT GRANTED,
 *    unscored, isolated tree only.
 *  - Deterministic: same sources in → same bytes out (no clocks).
 *
 * Source sets are the split records of record:
 *  - FF-II: ff2-legacy-stem-split-2026-12-23.md (150 = 150 distinct)
 *  - FI-II: fi2-484-stem-split-2026-12-22.md (484 gross = 191 distinct)
 *
 * Run: node scripts/build-original-pool-layer.mjs
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEBAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const TRACKS = [
  {
    trackId: "ff2",
    label: "Firefighter II",
    standardsFamily:
      "IFSTA Essentials 8th Ed. / NFPA 1010 (2024) — legacy bank; per-item citations govern",
    sequencePosition: 5,
    outsideRuledSequence: false,
    sources: ["data/questions/ff2.json"],
    bankOfRecord: "layered-both",
    rulingReference:
      "Row 3 ruled C/B/B — Eric Miller, Dec 24 2026 20:24 PST, Gmail 1a2ab71b736ccb9c: FF-II/FI-II bank-of-record = both labeled layers; FF2-M3/FI2-M4 seating = Inc14 rotating window; FF2-Q38 no hold. Isolated tree only; DEV_ONLY_UNVERIFIED; SME not granted; unscored. Confirmed + propagation authorized by Eric Miller Dec 26 2026 14:53 PST ('All of them. Do whats recommended'): ff2-099 held pending PLI citation (340 seat + 1 held); FI-II 2021 carriers incl. both 037s carried flagged PLI-check-owed; search excluded; remediation labeled.",
    heldFromSeating: [
      {
        registryId: "origpool:ff2-099",
        reason: "empty citation (sole uncited item of 150), UNTRUSTED_CITATION at ingestion gate; held from seating pending PLI citation — Eric Dec 26 2026 recommended hold; envelope/custody unchanged",
      },
    ],
    namedDecisionsPending: [
      "ff2-099 PLI citation owed (held from seating until cited; 149 of 150 seat)",
      "ff2-111 cross-track reuse (same stem as Driver/Operator baseline do-071): serve in both academies ruled recommended Dec 26 2026 (keys agree); D/O dedupe still open",
      "attribution grain beyond academy-level — NOT RULED (no ruled crosswalk); academy grain seats",
      "citation-year normalization for 83 no-year NFPA 1010 citations — PLI scope, seat as-is, normalize after",
      "legacy reviewStatus suppressed on faces (never SME) — ruled Dec 26 2026",
    ],
    crossTrackReuse: [
      {
        sourceId: "ff2-111",
        alsoInBaseline: "698 canonical baseline, Driver/Operator bank, do-071 (same stem, different options/key position, same keyed concept)",
      },
    ],
  },
  {
    trackId: "fi2",
    label: "ICC Fire Inspector II",
    standardsFamily:
      "ICC 2021 IFC/IBC carriers ruled Dec 26 2026 (FI-II D2 recommended); 2024 edition copies in alsoIn, per-item citations govern",
    sequencePosition: 7,
    outsideRuledSequence: false,
    /* Source order = first-occurrence carrier order: 2021 files
     * first, ruled carriers Dec 26 2026. Split record order: fi2,
     * fi2-2024, fi2-timed, fi2-timed-2024, ibc-fi2, ibc-fi2-2024. */
    sources: [
      "data/questions/fi2.json",
      "data/questions/fi2-2024.json",
      "data/questions/fi2-timed.json",
      "data/questions/fi2-timed-2024.json",
      "data/questions/ibc-fi2.json",
      "data/questions/ibc-fi2-2024.json",
    ],
    bankOfRecord: "layered-both",
    rulingReference:
      "Row 3 ruled C/B/B — Eric Miller, Dec 24 2026 20:24 PST, Gmail 1a2ab71b736ccb9c: FF-II/FI-II bank-of-record = both labeled layers; FF2-M3/FI2-M4 seating = Inc14 rotating window; FF2-Q38 no hold. Isolated tree only; DEV_ONLY_UNVERIFIED; SME not granted; unscored. Confirmed + propagation authorized by Eric Miller Dec 26 2026 14:53 PST ('All of them. Do whats recommended'): ff2-099 held pending PLI citation (340 seat + 1 held); FI-II 2021 carriers incl. both 037s carried flagged PLI-check-owed; search excluded; remediation labeled.",
    heldFromSeating: [],
    namedDecisionsPending: [
      "fi2-037 and fi2-timed-037 (2021-only stems): carried flagged, PLI validity check owed before any 2024 seating — validity NOT VERIFIED",
      "attribution grain beyond academy-level — NOT RULED (no ruled crosswalk); academy grain seats",
      "FI-II witnessing gap: this layer adds zero witnessing items; M4 remains recovered-only regardless",
      "legacy reviewStatus (incl. eric-approved) suppressed on faces (never SME) — ruled Dec 26 2026",
    ],
    crossTrackReuse: [],
  },
  {
    trackId: "fi1",
    label: "ICC Fire Inspector I",
    standardsFamily:
      "ICC 2021 IFC/IBC standing carriers ruled Dec 26 2026 (FI-I D2 dual-year form kept); 2024 variant + IBC companion copies in alsoIn, per-item citations govern",
    sequencePosition: 6,
    outsideRuledSequence: false,
    /* Source order = carrier order: standing 2021 fi1.json first
     * (embedded IBC wording governs), then 2024 variant, then IBC
     * companion. Gross 363 = 180 envelopes + 183 alsoIn copies. */
    sources: [
      "data/questions/fi1.json",
      "data/questions/fi1-2024.json",
      "data/questions/ibc-fi1.json",
    ],
    bankOfRecord: "layered-both",
    rulingReference:
      "FI-I bank-of-record ruled layered-both — Eric Miller, Dec 26 2026 14:53 PST ('All of them. Do whats recommended') on FI-I packet D1-D7 recommended: recovered + legacy 180 as separate labeled layers; dual-year purchase form kept (2021 standing carriers seat, 2024 variant copies in alsoIn, not a replacement); dropped-41 are 2021-form only; draft-named 16 held from seating pending rename+grade; embedded-in-fi1 wording governs the 14 IBC option divergences (companion copies in alsoIn); Inc14 rotating window after recovered; academy grain; legacy reviewStatus suppressed. Isolated tree only; DEV_ONLY_UNVERIFIED; SME not granted; unscored.",
    heldFromSeating: [
      {
            "registryId": "origpool:fi1-draft-158",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-159",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-160",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-161",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-001",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-002",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-003",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-004",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-005",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-006",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-007",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-ibc-draft-008",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-019",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-007",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-005",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-draft-008",
            "reason": "draft-named item inside standing bank; held from seating pending rename+grade (FI-I D4 recommended hold); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-009",
            "reason": "citation 2021 IFC \u00a7102.1, cure to \u00a7102.2 UNVERIFIED, PLI owed; held from seating pending PLI; envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-056",
            "reason": "fenced in place (Eric Option A Dec 23), PLI pinpoint audit owed; held from seating pending PLI; envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-057",
            "reason": "staged citation cure reconstructed-not-received, PLI owed; held from seating pending PLI; envelope/custody unchanged"
      },
      {
            "registryId": "origpool:fi1-151",
            "reason": "staged citation cure reconstructed-not-received, PLI owed; held from seating pending PLI; envelope/custody unchanged"
      }
],
    namedDecisionsPending: [
      "draft-named 16 held from seating pending rename+grade (FI-I D4)",
      "fi1-009/fi1-056/fi1-057/fi1-151 citation cures PLI-owed, held from seating; tutor corpus fi1-057 divergence stands until cure lands or is rejected",
      "dropped-41 (fi1-140..164 + draft 16) have no 2024 counterparts: 2021-form only ruled; building 2024 counterparts NOT authorized here",
      "attribution grain beyond academy-level — NOT RULED (no ruled crosswalk); academy grain seats",
      "legacy reviewStatus (incl. eric-approved) suppressed on faces (never SME) — ruled Dec 26 2026",
      "Nov 7 2026 dual-year ruling scope is code-comment grain in packet; Dec 26 confirm keeps the form as built",
    ],
    crossTrackReuse: [],
  },
  {
    trackId: "emt",
    label: "NREMT EMT (EMT-Basic only)",
    standardsFamily:
      "NREMT / national EMT-Basic scope — standing bank carriers ruled Dec 26 2026; per-item citations govern; no paramedic lane",
    sequencePosition: 2,
    outsideRuledSequence: false,
    /* Standing bank only. Pilots (emt-pilots.json, 134 draft) are
     * NOT a source here: draft-held pending Eric accuracy pass. */
    sources: ["data/questions/emt.json"],
    bankOfRecord: "layered-both",
    rulingReference:
      "EMT bank-of-record ruled layered-both — Eric Miller, Dec 26 2026 14:53 PST ('All of them. Do whats recommended') on EMT packet D1-D6 recommended: recovered + standing 150 as separate labeled layers; pilots 134 draft-held as labeled expansion candidate pending Eric accuracy pass (not in this layer, not seated); TEI emt-131..150 held from seating (answerIndex -1, multi-select shape unruled); standing pool carries BLS/ALS escalation core, recovered-layer escalation cure owed and named, no ALS skill taught as EMT skill, EMT-Basic only; Inc14 rotating window after recovered; academy grain; legacy reviewStatus suppressed. Isolated tree only; DEV_ONLY_UNVERIFIED; SME not granted; unscored.",
    heldFromSeating: [
      {
            "registryId": "origpool:emt-131",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-132",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-133",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-134",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-135",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-136",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-137",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-138",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-139",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-140",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-141",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-142",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-143",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-144",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-145",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-146",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-147",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-148",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-149",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      },
      {
            "registryId": "origpool:emt-150",
            "reason": "TEI-form item, answerIndex -1 (no single key); held from seating pending multi-select scoring-shape ruling (EMT D3); envelope/custody unchanged"
      }
],
    namedDecisionsPending: [
      "pilots 134 (emt-pilots.json) draft expansion candidate pending Eric accuracy pass — not seated, not in this layer",
      "TEI emt-131..150 held from seating; multi-select scoring shape NOT RULED",
      "BLS/ALS escalation completion: standing pool carries escalation core (11/150 mention, keyed at emt-025/044/086/114); recovered questions 0/70 — recovered-layer escalation cure owed, named, not authored here",
      "attribution grain beyond academy-level — NOT RULED (no ruled crosswalk); academy grain seats",
      "legacy reviewStatus suppressed on faces (never SME) — ruled Dec 26 2026",
      "SAMPLE & OPQRST owns EMT-M2-L01 (Dec 19 ruling) unchanged; bank seating does not move lesson binding",
    ],
    crossTrackReuse: [],
  },
];

const outDir = path.join(WEBAPP, "data", "canonical", "original");
fs.mkdirSync(outDir, { recursive: true });

const manifest = {
  layer: "original",
  layerVersion: "original-pool-v2-2026-12-26",
  designRecord: "original-pool-layer-design-2026-12-23.md (Slippy lane, Dec 23 2026)",
  transform:
    "Each legacy record is wrapped verbatim as the envelope `item` payload (no field added, removed, or rewritten inside the payload). " +
    "Envelope adds registryId origpool:<sourceId>, kind/bucket/academy/namespace, sourceFile + sourceSha256 of the carrier copy, alsoIn for every other copy of the same stem, lineage legacy-bank, access DEV_ONLY_UNVERIFIED, smeStatus PENDING SME — NOT GRANTED, bankOfRecord layered-both, attribution grain academy. " +
    "FI-II dedupe: one envelope per distinct native ID/stem; carrier = first occurrence in the manifest source order (2021 carriers ruled Dec 26 2026).",
  seatingGate:
    "OPEN per track rulingReference — lib/canonical.ts readOriginalBank seats a track's labeled original layer after recovered (Inc14 rotating window) only where rulingReference is recorded; null still seats nothing. " +
    "heldFromSeating registryIds are excluded from seating (custody unchanged). Isolated tree only; DEV_ONLY_UNVERIFIED; SME NOT GRANTED; unscored; search excluded.",
  access: "DEV_ONLY_UNVERIFIED",
  smeStatus: "PENDING SME — NOT GRANTED",
  scoredSimulationEligible: false,
  tracks: {},
};

for (const track of TRACKS) {
  const sourceRecords = [];
  const envelopes = [];
  const bySourceId = new Map();
  for (const rel of track.sources) {
    const bytes = fs.readFileSync(path.join(WEBAPP, rel));
    const items = JSON.parse(bytes.toString("utf8"));
    if (!Array.isArray(items)) throw new Error(`${rel}: expected a JSON array bank`);
    const pin = sha256(bytes);
    let carried = 0;
    for (const item of items) {
      if (!item || typeof item.id !== "string" || !item.id) {
        throw new Error(`${rel}: legacy record without a native id`);
      }
      const existing = bySourceId.get(item.id);
      if (existing) {
        /* Same native ID = same stem (verified in the split records:
         * 0 ID collisions, repeats byte-identical at stem/options/key).
         * Record the copy; never delete, never merge payloads. */
        const stemVariant = existing.item.stem !== item.stem;
        existing.alsoIn.push(
          stemVariant
            ? { sourceFile: rel, sourceId: item.id, stemVariant: true }
            : { sourceFile: rel, sourceId: item.id },
        );
        continue;
      }
      const envelope = {
        registryId: `origpool:${item.id}`,
        sourceId: item.id,
        kind: "question",
        bucket: "questions",
        academy: track.trackId,
        namespace: "origpool",
        sourceFile: rel,
        sourceSha256: pin,
        alsoIn: [],
        lineage: "legacy-bank",
        access: "DEV_ONLY_UNVERIFIED",
        smeStatus: "PENDING SME — NOT GRANTED",
        bankOfRecord: track.bankOfRecord,
        attribution: { grain: "academy" },
        item,
      };
      bySourceId.set(item.id, envelope);
      envelopes.push(envelope);
      carried += 1;
    }
    sourceRecords.push({
      sourceFile: rel,
      bytes: bytes.length,
      sha256: pin,
      itemsInSource: items.length,
      envelopesCarried: carried,
    });
  }

  const bank = {
    trackId: track.trackId,
    label: track.label,
    layer: "original",
    namespace: "origpool",
    standardsFamily: track.standardsFamily,
    sequencePosition: track.sequencePosition,
    outsideRuledSequence: track.outsideRuledSequence,
    source:
      "original-pool layer build, Increment 16 (Dec 23 2026), seating propagation Dec 26 2026 — legacy bank records wrapped verbatim; " +
      "bankOfRecord layered-both per track rulingReference (labeled layer after recovered, Inc14 rotating window, academy grain); " +
      "heldFromSeating excluded; SME approval NOT GRANTED; DEV_ONLY_UNVERIFIED; unscored",
    access: "DEV_ONLY_UNVERIFIED",
    smeStatus: "PENDING SME — NOT GRANTED",
    bankOfRecord: track.bankOfRecord,
    rulingReference: track.rulingReference,
    heldFromSeating: track.heldFromSeating,
    totals: { questions: envelopes.length },
    provenance: sourceRecords.map((s) => ({
      sourceFile: s.sourceFile,
      sha256: s.sha256,
      kind: "legacy_bank",
      namespace: "origpool",
      itemsInSource: s.itemsInSource,
      itemsBound: s.envelopesCarried,
    })),
    items: { questions: envelopes },
  };

  const fileName = `original-${track.trackId}.json`;
  const text = JSON.stringify(bank, null, 1) + "\n";
  fs.writeFileSync(path.join(outDir, fileName), text);
  const gross = sourceRecords.reduce((n, s) => n + s.itemsInSource, 0);
  manifest.tracks[track.trackId] = {
    file: `data/canonical/original/${fileName}`,
    bytes: Buffer.byteLength(text),
    sha256: sha256(Buffer.from(text)),
    countsByKind: { questions: envelopes.length },
    grossSourceItems: gross,
    duplicateCopiesRecordedInAlsoIn: gross - envelopes.length,
    sourceFiles: sourceRecords,
    bankOfRecord: track.bankOfRecord,
    rulingReference: track.rulingReference,
    heldFromSeating: track.heldFromSeating,
    seatedQuestions: envelopes.length - track.heldFromSeating.length,
    namedDecisionsPending: track.namedDecisionsPending,
    crossTrackReuse: track.crossTrackReuse,
  };
  console.log(
    `${fileName}: ${envelopes.length} envelopes from ${gross} gross source items ` +
      `(${gross - envelopes.length} copies recorded in alsoIn), ${Buffer.byteLength(text)} B, sha256 ${manifest.tracks[track.trackId].sha256}`,
  );
}

const manifestText = JSON.stringify(manifest, null, 1) + "\n";
fs.writeFileSync(path.join(outDir, "original-manifest.json"), manifestText);
console.log(
  `original-manifest.json: ${Buffer.byteLength(manifestText)} B, sha256 ${sha256(Buffer.from(manifestText))} — rulingReference recorded per track (gate open where ruled, heldFromSeating excluded)`,
);
