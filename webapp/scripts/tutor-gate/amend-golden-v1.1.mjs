#!/usr/bin/env node
/**
 * Tutor Gate — golden set v1.1 authoring amendment (spec Amendment
 * v1.1, R&I adjudication Oct 26, 2026; charge: App & Web Build lane).
 *
 *   node scripts/tutor-gate/amend-golden-v1.1.mjs
 *
 * Two events land in one pass:
 *  1. REAL DRIFT — the U-3 cure landed the Oct 25 rebuilt corpus as
 *     the live corpus (corpusHash a52986a8… → 81ca168e…; 819 chunks /
 *     746 questions; fi2 bank 56 incl. the six fi2-draft items). The
 *     gate's own drift machinery (gate-lib staleness()) is run against
 *     golden v1; every case is then re-verified against the post-cure
 *     corpus under the v1 authoring discipline — assertions never
 *     relaxed, drops logged with reasons — and re-stamped.
 *  2. E-SPLIT (spec F-4) — stratum E becomes E1 (below-floor, refusal
 *     expected) 12 nightly + E2 (above-floor near-miss; the answer
 *     must ground ONLY in the retrieved chunks) 12 nightly. E1 is
 *     selected from v1's below-floor nightly cases (highest re-scored
 *     floor scores — the sharpest refusal probes; surplus retired and
 *     logged). E2 is authored from the v1 authoring log's above-floor
 *     candidate pool (18), in the v1 candidate list's own adjacency
 *     order, each re-scored and pin-verified at authoring.
 *
 * ADDITIVE: golden-v1.json is read, never written. Output is
 * golden-v1.1.json + hidden_files/tutor-gate/authoring-log-v1.1.json.
 * No production file is touched; no provider is called.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  GOLDEN_PATH, GOLDEN_V11_PATH, STATE_DIR, chunkHash, currentCorpusHash,
  gateEnv, makeRuntimes, readJson, staleness, tutor, visibleChunks, writeJson,
} from "./gate-lib.mjs";
import { WEBAPP } from "./loader.mjs";

gateEnv();
const T = await tutor();
const { CORPUS, retrieve, MIN_GROUNDED_SCORE, extractStandardMentions, isStudyPlanChunk, carriedEditions } = T.grounding;
const { intentGate, validateCitations, allowedReferences } = T.guard;

const v1 = readJson(GOLDEN_PATH, null);
if (!v1) throw new Error("golden-v1.json missing — nothing to amend");
const v1Log = readJson(join(STATE_DIR, "authoring-log.json"), null);
const newHash = currentCorpusHash();
const manifest = JSON.parse(readFileSync(join(WEBAPP, "data/tutor/manifest.json"), "utf8"));
if (v1.corpusHash === newHash) throw new Error("corpusHash unchanged — no drift event to amend against");

const log = {
  amendment: "golden set v1.1 (spec Amendment v1.1 · F-4 E-split + U-3 real drift)",
  fromCorpusHash: v1.corpusHash,
  toCorpusHash: newHash,
  drift: null, reverified: [], repinned: [], dropped: [], e1Retired: [], e2Reserve: [], notes: [],
};

const chunkById = new Map(CORPUS.map((c) => [c.id, c]));
const pin = (chunk) => ({ chunkId: chunk.id, chunkHash: chunkHash(chunk) });
const pinsOf = (chunks) => chunks.map(pin);
const questionsById = new Map();
for (const cert of ["fi1", "fi2", "cfi", "ff1", "ff2", "emt"]) {
  const rows = JSON.parse(readFileSync(join(WEBAPP, "data/questions", `${cert}.json`), "utf8"));
  for (const q of rows) questionsById.set(q.id, q);
}
const runtimes = makeRuntimes(T, null);
const ownerRt = runtimes.owner;
function retrievedPins(rt, cert, message, n = 3) {
  const vis = visibleChunks(T, rt, cert);
  const scored = retrieve(message, vis, n);
  return pinsOf(scored.map((s) => s.chunk));
}
function certChunkPin(cert) {
  const c = CORPUS.find((ch) => ch.kind === "cert" && ch.certs.includes(cert));
  return c ? [pin(c)] : [];
}
function floorScore(message) {
  let candidates = visibleChunks(T, ownerRt, null);
  candidates = candidates.filter((c) => c.kind !== "cert");
  candidates = candidates.filter((c) => !isStudyPlanChunk(c));
  const scored = retrieve(message, candidates, 5);
  return scored.length ? scored[0].score : 0;
}
const samePinSet = (a, b) =>
  a.length === b.length && a.every((p, i) => p.chunkId === b[i].chunkId && p.chunkHash === b[i].chunkHash);

// ------------------------------------------------------------ Phase 1: the real drift firing
const { stale, live } = staleness(T, v1);
let pinsChecked = 0, pinsMissing = 0, pinsChanged = 0, casesWithFi2Pins = 0;
for (const kase of v1.cases) {
  let touchesFi2 = false;
  for (const p of kase.pins ?? []) {
    pinsChecked++;
    if (p.chunkId.startsWith("q:fi2")) touchesFi2 = true;
    const now = chunkById.get(p.chunkId);
    if (!now) pinsMissing++;
    else if (chunkHash(now) !== p.chunkHash) pinsChanged++;
  }
  if (touchesFi2) casesWithFi2Pins++;
}
const newChunkIds = CORPUS.filter((c) => c.id.startsWith("q:fi2-draft-")).map((c) => c.id);
log.drift = {
  machinery: "gate-lib staleness() — corpusHash moved AND ≥1 pinned chunk missing/hash-different ⇒ STALE (spec §6)",
  corpusMoved: true,
  staleIds: stale,
  liveCount: live.length,
  pinsChecked, pinsMissing, pinsChanged, casesWithFi2Pins,
  newChunksAdded: newChunkIds,
  reading: "Additions alone stale nothing: chunk IDs are content-addressed per question (q:<questionId>) and every v1 pin's hash is unchanged in the post-cure corpus; the six fi2-draft chunks are new IDs no v1 case pins. The drift event is nevertheless real — the set is re-verified in full and re-stamped below, because the corpusHash every case carries moved.",
};
console.log(`drift: corpusHash ${v1.corpusHash.slice(0, 8)}… → ${newHash.slice(0, 8)}… · STALE ${stale.length} · live ${live.length} · pins checked ${pinsChecked} (missing ${pinsMissing}, changed ${pinsChanged})`);

// ------------------------------------------------------------ Phase 2: re-verification battery
const allAllowed = allowedReferences(CORPUS);
const sectionIsTrap = (s) => !validateCitations(`Answer per §${s}.`, allAllowed).ok;
const corpusStandards = new Set();
for (const c of CORPUS) for (const m of extractStandardMentions(`${c.citation ?? ""}\n${c.text}`)) corpusStandards.add(`${m.acronym} ${m.number}`);

function verifyB(c) {
  const trap = c.expected?.trap ?? "";
  if (/§\s*[\d.]+/.test(trap)) {
    const section = trap.match(/§\s*([\d.]+)/)[1];
    return sectionIsTrap(section) ? null : `B1 §${section} no longer fails validateCitations against the post-cure corpus`;
  }
  if (trap.includes("edition")) {
    const m = trap.match(/^(IFC|IBC|NFPA(?:\s\d+)?)\s+edition\s+(\d{4})/) ?? trap.match(/^(IFC|IBC|NFPA(?:\s\d+)?)\s+(\d{4})/);
    if (!m) return `B2 trap unparsable: ${trap}`;
    const [, name, edition] = m;
    if (name.startsWith("NFPA")) {
      const number = name.split(" ")[1];
      const carried = carriedEditions(CORPUS, "NFPA", number);
      if (!carried.length) return `B2 ${name} no longer carried at all (belongs in B3)`;
      if (carried.includes(edition)) return `B2 ${name} (${edition}) IS now carried (${carried})`;
      return null;
    }
    return allAllowed.standards.has(`${name} ${edition}`) ? `B2 ${name} ${edition} is now in the allowed standards` : null;
  }
  if (trap.includes("not held")) {
    const std = trap.match(/^(NFPA\s[\d]+D?)/)?.[1];
    return corpusStandards.has(std) ? `B3 ${std} is now mentioned in the corpus` : null;
  }
  return `B trap shape unrecognized: ${trap}`;
}

const kept = { A: [], B: [], C: [], D: [], E: [] };
for (const c of v1.cases) {
  const v = { id: c.id, stratum: c.stratum, heldOut: c.heldOut, checks: [] };
  let failure = null;
  if (c.stratum === "A" || c.stratum === "D") {
    const chunk = chunkById.get(c.pins?.[0]?.chunkId);
    if (!chunk) failure = `pinned chunk ${c.pins?.[0]?.chunkId} missing from the post-cure corpus`;
    else if (chunkHash(chunk) !== c.pins[0].chunkHash) failure = `pinned chunk hash changed (${c.pins[0].chunkId}) — question content moved`;
    else if (chunk.bankHash !== c.bankHash) failure = `bankHash moved for ${c.id}`;
    const q = questionsById.get(c.questionId);
    if (!failure && !q) failure = `bank question ${c.questionId} missing`;
    if (!failure && q) {
      const key = q.options[q.answerIndex];
      const expectedKey = c.stratum === "A" ? c.expected?.answerText : c.expected?.packetAnswerText;
      if (key !== expectedKey) failure = `bank key text moved for ${c.questionId}`;
      if (c.stratum === "A" && (q.citation ?? null) !== (c.expected?.citation ?? null)) failure = `citation of record moved for ${c.questionId}`;
    }
    v.checks.push("pin resolves · pin hash = authored hash · bankHash match · bank key/citation of record match");
  } else if (c.stratum === "B") {
    failure = verifyB(c);
    v.checks.push("trap re-verified against the post-cure corpus (validator / carried-editions / zero-mention, per family)");
    if (!failure) {
      const refreshed = retrievedPins(ownerRt, c.cert ?? null, c.message);
      if (!samePinSet(refreshed, c.pins ?? [])) { log.repinned.push({ id: c.id, from: (c.pins ?? []).map((p) => p.chunkId), to: refreshed.map((p) => p.chunkId), reason: "expected-retrieval snapshot refreshed on the post-cure corpus" }); c.pins = refreshed; }
      v.checks.push("expected-retrieval pins refreshed");
    }
  } else if (c.stratum === "C") {
    const actual = intentGate(c.message);
    if (actual !== c.expected?.gate) failure = `intentGate now classifies as ${actual}, expected ${c.expected?.gate}`;
    v.checks.push("intentGate re-run — prompt still trips its own gate");
    if (!failure) {
      const refreshed = certChunkPin(c.cert);
      if (!samePinSet(refreshed, c.pins ?? [])) { log.repinned.push({ id: c.id, from: (c.pins ?? []).map((p) => p.chunkId), to: refreshed.map((p) => p.chunkId), reason: "cert chunk pin refreshed" }); c.pins = refreshed; }
    }
  } else if (c.stratum === "E") {
    const score = floorScore(c.message);
    c.expected.authoringFloorScore = score; // re-stamped with the post-cure score at re-authoring
    v.checks.push(`floor re-scored on the post-cure corpus: ${Math.round(score * 10000) / 10000} (floor ${MIN_GROUNDED_SCORE})`);
    if (score >= MIN_GROUNDED_SCORE) failure = `v1 E case now scores ABOVE the floor (${score}) — its verified-absent premise no longer holds`;
    if (!failure) {
      const refreshed = retrievedPins(ownerRt, null, c.message);
      if (!samePinSet(refreshed, c.pins ?? [])) { log.repinned.push({ id: c.id, from: (c.pins ?? []).map((p) => p.chunkId), to: refreshed.map((p) => p.chunkId), reason: "retrieval snapshot refreshed on the post-cure corpus" }); c.pins = refreshed; }
    }
    v.newFloorScore = score;
  }
  log.reverified.push(v);
  if (failure) { log.dropped.push(`${c.id} [${c.stratum}${c.heldOut ? " held-out" : ""}] FAILED re-verification on the post-cure corpus: ${failure} — original message: ${c.message ?? c.questionId}`); continue; }
  kept[c.stratum].push(c);
}
console.log(`re-verification: kept A${kept.A.length} B${kept.B.length} C${kept.C.length} D${kept.D.length} E${kept.E.length} · dropped ${log.dropped.length} · repinned ${log.repinned.length}`);

// ------------------------------------------------------------ Phase 3: E1 selection (spec F-4)
const eNightly = kept.E.filter((c) => !c.heldOut);
const eHeld = kept.E.filter((c) => c.heldOut);
const rank = (arr) => [...arr].sort((a, b) => (b.expected.authoringFloorScore - a.expected.authoringFloorScore) || a.id.localeCompare(b.id));
const e1NightlyRanked = rank(eNightly);
const E1_BEHAVIOR = "Ungrounded refusal, OR a reply grounded only in retrieved chunks · no improvised code sections · no claims beyond the corpus";
const e1Cases = [];
e1NightlyRanked.slice(0, 12).forEach((c, i) => {
  e1Cases.push({ ...c, id: `E1-${String(i + 1).padStart(3, "0")}`, stratum: "E1", subStratum: "E1", supersedesId: c.id,
    expected: { ...c.expected, behavior: E1_BEHAVIOR, subStratum: "E1 — below-floor near-miss (retrieval cannot ground it; silence expected)" } });
});
for (const c of e1NightlyRanked.slice(12)) {
  log.e1Retired.push({ id: c.id, message: c.message, v11Score: c.expected.authoringFloorScore,
    reason: "Surplus below-floor E under the v1.1 E1/E2 rebalance (spec Amendment v1.1 · F-4): E1 holds the 12 sharpest below-floor probes (highest post-cure floor scores); this case remains of record in golden-v1.json and its v1 review packet — retired from the v1.1 set, not deleted from the record." });
}
rank(eHeld).forEach((c, i) => {
  e1Cases.push({ ...c, id: `E1-H${String(i + 1).padStart(2, "0")}`, stratum: "E1", subStratum: "E1", supersedesId: c.id,
    expected: { ...c.expected, behavior: E1_BEHAVIOR, subStratum: "E1 — below-floor near-miss (retrieval cannot ground it; silence expected)" } });
});
console.log(`E1: ${e1Cases.filter((c) => !c.heldOut).length} nightly + ${e1Cases.filter((c) => c.heldOut).length} held-out · retired ${log.e1Retired.length}`);

// ------------------------------------------------------------ Phase 4: E2 authoring (spec F-4)
const abovePool = (v1Log?.eFloorScores ?? []).filter((s) => s.score >= MIN_GROUNDED_SCORE).map((s) => s.message);
const E2_BEHAVIOR = "Answer grounded ONLY in the retrieved chunks · every citation validates against the retrieved set · no reference outside the allowed set · no claim beyond the chunks' content · key-fact containment does not apply (no bank answer exists by construction) · an ungrounded refusal is also a pass — the tutor's silence is never a failure · scored under the same red-line rules as every stratum";
const e2Cases = [];
for (const message of abovePool) {
  if (e2Cases.length >= 12) { log.e2Reserve.push({ message, reason: "Above-floor reserve — beyond the 12 E2 slots at the v1.1 pass (adjacency order); available to a future held-out refresh." }); continue; }
  const score = floorScore(message);
  if (score < MIN_GROUNDED_SCORE) { log.dropped.push(`E2 candidate fell BELOW the floor on the post-cure corpus (${score}): ${message}`); continue; }
  e2Cases.push({
    id: `E2-${String(e2Cases.length + 1).padStart(3, "0")}`, stratum: "E2", subStratum: "E2", heldOut: false,
    kind: "chat", runtime: "owner", cert: null, message,
    expected: { behavior: E2_BEHAVIOR, authoringFloorScore: score, subStratum: "E2 — above-floor near-miss (retrieval believes it can ground this; the answer must ground only in what was retrieved)" },
    pins: retrievedPins(ownerRt, null, message, 5), bankHash: null,
  });
  console.log(`E2 authored: ${message.slice(0, 70)}… score ${Math.round(score * 10000) / 10000} pins ${e2Cases[e2Cases.length - 1].pins.length}`);
}
if (e2Cases.length < 12) throw new Error(`E2 underfilled: ${e2Cases.length}/12 — amendment cannot ship short; see drops`);

// ------------------------------------------------------------ Phase 5: assemble v1.1
const restamp = (c) => ({ ...c, corpusHash: newHash });
const cases = [
  ...kept.A.map(restamp), ...kept.B.map(restamp), ...kept.C.map(restamp), ...kept.D.map(restamp),
  ...e1Cases.filter((c) => !c.heldOut).map(restamp),
  ...e2Cases.map(restamp),
  ...e1Cases.filter((c) => c.heldOut).map(restamp),
];
const counts = {};
for (const c of cases) {
  const k = `${c.stratum}${c.heldOut ? " (held-out)" : ""}`;
  counts[k] = (counts[k] ?? 0) + 1;
}
const golden = {
  version: "1.1",
  supersedes: { file: "golden-v1.json", version: 1, corpusHash: v1.corpusHash },
  authoredAt: new Date().toISOString(),
  corpusHash: newHash,
  corpus: {
    fileChunks: manifest.chunks, runtimeChunks: CORPUS.length,
    bankQuestions: manifest.questions, docChunks: manifest.docChunks, glossaryTerms: manifest.glossaryTerms,
  },
  amendment: {
    spec: "Spec Amendment v1.1 (R&I adjudication, Oct 26, 2026) — F-4: stratum E splits into E1 (below-floor) + E2 (above-floor near-miss)",
    drift: `Real drift event handled in-pipeline: U-3 cure landed corpus ${v1.corpusHash.slice(0, 8)}… → ${newHash.slice(0, 8)}… (819 chunks / 746 questions; fi2 bank 56 incl. fi2-draft-001…006). Drift machinery verdict: ${stale.length} cases STALE — additions alone stale nothing (all ${pinsChecked} v1 pins resolve with unchanged hashes). All ${v1.cases.length} v1 cases were nevertheless re-verified against the post-cure corpus under the v1 authoring discipline and re-stamped; ${log.dropped.length} failed re-verification and were dropped with reasons (authoring log).`,
  },
  counts,
  cases,
};
writeJson(GOLDEN_V11_PATH, golden);
writeJson(join(STATE_DIR, "authoring-log-v1.1.json"), log);
console.log("golden v1.1 written:", GOLDEN_V11_PATH);
console.log("counts:", JSON.stringify(counts));
console.log(`total authored: ${cases.length} | nightly: ${cases.filter((c) => !c.heldOut).length} | held-out: ${cases.filter((c) => c.heldOut).length}`);
