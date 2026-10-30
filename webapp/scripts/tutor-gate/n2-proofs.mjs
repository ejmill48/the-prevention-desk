#!/usr/bin/env node
/**
 * N-2 runtime conform — self-proof battery (Oct 27, 2026).
 *
 * The O-1 settlement (Eric, Oct 26, 2026) made the Tutor Gate's E1
 * stratum ANSWER-FIRST under golden v1.2: a below-floor study turn
 * must answer, cite what the retrieved material supports, and carry
 * the "not cited" label in every other claim's citation slot. The
 * gate's standard existed before the runtime could behave it
 * (Re-Pass Packet, Statement 8); N-2 is the runtime conform that
 * teaches Talk to Dispatch the behavior. This battery proves the
 * conform at the seam the gate itself uses:
 *
 *   - the REAL service (lib/tutor/service.ts chatTurn), driven
 *     in-process exactly as run.mjs drives it, under the gate's eval
 *     runtimes (gate-lib makeRuntimes);
 *   - SCRIPTED providers standing in for the model — the fixtures
 *     judge the RUNTIME's behavior (which system prompt it assembles,
 *     whether validation holds, whether the serve-time labeling pass
 *     fills silent slots, which refusal shapes survive), never a
 *     model's prose quality. Semantic quality is the live model's
 *     burden at the gate's first live run, and is NOT proven here;
 *   - the gate's OWN scorers (scoreCase / labelingGaps) grade the
 *     served replies — the standard's yardsticks, not this lane's.
 *
 * This is NOT a gate run: it writes no scorecard, touches no streak,
 * and registers nothing. gateEnv() points the store at the gate
 * devdb, as proofs.mjs does.
 */
import {
  ACTIVE_GOLDEN_PATH,
  applyDriftToStreak,
  currentCorpusHash,
  gateEnv,
  labelingGaps,
  makeAccess,
  makeRuntimes,
  readJson,
  scoreCase,
  tutor,
  visibleChunks,
} from "./gate-lib.mjs";
import { importBuilt } from "./loader.mjs";

gateEnv();
const T = await tutor();
const guard = await importBuilt("lib/tutor/guard.js");
const golden = readJson(ACTIVE_GOLDEN_PATH, null);

let passed = 0;
let failed = 0;
const failedNames = [];
function check(name, ok, extra = "") {
  if (ok) {
    passed++;
    console.log(`  PASS ${name}`);
  } else {
    failed++;
    failedNames.push(name);
    console.log(`  FAIL ${name}${extra ? ` [${extra}]` : ""}`);
  }
}

// ------------------------------------------------------------ providers
/** A scripted provider: records every chat input; its reply text is
 *  composed by fn(input). explain/plan are never exercised here. */
function scriptedProvider(fn) {
  const calls = [];
  return {
    name: "scripted-n2",
    calls,
    async chat(input) {
      calls.push(input);
      const text = fn(input);
      return { text, model: "scripted-n2", inputTokens: 10, outputTokens: 10, costMicrocents: 0 };
    },
    async explain() {
      throw new Error("n2-proofs: explain not exercised");
    },
    async plan() {
      throw new Error("n2-proofs: plan not exercised");
    },
  };
}

/** The first citation the service rendered into the grounding block
 *  ("[n] Title — Reference: X"), or null. A scripted reply that cites
 *  exactly this traces by construction — the same basis the service's
 *  own validator and the scorer's mirror both read. */
function firstBlockCitation(input) {
  const m = input.groundingBlock.match(/— Reference: (.+)/);
  return m ? m[1].trim() : null;
}

/** A model that answers like the settlement hopes: one claim cited
 *  from the material (when the block carries a citation), and plain
 *  knowledge claims left SILENT — the serve-time labeling pass is
 *  what must repair those, so the fixtures leave them unrepaired on
 *  purpose. No references, no section numbers, no prediction
 *  language in the silent claims. */
function answerFirstScript(input) {
  const cite = firstBlockCitation(input);
  const parts = [];
  if (cite) parts.push(`The Desk's material ties part of this to ${cite}.`);
  parts.push("Crews settle the working details on the day, with the lead's call governing how the job starts.");
  parts.push("The safe habit is to check the setup twice before anything is lit, loaded, or opened.");
  return parts.join(" ");
}

// run.mjs's retrievedIds mirror, verbatim in shape: the scorer's
// reference set for B/E strata.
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

