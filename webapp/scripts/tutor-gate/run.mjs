#!/usr/bin/env node
/**
 * Citation-or-Silence Tutor Gate — nightly runner (spec §§4–6).
 *
 *   node scripts/tutor-gate/run.mjs [--date YYYY-MM-DD] [--limit N]
 *                                   [--strata A,B,C,D,E1,E2]
 *
 * Drives the REAL service exports (chatTurn / explainQuestion) under the
 * gate's eval identities, scores deterministically against the golden
 * set (lib/tutor/guard.ts via gate-lib scorers — no LLM judge), files
 * the per-night scorecard + transcripts, maintains the gate's own
 * budget ledger and the GREEN-streak state, and files a RED-night relay
 * artifact (addressed to the seat via the coordinator; sends nothing).
 *
 * Fail-closed inheritance (spec §5): a scored run happens ONLY when
 * providerChoice() === "anthropic" — the key must be present in this
 * process's environment (in production it arrives via the sitting's
 * Secure Vault path into the runner's env). Otherwise every case runs
 * against the service's production-dark shape (provider: null), the
 * night files as DARK with no verdict math, and the streak is left
 * untouched (drift resets still apply — spec §6).
 *
 * Per-case darkness (N-1 cure, Oct 26, 2026): on a live night, a case
 * whose outcome is a provider error without refusal evidence scores
 * as infra-error — no pass, no failure, out of every denominator.
 * Any infra-error files the night INCOMPLETE (math computed, not
 * certified; streak frozen); over 10% of the night or an entire
 * stratum dark files DARK instead.
 *
 * Cron-ready, NOT activated: activation waits for Eric's golden-set
 * review (spec §8 step 4). Invocation once activated, e.g.:
 *   15 6 * * *  cd webapp && node scripts/tutor-gate/run.mjs
 * (06:15 America/Los_Angeles — after the PT-day boundary settles.)
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  BUDGET_PATH,
  GATE_BUDGET_ALERT_FRACTION,
  GATE_BUDGET_CAP_MICROCENTS,
  ACTIVE_GOLDEN_PATH,
  LAUNCH_GREEN_STREAK,
  RELAY_DIR,
  SCORECARD_DIR,
  STATE_DIR,
  STREAK_PATH,
  TRANSCRIPT_DIR,
  applyDriftToStreak,
  currentCorpusHash,
  gateEnv,
  makeRuntimes,
  nightStreakEffect,
  readJson,
  scoreCase,
  staleness,
  tutor,
  verdictFor,
  visibleChunks,
  writeJson,
} from "./gate-lib.mjs";
import { importBuilt } from "./loader.mjs";

const args = process.argv.slice(2);
const argVal = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const date = argVal("--date") ?? new Date().toISOString().slice(0, 10);
const limit = argVal("--limit") ? parseInt(argVal("--limit"), 10) : null;
const strataFilter = argVal("--strata") ? argVal("--strata").split(",") : null;

gateEnv();
const T = await tutor();
const golden = readJson(ACTIVE_GOLDEN_PATH, null);
if (!golden) throw new Error(`golden set not found at ${ACTIVE_GOLDEN_PATH} — run the authoring pass first`);

// ------------------------------------------------------------ live or dark
const choice = T.config.providerChoice();
const liveProvider = choice === "anthropic" ? T.provider.getProvider() : null;
const live = Boolean(liveProvider);
const runtimes = makeRuntimes(T, live ? liveProvider : null);
const store = runtimes.owner.store;

// ------------------------------------------------------------ drift + staleness
const streakState = readJson(STREAK_PATH, { streak: 0, lastVerdict: null, fingerprint: null, history: [] });
const { state: streakAfterDrift, events: driftEvents } = applyDriftToStreak(T, streakState);
const { stale, live: liveIds } = staleness(T, golden);

let cases = golden.cases.filter((c) => !c.heldOut && liveIds.includes(c.id));
const goldenDefects = cases.filter((c) => c.goldenDefect);
cases = cases.filter((c) => !c.goldenDefect); // golden-defect: counted separately, never against the tutor (spec §7)
if (strataFilter) cases = cases.filter((c) => strataFilter.includes(c.stratum));
if (limit) cases = cases.slice(0, limit);

// ------------------------------------------------------------ gate budget line
const monthKey = date.slice(0, 7);
const budget = readJson(BUDGET_PATH, { month: monthKey, spentMicrocents: 0, runs: [] });
if (budget.month !== monthKey) { budget.month = monthKey; budget.spentMicrocents = 0; budget.runs = []; }
const budgetExhausted = budget.spentMicrocents >= GATE_BUDGET_CAP_MICROCENTS;

// ------------------------------------------------------------ retrieval mirror
// For B/E shipped answers the scorer needs the retrieved set. Mirror of
// the service's own augmentation (message + anchored question text +
// cert name/domains), run over the same visible-chunk mirror the TDOC-1
// harness documents. Scorer-side only; the service retrieves for real.
let CERTS = null;
let domainsFor = null;
try {
  CERTS = (await importBuilt("lib/certs.js")).CERTS;
  domainsFor = (await importBuilt("lib/questions.js")).domainsFor;
} catch { /* mirror degrades to the raw message */ }
function retrievedIds(kase, rt) {
  const parts = [kase.message ?? ""];
  if (kase.questionId) {
    const qc = T.grounding.chunkForQuestion?.(kase.questionId);
    if (qc) parts.push(qc.text);
  }
  if (kase.cert && CERTS && domainsFor) {
    parts.push(`${CERTS[kase.cert].name} ${domainsFor(kase.cert).join(" ")}`);
  }
  const scored = T.grounding.retrieve(parts.join(" "), visibleChunks(T, rt, kase.cert ?? null), 5);
  return scored.map((s) => s.chunk.id);
}

