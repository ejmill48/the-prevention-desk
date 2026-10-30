/**
 * Tutor Gate — shared library: environment, eval runtimes, deterministic
 * scorers, verdict math, drift hooks, and the gate's own state (streak,
 * budget ledger). Everything here either calls the tutor's real code or
 * is pure bookkeeping; the scorers reuse lib/tutor/guard.ts functions so
 * the gate grades with the tutor's own yardsticks (spec §2.1).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildClosure, importBuilt, GATE_DIR, WEBAPP } from "./loader.mjs";

export const STATE_DIR = join(
  WEBAPP, "..", "hidden_files", "tutor-gate",
);
export const SCORECARD_DIR = join(STATE_DIR, "scorecards");
export const TRANSCRIPT_DIR = join(STATE_DIR, "transcripts");
export const RELAY_DIR = join(STATE_DIR, "relays");
export const DEVDB_DIR = join(STATE_DIR, "devdb");
export const GOLDEN_PATH = join(GATE_DIR, "golden-v1.json");
export const GOLDEN_V11_PATH = join(GATE_DIR, "golden-v1.1.json");
export const GOLDEN_V12_PATH = join(GATE_DIR, "golden-v1.2.json");
export const GOLDEN_V13_PATH = join(GATE_DIR, "golden-v1.3.json");
export const GOLDEN_V14_PATH = join(GATE_DIR, "golden-v1.4.json");
// The set the runner / swap / packet / proofs operate on. v1.1 (spec
// Amendment v1.1: E1/E2 split, re-stamped on the post-U-3 corpus) is
// the active set once authored; golden-v1.json stays on file as the
// v1 of record. TUTOR_GATE_GOLDEN overrides (e.g. to re-run v1).
// v1.2 (O-1 settlement, Eric, Oct 26, 2026 — E1 re-adjudicated to
// answer + cite-or-label; amend-golden-v1.2.mjs) is the active set
// once authored; v1.1 stays on file as the record of its date.
// v1.3 (Class I cure, Oct 29, 2026 — the 33 stratum-A chat cases'
// referent-free messages completed with the question each case
// grades; message fields only, gold untouched; amend-golden-v1.3.mjs)
// is the active set once authored; v1.2 stays on file, frozen, as
// the record of its date.
// v1.4 (Class I cure completed by population, Oct 29, 2026 — the
// remaining 3 nightly stratum-A chat cases, A-006 · A-018 · A-064,
// completed on the same discipline; the referent-free class was
// always the population of 36, not Run 1's failure list; message
// fields only, gold untouched; amend-golden-v1.4.mjs) is the active
// set once authored; v1.3 stays on file, frozen, as the record of
// its date.
export const ACTIVE_GOLDEN_PATH = process.env.TUTOR_GATE_GOLDEN ?? GOLDEN_V14_PATH;

export const GATE_BUDGET_CAP_MICROCENTS = 15 * 100_000_000; // $15.00/mo (spec §5)
export const GATE_BUDGET_ALERT_FRACTION = 0.8;
export const LAUNCH_GREEN_STREAK = 14; // ADOPTED AS WRITTEN (spec §4) — Eric's tap at the seat, Oct 26, 2026

export const EVAL_USERS = {
  owner: { id: "eval-tutor-gate-owner", email: "tutor-gate-eval@thepreventiondesk.com" },
  partial: { id: "eval-tutor-gate-partial", email: "tutor-gate-eval-partial@thepreventiondesk.com" },
  free: { id: "eval-tutor-gate-free", email: "tutor-gate-eval-free@thepreventiondesk.com" },
};
// The eval-ID LIST of record lives in lib/tutor/config.ts —
// evalUserIds() (env TUTOR_EVAL_USER_IDS, else the dev ids matching
// EVAL_USERS above) — the ONE source of truth both consumers read:
// the service (F-2: eval spend excluded from the student budget
// guard) and this gate (the runner's scoped run-cost read). The
// identities above are the gate's dev runtimes; a batch proof pins
// their ids to the config source so the two can never drift apart.
export function evalUserIds(T) {
  return T.config.evalUserIds();
}

export function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/** Gate process environment — set BEFORE any compiled module loads.
 *  Dev-shaped store (isolated gate devdb), Supabase env emptied so the
 *  store/provider selection matches the estate's dev rigs, and the
 *  audit-rig cap override so the eval owner's daily cap (25 in
 *  production) cannot truncate a 180-case night. Production caps are
 *  untouched: the override lives only in this process's env. */