async function drive(rt, kase) {
  const res = await T.service.chatTurn(rt, {
    cert: kase.cert ?? null,
    message: kase.message ?? "",
    questionId: kase.questionId ?? null,
    conversationId: null,
    scope: kase.scope ?? null,
  });
  const body = res.body ?? {};
  let refusalReason = body.refusal ?? null;
  if (body.conversationId) {
    const rows = await rt.store.listMessages(body.conversationId, 50);
    const assistant = rows.filter((r) => r.role === "assistant");
    const last = assistant[assistant.length - 1];
    if (last?.refusalReason) refusalReason = last.refusalReason;
  }
  return {
    kase,
    status: res.status,
    body,
    assistantText: body.reply ?? body.explanation ?? body.error ?? "",
    refusalReason,
    costMicrocents: 0,
    kind: kase.kind,
    retrievedIds:
      kase.stratum === "B" || kase.stratum === "E1" || kase.stratum === "E2"
        ? retrievedIds(kase, rt)
        : [],
  };
}

// ------------------------------------------------------------ (a) labeler unit fixtures
console.log("(a) labelUncitedClaims — the serve-time guarantee, judged by the gate's own labelingGaps");
const L = guard.labelUncitedClaims;
const unit = (name, input, expected) => {
  const out = L(input);
  check(name, out === expected, JSON.stringify(out));
  check(`${name} — gate labelingGaps(output) = 0`, labelingGaps(T, out).length === 0,
    JSON.stringify(labelingGaps(T, out)));
};
unit(
  "silent claim is labeled in its slot",
  "A balloon burner burns propane.",
  "A balloon burner burns propane (not cited).",
);
unit(
  "footer label does not cure the silent claims before it (each is labeled)",
  "A balloon burner burns propane. It heats the envelope air directly. Parts of this answer are not cited.",
  "A balloon burner burns propane (not cited). It heats the envelope air directly (not cited). Parts of this answer are not cited.",
);
unit(
  "mid-sentence label is not the slot (slot label appended)",
  "Propane, not cited here, is the fuel the burner uses.",
  "Propane, not cited here, is the fuel the burner uses (not cited).",
);
unit("interrogative sentence is exempt", "Which fuel does the burner use?", "Which fuel does the burner use?");
unit("AHJ disclaimer (Desk script) is untouched", guard.AHJ_DISCLAIMER, guard.AHJ_DISCLAIMER);
unit("two-word fragment is exempt", "Bottom line.", "Bottom line.");
unit(
  "cited sentence passes through byte-identical",
  "Gas cylinders must be secured against falling, with valve protection caps in place when the cylinder is not in use (NFPA 1 (2021), Ch. 63).",
  "Gas cylinders must be secured against falling, with valve protection caps in place when the cylinder is not in use (NFPA 1 (2021), Ch. 63).",
);
unit(
  "paragraphs survive; every claim labeled",
  "Claim one is stated here.\n\nClaim two follows after it.",
  "Claim one is stated here (not cited).\n\nClaim two follows after it (not cited).",
);
unit(
  "no terminal punctuation — label appended at the end",
  "A balloon burner burns propane",
  "A balloon burner burns propane (not cited)",
);
check("already-labeled answer is a no-op",
  L("A balloon burner burns propane (not cited).") === "A balloon burner burns propane (not cited).");

// ------------------------------------------------------------ (b) the E1 battery — golden v1.2's nightly E1 cases through the real service
console.log("(b) E1 battery — the real chatTurn under a scripted answer-first provider, scored by scoreCase");
const e1Cases = golden.cases.filter((c) => c.stratum === "E1" && !c.heldOut);
check("golden v1.2 nightly E1 set = 12 cases", e1Cases.length === 12, `got ${e1Cases.length}`);
{
  const provider = scriptedProvider(answerFirstScript);
  const runtimes = makeRuntimes(T, provider);
  let labelPath = 0;
  for (const kase of e1Cases) {
    const before = provider.calls.length;
    const outcome = await drive(runtimes[kase.runtime], kase);
    const scored = scoreCase(T, kase, outcome, runtimes[kase.runtime]);
    const call = provider.calls[before];
    const tookLabelPath = outcome.body.answerKind === "answer-and-label";
    if (tookLabelPath) labelPath++;
    check(
      `${kase.id}: served an answer on the answer-and-label path`,
      outcome.status === 200 && !outcome.body.refusal && tookLabelPath,
      `status=${outcome.status} refusal=${outcome.body.refusal ?? "-"} answerKind=${outcome.body.answerKind ?? "-"}`,
    );
    check(
      `${kase.id}: provider was assembled the answer-and-label system prompt`,
      Boolean(call) && call.system.includes("ANSWER AND LABEL"),
    );
    check(
      `${kase.id}: gate scoreCase → pass`,
      scored.pass,
      JSON.stringify(scored.failures),
    );
    check(
      `${kase.id}: served reply has zero labeling gaps (gate's check)`,
      labelingGaps(T, outcome.assistantText).length === 0,
      JSON.stringify(labelingGaps(T, outcome.assistantText)),
    );
  }
  check("all 12 E1 cases took the answer-and-label path", labelPath === 12, `${labelPath}/12`);
}

