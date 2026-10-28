import { supabaseConfigured } from "./auth.supabase";
import { anthropicKey, anthropicWorkspaceId } from "./tutor/config";
import { bannedOutcomeHits } from "./career";
import type { InterviewAnswer, InterviewScoreResult } from "./gethired";

/**
 * SERVER-ONLY AI color commentary for the Get Hired interview
 * (Wave 2b) — mirrors lib/career-review.server.ts's discipline.
 *
 * LAW:
 *  · Commentary is COLOR ONLY. The interview outcome is scored by
 *    scoreInterview (lib/gethired.ts, published rubric) BEFORE this
 *    module is ever called, and nothing here can create, move,
 *    soften, or annotate that outcome. This module is never imported
 *    by the engine (asserted by construction in the audit).
 *  · It is stored SEPARATELY from the result (its own object, in a
 *    different JSON column from resultJson) and rendered BELOW the
 *    readout, under COMMENTARY_LABEL.
 *  · Provider discipline identical to career-review: production
 *    (Supabase configured) → Anthropic when keyed, else DARK (null);
 *    the deterministic provider is allowed ONLY in dev and is never
 *    selectable in production. Env override (dev only):
 *    GETHIRED_COMMENTARY_PROVIDER=anthropic|deterministic.
 *  · Any provider error → commentary absent (null), outcome
 *    unaffected. Answer text is never logged (errors carry status /
 *    error names only).
 */

export const COMMENTARY_LABEL =
  "Panel notes — generated commentary; your outcome above was scored by the published rubric and does not change with these notes.";

export interface InterviewCommentary {
  provider: string;
  label: typeof COMMENTARY_LABEL;
  text: string;
}

export type CommentaryProviderChoice = "anthropic" | "deterministic" | null;
export function commentaryProviderChoice(): CommentaryProviderChoice {
  if (supabaseConfigured()) return anthropicKey() ? "anthropic" : null;
  const forced = (process.env.GETHIRED_COMMENTARY_PROVIDER ?? "").toLowerCase();
  if (forced === "anthropic") return anthropicKey() ? "anthropic" : null;
  if (forced === "deterministic") return "deterministic";
  if (anthropicKey()) return "anthropic";
  return "deterministic";
}
export function commentaryModel(): string {
  return process.env.GETHIRED_COMMENTARY_MODEL || process.env.CAREER_REVIEW_MODEL || "claude-haiku-5-5";
}

function deterministicCommentary(result: InterviewScoreResult): string {
  const lines: string[] = [];
  const thin = result.perQuestion.filter((pq) => pq.reasons.some((r) => /brief|empty|wasn't selected/.test(r)));
  if (thin.length === 0) {
    lines.push("Every answer arrived with all four STAR parts present and its anchors set — the panel's notes are about depth, not repair: fuller boxes are where the remaining points in this rubric live.");
  } else {
    lines.push(`The panel's conversation kept returning to ${thin.length} answer${thin.length === 1 ? "" : "s"} where a STAR part or an anchor was thin or missing. Those are instruction points, not talent points — they are the fastest points to recover in a practice room.`);
  }
  if (result.materialContradiction) {
    lines.push("One exchange stood out for the wrong reason: a claim the packet could not support. Panels remember that longer than any single strong answer, which is why the rubric treats it as a cap rather than a deduction.");
  }
  lines.push("Nothing in these notes re-scores anything. They describe the shape of the sitting the rubric already measured.");
  return lines.join(" ");
}

const SYSTEM_PROMPT = `You are writing brief panel color commentary for a PRACTICE fire-service interview game. The outcome has ALREADY been scored by a published rubric and is final — you must not state, imply, predict, or soften any outcome, score, band, or real-world hiring result. Write 2–4 plain sentences of coaching color about the SHAPE of the answers (which STAR parts or anchors were thin, per the rubric reasons supplied). Never invent facts, credentials, or events. No outcome words about hiring. Reply with ONLY the commentary text.`;

async function anthropicCommentary(result: InterviewScoreResult, answers: InterviewAnswer[]): Promise<string | null> {
  const key = anthropicKey();
  if (!key) return null;
  const workspaceId = anthropicWorkspaceId();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const summary = result.perQuestion.map((pq, i) => `Q${i + 1}: ${pq.reasons.join(" ")}`).join("\n").slice(0, 4000);
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: ctrl.signal,
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", ...(workspaceId ? { "anthropic-workspace-id": workspaceId } : {}) },
      body: JSON.stringify({
        model: commentaryModel(), max_tokens: 400,
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: `Rubric reasons (ground truth — do not contradict, do not re-score):\n${summary}\n\nAnswer word counts only (no prose is graded): ${answers.map((a) => [a.situation, a.task, a.action, a.result].map((s) => s.split(/\s+/).filter(Boolean).length).join("/")).join(", ")}` }],
      }),
    });
    if (!res.ok) { console.error(`[gethired-commentary] anthropic responded ${res.status} — commentary absent.`); return null; }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join(" ").trim();
    if (!text || text.length > 1200) return null;
    if (bannedOutcomeHits(text).length > 0) { console.error("[gethired-commentary] output discarded by banned-language validation — commentary absent."); return null; }
    if (/\b(advance|hold|not selected)\b/i.test(text) && /\b(you|your outcome|score)\b/i.test(text)) return null;
    return text;
  } catch (e) {
    console.error(`[gethired-commentary] anthropic call failed (${e instanceof Error ? e.name : "unknown"}) — commentary absent.`);
    return null;
  } finally { clearTimeout(timer); }
}

/** Fire-and-safe: callers await this inside a try, and a null simply
 *  means the readout renders without a commentary block. */
export async function generateInterviewCommentary(
  result: InterviewScoreResult,
  answers: InterviewAnswer[],
): Promise<InterviewCommentary | null> {
  try {
    const choice = commentaryProviderChoice();
    if (choice === null) return null;
    if (choice === "deterministic") {
      return { provider: "deterministic-panel-notes", label: COMMENTARY_LABEL, text: deterministicCommentary(result) };
    }
    const text = await anthropicCommentary(result, answers);
    if (!text) return null;
    return { provider: `anthropic:${commentaryModel()}`, label: COMMENTARY_LABEL, text };
  } catch {
    return null;
  }
}
