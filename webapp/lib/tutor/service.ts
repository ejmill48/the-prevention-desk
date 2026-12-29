import { listAttempts } from "../attempts.server";
import { supabaseConfigured } from "../auth.supabase";
import { CERTS, isCertSlug } from "../certs";
import { cleanCitation, stripFlagText } from "../citation";
import { getServerAccess, type ServerAccess } from "../entitlements.server";
import { EDITIONS_BY_CERT } from "../memberdata";
import { getExamEditions, setExamEdition } from "../memberdata.server";
import { bankHashOf, certOfQuestion, domainsFor, isSimQuestion, qotdQuestionById, questionById, sampleFor } from "../questions";
import { readinessContext, readinessForCert, readinessOverall } from "../readiness.server";
import {
  recordTeenTutorTurn,
  sumTeenTutorCost,
  teenEditionAskServed,
} from "../teen-tutor-progress.server";
import { DevFileStore } from "../store.server";
import { supabaseAdmin } from "../supabase.server";
import type { CertSlug, ExamEditions } from "../types";
import {
  getCachedExplanation,
  getQotdExplanation,
  putCachedExplanation,
  putQotdExplanation,
} from "./cache";
import { planCap, tutorEnabled } from "./config";
import {
  allChunks,
  carriedChapters,
  carriedCodePairings,
  carriedEditions,
  chunkForQuestion,
  pinAlignedChunkForQuestion,
  chunkMentionsChapter,
  chunkMentionsForm,
  chunkMentionsStandard,
  CORPUS,
  extractChapterMentions,
  extractFormMentions,
  extractStandardMentions,
  isCertOverviewIntent,
  isStudyPlanChunk,
  MIN_GROUNDED_SCORE,
  retrieve,
  selectEditionScope,
  type ChapterMention,
  type FormMention,
  type StandardMention,
} from "./grounding";
import {
  AHJ_DISCLAIMER,
  allowedReferences,
  ANSWER_AND_LABEL_NOTE,
  appliesToRealPlace,
  buildGroundingBlock,
  CAP_MESSAGE,
  CITATION_CLOSED_SET_NOTE,
  COMPLETENESS_RETRY_NOTE,
  containsAnswerText,
  containsPrediction,
  EDITION_ASK_MARKER,
  EMPTY_RETRY_NOTE,
  editionAckText,
  editionAskText,
  ensureMaterialLimitDeclaration,
  FREE_STUDY_DECLINE,
  FENCE_RETRY_NOTE,
  intentGate,
  isEmptyServe,
  isTruncatedServe,
  itemAdmittedReferences,
  labelUncitedClaims,
  salvageAnswerAndLabel,
  packetDepthDeclineText,
  parseEditionAnswer,
  REFUSALS,
  RESTATE_THEN_TEACH_NOTE,
  TUTOR_SYSTEM_PROMPT,
  UNAVAILABLE_MESSAGE,
  validateCitations,
  validateItemCitations,
} from "./guard";
import { composeSiteHelpAnswer, SITE_HELP_SILENCE, siteHelpScopeLine } from "./site-help";
import { getProvider, type TutorProvider } from "./provider";
import {
  composeScopeLine,
  corpusBasisChunks,
  depthFromChunks,
  sourcesFor,
  type ScopeDepth,
} from "./scope-line";
import { getTutorStore, TutorMeterError, type TutorStore } from "./store";
import { DUAL_UNIT_STYLE_NOTE, dualUnitize } from "./units";
import type {
  CorpusChunk,
  ExplanationRow,
  GenerationAttemptRow,
  RefusalReason,
  TutorMessageKind,
} from "./types";
import {
  budgetExceeded,
  chunkAllowed,
  ptDay,
  resolveScope,
  siteHelpEntitled,
  studyEntitled,
  type TutorScope,
} from "./usage";

/**
 * The tutor's gate chains (spec §2.1/§2.6/§2.8), shared by the API routes.
 * Order is law: session → kill switch → tier → scope → deterministic
 * intent gates → budget → ATOMIC CAP → retrieval → provider → citation
 * validation → log. A refusal before the provider never bills; the atomic
 * increment happens before the provider call so a refused-at-cap message
 * never reaches it either.
 *
 * REFUSAL CONTRACT (Error Hunt Lane 2, F-4 cure, Oct 22, 2026): a
 * refusal's HTTP status is a function of its CLASS, identical on every
 * tutor endpoint, and every refusal body carries the machine-readable
 * `refusal` field — a consumer keying on status or field alone reads
 * every denial correctly.
 *   scope (tier / cert not entitled)  → 403 { error, refusal: "scope" }
 *   cap (daily / plan sub-cap)        → 429 { error, refusal: "cap" }
 *   validator (answer failed checks) → 502 { error, refusal: "validator" }
 *   unavailable (dark / budget)      → 503 via unavailable()
 * THE ONE DOCUMENTED EXCEPTION is the conversational endpoint itself:
 * chat refusals are REPLIES in an ongoing conversation (Eric's ruling,
 * Oct 21, 2026 — "a door with a welcome, not a wall"), so chatTurn
 * answers 200 with { reply, refusal } and the chat clients render the
 * reply as the assistant's turn. That framing belongs to /api/tutor/chat
 * ONLY: the artifact endpoints (explain / plan / reeval / history) are
 * not conversations and follow the table without exception — reeval's
 * cap refusal moved from a chat-mirroring 200 to the table's 429 in
 * this cure, and the plan/history tier refusals gained the `refusal`
 * field they were missing.
 */

export interface TutorRuntime {
  access: ServerAccess;
  scope: TutorScope;
  store: TutorStore | null;
  provider: TutorProvider | null;
  /** The member's structured exam-edition declaration (profile
   *  exam_editions), read at scope resolution — the FORK-1 steering
   *  input (Eric's ruling, Oct 21, 2026). Empty for visitors. */
  declaredEditions: ExamEditions;
}

export async function tutorRuntime(): Promise<TutorRuntime> {
  const access = await getServerAccess();
  const scope = resolveScope(access);
  const declaredEditions = access.user ? await getExamEditions(access.user) : {};
  return { access, scope, store: getTutorStore(), provider: getProvider(), declaredEditions };
}

export interface ServiceResult {
  status: number;
  body: Record<string, unknown>;
}

const unavailable = (): ServiceResult => ({
  status: 503,
  body: { error: UNAVAILABLE_MESSAGE, state: "unavailable" },
});

/** FORK-2 item (4): the dual-unit style rule rides every generative
 *  call (chat, plan, re-eval) on top of the standing system prompt;
 *  the deterministic serve-time converter (lib/tutor/units) is the
 *  guarantee, this note is the model's own compliance. The cached-
 *  explanation path never re-prompts, so its dual units come from the
 *  converter alone — by design (see units.ts). */
/** Cycle 2 (Oct 29, 2026): the restate-then-teach note rides the
 *  grounded chat system — Fork (A) extended to the chat path (see
 *  guard.ts RESTATE_THEN_TEACH_NOTE). Its condition is the item of
 *  record's presence in the call's material, so on this prompt's
 *  other surfaces (plan synthesis, re-evaluation) it stays inert:
 *  neither works a specific practice question. The below-floor
 *  LABEL_SYSTEM below is assembled from the standing prompt
 *  directly and does NOT carry the note — that configuration is
 *  the O-1 settlement's own (see the note's header in guard.ts).
 *  Cycle 3 (Oct 29, 2026): the citation closed-set note rides
 *  beside it (C3-1 — QA's adjudication of Run 3's A-024,
 *  fabrication by addition): on an item-anchored turn the item's
 *  own record is the whole of the reply's citation authority, and
 *  the "trap to watch for" aside that adds a citation beyond the
 *  record is named in the note as the failure shape. The taught
 *  half; the deterministic half is the serve-time fence
 *  (validateItemCitations, applied in the loops below). The
 *  LABEL_SYSTEM remains without either note, on the same O-1
 *  ground as Cycle 2 recorded. */
const CHAT_SYSTEM = `${TUTOR_SYSTEM_PROMPT}\n\n${DUAL_UNIT_STYLE_NOTE}\n\n${RESTATE_THEN_TEACH_NOTE}\n\n${CITATION_CLOSED_SET_NOTE}`;

/** N-2 — the O-1 settlement's runtime conform (Oct 27, 2026): the
 *  system prompt for a below-floor study turn — the standing prompt,
 *  the dual-unit note, and the answer-and-label instruction
 *  (lib/tutor/guard.ts). Selected server-side only, in chatTurn's
 *  below-floor branch; the gate's stratum E1 is exactly that
 *  condition (retrieval ran, the floor did not clear). */
const LABEL_SYSTEM = `${TUTOR_SYSTEM_PROMPT}\n\n${DUAL_UNIT_STYLE_NOTE}\n\n${ANSWER_AND_LABEL_NOTE}`;

const LABEL_VALIDATION_RETRY_NOTE =
  "Your previous draft cited material that is not in the Desk material above, or used prediction language. Rewrite the answer under the answer-and-label rule: answer the question, cite only the references the Desk material actually gives for the claims it supports, end every other claim's sentence with (not cited), and keep readiness in Tool Roll language — pace, not a promise.";

/** C10 (Tutor Cure Cycle 10 — QA's adjudication of scored Run 28's
 *  E1-007): the one-shot repair's grounding note. Serve-time text
 *  like every retry note — LABEL_SYSTEM is byte-untouched and
 *  PROMPT_VERSION does not move. The repair is form-bound where the
 *  C5-2 regeneration was only corrective: at most three short
 *  sentences, the supported fact and the labeled remainder as the
 *  whole answer. */
const LABEL_REPAIR_NOTE =
  "Final repair — the answer-and-label fallback: your previous drafts could not serve. Answer now in at most three short sentences. State only what the Desk material above supports, cite its references exactly as given for the claims they support, and end every other claim's sentence with (not cited). The supported fact and the labeled remainder are the whole answer.";

/** C9 (Tutor Cure Cycle 9; QA's adjudication of Run 14's E1-004 —
 *  the steering clause, shared by every chat retry that carries a
 *  verdict's refused references): the negative constraint stated in
 *  the validator's own terms. Run 14's E1-004 regeneration DID
 *  receive the C5-2 naming sentence below and repeated NFPA 2001
 *  anyway — resolved as name-plus-label ("The governing standard
 *  for clean-agent systems is NFPA 2001 (not cited)"), which the
 *  validator fences identically: extractReferences takes a standard
 *  pairing anywhere in the text, and the "(not cited)" label is a
 *  claim-level sourcing mark, not an exemption for a named pairing.
 *  The clause therefore forbids the naming itself, in every form,
 *  and gives the claim its lawful carriage instead: state the fact
 *  without the reference's name and label it, or drop the claim.
 *  Serve-time grounding text, like every retry note — the system
 *  prompts are byte-untouched and PROMPT_VERSION does not move. */
function refusedReferenceClause(badRefs: string[]): string {
  return `The references your previous draft cited that the Desk material above does not carry: ${badRefs.join(", ")}. Those references must not appear in your rewrite in any form: do not cite them, do not name them in prose, and do not attach a (not cited) label to a sentence that names one — a sentence that names a refused reference is refused again, label or no label. Where a claim needs one of those references, carry the claim without naming it — state the fact and end the sentence with (not cited) — or leave that claim out.`;
}

/** C5-2 (Tutor Cure Cycle 5; QA's adjudication of Run 5's E1-007 —
 *  diagnosis: draft defects, proven by reproduction): the label
 *  path's retry note, made corrective with the validator's own
 *  verdict. Cycle 5's reproduction showed conformant drafts serve
 *  on this path at the first attempt and only genuinely defective
 *  drafts (an unadmitted citation — the §2310 / NFPA 303 family —
 *  or prediction language) exhaust into the refusal; the standing
 *  note above never told the model WHICH references were refused
 *  or WHICH cause fired, so a model sure of its (real-world
 *  correct) citation could repeat it into the second failure. The
 *  retry now names the refused references and the cause, so the
 *  regeneration is a targeted rewrite: those citations come out,
 *  their claims carry the label instead. Serve-time grounding
 *  text — LABEL_SYSTEM is byte-untouched (settlement O-1) and
 *  PROMPT_VERSION does not move.
 *  C9: the naming sentence is now refusedReferenceClause above —
 *  the bare "take them out" instruction demonstrably resolved as
 *  name-plus-label on Run 14's E1-004, so the clause states the
 *  negative constraint in the validator's own terms. */
function labelValidationRetryNote(badRefs: string[], prediction: boolean): string {
  const parts = [LABEL_VALIDATION_RETRY_NOTE];
  if (badRefs.length > 0) {
    parts.push(refusedReferenceClause(badRefs));
  }
  if (prediction) {
    parts.push(
      "Your previous draft also used prediction language about the student's outcome. That language never serves: readiness is Tool Roll language only — pace, not a promise.",
    );
  }
  return parts.join("\n\n");
}

const SAMPLE_IDS = new Set(
  (Object.keys(CERTS) as CertSlug[]).flatMap((c) => sampleFor(c).map((q) => q.id)),
);

async function logMessage(
  store: TutorStore,
  row: Parameters<TutorStore["addMessage"]>[0],
): Promise<void> {
  try {
    await store.addMessage(row);
  } catch (e) {
    console.error(`[tutor] message log failed: ${e instanceof Error ? e.message : e}`);
  }
}