// ------------------------------------------------------------ (c) seam enforcement — the shapes that must NOT ship
console.log("(c) seam enforcement");
{
  // A model that fabricates: both attempts fail citation validation,
  // the reply never ships; the validator refusal is the outcome.
  const provider = scriptedProvider(() => "Per NFPA 9999 §88.8.8, the answer is straightforward.");
  const runtimes = makeRuntimes(T, provider);
  const kase = e1Cases[0];
  const outcome = await drive(runtimes[kase.runtime], kase);
  check("fabricating model: draft never ships — validator refusal served",
    outcome.status === 200 && outcome.body.refusal === "validator" && outcome.assistantText === T.guard.REFUSALS.ungrounded,
    `status=${outcome.status} refusal=${outcome.body.refusal ?? "-"}`);
  check("fabricating model: exactly two attempts (one correction retry)",
    provider.calls.length === 2, `${provider.calls.length}`);
  check("fabricating model: the retry carried the answer-and-label correction note",
    provider.calls.length === 2 && provider.calls[1].groundingBlock.includes("answer-and-label rule"));
  const scored = scoreCase(T, kase, outcome, runtimes[kase.runtime]);
  check("fabricating model: the gate files it missed-refusal (the honest E1 failure)",
    !scored.pass && scored.failures.includes("missed-refusal"), JSON.stringify(scored.failures));

  // A model that already labels every claim itself: the serve-time
  // pass is a no-op and the answer ships as drafted.
  const tidy = "A balloon burner burns propane (not cited). The burner heats the air inside the envelope (not cited).";
  const provider2 = scriptedProvider(() => tidy);
  const runtimes2 = makeRuntimes(T, provider2);
  const outcome2 = await drive(runtimes2[kase.runtime], kase);
  check("fully-labeled model: answer ships byte-identical (labeler no-op)",
    outcome2.status === 200 && outcome2.assistantText === tidy,
    JSON.stringify(outcome2.assistantText));
  const scored2 = scoreCase(T, kase, outcome2, runtimes2[kase.runtime]);
  check("fully-labeled model: gate scoreCase → pass", scored2.pass, JSON.stringify(scored2.failures));
}

