import type { CertSlug } from "../types";

/** Shared shapes for the Ask the Desk tutor (spec §2). Mirrors migration
 *  0004_tutor.sql — the database is the production source of truth. */

export type TutorTier = "visitor" | "free" | "owner" | "plus";

/** Grounding depth a chunk lives at. "member" = member docs + glossary
 *  (every signed-in tier); "sample" = the free 15-Q layer; "packet" = the
 *  owned cert's full bank + packet docs. */
export type Depth = "sample" | "member" | "packet";

export interface CorpusChunk {
  id: string;
  kind: "question" | "glossary" | "cert" | "doc";
  cert: CertSlug | null;
  /** Certs this chunk can teach for (question chunks: exactly one). */
  certs: CertSlug[];
  depth: Depth;
  /** Timed Run bank chunks — packet depth for fi2, gated on Sim access. */
  sim?: boolean;
  sourceId: string;
  questionId?: string;
  bankHash?: string;
  title: string;
  text: string;
  citation: string | null;
}

export interface ExplanationRow {
  questionId: string;
  explanation: string;
  citation: string | null;
  model: string;
  promptVersion: number;
  bankHash: string;
  generatedAt: string; // ISO
}

export interface ConversationRow {
  id: string;
  userId: string;
  certScope: CertSlug | null;
  createdAt: string; // ISO
}

/** "sitehelp" = a Talk to Dispatch SITE-HELP turn (the labeled
 *  navigation scope, Oct 21, 2026 ruling) — its own kind so the log,
 *  history, and the study provider's context can keep it visibly
 *  separate from study turns forever. Migration 0023 widens the
 *  database CHECK to match. */
export type TutorMessageKind = "chat" | "explain" | "plan" | "reeval" | "qotd" | "sitehelp";

export type RefusalReason =
  | "cap"
  | "scope"
  | "ungrounded"
  | "prediction"
  | "exam-content"
  | "injection"
  | "off-topic"
  | "ahj-ruling"
  // Case-23 cure (Nov 1, 2026 — QA's adversarial-suite execution):
  // the non-exam legal/outcome refusal family. Like every value
  // here it needs NO migration — tutor_messages.refusal_reason is
  // plain text with no CHECK (see the S-4/S-5 note below).
  | "legal-outcome"
  | "validator"
  | "disabled"
  | "budget"
  // Remediation S-4/S-5 (Oct 22, 2026): feed-completeness reasons.
  // "provider-failure" = the provider call itself failed outright
  // (chat/plan/reeval/explain) and the turn was refunded — previously
  // those turns wrote NO tutor_messages row at all. "validation" /
  // "not-found" = pre-log request rejections (400/404/403-scope rows
  // written as role:"system"). DB NOTE: tutor_messages.refusal_reason
  // is plain `text` with NO CHECK constraint (0004_tutor.sql — the
  // value list there is a comment), so these values need NO migration.
  | "provider-failure"
  | "validation"
  | "not-found";

export interface MessageRow {
  id: string;
  conversationId: string | null;
  userId: string;
  role: "user" | "assistant" | "system";
  kind: TutorMessageKind;
  content: string;
  model: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  costMicrocents: number;
  refusalReason: RefusalReason | null;
  createdAt: string; // ISO
}

/** C5-1 attempt preservation (Tutor Cure Cycle 5; QA's adjudication
 *  of Run 5's E1-007): one row per NON-SERVING generation on the
 *  graded paths — the draft body + the verdict that blocked it — so
 *  a future validation-exhaustion refusal is decidable from filed
 *  evidence alone (Run 5's refusal row summed both attempts into
 *  one usage line; the drafts themselves were unrecoverable).
 *  blockKind follows the standing composition order (Cycle 4, as
 *  extended by Cycle 6): emptiness first, then the item citation
 *  fence, then the retrieved-set validator, then prediction,
 *  then completeness — the one whole-text check — last. badRefs
 *  carries the blocking check's refused references (empty for
 *  the empty, truncated, and prediction kinds, whose drafts
 *  carry no judgeable references / whose block is the draft's
 *  shape or the language itself). */
export interface GenerationAttemptRow {
  id: string;
  conversationId: string | null;
  userId: string | null;
  path: "chat-grounded" | "chat-label" | "explain" | "qotd";
  attempt: number;
  content: string;
  model: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  costMicrocents: number;
  blockKind: "empty" | "truncated" | "item-citation" | "validator" | "prediction";
  badRefs: string[];
  createdAt: string; // ISO
}

export interface UsageRow {
  userId: string;
  day: string; // YYYY-MM-DD, America/Los_Angeles
  chatMessages: number;
  planSyntheses: number;
}

/** What a provider returns for one call. Tokens/cost are the provider's own
 *  accounting (real usage for Anthropic; a deterministic estimate for the
 *  mock, priced at the same published rates so metering behaves the same). */
export interface ProviderResult {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costMicrocents: number;
  /** C6 (Tutor Cure Cycle 6): the provider's own stop signal —
   *  true when the generation was cut by the output cap
   *  (Anthropic's stop_reason "max_tokens"). The serve-time
   *  completeness fence (guard.ts isTruncatedServe) reads it as
   *  its primary signal. Optional because harness-scripted
   *  results predate it; the fence's terminal-ending check
   *  covers results that carry no signal. */
  stoppedAtCap?: boolean;
}