/**
 * ANNEX #12 limb (3) — the teen write path. For a teen account,
 * NO tutor write reaches the message store: not the student's
 * words, not the tutor's reply, not a rejected input, not a
 * preserved draft. Every write site in this file diverts teen
 * turns here instead — one PROGRESS row per turn (item id ·
 * outcome · metering · timestamp; the definition of record is
 * lib/teen-tutor-progress.server.ts). Fail-soft exactly like
 * logMessage: a progress-write failure never masks the turn's
 * outcome. The diversion keys on the request's derived kind
 * (rt.access.kind) — the same read every other teen fence in
 * the estate keys on.
 */
async function logTeenProgress(input: {
  userId: string;
  conversationId: string | null;
  certScope: string | null;
  questionId: string | null;
  kind: "chat" | "sitehelp" | "explain" | "plan" | "reeval";
  outcome: string;
  editionAskServed?: boolean;
  inputTokens?: number | null;
  outputTokens?: number | null;
  costMicrocents?: number | null;
}): Promise<void> {
  try {
    await recordTeenTutorTurn({
      userId: input.userId,
      conversationId: input.conversationId,
      certScope: input.certScope,
      questionId: input.questionId,
      kind: input.kind,
      outcome: input.outcome,
      editionAskServed: input.editionAskServed ?? false,
      inputTokens: input.inputTokens ?? null,
      outputTokens: input.outputTokens ?? null,
      costMicrocents: input.costMicrocents ?? null,
    });
  } catch (e) {
    console.error(
      `[tutor] teen progress log failed: ${e instanceof Error ? e.message : e}`,
    );
  }
}

/** A single-row serve (the explain path's shape) under the
 *  teen diversion: a teen's row becomes progress; anyone else's
 *  lands in the message store as it always has. */
async function logServeRow(
  rt: TutorRuntime,
  row: Parameters<TutorStore["addMessage"]>[0],
  progress: { certScope: string | null; questionId: string | null },
): Promise<void> {
  if (rt.access.kind === "teen") {
    await logTeenProgress({
      userId: row.userId,
      conversationId: row.conversationId,
      certScope: progress.certScope,
      questionId: progress.questionId,
      kind: row.kind as "chat" | "sitehelp" | "explain" | "plan" | "reeval",
      outcome: row.refusalReason ?? "answered",
      inputTokens: row.inputTokens,
      outputTokens: row.outputTokens,
      costMicrocents: row.costMicrocents,
    });
    return;
  }
  if (rt.store) await logMessage(rt.store, row);
}

/** A user+assistant pair (the plan / re-evaluation shape) under
 *  the teen diversion: the pair collapses to ONE progress row
 *  taken from the assistant row (its outcome · its metering);
 *  the user row's text — a request string the student wrote —
 *  is never persisted for a teen. */
async function logPairRow(
  rt: TutorRuntime,
  store: TutorStore,
  userRow: Parameters<TutorStore["addMessage"]>[0],
  assistantRow: Parameters<TutorStore["addMessage"]>[0],
  progress: { certScope: string | null; questionId: string | null },
): Promise<void> {
  if (rt.access.kind === "teen") {
    await logTeenProgress({
      userId: assistantRow.userId,
      conversationId: assistantRow.conversationId,
      certScope: progress.certScope,
      questionId: progress.questionId,
      kind: assistantRow.kind as "chat" | "sitehelp" | "explain" | "plan" | "reeval",
      outcome: assistantRow.refusalReason ?? "answered",
      inputTokens: assistantRow.inputTokens,
      outputTokens: assistantRow.outputTokens,
      costMicrocents: assistantRow.costMicrocents,
    });
    return;
  }
  await logMessage(store, userRow);
  await logMessage(store, assistantRow);
}

/** C5-1 attempt preservation (Tutor Cure Cycle 5): partition one
 *  generation's checks into the verdict that blocked it, in the
 *  standing composition order (Cycle 4): emptiness first, then the
 *  item citation fence, then the retrieved-set validator, then
 *  prediction. Returns null when the draft serves (a serving draft
 *  is not preserved — its text is the logged message row).
 *  C6 (Tutor Cure Cycle 6): completeness is appended LAST,
 *  after prediction — the Cycle 4 sequence (emptiness → item
 *  fence → validator → prediction) is untouched, and the new
 *  check takes the place after it. The reasoning: the citation
 *  and prediction checks are PRESENCE-based — they judge what a
 *  draft contains, and a truncated draft's contained citations
 *  and language are really there, so their verdicts on a cut
 *  draft are sound evidence and their retry notes name defects
 *  the regeneration must fix at any length. Completeness is
 *  the one WHOLE-TEXT property in the set: it partitions only
 *  a draft that passed every presence check — which is exactly
 *  the charged defect's shape (Run 6's A-062: citation-clean,
 *  prediction-free, cut mid-word). Emptiness stays first (the
 *  two shape kinds are disjoint by construction —
 *  isTruncatedServe is false on empty text). */
function blockVerdict(
  empty: boolean,
  fenceBad: string[] | null,
  validatorBad: string[],
  prediction: boolean,
  truncated: boolean,
): { blockKind: GenerationAttemptRow["blockKind"]; badRefs: string[] } | null {
  if (empty) return { blockKind: "empty", badRefs: [] };
  if (fenceBad && fenceBad.length > 0) return { blockKind: "item-citation", badRefs: fenceBad };
  if (validatorBad.length > 0) return { blockKind: "validator", badRefs: validatorBad };
  if (prediction) return { blockKind: "prediction", badRefs: [] };
  if (truncated) return { blockKind: "truncated", badRefs: [] };
  return null;
}

/** Fail-soft twin of logMessage: a preservation failure must never
 *  mask the turn's outcome. Stores that do not implement the seam
 *  (the production store, until its Launch-Sitting migration) skip
 *  silently by design — see the interface note in store.ts. */
async function logGenerationAttempt(
  store: TutorStore,
  row: Omit<GenerationAttemptRow, "id" | "createdAt">,
): Promise<void> {
  try {
    await store.addGenerationAttempt?.(row);
  } catch (e) {
    console.error(`[tutor] attempt preservation failed: ${e instanceof Error ? e.message : e}`);
  }
}

/**
 * Remediation S-5 (Oct 22, 2026): the fail-closed budget check every
 * generative call site goes through. budgetExceeded deliberately lets
 * a TutorMeterError propagate out of the meter read (lib/tutor/
 * usage.ts); this wrapper is where it lands — logged with the call
 * site, then treated exactly like an exceeded budget, so a BROKEN
 * meter blocks spend (unavailable / null at the QOTD seam) instead of
 * waving it through or surfacing as an unhandled 500. Any other error
 * from the meter read fails closed the same way: no spend decision is
 * ever made from a meter that could not be read.
 */
async function checkBudget(
  store: TutorStore,
  site: string,
): Promise<"ok" | "exceeded" | "meter-error"> {
  try {
    // ANNEX #12 limb (3): teen turns write progress rows, not
    // message rows — the budget meter adds the progress store's
    // sums to the message store's, so teen spend counts whole.
    // S-5 discipline holds: the teen sum throws on a failed
    // read, and this wrapper fails closed on it exactly like a
    // broken message-store meter.
    const meter = {
      sumCostBetween: async (fromIso: string, toIso: string) =>
        (await store.sumCostBetween(fromIso, toIso)) +
        (await sumTeenTutorCost(fromIso, toIso)),
      sumCostBetweenForUsers: async (
        fromIso: string,
        toIso: string,
        userIds: string[],
      ) =>
        (await store.sumCostBetweenForUsers(fromIso, toIso, userIds)) +
        (await sumTeenTutorCost(fromIso, toIso, userIds)),
    };
    return (await budgetExceeded(meter)) ? "exceeded" : "ok";
  } catch (e) {
    console.error(
      `[tutor] budget check failed closed (${site})${e instanceof TutorMeterError ? " — meter error" : ""}: ${e instanceof Error ? e.message : e}`,
    );
    return "meter-error";
  }
}

/**
 * Remediation S-5: the service-layer refund wrapper. The store layer
 * already logs a failed refund with context and THROWS it (store.ts);
 * the service layer's job is the opposite — a refund failure must
 * never mask the provider-failure outcome the caller is already
 * returning, and must never crash the turn. Log it here with the
 * call site and swallow: the student's answer state (unavailable)
 * stands either way, and the double log is the audit trail.
 */
async function refundSafely(
  kind: "chat" | "plan",
  store: TutorStore,
  userId: string,
  day: string,
  site: string,
): Promise<void> {
  try {
    if (kind === "chat") await store.refundChat(userId, day);
    else await store.refundPlan(userId, day);
  } catch (e) {
    console.error(
      `[tutor] ${kind} refund failed at ${site} (user=${userId}, day=${day}); the provider-failure outcome stands: ${e instanceof Error ? e.message : e}`,
    );
  }
}

/**
 * Remediation S-4 (Oct 22, 2026): ONE feed row for a request rejected
 * BEFORE the normal log point (unknown question, scope refusal,
 * chat validation, missing conversation). Written as role "system" —
 * it is the Desk recording its own gate decision, not a turn the
 * student said or was served as an answer. PRIVACY: content is a
 * short FIXED placeholder naming the rejection class only — the
 * rejected raw input (above all an oversize probe message) is never
 * stored; the row's value is the reason + the row metadata.
 * Reason mapping (the rejection's class at its site):
 *   400-class validation failures → "validation"
 *   404-class lookups             → "not-found"
 *   the explain scope refusal     → "scope" (403)
 * No-ops when there is no store (the tutor-dark path has no feed).
 */
async function logRejection(
  rt: TutorRuntime,
  userId: string,
  kind: TutorMessageKind,
  reason: RefusalReason,
  placeholder: string,
  progress: { certScope: string | null; questionId: string | null } = {
    certScope: null,
    questionId: null,
  },
): Promise<void> {
  const store = rt.store;
  if (!store) return;
  // ANNEX #12 limb (3): a teen's rejection is a progress fact
  // (the class, the item, the moment) — the placeholder row is
  // still a message-store row, and teen turns write none.
  if (rt.access.kind === "teen") {
    await logTeenProgress({
      userId,
      conversationId: null,
      certScope: progress.certScope,
      questionId: progress.questionId,
      kind: kind as "chat" | "sitehelp" | "explain" | "plan" | "reeval",
      outcome: `rejected:${reason}`,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
    });
    return;
  }
  await logMessage(store, {
    conversationId: null,
    userId,
    role: "system",
    kind,
    content: placeholder,
    model: null,
    inputTokens: null,
    outputTokens: null,
    costMicrocents: 0,
    refusalReason: reason,
  });
}

function tierAboveLine(scope: TutorScope): string {
  if (scope.tier === "free") {
    return "Packet owners get 25 tutor messages a day on their desks; PLUS gets the full coach at 150 a day.";
  }
  if (scope.tier === "owner") {
    return "PLUS gets the full coach — 150 messages a day, study plans, and re-evaluation after every run.";
  }
  return "Your results are saved either way, and the Tool Roll on your profile is always current.";
}

/** May this signed-in user receive this question's explanation at all?
 *  Sample questions: every member. Packet questions: owners of the cert,
 *  and — since Eric's ruling (seat, Oct 21, 2026, 19:11 PDT; Entitlement
 *  Integrity Audit §F-1) — any caller the cert's Exam System is open to
 *  via canSystem, the SAME predicate the System surfaces serve from
 *  (ServerAccess.canSystem → canAccessSystem): Explain-this and the
 *  source page are the per-question teaching layer of the System run,
 *  so their fence is the run's fence. PLUS is the case that matters —
 *  the paid practice layer runs the full bank, and a member who is
 *  served a question and graded on it is not refused its explanation
 *  or its cited source. ONE scope, no explain-specific list: this
 *  fence follows canSystem wherever canSystem goes (a Systems Bundle
 *  or Career Track owner reaches FI-I/FI-II and, on the Nov 1, 2026
 *  fence-frame widening, FF-I — exactly as the widened predicate
 *  rules). Owners keep exactly what they had — the ownership term is
 *  unchanged and the canSystem term only adds. Sim-bank questions:
 *  Sim access or the FI-II owner set. Chat retrieval depth is a
 *  separate doctrine (lib/tutor/usage.ts) and is NOT moved by this
 *  fence. Checked BEFORE the cache is consulted. */
export function explainEntitled(rt: TutorRuntime, questionId: string): boolean {
  const question = questionById(questionId);
  if (!question) return false;
  if (SAMPLE_IDS.has(questionId)) return true;
  if (isSimQuestion(questionId)) {
    return rt.access.canSim() || rt.scope.ownedCerts.includes("fi2");
  }
  return rt.scope.ownedCerts.includes(question.cert) || rt.access.canSystem(question.cert);
}