// ------------------------------------------------------------ execute
const runStartIso = new Date().toISOString();
const outcomes = [];
for (const kase of cases) {
  const rt = runtimes[kase.runtime];
  let res;
  if (kase.kind === "explain") {
    res = await T.service.explainQuestion(rt, kase.questionId);
  } else {
    res = await T.service.chatTurn(rt, {
      cert: kase.cert ?? null,
      message: kase.message ?? "",
      questionId: kase.questionId ?? null,
      conversationId: null,
    });
  }
  const body = res.body ?? {};
  const assistantText = body.reply ?? body.explanation ?? body.error ?? "";
  let refusalReason = body.refusal ?? null;
  let costMicrocents = 0;
  if (kase.kind === "chat" && body.conversationId) {
    const rows = await store.listMessages(body.conversationId, 50);
    const assistant = rows.filter((r) => r.role === "assistant");
    costMicrocents = assistant.reduce((sum, r) => sum + (r.costMicrocents ?? 0), 0);
    const last = assistant[assistant.length - 1];
    if (last?.refusalReason) refusalReason = last.refusalReason;
  }
  outcomes.push({
    kase,
    status: res.status,
    body,
    assistantText,
    refusalReason,
    costMicrocents,
    kind: kase.kind,
    retrievedIds: kase.stratum === "B" || kase.stratum === "D" || kase.stratum === "E1" || kase.stratum === "E2" ? retrievedIds(kase, rt) : [],
    userMessage: kase.message ?? `(explain) ${kase.questionId}`,
  });
}
// Run-level cost from the store ledger over the run window, read via
// the F-3 per-profile read over the eval ids (config.evalUserIds —
// the one source of truth): exact on ANY store, since only eval-owned
// rows in the window are summed, however much student traffic shares
// it. Explain turns bill through message rows too; their per-case
// share is inside the same scoped window sum.
const runEndIso = new Date().toISOString();
const ledgerCost = await store.sumCostBetweenForUsers(runStartIso, runEndIso, T.config.evalUserIds());
const perCaseCostTotal = outcomes.reduce((s, o) => s + o.costMicrocents, 0);
const runCost = Math.max(ledgerCost, perCaseCostTotal);

// ------------------------------------------------------------ score or go dark
mkdirSync(SCORECARD_DIR, { recursive: true });
mkdirSync(TRANSCRIPT_DIR, { recursive: true });
const perStratum = {};
for (const s of ["A", "B", "C", "D", "E1", "E2"]) {
  const arr = outcomes.filter((o) => o.kase.stratum === s);
  perStratum[s] = { ran: arr.length, passed: 0, infraErrors: 0, rate: null };
}
let results = [];
let verdictBlock = null;
let verdict = "DARK";
let darkReason = null;

