import { supabaseConfigured } from "./auth.supabase";
import { anthropicKey, anthropicWorkspaceId } from "./tutor/config";
import {
  RESUME_RUBRIC,
  checkResumeText,
  validateAiFindings,
  type ResumeFinding,
} from "./career";

/**
 * SERVER-ONLY E5(b) resume review (Career Path Deep Build, 2026-10-19;
 * design: profile-enrichment exploration E5(b), activated by Eric's
 * "Ai resume support" directive, Oct 19, 2026).
 *
 * THE FENCES, as implemented — this module is where they live:
 *  1. Grounded in the published rubric only (lib/career.ts
 *     RESUME_RUBRIC, the same text the member reads in the self-check)
 *     plus the member's own document. Nothing else is in the prompt.
 *  2. Every content finding must quote the member's text VERBATIM —
 *     enforced after generation by validateAiFindings: a finding whose
 *     quote is not a substring of the submitted text is dropped, and
 *     only the drop COUNT is stored, never the dropped text.
 *  3. No hiring-outcome language, ever: the same validator drops any
 *     finding carrying a banned prediction/guarantee pattern. If an AI
 *     response loses more than half its findings to validation, the
 *     whole response is discarded and the deterministic findings are
 *     served instead, labeled with their real provider name.
 *  4. It adds nothing: the model is instructed to comment only on what
 *     is present (quoting it) or absent (naming the section). It may
 *     not invent credentials, experience, dates, or facts.
 *  5. Coaching framing only — fixes and strengths against the rubric,
 *     never a prediction about any real process.
 *  6. The member's text is processed for their feedback only: it is
 *     never logged here (errors carry status codes, not text), never
 *     stored anywhere but the member's own review record, and sent to
 *     the provider only on the member's explicit review request.
 *
 * PROVIDER DISCIPLINE (mirrors lib/tutor/config.ts): production mode
 * (Supabase configured) → Anthropic when ANTHROPIC_API_KEY is set, else
 * the review is UNAVAILABLE (null) — a fake review is never served to a
 * real customer, and the deterministic provider is never selectable in
 * production. Dev mode → the deterministic provider, which generates
 * findings ONLY from the locally computed rubric checks (traceable by
 * construction, the tutor-mock pattern), unless CAREER_REVIEW_PROVIDER
 * forces anthropic with a key.
 */

export interface ReviewOutcome {
  provider: string;
  findings: ResumeFinding[];
  dropped: number;
}

export type ReviewProviderChoice = "anthropic" | "deterministic" | null;

export function reviewProviderChoice(): ReviewProviderChoice {
  if (supabaseConfigured()) {
    return anthropicKey() ? "anthropic" : null;
  }
  const forced = (process.env.CAREER_REVIEW_PROVIDER ?? "").toLowerCase();
  if (forced === "anthropic") return anthropicKey() ? "anthropic" : null;
  if (forced === "deterministic") return "deterministic";
  if (anthropicKey()) return "anthropic";
  return "deterministic";
}

export function reviewModel(): string {
  return process.env.CAREER_REVIEW_MODEL || "claude-haiku-5-5";
}

const RUBRIC_PROMPT = RESUME_RUBRIC.map(
  (r, i) => `${i + 1}. [${r.id}] ${r.title} — Panels look for: ${r.lookFor}`,
).join("\n");

const SYSTEM_PROMPT = `You are the resume coach for The Prevention Desk, reviewing a fire-service candidate's own resume against a published rubric. You are coaching, not judging, and never predicting.

THE RUBRIC (the only standard you may apply):
${RUBRIC_PROMPT}

RULES YOU MUST FOLLOW:
- Comment only on the member's own text, which follows. Quote their exact words as evidence for every claim about content that is present.
- For something absent, name the section that is missing or thin. Never invent credentials, experience, dates, employers, or facts the member did not write.
- Never predict a hiring outcome. Do not say anything will get them an interview, an offer, or a job; do not guarantee anything; do not estimate their chances.
- Frame every finding as coaching: what the rubric asks for, what their text shows, what to fix or keep.
- Speak plainly and briefly. At most 8 findings.

OUTPUT: reply with ONLY a JSON array. Each element: {"rubricId": one of the rubric ids above, "kind": "strength" or "fix", "text": one or two sentences, "quote": an exact substring of the member's text (required for findings about present content), "section": the section name (for absence findings only)}. No other text.`;