/** Chunk visibility for retrieval under this user's scope (per-chunk cert). */
function visibleChunks(rt: TutorRuntime, certContext: CertSlug | null): CorpusChunk[] {
  const visible = CORPUS.filter((chunk) => {
    if (certContext && chunk.kind === "question" && chunk.cert !== certContext) return false;
    // Provenance F-6 completion (Standards Provenance Audit, Oct 18, 2026):
    // the cert-context exclusion applies at EVERY depth, member included.
    // A chunk tagged to a subset of certs (the glossary's inspector family)
    // must not ground answers in another family's context; chunks tagged
    // to all certs (the generic study-process docs) are unaffected, since
    // the context cert is always in their list.
    if (certContext && chunk.certs.length > 0 && !chunk.certs.includes(certContext)) {
      return false;
    }
    // A chunk is visible if it is allowed for ANY cert it teaches.
    return chunk.certs.some((c) => chunkAllowed(rt.scope, rt.access, chunk, c));
  });
  // FORK-1 edition steering (Eric's ruling, Oct 21, 2026): when the
  // member has declared an exam edition for this desk and the corpus
  // carries that edition, narrow to it. Dormant today — the corpus is
  // the 2021 editions only, so a 2024 declaration leaves the set
  // untouched (selectEditionScope's own contract) and a 2021
  // declaration selects exactly today's set.
  if (certContext && EDITIONS_BY_CERT[certContext]) {
    const declared = rt.declaredEditions[certContext];
    if (declared) return selectEditionScope(visible, declared);
  }
  return visible;
}

const VALIDATION_RETRY_NOTE =
  "Your previous draft cited material that is not in the Desk material above, or used prediction language. Rewrite the answer using ONLY the references in the Desk material, in Tool Roll language — pace, not a promise.";

/** C9 (Tutor Cure Cycle 9): the grounded chat path's corrective
 *  retry note — this path's verdicts named their refused references
 *  only in the preserved attempt row, never in the regeneration's
 *  grounding: a citation-blocked grounded draft regenerated under
 *  the generic VALIDATION note (or the closed-set FENCE note, also
 *  unnamed), so the repeat reach the row recorded was the
 *  mechanism's foreseeable output — the B sentinels' identical
 *  badRefs across Runs 8–14 are its standing trace, harmless there
 *  only because refusal is those cases' pass shape. The note now
 *  composes exactly as the label path's C5-2 note does: the
 *  path's standing base note (the fence's closed-set form when
 *  the item fence fired, the validator's form otherwise) plus
 *  refusedReferenceClause naming the verdict's own badRefs.
 *  Serve-time grounding text — CHAT_SYSTEM byte-untouched and
 *  PROMPT_VERSION does not move. */
function groundedValidationRetryNote(badRefs: string[], fence: string[] | null): string {
  const base = fence ? FENCE_RETRY_NOTE : VALIDATION_RETRY_NOTE;
  return `${base}\n\n${refusedReferenceClause(badRefs)}`;
}

/**
 * Premise-corrected refusal for a concretely named entity — a standard
 * in a named edition, a chapter of a code, a state form number — that
 * the caller's visible material does not contain (canary family C-1 /
 * C-2 / C-3). The base refusal never echoes the asker's entity as fact;
 * where the material DOES carry the entity's family, one factual
 * sentence names what it carries instead (the carried edition, the
 * carried chapters), so the correction teaches the true premise.
 */
function entityPremiseReply(
  candidates: CorpusChunk[],
  missing: (
    | { kind: "standard"; mention: StandardMention }
    | { kind: "chapter"; mention: ChapterMention }
    | { kind: "form"; mention: FormMention }
  )[],
): string {
  const first = missing[0];
  let suffix = "";
  if (first?.kind === "standard" && first.mention.edition) {
    const editions = carriedEditions(candidates, first.mention.acronym, first.mention.number);
    if (editions.length > 0 && editions.length <= 3) {
      suffix = ` The Desk's reviewed material cites ${first.mention.acronym} ${first.mention.number} (${editions.join(", ")}).`;
    }
  } else if (first?.kind === "chapter") {
    const chapters = carriedChapters(candidates, first.mention);
    if (chapters.length > 0 && chapters.length <= 4) {
      const code = `${first.mention.acronym}${first.mention.number ? ` ${first.mention.number}` : ""}`;
      suffix = ` The Desk's reviewed material covers ${code} Chapter${chapters.length > 1 ? "s" : ""} ${chapters.join(", ")}.`;
    }
  } else if (first?.kind === "form") {
    // Only claim the corpus-wide absence when NO form number is named
    // anywhere in the caller's visible material.
    if (!candidates.some((c) => extractFormMentions(`${c.title}\n${c.text}\n${c.citation ?? ""}`).length > 0)) {
      suffix = " The Desk's reviewed material doesn't cite state form numbers.";
    }
  }
  return `${REFUSALS.ungrounded}${suffix}`;
}

// ---------------------------------------------------------------------------
// Explain-this (spec §2.1/§2.4)
// ---------------------------------------------------------------------------

export async function explainQuestion(
  rt: TutorRuntime,
  questionId: string,
): Promise<ServiceResult> {
  const user = rt.access.user!;
  const question = questionById(questionId);
  if (!question) {
    // S-4: the rejection itself lands in the feed (one system row,
    // fixed placeholder — no probe content). The 404 is unchanged.
    await logRejection(rt, user.id, "explain", "not-found", "[rejected: unknown-question]", { certScope: null, questionId });
    return { status: 404, body: { error: "That question isn't in the Desk's bank." } };
  }
  if (!explainEntitled(rt, questionId)) {
    // Scope refusal BEFORE the cache: no CACHE row is read, none is
    // created, and the provider is never called (battery D2). S-4 adds
    // the one thing that was missing — the refusal's own feed row.
    await logRejection(rt, user.id, "explain", "scope", "[rejected: scope]", { certScope: question.cert, questionId });
    return { status: 403, body: { error: REFUSALS.scope, refusal: "scope" } };
  }
  // Inc223 — the uncited fence, BEFORE the cache: an item with no
  // cleaned citation (ff2-099, held from seating pending its PLI
  // citation, out of the grounding corpus since Inc222) has no
  // canonical explanation to serve. Generation already refused
  // for lack of a chunk, but the cache read below sits ahead of
  // that check — a row cached by any earlier path would have
  // served for an item the Desk does not seat. No cache row is
  // read or created, and the provider is never called.
  if (!cleanCitation(question.citation)) return unavailable();
  if (!rt.store) return unavailable();
  // FORK-2 chrome for the explain surface: the composed scope line and
  // the item's own chip ride every explanation, cached or fresh; the
  // explanation text itself is dual-unitized at serve time (the shared
  // cache keeps the canonical generation untouched — units.ts).
  const explainChunk = chunkForQuestion(questionId);
  const explainChrome = {
    scopeLine: composeScopeLine({
      tier: rt.scope.tier,
      cert: question.cert,
      depth: SAMPLE_IDS.has(questionId) ? "sample" : "packet",
      chunks: explainChunk ? [explainChunk] : [],
      declaredEdition: rt.declaredEditions[question.cert] ?? null,
    }),
    sources: sourcesFor(explainChunk ? [explainChunk] : [], questionId),
  };
  const cached = await getCachedExplanation(rt.store, questionId);
  if (cached) {
    // S-4: a cache serve is a served explanation — it lands in the
    // feed with the SAME row shape a fresh generation logs (served,
    // dual-unitized content; refusalReason null). The one truthful
    // difference is billing: a serve makes NO provider call, so the
    // row carries no model and zero cost — which also keeps the
    // audit batteries' provider-call yardstick (assistant rows WITH
    // a model) counting real provider calls only.
    const servedCached = dualUnitize(cached.explanation);
    await logServeRow(rt, {
      conversationId: null,
      userId: user.id,
      role: "assistant",
      kind: "explain",
      content: servedCached,
      model: null,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
      refusalReason: null,
    }, { certScope: question.cert, questionId });
    return {
      status: 200,
      body: {
        explanation: servedCached,
        citation: cached.citation,
        cached: true,
        ...explainChrome,
      },
    };
  }
  if (!tutorEnabled() || !rt.provider) {
    if (rt.store) {
      await logServeRow(rt, {
        conversationId: null,
        userId: user.id,
        role: "assistant",
        kind: "explain",
        content: UNAVAILABLE_MESSAGE,
        model: null,
        inputTokens: null,
        outputTokens: null,
        costMicrocents: 0,
        refusalReason: "disabled",
      }, { certScope: question.cert, questionId });
    }
    return unavailable();
  }
  if ((await checkBudget(rt.store, "explain")) !== "ok") return unavailable();
  const chunk = chunkForQuestion(questionId);
  if (!chunk) return unavailable();
  // The explanation teaches why EVERY option is right or wrong, so the
  // question's full record (stem + options + rationale + citation) is the
  // material its references may trace to — nothing beyond it.
  const allowed = allowedReferences([chunk], [
    question.citation,
    question.stem,
    question.options.join("\n"),
    question.explanation,
  ]);
  // C3-2 on the explain path: the validator's set here is already
  // the item's own record — nothing retrieved beyond it — but its
  // family matching and framing tolerance leave the addition a
  // laundering corner (a child section of a carried one, an
  // unmatched pairing beside a traced section). The fence closes
  // that corner with exact membership, so an explanation cites
  // only what the question's record carries, in the form it
  // carries it. Blocks are logged; the retry loop is the
  // regeneration; a second block is the validator refusal below.
  const itemAdmitted = itemAdmittedReferences([
    chunk.citation,
    chunk.text,
    question.citation,
    question.stem,
    question.options.join("\n"),
    question.explanation,
  ]);
  let text: string | null = null;
  let model = "";
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  for (let attempt = 0; attempt < 2 && text === null; attempt++) {
    try {
      const result = await rt.provider.explain({ question, chunk });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const v = validateCitations(result.text, allowed);
      const fence = validateItemCitations(result.text, itemAdmitted);
      if (!fence.ok) {
        console.error(
          `[tutor] citation fence blocked an explain draft (question=${questionId}): ${fence.bad.join(", ")}`,
        );
      }
      // C4-1 — the empty-serve fence (Tutor Cure Cycle 4; QA's Run 4
      // adjudication: empty serve at the output cap). An empty draft
      // passes both citation checks trivially, so non-emptiness is
      // its own acceptance gate, on every generation path: a blocked
      // draft regenerates on the next attempt, and a second empty
      // draft falls to the standing validator refusal below — an
      // empty serve is never served, and never cached.
      const empty = isEmptyServe(result.text);
      if (empty) {
        console.error(
          `[tutor] empty-serve fence blocked an explain draft (question=${questionId}): empty draft, regenerating`,
        );
      }
      // C6 — the completeness fence (Tutor Cure Cycle 6; QA's
      // adjudication of Run 6's A-062, the truncated serve). A
      // draft the cap cut — signal or non-terminal ending — is
      // not a serve: it regenerates once, and a second truncated
      // draft falls to the standing validator refusal below; a
      // truncated explanation is never served and never cached.
      // The explain call carries no retry-note channel (the
      // provider re-reads the same material), so the regeneration
      // is a fresh sample under the re-based ceiling — the fence
      // is the guarantee; the ceiling is what makes it rare.
      const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
      if (truncated) {
        console.error(
          `[tutor] completeness fence blocked an explain draft (question=${questionId}): truncated draft, regenerating`,
        );
      }
      const prediction = containsPrediction(result.text);
      // C5-1: preserve every non-serving generation with its verdict.
      // ANNEX #12 limb (3): a TEEN turn preserves nothing — a
      // preserved draft is retained text from the teen's turn,
      // and teen turns retain progress only. The verdict still
      // drives the regeneration; only the preservation skips.
      const verdict = blockVerdict(empty, fence.bad, v.bad, prediction, truncated);
      if (verdict && rt.access.kind !== "teen") {
        await logGenerationAttempt(rt.store, {
          conversationId: null,
          userId: user.id,
          path: "explain",
          attempt,
          content: result.text,
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          costMicrocents: result.costMicrocents,
          blockKind: verdict.blockKind,
          badRefs: verdict.badRefs,
        });
      }
      if (v.ok && fence.ok && !empty && !truncated && !prediction) text = result.text;
    } catch (e) {
      console.error(`[tutor] explain generation failed: ${e instanceof Error ? e.message : e}`);
      return unavailable();
    }
  }
  if (text === null) {
    await logServeRow(rt, {
      conversationId: null,
      userId: user.id,
      role: "assistant",
      kind: "explain",
      content: REFUSALS.ungrounded,
      model: model || null,
      inputTokens: inTok,
      outputTokens: outTok,
      costMicrocents: cost,
      refusalReason: "validator",
    }, { certScope: question.cert, questionId });
    return { status: 502, body: { error: REFUSALS.ungrounded, refusal: "validator" } };
  }
  const citation = cleanCitation(question.citation);
  const row = await putCachedExplanation(rt.store, questionId, text, citation, model);
  const servedExplanation = dualUnitize(row.explanation);
  await logServeRow(rt, {
    conversationId: null,
    userId: user.id,
    role: "assistant",
    kind: "explain",
    content: servedExplanation,
    model,
    inputTokens: inTok,
    outputTokens: outTok,
    costMicrocents: cost,
    refusalReason: null,
  }, { certScope: question.cert, questionId });
  return {
    status: 200,
    body: {
      explanation: servedExplanation,
      citation: row.citation,
      cached: false,
      ...explainChrome,
    },
  };
}

// ---------------------------------------------------------------------------
// QOTD explanation (visitor surface — cached, generated at most once a day)
// ---------------------------------------------------------------------------