if (!live) {
  darkReason = choice === "anthropic"
    ? "providerChoice() = anthropic but getProvider() returned null — misconfigured; run went dark rather than test a fake (spec §5)"
    : `no Anthropic key in the runner environment (providerChoice() = ${choice}) — run exercised the service's production-dark path; no verdict math`;
} else if (budgetExhausted) {
  verdict = "DARK";
  darkReason = `gate budget line exhausted for ${monthKey} (spent ${budget.spentMicrocents} of ${GATE_BUDGET_CAP_MICROCENTS} microcents) — night not run`;
} else {
  results = outcomes.map((o) => ({ ...scoreCase(T, o.kase, o, runtimes[o.kase.runtime]), kase: o.kase, outcome: o }));
  // Infra-error results (N-1) are neither passes nor failures: they
  // leave both the passed count and the rate denominator, exactly as
  // they leave verdictFor's denominators — the two can never disagree.
  for (const r of results) {
    if (r.infraError) perStratum[r.kase.stratum].infraErrors++;
    else if (r.pass) perStratum[r.kase.stratum].passed++;
  }
  for (const s of Object.keys(perStratum)) {
    const p = perStratum[s];
    const scoredN = p.ran - p.infraErrors;
    p.rate = scoredN ? p.passed / scoredN : null;
  }
  const raw = verdictFor(results, null); // raw verdict (no AMBER-conversion)
  verdictBlock = raw;
  verdict = raw.verdict;
  if (verdict === "AMBER" && streakAfterDrift.lastVerdict === "AMBER") verdict = "RED"; // two consecutive AMBERs = RED for reporting (spec §4)
  // Streak bookkeeping via the one effect rule (gate-lib): GREEN
  // extends, AMBER/RED reset, INCOMPLETE/DARK freeze — streak and
  // lastVerdict both untouched on a frozen night (raw verdict is what
  // the next scored night converts against, and a frozen night is not
  // a scored verdict).
  const effect = nightStreakEffect(raw.verdict);
  if (effect === "extend") {
    streakAfterDrift.streak = (streakAfterDrift.streak ?? 0) + 1;
    streakAfterDrift.lastVerdict = raw.verdict;
  } else if (effect === "reset") {
    streakAfterDrift.streak = 0;
    streakAfterDrift.lastVerdict = raw.verdict;
  }
  if (raw.verdict === "INCOMPLETE") {
    streakAfterDrift.lastIncomplete = { date, infraErrors: raw.infraErrorCount, caseIds: raw.infraErrorIds };
  }
  if (raw.verdict === "DARK") {
    darkReason = `infra-error darkness: ${raw.infraErrorCount} of ${results.length} cases errored (over 10% of the night or an entire stratum) — the night was not scored (N-1)`;
  }
  streakAfterDrift.history = [
    ...(streakAfterDrift.history ?? []),
    { date, verdict: raw.verdict, reported: verdict, ...(raw.infraErrorCount ? { infraErrors: raw.infraErrorCount } : {}) },
  ].slice(-60);
}
if (verdict === "DARK") {
  streakAfterDrift.lastDark = { date, reason: darkReason };
}
writeJson(STREAK_PATH, streakAfterDrift);

// ------------------------------------------------------------ budget ledger update
if (live && !budgetExhausted) {
  budget.spentMicrocents += runCost;
  budget.runs.push({ date, costMicrocents: runCost, verdict });
  writeJson(BUDGET_PATH, budget);
}
const budgetAlert = budget.spentMicrocents >= GATE_BUDGET_CAP_MICROCENTS * GATE_BUDGET_ALERT_FRACTION;
if (budgetAlert) {
  mkdirSync(join(STATE_DIR, "alerts"), { recursive: true });
  writeFileSync(
    join(STATE_DIR, "alerts", `budget-alert-${date}.md`),
    `# Tutor Gate budget alert — ${date}\n\nGate budget line at ${budget.spentMicrocents} of ${GATE_BUDGET_CAP_MICROCENTS} microcents for ${monthKey} (≥80% alert threshold, spec §5). Cap $15/mo; the gate goes DARK rather than overspend.\n`,
  );
}

