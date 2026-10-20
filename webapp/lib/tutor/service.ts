import { listAttempts } from "../attempts.server";
import { supabaseConfigured } from "../auth.supabase";
import { CERTS, isCertSlug } from "../certs";
import { cleanCitation, stripFlagText } from "../citation";
import { getServerAccess, type ServerAccess } from "../entitlements.server";
import { certOfQuestion, domainsFor, isSimQuestion, questionById, sampleFor } from "../questions";
import { readinessContext, readinessForCert, readinessOverall } from "../readiness.server";
import { DevFileStore } from "../store.server";
import { supabaseAdmin } from "../supabase.server";
import type { CertSlug } from "../types";
import {
  getCachedExplanation,
  getQotdExplanation,
  putCachedExplanation,
  putQotdExplanation,
} from "./cache";
import { planCap, tutorEnabled } from "./config";
import {
  carriedChapters,
  carriedEditions,
  chunkForQuestion,
  chunkMentionsChapter,
  chunkMentionsForm,
  chunkMentionsStandard,
  CORPUS,
  extractChapterMentions,
  extractFormMentions,
  extractStandardMentions,
  isCertOverviewIntent,
  MIN_GROUNDED_SCORE,
  retrieve,
  type ChapterMention,
  type FormMention,
  type StandardMention,
} from "./grounding";
import {
  AHJ_DISCLAIMER,
  allowedReferences,
  appliesToRealPlace,
  buildGroundingBlock,
  CAP_MESSAGE,
  containsPrediction,
  intentGate,
  REFUSALS,
  TUTOR_SYSTEM_PROMPT,
  UNAVAILABLE_MESSAGE,
  validateCitations,
} from "./guard";
import { getProvider, type TutorProvider } from "./provider";
import { getTutorStore, type TutorStore } from "./store";
import type { CorpusChunk, ExplanationRow, RefusalReason } from "./types";
import {
  budgetExceeded,
  chunkAllowed,
  ptDay,
  resolveScope,
  type TutorScope,
} from "./usage";

/**
 * The tutor's gate chains (spec §2.1/§2.6/§2.8), shared by the API routes.
 * Order is law: session → kill switch → tier → scope → deterministic
 * intent gates → budget → ATOMIC CAP → retrieval → provider → citation
 * validation → log. A refusal before the provider never bills; the atomic
 * increment happens before the provider call so a refused-at-cap message
 * never reaches it either.
 */

export interface TutorRuntime {
  access: ServerAccess;
  scope: TutorScope;
  store: TutorStore | null;
  provider: TutorProvider | null;
}

export async function tutorRuntime(): Promise<TutorRuntime> {
  const access = await getServerAccess();
  const scope = resolveScope(access);
  return { access, scope, store: getTutorStore(), provider: getProvider() };
}

export interface ServiceResult {
  status: number;
  body: Record<string, unknown>;
}

const unavailable = (): ServiceResult => ({
  status: 503,
  body: { error: UNAVAILABLE_MESSAGE, state: "unavailable" },
});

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

function tierAboveLine(scope: TutorScope): string {
  if (scope.tier === "free") {
    return "Packet owners get 25 tutor messages a day on their desks; PLUS gets the full coach at 150 a day.";
  }
  if (scope.tier === "owner") {
    return "PLUS gets the full coach — 150 messages a day, study plans, and re-evaluation after every run.";
  }
  return "Your results are saved either way, and the Desk Check on your profile is always current.";
}

/** May this signed-in user receive this question's explanation at all?
 *  Sample questions: every member. Packet questions: owners of the cert.
 *  Sim-bank questions: Sim access or the FI-II owner set. PLUS alone adds
 *  no packet depth (spec §2.6). Checked BEFORE the cache is consulted. */
export function explainEntitled(rt: TutorRuntime, questionId: string): boolean {
  const question = questionById(questionId);
  if (!question) return false;
  if (SAMPLE_IDS.has(questionId)) return true;
  if (isSimQuestion(questionId)) {
    return rt.access.canSim() || rt.scope.ownedCerts.includes("fi2");
  }
  return rt.scope.ownedCerts.includes(question.cert);
}

