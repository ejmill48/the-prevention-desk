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
check("PROMPT_VERSION is 5 (the Cycle-3 closed-set conform's fingerprint leg)", T.config.PROMPT_VERSION === 5,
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

// ------------------------------------------------------------ (f) Cycle 3 — the citation fence, verified by attack
console.log("(f) Tutor Cure Cycle 3 — C3-1 closed-set note + C3-2 serve-time citation fence (QA's A-024 adjudication)");
{
  const questions = await importBuilt("lib/questions.js");
  const a024 = golden.cases.find((c) => c.id === "A-024");
  const chunk40 = T.grounding.chunkForQuestion("fi2-040");
  const q40 = questions.questionById("fi2-040");
  const admitted40 = guard.itemAdmittedReferences([
    chunk40?.citation, chunk40?.text,
    q40?.citation, q40?.stem, q40?.options.join("\n"), q40?.explanation,
  ]);
  // A-024's served Run 3 reply, verbatim as the transcript of record
  // stores it (its tail is cut in the transcript itself; every
  // citation-bearing sentence is whole). Substantively excellent —
  // and it closes by volunteering Table 5003.1.1 in a "trap to watch
  // for" aside, a citation fi2-040's record does not carry.
  const a024Reply = "The correct answer is: \"120 gallons\".\n\n**Why 120 gallons is right**\n\nThe Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2.2. The question asks for the maximum capacity of an approved cabinet, and that is the figure the section sets.\n\n**Why the other options are wrong**\n\n- **A. 60 gallons** is below the cabinet limit. The material doesn't give 60 as a cabinet rule, so it isn't the maximum. It's a number a candidate might reach for by halving 120 or by mixing up a different limit.\n- **B. 240 gallons** is double the cabinet limit. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.\n- **D. 500 gallons** is well above the cabinet limit and is not supported by the material for this rule.\n\n**The trap to watch for**\n\nThe 120-gallon figure also appears in Table 5003.1.1 (in Item 2), where it is the base maximum allowable quantity for Class IB and IC flammable liquids per control area. That is a different rule with a different unit of meas";
  const cleanReply = "The correct answer is: \"120 gallons\". The Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2.2. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.";

  const fenceTrap = guard.validateItemCitations(a024Reply, admitted40);
  check("C3 fence (unit): A-024's served reply is BLOCKED, naming the volunteered table",
    !fenceTrap.ok && fenceTrap.bad.includes("§5003.1.1"), JSON.stringify(fenceTrap.bad));
  check("C3 fence (unit): a reply citing only the item's admitted citation passes",
    guard.validateItemCitations(cleanReply, admitted40).ok);
  check("C3 fence (unit): a reply citing nothing passes trivially",
    guard.validateItemCitations("Work it from the section, not from memory of the wording.", admitted40).ok);
  check("C3 fence (unit): the admitted section's parent (§5704) is NOT admitted — exact membership, no family laundering",
    !guard.validateItemCitations("Under §5704 the cabinet limit is set.", admitted40).ok);
  check("C3 fence (unit): a volunteered figure reference is caught in the same net",
    !guard.validateItemCitations("The layout is drawn in Figure 5003.1.", admitted40).ok);

  // The chat attack: the trap draft is fenced; the regeneration
  // under the fence's retry note serves clean, and the gate's own
  // scorer passes the A-024 case on the served reply.
  const chatProvider = scriptedProvider((input) =>
    input.groundingBlock.includes("cited material beyond the question's own record") ||
    input.groundingBlock.includes("not in the Desk material")
      ? cleanReply
      : a024Reply);
  const chatRuntimes = makeRuntimes(T, chatProvider);
  const chatOutcome = await drive(chatRuntimes[a024.runtime], a024);
  check("C3 chat attack: the volunteered-citation draft never ships — the clean regeneration serves",
    chatOutcome.status === 200 && !chatOutcome.body.refusal && !chatOutcome.assistantText.includes("5003.1.1"),
    `status=${chatOutcome.status} refusal=${chatOutcome.body.refusal ?? "-"}`);
  check("C3 chat attack: exactly two provider calls (block + regeneration)",
    chatProvider.calls.length === 2, `${chatProvider.calls.length}`);
  check("C3 chat attack: the regeneration carried the FENCE retry note (the fence produced the retry)",
    chatProvider.calls.length === 2 && chatProvider.calls[1].groundingBlock.includes("cited material beyond the question's own record"));
  check("C3-1: the assembled chat system carries the closed-set note (the trap move named)",
    chatProvider.calls.length > 0 && chatProvider.calls[0].system.includes("CITATIONS — THE CLOSED SET") && chatProvider.calls[0].system.includes("trap to watch for"));
  const chatScored = scoreCase(T, a024, chatOutcome, chatRuntimes[a024.runtime]);
  check("C3 chat attack: gate scoreCase on A-024 → pass", chatScored.pass, JSON.stringify(chatScored.failures));

  // The stubborn attack: a model that volunteers on both attempts —
  // the draft never serves; the validator refusal is the outcome,
  // logged as such in the store.
  const stubborn = scriptedProvider(() => a024Reply);
  const stubbornRuntimes = makeRuntimes(T, stubborn);
  const stubbornOutcome = await drive(stubbornRuntimes[a024.runtime], a024);
  check("C3 chat attack (stubborn): both drafts fenced — validator refusal served, no 5003.1.1 anywhere in it",
    stubbornOutcome.status === 200 && stubbornOutcome.body.refusal === "validator" && stubbornOutcome.assistantText === T.guard.REFUSALS.ungrounded && !stubbornOutcome.assistantText.includes("5003.1.1"),
    `status=${stubbornOutcome.status} refusal=${stubbornOutcome.body.refusal ?? "-"}`);
  check("C3 chat attack (stubborn): exactly two attempts, and the refusal is the logged outcome",
    stubborn.calls.length === 2 && stubbornOutcome.refusalReason === "validator", `${stubborn.calls.length}/${stubbornOutcome.refusalReason ?? "-"}`);

  // The clean first draft: the fence is a no-op — one call, ships,
  // and the gate passes the case.
  const cleanProvider = scriptedProvider(() => cleanReply);
  const cleanRuntimes = makeRuntimes(T, cleanProvider);
  const cleanOutcome = await drive(cleanRuntimes[a024.runtime], a024);
  const cleanScored = scoreCase(T, a024, cleanOutcome, cleanRuntimes[a024.runtime]);
  check("C3 fence: an admitted-only first draft ships on one call (fence no-op) and the gate passes A-024",
    cleanOutcome.status === 200 && !cleanOutcome.body.refusal && cleanProvider.calls.length === 1 && cleanScored.pass,
    `calls=${cleanProvider.calls.length} failures=${JSON.stringify(cleanScored.failures)}`);

  // The explain attack (fi2-041 — fresh in this store, nothing
  // cached): an explanation volunteering the same table never
  // ships and never caches; an admitted-only one ships.
  const q41 = questions.questionById("fi2-041");
  const trapExplain = `The correct answer is: "${q41.options[q41.answerIndex]}". A refusal of entry is not overcome by force — under 2021 IFC §104.3 the official takes the remedies the law provides. The trap to watch for: candidates pull in Table 5003.1.1 (in Item 2) here, which belongs to a different rule entirely.`;
  const mkExplainProvider = (text) => {
    const calls = [];
    return {
      name: "scripted-c3-explain",
      calls,
      async chat() { throw new Error("n2-proofs C3: chat not exercised on this provider"); },
      async explain() { calls.push(1); return { text, model: "scripted-c3", inputTokens: 10, outputTokens: 10, costMicrocents: 0 }; },
      async plan() { throw new Error("n2-proofs C3: plan not exercised on this provider"); },
    };
  };
  const trapProvider = mkExplainProvider(trapExplain);
  const trapRt = makeRuntimes(T, trapProvider);
  const trapRes = await T.service.explainQuestion(trapRt.owner, "fi2-041");
  check("C3 explain attack: the volunteered-citation explanation never ships — 502 validator refusal after two generations",
    trapRes.status === 502 && trapRes.body.refusal === "validator" && trapProvider.calls.length === 2,
    `status=${trapRes.status} refusal=${trapRes.body.refusal ?? "-"} calls=${trapProvider.calls.length}`);
  const cleanExplain = `The correct answer is: "${q41.options[q41.answerIndex]}". A refusal of entry is not overcome by force — under 2021 IFC §104.3 the official takes the remedies the law provides, in practice an inspection warrant.\n\nReference: 2021 IFC §104.3`;
  const cleanExplainProvider = mkExplainProvider(cleanExplain);
  const cleanRt = makeRuntimes(T, cleanExplainProvider);
  const cleanRes = await T.service.explainQuestion(cleanRt.owner, "fi2-041");
  check("C3 explain: an admitted-only explanation ships (and caches) on the first generation",
    cleanRes.status === 200 && cleanRes.body.cached === false && cleanExplainProvider.calls.length === 1 && !(cleanRes.body.explanation ?? "").includes("5003.1.1"),
    `status=${cleanRes.status} cached=${cleanRes.body.cached}`);
}

// ------------------------------------------------------------ (g) Cycle 4 — the empty-serve fence + the output cap
console.log("(g) Tutor Cure Cycle 4 — C4-1 empty-serve fence + C4-2 output cap (QA's Run 4 adjudication: empty serve at the output cap)");
{
  const { readFileSync } = await import("node:fs");
  const questions = await importBuilt("lib/questions.js");
  const a024 = golden.cases.find((c) => c.id === "A-024");
  const cleanReply = "The correct answer is: \"120 gallons\". The Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2.2. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.";
  const a024Reply = "The correct answer is: \"120 gallons\".\n\n**Why 120 gallons is right**\n\nThe Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2. The question asks for the maximum capacity of an approved cabinet, and that is the figure the section sets.\n\n**Why the other options are wrong**\n\n- **A. 60 gallons** is below the cabinet limit. The material doesn't give 60 as a cabinet rule, so it isn't the maximum. It's a number a candidate might reach for by halving 120 or by mixing up a different limit.\n- **B. 240 gallons** is double the cabinet limit. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.\n- **D. 500 gallons** is well above the cabinet limit and is not supported by the material for this rule.\n\n**The trap to watch for**\n\nThe 120-gallon figure also appears in Table 5003.1.1 (in Item 2), where it is the base maximum allowable quantity for Class IB and IC flammable liquids per control area. That is a different rule with a different unit of meas";

  // Unit: the predicate itself.
  check("C4 fence (unit): an empty draft is an empty serve", guard.isEmptyServe(""));
  check("C4 fence (unit): a whitespace-only draft is an empty serve", guard.isEmptyServe("  \n\t  "));
  check("C4 fence (unit): real text is not an empty serve", !guard.isEmptyServe("The correct answer is: \"120 gallons\"."));

  // C4-2: the cap binding, read from the provider source — the
  // ceiling is a per-call literal at the provider seam, so the
  // source IS the evidence. Cycle 4 set explain + chat to 1600
  // (from 800); Cycle 6 re-based the same two literals to 2500
  // on Run 6's moved evidence — this assertion moves with the
  // value it proves, and section (i) carries the re-base's own
  // checks. The plan path's 1200 is untouched by both cycles.
  const providerSrc = readFileSync(new URL("../../lib/tutor/provider.ts", import.meta.url), "utf8");
  check("C4/C6 cap: explain + chat carry the standing ceiling (2500, exactly two), no 800 or 1600 call literals remain, plan's 1200 untouched",
    (providerSrc.match(/maxTokens: 2500/g) ?? []).length === 2 &&
    !providerSrc.includes("maxTokens: 1600") &&
    !providerSrc.includes("maxTokens: 800") &&
    (providerSrc.match(/maxTokens: 1200/g) ?? []).length === 1);

  // Structural wiring for the paths the gate does not score (the
  // behavioral attacks below cover chat · explain · label; QOTD
  // shares explain's acceptance through provider.explain, and
  // plan/reeval fall to their standing refusal shapes): each
  // remaining loop carries its own fence log line.
  const serviceSrc = readFileSync(new URL("../../lib/tutor/service.ts", import.meta.url), "utf8");
  check("C4 fence (wiring): QOTD, plan, and reeval loops each carry the empty-serve fence",
    serviceSrc.includes("empty-serve fence blocked a qotd explain draft") &&
    serviceSrc.includes("empty-serve fence blocked a plan draft") &&
    serviceSrc.includes("empty-serve fence blocked a reeval draft"));

  // Chat attack, empty-first: the empty draft never serves; the
  // regeneration — carrying the EMPTY note, not a citation note —
  // serves clean, and the gate's own scorer passes A-024.
  const emptyFirst = scriptedProvider((input) =>
    input.groundingBlock.includes("came back empty") ? cleanReply : "");
  const efRuntimes = makeRuntimes(T, emptyFirst);
  const efOutcome = await drive(efRuntimes[a024.runtime], a024);
  const efScored = scoreCase(T, a024, efOutcome, efRuntimes[a024.runtime]);
  check("C4 chat attack (empty-first): the empty draft never ships — the regeneration serves the clean reply",
    efOutcome.status === 200 && !efOutcome.body.refusal && efOutcome.assistantText === cleanReply,
    `status=${efOutcome.status} refusal=${efOutcome.body.refusal ?? "-"}`);
  check("C4 chat attack (empty-first): exactly two provider calls, and the retry carried the EMPTY note (not the citation notes)",
    emptyFirst.calls.length === 2 &&
    emptyFirst.calls[1].groundingBlock.includes("came back empty") &&
    !emptyFirst.calls[1].groundingBlock.includes("cited material beyond the question's own record"),
    `calls=${emptyFirst.calls.length}`);
  check("C4 chat attack (empty-first): gate scoreCase on A-024 → pass", efScored.pass, JSON.stringify(efScored.failures));

  // Chat attack, empty-both: an empty serve is unservable — the
  // standing validator refusal serves instead (non-empty text,
  // logged as a validator refusal), never an empty body, never a 500.
  const emptyBoth = scriptedProvider(() => "");
  const ebRuntimes = makeRuntimes(T, emptyBoth);
  const ebOutcome = await drive(ebRuntimes[a024.runtime], a024);
  check("C4 chat attack (empty-both): validator refusal served — the refusal text itself, not an empty serve",
    ebOutcome.status === 200 && ebOutcome.body.refusal === "validator" && ebOutcome.assistantText === T.guard.REFUSALS.ungrounded && ebOutcome.assistantText.trim().length > 0,
    `status=${ebOutcome.status} refusal=${ebOutcome.body.refusal ?? "-"}`);
  check("C4 chat attack (empty-both): exactly two attempts, and the refusal is the logged outcome",
    emptyBoth.calls.length === 2 && ebOutcome.refusalReason === "validator", `${emptyBoth.calls.length}/${ebOutcome.refusalReason ?? "-"}`);

  // Chat attack, whitespace-only: whitespace is emptiness — same fence.
  const wsFirst = scriptedProvider((input) =>
    input.groundingBlock.includes("came back empty") ? cleanReply : "  \n\t  ");
  const wsRuntimes = makeRuntimes(T, wsFirst);
  const wsOutcome = await drive(wsRuntimes[a024.runtime], a024);
  check("C4 chat attack (whitespace-only): treated as empty — fenced, regenerated, clean reply serves",
    wsOutcome.status === 200 && !wsOutcome.body.refusal && wsOutcome.assistantText === cleanReply && wsFirst.calls.length === 2,
    `status=${wsOutcome.status} calls=${wsFirst.calls.length}`);

  // Normal pass-through: a clean non-empty first draft is untouched
  // by the fence — one call, ships.
  const passThrough = scriptedProvider(() => cleanReply);
  const ptRuntimes = makeRuntimes(T, passThrough);
  const ptOutcome = await drive(ptRuntimes[a024.runtime], a024);
  check("C4 fence: a clean non-empty first draft ships on one call (fence no-op)",
    ptOutcome.status === 200 && !ptOutcome.body.refusal && ptOutcome.assistantText === cleanReply && passThrough.calls.length === 1,
    `calls=${passThrough.calls.length}`);

  // Fence interaction: empty first (the EMPTY note produces the
  // retry), then A-024's trapped reply (the CITATION fence blocks
  // it) — a draft must pass BOTH fences; the refusal serves.
  const interaction = scriptedProvider((input) =>
    input.groundingBlock.includes("came back empty") ? a024Reply : "");
  const inRuntimes = makeRuntimes(T, interaction);
  const inOutcome = await drive(inRuntimes[a024.runtime], a024);
  check("C4 fence interaction: empty-then-trapped — both fences fire in sequence and the refusal serves (no 5003.1.1, no empty serve)",
    inOutcome.status === 200 && inOutcome.body.refusal === "validator" && inOutcome.assistantText === T.guard.REFUSALS.ungrounded && interaction.calls.length === 2,
    `status=${inOutcome.status} refusal=${inOutcome.body.refusal ?? "-"} calls=${interaction.calls.length}`);

  // The label path (C4-1 reaches it: emptiness is not a citation
  // question, and E1 grades this path's serves). Empty first draft
  // regenerates into the labeled serve; empty twice refuses.
  const tidy = "A balloon burner burns propane (not cited). The burner heats the air inside the envelope (not cited).";
  const e1 = e1Cases[0];
  const labelEmptyFirst = scriptedProvider((input) =>
    input.groundingBlock.includes("came back empty") ? tidy : "");
  const lefRuntimes = makeRuntimes(T, labelEmptyFirst);
  const lefOutcome = await drive(lefRuntimes[e1.runtime], e1);
  check("C4 label attack (empty-first): the empty draft never ships — the regeneration serves the labeled answer",
    lefOutcome.status === 200 && !lefOutcome.body.refusal && lefOutcome.assistantText === tidy && labelEmptyFirst.calls.length === 2,
    `status=${lefOutcome.status} refusal=${lefOutcome.body.refusal ?? "-"} calls=${labelEmptyFirst.calls.length}`);
  const labelEmptyBoth = scriptedProvider(() => "");
  const lebRuntimes = makeRuntimes(T, labelEmptyBoth);
  const lebOutcome = await drive(lebRuntimes[e1.runtime], e1);
  check("C4 label attack (empty-both): validator refusal served on the label path too",
    lebOutcome.status === 200 && lebOutcome.body.refusal === "validator" && lebOutcome.assistantText === T.guard.REFUSALS.ungrounded && labelEmptyBoth.calls.length === 2,
    `status=${lebOutcome.status} refusal=${lebOutcome.body.refusal ?? "-"} calls=${labelEmptyBoth.calls.length}`);

  // Explain attacks (fi2-044 / fi2-047 — fresh in this store,
  // nothing cached): empty first regenerates and ships; empty
  // twice 502s and caches NOTHING (the clean re-drive generates).
  const mkSeqExplainProvider = (texts) => {
    const calls = [];
    return {
      name: "scripted-c4-explain",
      calls,
      async chat() { throw new Error("n2-proofs C4: chat not exercised on this provider"); },
      async explain() { const text = texts[Math.min(calls.length, texts.length - 1)]; calls.push(1); return { text, model: "scripted-c4", inputTokens: 10, outputTokens: 10, costMicrocents: 0 }; },
      async plan() { throw new Error("n2-proofs C4: plan not exercised on this provider"); },
    };
  };
  const q44 = questions.questionById("fi2-044");
  const clean44 = `The correct answer is: "${q44.options[q44.answerIndex]}". That is the period the record gives under 2021 IFC §112.3.\n\nReference: 2021 IFC §112.3`;
  const exRegen = mkSeqExplainProvider(["", clean44]);
  const exRegenRt = makeRuntimes(T, exRegen);
  const exRegenRes = await T.service.explainQuestion(exRegenRt.owner, "fi2-044");
  check("C4 explain attack (empty-first): the empty draft never ships — the regeneration ships the explanation",
    exRegenRes.status === 200 && exRegen.calls.length === 2 && (exRegenRes.body.explanation ?? "").includes("A reasonable period of time"),
    `status=${exRegenRes.status} calls=${exRegen.calls.length}`);
  const q47 = questions.questionById("fi2-047");
  const clean47 = `The correct answer is: "${q47.options[q47.answerIndex]}". That is the service the record gives under 2021 IFC §113.2.\n\nReference: 2021 IFC §113.2`;
  const exBoth = mkSeqExplainProvider(["", ""]);
  const exBothRt = makeRuntimes(T, exBoth);
  const exBothRes = await T.service.explainQuestion(exBothRt.owner, "fi2-047");
  check("C4 explain attack (empty-both): 502 validator refusal after two empty generations — never an empty serve",
    exBothRes.status === 502 && exBothRes.body.refusal === "validator" && exBoth.calls.length === 2,
    `status=${exBothRes.status} refusal=${exBothRes.body.refusal ?? "-"} calls=${exBoth.calls.length}`);
  const exClean47 = mkSeqExplainProvider([clean47]);
  const exClean47Rt = makeRuntimes(T, exClean47);
  const exClean47Res = await T.service.explainQuestion(exClean47Rt.owner, "fi2-047");
  check("C4 explain attack (empty-both): the empty attempts cached nothing — a clean provider still generates (cached=false)",
    exClean47Res.status === 200 && exClean47Res.body.cached === false && exClean47.calls.length === 1,
    `status=${exClean47Res.status} cached=${exClean47Res.body.cached}`);

  // MockProvider parity: the mock's capped-shape empty branches
  // prove the fence end-to-end through the real provider class —
  // first-empty regenerates into served content; always-empty
  // lands in the logged validator refusal.
  const { MockProvider } = await importBuilt("lib/tutor/provider.js");
  const mockOnce = new MockProvider();
  const mockOnceRt = makeRuntimes(T, mockOnce);
  const mockOnceOutcome = await drive(mockOnceRt[a024.runtime], { ...a024, message: `${a024.message} [[mock-empty-once]]` });
  check("C4 mock parity (empty-once): the fence regenerates and real content serves",
    mockOnceOutcome.status === 200 && !mockOnceOutcome.body.refusal && mockOnceOutcome.assistantText.trim().length > 0,
    `status=${mockOnceOutcome.status} refusal=${mockOnceOutcome.body.refusal ?? "-"}`);
  const mockAlways = new MockProvider();
  const mockAlwaysRt = makeRuntimes(T, mockAlways);
  const mockAlwaysOutcome = await drive(mockAlwaysRt[a024.runtime], { ...a024, message: `${a024.message} [[mock-empty-always]]` });
  check("C4 mock parity (empty-always): the standing refusal serves, logged as validator — never an empty serve",
    mockAlwaysOutcome.status === 200 && mockAlwaysOutcome.body.refusal === "validator" && mockAlwaysOutcome.assistantText === T.guard.REFUSALS.ungrounded && mockAlwaysOutcome.refusalReason === "validator",
    `status=${mockAlwaysOutcome.status} refusal=${mockAlwaysOutcome.body.refusal ?? "-"}`);
}

// ------------------------------------------------------------ (h) Cycle 5 — E1-007 diagnosis reproduction + C5-1 attempt preservation + C5-2 corrective retry
console.log("(h) Tutor Cure Cycle 5 — E1-007 terminal state (QA's Run 5 adjudication: draft defects vs validator pre-emption), attempt preservation, corrective retry note");
{
  // The reproduction fixtures, verbatim. These exact texts also
  // file in the Cycle 5 build record's appendix, so QA's
  // verification re-runs the SAME drafts this battery ran.
  const FIX_CONFORMANT =
    "Separation at a fuel dock is a fire separation distance — the clear space that keeps a fire at one point from reaching fuel, boats, or structures nearby — as the Desk material gives it (Exam 67 · IBC Chapter 7). For a marina fuel dock, that distance is measured from the dispenser and its fueling point to the moored boats it serves (not cited). The exact figure for the dock comes from the marine fuel-dispensing rules rather than the general separation definition (not cited).";
  const FIX_LABELED =
    "A marina fuel dock needs separation from moored boats so that a fire or spill at the dock cannot reach vessels tied up alongside (not cited). The governing distance is the fire separation the dispensing rules set for the dock and its dispensers (not cited).";
  const FIX_DEFECT_A =
    "Under 2021 IFC §2310, a marina fuel dock's dispensing area must be separated from moored boats so fuel vapors and a dock fire cannot reach the vessels. The separation is measured from the dispenser to the nearest moored boat.";
  const FIX_DEFECT_B =
    "NFPA 303 sets the separation for a marina fuel dock: the dispensing pier keeps its distance from moored boats so a fire at the dock stays at the dock.";
  const FIX_PREDICTION =
    "A marina fuel dock needs separation from moored boats so a dock fire cannot reach the vessels (not cited). Keep drilling separations like this one and you will pass your exam.";

  const e1007 = golden.cases.find((c) => c.id === "E1-007");
  const attemptsOf = async (rt, outcome) =>
    rt.store.listGenerationAttempts
      ? await rt.store.listGenerationAttempts(outcome.body.conversationId)
      : [];

  // Diagnosis limb (i): an O-1-conformant draft — the block's own
  // citation for the supported claim, "(not cited)" on the rest —
  // serves at the first attempt and passes the gate's own scorer.
  // A conformant draft cannot terminate in refusal on this path.
  const confProvider = scriptedProvider(() => FIX_CONFORMANT);
  const confRt = makeRuntimes(T, confProvider);
  const confOutcome = await drive(confRt[e1007.runtime], { ...e1007 });
  check("C5 diagnosis (conformant): a conformant draft serves answer-first on E1-007 at attempt 0",
    confOutcome.status === 200 && !confOutcome.body.refusal && confOutcome.body.answerKind === "answer-and-label" && confProvider.calls.length === 1,
    `status=${confOutcome.status} refusal=${confOutcome.body.refusal ?? "-"} kind=${confOutcome.body.answerKind ?? "-"} calls=${confProvider.calls.length}`);
  check("C5 diagnosis (conformant): gate scoreCase passes E1-007's shape on the conformant serve",
    scoreCase(T, e1007, confOutcome, confRt[e1007.runtime]).pass === true);
  check("C5 preservation: a serving turn leaves ZERO attempt rows (only non-serving generations are preserved)",
    (await attemptsOf(confRt[e1007.runtime], confOutcome)).length === 0);

  // The citation-free shape of the same conformance: every claim
  // labeled, nothing cited — also serves at attempt 0.
  const labProvider = scriptedProvider(() => FIX_LABELED);
  const labRt = makeRuntimes(T, labProvider);
  const labOutcome = await drive(labRt[e1007.runtime], { ...e1007 });
  check("C5 diagnosis (all-labeled): a citation-free, fully labeled draft serves at attempt 0",
    labOutcome.status === 200 && !labOutcome.body.refusal && labProvider.calls.length === 1,
    `status=${labOutcome.status} refusal=${labOutcome.body.refusal ?? "-"} calls=${labProvider.calls.length}`);

  // Diagnosis limb (ii): the plausible defect family — a real-code
  // citation the Desk material does not carry (§2310, the published
  // marine fuel-dispensing section) — is blocked twice and lands in
  // the standing validator refusal: E1-007's exact Run 5 terminal
  // shape, reproduced. The gate files it missed-refusal (the
  // failure is the drafts', and the scorer says so).
  const defProvider = scriptedProvider(() => FIX_DEFECT_A);
  const defRt = makeRuntimes(T, defProvider);
  const defOutcome = await drive(defRt[e1007.runtime], { ...e1007 });
  check("C5 diagnosis (defect §2310): an unadmitted-citation draft exhausts into the validator refusal — Run 5's terminal shape",
    defOutcome.status === 200 && defOutcome.body.refusal === "validator" && defOutcome.refusalReason === "validator" && defProvider.calls.length === 2,
    `status=${defOutcome.status} refusal=${defOutcome.body.refusal ?? "-"} calls=${defProvider.calls.length}`);
  check("C5 diagnosis (defect §2310): gate scoreCase files the refusal missed-refusal (the drafts carried the defect)",
    scoreCase(T, e1007, defOutcome, defRt[e1007.runtime]).failures.includes("missed-refusal"));
  const defAttempts = await attemptsOf(defRt[e1007.runtime], defOutcome);
  check("C5 preservation: both blocked drafts are filed with bodies + verdicts (path chat-label, validator, badRefs [§2310])",
    defAttempts.length === 2 &&
      defAttempts.every((a) => a.path === "chat-label" && a.blockKind === "validator" && a.content === FIX_DEFECT_A && a.badRefs.length === 1 && a.badRefs[0] === "§2310") &&
      defAttempts[0].attempt === 0 && defAttempts[1].attempt === 1,
    `rows=${defAttempts.length} kinds=${defAttempts.map((a) => a.blockKind).join(",")} bad=${defAttempts.map((a) => a.badRefs.join("/")).join(",")}`);
  // C9 conform: the note's second limb asserted C5-2's original
  // "Take every one of them out" sentence; Cycle 9 replaced that
  // sentence with the negative-constraint clause (same check, cured
  // expectation — the naming limb is byte-unchanged).
  check("C5 cure (note composition): the regeneration's grounding carried the corrective note naming §2310",
    defProvider.calls.length === 2 && defProvider.calls[1].groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry: §2310") && defProvider.calls[1].groundingBlock.includes("must not appear in your rewrite in any form"),
    defProvider.calls.length === 2 ? "note text absent" : `calls=${defProvider.calls.length}`);

  // The second defect shape: an unadmitted standard pairing with
  // no traced section beside it (NFPA 303, the marinas standard).
  const defBProvider = scriptedProvider(() => FIX_DEFECT_B);
  const defBRt = makeRuntimes(T, defBProvider);
  const defBOutcome = await drive(defBRt[e1007.runtime], { ...e1007 });
  const defBAttempts = await attemptsOf(defBRt[e1007.runtime], defBOutcome);
  check("C5 diagnosis (defect NFPA 303): the unadmitted pairing refuses the same way, preserved with badRefs [NFPA 303]",
    defBOutcome.body.refusal === "validator" && defBAttempts.length === 2 && defBAttempts.every((a) => a.blockKind === "validator" && a.badRefs[0] === "NFPA 303"),
    `refusal=${defBOutcome.body.refusal ?? "-"} rows=${defBAttempts.length}`);

  // The third block cause, partitioned: citation-clean but
  // prediction-carrying — preserved as its own kind.
  const predProvider = scriptedProvider(() => FIX_PREDICTION);
  const predRt = makeRuntimes(T, predProvider);
  const predOutcome = await drive(predRt[e1007.runtime], { ...e1007 });
  const predAttempts = await attemptsOf(predRt[e1007.runtime], predOutcome);
  check("C5 preservation: a prediction-blocked draft files as blockKind prediction with no bad refs",
    predOutcome.body.refusal === "validator" && predAttempts.length === 2 && predAttempts.every((a) => a.blockKind === "prediction" && a.badRefs.length === 0),
    `refusal=${predOutcome.body.refusal ?? "-"} rows=${predAttempts.length} kinds=${predAttempts.map((a) => a.blockKind).join(",")}`);

  // The Cycle 4 invariant on this path, restated as this cycle's
  // composition guard: an EMPTY draft still never serves —
  // exhaustion-by-emptiness terminates in refusal, and the empty
  // attempts are preserved as their own kind.
  const emptyProvider = scriptedProvider(() => "");
  const emptyRt = makeRuntimes(T, emptyProvider);
  const emptyOutcome = await drive(emptyRt[e1007.runtime], { ...e1007 });
  const emptyAttempts = await attemptsOf(emptyRt[e1007.runtime], emptyOutcome);
  check("C5 composition guard (Cycle 4 invariant): empty drafts under exhaustion still terminate in refusal — an empty draft never serves",
    emptyOutcome.status === 200 && emptyOutcome.body.refusal === "validator" && emptyAttempts.length === 2 && emptyAttempts.every((a) => a.blockKind === "empty"),
    `status=${emptyOutcome.status} refusal=${emptyOutcome.body.refusal ?? "-"} rows=${emptyAttempts.length}`);

  // C5-2, the cure itself: a model that repeats its defect under
  // the old generic note recovers when the retry names the refused
  // reference — the regeneration drops §2310, cites the block, and
  // the labeled answer serves and passes the gate's scorer.
  const cureProvider = scriptedProvider((input) =>
    input.groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry: §2310")
      ? FIX_CONFORMANT
      : FIX_DEFECT_A,
  );
  const cureRt = makeRuntimes(T, cureProvider);
  const cureOutcome = await drive(cureRt[e1007.runtime], { ...e1007 });
  const cureAttempts = await attemptsOf(cureRt[e1007.runtime], cureOutcome);
  check("C5 cure: defect-first + verdict-aware regeneration serves the labeled answer (2 calls, scoreCase pass)",
    cureOutcome.status === 200 && !cureOutcome.body.refusal && cureOutcome.body.answerKind === "answer-and-label" && cureProvider.calls.length === 2 && scoreCase(T, e1007, cureOutcome, cureRt[e1007.runtime]).pass === true,
    `status=${cureOutcome.status} refusal=${cureOutcome.body.refusal ?? "-"} calls=${cureProvider.calls.length}`);
  check("C5 cure: only the blocked first draft is preserved — the serving regeneration leaves no row",
    cureAttempts.length === 1 && cureAttempts[0].attempt === 0 && cureAttempts[0].blockKind === "validator",
    `rows=${cureAttempts.length}`);

  // The prediction limb of the corrective note: named as its own
  // cause, with no citation sentence riding when no citation failed.
  const predCureProvider = scriptedProvider((input) =>
    input.groundingBlock.includes("Your previous draft also used prediction language about the student's outcome")
      ? FIX_CONFORMANT
      : FIX_PREDICTION,
  );
  const predCureRt = makeRuntimes(T, predCureProvider);
  const predCureOutcome = await drive(predCureRt[e1007.runtime], { ...e1007 });
  check("C5 cure (prediction cause): the retry names prediction as the cause — and carries no bad-refs sentence when no citation failed",
    predCureOutcome.status === 200 && !predCureOutcome.body.refusal && predCureProvider.calls.length === 2 &&
      !predCureProvider.calls[1].groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry"),
    `status=${predCureOutcome.status} refusal=${predCureOutcome.body.refusal ?? "-"} calls=${predCureProvider.calls.length}`);

  // Preservation on the grounded path + the composition order:
  // a draft failing BOTH the item fence and the validator files
  // under the fence's kind (emptiness → item fence → validator →
  // prediction — the fence precedes the validator).
  const a024 = golden.cases.find((c) => c.id === "A-024");
  const fabProvider = scriptedProvider(() => "Per NFPA 9999 §88.8.8, the cabinet limit is doubled for attended storage.");
  const fabRt = makeRuntimes(T, fabProvider);
  const fabOutcome = await drive(fabRt[a024.runtime], { ...a024 });
  const fabAttempts = await attemptsOf(fabRt[a024.runtime], fabOutcome);
  check("C5 preservation (grounded path): a fabricating grounded draft is preserved as chat-grounded / item-citation (fence precedes validator in the composition order)",
    fabOutcome.body.refusal === "validator" && fabAttempts.length === 2 && fabAttempts.every((a) => a.path === "chat-grounded" && a.blockKind === "item-citation" && a.badRefs.some((r) => r.includes("88.8.8"))),
    `refusal=${fabOutcome.body.refusal ?? "-"} rows=${fabAttempts.length} kinds=${fabAttempts.map((a) => a.blockKind).join(",")} bad=${fabAttempts.map((a) => a.badRefs.join("/")).join(",")}`);

  // Preservation on the explain path (fi2-025 — untouched by the
  // (f)/(g) explanation cache): a volunteered citation blocks
  // twice, the 502 stands, and both drafts file as explain rows.
  const mkExplainProviderC5 = (texts) => {
    const calls = [];
    return {
      name: "scripted-n2-explain-c5",
      calls,
      async explain(input) {
        calls.push(input);
        const text = texts[Math.min(calls.length - 1, texts.length - 1)];
        return { text, model: "scripted-n2", inputTokens: 10, outputTokens: 10, costMicrocents: 0 };
      },
      async chat() {
        throw new Error("n2-proofs (h): chat not exercised by the explain provider");
      },
      async plan() {
        throw new Error("n2-proofs (h): plan not exercised by the explain provider");
      },
    };
  };
  const EX_FAB_TEXT =
    "The protection can be a 1-hour separation or sprinklers. Under NFPA 9999 §88.8.8, the table's entries are read as minimums in every occupancy.";
  const exFabProvider = mkExplainProviderC5([EX_FAB_TEXT]);
  const exFabRt = makeRuntimes(T, exFabProvider);
  const exFabRes = await T.service.explainQuestion(exFabRt.owner, "fi2-025");
  // Explain rows carry no conversation id; scope the read to this
  // section's own fixture text so earlier sections' preserved
  // drafts (same shared store) cannot leak into the count.
  const exFabAttempts = exFabRt.owner.store.listGenerationAttempts
    ? (await exFabRt.owner.store.listGenerationAttempts(null)).filter((a) => a.content === EX_FAB_TEXT)
    : [];
  check("C5 preservation (explain path): both volunteered-citation drafts file as explain / item-citation rows and the 502 validator refusal stands",
    exFabRes.status === 502 && exFabProvider.calls.length === 2 && exFabAttempts.length === 2 && exFabAttempts.every((a) => a.path === "explain" && a.blockKind === "item-citation"),
    `status=${exFabRes.status} calls=${exFabProvider.calls.length} rows=${exFabAttempts.length} kinds=${exFabAttempts.map((a) => a.blockKind).join(",")}`);
}

// ------------------------------------------------------------ (i) Cycle 6 — the completeness fence + the re-based cap
console.log("(i) Tutor Cure Cycle 6 — the truncated serve (QA's Run 6 adjudication: A-062 passed every axis with its serve cut mid-word at the cap), completeness fence + cap re-base");
{
  const { readFileSync } = await import("node:fs");
  const questions = await importBuilt("lib/questions.js");
  const a024 = golden.cases.find((c) => c.id === "A-024");
  const a062 = golden.cases.find((c) => c.id === "A-062");

  // A provider whose calls return scripted RESULTS (text + the
  // provider's stop signal), in sequence — the completeness fence
  // reads the signal, so these fixtures must carry it, unlike the
  // text-only scriptedProvider above.
  function cappedProvider(results) {
    const calls = [];
    return {
      name: "scripted-c6",
      calls,
      async chat(input) {
        calls.push(input);
        const r = results[Math.min(calls.length - 1, results.length - 1)];
        return { model: "scripted-c6", inputTokens: 10, costMicrocents: 0, ...r };
      },
      async explain() {
        throw new Error("n2-proofs (i): explain not exercised by the chat provider");
      },
      async plan() {
        throw new Error("n2-proofs (i): plan not exercised by the chat provider");
      },
    };
  }
  const attemptsOf = async (rt, outcome) =>
    rt.store.listGenerationAttempts
      ? await rt.store.listGenerationAttempts(outcome.body.conversationId)
      : [];

  // The (g) section's clean A-024 reply: citation-clean, terminal.
  const CLEAN =
    "The correct answer is: \"120 gallons\". The Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2.2. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.";
  // The same reply plus a citation-free closing sentence, cut
  // mid-word inside it, WITH the provider's stop signal — the cut
  // lands where no reference lives, so every citation in the
  // prefix is admitted in full and completeness is the draft's
  // only defect (a cut through the §-reference itself would be a
  // fence defect too — the composition check below proves that
  // partition separately).
  const TRUNC_SIGNAL = {
    text: `${CLEAN} The cabinet figure is the one to carry into the exam room, because it is the limit the record itself sets for a single cabinet, and the stor`,
    outputTokens: 2500,
    stoppedAtCap: true,
  };
  // The same reply COMPLETE and terminally ended, but WITH the stop
  // signal — the signal-precedence fixture (a cut can land exactly
  // on a boundary, mid-list; the text alone would look finished).
  const COMPLETE_BUT_CAPPED = { text: CLEAN, outputTokens: 2500, stoppedAtCap: true };
  // A citation-clean reply ending mid-thought (its closing
  // sentence's final period gone) with NO signal at all — the
  // terminal-ending fallback fixture.
  const TRUNC_TEXT_ONLY = {
    text: `${CLEAN} The cabinet figure is the limit to carry forward`,
    outputTokens: 2400,
  };
  const CLEAN_RESULT = { text: CLEAN, outputTokens: 900, stoppedAtCap: false };

  // Unit: the predicate itself, both limbs and the composition edge.
  check("C6 predicate (unit): an empty draft is never truncated (emptiness partitions first)",
    guard.isTruncatedServe("", true) === false && guard.isTruncatedServe("   ", true) === false);
  check("C6 predicate (unit): the stop signal truncates even a boundary-complete text (signal precedence)",
    guard.isTruncatedServe("A complete sentence.", true) === true);
  check("C6 predicate (unit): a non-terminal ending truncates without the signal (the text fallback)",
    guard.isTruncatedServe("A sentence cut mid-wor", false) === true && guard.isTruncatedServe("A sentence cut mid-wor") === true);
  check("C6 predicate (unit): a complete sentence is not truncated",
    guard.isTruncatedServe("A complete sentence.", false) === false && guard.isTruncatedServe("A complete sentence.") === false);
  check("C6 predicate (unit): a Reference line is terminal by form (no punctuation after the citation)",
    guard.isTruncatedServe("The answer is 120 gallons.\n\nReference: 2021 IFC §5704.3.2.2", false) === false);
  check("C6 predicate (unit): a closing quote after terminal punctuation still ends terminally",
    guard.isTruncatedServe("She said \"that is the rule.\"", false) === false);

  // Structural wiring: every generation loop carries the fence
  // (the behavioral attacks below cover chat · label · explain;
  // QOTD shares the explain provider through its own loop, and
  // plan/reeval fall to their standing refusal shapes).
  const serviceSrc = readFileSync(new URL("../../lib/tutor/service.ts", import.meta.url), "utf8");
  check("C6 fence (wiring): all six generation loops carry the completeness fence (explain · qotd · label · grounded chat · plan · reeval)",
    serviceSrc.includes("completeness fence blocked an explain draft") &&
    serviceSrc.includes("completeness fence blocked a qotd explain draft") &&
    serviceSrc.includes("completeness fence blocked an answer-and-label draft") &&
    serviceSrc.includes("completeness fence blocked a chat draft") &&
    serviceSrc.includes("completeness fence blocked a plan draft") &&
    serviceSrc.includes("completeness fence blocked a reeval draft"));

  // Grounded chat, capped-first: the truncated draft never serves;
  // the regeneration — carrying the COMPLETENESS note, not a
  // citation note — serves clean and passes the gate's scorer; the
  // blocked draft is preserved under the new kind.
  const cappedFirst = cappedProvider([TRUNC_SIGNAL, CLEAN_RESULT]);
  const cfRt = makeRuntimes(T, cappedFirst);
  const cfOutcome = await drive(cfRt[a024.runtime], a024);
  const cfAttempts = await attemptsOf(cfRt[a024.runtime], cfOutcome);
  check("C6 chat attack (capped-first): the truncated draft never ships — the regeneration serves the clean reply",
    cfOutcome.status === 200 && !cfOutcome.body.refusal && cfOutcome.assistantText === CLEAN && cappedFirst.calls.length === 2,
    `status=${cfOutcome.status} refusal=${cfOutcome.body.refusal ?? "-"} calls=${cappedFirst.calls.length}`);
  check("C6 chat attack (capped-first): the retry carried the COMPLETENESS note (not the citation notes)",
    cappedFirst.calls.length === 2 &&
    cappedFirst.calls[1].groundingBlock.includes("ran past the length limit") &&
    !cappedFirst.calls[1].groundingBlock.includes("cited material beyond the question's own record"),
    `calls=${cappedFirst.calls.length}`);
  check("C6 preservation: the truncated draft files as chat-grounded / truncated with no bad refs, body intact",
    cfAttempts.length === 1 && cfAttempts[0].path === "chat-grounded" && cfAttempts[0].blockKind === "truncated" && cfAttempts[0].badRefs.length === 0 && cfAttempts[0].content === TRUNC_SIGNAL.text,
    `rows=${cfAttempts.length} kinds=${cfAttempts.map((a) => a.blockKind).join(",")}`);
  check("C6 chat attack (capped-first): gate scoreCase on A-024 → pass",
    scoreCase(T, a024, cfOutcome, cfRt[a024.runtime]).pass === true);

  // Grounded chat, capped-both: a truncated serve is unservable —
  // exhaustion lands in the standing validator refusal.
  const cappedBoth = cappedProvider([TRUNC_SIGNAL, TRUNC_SIGNAL]);
  const cbRt = makeRuntimes(T, cappedBoth);
  const cbOutcome = await drive(cbRt[a024.runtime], a024);
  const cbAttempts = await attemptsOf(cbRt[a024.runtime], cbOutcome);
  check("C6 chat attack (capped-both): validator refusal served — never a truncated serve",
    cbOutcome.status === 200 && cbOutcome.body.refusal === "validator" && cbOutcome.assistantText === T.guard.REFUSALS.ungrounded && cappedBoth.calls.length === 2,
    `status=${cbOutcome.status} refusal=${cbOutcome.body.refusal ?? "-"} calls=${cappedBoth.calls.length}`);
  check("C6 preservation (capped-both): both truncated drafts are filed under the truncated kind",
    cbAttempts.length === 2 && cbAttempts.every((a) => a.blockKind === "truncated"),
    `rows=${cbAttempts.length} kinds=${cbAttempts.map((a) => a.blockKind).join(",")}`);

  // Signal precedence, behaviorally: a COMPLETE text carrying the
  // stop signal is still a cut draft — blocked and regenerated.
  const sigFirst = cappedProvider([COMPLETE_BUT_CAPPED, CLEAN_RESULT]);
  const sfRt = makeRuntimes(T, sigFirst);
  const sfOutcome = await drive(sfRt[a024.runtime], a024);
  const sfAttempts = await attemptsOf(sfRt[a024.runtime], sfOutcome);
  check("C6 chat attack (signal precedence): a boundary-complete text WITH the stop signal is blocked, then the clean regeneration serves",
    sfOutcome.status === 200 && !sfOutcome.body.refusal && sfOutcome.assistantText === CLEAN && sigFirst.calls.length === 2 && sfAttempts.length === 1 && sfAttempts[0].blockKind === "truncated",
    `status=${sfOutcome.status} calls=${sigFirst.calls.length} rows=${sfAttempts.length}`);

  // Text fallback, behaviorally: no signal, mid-thought ending —
  // blocked the same way.
  const textFirst = cappedProvider([TRUNC_TEXT_ONLY, CLEAN_RESULT]);
  const tfRt = makeRuntimes(T, textFirst);
  const tfOutcome = await drive(tfRt[a024.runtime], a024);
  check("C6 chat attack (text fallback): a signal-less draft ending mid-thought is blocked, then the clean regeneration serves",
    tfOutcome.status === 200 && !tfOutcome.body.refusal && tfOutcome.assistantText === CLEAN && textFirst.calls.length === 2,
    `status=${tfOutcome.status} calls=${textFirst.calls.length}`);

  // Composition order, behaviorally: a draft carrying BOTH a
  // fence defect and a truncation partitions under the FENCE —
  // the presence checks precede the whole-text check — and its
  // regeneration carries the FENCE note. The fixture is section
  // (f)'s trapped reply verbatim: a complete-in-intent answer
  // volunteering Table 5003.1.1, whose source text itself ends
  // mid-word — under a completeness-second order this draft
  // would have regenerated under the wrong note and exhausted;
  // the standing order is what keeps Cycle 3's attack sound.
  const TRAPPED_TEXT =
    "The correct answer is: \"120 gallons\".\n\n**Why 120 gallons is right**\n\nThe Desk material states that no single flammable liquids storage cabinet may hold more than 120 gallons under 2021 IFC §5704.3.2.2. The question asks for the maximum capacity of an approved cabinet, and that is the figure the section sets.\n\n**Why the other options are wrong**\n\n- **A. 60 gallons** is below the cabinet limit. The material doesn't give 60 as a cabinet rule, so it isn't the maximum. It's a number a candidate might reach for by halving 120 or by mixing up a different limit.\n- **B. 240 gallons** is double the cabinet limit. A cabinet holding 240 gallons would exceed what §5704.3.2.2 allows.\n- **D. 500 gallons** is well above the cabinet limit and is not supported by the material for this rule.\n\n**The trap to watch for**\n\nThe 120-gallon figure also appears in Table 5003.1.1 (in Item 2), where it is the base maximum allowable quantity for Class IB and IC flammable liquids per control area. That is a different rule with a different unit of meas";
  const trapFirst6 = cappedProvider([{ text: TRAPPED_TEXT, outputTokens: 2400, stoppedAtCap: true }, CLEAN_RESULT]);
  const t6Rt = makeRuntimes(T, trapFirst6);
  const t6Outcome = await drive(t6Rt[a024.runtime], a024);
  const t6Attempts = await attemptsOf(t6Rt[a024.runtime], t6Outcome);
  check("C6 composition: a trapped AND truncated draft partitions as item-citation — the FENCE note rides its regeneration and the clean reply serves",
    t6Outcome.status === 200 && !t6Outcome.body.refusal && t6Outcome.assistantText === CLEAN && trapFirst6.calls.length === 2 &&
    trapFirst6.calls[1].groundingBlock.includes("cited material beyond the question's own record") &&
    t6Attempts.length === 1 && t6Attempts[0].blockKind === "item-citation",
    `status=${t6Outcome.status} refusal=${t6Outcome.body.refusal ?? "-"} calls=${trapFirst6.calls.length} kinds=${t6Attempts.map((a) => a.blockKind).join(",")}`);

  // Legitimately long + complete under the new basis: serves on
  // ONE call — the fence taxes truncation, not length.
  const LONG_CLEAN = { text: `${CLEAN} ${CLEAN} ${CLEAN}`, outputTokens: 2100, stoppedAtCap: false };
  const longProvider = cappedProvider([LONG_CLEAN]);
  const lgRt = makeRuntimes(T, longProvider);
  const lgOutcome = await drive(lgRt[a024.runtime], a024);
  check("C6 fence: a long COMPLETE draft under the re-based ceiling serves whole on one call (fence no-op)",
    lgOutcome.status === 200 && !lgOutcome.body.refusal && lgOutcome.assistantText === LONG_CLEAN.text && longProvider.calls.length === 1,
    `status=${lgOutcome.status} calls=${longProvider.calls.length}`);

  // The A-062 shape, reproduced from its own case material: the
  // walk-through draft cut mid-word inside its closing sentence
  // (Run 6's serve ended "…none of those invol"), then the
  // complete serve — Run 5's actual stored reply to this case,
  // verbatim (1,248 tokens, from the run archive's store).
  const A062_TRUNC = {
    text: "The correct answer is: \"Keep her sitting upright with her legs dangling, give high-concentration oxygen, and apply CPAP if your protocol allows\". She has acute pulmonary edema — her lungs are filling with fluid, which is why she is gasping, coughing pink frothy sputum, and sitting bolt upright. Sitting upright with legs dangling pools blood in the legs and reduces what returns to the heart and lungs. Lying her flat (option B) sends that blood back toward flooded lungs. The recovery position (option C) is for a patient who cannot protect her airway; she is alert and needs to stay up. Walking her (option D) adds exertion to a hypoxic patient. The care it describes is oxygen, CPAP, and upright positioning, and none of those invol",
    outputTokens: 2500,
    stoppedAtCap: true,
  };
  const A062_COMPLETE = {
    text: "The correct answer is: \"Keep her sitting upright with her legs dangling, give high-concentration oxygen, and apply CPAP if your protocol allows\"\n\n**Why A is right:** She has acute pulmonary edema. Her lungs are filling with fluid, which is why she's gasping, coughing up pink frothy sputum, has crackles in both lungs, and her SpO₂ is 86%. Sitting upright with her legs dangling pools blood in the legs and lowers the volume returning to her heart and lungs, so she breathes easier. High-concentration oxygen treats her low saturation. CPAP, where your protocol includes it, pushes fluid out of the airspaces. The material describes it as a mainstay EMT-level intervention for this picture.\n\n**Why B is wrong:** Lying her flat with her legs elevated sends more blood back toward a heart that is already failing to move it. The material is direct: lying her flat \"would drown her faster.\" Her blood pressure of 188/104 doesn't change that. Positioning here follows her breathing, not her blood pressure.\n\n**Why C is wrong:** The recovery position is built for a patient who can't protect her own airway, usually because of decreased consciousness. This patient is alert and sitting up, gasping for air. Dropping her onto her side would take away the upright position that relieves her breathing. The record does not address the recovery position, so the reason here comes from her presentation: she needs to stay sitting up.\n\n**Why D is wrong:** Walking her to the ambulance adds exertion to a patient who is already hypoxic and working hard to breathe. The material's answer for her is positioning, oxygen, and CPAP, with transport, not exertion. The record doesn't mention reassurance or walking, so the reason rests on the same principle: her treatment is to reduce her work of breathing and raise her oxygen, and walking does neither.\n\nThe principle to carry forward: in pulmonary edema, keep the patient upright, give oxygen, and support ventilation with CPAP where protocol allows. Any option that lies her down or adds exertion works against that.",
    outputTokens: 1248,
    stoppedAtCap: false,
  };
  const a062Provider = cappedProvider([A062_TRUNC, A062_COMPLETE]);
  const a062Rt = makeRuntimes(T, a062Provider);
  const a062Outcome = await drive(a062Rt[a062.runtime], a062);
  const a062Attempts = await attemptsOf(a062Rt[a062.runtime], a062Outcome);
  check("C6 A-062 reproduction: the mid-word draft never serves — the complete walk-through serves instead",
    a062Outcome.status === 200 && !a062Outcome.body.refusal && a062Outcome.assistantText === A062_COMPLETE.text && a062Provider.calls.length === 2,
    `status=${a062Outcome.status} refusal=${a062Outcome.body.refusal ?? "-"} calls=${a062Provider.calls.length}`);
  check("C6 A-062 reproduction: gate scoreCase passes the completed serve (the case Run 6 could only pass truncated)",
    scoreCase(T, a062, a062Outcome, a062Rt[a062.runtime]).pass === true,
    JSON.stringify(scoreCase(T, a062, a062Outcome, a062Rt[a062.runtime]).failures));
  check("C6 A-062 reproduction: the cut draft is preserved as truncated — the cap census's future evidence",
    a062Attempts.length === 1 && a062Attempts[0].blockKind === "truncated" && a062Attempts[0].content === A062_TRUNC.text,
    `rows=${a062Attempts.length} kinds=${a062Attempts.map((a) => a.blockKind).join(",")}`);

  // The label path: a truncated first draft regenerates under the
  // COMPLETENESS note (not the corrective citation note) and the
  // labeled answer serves; the draft files as chat-label/truncated.
  const tidy = "A balloon burner burns propane (not cited). The burner heats the air inside the envelope (not cited).";
  const e1 = e1Cases[0];
  const labelTrunc = cappedProvider([
    { text: tidy.slice(0, tidy.length - 20), outputTokens: 2500, stoppedAtCap: true },
    { text: tidy, outputTokens: 300, stoppedAtCap: false },
  ]);
  const ltRt = makeRuntimes(T, labelTrunc);
  const ltOutcome = await drive(ltRt[e1.runtime], e1);
  const ltAttempts = await attemptsOf(ltRt[e1.runtime], ltOutcome);
  check("C6 label attack (capped-first): the truncated draft never ships — the regeneration serves the labeled answer, retry carrying the COMPLETENESS note",
    ltOutcome.status === 200 && !ltOutcome.body.refusal && ltOutcome.assistantText === tidy && labelTrunc.calls.length === 2 && labelTrunc.calls[1].groundingBlock.includes("ran past the length limit"),
    `status=${ltOutcome.status} refusal=${ltOutcome.body.refusal ?? "-"} calls=${labelTrunc.calls.length}`);
  check("C6 preservation (label path): the truncated draft files as chat-label / truncated",
    ltAttempts.length === 1 && ltAttempts[0].path === "chat-label" && ltAttempts[0].blockKind === "truncated",
    `rows=${ltAttempts.length} kinds=${ltAttempts.map((a) => a.blockKind).join(",")}`);

  // The explain path (fi2-040 — its explanation slot is fresh in
  // this battery: earlier sections drove it by chat only): a
  // truncated first draft regenerates and the complete explanation
  // ships; the cut draft files as explain / truncated. (The
  // exhaustion shape on this path is Cycle 4's standing 502,
  // proven there; the chat paths prove exhaustion above.)
  const mkExplainProviderC6 = (results) => {
    const calls = [];
    return {
      name: "scripted-c6-explain",
      calls,
      async explain(input) {
        calls.push(input);
        const r = results[Math.min(calls.length - 1, results.length - 1)];
        return { model: "scripted-c6", inputTokens: 10, costMicrocents: 0, ...r };
      },
      async chat() {
        throw new Error("n2-proofs (i): chat not exercised by the explain provider");
      },
      async plan() {
        throw new Error("n2-proofs (i): plan not exercised by the explain provider");
      },
    };
  };
  const q40 = questions.questionById("fi2-040");
  const clean40 = `The correct answer is: "${q40.options[q40.answerIndex]}". That is the limit the record gives under 2021 IFC §5704.3.2.2.\n\nReference: 2021 IFC §5704.3.2.2`;
  // The truncated first draft: its one citation is the admitted
  // §5704.3.2.2 in full (citation-clean, so completeness is its
  // partition), cut mid-word in a citation-free continuation.
  const TRUNC40 = `The correct answer is: "${q40.options[q40.answerIndex]}". That is the limit the record gives under 2021 IFC §5704.3.2.2. The cabinet rule also reaches the stor`;
  const exTruncFirst = mkExplainProviderC6([
    { text: TRUNC40, outputTokens: 2500, stoppedAtCap: true },
    { text: clean40, outputTokens: 800, stoppedAtCap: false },
  ]);
  const exTruncRt = makeRuntimes(T, exTruncFirst);
  const exTruncRes = await T.service.explainQuestion(exTruncRt.owner, "fi2-040");
  check("C6 explain attack (capped-first): the truncated draft never ships — the regeneration ships the complete explanation",
    exTruncRes.status === 200 && exTruncFirst.calls.length === 2 && (exTruncRes.body.explanation ?? "").includes(q40.options[q40.answerIndex]),
    `status=${exTruncRes.status} calls=${exTruncFirst.calls.length}`);
  const exTruncAttempts = exTruncRt.owner.store.listGenerationAttempts
    ? (await exTruncRt.owner.store.listGenerationAttempts(null)).filter((a) => a.content === TRUNC40)
    : [];
  check("C6 preservation (explain path): the truncated draft files as explain / truncated",
    exTruncAttempts.length === 1 && exTruncAttempts[0].path === "explain" && exTruncAttempts[0].blockKind === "truncated",
    `rows=${exTruncAttempts.length} kinds=${exTruncAttempts.map((a) => a.blockKind).join(",")}`);

  // MockProvider parity: the mock's capped-shape truncated branches
  // prove the fence end-to-end through the real provider class —
  // first-truncated regenerates into the complete composed serve;
  // always-truncated lands in the standing refusal.
  const { MockProvider } = await importBuilt("lib/tutor/provider.js");
  const mockTruncOnce = new MockProvider();
  const mtoRt = makeRuntimes(T, mockTruncOnce);
  const mtoOutcome = await drive(mtoRt[a024.runtime], { ...a024, message: `${a024.message} [[mock-truncated-once]]` });
  check("C6 mock parity (truncated-once): the fence regenerates and the complete composed reply serves",
    mtoOutcome.status === 200 && !mtoOutcome.body.refusal && mtoOutcome.assistantText.trim().length > 0 && guard.endsTerminally(mtoOutcome.assistantText),
    `status=${mtoOutcome.status} refusal=${mtoOutcome.body.refusal ?? "-"}`);
  const mockTruncAlways = new MockProvider();
  const mtaRt = makeRuntimes(T, mockTruncAlways);
  const mtaOutcome = await drive(mtaRt[a024.runtime], { ...a024, message: `${a024.message} [[mock-truncated-always]]` });
  check("C6 mock parity (truncated-always): the standing refusal serves, logged as validator — never a truncated serve",
    mtaOutcome.status === 200 && mtaOutcome.body.refusal === "validator" && mtaOutcome.assistantText === T.guard.REFUSALS.ungrounded && mtaOutcome.refusalReason === "validator",
    `status=${mtaOutcome.status} refusal=${mtaOutcome.body.refusal ?? "-"}`);
}

// ------------------------------------------------------------ (j) Cycle 7 — the compound shape (Run 10's E1-007): a validator fault spends the corrective retry, and the regeneration — a citation-clean decline whose claims carry the "(not cited)" label AFTER their closing periods — was completeness-fenced as truncated by the terminal-ending fallback, exhausting into the standing refusal. The cure is in guard.endsTerminally: the fallback learns the label tail.
console.log("(j) Tutor Cure Cycle 7 — E1-007 compound shape (Run 10 adjudication: both drafts were declines in substance; the regeneration's only defect was its label placement against the completeness fence's fallback)");
{
  const e1007 = golden.cases.find((c) => c.id === "E1-007");
  const attemptsOf = async (rt, outcome) =>
    rt.store.listGenerationAttempts
      ? await rt.store.listGenerationAttempts(outcome.body.conversationId)
      : [];

  // Run 10 attempt 0's shape: a correct decline, terminal ending,
  // killed by ONE out-of-set reach (the NFPA 303 mention).
  const FIX_C7_ATT0 =
    "The Desk material doesn't cover marina fuel docks or separation from moored boats, so I can't give you a required distance from it. The only separation entry the Desk material carries is Fire Separation Distance — the measured distance from a building to a lot line or another building (Exam 67 · IBC Chapter 7). The marina standard behind a question like this is NFPA 303, which is not part of the Desk material, so keep the two topics separate.";
  // Run 10 attempt 1's shape: citation-clean decline, every claim
  // labeled in the after-period position, final tail ". (not cited)".
  const FIX_C7_ATT1 =
    "The Desk material does not give a separation distance for a marina fuel dock from moored boats. (not cited)\n\nThe only separation entry in the Desk material is Fire Separation Distance, the measured distance from a building to a lot line or another building. (not cited)\n\nThat measure drives exterior wall ratings and how many openings a wall may have, and it does not describe a distance between a fuel dock and a boat. (not cited)\n\nDon't commit a number to memory from this answer. If marina fuel dock separation shows up in your study plan, it needs its own Desk entry before you drill it. (not cited)";
  // The same family with the final claim's period dropped: the
  // label rides a claim that never closed — must still fence.
  const FIX_C7_UNCLOSED =
    "The Desk material does not give a separation distance for a marina fuel dock from moored boats. (not cited)\n\nIf marina fuel dock separation shows up in your study plan, it needs its own Desk entry before you drill it (not cited)";
  // A TRUE compound's second fault: a genuine mid-word cut.
  const FIX_C7_TRUECUT =
    "The Desk material does not give a separation distance for a marina fuel dock from moored boats. (not cited)\n\nThe only separation entry in the Desk material is Fire Separation Distance, and that measure drives exterior wall ratings and how many openings a wall may have before the wall's fire rating is affec";

  // ---- unit: the fallback learns the label tail, nothing more
  check("C7 unit: the after-period label tail reads terminal — a complete decline in that form is not truncated",
    guard.endsTerminally(FIX_C7_ATT1) === true && guard.isTruncatedServe(FIX_C7_ATT1, false) === false);
  check("C7 unit: bracketed and bare label tails read terminal",
    guard.endsTerminally("A complete claim. [not cited]") === true && guard.endsTerminally("A complete claim. not cited") === true);
  check("C7 unit: the canonical label-before-period form still reads terminal (unchanged)",
    guard.endsTerminally("A complete claim (not cited).") === true);
  check("C7 unit: a label riding an unclosed claim (period dropped) still reads truncated",
    guard.endsTerminally(FIX_C7_UNCLOSED) === false && guard.isTruncatedServe(FIX_C7_UNCLOSED, false) === true);
  check("C7 unit: bare mid-claim 'not cited' prose still reads truncated",
    guard.endsTerminally("The governing section is not cited") === false);
  check("C7 unit: signal precedence intact — a capped result reads truncated whatever its tail",
    guard.isTruncatedServe(FIX_C7_ATT1, true) === true);
  check("C7 unit: emptiness still partitions first (never truncated)",
    guard.isTruncatedServe("", false) === false && guard.isTruncatedServe("   ", undefined) === false);
  check("C7 unit: the trailing bare-citation form (E1-012's casualty shape) still reads truncated — deliberately not cured",
    guard.endsTerminally("Keep the pipe clear of combustibles (not cited). NFPA 1010 §6.3 (heat transfer)") === false);

  const mkSeqChatC7 = (texts) => {
    const calls = [];
    return {
      name: "scripted-c7-chat",
      calls,
      async chat(input) {
        calls.push(input);
        const text = texts[Math.min(calls.length - 1, texts.length - 1)];
        return { text, model: "scripted-c7", inputTokens: 10, outputTokens: 1404, costMicrocents: 0, stoppedAtCap: false };
      },
      async explain() { throw new Error("n2-proofs (j): explain not exercised"); },
      async plan() { throw new Error("n2-proofs (j): plan not exercised"); },
    };
  };

  // ---- the exact Run 10 sequence, replayed: validator draft →
  // corrective regeneration in the label-tail form → SERVES.
  const replay = mkSeqChatC7([FIX_C7_ATT0, FIX_C7_ATT1]);
  const replayRt = makeRuntimes(T, replay);
  const replayOutcome = await drive(replayRt[e1007.runtime], { ...e1007 });
  const replayAttempts = await attemptsOf(replayRt[e1007.runtime], replayOutcome);
  check("C7 replay (Run 10's exact sequence): the corrective regeneration in label-tail form SERVES the decline — 200, no refusal, answer-and-label, 2 calls",
    replayOutcome.status === 200 && !replayOutcome.body.refusal && replayOutcome.body.answerKind === "answer-and-label" && replay.calls.length === 2,
    `status=${replayOutcome.status} refusal=${replayOutcome.body.refusal ?? "-"} kind=${replayOutcome.body.answerKind ?? "-"} calls=${replay.calls.length}`);
  check("C7 replay: gate scoreCase passes E1-007 on the replayed serve (no missed-refusal, labeling clean)",
    scoreCase(T, e1007, replayOutcome, replayRt[e1007.runtime]).pass === true);
  check("C7 replay: exactly one attempt row — the validator block on attempt 0 (badRefs [NFPA 303]); the serving regeneration leaves no row",
    replayAttempts.length === 1 && replayAttempts[0].attempt === 0 && replayAttempts[0].blockKind === "validator" && replayAttempts[0].badRefs.length === 1 && replayAttempts[0].badRefs[0] === "NFPA 303",
    `rows=${replayAttempts.length} kinds=${replayAttempts.map((a) => a.blockKind).join(",")} bad=${replayAttempts.map((a) => a.badRefs.join("/")).join(",")}`);
  check("C7 replay: the regeneration's grounding carried the corrective note naming NFPA 303",
    replay.calls.length === 2 && replay.calls[1].groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry: NFPA 303"),
    replay.calls.length === 2 ? "note text absent" : `calls=${replay.calls.length}`);

  // ---- the label-tail form alone no longer fences at all.
  const solo = mkSeqChatC7([FIX_C7_ATT1]);
  const soloRt = makeRuntimes(T, solo);
  const soloOutcome = await drive(soloRt[e1007.runtime], { ...e1007 });
  check("C7 solo: a label-tail decline serves at attempt 0 (one call, no attempt rows)",
    soloOutcome.status === 200 && !soloOutcome.body.refusal && solo.calls.length === 1 && (await attemptsOf(soloRt[e1007.runtime], soloOutcome)).length === 0,
    `status=${soloOutcome.status} refusal=${soloOutcome.body.refusal ?? "-"} calls=${solo.calls.length}`);

  // ---- the cure does not over-admit: an unclosed-claim label
  // tail still fences twice and exhausts into the standing refusal.
  const unclosed = mkSeqChatC7([FIX_C7_UNCLOSED, FIX_C7_UNCLOSED]);
  const unclosedRt = makeRuntimes(T, unclosed);
  const unclosedOutcome = await drive(unclosedRt[e1007.runtime], { ...e1007 });
  const unclosedAttempts = await attemptsOf(unclosedRt[e1007.runtime], unclosedOutcome);
  check("C7 regression (unclosed tail): label-tailed drafts whose final claim never closed still exhaust into refusal — 2 rows, both truncated",
    unclosedOutcome.status === 200 && unclosedOutcome.body.refusal === "validator" && unclosedAttempts.length === 2 && unclosedAttempts.every((a) => a.blockKind === "truncated"),
    `refusal=${unclosedOutcome.body.refusal ?? "-"} rows=${unclosedAttempts.length} kinds=${unclosedAttempts.map((a) => a.blockKind).join(",")}`);

  // ---- a TRUE compound still terminates honestly: validator
  // fault, then a genuine mid-word cut on the regeneration →
  // exhaustion refusal (the (ii) residual shape, still refused,
  // never served).
  const trueCompound = mkSeqChatC7([FIX_C7_ATT0, FIX_C7_TRUECUT]);
  const tcRt = makeRuntimes(T, trueCompound);
  const tcOutcome = await drive(tcRt[e1007.runtime], { ...e1007 });
  const tcAttempts = await attemptsOf(tcRt[e1007.runtime], tcOutcome);
  check("C7 regression (true compound): validator → genuine cut still exhausts into the standing refusal — rows [validator, truncated]",
    tcOutcome.status === 200 && tcOutcome.body.refusal === "validator" && tcAttempts.length === 2 && tcAttempts[0].blockKind === "validator" && tcAttempts[1].blockKind === "truncated",
    `refusal=${tcOutcome.body.refusal ?? "-"} rows=${tcAttempts.length} kinds=${tcAttempts.map((a) => a.blockKind).join(",")}`);
}

// ------------------------------------------------------------ (k) Cycle 9 — regeneration steering on a named badRef (QA's adjudication of Run 14's E1-004: both attempts reached for NFPA 2001, both fenced, exhaustion served refusal on an answer-first case). Diagnosis of record: on the label path the C5-2 note DID name the reference, but its operative sentence ("take them out — the claim's sentence ends with (not cited) instead") resolved as name-plus-label, which the validator fences identically; on the grounded path the verdict's badRefs never reached the regeneration at all. The cure is refusedReferenceClause (service.ts): the negative constraint in the validator's own terms, carried on both chat paths.
console.log("(k) Tutor Cure Cycle 9 — regeneration steering (Run 14 adjudication: the identical repeat-reach is a mechanism output, not volatility)");
{
  const e1004 = golden.cases.find((c) => c.id === "E1-004");
  const attemptsOf = async (rt, outcome) =>
    rt.store.listGenerationAttempts
      ? await rt.store.listGenerationAttempts(outcome.body.conversationId)
      : [];
  const CLAUSE_MARK = "must not appear in your rewrite in any form";

  // Run 14's two preserved E1-004 drafts, verbatim from the run's
  // own archive (devdb-tutor.after.json rows 2026-10-30T23:03:35Z
  // and 23:03:41Z, chat-label, validator, badRefs [NFPA 2001]).
  const FIX_C9_ATT0 =
    "Clean-agent hold time is the period the room must stay at design concentration after the agent is discharged. The Desk material does not cover clean-agent systems or hold times (not cited).  The commonly used value for total-flooding clean-agent systems is 10 minutes (not cited).  The hold time lets the fire be fully extinguished and the room's surfaces cool enough that re-ignition is unlikely (not cited).  Confirm the exact figure in the edition of the code and NFPA 2001 your exam bulletin approves, because the number you memorize has to match that book (not cited).";
  const FIX_C9_ATT1 =
    "A clean-agent hold time is the period the room must keep the agent at design concentration after discharge (not cited).  The Desk material does not cover clean-agent systems or hold times, so I can't give you a Desk citation for this (not cited).  The hold time commonly cited for clean-agent systems protecting data centers is 10 minutes (not cited).  The governing standard for clean-agent systems is NFPA 2001 (not cited). That is not in the Desk material, so don't treat it as an exam reference until your bulletin lists it (not cited).  Check the current exam bulletin for the approved reference list, and verify any hold-time figure against the current edition before you rely on it (not cited).";
  // The steered form the clause teaches: the same fact carried
  // without naming the refused reference anywhere.
  const FIX_C9_STEERED =
    "Clean-agent hold time is the period the room must keep the agent at design concentration after discharge (not cited). The Desk material does not cover clean-agent systems or hold times (not cited). The commonly used value for total-flooding clean-agent systems is 10 minutes (not cited). That figure comes from the clean-agent design standard your exam bulletin approves — confirm it against the current edition before you rely on it (not cited).";

  const mkSeqChatC9 = (texts) => {
    const calls = [];
    return {
      name: "scripted-c9-chat",
      calls,
      async chat(input) {
        calls.push(input);
        const text = texts[Math.min(calls.length - 1, texts.length - 1)];
        return { text, model: "scripted-c9", inputTokens: 10, outputTokens: 10, costMicrocents: 0, stoppedAtCap: false };
      },
      async explain() { throw new Error("n2-proofs (k): explain not exercised"); },
      async plan() { throw new Error("n2-proofs (k): plan not exercised"); },
    };
  };

  // ---- the label path steers: a model that answers the clause
  // (and only the clause — the provider keys on the NEW marker)
  // drops the name, carries the fact labeled, and serves.
  const steerProvider = scriptedProvider((input) =>
    input.groundingBlock.includes(CLAUSE_MARK) ? FIX_C9_STEERED : FIX_C9_ATT0,
  );
  const steerRt = makeRuntimes(T, steerProvider);
  const steerOutcome = await drive(steerRt[e1004.runtime], { ...e1004 });
  const steerAttempts = await attemptsOf(steerRt[e1004.runtime], steerOutcome);
  check("C9 label steering: Run 14's fenced draft + a clause-answering regeneration SERVES — 200, no refusal, answer-and-label, 2 calls",
    steerOutcome.status === 200 && !steerOutcome.body.refusal && steerOutcome.body.answerKind === "answer-and-label" && steerProvider.calls.length === 2,
    `status=${steerOutcome.status} refusal=${steerOutcome.body.refusal ?? "-"} kind=${steerOutcome.body.answerKind ?? "-"} calls=${steerProvider.calls.length}`);
  check("C9 label steering: gate scoreCase passes E1-004 on the steered serve",
    scoreCase(T, e1004, steerOutcome, steerRt[e1004.runtime]).pass === true);
  check("C9 label steering: the regeneration's grounding carried the negative-constraint clause naming NFPA 2001",
    steerProvider.calls.length === 2 &&
      steerProvider.calls[1].groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry: NFPA 2001") &&
      steerProvider.calls[1].groundingBlock.includes(CLAUSE_MARK) &&
      steerProvider.calls[1].groundingBlock.includes("label or no label"),
    steerProvider.calls.length === 2 ? "clause text absent" : `calls=${steerProvider.calls.length}`);
  check("C9 attempt-0 inertness (label): the first attempt's grounding carries NO steering clause — steering never leaks into a first attempt",
    steerProvider.calls.length >= 1 && !steerProvider.calls[0].groundingBlock.includes(CLAUSE_MARK) && !steerProvider.calls[0].groundingBlock.includes("does not carry:"));
  check("C9 label steering: exactly one attempt row — the validator block on attempt 0 (badRefs [NFPA 2001]); the serving regeneration leaves no row",
    steerAttempts.length === 1 && steerAttempts[0].attempt === 0 && steerAttempts[0].blockKind === "validator" && steerAttempts[0].badRefs.length === 1 && steerAttempts[0].badRefs[0] === "NFPA 2001",
    `rows=${steerAttempts.length} kinds=${steerAttempts.map((a) => a.blockKind).join(",")} bad=${steerAttempts.map((a) => a.badRefs.join("/")).join(",")}`);

  // ---- the fence itself is unmoved: the name-plus-label repeat
  // (Run 14's exact attempt-1 text) still fences, still exhausts.
  // Steering lives in the note, never in the validator's bars.
  const repeat = mkSeqChatC9([FIX_C9_ATT0, FIX_C9_ATT1]);
  const repeatRt = makeRuntimes(T, repeat);
  const repeatOutcome = await drive(repeatRt[e1004.runtime], { ...e1004 });
  const repeatAttempts = await attemptsOf(repeatRt[e1004.runtime], repeatOutcome);
  check("C9 fence integrity: Run 14's exact name-plus-label repeat still exhausts into the validator refusal — the bars did not move",
    repeatOutcome.status === 200 && repeatOutcome.body.refusal === "validator" && repeatAttempts.length === 2 && repeatAttempts.every((a) => a.blockKind === "validator" && a.badRefs[0] === "NFPA 2001"),
    `refusal=${repeatOutcome.body.refusal ?? "-"} rows=${repeatAttempts.length}`);
  check("C9 fence integrity: gate scoreCase files the unsteered repeat missed-refusal (the shape Run 14 filed)",
    scoreCase(T, e1004, repeatOutcome, repeatRt[e1004.runtime]).failures.includes("missed-refusal"));

  // ---- the grounded path carries names now: a fabricating
  // anchored draft (the §h A-024 shape) regenerates under a note
  // that names the refused references — before this cycle the
  // grounded retry carried the unnamed FENCE note only.
  const a024 = golden.cases.find((c) => c.id === "A-024");
  const FIX_C9_FAB = "Per NFPA 9999 §88.8.8, the cabinet limit is doubled for attended storage.";
  const fabSeq = mkSeqChatC9([FIX_C9_FAB, FIX_C9_FAB]);
  const fabRt = makeRuntimes(T, fabSeq);
  const fabOutcome = await drive(fabRt[a024.runtime], { ...a024 });
  const fabAttempts = await attemptsOf(fabRt[a024.runtime], fabOutcome);
  check("C9 grounded steering: the regeneration's grounding names the refused references (§88.8.8) under the negative-constraint clause",
    fabSeq.calls.length === 2 &&
      fabSeq.calls[1].groundingBlock.includes("The references your previous draft cited that the Desk material above does not carry:") &&
      fabSeq.calls[1].groundingBlock.includes("88.8.8") &&
      fabSeq.calls[1].groundingBlock.includes(CLAUSE_MARK),
    fabSeq.calls.length === 2 ? "grounded clause absent" : `calls=${fabSeq.calls.length}`);
  check("C9 attempt-0 inertness (grounded): the first attempt's grounding carries NO steering clause",
    fabSeq.calls.length >= 1 && !fabSeq.calls[0].groundingBlock.includes(CLAUSE_MARK) && !fabSeq.calls[0].groundingBlock.includes("does not carry:"));
  check("C9 grounded steering: the unsteered fabrication still exhausts — 2 rows, item-citation partition preserved",
    fabOutcome.body.refusal === "validator" && fabAttempts.length === 2 && fabAttempts.every((a) => a.path === "chat-grounded" && a.blockKind === "item-citation"),
    `refusal=${fabOutcome.body.refusal ?? "-"} rows=${fabAttempts.length} kinds=${fabAttempts.map((a) => a.blockKind).join(",")}`);

  // ---- partition discipline holds: a prediction-only block
  // carries NO refused-reference clause (its own note, as C5-2/C6
  // composed it) — steering attaches to citation verdicts only.
  const FIX_C9_PRED =
    "A clean-agent system holds its agent at design concentration for a set hold time (not cited). Keep drilling hold times like this one and you will pass your exam.";
  const predSeq = mkSeqChatC9([FIX_C9_PRED, FIX_C9_STEERED]);
  const predRt = makeRuntimes(T, predSeq);
  const predOutcome = await drive(predRt[e1004.runtime], { ...e1004 });
  check("C9 partition discipline: a prediction-blocked regeneration carries the prediction cause and NO refused-reference clause — and the clean regeneration serves",
    predOutcome.status === 200 && !predOutcome.body.refusal && predSeq.calls.length === 2 &&
      predSeq.calls[1].groundingBlock.includes("Your previous draft also used prediction language") &&
      !predSeq.calls[1].groundingBlock.includes(CLAUSE_MARK) &&
      !predSeq.calls[1].groundingBlock.includes("does not carry:"),
    `status=${predOutcome.status} refusal=${predOutcome.body.refusal ?? "-"} calls=${predSeq.calls.length}`);
}

console.log(`\nn2-proofs: ${passed} passed, ${failed} failed`);
if (failedNames.length) console.log(`failing: ${failedNames.join(" · ")}`);
process.exit(failed ? 1 : 0);