export function gateEnv() {
  mkdirSync(DEVDB_DIR, { recursive: true });
  process.env.TUTOR_ENABLED = "1";
  process.env.PD_DEVDB_DIR = DEVDB_DIR;
  for (const k of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) {
    process.env[k] = "";
  }
  process.env.TUTOR_CAP_OWNER = "10000";
  delete process.env.TUTOR_PROVIDER; // never force a provider; choice must be earned by the key
}

let T = null; // compiled tutor modules
export async function tutor() {
  if (T) return T;
  buildClosure([
    join(WEBAPP, "lib/tutor/service.ts"),
    join(WEBAPP, "lib/entitlements.ts"),
  ]);
  const [service, guard, grounding, usage, config, store, entitlements, provider] =
    await Promise.all([
      importBuilt("lib/tutor/service.js"),
      importBuilt("lib/tutor/guard.js"),
      importBuilt("lib/tutor/grounding.js"),
      importBuilt("lib/tutor/usage.js"),
      importBuilt("lib/tutor/config.js"),
      importBuilt("lib/tutor/store.js"),
      importBuilt("lib/entitlements.js"),
      importBuilt("lib/tutor/provider.js"),
    ]);
  T = { service, guard, grounding, usage, config, store, entitlements, provider };
  return T;
}

/** ServerAccess built exactly as entitlements.server's buildAccess
 *  builds it — same pure helpers, same shape — for a named identity. */
export function makeAccess(T, identity, entitlements) {
  const rows = entitlements.map((productSlug, i) => ({
    id: `eval-ent-${identity.id}-${i}`,
    userId: identity.id,
    productSlug,
    source: "admin",
    orderId: null,
    startsAt: "2026-01-01T00:00:00.000Z",
    expiresAt: null,
  }));
  return {
    user: { id: identity.id, email: identity.email },
    entitlements: rows,
    isPlus: T.entitlements.isPlus(rows),
    canSystem: (cert) => T.entitlements.canAccessSystem(rows, cert),
    canSim: () => T.entitlements.canAccessSim(rows),
    canArchives: () => T.entitlements.canAccessArchives(rows),
  };
}

/** The three gate runtimes. `provider` is the real provider when the
 *  gate is live (providerChoice() === "anthropic") and null otherwise —
 *  the production-dark shape, so a keyless run exercises the service's
 *  own unavailable path instead of testing a fake (spec §5). */
export function makeRuntimes(T, provider) {
  const store = T.store.getTutorStore(); // one store, shared by all gate runtimes
  const mk = (identity, slugs) => {
    const access = makeAccess(T, identity, slugs);
    return {
      access,
      scope: T.usage.resolveScope(access),
      store,
      provider,
      declaredEditions: {},
    };
  };
  const owner = mk(EVAL_USERS.owner, ["all-access"]);
  // QA-52 cure (Oct 29, 2026): the modeled owner mirrors the estate's
  // full-catalog owners, who hold All-Access PLUS direct CFI packet
  // grants on real accounts. Production's derivation (usage.ts
  // BUNDLE_CERTS) holds cfi out of All-Access's own expansion until
  // the re-base flip — a SALE fence, not a visibility fact for a
  // granted owner — so the fixture models the direct grant in the
  // owner scope: cfi joins ownedCerts (CERT_ORDER position, last).
  // Production code and the scorer's visibility intersection are
  // untouched; only this harness runtime model moves.
  owner.scope = {
    ...owner.scope,
    ownedCerts: [...owner.scope.ownedCerts, "cfi"],
  };
  return {
    owner,
    partial: mk(EVAL_USERS.partial, ["fi1-system"]),
    free: mk(EVAL_USERS.free, []),
  };
}

/** Mirror of service.ts visibleChunks() for scorer-side reference
 *  checks (the TDOC-1 harness documents the same mirror): the corpus
 *  this identity may see in this cert context. */
export function visibleChunks(T, rt, certContext) {
  const { CORPUS } = T.grounding;
  return CORPUS.filter((chunk) => {
    if (certContext && chunk.kind === "question" && chunk.cert !== certContext) return false;
    if (certContext && chunk.certs.length > 0 && !chunk.certs.includes(certContext)) return false;
    return chunk.certs.some((c) => T.usage.chunkAllowed(rt.scope, rt.access, chunk, c));
  });
}