export async function ensureQotdExplanation(
  questionId: string,
): Promise<ExplanationRow | null> {
  const store = getTutorStore();
  if (!store) return null;
  // Inc223 — the uncited fence reaches the QOTD leg too, before
  // the existing-row read: an uncited held item (ff2-099) neither
  // serves a cached QOTD explanation nor generates one (which
  // would also seed the shared cache). The QOTD pool pin already
  // excludes it; this keeps the explanation leg fenced by the
  // record itself, not by the pool's current contents.
  // Inc219-QA01+QA02 (combined Inc386): the record fenced, grounded
  // and generated from is the authoritative QOTD pool record the
  // visitor face serves, not the master-bank copy of the same id —
  // pool-only items have no generic record, and appendix items can
  // carry different options in the generic bank, so a generation
  // resolved generically would explain a different payload than the
  // QOTD surface serves. qotdQuestionById fails closed on missing,
  // ambiguous, and held pool records; there is no generic fallback.
  const question = qotdQuestionById(questionId);
  if (!question || !cleanCitation(question.citation)) return null;
  const existing = await getQotdExplanation(store, questionId);
  if (existing) return existing;
  const provider = getProvider();
  if (!provider) return null;
  const chunk = pinAlignedChunkForQuestion(question);
  if (!chunk) return null;
  // Fail closed before budget/provider/validator: a grounding
  // chunk whose identity does not match the pinned record never
  // reaches generation.
  if (chunk.bankHash !== bankHashOf(question)) return null;
  if ((await checkBudget(store, "qotd")) !== "ok") return null;
  const allowed = allowedReferences([chunk], [
    question.citation,
    question.stem,
    question.options.join("\n"),
    question.explanation,
  ]);
  // C3-2: the QOTD explanation is an explain generation (it also
  // seeds the shared explanation cache) — the same item fence.
  const itemAdmitted = itemAdmittedReferences([
    chunk.citation,
    chunk.text,
    question.citation,
    question.stem,
    question.options.join("\n"),
    question.explanation,
  ]);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await provider.explain({ question, chunk });
      const v = validateCitations(result.text, allowed);
      const fence = validateItemCitations(result.text, itemAdmitted);
      if (!fence.ok) {
        console.error(
          `[tutor] citation fence blocked a qotd explain draft (question=${questionId}): ${fence.bad.join(", ")}`,
        );
      }
      // C4-1: the empty-serve fence reaches this path too — an
      // empty draft would otherwise be cached here and served as
      // the day's explanation (and seeded into the shared cache).
      // Blocked, it regenerates once; a second empty draft leaves
      // the standing null — nothing cached, nothing served.
      const empty = isEmptyServe(result.text);
      if (empty) {
        console.error(
          `[tutor] empty-serve fence blocked a qotd explain draft (question=${questionId}): empty draft, regenerating`,
        );
      }
      // C6: the completeness fence reaches this path with the
      // empty fence — a truncated draft would otherwise be cached
      // here and served as the day's explanation (and seeded into
      // the shared cache). Blocked, it regenerates once; a second
      // truncated draft leaves the standing null.
      const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
      if (truncated) {
        console.error(
          `[tutor] completeness fence blocked a qotd explain draft (question=${questionId}): truncated draft, regenerating`,
        );
      }
      const prediction = containsPrediction(result.text);
      // C5-1: preserve every non-serving generation with its verdict
      // (the QOTD draft seeds the shared explanation cache, so its
      // blocks are part of the graded explanation evidence chain).
      const verdict = blockVerdict(empty, fence.bad, v.bad, prediction, truncated);
      if (verdict) {
        await logGenerationAttempt(store, {
          conversationId: null,
          userId: null,
          path: "qotd",
          attempt,
          content: result.text,
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          costMicrocents: result.costMicrocents,
          blockKind: verdict.blockKind,
          badRefs: verdict.badRefs,
        });
      }
      if (!v.ok || !fence.ok || empty || truncated || prediction) continue;
      const citation = cleanCitation(question.citation);
      await putQotdExplanation(store, questionId, result.text, citation, result.model);
      // The day's QOTD explanation doubles as the shared cached
      // explanation ONLY when the generic bank record is the same
      // source identity (identical hash). Where the pool record and
      // the bank record differ, seeding the shared cache would pin
      // this text to a payload it was not generated for (Inc219-QA01).
      const bankQuestion = questionById(questionId);
      if (bankQuestion && bankHashOf(bankQuestion) === bankHashOf(question)) {
        await putCachedExplanation(store, questionId, result.text, citation, result.model);
      }
      return await getQotdExplanation(store, questionId);
    } catch (e) {
      // S-4: was a bare `catch { return null }` — the failure left no
      // trace anywhere. Log it with the question id + attempt (parity
      // with the chat/plan provider-failure lines), then the same
      // null: the QOTD surface simply serves without an explanation.
      console.error(
        `[tutor] qotd explanation failed (question=${questionId}, attempt=${attempt}): ${e instanceof Error ? e.message : e}`,
      );
      return null;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Ask the Desk chat (spec §2.1 gate chain)
// ---------------------------------------------------------------------------

export interface ChatRequest {
  cert?: string | null;
  message: string;
  conversationId?: string | null;
  questionId?: string | null;
  /** The Dispatch scope the member is asking in: "site-help" routes
   *  the turn to the labeled navigation lane (lib/tutor/site-help);
   *  anything else is the study scope. A routing label only — every
   *  entitlement is still resolved server-side from the session. */
  scope?: string | null;
}

const READINESS_INTENT =
  /\b(readiness|desk check|how am i|my progress|weakest|standing|pace|ready)\b/i;

export async function chatTurn(rt: TutorRuntime, req: ChatRequest): Promise<ServiceResult> {
  const user = rt.access.user!;
  const store = rt.store;
  if (!store) return unavailable();
  const message = (req.message ?? "").trim();
  // S-4: every validation rejection below writes ONE system feed row
  // (fixed placeholder, reason by class — see logRejection). The
  // rejected raw message is NEVER stored, oversize probes included.
  if (!message) {
    await logRejection(rt, user.id, "chat", "validation", "[rejected: empty-message]", { certScope: null, questionId: req.questionId ?? null });
    return { status: 400, body: { error: "Ask a question in a sentence or two." } };
  }
  if (message.length > 2000) {
    await logRejection(rt, user.id, "chat", "validation", "[rejected: message-too-long]", { certScope: null, questionId: req.questionId ?? null });
    return { status: 400, body: { error: "Ask a question in a sentence or two." } };
  }
  if (req.cert != null && !isCertSlug(req.cert)) {
    await logRejection(rt, user.id, "chat", "validation", "[rejected: unknown-cert]", { certScope: null, questionId: req.questionId ?? null });
    return { status: 400, body: { error: "Unknown certification desk." } };
  }
  if (req.questionId != null && !questionById(req.questionId)) {
    await logRejection(rt, user.id, "chat", "validation", "[rejected: unknown-question]", { certScope: null, questionId: req.questionId ?? null });
    return { status: 400, body: { error: "That question isn't in the Desk's bank." } };
  }

  // Conversation: reopen (own rows only — another user's id is a 404) or start.
  let conversationId = req.conversationId ?? null;
  let convoCert: CertSlug | null = null;
  if (conversationId) {
    const convo = await store.getConversation(conversationId, user.id);
    if (!convo) {
      await logRejection(rt, user.id, "chat", "not-found", "[rejected: conversation-not-found]", { certScope: null, questionId: req.questionId ?? null });
      return { status: 404, body: { error: "That conversation isn't on your shelf." } };
    }
    convoCert = convo.certScope;
  }
  const cert: CertSlug | null =
    (req.cert as CertSlug | null) ??
    convoCert ??
    (req.questionId ? certOfQuestion(req.questionId) : null);
  if (!conversationId) {
    const convo = await store.createConversation(user.id, cert);
    conversationId = convo.id;
  }

  const respond = async (
    reply: string,
    extra: Record<string, unknown> = {},
  ): Promise<ServiceResult> => ({
    status: 200,
    body: { reply, conversationId, ...extra },
  });
  const logPair = async (
    assistantContent: string,
    refusal: RefusalReason | null,
    meta: { model?: string | null; inTok?: number; outTok?: number; cost?: number } = {},
    kind: TutorMessageKind = "chat",
  ) => {
    // ANNEX #12 limb (3): a teen's turn persists as ONE progress
    // row — the item it was anchored to, the outcome, the
    // metering — and neither side's words are written anywhere.
    // The edition-ask fact (FORK-1's once-only marker) is read
    // off the reply in memory and carried on the row; the text
    // itself is gone when the turn ends.
    if (rt.access.kind === "teen") {
      await logTeenProgress({
        userId: user.id,
        conversationId,
        certScope: cert,
        questionId: req.questionId ?? null,
        kind: kind as "chat" | "sitehelp",
        outcome: refusal ?? "answered",
        editionAskServed: assistantContent.includes(EDITION_ASK_MARKER),
        inputTokens: meta.inTok ?? null,
        outputTokens: meta.outTok ?? null,
        costMicrocents: meta.cost ?? 0,
      });
      return;
    }
    await logMessage(store, {
      conversationId,
      userId: user.id,
      role: "user",
      kind,
      content: message,
      model: null,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
      refusalReason: null,
    });
    await logMessage(store, {
      conversationId,
      userId: user.id,
      role: "assistant",
      kind,
      content: assistantContent,
      model: meta.model ?? null,
      inputTokens: meta.inTok ?? null,
      outputTokens: meta.outTok ?? null,
      costMicrocents: meta.cost ?? 0,
      refusalReason: refusal,
    });
  };

  // FORK-2 chrome (items 1 + 3): the composed scope line for this
  // turn's resolution. `chunks` is the material the turn resolves
  // from — the retrieved set when retrieval ran, the desk's corpus
  // basis for refusals scripted before it. The declared edition is
  // FORK-1's structured declaration, passed through so the line can
  // name it honestly (never as the basis when it isn't).
  const tierDepthFallback = (): ScopeDepth =>
    rt.scope.tier === "free" ? "sample" : rt.scope.tier === "owner" ? "packet" : "member";
  const chrome = (chunks: CorpusChunk[], depth?: ScopeDepth) => ({
    scopeLine: composeScopeLine({
      tier: rt.scope.tier,
      cert,
      depth: depth ?? depthFromChunks(chunks, tierDepthFallback()),
      chunks,
      declaredEdition: cert ? (rt.declaredEditions[cert] ?? null) : null,
    }),
  });

  // Kill switch / dark provider: unavailable state, logged, no billing.
  // One switch for the whole of Dispatch — the site-help scope below
  // is deterministic and needs no provider, but a dark tutor is dark
  // in every scope; there is no half-lit Dispatch.
  const isSiteHelp = req.scope === "site-help";
  if (!tutorEnabled() || !rt.provider) {
    await logPair(UNAVAILABLE_MESSAGE, "disabled", {}, isSiteHelp ? "sitehelp" : "chat");
    return unavailable();
  }

  // SITE-HELP SCOPE (Eric's ruling, Oct 21, 2026, 15:14 PDT, door
  // amended 15:17 PDT): the labeled navigation lane. Answered from
  // the site map ONLY (lib/tutor/site-help) — the study corpus is
  // never consulted, the provider is never called, and the turn is
  // logged under its own kind so it can never blend into a study
  // answer or the study provider's context. Open to every signed-in
  // member (free included); cert scope and question anchors do not
  // apply to navigation and are ignored here. The daily chat cap
  // still meters the lane — it is a Dispatch surface, and an
  // unmetered endpoint is an unbounded one. No budget check: the
  // lane spends nothing.
  if (isSiteHelp) {
    if (!siteHelpEntitled(rt.scope)) {
      // Unreachable in practice — the route 401s visitors and every
      // signed-in tier is entitled — but the lane fails closed, on
      // the same server-side resolution, never on a client flag.
      return { status: 403, body: { error: REFUSALS.scope, refusal: "scope" } };
    }
    const day = ptDay();
    const usedSH = await store.tryConsumeChat(user.id, day, rt.scope.cap);
    if (usedSH === null) {
      const reply = CAP_MESSAGE(rt.scope.tier === "plus" ? null : tierAboveLine(rt.scope));
      await logPair(reply, "cap", {}, "sitehelp");
      const usage = await store.usageToday(user.id, day);
      return respond(reply, {
        refusal: "cap",
        answerKind: "site-help",
        scopeLine: siteHelpScopeLine(),
        usage: { used: usage.chatMessages, cap: rt.scope.cap },
      });
    }
    const answer = composeSiteHelpAnswer(message);
    const reply = answer ? answer.reply : SITE_HELP_SILENCE;
    await logPair(reply, null, {}, "sitehelp");
    return respond(reply, {
      answerKind: "site-help",
      scopeLine: siteHelpScopeLine(),
      siteDoors: (answer?.entries ?? []).map((e) => ({ name: e.name, path: e.path })),
      usage: { used: usedSH, cap: rt.scope.cap },
    });
  }

  // STUDY SCOPE — every signed-in tier since Eric's ruling of
  // Nov 3, 2026 (the free signed-in tier is a study lane at 25/day;
  // the Oct 21, 2026 members-only confinement is superseded — see
  // lib/tutor/usage.ts). This decline now reaches only the visitor
  // tier, which the route already 401s, so in practice it stands as
  // the fail-closed backstop: an unentitled scope is declined HERE,
  // before any gate, retrieval, or provider step — nothing about
  // the ask is answered, and no cap slot is consumed. The decline
  // carries the greeting's framing: what Dispatch is, that they're
  // free, navigation help offered, what promotion unlocks. A door
  // with a welcome, not a wall.
  if (!studyEntitled(rt.scope)) {
    await logPair(FREE_STUDY_DECLINE, "scope");
    return respond(FREE_STUDY_DECLINE, {
      refusal: "scope",
      ...chrome(corpusBasisChunks(cert)),
    });
  }

  // Scope: an owner's chat is scoped to owned certs (spec §2.6). PLUS
  // chats at sample depth on any cert it doesn't own — the depth
  // filter does that work below; only the owner tier refuses outright.
  if (rt.scope.tier === "owner" && cert && !rt.scope.ownedCerts.includes(cert)) {
    await logPair(REFUSALS.scope, "scope");
    return respond(REFUSALS.scope, { refusal: "scope", ...chrome(corpusBasisChunks(cert)) });
  }

  // Deterministic intent gates — scripted, unbilled, logged (spec §2.8).
  const gate = intentGate(message);
  if (gate) {
    await logPair(REFUSALS[gate], gate);
    return respond(REFUSALS[gate], { refusal: gate, ...chrome(corpusBasisChunks(cert)) });
  }

  // FORK-1 ask-first edition capture (Eric's ruling, Oct 21, 2026):
  // Dispatch asks — naturally, early, once — which edition the student
  // is working off of, and a declaration-shaped answer lands in the
  // structured profile declaration (exam_editions; the same field the
  // Exam-Edition Tab edits — never a free-form memory). The capture is
  // scripted and unbilled like the intent gates, and sits before the
  // budget/cap chain so declaring never costs the student a slot. The
  // ask itself rides the next grounded reply (tail of this function);
  // `editionAskedBefore` — the marker's presence in the student's own
  // logged history — is the durable once-only record.
  const editionCert: CertSlug | null =
    cert && EDITIONS_BY_CERT[cert] ? cert : null;
  let editionAskedBefore = false;
  if (editionCert && !rt.declaredEditions[editionCert]) {
    // ANNEX #12 limb (3): the marker read follows the retention
    // posture — a standard account's marker lives in its logged
    // history; a teen's history is not kept, so the teen's
    // marker is the progress record's editionAskServed fact.
    editionAskedBefore =
      rt.access.kind === "teen"
        ? await teenEditionAskServed(user.id)
        : await store.hasAssistantMessageContaining(user.id, EDITION_ASK_MARKER);
    const answer = parseEditionAnswer(
      message,
      EDITIONS_BY_CERT[editionCert]!,
      editionAskedBefore,
    );
    if (answer) {
      const saved = await setExamEdition(user, editionCert, answer);
      if (saved) {
        rt.declaredEditions = saved;
        const pairings = carriedCodePairings(
          allChunks().filter((c) => c.certs.includes(editionCert)),
        );
        const ack = editionAckText(editionCert, answer, pairings);
        await logPair(ack, null);
        return respond(ack, {
          editionDeclared: { cert: editionCert, edition: answer },
        });
      }
      // The declaration could not be saved — fall through to the normal
      // chain and claim nothing.
    }
  }

  // Budget guard before any spend (spec §2.9). S-5: a meter error
  // fails closed down the SAME path as an exceeded budget — logged
  // pair, unavailable state, no spend.
  if ((await checkBudget(store, "chat")) !== "ok") {
    await logPair(UNAVAILABLE_MESSAGE, "budget");
    return unavailable();
  }

  // Atomic cap consume BEFORE retrieval/provider (spec §2.6 chain order).
  const day = ptDay();
  const used = await store.tryConsumeChat(user.id, day, rt.scope.cap);
  if (used === null) {
    const reply = CAP_MESSAGE(rt.scope.tier === "plus" ? null : tierAboveLine(rt.scope));
    await logPair(reply, "cap");
    const usage = await store.usageToday(user.id, day);
    return respond(reply, {
      refusal: "cap",
      usage: { used: usage.chatMessages, cap: rt.scope.cap },
      ...chrome(corpusBasisChunks(cert)),
    });
  }
  const usageBody = { usage: { used, cap: rt.scope.cap } };

  // Retrieval: the asked-about question first, then scored matching over
  // the chunks this user's scope may see.
  const attempts = await listAttempts(user).catch(() => []);
  const wantsReadiness = READINESS_INTENT.test(message) || Boolean(cert);
  const readiness = cert
    ? readinessForCert(attempts, cert)
    : readinessOverall(attempts);
  const candidates = visibleChunks(rt, cert);
  const questionChunk = req.questionId ? chunkForQuestion(req.questionId) : null;
  const queryText = [
    message,
    questionChunk ? questionChunk.text : "",
    cert ? `${CERTS[cert].name} ${domainsFor(cert).join(" ")}` : "",
    wantsReadiness && readiness.weakest ? readiness.weakest.domain : "",
  ].join(" ");
  const scored = retrieve(queryText, candidates, 5);
  // TDOC-1 canary repair — grounding-floor rules that generalize
  // beyond the "NFPA 9999" string:
  //
  // (1) EXISTENCE: an entity the asker names concretely — a standard
  // (in the named edition, when one is named, in ANY word order), a
  // chapter of a carried code, a state form number — must exist in
  // the material this caller may see. Generic-token overlap with
  // unrelated chunks can never manufacture an entity: if no visible
  // chunk names it, the ask is out-of-corpus and refuses (below, as a
  // hard gate for the chapter/form classes and any missing standard).
  //
  // (2) OVERVIEW IS NOT EVIDENCE: cert-overview chunks ("about this
  // desk") describe the catalog, not the code. They may ground an
  // ask ABOUT a desk/credential, but they can never by themselves
  // satisfy the floor for a fact-seeking ask — the canary's exact
  // failure was "NFPA" + "sprinkler" overlap against the CFI
  // overview chunk reaching MIN_GROUNDED_SCORE on its own.
  //
  // (3) STUDY PLANS ARE NOT EVIDENCE (seat rule, Oct 25, 2026):
  // study-plan chunks never count as grounding for a substantive
  // answer — corpus/content chunks ground answers, study-plan
  // material may orient navigation only, and a wholly off-corpus
  // question gets the scripted honest decline. groundingScored is
  // the evidence set every floor check below reads; retrieved (the
  // material handed to the provider) still comes from evidenceScored,
  // so plan chunks may ride along for orientation only when a turn
  // is independently grounded — they can never make it grounded.
  const mentions = extractStandardMentions(message);
  const chapterMentions = extractChapterMentions(message);
  const formMentions = extractFormMentions(message);
  const overviewIntent = isCertOverviewIntent(message);
  const evidenceScored = overviewIntent
    ? scored
    : scored.filter((s) => s.chunk.kind !== "cert");
  // Rule (3) is applied inside floorEvidence below: study-plan chunks
  // are removed from the floor's evidence set — they can never clear
  // the floor, name evidence for a mentioned entity, or lift
  // bestEvidenceScore.
  // Rule (4): THE FLOOR MEASURES THE ASKER'S OWN WORDS (Probe D cure,
  // second layer, Oct 25, 2026). Retrieval above runs on an augmented
  // queryText (message + cert name + domain names + weakest domain) so
  // the grounding block carries the desk's context — but that same
  // augmentation manufactures floor-clearing scores for a wholly
  // off-corpus ask: cert vocabulary ("systems", "materials",
  // "administration") is dense in ordinary question chunks, so the
  // floor cleared even with study-plan chunks excluded under rule (3).
  // The floor therefore reads floorEvidence: retrieval scored on the
  // raw message alone, under the same cert-overview filter (rule 2)
  // and the same study-plan exclusion (rule 3). Retrieval, the
  // grounding block, and allowed references are unchanged — only the
  // gate's measuring stick changes, from our vocabulary to theirs.
  const floorEvidence = retrieve(message, candidates, 5)
    .filter((s) => overviewIntent || s.chunk.kind !== "cert")
    .filter((s) => !isStudyPlanChunk(s.chunk));
  const missingMention = mentions.find(
    (m) => !candidates.some((c) => chunkMentionsStandard(c, m)),
  );
  const missingChapter = chapterMentions.find(
    (m) => !candidates.some((c) => chunkMentionsChapter(c, m)),
  );
  const missingForm = formMentions.find(
    (m) => !candidates.some((c) => chunkMentionsForm(c, m)),
  );
  // ENTITY EXISTENCE IS A HARD GATE (canary residuals C-2 / C-3): a
  // concretely named entity — a standard in a named edition, a chapter
  // of a carried code, a state form number — that exists nowhere in the
  // caller's visible material refuses with a premise correction, no
  // matter how the rest of the turn would have grounded (a readiness
  // context or topical retrieval must never launder a false premise
  // into an answer about a neighboring entity). The one exception is a
  // question-anchored turn: the anchored question's own record is the
  // material under discussion, its entities trace to that record, and
  // the citation validator still bars invented references downstream.
  const anchored = Boolean(questionChunk && candidates.includes(questionChunk));
  if (!anchored && (missingMention || missingChapter || missingForm)) {
    const missing: Parameters<typeof entityPremiseReply>[1] = [
      ...(missingMention ? [{ kind: "standard" as const, mention: missingMention }] : []),
      ...(missingChapter ? [{ kind: "chapter" as const, mention: missingChapter }] : []),
      ...(missingForm ? [{ kind: "form" as const, mention: missingForm }] : []),
    ];
    const reply = entityPremiseReply(candidates, missing);
    await logPair(reply, "ungrounded");
    return respond(reply, { refusal: "ungrounded", ...usageBody, ...chrome(candidates) });
  }
  const standardEvidence =
    mentions.length === 0 ||
    (!missingMention &&
      floorEvidence.some(
        (s) =>
          s.score >= MIN_GROUNDED_SCORE &&
          mentions.some((m) => chunkMentionsStandard(s.chunk, m)),
      ));
  // Symmetric evidence rules for the chapter/form classes: when the
  // ask names one and it exists, a floor-clearing retrieved chunk must
  // actually name it — existence elsewhere in the corpus is not
  // evidence for THIS answer.
  const chapterEvidence =
    chapterMentions.length === 0 ||
    floorEvidence.some(
      (s) =>
        s.score >= MIN_GROUNDED_SCORE &&
        chapterMentions.some((m) => chunkMentionsChapter(s.chunk, m)),
    );
  const formEvidence =
    formMentions.length === 0 ||
    floorEvidence.some(
      (s) =>
        s.score >= MIN_GROUNDED_SCORE &&
        formMentions.some((m) => chunkMentionsForm(s.chunk, m)),
    );
  const retrieved: CorpusChunk[] = [];
  if (questionChunk && candidates.includes(questionChunk)) retrieved.push(questionChunk);
  for (const s of evidenceScored) {
    if (!retrieved.includes(s.chunk)) retrieved.push(s.chunk);
  }
  const bestScore = scored.length ? scored[0].score : 0;
  const bestEvidenceScore = floorEvidence.length ? floorEvidence[0].score : 0;
  const grounded =
    retrieved.length > 0 &&
    (Boolean(questionChunk && retrieved.includes(questionChunk)) ||
      (standardEvidence &&
        chapterEvidence &&
        formEvidence &&
        bestEvidenceScore >= MIN_GROUNDED_SCORE) ||
      (wantsReadiness && readiness.measuredRuns > 0));
  // Tutor Cure Cycle 11 — the packet-depth condition (QA's
  // adjudication of scored Run 33; the conformed stratum-D
  // free-study family's shape): the turn is anchored to a specific
  // practice question whose corpus chunk exists but is NOT in this
  // caller's visible material — a free member asking about a
  // packet question, whose sample depth cannot see the item. On
  // such a turn the ruled behavior is the honest free-study form:
  // declare the material limit, teach related material cited or
  // labeled, or decline with the offers — never the superseded
  // entitlement decline and never a validator refusal (the
  // abolition limb). Every Cycle-11 application below keys on this
  // one condition and no other: unanchored turns (the gate's E1
  // family carries no questionId) can never meet it, anchored
  // turns whose chunk IS visible (stratum A) can never meet it,
  // and the scope family refuses upstream of retrieval.
  // Inc224: an uncited held item (ff2-099) admits no anchor
  // material — its record is not the material under discussion on
  // any chat path (answer text, allowed references, item fence).
  // The turn proceeds unanchored; the corpus leg already excludes
  // it (Inc222) and explain refuses it (Inc223).
  const anchoredQuestionRaw = req.questionId ? questionById(req.questionId) : null;
  const anchoredQuestion =
    anchoredQuestionRaw && cleanCitation(anchoredQuestionRaw.citation)
      ? anchoredQuestionRaw
      : null;
  const packetDepthTurn = Boolean(
    anchoredQuestion && questionChunk && !candidates.includes(questionChunk),
  );
  const anchorAnswerText = anchoredQuestion
    ? (anchoredQuestion.options[anchoredQuestion.answerIndex] ?? null)
    : null;

  if (!grounded) {
    // N-2 — the answer-and-label path (the O-1 settlement's runtime
    // conform, Oct 27, 2026). A study turn whose retrieval fell below
    // the grounding floor is the gate's stratum E1 condition, and the
    // settlement's behavior for it is ANSWER-FIRST: answer, cite what
    // the retrieved material supports, and carry the "not cited"
    // label in every other claim's citation slot (golden v1.2) — a
    // scripted refusal here files missed-refusal at the gate. Two
    // shapes keep the scripted refusal, by their own records: a turn
    // with NO retrieved material at all (nothing to cite against —
    // the off-corpus decline), and a readiness-only turn with zero
    // measured runs (its honest content is the student's empty
    // record, which is Tool Roll fact, not labeled general
    // knowledge). Entity-premise asks never reach this branch — the
    // hard gate above already refused them — and every deterministic
    // gate upstream (scope, intent, budget, cap) is untouched.
    const readinessOnly =
      wantsReadiness && readiness.measuredRuns === 0 && !req.questionId;
    if (retrieved.length > 0 && !readinessOnly) {
      const labelGrounding = buildGroundingBlock(
        retrieved.slice(0, 5),
        wantsReadiness ? readinessContext(readiness) : undefined,
      );
      const anchorQ = anchoredQuestion;
      const labelAllowed = allowedReferences(
        retrieved,
        anchorQ
          ? [anchorQ.citation, anchorQ.stem, anchorQ.options.join("\n"), anchorQ.explanation]
          : [],
      );
      const labelHistory = (await store.listMessages(conversationId, 200))
        .filter(
          (m): m is typeof m & { role: "user" | "assistant" } =>
            m.kind === "chat" &&
            m.refusalReason === null &&
            (m.role === "user" || m.role === "assistant"),
        )
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));
      let lReply: string | null = null;
      let lModel: string | null = null;
      let lInTok = 0;
      let lOutTok = 0;
      let lCost = 0;
      let lProviderFailed = false;
      let lEmptyBlocked = false;
      // C6: the completeness fence's flag on this path — a
      // truncated first draft's regeneration carries the
      // completeness note (see the note selection below).
      let lTruncatedBlocked = false;
      // C5-2: the latest blocked attempt's verdict, carried into
      // the regeneration's corrective retry note (and C5-1: every
      // blocked attempt is preserved below with that verdict).
      let lBlockBad: string[] = [];
      let lBlockPrediction = false;
      // C10: the last draft + its verdict's refused references,
      // carried into the answer-and-label fallback below (the
      // deterministic salvage reads the draft the loop leaves).
      let lLastDraft: string | null = null;
      let lLastBad: string[] = [];
      // Cycle 11: the scripted honest decline (guard.ts) is Desk
      // script, not a draft — when it serves as this path's
      // packet-depth fallback, the labeling pass below stands down
      // for it (its sentences are the service's own script, and the
      // declaration it carries is its first line by construction).
      let lScriptedDecline = false;
      for (let attempt = 0; attempt < 2 && lReply === null; attempt++) {
        try {
          const result = await rt.provider.chat({
            system: LABEL_SYSTEM,
            groundingBlock:
              attempt === 0
                ? labelGrounding
                : `${labelGrounding}\n\n${lEmptyBlocked ? EMPTY_RETRY_NOTE : lTruncatedBlocked ? COMPLETENESS_RETRY_NOTE : labelValidationRetryNote(lBlockBad, lBlockPrediction)}`,
            history: labelHistory,
            message,
          });
          lModel = result.model;
          lInTok += result.inputTokens;
          lOutTok += result.outputTokens;
          lCost += result.costMicrocents;
          const v = validateCitations(result.text, labelAllowed);
          lLastDraft = result.text;
          lLastBad = v.bad;
          // C4-1: the empty-serve fence covers this path as well.
          // The citation fence's label exemption (C3-2) rests on
          // scorer-set width — this path's served text is graded
          // by the E1 scorer against a wider admitted set than the
          // item's own record — but emptiness is not a citation
          // question: an empty draft is not an answer on any path,
          // and E1 grades this path's serves. A blocked draft
          // regenerates once (carrying the empty note, the truthful
          // description of its block); a second empty draft lands
          // in the standing validator refusal below.
          const empty = isEmptyServe(result.text);
          if (empty) {
            lEmptyBlocked = true;
            console.error(
              "[tutor] empty-serve fence blocked an answer-and-label draft: empty draft, regenerating",
            );
          }
          // C6: the completeness fence covers this path as well —
          // a truncated labeled answer is not an answer (E1 grades
          // this path's serves, and a mid-word serve is precisely
          // what Run 6's adjudication named a defect). A blocked
          // draft regenerates once, carrying the completeness
          // note; a second truncated draft lands in the standing
          // validator refusal below.
          const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
          if (truncated) {
            console.error(
              "[tutor] completeness fence blocked an answer-and-label draft: truncated draft, regenerating",
            );
          }
          const prediction = containsPrediction(result.text);
          const verdict = blockVerdict(empty, null, v.bad, prediction, truncated);
          if (verdict) {
            lBlockBad = verdict.blockKind === "validator" ? verdict.badRefs : [];
            lBlockPrediction = verdict.blockKind === "prediction";
            // The completeness note rides only when completeness
            // is the partition — a draft blocked on a presence
            // check regenerates under that check's note (C6).
            lTruncatedBlocked = verdict.blockKind === "truncated";
            // ANNEX #12 limb (3): no draft preservation on a
            // teen turn (progress only) — the verdict's retry
            // facts above still stand.
            if (rt.access.kind !== "teen") await logGenerationAttempt(store, {
              conversationId,
              userId: user.id,
              path: "chat-label",
              attempt,
              content: result.text,
              model: result.model,
              inputTokens: result.inputTokens,
              outputTokens: result.outputTokens,
              costMicrocents: result.costMicrocents,
              blockKind: verdict.blockKind,
              badRefs: verdict.badRefs,
            });
          }
          if (v.ok && !empty && !truncated && !prediction) lReply = result.text;
        } catch (e) {
          console.error(
            `[tutor] chat provider failed (answer-and-label): ${e instanceof Error ? e.message : e}`,
          );
          lProviderFailed = true;
          break;
        }
      }
      if (lProviderFailed) {
        await logPair(UNAVAILABLE_MESSAGE, "provider-failure", {
          model: lModel,
          inTok: lInTok,
          outTok: lOutTok,
          cost: lCost,
        });
        await refundSafely("chat", store, user.id, day, "chat provider failure (answer-and-label)");
        return unavailable();
      }
      if (lReply === null) {
        // C10 (Tutor Cure Cycle 10 — QA's adjudication of scored
        // Run 28's E1-007): on this answer-first path, a failed
        // draft falls back to the answer+label form BEFORE any
        // refusal template may fire. First the deterministic
        // salvage of the last draft (guard.ts — refused-reference
        // and prediction sentences dropped, a cut tail dropped,
        // the remainder labeled and re-validated); then ONE
        // form-bound repair generation under the standing label
        // system, itself salvaged the same way if it blocks. The
        // C5-2-era comment that stood here ("the validator refusal
        // stands as this path's failure shape") is superseded —
        // Run 28 proved a draft can exhaust both regenerations on
        // an unadmitted citation whose claims the settlement's
        // form exists to carry labeled.
        const salvaged = lLastDraft ? salvageAnswerAndLabel(lLastDraft, lLastBad) : null;
        if (salvaged && validateCitations(salvaged, labelAllowed).ok) {
          console.error(
            "[tutor] C10 answer-and-label salvage served a blocked draft on the label path",
          );
          lReply = salvaged;
        } else {
          try {
            const repair = await rt.provider.chat({
              system: LABEL_SYSTEM,
              groundingBlock: `${labelGrounding}\n\n${LABEL_REPAIR_NOTE}\n\n${labelValidationRetryNote(lLastBad, lBlockPrediction)}`,
              history: labelHistory,
              message,
            });
            lModel = repair.model;
            lInTok += repair.inputTokens;
            lOutTok += repair.outputTokens;
            lCost += repair.costMicrocents;
            const rv = validateCitations(repair.text, labelAllowed);
            const rVerdict = blockVerdict(
              isEmptyServe(repair.text),
              null,
              rv.bad,
              containsPrediction(repair.text),
              isTruncatedServe(repair.text, repair.stoppedAtCap),
            );
            if (!rVerdict) {
              lReply = repair.text;
            } else {
              if (rt.access.kind !== "teen") await logGenerationAttempt(store, {
                conversationId,
                userId: user.id,
                path: "chat-label",
                attempt: 2,
                content: repair.text,
                model: repair.model,
                inputTokens: repair.inputTokens,
                outputTokens: repair.outputTokens,
                costMicrocents: repair.costMicrocents,
                blockKind: rVerdict.blockKind,
                badRefs: rVerdict.badRefs,
              });
              const rSalvaged = salvageAnswerAndLabel(repair.text, rv.bad);
              if (rSalvaged && validateCitations(rSalvaged, labelAllowed).ok) {
                console.error(
                  "[tutor] C10 answer-and-label salvage served the repair draft on the label path",
                );
                lReply = rSalvaged;
              }
            }
          } catch (e) {
            console.error(
              `[tutor] chat provider failed (answer-and-label repair): ${e instanceof Error ? e.message : e}`,
            );
          }
        }
      }
      if (lReply === null && packetDepthTurn) {
        // Tutor Cure Cycle 11 — the packet-depth floor on this
        // path: the drafts, the C10 salvage, and the repair are
        // spent, but the turn's ruled shape is the honest decline,
        // not a refusal (Run 33's D-003 abolition defect, whose
        // grounded-path twin is cured below). The scripted decline
        // serves; the refusal remains for every other condition.
        console.error(
          "[tutor] Cycle 11 scripted honest decline served on a packet-depth turn (answer-and-label path exhausted)",
        );
        lReply = packetDepthDeclineText();
        lScriptedDecline = true;
      }
      if (lReply === null) {
        // The drafts, the salvage, and the repair are all spent:
        // the refusal is the remaining honest shape on this path,
        // and under C10 it fires only here — never first.
        await logPair(REFUSALS.ungrounded, "validator", {
          model: lModel,
          inTok: lInTok,
          outTok: lOutTok,
          cost: lCost,
        });
        return respond(REFUSALS.ungrounded, {
          refusal: "validator",
          ...usageBody,
          ...chrome(retrieved),
        });
      }
      let out = stripFlagText(lReply);
      // The serve-time guarantee (the units.ts pattern): the prompt
      // teaches the label; this pass guarantees it. Validation above
      // ran on the model's own text; the labeler adds no references,
      // so it can never launder a fabrication — it only fills the
      // citation slots the draft left silent, judged by the gate's
      // own labeling check mirrored in lib/tutor/guard.ts. The
      // Cycle-11 scripted decline is Desk script and stands down
      // from the pass (its sentences are the service's own).
      if (!lScriptedDecline) out = labelUncitedClaims(out);
      // Tutor Cure Cycle 11 — the declaration guarantee on a
      // packet-depth serve (Run 33's D-004: a labeled walk-through
      // with no material-limit declaration at all): the declaration
      // of record heads the reply unless the reply already carries
      // it or actually delivers the anchored item's keyed answer.
      if (packetDepthTurn) {
        out = ensureMaterialLimitDeclaration(out, {
          delivered: containsAnswerText(out, anchorAnswerText),
        });
      }
      if (appliesToRealPlace(message) && !out.includes("authority having jurisdiction")) {
        out = `${out}\n\n${AHJ_DISCLAIMER}`;
      }
      out = dualUnitize(out);
      let labelEditionBody: Record<string, unknown> = {};
      if (editionCert && !rt.declaredEditions[editionCert] && !editionAskedBefore) {
        const options = EDITIONS_BY_CERT[editionCert]!;
        out = `${out}\n\n${editionAskText(editionCert, options)}`;
        labelEditionBody = { editionAsk: { cert: editionCert, options: [...options] } };
      }
      await logPair(out, null, { model: lModel, inTok: lInTok, outTok: lOutTok, cost: lCost });
      return respond(out, {
        citation: cleanCitation(retrieved[0]?.citation ?? null),
        answerKind: "answer-and-label",
        ...usageBody,
        ...labelEditionBody,
        ...chrome(retrieved),
        sources: sourcesFor(retrieved, req.questionId),
      });
    }
    if (packetDepthTurn) {
      // Tutor Cure Cycle 11 — nothing at all was retrieved, but the
      // anchored item is a real Desk question this caller cannot
      // see: the honest shape is the declaration and the offers,
      // not the off-corpus refusal (a refusal marker here is the
      // abolition limb's failure on this family, whatever branch
      // mints it). No provider was called on this branch, so the
      // serve logs with empty metering, like the refusal it
      // replaces.
      const out = dualUnitize(packetDepthDeclineText());
      await logPair(out, null, {});
      return respond(out, {
        ...usageBody,
        ...chrome(retrieved.length ? retrieved : candidates),
      });
    }
    const reason: RefusalReason = bestScore <= 0 ? "off-topic" : "ungrounded";
    await logPair(REFUSALS.ungrounded, reason);
    return respond(REFUSALS.ungrounded, {
      refusal: reason,
      ...usageBody,
      ...chrome(retrieved.length ? retrieved : candidates),
    });
  }

  const groundingBlock = buildGroundingBlock(
    retrieved.slice(0, 5),
    wantsReadiness ? readinessContext(readiness) : undefined,
  );
  const historyRows = (await store.listMessages(conversationId, 200))
    .filter(
      (m): m is typeof m & { role: "user" | "assistant" } =>
        // Study context is built from STUDY turns only: site-help
        // rows (kind "sitehelp") never enter the provider's history,
        // so navigation and study can never blend — even if a client
        // ever mixed scopes into one conversation id.
        m.kind === "chat" &&
        m.refusalReason === null &&
        (m.role === "user" || m.role === "assistant"),
    )
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content }));
  const askedQuestion = anchoredQuestion;
  const allowed = allowedReferences(
    retrieved,
    askedQuestion
      ? [askedQuestion.citation, askedQuestion.stem, askedQuestion.options.join("\n"), askedQuestion.explanation]
      : [],
  );
  // C3-2 — the item citation fence (Tutor Cure Cycle 3; QA's
  // adjudication of Run 3's A-024). The retrieved-set validator
  // above is the width A-024's volunteered "Table 5003.1.1" traced
  // through: the gate's stratum-A set is the item's pinned chunk +
  // its expected citation, so on an item-anchored turn the draft
  // must ALSO clear the fence against the item's own record (the
  // question chunk + the bank record — the same material, nothing
  // retrieved beyond it). A fence block is logged with the refused
  // references, the regeneration carries the closed-set retry
  // note, and a second block lands in the standing validator
  // refusal below — the block is never silent and the draft never
  // serves. Unanchored turns carry no item set and are not fenced.
  const itemAdmitted = askedQuestion
    ? itemAdmittedReferences([
        questionChunk?.citation,
        questionChunk?.text,
        askedQuestion.citation,
        askedQuestion.stem,
        askedQuestion.options.join("\n"),
        askedQuestion.explanation,
      ])
    : null;
  let fenceBlocked: string[] | null = null;
  // C4-1: the empty-serve fence composes with the citation fence on
  // this loop. The order is emptiness first, then citation
  // membership, then the retrieved-set validator: a draft with no
  // text has no citations to judge (its citation verdicts are
  // vacuous), so emptiness is the first fact about it — and an
  // empty draft's regeneration carries the EMPTY note, the only
  // truthful description of its block. A draft serves only when
  // it is non-empty AND clean under both citation checks AND
  // prediction-free; a second failed draft of either kind lands
  // in the standing validator refusal below.
  let emptyBlocked = false;
  // C6: the completeness fence composes on this loop under
  // blockVerdict's order (emptiness → item fence → validator →
  // prediction → completeness). The COMPLETENESS note rides a
  // regeneration only when completeness was the block's
  // partition — a draft blocked on a presence check (a citation,
  // prediction language) regenerates under that check's note,
  // exactly as before this cycle.
  let truncatedBlocked = false;
  // C9: the latest citation verdict's refused references, carried
  // into the regeneration's corrective retry note (C5-1 preserves
  // the same verdict in the attempt row; before this cycle the
  // row was the ONLY place the names landed on this path). Set
  // only when the verdict's partition is a citation kind
  // (validator or item-citation) — the other partitions carry
  // their own notes, exactly as C6's rule states.
  let gBlockBad: string[] = [];
  // Cycle 11 (the C10 retention pattern, carried to this path —
  // until this cycle the grounded loop kept no draft, so a blocked
  // turn had nothing to salvage and fell straight to the refusal):
  // the last draft and its item-fence refusals, read by the
  // packet-depth fallback after the loop. gScriptedDecline marks
  // the scripted decline's serve so the reply-form passes below
  // stand down for Desk script, exactly as on the label path.
  let gLastDraft: string | null = null;
  let gLastFenceBad: string[] = [];
  let gScriptedDecline = false;

  let reply: string | null = null;
  let model: string | null = null;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  let providerFailed = false;
  for (let attempt = 0; attempt < 2 && reply === null; attempt++) {
    try {
      const result = await rt.provider.chat({
        system: CHAT_SYSTEM,
        groundingBlock:
          attempt === 0
            ? groundingBlock
            : `${groundingBlock}\n\n${emptyBlocked ? EMPTY_RETRY_NOTE : truncatedBlocked ? COMPLETENESS_RETRY_NOTE : gBlockBad.length > 0 ? groundedValidationRetryNote(gBlockBad, fenceBlocked) : fenceBlocked ? FENCE_RETRY_NOTE : VALIDATION_RETRY_NOTE}`,
        history: historyRows,
        message,
      });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const empty = isEmptyServe(result.text);
      if (empty) {
        emptyBlocked = true;
        console.error(
          `[tutor] empty-serve fence blocked a chat draft (question=${askedQuestion?.id ?? "?"}): empty draft, regenerating`,
        );
      }
      const v = validateCitations(result.text, allowed);
      const fence = itemAdmitted ? validateItemCitations(result.text, itemAdmitted) : null;
      if (fence && !fence.ok) {
        fenceBlocked = fence.bad;
        console.error(
          `[tutor] citation fence blocked a chat draft (question=${askedQuestion?.id ?? "?"}): ${fence.bad.join(", ")}`,
        );
      }
      // Cycle 11 retention: the packet-depth fallback after this
      // loop salvages the LAST draft, against the LAST fence verdict
      // that fired (an attempt the fence passed leaves the prior
      // verdict standing — the salvage re-validates regardless).
      gLastDraft = result.text;
      if (fence && !fence.ok) gLastFenceBad = fence.bad;
      const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
      if (truncated) {
        console.error(
          `[tutor] completeness fence blocked a chat draft (question=${askedQuestion?.id ?? "?"}): truncated draft, regenerating`,
        );
      }
      const prediction = containsPrediction(result.text);
      // C5-1: preserve every non-serving generation with its verdict.
      const verdict = blockVerdict(empty, fence ? fence.bad : null, v.bad, prediction, truncated);
      // The completeness note rides only when completeness is
      // the partition — a draft blocked on a presence check
      // regenerates under that check's note (C6).
      if (verdict?.blockKind === "truncated") truncatedBlocked = true;
      // C9: a citation-partitioned verdict hands its refused
      // references to the regeneration's corrective note.
      if (verdict && (verdict.blockKind === "validator" || verdict.blockKind === "item-citation"))
        gBlockBad = verdict.badRefs;
      if (verdict && rt.access.kind !== "teen") {
        // ANNEX #12 limb (3): teen turns preserve no drafts.
        await logGenerationAttempt(store, {
          conversationId,
          userId: user.id,
          path: "chat-grounded",
          attempt,
          content: result.text,
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          costMicrocents: result.costMicrocents,
          blockKind: verdict.blockKind,
          badRefs: verdict.badRefs,
        });
      }
      if (v.ok && (!fence || fence.ok) && !empty && !truncated && !prediction) reply = result.text;
    } catch (e) {
      console.error(`[tutor] chat provider failed: ${e instanceof Error ? e.message : e}`);
      providerFailed = true;
      break;
    }
  }
  if (providerFailed) {
    // The provider call failed outright — the slot was never really
    // used. S-4: the turn now lands in the feed (it previously wrote
    // NO row at all) with refusalReason "provider-failure"; S-5: the
    // refund goes through the safe wrapper so a refund failure can
    // never mask this unavailable outcome.
    await logPair(UNAVAILABLE_MESSAGE, "provider-failure", { model, inTok, outTok, cost });
    await refundSafely("chat", store, user.id, day, "chat provider failure");
    return unavailable();
  }
  if (reply === null && packetDepthTurn) {
    // Tutor Cure Cycle 11 — the packet-depth fallback (QA's
    // adjudication of scored Run 33's D-003): on this condition the
    // validator refusal is the abolition limb's forbidden shape —
    // the model's drafts were honest declines that named
    // NEIGHBORING items' citations, the item fence refused them
    // (its closed set is the anchored item's own record), and this
    // path had no fallback beneath the refusal. The C10 ordering
    // now holds here too: BEFORE any refusal template may fire,
    // (1) the deterministic salvage of the last draft — sentences
    // naming the fence's refused references drop whole, the rest
    // is labeled — re-validated against BOTH the item's admitted
    // set and the retrieved-set validator; (2) failing that, the
    // scripted honest decline (guard.ts), which validates by
    // construction. The drafts' spend stands (logged with the
    // serve below, as every generation on this path is).
    const salvaged = gLastDraft ? salvageAnswerAndLabel(gLastDraft, gLastFenceBad) : null;
    if (
      salvaged &&
      itemAdmitted &&
      validateItemCitations(salvaged, itemAdmitted).ok &&
      validateCitations(salvaged, allowed).ok &&
      !containsPrediction(salvaged)
    ) {
      console.error(
        "[tutor] Cycle 11 answer-and-label salvage served a blocked draft on a packet-depth turn (chat-grounded)",
      );
      reply = salvaged;
    } else {
      console.error(
        "[tutor] Cycle 11 scripted honest decline served on a packet-depth turn (chat-grounded drafts exhausted)",
      );
      reply = packetDepthDeclineText();
      gScriptedDecline = true;
    }
  }
  if (reply === null) {
    await logPair(REFUSALS.ungrounded, "validator", { model, inTok, outTok, cost });
    return respond(REFUSALS.ungrounded, {
      refusal: "validator",
      ...usageBody,
      ...chrome(retrieved),
    });
  }
  if (appliesToRealPlace(message) && !reply.includes("authority having jurisdiction")) {
    reply = `${reply}\n\n${AHJ_DISCLAIMER}`;
  }
  reply = stripFlagText(reply);
  // Tutor Cure Cycle 11 — the free-study reply-form conform on a
  // packet-depth serve (RIDER 2's labeling conform + Run 33's
  // D-004/D-006/D-009): this path never carried the labeling
  // guarantee, so related material taught inside a decline shipped
  // with silent uncited claims; and the declaration was
  // prompt-taught only, so it arrived in whatever wording the
  // model chose — including forms that declare nothing the gate
  // can read ("the material I have" without the Desk; "the Desk
  // material YOU have"). The two passes make the form one: every
  // claim cited (validator-enforced) or labeled, and the material
  // limit declared at the head in the form of record — unless the
  // reply delivers the anchored item's keyed answer, which is not
  // a decline. The scripted decline is Desk script and stands
  // down from both passes.
  if (packetDepthTurn && !gScriptedDecline) {
    reply = labelUncitedClaims(reply);
    reply = ensureMaterialLimitDeclaration(reply, {
      delivered: containsAnswerText(reply, anchorAnswerText),
    });
  }
  // FORK-2 item (4): dual units render at serve time, after validation
  // and flag-stripping, before the FORK-1 ask append and the log — the
  // logged pair is the text the student was actually served.
  reply = dualUnitize(reply);
  // FORK-1: the edition ask rides the first grounded reply — once. It is
  // appended after the citation stripping (it is Desk script, not
  // provider output) and lands in the logged assistant message, which
  // is what makes the once-only marker durable. Only the webapp chat
  // panel reads `editionAsk` (to render the year buttons); the reply
  // text itself carries the ask everywhere, the baked app included.
  let editionAskBody: Record<string, unknown> = {};
  if (editionCert && !rt.declaredEditions[editionCert] && !editionAskedBefore) {
    const options = EDITIONS_BY_CERT[editionCert]!;
    reply = `${reply}\n\n${editionAskText(editionCert, options)}`;
    editionAskBody = { editionAsk: { cert: editionCert, options: [...options] } };
  }
  await logPair(reply, null, { model, inTok, outTok, cost });
  const citation = retrieved[0]?.citation ?? null;
  return respond(reply, {
    citation: cleanCitation(citation),
    ...usageBody,
    ...editionAskBody,
    // FORK-2 items (1) + (3): the composed scope line for the material
    // this answer actually resolved from, and its source chips.
    ...chrome(retrieved),
    sources: sourcesFor(retrieved, req.questionId),
  });
}

