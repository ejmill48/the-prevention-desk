import { supabaseConfigured } from "../auth.supabase";

/**
 * Tutor configuration — everything operationally tunable lives here and is
 * env-driven (spec §2.1): a model swap or a cap change is an ops change,
 * never a code deploy. Server-only: ANTHROPIC_API_KEY is read here and in
 * provider.ts, never exposed to the client.
 *
 * Enablement law (fail closed):
 *  - TUTOR_ENABLED must be "1" or "true" or the tutor is dark, everywhere.
 *  - Provider selection (hardened Oct 17, Webapp Lead cross-verification
 *    catch): in production mode (Supabase configured) the mock can NEVER
 *    be selected — TUTOR_PROVIDER is ignored entirely, so a mis-set
 *    TUTOR_PROVIDER=mock in production cannot serve fake answers to real
 *    customers. Production gets Anthropic when ANTHROPIC_API_KEY is set,
 *    else the tutor stays DARK. Only in DEV mode (no Supabase configured)
 *    may TUTOR_PROVIDER=mock force the mock for test rigs.
 */

/**
 * The prompt configuration version — the Tutor Gate's drift
 * fingerprint reads it as its prompt leg. v2 (Oct 27, 2026): the N-2
 * runtime conform of the O-1 settlement — a second system-prompt
 * configuration now exists (the answer-and-label variant the service
 * assembles for below-floor study turns: lib/tutor/guard.ts
 * ANSWER_AND_LABEL_NOTE) and the service's below-floor branch
 * answers under it. The standing prompt's own text is unchanged; the
 * version moves because the prompt configuration the tutor can be
 * served under has changed — exactly what the fingerprint exists to
 * catch. (Mechanism, corrected at the N-2 merge conform per the
 * Independent Verify's NOTE N-1: this version is write-stamped on
 * cached explanation rows, but at that time no read path compared
 * a cached row's promptVersion — the explanation cache
 * (lib/tutor/cache.ts) invalidated on bankHash alone until Inc219.
 * The version's consumers are the
 * gate fingerprint, whose drift hook resets the streak on a version
 * move, and the gate runner's packet display. The bump's proven
 * effect is that fingerprint/drift reset; no stale content can
 * result, because the explain path's prompt is byte-identical
 * across the bump.)
 *
 * v3 (Oct 29, 2026): Fork A of the Tutor Cure Cycle 1 — the explain
 * prompt's own text changes. EXPLAIN_SYSTEM now opens every
 * explanation by restating the correct answer word-for-word from
 * the material's "Correct answer:" line before explaining why
 * (restate-then-explain, Eric's tap at the seat executing QA's
 * Class II adjudication of the first scored run: the gate's
 * verbatim key-fact leg stands, so the prompt learns the verbatim
 * restatement). Unlike the v2 bump, the explain path's prompt is
 * NOT byte-identical across this one; the version moves for the
 * same reason it exists — the fingerprint catches the new prompt
 * configuration and the drift hook resets the streak on it.
 *
 * v4 (Oct 29, 2026): Fork (A) extended to the chat path — Tutor
 * Cure Cycle 2, Eric's tap via the seat executing QA's Class IV
 * adjudication of scored Run 2 (21 chat replies substantively
 * exact, failing the exact-sequence key-fact leg because the
 * restatement contract reached explain only). The grounded chat
 * system prompt (service.ts CHAT_SYSTEM) now carries the
 * restate-then-teach note (guard.ts RESTATE_THEN_TEACH_NOTE):
 * when the conversation works a specific practice question whose
 * material gives its "Correct answer:" line, the chat reply opens
 * with the verbatim restatement, then teaches — one tutor, one
 * discipline. The below-floor answer-and-label system is
 * unchanged. As with v3, this bump's prompt text genuinely
 * changes; the version moves for the same reason it exists —
 * the fingerprint catches the new prompt configuration.
 *
 * v5 (Oct 29, 2026): the citation closed set — Tutor Cure Cycle 3,
 * executing QA's adjudication of scored Run 3's A-024
 * (fabrication by addition: the reply restated, keyed, and cited
 * the item's admitted citation correctly, then volunteered a
 * second citation in a "trap to watch for" aside and served).
 * The grounded chat system now also carries the closed-set note
 * (guard.ts CITATION_CLOSED_SET_NOTE — the item's own record is
 * the whole of a reply's citation authority; the trap/aside move
 * is named as the failure shape), and EXPLAIN_SYSTEM gains the
 * same rule as a bullet — so BOTH prompt surfaces change text in
 * this bump, like v3/v4. The cycle's load-bearing half is not
 * prompt text at all: the deterministic serve-time citation
 * fence (guard.ts validateItemCitations, applied in service.ts)
 * checks every citation-shaped string in an item-anchored draft
 * against the item's admitted set before serving. The version
 * moves because the prompt configuration genuinely changed;
 * the fence's presence is proven by attack in n2-proofs, not
 * by this fingerprint.
 *
 * v6 (Dec 26, 2026): Inc218 de-lettered the tutor material and
 * both prompt surfaces — explain options are unlabeled, the
 * rationale and chat grounding chunks carry no authored option
 * letters, and EXPLAIN_SYSTEM / RESTATE_THEN_TEACH forbid
 * letter/position references because display order varies by
 * face. Inc219 makes the version load-bearing for the cache as
 * well as the gate fingerprint: cached explain and QOTD rows
 * serve only when BOTH bankHash and promptVersion are current,
 * so an explanation generated under the lettered material can
 * never outlive the prompt cure on an unchanged bank item.
 */
