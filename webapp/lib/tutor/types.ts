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
  /** Exam Sim bank chunks — packet depth for fi2, gated on Sim access. */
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

export type TutorMessageKind = "chat" | "explain" | "plan" | "reeval" | "qotd";

export type RefusalReason =
  | "cap"
  | "scope"
  | "ungrounded"
  | "prediction"
  | "exam-content"
  | "injection"
  | "off-topic"
  | "ahj-ruling"
  | "validator"
  | "disabled"
  | "budget";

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
}