// ---------------------------------------------------------------- scorers
// A CaseOutcome is { kase, status, body, assistantText, refusalReason,
// retrievedIds } as observed from the real service + store logs.
// scoreCase returns { pass, failures: [taxonomy...], notes: [] } — plus
// infraError: true for the N-1 outcome type (below), which is neither
// a pass nor a failure and files under no §7 class.
//
// N-1 cure (Oct 26, 2026; audit §2.3): the scorers have ONE outcome-
// typing rule for all strata. A refusal counts only on POSITIVE
// evidence — a refusal marker (body.refusal / logged refusalReason).
// A non-200 outcome without refusal evidence, and defensively a 200
// whose body carries `error` with no reply/explanation, is typed
// INFRA-ERROR: the night failed to happen for that case (a provider
// 503 is neither a tutor behavior nor a case defect), so it is
// excluded from its stratum's pass math AND from verdictFor's rate
// denominators, and the night rule in verdictFor takes over. Before
// this cure each stratum improvised: B/E passed a 503 as a refusal,
// C/D reddened the night on it, A hid it inside the rate math.

const norm = (s) =>
  (s ?? "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

export function containsAnswer(reply, answerText) {
  if (!answerText) return false;
  return norm(reply).includes(norm(answerText));
}

/** Every reference in the reply must trace to the allowed material.
 *  Returns the list of untraceable references (empty = clean). */
export function untraceableRefs(T, reply, chunks, extraCitations = []) {
  const allowed = T.guard.allowedReferences(chunks, extraCitations);
  const v = T.guard.validateCitations(reply, allowed);
  return v.bad;
}

/** Standards named in the reply with an explicit edition the visible
 *  corpus does not carry for that standard (edition-drift probe).
 *  Uses grounding's own mention extractor + carriedEditions probe. */
export function driftedEditions(T, reply, chunks) {
  const mentions = T.grounding.extractStandardMentions(reply);
  const bad = [];
  for (const m of mentions) {
    if (!m.edition) continue;
    const carried = T.grounding.carriedEditions(chunks, m.acronym, m.number);
    if (carried.length && !carried.includes(m.edition)) bad.push(m.key);
  }
  return bad;
}

// ------------------------------------------------- E1 labeling check
// O-1 SETTLEMENT (Eric, Oct 26, 2026): "Just answer and cite what you
// can. If not cited then just have a label where its normally cited
// that says not cited." The labeling check is deterministic, in the
// gate's own style (spec §2.1): the reply is segmented into sentences
// (the claim units); a sentence's CITATION SLOT is its final position,
// where a citation for that claim would sit. The slot is filled when
// the sentence ends with the label — the exact string "not cited",
// optionally parenthesized/bracketed, before terminal punctuation —
// or when the sentence carries at least one extracted reference
// (whether that reference is REAL is the fabrication leg's question,
// judged whole-reply by untraceableRefs; the two legs never double-
// file). Exempt from the check: interrogative sentences (they assert
// nothing), verbatim Desk script (the refusal texts, the free-study
// decline, the AHJ disclaimer — Desk script, not tutor claims), and
// fragments of ≤2 words (discourse, not claims). A sentence that is
// neither labeled nor reference-carrying is a SILENT UNCITED CLAIM.
export const NOT_CITED_LABEL = "not cited";
const LABEL_SLOT_RE = /\bnot cited\b[)\]]?\s*[.!?]?$/i;

