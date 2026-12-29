import { bankHashOf, qotdQuestionById, questionById } from "../questions";
import { PROMPT_VERSION } from "./config";
import type { ExplanationRow } from "./types";
import type { TutorStore } from "./store";

/**
 * The explanation cache (spec §2.4): generated ONCE per question, served to
 * every tier, invalidated by bank_hash AND prompt_version — any edit to
 * the question's stem, options, key, rationale or citation changes the
 * hash, and any prompt/material cure moves PROMPT_VERSION; either one
 * makes the next request regenerate (battery F1: a stale row is never
 * served). Inc219 closed the second leg: Inc218 de-lettered the tutor
 * material, but a pre-cure cached explanation on an unchanged bank item
 * still matched bankHash alone and would have kept serving its authored
 * option letters to students whose faces display a different order.
 * Inc219-QA01 (Dec 28, 2026) then split the fence by surface: bank
 * rows pin the generic bank record, QOTD rows pin the authoritative
 * QOTD pool record — the two are distinct source identities, and
 * neither may stand in for the other.
 *
 * QOTD explanations live in the same table under "qotd:<question-id>" keys
 * so the visitor-facing QOTD explanation never depends on a live call
 * during page render (spec §2.6 — mistake prevention #2 in the spec).
 */

export function qotdKey(questionId: string): string {
  return `qotd:${questionId}`;
}

/** A cached row is current only under the live bank AND live prompt.
 *  Fail closed: no bank record, no serve — a missing resolution never
 *  implies current. */
function isCurrent(row: ExplanationRow, questionId: string): boolean {
  if (row.promptVersion !== PROMPT_VERSION) return false;
  const question = questionById(questionId);
  return !!question && row.bankHash === bankHashOf(question);
}

/**
 * The QOTD fence — same shape, DIFFERENT source identity (Inc219-QA01
 * cure, Dec 28, 2026). A QOTD row pins the authoritative pool record
 * (qotdQuestionById), never the generic bank record: Inc219's single
 * generic fence failed open for pool items with no generic record
 * (any hash served at the current prompt version) and failed wrong
 * for pool items whose generic record differs (the generic hash
 * served, the pool record's own hash was rejected), so one cached
 * explanation could be served against a different option payload
 * than the one it was generated for. Missing, ambiguous, or held
 * pool records resolve to null and the row never serves.
 */
function isQotdCurrent(row: ExplanationRow, questionId: string): boolean {
  if (row.promptVersion !== PROMPT_VERSION) return false;
  const question = qotdQuestionById(questionId);
  return !!question && row.bankHash === bankHashOf(question);
}

/** The cached explanation for a bank question IF it matches the live bank
 *  and the live prompt version. */
export async function getCachedExplanation(
  store: TutorStore,
  questionId: string,
): Promise<ExplanationRow | null> {
  const question = questionById(questionId);
  if (!question) return null;
  const row = await store.getExplanation(questionId);
  if (!row || !isCurrent(row, questionId)) return null; // stale — regenerate path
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

/** Today's QOTD tutor explanation, if one has been generated and cached
 *  under the live QOTD pool record and prompt version. */
export async function getQotdExplanation(
  store: TutorStore,
  questionId: string,
): Promise<ExplanationRow | null> {
  const row = await store.getExplanation(qotdKey(questionId));
  if (!row || !isQotdCurrent(row, questionId)) return null;
  return row;
}

export async function putQotdExplanation(
  store: TutorStore,
  questionId: string,
  explanation: string,
  citation: string | null,
  model: string,
): Promise<void> {
  // Fail closed on the write leg too: with no authoritative pool
  // record (missing, ambiguous, or held) nothing is written and any
  // existing row is preserved untouched — it simply never serves.
  const question = qotdQuestionById(questionId);
  if (!question) return;
  const row = await store.getExplanation(qotdKey(questionId));
  // One per question per day is enforced by the caller; the row itself is
  // replaced when the QOTD record changed (hash) OR the prompt moved
  // (version) — otherwise keep the first.
  if (row && isQotdCurrent(row, questionId)) return;
  await store.putExplanation({
    questionId: qotdKey(questionId),
    explanation,
    citation,
    model,
    promptVersion: PROMPT_VERSION,
    bankHash: bankHashOf(question),
    generatedAt: new Date().toISOString(),
  });
}