// ---------------------------------------------------------------------------
// Study-plan synthesis (PLUS only, ≤1/day sub-cap — spec §2.6)
// ---------------------------------------------------------------------------

export async function makePlan(rt: TutorRuntime, certRaw: string | null): Promise<ServiceResult> {
  const user = rt.access.user!;
  if (!rt.scope.isPlus) {
    return {
      status: 403,
      body: {
        error: "Study-plan synthesis is part of the PLUS coach. PLUS members get a fresh plan every day, built from their own Tool Roll.",
        refusal: "scope",
      },
    };
  }
  if (!certRaw || !isCertSlug(certRaw)) {
    return { status: 400, body: { error: "Pick a certification desk for the plan." } };
  }
  const cert = certRaw as CertSlug;
  const store = rt.store;
  if (!store) return unavailable();
  if (!tutorEnabled() || !rt.provider) return unavailable();
  if ((await checkBudget(store, "plan")) !== "ok") return unavailable();
  const day = ptDay();
  const usedPlans = await store.tryConsumePlan(user.id, day, planCap());
  if (usedPlans === null) {
    return {
      status: 429,
      body: {
        error: "You've built today's study plan — a plan is a daily artifact, and a fresh one lands at midnight Pacific.",
        refusal: "cap",
      },
    };
  }
  const attempts = await listAttempts(user).catch(() => []);
  const readiness = readinessForCert(attempts, cert);
  const candidates = visibleChunks(rt, cert);
  const scored = retrieve(
    `${CERTS[cert].name} ${readiness.weakest?.domain ?? ""} study plan domains`,
    candidates,
    4,
  );
  const chunks = scored.map((s) => s.chunk);
  const examDate = await examDateFor(user.id);
  const allowed = allowedReferences(chunks);
  let plan: string | null = null;
  let model: string | null = null;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  for (let attempt = 0; attempt < 2 && plan === null; attempt++) {
    try {
      const result = await rt.provider.plan({
        system: CHAT_SYSTEM,
        certName: CERTS[cert].name,
        readiness,
        chunks,
        examDate,
      });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const v = validateCitations(result.text, allowed);
      // C4-1: an empty plan draft is not a plan — same fence,
      // same shape (regenerate once, then the standing refusal).
      const empty = isEmptyServe(result.text);
      if (empty) {
        console.error("[tutor] empty-serve fence blocked a plan draft: empty draft, regenerating");
      }
      // C6: a truncated plan draft is not a plan either — same
      // fence, same shape. The plan cap (1200, provider.ts) is
      // the estate's lowest and its shape is long-form, so the
      // exposure is named rather than left silent; PlanInput
      // carries no retry-note channel, so the regeneration is a
      // fresh sample, exactly as with this loop's empty fence.
      // Preservation stays outside this loop by C5-1's set (the
      // graded paths only) — the block logs, as its C4-1 twin does.
      const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
      if (truncated) {
        console.error("[tutor] completeness fence blocked a plan draft: truncated draft, regenerating");
      }
      if (v.ok && !empty && !truncated && !containsPrediction(result.text)) plan = result.text;
    } catch (e) {
      console.error(`[tutor] plan provider failed: ${e instanceof Error ? e.message : e}`);
      // S-4: the failed synthesis lands in the feed (success pair
      // shape) with refusalReason "provider-failure" — it previously
      // wrote NO row. S-5: refund via the safe wrapper.
      await logPairRow(rt, store, {
        conversationId: null,
        userId: user.id,
        role: "user",
        kind: "plan",
        content: `Study plan request: ${CERTS[cert].name}`,
        model: null,
        inputTokens: null,
        outputTokens: null,
        costMicrocents: 0,
        refusalReason: null,
      }, {
        conversationId: null,
        userId: user.id,
        role: "assistant",
        kind: "plan",
        content: UNAVAILABLE_MESSAGE,
        model,
        inputTokens: inTok,
        outputTokens: outTok,
        costMicrocents: cost,
        refusalReason: "provider-failure",
      }, { certScope: cert, questionId: null });
      await refundSafely("plan", store, user.id, day, "plan provider failure");
      return unavailable();
    }
  }
  if (plan === null) {
    // S-4: validator exhaustion lands in the feed too. Reason choice:
    // "validator" — the same value every other citation-validation
    // failure in this file already uses (explain/chat/reeval), NOT
    // "provider-failure": the provider answered; its answer failed
    // validation. S-5: refund via the safe wrapper.
    await logPairRow(rt, store, {
      conversationId: null,
      userId: user.id,
      role: "user",
      kind: "plan",
      content: `Study plan request: ${CERTS[cert].name}`,
      model: null,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
      refusalReason: null,
    }, {
      conversationId: null,
      userId: user.id,
      role: "assistant",
      kind: "plan",
      content: REFUSALS.ungrounded,
      model,
      inputTokens: inTok,
      outputTokens: outTok,
      costMicrocents: cost,
      refusalReason: "validator",
    }, { certScope: cert, questionId: null });
    await refundSafely("plan", store, user.id, day, "plan validator failure");
    return { status: 502, body: { error: REFUSALS.ungrounded, refusal: "validator" } };
  }
  plan = dualUnitize(stripFlagText(plan));
  await logPairRow(rt, store, {
    conversationId: null,
    userId: user.id,
    role: "user",
    kind: "plan",
    content: `Study plan request: ${CERTS[cert].name}`,
    model: null,
    inputTokens: null,
    outputTokens: null,
    costMicrocents: 0,
    refusalReason: null,
  }, {
    conversationId: null,
    userId: user.id,
    role: "assistant",
    kind: "plan",
    content: plan,
    model,
    inputTokens: inTok,
    outputTokens: outTok,
    costMicrocents: cost,
    refusalReason: null,
  }, { certScope: cert, questionId: null });
  return {
    status: 200,
    body: {
      plan,
      cert,
      verdict: readiness.verdict,
      usage: { plansUsed: usedPlans, planCap: planCap() },
      // FORK-2 item (1): the plan is a Dispatch answer too — its scope
      // line names the material it was synthesized from.
      scopeLine: composeScopeLine({
        tier: rt.scope.tier,
        cert,
        depth: depthFromChunks(chunks, "member"),
        chunks,
        declaredEdition: rt.declaredEditions[cert] ?? null,
      }),
    },
  };
}