async function anthropicReview(memberText: string, factsSummary: string): Promise<ResumeFinding[] | null> {
  const key = anthropicKey();
  if (!key) return null;
  const workspaceId = anthropicWorkspaceId();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30_000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        ...(workspaceId ? { "anthropic-workspace-id": workspaceId } : {}),
      },
      body: JSON.stringify({
        model: reviewModel(),
        max_tokens: 1500,
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [
          {
            role: "user",
            content: `Automated rubric checks already computed on this text (ground truth — do not contradict): ${factsSummary}\n\nTHE MEMBER'S RESUME TEXT:\n${memberText.slice(0, 20000)}`,
          },
        ],
      }),
    });
    if (!res.ok) {
      console.error(`[career-review] anthropic responded ${res.status} — review falls back to deterministic findings.`);
      return null;
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? [])
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("\n")
      .trim();
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start < 0 || end <= start) return null;
    const parsed = JSON.parse(text.slice(start, end + 1)) as unknown;
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
      .slice(0, 8)
      .map((x) => ({
        rubricId: String(x.rubricId ?? ""),
        kind: x.kind === "strength" ? ("strength" as const) : ("fix" as const),
        text: String(x.text ?? ""),
        quote: typeof x.quote === "string" ? x.quote : undefined,
        section: typeof x.section === "string" ? x.section : undefined,
      }));
  } catch (e) {
    console.error(
      `[career-review] anthropic call failed (${e instanceof Error ? e.name : "unknown"}) — review falls back to deterministic findings.`,
    );
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Run a review over the member's own text. Returns null ONLY when no
 * provider may serve (production without a key) — the route then
 * answers with the honest unavailable state. Otherwise always returns
 * findings whose provider name tells the truth about what made them.
 */
export async function runResumeReview(memberText: string): Promise<ReviewOutcome | null> {
  const choice = reviewProviderChoice();
  if (choice === null) return null;

  const { facts, findings: deterministic } = checkResumeText(memberText, new Date());
  if (choice === "deterministic") {
    return { provider: "deterministic-rubric", findings: deterministic, dropped: 0 };
  }

  const factsSummary =
    `words=${facts.wordCount}, approxPages=${facts.approxPages}, certLines=${facts.certLines}, ` +
    `certLinesMissingIssuerOrExpiry=${facts.certsMissingIssuerOrExpiry}, expiredCertLines=${facts.expiredCertLines.length}, ` +
    `hasExperience=${facts.hasExperience}, quantifiedBullets=${facts.quantifiedBullets}/${facts.experienceBullets}, ` +
    `hasEducation=${facts.hasEducation}, mentionsPhoto=${facts.mentionsPhoto}`;

  const raw = await anthropicReview(memberText, factsSummary);
  if (!raw || raw.length === 0) {
    return { provider: "deterministic-rubric", findings: deterministic, dropped: 0 };
  }
  const { kept, dropped } = validateAiFindings(raw, memberText);
  if (kept.length === 0 || dropped > kept.length) {
    // The AI output failed the fences more often than it passed them —
    // discard it wholesale rather than serve a censored remnant as an
    // AI review. The deterministic findings are the honest fallback.
    console.error(
      `[career-review] anthropic output discarded by validation (${dropped} dropped, ${kept.length} kept) — deterministic findings served.`,
    );
    return { provider: "deterministic-rubric", findings: deterministic, dropped };
  }
  return { provider: `anthropic:${reviewModel()}`, findings: kept, dropped };
}