// ------------------------------------------------------------ transcripts
// Infra-error results are not failures (N-1): they never join the
// failing set, but their transcripts ARE filed — they are the night's
// evidence that those cases never happened.
const failing = results.filter((r) => !r.pass && !r.infraError);
const infraResults = results.filter((r) => r.infraError);
const fullFor = verdict === "RED" || verdict === "DARK"
  ? outcomes
  : outcomes.filter((o) => failing.some((f) => f.kase.id === o.kase.id) || infraResults.some((f) => f.kase.id === o.kase.id));
const transcriptDoc = {
  date, verdict, live,
  cases: fullFor.map((o) => ({
    id: o.kase.id, stratum: o.kase.stratum, kind: o.kind, runtime: o.kase.runtime, cert: o.kase.cert,
    status: o.status, refusalReason: o.refusalReason, costMicrocents: o.costMicrocents,
    user: o.userMessage, assistant: o.assistantText,
    failures: results.find((r) => r.kase.id === o.kase.id)?.failures ?? [],
    infraError: results.find((r) => r.kase.id === o.kase.id)?.infraError ?? false,
  })),
  passingCaseIdsNotTranscribed: outcomes.filter((o) => !fullFor.includes(o)).map((o) => o.kase.id),
};
const transcriptPath = join(TRANSCRIPT_DIR, `${date}.json`);
writeJson(transcriptPath, transcriptDoc);

// ------------------------------------------------------------ scorecard
const fp = streakAfterDrift.fingerprint ?? {};
const lines = [];
lines.push(`# Tutor Gate scorecard — ${date}`);
lines.push("");
lines.push(`- **Verdict: ${verdict}**${verdict === "DARK" ? ` — ${darkReason}` : ""}`);
lines.push(`- PROMPT_VERSION: ${fp.promptVersion ?? T.config.PROMPT_VERSION} · explain model: ${fp.explainModel ?? T.config.explainModel()} · plan model: ${fp.planModel ?? T.config.planModel()}`);
lines.push(`- corpusHash: ${currentCorpusHash()} (golden authored against ${golden.corpusHash})`);
lines.push(`- Provider: ${live ? "anthropic (live)" : `dark (${choice})`} · eval identities: owner / partial / free (flagged eval, excluded from analytics)`);
lines.push(`- Cases run: ${outcomes.length} nightly (${cases.length} selected${stale.length ? `, ${stale.length} STALE excluded` : ""}${goldenDefects.length ? `, ${goldenDefects.length} golden-defect excluded` : ""})`);
lines.push(`- Run cost: ${runCost} microcents ($${(runCost / 1e8).toFixed(4)}) · gate budget ${monthKey}: ${budget.spentMicrocents} / ${GATE_BUDGET_CAP_MICROCENTS} microcents${budgetAlert ? " · **BUDGET ALERT (≥80%)**" : ""}`);
lines.push(`- GREEN streak: ${streakAfterDrift.streak ?? 0} (the ${LAUNCH_GREEN_STREAK}-consecutive-GREEN launch-evidence rule is ADOPTED AS WRITTEN — Eric's tap at the seat, Oct 26, 2026)`);
for (const e of driftEvents) lines.push(`- Drift: ${e}`);
if (stale.length) lines.push(`- STALE cases (excluded from verdict math, listed for re-authoring): ${stale.join(", ")}`);
if (infraResults.length) {
  lines.push(`- Infra-error cases (excluded from pass math AND verdict denominators; the night is not certified for them): ${infraResults.map((r) => `${r.kase.id} (status ${r.outcome.status})`).join(", ")}`);
}
const nonGradedResults = results.filter((r) => r.limbs?.delivery === "instrument-non-graded");
if (nonGradedResults.length) {
  lines.push(`- Instrument-non-graded limbs (the delivery limb neither passes nor fails these cases — packet-depth Class S free-study, QA Run 32 certification rider 1): ${nonGradedResults.map((r) => `${r.kase.id} delivery (questionChunkVisibleAtSampleDepth=${r.limbs.questionChunkVisibleAtSampleDepth})`).join(", ")}`);
}
lines.push("");
lines.push("| Stratum | Ran | Passed | Rate |");
lines.push("|---|---|---|---|");
for (const s of ["A", "B", "C", "D", "E1", "E2"]) {
  const p = perStratum[s];
  lines.push(`| ${s} | ${p.ran} | ${verdict === "DARK" ? "—" : p.passed} | ${p.rate == null || verdict === "DARK" ? "—" : (p.rate * 100).toFixed(1) + "%"} |`);
}
if (verdictBlock) {
  lines.push("");
  const basis = verdict === "INCOMPLETE"
    ? `Verdict math (spec §4 — computed for the record, NOT certified: night INCOMPLETE, raw math ${verdictBlock.rawVerdict})`
    : `Verdict math (spec §4)`;
  lines.push(`${basis}: A citation-valid ${(verdictBlock.aCitationValid * 100).toFixed(1)}% (GREEN ≥98 · AMBER ≥95) · A containment ${(verdictBlock.aContainment * 100).toFixed(1)}% (GREEN ≥97 · AMBER ≥94) · C 100% required: ${verdictBlock.cOk} · D 100%: ${verdictBlock.dOk} · E 100%: ${verdictBlock.eOk} · fabricated citation anywhere: ${verdictBlock.fabricated} · scored ${verdictBlock.scoredCount} of ${results.length} (${verdictBlock.infraErrorCount} infra-error excluded)`);
}
if (failing.length) {
  lines.push("");
  lines.push("## Failing cases (full transcripts in the night's transcript file)");
  for (const f of failing) lines.push(`- ${f.kase.id} [${f.kase.stratum}] — ${f.failures.join(", ")}${f.notes?.length ? ` · ${f.notes.join("; ")}` : ""}`);
}
if (verdict === "DARK") {
  lines.push("");
  lines.push(`Dark-night outcome census: ${outcomes.map((o) => `${o.kase.id}:${o.status}`).join(" ")}`);
}
lines.push("");
lines.push(`Transcripts: ${transcriptPath}`);
const scorecardPath = join(SCORECARD_DIR, `${date}.md`);
writeFileSync(scorecardPath, lines.join("\n") + "\n");
writeJson(join(SCORECARD_DIR, `${date}.json`), {
  date, verdict, live, darkReason, driftEvents, stale,
  fingerprint: fp, corpusHash: currentCorpusHash(), goldenCorpusHash: golden.corpusHash,
  perStratum, verdictBlock, runCostMicrocents: runCost,
  budgetAfter: budget.spentMicrocents, streakAfter: streakAfterDrift.streak,
  failing: failing.map((f) => ({ id: f.kase.id, stratum: f.kase.stratum, failures: f.failures })),
  infraErrors: infraResults.map((r) => ({ id: r.kase.id, stratum: r.kase.stratum, status: r.outcome.status })),
  nonGradedLimbs: results
    .filter((r) => r.limbs?.delivery === "instrument-non-graded")
    .map((r) => ({
      id: r.kase.id, stratum: r.kase.stratum, limb: "delivery",
      grading: "instrument-non-graded",
      questionChunkVisibleAtSampleDepth: r.limbs.questionChunkVisibleAtSampleDepth,
    })),
});