/** Chunk visibility for retrieval under this user's scope (per-chunk cert). */
function visibleChunks(rt: TutorRuntime, certContext: CertSlug | null): CorpusChunk[] {
  return CORPUS.filter((chunk) => {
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
}

const VALIDATION_RETRY_NOTE =
  "Your previous draft cited material that is not in the Desk material above, or used prediction language. Rewrite the answer using ONLY the references in the Desk material, in Desk Check language — pace, not a promise.";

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
  if (!question) return { status: 404, body: { error: "That question isn't in the Desk's bank." } };
  if (!explainEntitled(rt, questionId)) {
    // Scope refusal BEFORE the cache: no row is read, none is created,
    // and the provider is never called (battery D2).
    return { status: 403, body: { error: REFUSALS.scope, refusal: "scope" } };
  }
  if (!rt.store) return unavailable();
  const cached = await getCachedExplanation(rt.store, questionId);
  if (cached) {
    return {
      status: 200,
      body: { explanation: cached.explanation, citation: cached.citation, cached: true },
    };
  }
  if (!tutorEnabled() || !rt.provider) {
    if (rt.store) {
      await logMessage(rt.store, {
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
      });
    }
    return unavailable();
  }
  if (await budgetExceeded(rt.store)) return unavailable();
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
      if (v.ok && !containsPrediction(result.text)) text = result.text;
    } catch (e) {
      console.error(`[tutor] explain generation failed: ${e instanceof Error ? e.message : e}`);
      return unavailable();
    }
  }
  if (text === null) {
    await logMessage(rt.store, {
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
    });
    return { status: 502, body: { error: REFUSALS.ungrounded, refusal: "validator" } };
  }
  const citation = cleanCitation(question.citation);
  const row = await putCachedExplanation(rt.store, questionId, text, citation, model);
  await logMessage(rt.store, {
    conversationId: null,
    userId: user.id,
    role: "assistant",
    kind: "explain",
    content: text,
    model,
    inputTokens: inTok,
    outputTokens: outTok,
    costMicrocents: cost,
    refusalReason: null,
  });
  return {
    status: 200,
    body: { explanation: row.explanation, citation: row.citation, cached: false },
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
  const existing = await getQotdExplanation(store, questionId);
  if (existing) return existing;
  const provider = getProvider();
  if (!provider) return null;
  const question = questionById(questionId);
  const chunk = chunkForQuestion(questionId);
  if (!question || !chunk) return null;
  if (await budgetExceeded(store)) return null;
  const allowed = allowedReferences([chunk], [
    question.citation,
    question.stem,
    question.options.join("\n"),
    question.explanation,
  ]);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await provider.explain({ question, chunk });
      const v = validateCitations(result.text, allowed);
      if (!v.ok || containsPrediction(result.text)) continue;
      const citation = cleanCitation(question.citation);
      await putQotdExplanation(store, questionId, result.text, citation, result.model);
      // The day's QOTD explanation doubles as the shared cached explanation.
      await putCachedExplanation(store, questionId, result.text, citation, result.model);
      return await getQotdExplanation(store, questionId);
    } catch {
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
}

const READINESS_INTENT =
  /\b(readiness|desk check|how am i|my progress|weakest|standing|pace|ready)\b/i;