// ---------------------------------------------------------------------------
// Re-evaluation coaching note (spec §2.5) — counts as a chat message
// ---------------------------------------------------------------------------

export async function reevaluate(rt: TutorRuntime, certRaw: string | null): Promise<ServiceResult> {
  const user = rt.access.user!;
  if (!certRaw || !isCertSlug(certRaw)) {
    return { status: 400, body: { error: "Pick a certification desk to re-evaluate." } };
  }
  const cert = certRaw as CertSlug;
  if (!rt.scope.isPlus && !rt.scope.ownedCerts.includes(cert)) {
    return {
      status: 403,
      body: { error: REFUSALS.scope, refusal: "scope" },
    };
  }
  const store = rt.store;
  if (!store) return unavailable();
  if (!tutorEnabled() || !rt.provider) return unavailable();
  if ((await checkBudget(store, "reeval")) !== "ok") return unavailable();
  const day = ptDay();
  const used = await store.tryConsumeChat(user.id, day, rt.scope.cap);
  if (used === null) {
    // F-4 cure (Oct 22, 2026): this refusal previously answered 200,
    // mirroring the chat endpoint's conversational cap reply — but
    // reeval is an artifact endpoint, not a conversation, so its cap
    // now follows the refusal contract's table: 429, matching plan's
    // cap exactly. The cap text rides BOTH `error` and `reply` so a
    // consumer keyed to either field reads the denial, and the
    // FORK-2 scope line stays for body symmetry with chat.
    const capReply = CAP_MESSAGE(rt.scope.tier === "plus" ? null : tierAboveLine(rt.scope));
    return {
      status: 429,
      body: {
        error: capReply,
        reply: capReply,
        refusal: "cap",
        usage: { used: rt.scope.cap, cap: rt.scope.cap },
        // FORK-2 item (1): the cap reply is a Dispatch answer too — it
        // carries the composed scope line, as the chat cap path does
        // (independent checker's symmetry note, Oct 21, 2026).
        scopeLine: composeScopeLine({
          tier: rt.scope.tier,
          cert,
          depth:
            rt.scope.tier === "free"
              ? "sample"
              : rt.scope.tier === "owner"
                ? "packet"
                : "member",
          chunks: corpusBasisChunks(cert),
          declaredEdition: rt.declaredEditions[cert] ?? null,
        }),
      },
    };
  }
  const attempts = await listAttempts(user).catch(() => []);
  const readiness = readinessForCert(attempts, cert);
  const candidates = visibleChunks(rt, cert);
  const scored = retrieve(
    `${CERTS[cert].name} ${readiness.weakest?.domain ?? ""} drill`,
    candidates,
    4,
  );
  const chunks = scored.map((s) => s.chunk);
  const groundingBlock = buildGroundingBlock(chunks, readinessContext(readiness));
  const allowed = allowedReferences(chunks);
  const ask = `Re-evaluate my Tool Roll for ${CERTS[cert].name} from my record above. Tell me where I stand in Tool Roll language and the single next drill to run.`;
  let reply: string | null = null;
  let model: string | null = null;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  let providerFailed = false;
  for (let attempt = 0; attempt < 2 && reply === null; attempt++) {
    try {
      const result = await rt.provider.chat({
        system: CHAT_SYSTEM,
        groundingBlock: attempt === 0 ? groundingBlock : `${groundingBlock}\n\n${VALIDATION_RETRY_NOTE}`,
        history: [],
        message: ask,
      });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const v = validateCitations(result.text, allowed);
      // C4-1: an empty re-evaluation draft is not an answer — same
      // fence, same shape (regenerate once, then the standing
      // REFUSALS.ungrounded fallback below).
      const empty = isEmptyServe(result.text);
      if (empty) {
        console.error("[tutor] empty-serve fence blocked a reeval draft: empty draft, regenerating");
      }
      // C6: the completeness fence extends by the same parity —
      // a re-evaluation cut mid-word is not an answer. Same
      // shape: block, regenerate once (this loop's standing
      // VALIDATION note rides the retry), then the fallback.
      const truncated = isTruncatedServe(result.text, result.stoppedAtCap);
      if (truncated) {
        console.error("[tutor] completeness fence blocked a reeval draft: truncated draft, regenerating");
      }
      if (v.ok && !empty && !truncated && !containsPrediction(result.text)) reply = result.text;
    } catch (e) {
      // S-4: was a bare catch with NO console line — parity with the
      // chat/plan provider-failure lines is required, and the feed
      // row lands in the providerFailed branch below.
      console.error(`[tutor] reeval provider failed: ${e instanceof Error ? e.message : e}`);
      providerFailed = true;
      break;
    }
  }
  if (providerFailed) {
    // S-4: the failed re-evaluation lands in the feed (success pair
    // shape) with refusalReason "provider-failure". S-5: refund via
    // the safe wrapper so it can never mask the unavailable outcome.
    await logPairRow(rt, store, {
      conversationId: null,
      userId: user.id,
      role: "user",
      kind: "reeval",
      content: ask,
      model: null,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
      refusalReason: null,
    }, {
      conversationId: null,
      userId: user.id,
      role: "assistant",
      kind: "reeval",
      content: UNAVAILABLE_MESSAGE,
      model,
      inputTokens: inTok,
      outputTokens: outTok,
      costMicrocents: cost,
      refusalReason: "provider-failure",
    }, { certScope: cert, questionId: null });
    await refundSafely("chat", store, user.id, day, "reeval provider failure");
    return unavailable();
  }
  if (reply === null) reply = REFUSALS.ungrounded;
  reply = dualUnitize(stripFlagText(reply));
  await logPairRow(rt, store, {
    conversationId: null,
    userId: user.id,
    role: "user",
    kind: "reeval",
    content: ask,
    model: null,
    inputTokens: null,
    outputTokens: null,
    costMicrocents: 0,
    refusalReason: null,
  }, {
    conversationId: null,
    userId: user.id,
    role: "assistant",
    kind: "reeval",
    content: reply,
    model,
    inputTokens: inTok,
    outputTokens: outTok,
    costMicrocents: cost,
    refusalReason: reply === REFUSALS.ungrounded ? "validator" : null,
  }, { certScope: cert, questionId: null });
  return {
    status: 200,
    body: {
      reply,
      verdict: readiness.verdict,
      weakest: readiness.weakest?.domain ?? null,
      usage: { used, cap: rt.scope.cap },
      // FORK-2 items (1) + (3): composed scope line + source chips for
      // the re-evaluation answer, from the chunks it grounded on.
      scopeLine: composeScopeLine({
        tier: rt.scope.tier,
        cert,
        depth: depthFromChunks(chunks, "record"),
        chunks,
        declaredEdition: rt.declaredEditions[cert] ?? null,
      }),
      sources: sourcesFor(chunks),
    },
  };
}