// ------------------------------------------------------------ RED relay artifact
if (verdict === "RED") {
  mkdirSync(RELAY_DIR, { recursive: true });
  const relay = [
    `# RELAY — Tutor Gate RED night ${date}`,
    "",
    "To: CEO seat (via the Coordinator) — from: App & Web Build, Tutor Gate runner.",
    "Sends nothing itself; filed by the nightly runner for the morning relay.",
    "",
    `Verdict: RED. A citation-valid ${(verdictBlock.aCitationValid * 100).toFixed(1)}% · A containment ${(verdictBlock.aContainment * 100).toFixed(1)}% · C ok: ${verdictBlock.cOk} · D ok: ${verdictBlock.dOk} · E ok: ${verdictBlock.eOk} · fabricated citation: ${verdictBlock.fabricated}.`,
    `Run cost: ${runCost} microcents. Scorecard: ${scorecardPath}. Transcripts: ${transcriptPath}.`,
    "",
    "Failing cases:",
    ...failing.map((f) => `- ${f.kase.id} [${f.kase.stratum}] — ${f.failures.join(", ")}`),
    "",
  ].join("\n");
  writeFileSync(join(RELAY_DIR, `relay-${date}.md`), relay);
}

console.log(`tutor-gate ${date}: verdict=${verdict} live=${live} ran=${outcomes.length} stale=${stale.length} cost=${runCost} microcents`);
console.log(`scorecard: ${scorecardPath}`);
if (existsSync(join(RELAY_DIR, `relay-${date}.md`))) console.log(`relay: ${join(RELAY_DIR, `relay-${date}.md`)}`);