export async function chatTurn(rt: TutorRuntime, req: ChatRequest): Promise<ServiceResult> {
  const user = rt.access.user!;
  const store = rt.store;
  if (!store) return unavailable();
  const message = (req.message ?? "").trim();
  if (!message || message.length > 2000) {
    return { status: 400, body: { error: "Ask a question in a sentence or two." } };
  }
  if (req.cert != null && !isCertSlug(req.cert)) {
    return { status: 400, body: { error: "Unknown certification desk." } };
  }
  if (req.questionId != null && !questionById(req.questionId)) {
    return { status: 400, body: { error: "That question isn't in the Desk's bank." } };
  }

  // Conversation: reopen (own rows only — another user's id is a 404) or start.
  let conversationId = req.conversationId ?? null;
  let convoCert: CertSlug | null = null;
  if (conversationId) {
    const convo = await store.getConversation(conversationId, user.id);
    if (!convo) return { status: 404, body: { error: "That conversation isn't on your shelf." } };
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
  ) => {
    await logMessage(store, {
      conversationId,
      userId: user.id,
      role: "user",
      kind: "chat",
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
      kind: "chat",
      content: assistantContent,
      model: meta.model ?? null,
      inputTokens: meta.inTok ?? null,
      outputTokens: meta.outTok ?? null,
      costMicrocents: meta.cost ?? 0,
      refusalReason: refusal,
    });
  };

  // Kill switch / dark provider: unavailable state, logged, no billing.
  if (!tutorEnabled() || !rt.provider) {
    await logPair(UNAVAILABLE_MESSAGE, "disabled");
    return unavailable();
  }

  // Scope: an owner's chat is scoped to owned certs (spec §2.6). Free and
  // PLUS chat at sample depth on any cert — the depth filter does that
  // work below; only the owner tier refuses outright.
  if (rt.scope.tier === "owner" && cert && !rt.scope.ownedCerts.includes(cert)) {
    await logPair(REFUSALS.scope, "scope");
    return respond(REFUSALS.scope, { refusal: "scope" });
  }

  // Deterministic intent gates — scripted, unbilled, logged (spec §2.8).
  const gate = intentGate(message);
  if (gate) {
    await logPair(REFUSALS[gate], gate);
    return respond(REFUSALS[gate], { refusal: gate });
  }

  // Budget guard before any spend (spec §2.9).
  if (await budgetExceeded(store)) {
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
    return respond(reply, { refusal: "cap", usage: { used: usage.chatMessages, cap: rt.scope.cap } });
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
  const mentions = extractStandardMentions(message);
  const chapterMentions = extractChapterMentions(message);
  const formMentions = extractFormMentions(message);
  const overviewIntent = isCertOverviewIntent(message);
  const evidenceScored = overviewIntent
    ? scored
    : scored.filter((s) => s.chunk.kind !== "cert");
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
    return respond(reply, { refusal: "ungrounded", ...usageBody });
  }
  const standardEvidence =
    mentions.length === 0 ||
    (!missingMention &&
      evidenceScored.some(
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
    evidenceScored.some(
      (s) =>
        s.score >= MIN_GROUNDED_SCORE &&
        chapterMentions.some((m) => chunkMentionsChapter(s.chunk, m)),
    );
  const formEvidence =
    formMentions.length === 0 ||
    evidenceScored.some(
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
  const bestEvidenceScore = evidenceScored.length ? evidenceScored[0].score : 0;
  const grounded =
    retrieved.length > 0 &&
    (Boolean(questionChunk && retrieved.includes(questionChunk)) ||
      (standardEvidence &&
        chapterEvidence &&
        formEvidence &&
        bestEvidenceScore >= MIN_GROUNDED_SCORE) ||
      (wantsReadiness && readiness.measuredRuns > 0));

  if (!grounded) {
    const reason: RefusalReason = bestScore <= 0 ? "off-topic" : "ungrounded";
    await logPair(REFUSALS.ungrounded, reason);
    return respond(REFUSALS.ungrounded, { refusal: reason, ...usageBody });
  }

  const groundingBlock = buildGroundingBlock(
    retrieved.slice(0, 5),
    wantsReadiness ? readinessContext(readiness) : undefined,
  );
  const historyRows = (await store.listMessages(conversationId, 200))
    .filter(
      (m): m is typeof m & { role: "user" | "assistant" } =>
        m.refusalReason === null && (m.role === "user" || m.role === "assistant"),
    )
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content }));
  const askedQuestion = req.questionId ? questionById(req.questionId) : null;
  const allowed = allowedReferences(
    retrieved,
    askedQuestion
      ? [askedQuestion.citation, askedQuestion.stem, askedQuestion.options.join("\n"), askedQuestion.explanation]
      : [],
  );

  let reply: string | null = null;
  let model: string | null = null;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  let providerFailed = false;
  for (let attempt = 0; attempt < 2 && reply === null; attempt++) {
    try {
      const result = await rt.provider.chat({
        system: TUTOR_SYSTEM_PROMPT,
        groundingBlock:
          attempt === 0 ? groundingBlock : `${groundingBlock}\n\n${VALIDATION_RETRY_NOTE}`,
        history: historyRows,
        message,
      });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const v = validateCitations(result.text, allowed);
      if (v.ok && !containsPrediction(result.text)) reply = result.text;
    } catch (e) {
      console.error(`[tutor] chat provider failed: ${e instanceof Error ? e.message : e}`);
      providerFailed = true;
      break;
    }
  }
  if (providerFailed) {
    // The provider call failed outright — the slot was never really used.
    await store.refundChat(user.id, day);
    return unavailable();
  }
  if (reply === null) {
    await logPair(REFUSALS.ungrounded, "validator", { model, inTok, outTok, cost });
    return respond(REFUSALS.ungrounded, { refusal: "validator", ...usageBody });
  }
  if (appliesToRealPlace(message) && !reply.includes("authority having jurisdiction")) {
    reply = `${reply}\n\n${AHJ_DISCLAIMER}`;
  }
  reply = stripFlagText(reply);
  await logPair(reply, null, { model, inTok, outTok, cost });
  const citation = retrieved[0]?.citation ?? null;
  return respond(reply, { citation: cleanCitation(citation), ...usageBody });
}