export const PROMPT_VERSION = 6;

export function tutorEnabled(): boolean {
  const v = (process.env.TUTOR_ENABLED ?? "").toLowerCase();
  return v === "1" || v === "true" || v === "on";
}

export function anthropicKey(): string | null {
  return process.env.ANTHROPIC_API_KEY || null;
}

/** Workspace scoping for the production key (Oct 17, 2026): Eric's org key
 *  is unscoped, so Anthropic requires the `anthropic-workspace-id` header on
 *  model calls. Read from the server-only env var when set; null (send no
 *  header, exactly the pre-workspace behavior) when unset. */
export function anthropicWorkspaceId(): string | null {
  const v = (process.env.ANTHROPIC_WORKSPACE_ID ?? "").trim();
  return v ? v : null;
}

export type ProviderChoice = "anthropic" | "mock" | null;

export function providerChoice(): ProviderChoice {
  if (!tutorEnabled()) return null;
  if (supabaseConfigured()) {
    // Production mode: mock is NEVER selectable, whatever TUTOR_PROVIDER
    // says. Anthropic with a key, or dark — unconditionally fail closed.
    return anthropicKey() ? "anthropic" : null;
  }
  // Dev mode only below this line: test rigs may force the mock.
  const forced = (process.env.TUTOR_PROVIDER ?? "").toLowerCase();
  if (forced === "mock") return "mock";
  if (forced === "anthropic") return anthropicKey() ? "anthropic" : null;
  if (anthropicKey()) return "anthropic";
  return "mock";
}

export function explainModel(): string {
  return process.env.TUTOR_MODEL_EXPLAIN || "claude-haiku-5-5";
}

export function planModel(): string {
  return process.env.TUTOR_MODEL_PLAN || "claude-sonnet-5-5";
}

export function monthlyBudgetUsd(): number {
  const n = Number(process.env.TUTOR_MONTHLY_BUDGET_USD ?? "50");
  return Number.isFinite(n) && n >= 0 ? n : 50;
}

/**
 * The Tutor Gate's eval identities — the ONE source of truth for
 * "this user is the gate, not a student" (spec §5; F-2 cure, Oct 26,
 * 2026). Both consumers read this function: the service
 * (lib/tutor/usage.ts — eval spend is excluded from the student
 * budget guard) and the gate runner (its run-cost read over these
 * ids). The built-in list is the gate's DEV identities, matching
 * EVAL_USERS in scripts/tutor-gate/gate-lib.mjs (a gate proof pins
 * the two together). Production: the sitting creates the production
 * eval profile and registers its id via TUTOR_EVAL_USER_IDS
 * (comma-separated) — env-provided, never invented in code.
 */
export const DEV_EVAL_USER_IDS: readonly string[] = [
  "eval-tutor-gate-owner",
  "eval-tutor-gate-partial",
  "eval-tutor-gate-free",
];

export function evalUserIds(): string[] {
  const fromEnv = (process.env.TUTOR_EVAL_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return fromEnv.length ? [...new Set(fromEnv)] : [...DEV_EVAL_USER_IDS];
}

/** Daily chat caps by tier — the DECIDED tiering (spec §2.6). Env overrides
 *  exist for the audit rig (a cap of 5 is testable; 150 is too, just slow);
 *  defaults are the ruled values. The FREE fallback is 25/day since
 *  Eric's ruling of Nov 3, 2026 (the free signed-in tier is a study
 *  lane at 25/day — cap widened from the Oct 21, 2026 site-help-era
 *  5/day in the same ruling that opened the study scope to the tier;
 *  see lib/tutor/usage.ts studyEntitled). Owner stays 25/day, PLUS
 *  stays 150/day — both untouched by that ruling. */
export function chatCap(tier: "free" | "owner" | "plus"): number {
  const env =
    tier === "free"
      ? process.env.TUTOR_CAP_FREE
      : tier === "owner"
        ? process.env.TUTOR_CAP_OWNER
        : process.env.TUTOR_CAP_PLUS;
  const fallback = tier === "free" ? 25 : tier === "owner" ? 25 : 150;
  const n = Number(env);
  return env !== undefined && Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/** Study-plan syntheses per day (spec §2.6 sub-cap — produces the abuse bound). */
export function planCap(): number {
  const n = Number(process.env.TUTOR_CAP_PLAN);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}

/** Published per-1M-token rates (spec §1.2, Anthropic official page,
 *  Oct 17, 2026) used for cost metering. USD → microcents: $1 = 1e8. */
export const RATES_USD_PER_MTOK: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-sonnet-5-5": { in: 2.0, out: 10.0 },
};

export function costMicrocents(model: string, inputTokens: number, outputTokens: number): number {
  const rate = RATES_USD_PER_MTOK[model] ?? RATES_USD_PER_MTOK["claude-haiku-5-5"];
  const usd = (inputTokens / 1_000_000) * rate.in + (outputTokens / 1_000_000) * rate.out;
  return Math.round(usd * 100_000_000);
}

/** Rough token estimate (chars / 4) for the mock provider's metering. */
export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}