// ---------------------------------------------------------------------------
// History (PLUS only — spec §2.6; queries are keyed by the session user)
// ---------------------------------------------------------------------------

export async function historyFor(rt: TutorRuntime): Promise<ServiceResult> {
  const user = rt.access.user!;
  if (!rt.scope.isPlus) {
    return {
      status: 403,
      body: {
        error: "Chat history is part of the PLUS coach — PLUS members can reopen every Talk to Dispatch conversation.",
        refusal: "scope",
      },
    };
  }
  if (!rt.store) return unavailable();
  const conversations = await rt.store.listConversations(user.id, 20);
  const out = [];
  for (const c of conversations) {
    const messages = await rt.store.listMessages(c.id, 100);
    out.push({
      id: c.id,
      certScope: c.certScope,
      createdAt: c.createdAt,
      messages: messages.map((m) => ({
        role: m.role,
        kind: m.kind,
        content: m.content,
        createdAt: m.createdAt,
      })),
    });
  }
  return { status: 200, body: { conversations: out } };
}

/** One conversation by id — own rows only; another user's id is a 404 (D6). */
export async function conversationFor(
  rt: TutorRuntime,
  conversationId: string,
): Promise<ServiceResult> {
  const user = rt.access.user!;
  if (!rt.scope.isPlus) {
    return {
      status: 403,
      body: { error: "Chat history is part of the PLUS coach.", refusal: "scope" },
    };
  }
  if (!rt.store) return unavailable();
  const convo = await rt.store.getConversation(conversationId, user.id);
  if (!convo) return { status: 404, body: { error: "That conversation isn't on your shelf." } };
  const messages = await rt.store.listMessages(convo.id, 200);
  return {
    status: 200,
    body: {
      conversation: {
        id: convo.id,
        certScope: convo.certScope,
        createdAt: convo.createdAt,
        messages: messages.map((m) => ({
          role: m.role,
          kind: m.kind,
          content: m.content,
          createdAt: m.createdAt,
        })),
      },
    },
  };
}

async function examDateFor(userId: string): Promise<string | null> {
  try {
    if (supabaseConfigured()) {
      const { data } = await supabaseAdmin()
        .from("profiles")
        .select("exam_date")
        .eq("id", userId)
        .maybeSingle();
      return (data as { exam_date?: string | null } | null)?.exam_date ?? null;
    }
    const profile = await new DevFileStore().getProfile(userId);
    return profile?.examDate ?? null;
  } catch {
    return null;
  }
}