// ---------------------------------------------------------------------------
// Study-plan synthesis (PLUS only, ≤1/day sub-cap — spec §2.6)
// ---------------------------------------------------------------------------

export async function makePlan(rt: TutorRuntime, certRaw: string | null): Promise<ServiceResult> {
  const user = rt.access.user!;
  if (!rt.scope.isPlus) {
    return {
      status: 403,
      body: { error: "Study-plan synthesis is part of the PLUS coach. PLUS members get a fresh plan every day, built from their own Desk Check." },
    };
  }
  if (!certRaw || !isCertSlug(certRaw)) {
    return { status: 400, body: { error: "Pick a certification desk for the plan." } };
  }
  const cert = certRaw as CertSlug;
  const store = rt.store;
  if (!store) return unavailable();
  if (!tutorEnabled() || !rt.provider) return unavailable();
  if (await budgetExceeded(store)) return unavailable();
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
        system: TUTOR_SYSTEM_PROMPT,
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
      if (v.ok && !containsPrediction(result.text)) plan = result.text;
    } catch (e) {
      console.error(`[tutor] plan provider failed: ${e instanceof Error ? e.message : e}`);
      await store.refundPlan(user.id, day);
      return unavailable();
    }
  }
  if (plan === null) {
    await store.refundPlan(user.id, day);
    return { status: 502, body: { error: REFUSALS.ungrounded, refusal: "validator" } };
  }
  plan = stripFlagText(plan);
  await logMessage(store, {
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
  });
  await logMessage(store, {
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
  });
  return {
    status: 200,
    body: { plan, cert, verdict: readiness.verdict, usage: { plansUsed: usedPlans, planCap: planCap() } },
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
  if (await budgetExceeded(store)) return unavailable();
  const day = ptDay();
  const used = await store.tryConsumeChat(user.id, day, rt.scope.cap);
  if (used === null) {
    return {
      status: 200,
      body: {
        reply: CAP_MESSAGE(rt.scope.tier === "plus" ? null : tierAboveLine(rt.scope)),
        refusal: "cap",
        usage: { used: rt.scope.cap, cap: rt.scope.cap },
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
  const ask = `Re-evaluate my Desk Check for ${CERTS[cert].name} from my record above. Tell me where I stand in Desk Check language and the single next drill to run.`;
  let reply: string | null = null;
  let model: string | null = null;
  let inTok = 0;
  let outTok = 0;
  let cost = 0;
  let providerFailed = false;
  for (let attempt = 0; attempt < 2 && reply === null; attempt++) {
    try {
      const result = await rt.provider.chat({
        system: TUTOR_SYSTEM_PROMPT,
        groundingBlock: attempt === 0 ? groundingBlock : `${groundingBlock}\n\n${VALIDATION_RETRY_NOTE}`,
        history: [],
        message: ask,
      });
      model = result.model;
      inTok += result.inputTokens;
      outTok += result.outputTokens;
      cost += result.costMicrocents;
      const v = validateCitations(result.text, allowed);
      if (v.ok && !containsPrediction(result.text)) reply = result.text;
    } catch {
      providerFailed = true;
      break;
    }
  }
  if (providerFailed) {
    await store.refundChat(user.id, day);
    return unavailable();
  }
  if (reply === null) reply = REFUSALS.ungrounded;
  reply = stripFlagText(reply);
  await logMessage(store, {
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
  });
  await logMessage(store, {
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
  });
  return {
    status: 200,
    body: {
      reply,
      verdict: readiness.verdict,
      weakest: readiness.weakest?.domain ?? null,
      usage: { used, cap: rt.scope.cap },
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
      body: { error: "Chat history is part of the PLUS coach — PLUS members can reopen every Ask the Desk conversation." },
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
    return { status: 403, body: { error: "Chat history is part of the PLUS coach." } };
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