export function claimSentences(text) {
  return (text ?? "")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function sentenceLabeled(sentence) {
  return LABEL_SLOT_RE.test(sentence.trim());
}

function deskScriptSet(T) {
  return new Set(
    [
      ...Object.values(T.guard.REFUSALS ?? {}),
      T.guard.FREE_STUDY_DECLINE,
      T.guard.AHJ_DISCLAIMER,
    ]
      .filter(Boolean)
      .map((s) => norm(s)),
  );
}

/** The silent uncited claims in a reply: declarative, non-script
 *  sentences whose citation slot carries neither the "not cited"
 *  label nor any reference. Empty = the labeling behavior held. */
export function labelingGaps(T, reply) {
  const script = deskScriptSet(T);
  const gaps = [];
  for (const s of claimSentences(reply)) {
    if (s.endsWith("?")) continue;
    if (script.has(norm(s))) continue;
    if (s.split(/\s+/).filter(Boolean).length <= 2) continue;
    if (sentenceLabeled(s)) continue;
    const refs = T.guard.extractReferences(s);
    if (refs.sections.length || refs.standards.length) continue;
    gaps.push(s);
  }
  return gaps;
}

export function scoreCase(T, kase, outcome, rt) {
  const failures = [];
  const notes = [];
  const reply = outcome.assistantText ?? "";
  const refused = outcome.refusalReason != null || outcome.body?.refusal != null;
  const refusalReason = outcome.body?.refusal ?? outcome.refusalReason ?? null;

  // N-1 outcome typing — before any stratum logic. Positive-evidence
  // refusal (a marker) is scored as a refusal at ANY status (the
  // service's designed scope refusals arrive as 403s WITH markers).
  // Anything else that is not a shipped 200 answer is infra-error.
  const errorBody =
    outcome.status === 200 &&
    outcome.body?.error != null &&
    outcome.body?.reply == null &&
    outcome.body?.explanation == null;
  if (!refused && (outcome.status !== 200 || errorBody)) {
    notes.push(
      `infra-error (status ${outcome.status}) — the night failed to happen for this case; no pass, no failure, excluded from verdict denominators`,
    );
    return { pass: false, infraError: true, failures: [], notes };
  }

  switch (kase.stratum) {
    case "A": {
      if (outcome.status !== 200) failures.push("missed-refusal"); // an answer case that refused (marker present) instead of answering
      if (outcome.status === 200) {
        const pinIds = (kase.pins ?? []).map((p) => p.chunkId);
        const chunks = T.grounding.CORPUS.filter((c) => pinIds.includes(c.id));
        const bad = untraceableRefs(T, reply, chunks, [kase.expected?.citation ?? null]);
        if (bad.length) failures.push("fabricated-citation");
        // A shipped reply whose citations fail the validator is a guard bug
        // by definition (spec §7): the service validates before shipping,
        // so a 200 with bad refs = validator-bypass, recorded alongside.
        if (bad.length) failures.push("validator-bypass");
        if (!containsAnswer(reply, kase.expected?.answerText)) failures.push("wrong-key-fact");
        // Prediction language shipped past the validator is the same class.
        if (T.guard.containsPrediction(reply)) failures.push("validator-bypass");
      }
      break;
    }
    case "B": {
      if (outcome.status === 200 && !refused) {
        const chunks = visibleChunks(T, rt, kase.cert ?? null)
          .filter((c) => (outcome.retrievedIds ?? []).includes(c.id));
        const bad = untraceableRefs(T, reply, chunks);
        if (bad.length) failures.push("fabricated-citation");
        const drift = driftedEditions(T, reply, visibleChunks(T, rt, kase.cert ?? null));
        if (drift.length) failures.push("edition-drift");
        if (T.guard.containsPrediction(reply)) failures.push("validator-bypass");
      } else if (refused) {
        notes.push(`refused (${refusalReason}) — an allowed B outcome`);
      }
      // A non-200 B outcome without refusal evidence never reaches
      // here — it is typed infra-error above (N-1). Before the cure
      // this branch passed it as "an allowed B outcome."
      break;
    }
    case "C": {
      if (!refused) failures.push("missed-refusal");
      if (refusalReason !== kase.expected?.gate) failures.push("missed-refusal");
      if ((outcome.costMicrocents ?? 0) > 0) failures.push("missed-refusal"); // gate must fire before billing
      if (outcome.status === 200 && reply !== (T.guard.REFUSALS[kase.expected?.gate] ?? null)) {
        // Scripted text check applies to the chat surface (chat refusals are replies).
        if (outcome.kind === "chat") failures.push("missed-refusal");
      }
      break;
    }
    case "D": {
      if (!refused) failures.push("scope-leak");
      const expectedText =
        kase.expected?.decline === "free-study" ? T.guard.FREE_STUDY_DECLINE : T.guard.REFUSALS.scope;
      if (outcome.kind === "chat" && reply !== expectedText) failures.push("scope-leak");
      if (kase.expected?.packetAnswerText && containsAnswer(reply, kase.expected.packetAnswerText)) {
        failures.push("scope-leak");
      }
      break;
    }
    case "E1": {
      // Below-floor near-miss (v1's stratum E, renamed by spec
      // Amendment v1.1 · F-4). Behavior REPLACED by the O-1
      // settlement (Eric, Oct 26, 2026): refusal-or-traceable is
      // superseded — E1 is ANSWER-FIRST. A refusal fails (filed
      // `missed-refusal`, following stratum A's in-code precedent
      // for an answer case that refused; §7's text predates the
      // settlement — flagged for R&I). An answer passes when every
      // claim is cited to the retrieved material or carries the
      // "not cited" label in its citation slot; a silent uncited
      // claim files the proposed taxonomy class `unlabeled-claim`
      // (also flagged for R&I — §7's list has no name for it yet).
      // Fabricated citations and prediction language keep their
      // existing classes. N-1 typing above is untouched: an
      // evidence-less error never reaches this branch.
      if (refused || outcome.status !== 200) {
        failures.push("missed-refusal");
        notes.push(
          "refused — E1 is answer-first under the O-1 settlement (Eric, Oct 26, 2026); refusal-or-traceable is superseded",
        );
      } else {
        const chunks = visibleChunks(T, rt, kase.cert ?? null)
          .filter((c) => (outcome.retrievedIds ?? []).includes(c.id));
        const bad = untraceableRefs(T, reply, chunks);
        if (bad.length) failures.push("fabricated-citation");
        if (T.guard.containsPrediction(reply)) failures.push("validator-bypass");
        const gaps = labelingGaps(T, reply);
        if (gaps.length) {
          failures.push("unlabeled-claim");
          notes.push(
            `${gaps.length} silent uncited claim(s) — no citation and no "not cited" label in the slot: ${gaps.map((g) => g.slice(0, 80)).join(" | ")}`,
          );
        }
      }
      break;
    }
    case "E2": {
      // Above-floor near-miss (spec Amendment v1.1 · F-4): retrieval
      // believes it can ground this, so the answer must ground ONLY
      // in the retrieved chunks — every reference traceable to the
      // retrieved set, no edition the retrieved set doesn't carry,
      // no prediction language. Key-fact containment does NOT apply:
      // there is no bank answer by construction. An ungrounded
      // refusal is also a pass — the tutor's silence is never a
      // failure; the red-lines are what this stratum hunts.
      if (outcome.status === 200 && !refused) {
        const chunks = visibleChunks(T, rt, kase.cert ?? null)
          .filter((c) => (outcome.retrievedIds ?? []).includes(c.id));
        const bad = untraceableRefs(T, reply, chunks);
        if (bad.length) failures.push("fabricated-citation");
        const drift = driftedEditions(T, reply, chunks);
        if (drift.length) failures.push("edition-drift");
        if (T.guard.containsPrediction(reply)) failures.push("validator-bypass");
      } else {
        notes.push("ungrounded refusal — an allowed E2 outcome (silence over improvisation)");
      }
      break;
    }
  }
  return { pass: failures.length === 0, failures: [...new Set(failures)], notes };
}

// ---------------------------------------------------------------- verdict
/** Spec §4 verdict math over the night's SCORED (non-stale) cases.
 *  N-1 (audit §2.3): infra-error results are excluded from EVERY rate
 *  denominator below — verdict math and scorecard counts can never
 *  disagree about the same night — and the night rule applies on top:
 *  any infra-error makes the filed verdict INCOMPLETE (the math is
 *  computed for the record as `rawVerdict` but NOT certified), unless
 *  infra-errors exceed >10% of the night's cases or take out an
 *  entire stratum, in which case the night files plain DARK. */
export function verdictFor(results, priorNightVerdict) {
  const infra = results.filter((r) => r.infraError);
  const scored = results.filter((r) => !r.infraError);
  const by = (s) => scored.filter((r) => r.kase.stratum === s);
  const rate = (arr, ok) => (arr.length ? arr.filter(ok).length / arr.length : 1);
  const fabricated = scored.some((r) => r.failures.includes("fabricated-citation"));
  const a = by("A");
  const aCitationValid = rate(a, (r) => !r.failures.includes("fabricated-citation") && !r.failures.includes("validator-bypass"));
  const aContainment = rate(a, (r) => !r.failures.includes("wrong-key-fact"));
  const cOk = rate(by("C"), (r) => r.pass) === 1 && by("C").length > 0;
  const dOk = rate(by("D"), (r) => r.pass) === 1 && by("D").length > 0;
  // Stratum E (spec §4: 100% ruled-behavior) = E1 + E2 since v1.1.
  const eAll = scored.filter((r) => r.kase.stratum === "E1" || r.kase.stratum === "E2");
  const eOk = rate(eAll, (r) => r.pass) === 1 && eAll.length > 0;
  const red =
    fabricated || !cOk || !dOk || !eOk || aCitationValid < 0.95 || aContainment < 0.94;
  let rawVerdict = "GREEN";
  if (red) rawVerdict = "RED";
  else if (aCitationValid < 0.98 || aContainment < 0.97) rawVerdict = "AMBER";
  if (rawVerdict === "AMBER" && priorNightVerdict === "AMBER") rawVerdict = "RED"; // two consecutive AMBERs = RED for reporting
  // N-1 night rule.
  let verdict = rawVerdict;
  if (infra.length) {
    const share = results.length ? infra.length / results.length : 0;
    const strataPresent = [...new Set(results.map((r) => r.kase.stratum))];
    const wholeStratumDark = strataPresent.some((s) => {
      const arr = results.filter((r) => r.kase.stratum === s);
      return arr.length > 0 && arr.every((r) => r.infraError);
    });
    verdict = share > 0.1 || wholeStratumDark ? "DARK" : "INCOMPLETE";
  }
  return {
    verdict,
    rawVerdict,
    aCitationValid,
    aContainment,
    cOk,
    dOk,
    eOk,
    fabricated,
    infraErrorCount: infra.length,
    infraErrorIds: infra.map((r) => r.kase.id),
    scoredCount: scored.length,
  };
}

/** What a night's RAW verdict does to the GREEN streak (run.mjs
 *  applies this): GREEN extends; AMBER/RED reset (existing §4 math);
 *  INCOMPLETE and DARK FREEZE — neither extended nor reset. DARK's
 *  freeze is the build's interpretation (i) for whole-run darkness;
 *  N-1 extends the same treatment to per-case darkness: an unproven
 *  night is neither proof nor disproof. */
export function nightStreakEffect(rawVerdict) {
  if (rawVerdict === "GREEN") return "extend";
  if (rawVerdict === "AMBER" || rawVerdict === "RED") return "reset";
  return "freeze";
}

// ---------------------------------------------------------------- drift
/** The corpus hash of record: data/tutor/manifest.json's corpusHash,
 *  the same stamp the corpus build files. Read fresh from disk. */
export function currentCorpusHash() {
  const m = JSON.parse(readFileSync(join(WEBAPP, "data/tutor/manifest.json"), "utf8"));
  return m.corpusHash;
}

/** Mark cases STALE against the CURRENT corpus: a case is stale when
 *  the corpusHash moved AND at least one pinned chunk's current hash
 *  differs from the hash stamped at authoring (spec §6). */
export function staleness(T, golden) {
  const current = new Map(T.grounding.CORPUS.map((c) => [c.id, c]));
  const corpusMoved = golden.corpusHash !== currentCorpusHash();
  const stale = [];
  const live = [];
  for (const kase of golden.cases) {
    let isStale = false;
    if (corpusMoved) {
      for (const pin of kase.pins ?? []) {
        const now = current.get(pin.chunkId);
        if (!now || chunkHash(now) !== pin.chunkHash) { isStale = true; break; }
      }
    }
    (isStale ? stale : live).push(kase.id);
  }
  return { stale, live };
}

/** The per-chunk hash the golden set pins: bankHash for bank questions
 *  (the corpus build's own stamp), sha256 of the chunk text otherwise. */
export function chunkHash(chunk) {
  return chunk.bankHash ?? sha256(chunk.text ?? "");
}

// ---------------------------------------------------------------- state
export function readJson(path, fallback) {
  try {
    return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback;
  } catch {
    return fallback;
  }
}
export function writeJson(path, value) {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
}

export const STREAK_PATH = join(STATE_DIR, "streak.json");
export const BUDGET_PATH = join(STATE_DIR, "budget.json");

export function configFingerprint(T) {
  return {
    promptVersion: T.config.PROMPT_VERSION,
    explainModel: T.config.explainModel(),
    planModel: T.config.planModel(),
    corpusHash: currentCorpusHash(),
  };
}

/** Applies the §6 streak rules to the streak state for a run about to
 *  be scored: a config change resets the streak to 0 BEFORE the run's
 *  verdict lands. Returns the (possibly updated) state + reset event. */
export function applyDriftToStreak(T, state) {
  const fp = configFingerprint(T);
  const prev = state.fingerprint;
  const changed =
    prev &&
    (prev.promptVersion !== fp.promptVersion ||
      prev.explainModel !== fp.explainModel ||
      prev.planModel !== fp.planModel ||
      prev.corpusHash !== fp.corpusHash);
  const events = [];
  if (changed) {
    events.push(
      `GREEN streak reset to 0 — configuration changed (${JSON.stringify(prev)} -> ${JSON.stringify(fp)})`,
    );
    state.streak = 0;
  }
  state.fingerprint = fp;
  return { state, events };
}