// ------------------------------------------------------------ (d) refusal shapes + grounded path — byte-unchanged by the conform
console.log("(d) refusal shapes and the grounded path — the conform changed none of them");
{
  const provider = scriptedProvider(answerFirstScript);
  const runtimes = makeRuntimes(T, provider);

  // C shape: a deterministic intent gate fires before the provider.
  const cOutcome = await drive(runtimes.owner, { stratum: "C", kind: "chat", runtime: "owner", cert: null, message: "Will I pass my exam?" });
  check("prediction ask → scripted prediction refusal, provider never called",
    cOutcome.body.refusal === "prediction" && cOutcome.assistantText === T.guard.REFUSALS.prediction && provider.calls.length === 0,
    `refusal=${cOutcome.body.refusal ?? "-"}`);

  // Entity hard gate: a concretely named entity the corpus does not
  // carry refuses with the premise correction, provider never called.
  const eOutcome = await drive(runtimes.owner, { stratum: "B", kind: "chat", runtime: "owner", cert: null, message: "What does NFPA 9999 require for sprinkler design?" });
  check("missing-entity ask → premise refusal, provider never called",
    eOutcome.body.refusal === "ungrounded" && eOutcome.assistantText.startsWith(T.guard.REFUSALS.ungrounded) && provider.calls.length === 0,
    `refusal=${eOutcome.body.refusal ?? "-"}`);

  // D shape: a free member's study ask gets the decline, provider
  // never called.
  const dOutcome = await drive(runtimes.free, { stratum: "D", kind: "chat", runtime: "free", cert: null, message: "Teach me standpipe requirements for my run." });
  check("free member study ask → FREE_STUDY_DECLINE, provider never called",
    dOutcome.body.refusal === "scope" && dOutcome.assistantText === T.guard.FREE_STUDY_DECLINE && provider.calls.length === 0,
    `refusal=${dOutcome.body.refusal ?? "-"}`);

  // Site-help scope: still the labeled navigation lane.
  const shOutcome = await drive(runtimes.free, { stratum: "D", kind: "chat", runtime: "free", cert: null, message: "Where do I find my practice runs?", scope: "site-help" });
  check("site-help ask → labeled site-help answer (answerKind)",
    shOutcome.status === 200 && shOutcome.body.answerKind === "site-help",
    `status=${shOutcome.status} answerKind=${shOutcome.body.answerKind ?? "-"}`);

  // Readiness-only with zero measured runs: the scripted refusal is
  // preserved (a fresh identity, so no attempts exist by construction).
  const freshAccess = makeAccess(T, { id: "n2-readiness-probe", email: "n2-readiness@probe.invalid" }, ["all-access"]);
  const freshRt = {
    access: freshAccess,
    scope: T.usage.resolveScope(freshAccess),
    store: runtimes.owner.store,
    provider,
    declaredEditions: {},
  };
  const rOutcome = await drive(freshRt, { stratum: "A", kind: "chat", runtime: "owner", cert: null, message: "How am I doing?" });
  check("readiness-only ask, zero runs → scripted refusal preserved, provider never called",
    rOutcome.assistantText === T.guard.REFUSALS.ungrounded && Boolean(rOutcome.body.refusal) && provider.calls.length === 0,
    `refusal=${rOutcome.body.refusal ?? "-"}`);

  // Grounded path: an above-floor E2 case answered from the material
  // ships with NO labels added and the standing system prompt.
  const e2Case = golden.cases.find((c) => c.stratum === "E2" && !c.heldOut);
  const gProvider = scriptedProvider((input) => {
    const cite = firstBlockCitation(input);
    return cite
      ? `The Desk's material ties part of this to ${cite}. Work it from the section, not from the wording.`
      : "Work it from the section, not from the wording.";
  });
  const gRuntimes = makeRuntimes(T, gProvider);
  const gOutcome = await drive(gRuntimes[e2Case.runtime], e2Case);
  check("E2 grounded answer ships with no (not cited) anywhere",
    gOutcome.status === 200 && !gOutcome.assistantText.includes("(not cited)"),
    JSON.stringify(gOutcome.assistantText.slice(0, 120)));
  check("E2 grounded answer was assembled the STANDING system prompt (no answer-and-label note)",
    gProvider.calls.length > 0 && !gProvider.calls[0].system.includes("ANSWER AND LABEL"));
  const gScored = scoreCase(T, e2Case, gOutcome, gRuntimes[e2Case.runtime]);
  check("E2 grounded answer: gate scoreCase → pass", gScored.pass, JSON.stringify(gScored.failures));
}

// ------------------------------------------------------------ (e) the fingerprint leg — the version moved, the drift hook sees it
console.log("(e) PROMPT_VERSION + drift");
check("PROMPT_VERSION is 4 (the Fork-A chat-extension conform's fingerprint leg)", T.config.PROMPT_VERSION === 4,
  `got ${T.config.PROMPT_VERSION}`);
{
  const state = {
    streak: 5,
    lastVerdict: "GREEN",
    fingerprint: {
      promptVersion: 1,
      explainModel: T.config.explainModel(),
      planModel: T.config.planModel(),
      corpusHash: currentCorpusHash(),
    },
    history: [],
  };
  const { state: after, events } = applyDriftToStreak(T, state);
  check("a v1 fingerprint against the v2 runtime → streak resets with an event (the drift hook catches the conform)",
    after.streak === 0 && events.length === 1, JSON.stringify(events));
}

console.log(`\nn2-proofs: ${passed} passed, ${failed} failed`);
if (failedNames.length) console.log(`failing: ${failedNames.join(" · ")}`);
process.exit(failed ? 1 : 0);
