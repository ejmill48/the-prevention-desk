import { bankHashOf, questionById } from "../questions";
import { PROMPT_VERSION } from "./config";
import type { ExplanationRow } from "./types";
import type { TutorStore } from "./store";

/**
 * The explanation cache (spec §2.4): generated ONCE per question, served to
 * every tier, invalidated by bank_hash — any edit to the question's stem,
 * options, key, rationale or citation changes the hash and the next
 * request regenerates (battery F1: a stale row is never served).
 *
 * QOTD explanations live in the same table under "qotd:<question-id>" keys
 * so the visitor-facing QOTD explanation never depends on a live call
 * during page render (spec §2.6 — mistake prevention #2 in the spec).
 */

export function qotdKey(questionId: string): string {
  return `qotd:${questionId}`;
}

/** The cached explanation for a bank question IF it matches the live bank. */
export async function getCachedExplanation(
  store: TutorStore,
  questionId: string,
): Promise<ExplanationRow | null> {
  const question = questionById(questionId);
  if (!question) return null;
  const row = await store.getExplanation(questionId);
  if (!row) return null;
  if (row.bankHash !== bankHashOf(question)) return null; // stale — regenerate path
  return row;
}

export async function putCachedExplanation(
  store: TutorStore,
  questionId: string,
  explanation: string,
  citation: string | null,
  model: string,
): Promise<ExplanationRow> {
  const question = questionById(questionId);
  const row: ExplanationRow = {
    questionId,
    explanation,
    citation,
    model,
    promptVersion: PROMPT_VERSION,
    bankHash: question ? bankHashOf(question) : "",
    generatedAt: new Date().toISOString(),
  };
  await store.putExplanation(row);
  return row;
}

/** Today's QOTD tutor explanation, if one has been generated and cached. */
export async function getQotdExplanation(
  store: TutorStore,
  questionId: string,
): Promise<ExplanationRow | null> {
  const row = await store.getExplanation(qotdKey(questionId));
  if (!row) return null;
  const question = questionById(questionId);
  if (question && row.bankHash !== bankHashOf(question)) return null;
  return row;
}

export async function putQotdExplanation(
  store: TutorStore,
  questionId: string,
  explanation: string,
  citation: string | null,
  model: string,
): Promise<void> {
  const row = await store.getExplanation(qotdKey(questionId));
  // One per question per day is enforced by the caller; the row itself is
  // replaced only if the bank changed (hash) — otherwise keep the first.
  if (row) {
    const question = questionById(questionId);
    if (!question || row.bankHash === bankHashOf(question)) return;
  }
  const question = questionById(questionId);
  await store.putExplanation({
    questionId: qotdKey(questionId),
    explanation,
    citation,
    model,
    promptVersion: PROMPT_VERSION,
    bankHash: question ? bankHashOf(question) : "",
    generatedAt: new Date().toISOString(),
  });
}
