import { supabaseConfigured } from "../auth.supabase.js";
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
export const PROMPT_VERSION = 1;
export function tutorEnabled() {
    const v = (process.env.TUTOR_ENABLED ?? "").toLowerCase();
    return v === "1" || v === "true" || v === "on";
}
export function anthropicKey() {
    return process.env.ANTHROPIC_API_KEY || null;
}
/** Workspace scoping for the production key (Oct 17, 2026): Eric's org key
 *  is unscoped, so Anthropic requires the `anthropic-workspace-id` header on
 *  model calls. Read from the server-only env var when set; null (send no
 *  header, exactly the pre-workspace behavior) when unset. */
export function anthropicWorkspaceId() {
    const v = (process.env.ANTHROPIC_WORKSPACE_ID ?? "").trim();
    return v ? v : null;
}
export function providerChoice() {
    if (!tutorEnabled())
        return null;
    if (supabaseConfigured()) {
        // Production mode: mock is NEVER selectable, whatever TUTOR_PROVIDER
        // says. Anthropic with a key, or dark — unconditionally fail closed.
        return anthropicKey() ? "anthropic" : null;
    }
    // Dev mode only below this line: test rigs may force the mock.
    const forced = (process.env.TUTOR_PROVIDER ?? "").toLowerCase();
    if (forced === "mock")
        return "mock";
    if (forced === "anthropic")
        return anthropicKey() ? "anthropic" : null;
    if (anthropicKey())
        return "anthropic";
    return "mock";
}
export function explainModel() {
    return process.env.TUTOR_MODEL_EXPLAIN || "claude-haiku-5-5";
}
export function planModel() {
    return process.env.TUTOR_MODEL_PLAN || "claude-sonnet-5-5";
}
export function monthlyBudgetUsd() {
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
export const DEV_EVAL_USER_IDS = [
    "eval-tutor-gate-owner",
    "eval-tutor-gate-partial",
    "eval-tutor-gate-free",
];
export function evalUserIds() {
    const fromEnv = (process.env.TUTOR_EVAL_USER_IDS ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return fromEnv.length ? [...new Set(fromEnv)] : [...DEV_EVAL_USER_IDS];
}
/** Daily chat caps by tier — the DECIDED tiering (spec §2.6). Env overrides
 *  exist for the audit rig (a cap of 5 is testable; 150 is too, just slow);
 *  defaults are the ruled values. */
export function chatCap(tier) {
    const env = tier === "free"
        ? process.env.TUTOR_CAP_FREE
        : tier === "owner"
            ? process.env.TUTOR_CAP_OWNER
            : process.env.TUTOR_CAP_PLUS;
    const fallback = tier === "free" ? 5 : tier === "owner" ? 25 : 150;
    const n = Number(env);
    return env !== undefined && Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}
/** Study-plan syntheses per day (spec §2.6 sub-cap — produces the abuse bound). */
export function planCap() {
    const n = Number(process.env.TUTOR_CAP_PLAN);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
}
/** Published per-1M-token rates (spec §1.2, Anthropic official page,
 *  Oct 17, 2026) used for cost metering. USD → microcents: $1 = 1e8. */
export const RATES_USD_PER_MTOK = {
    "claude-haiku-5-5": { in: 0.1, out: 0.5 },
    "claude-sonnet-5-5": { in: 2.0, out: 10.0 },
};
export function costMicrocents(model, inputTokens, outputTokens) {
    const rate = RATES_USD_PER_MTOK[model] ?? RATES_USD_PER_MTOK["claude-haiku-5-5"];
    const usd = (inputTokens / 1_000_000) * rate.in + (outputTokens / 1_000_000) * rate.out;
    return Math.round(usd * 100_000_000);
}
/** Rough token estimate (chars / 4) for the mock provider's metering. */
export function estimateTokens(text) {
    return Math.max(1, Math.ceil(text.length / 4));
}
