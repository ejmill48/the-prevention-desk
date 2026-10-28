import { promises as fs } from "fs";
import path from "path";
import type { SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";

/**
 * SERVER-ONLY — Fix the Work (NGR-02, Tranche Gold T4).
 *
 * This module is the ONLY place chain definitions and mastery keys exist.
 * It is imported exclusively by app/api/lab/fixwork/route.ts. No client
 * bundle, baked data file, or static/app artifact may import it or carry
 * any of its content — the harness grep proof
 * (hidden_files/build-tooling/tg_fixwork_harness.mjs) enforces that.
 *
 * CONTENT HOLD (recorded, not routed around): the real chains (egress /
 * MAQ / PDP) require (1) Watch Me First's worked-correct scripts
 * (Gold wave W4 — designed, NOT built) and (2) Eric's accuracy pass per
 * chain batch. BOTH are outstanding. The chains below are therefore
 * SYNTHETIC TEST-ONLY arithmetic work-ups: they prove the mechanics
 * (gate, locate/name/repair, re-resolve, autopsy) and teach nothing and
 * claim nothing about any real procedure. See
 * hidden_files/tranche-gold/Fix the Work - Content Hold - 2026-10-19.md.
 *
 * Gate record: public.procedure_progress (migration 0016) in
 * production. Dev mode cannot extend the shared DevFileStore without
 * editing lib/store.server.ts (outside this lane's new-files-only
 * window), so the dev face is this module's own JSON file —
 * `.devdb-fixwork.json` under PD_DEVDB_DIR ?? cwd, the same isolation
 * convention the house batteries use — keyed by (user, procedure)
 * exactly like the table. Unset PD_DEVDB_DIR preserves the house
 * default (the server cwd).
 *
 * Failure posture: reads degrade to "no progress" (the gate stays
 * CLOSED — fail-closed by construction); writes log and report
 * honestly. Nothing here ever throws into the route handler.
 *
 * W7 hardening (play-test gate findings F1–F4): migration 0016 is
 * SELECT-own only (all writes ride the service role through this
 * module); a FAILED mastery response carries no score (masteryResponseBody);
 * graded mastery attempts are throttled by the persistent burst-window
 * cooldown below (masteryCooldown); the public mastery options are
 * shuffled per call; the viewed seam is marked where it is defined.
 */

// ---------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------

export interface ProcedureProgress {
  viewedWorkedCorrectAt: string | null;
  masteryPassedAt: string | null;
  masteryScore: number | null;
  /** W7 cooldown accounting: graded attempts in the current burst
   *  window, and when the most recent graded attempt landed. */
  masteryAttempts: number;
  lastMasteryAttemptAt: string | null;
}

export interface GateState {
  open: boolean;
  viewed: boolean;
  mastery: boolean;
  /** What remains, in the order the student must clear it. */
  remaining: ("view-worked-correct" | "pass-mastery")[];
}

export interface ChainStep {
  label: string;
  /** Dana's worked line, exactly as handed in (carries her wrong value
   *  at the planted step). */
  text: string;
  value: number;
}

export interface ChainDefinition {
  round: number;
  title: string;
  /** The job Dana was given, stated up front (all factors in the stem). */
  given: string;
  steps: ChainStep[];
  /** Fading, direction one: early rounds flag THAT an error exists;
   *  later rounds do not. */
  flagsError: boolean;
  /** The planted error (null on the unfinished final round). */
  planted: { stepIndex: number; errorType: string; correctValue: number } | null;
  /** The correct value of EVERY step, for the autopsy overlay. */
  correctValues: number[];
  /** Repair choices for the planted step (includes Dana's wrong value). */
  repairOptions: number[];
  /** Final-round form: the chain stops early; the student completes it. */
  completion: { label: string; text: string; options: number[]; correctValue: number } | null;
}

/** What the route serves once the gate passes — the full chain payload,
 *  including the planted-error key the client engine grades locally
 *  against. Served ONLY behind the server-side gate; never baked. */
export interface ClientChainPayload {
  procedure: string;
  testOnly: true;
  round: number;
  roundsTotal: number;
  title: string;
  given: string;
  steps: ChainStep[];
  flagsError: boolean;
  planted: { stepIndex: number; errorType: string; correctValue: number } | null;
  correctValues: number[];
  repairOptions: number[];
  completion: { label: string; text: string; options: number[]; correctValue: number } | null;
}

interface MasteryItem {
  id: string;
  prompt: string;
  options: number[];
  /** SERVER-ONLY key. Never serialized: the public shape below is built
   *  field-by-field so this value cannot ride along. */
  key: number;
}

export interface MasteryCheckPublic {
  items: { id: string; prompt: string; options: number[] }[];
  passMark: string;
}

// ---------------------------------------------------------------------------
// Synthetic TEST-ONLY content (mechanics proof only — teaches nothing)
// ---------------------------------------------------------------------------

export const SYNTHETIC_PROCEDURE_ID = "test-only-arithmetic";

const SYNTHETIC_CHAINS: ChainDefinition[] = [
  {
    round: 1,
    title: "TEST-ONLY Chain A — Dana's arithmetic work-up",
    given:
      "TEST-ONLY given: start at 24. Dana's job: add 18, multiply by 3, subtract 26, divide by 5. This chain is a synthetic test instrument — it teaches nothing and claims nothing.",
    steps: [
      { label: "Step 1", text: "Start with 24.", value: 24 },
      { label: "Step 2", text: "Add 18 → 42.", value: 42 },
      { label: "Step 3", text: "Multiply by 3 → 136.", value: 136 },
      { label: "Step 4", text: "Subtract 26 → 110.", value: 110 },
      { label: "Step 5", text: "Divide by 5 → 22.", value: 22 },
    ],
    flagsError: true,
    planted: { stepIndex: 2, errorType: "arithmetic-slip", correctValue: 126 },
    correctValues: [24, 42, 126, 100, 20],
    repairOptions: [116, 126, 136, 146],
    completion: null,
  },
  {
    round: 2,
    title: "TEST-ONLY Chain B — Dana's arithmetic work-up",
    given:
      "TEST-ONLY given: start at 90. Dana's job: subtract 30, divide by 5, add 28, multiply by 2. This chain is a synthetic test instrument — it teaches nothing and claims nothing.",
    steps: [
      { label: "Step 1", text: "Start with 90.", value: 90 },
      { label: "Step 2", text: "Subtract 30 → 60.", value: 60 },
      { label: "Step 3", text: "Divide by 5 → 12.", value: 12 },
      { label: "Step 4", text: "Add 28 → 42.", value: 42 },
      { label: "Step 5", text: "Multiply by 2 → 84.", value: 84 },
    ],
    flagsError: false,
    planted: { stepIndex: 3, errorType: "copied-number", correctValue: 40 },
    correctValues: [90, 60, 12, 40, 80],
    repairOptions: [38, 40, 42, 70],
    completion: null,
  },
  {
    round: 3,
    title: "TEST-ONLY Chain C — Dana's unfinished work-up",
    given:
      "TEST-ONLY given: start at 15. The job: add 5, multiply by 3, subtract 12, divide by 6. Dana stopped one step early — finish the chain. This chain is a synthetic test instrument — it teaches nothing and claims nothing.",
    steps: [
      { label: "Step 1", text: "Start with 15.", value: 15 },
      { label: "Step 2", text: "Add 5 → 20.", value: 20 },
      { label: "Step 3", text: "Multiply by 3 → 60.", value: 60 },
      { label: "Step 4", text: "Subtract 12 → 48.", value: 48 },
    ],
    flagsError: false,
    planted: null,
    correctValues: [15, 20, 60, 48, 8],
    repairOptions: [],
    completion: { label: "Step 5", text: "Divide by 6 → ?", options: [6, 8, 9, 12], correctValue: 8 },
  },
];

const SYNTHETIC_MASTERY: MasteryItem[] = [
  { id: "tm-1", prompt: "TEST-ONLY mastery check: what is 36 + 27?", options: [53, 61, 63, 73], key: 63 },
  { id: "tm-2", prompt: "TEST-ONLY mastery check: what is 96 ÷ 8?", options: [11, 12, 14, 16], key: 12 },
  { id: "tm-3", prompt: "TEST-ONLY mastery check: what is 15 × 4 − 9?", options: [49, 51, 60, 69], key: 51 },
];

export function isKnownProcedure(procedure: unknown): procedure is string {
  return procedure === SYNTHETIC_PROCEDURE_ID;
}

/** Fisher–Yates shuffle of a copy — the presented option order varies
 *  per request (W7 / F2) so position carries no information across
 *  attempts. Grading is by VALUE, so order never affects the key. */
function shuffledCopy(values: number[]): number[] {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Keyless mastery check for the gate screen — prompts and options only.
 *  Built field-by-field so no key can serialize with it. The options of
 *  each item are shuffled server-side on every call (W7 / F2). */
export function masteryCheckPublic(): MasteryCheckPublic {
  return {
    items: SYNTHETIC_MASTERY.map((i) => ({ id: i.id, prompt: i.prompt, options: shuffledCopy(i.options) })),
    passMark: `All ${SYNTHETIC_MASTERY.length} correct — the mastery check is graded on the server.`,
  };
}

/** Round-robin chain payload for a gated student: the round advances
 *  with each completed chain in this sitting's client flow; the server
 *  serves round `round` (1-based, wraps are the client's call). */
export function buildChainPayload(round: number): ClientChainPayload {
  // Floor + clamp INSIDE the lib (W7 / F4): a fractional round (1.5)
  // must resolve to a real chain, never index SYNTHETIC_CHAINS[0.5]
  // (undefined) and throw. Non-finite input degrades to round 1.
  const safeRound = Number.isFinite(round) ? Math.floor(round) : 1;
  const idx = Math.min(Math.max(safeRound, 1), SYNTHETIC_CHAINS.length) - 1;
  const c = SYNTHETIC_CHAINS[idx];
  return {
    procedure: SYNTHETIC_PROCEDURE_ID,
    testOnly: true,
    round: c.round,
    roundsTotal: SYNTHETIC_CHAINS.length,
    title: c.title,
    given: c.given,
    steps: c.steps.map((s) => ({ ...s })),
    flagsError: c.flagsError,
    planted: c.planted ? { ...c.planted } : null,
    correctValues: [...c.correctValues],
    repairOptions: [...c.repairOptions],
    completion: c.completion ? { ...c.completion, options: [...c.completion.options] } : null,
  };
}

// ---------------------------------------------------------------------------
// Pure gate + grading (the harness tests these directly)
// ---------------------------------------------------------------------------

export function evaluateGate(progress: ProcedureProgress | null): GateState {
  const viewed = Boolean(progress?.viewedWorkedCorrectAt);
  const mastery = Boolean(progress?.masteryPassedAt);
  const remaining: GateState["remaining"] = [];
  if (!viewed) remaining.push("view-worked-correct");
  if (!mastery) remaining.push("pass-mastery");
  return { open: viewed && mastery, viewed, mastery, remaining };
}

export function gradeMastery(answers: unknown): { score: number; total: number; passed: boolean } {
  const total = SYNTHETIC_MASTERY.length;
  if (typeof answers !== "object" || answers === null) return { score: 0, total, passed: false };
  const map = answers as Record<string, unknown>;
  let score = 0;
  for (const item of SYNTHETIC_MASTERY) {
    if (map[item.id] === item.key) score++;
  }
  return { score, total, passed: score === total };
}

// ---------------------------------------------------------------------------
// W7 / F2 — score-oracle closure + mastery cooldown (pure; harness-driven)
// ---------------------------------------------------------------------------

/** The mastery POST response body, shaped HERE so the route cannot leak
 *  a score by accident: on a FAILED attempt the body is exactly
 *  { passed: false, total } — no score field anywhere, no per-item
 *  information (the measured play-test crack was hill-climbing the exact
 *  score over 6 POSTs). Only a PASS may carry the score:
 *  { passed: true, score, total }. */
export function masteryResponseBody(result: {
  score: number;
  total: number;
  passed: boolean;
}): { passed: boolean; total: number; score?: number } {
  if (!result.passed) return { passed: false, total: result.total };
  return { passed: true, score: result.score, total: result.total };
}

export const MASTERY_ATTEMPT_LIMIT = 8;
export const MASTERY_ATTEMPT_WINDOW_MS = 10 * 60 * 1000;

export type MasteryNow = Date | string | number;

export function masteryNowMs(now: MasteryNow): number {
  if (now instanceof Date) return now.getTime();
  if (typeof now === "number") return now;
  return Date.parse(now);
}

/**
 * Cooldown semantics shipped (W7 / F2) — a BURST window, deliberately
 * stricter than a sliding count of the last 10 minutes:
 *
 *   * `attempts` counts graded attempts in the current burst;
 *     `lastAttemptAt` is when the most recent GRADED attempt landed.
 *     Blocked (429) attempts are not graded and never move either field,
 *     so hammering the route cannot extend the wait.
 *   * The burst is live while fewer than MASTERY_ATTEMPT_WINDOW_MS have
 *     elapsed since `lastAttemptAt`; at exactly the window boundary the
 *     burst is expired (attempts in window = 0).
 *   * Blocked iff the burst is live AND attempts >= MASTERY_ATTEMPT_LIMIT
 *     (8). retryAfterMs is the remaining time until the window clears
 *     (window minus elapsed since the last graded attempt).
 *   * Recording a graded attempt (nextMasteryAttemptState): a PASS
 *     clears the accounting outright (attempts 0, lastAttemptAt null);
 *     a FAIL inside a live burst increments attempts and re-stamps
 *     lastAttemptAt (so a steady drip of attempts stays in one burst);
 *     a FAIL after the burst expired restarts the burst at 1.
 *
 * Pure over (attempts, lastAttemptAt, now): the harness drives it with
 * injected times; the route calls it with the persisted row + Date.now().
 */
export function masteryCooldown(
  attempts: number,
  lastAttemptAt: string | null,
  now: MasteryNow,
): { blocked: boolean; attemptsInWindow: number; retryAfterMs: number } {
  const count = Number.isFinite(attempts) && attempts > 0 ? Math.floor(attempts) : 0;
  if (count === 0 || !lastAttemptAt) return { blocked: false, attemptsInWindow: 0, retryAfterMs: 0 };
  const lastMs = Date.parse(lastAttemptAt);
  if (!Number.isFinite(lastMs)) return { blocked: false, attemptsInWindow: 0, retryAfterMs: 0 };
  const elapsed = masteryNowMs(now) - lastMs;
  // Clock skew (now before the last stamp) fails closed: still in-window.
  if (elapsed >= MASTERY_ATTEMPT_WINDOW_MS) {
    return { blocked: false, attemptsInWindow: 0, retryAfterMs: 0 };
  }
  const retryAfterMs = MASTERY_ATTEMPT_WINDOW_MS - Math.max(elapsed, 0);
  return {
    blocked: count >= MASTERY_ATTEMPT_LIMIT,
    attemptsInWindow: count,
    retryAfterMs: count >= MASTERY_ATTEMPT_LIMIT ? retryAfterMs : 0,
  };
}

/** The persisted transition for one GRADED attempt (see the semantics
 *  block on masteryCooldown). Pure — recordMasteryResult applies it. */
export function nextMasteryAttemptState(
  attempts: number,
  lastAttemptAt: string | null,
  now: MasteryNow,
  passed: boolean,
): { masteryAttempts: number; lastMasteryAttemptAt: string | null } {
  if (passed) return { masteryAttempts: 0, lastMasteryAttemptAt: null };
  const { attemptsInWindow } = masteryCooldown(attempts, lastAttemptAt, now);
  return {
    masteryAttempts: attemptsInWindow + 1,
    lastMasteryAttemptAt: new Date(masteryNowMs(now)).toISOString(),
  };
}

// ---------------------------------------------------------------------------
// Progress persistence (migration 0016 in production; dev JSON face here)
// ---------------------------------------------------------------------------

interface ProgressRow extends ProcedureProgress {
  userId: string;
  procedureId: string;
  updatedAt: string;
}

const DEV_PATH = path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".devdb-fixwork.json");
let devCache: Record<string, ProgressRow> | null = null;

async function devLoad(): Promise<Record<string, ProgressRow>> {
  if (devCache) return devCache;
  try {
    const raw = await fs.readFile(DEV_PATH, "utf8");
    const parsed = JSON.parse(raw) as { progress?: Record<string, ProgressRow> };
    devCache =
      typeof parsed.progress === "object" && parsed.progress !== null ? parsed.progress : {};
  } catch {
    devCache = {};
  }
  return devCache;
}

async function devPersist(): Promise<void> {
  if (!devCache) return;
  try {
    await fs.writeFile(DEV_PATH, JSON.stringify({ progress: devCache }, null, 1), "utf8");
  } catch {
    // read-only filesystem etc. — dev store degrades to in-memory
  }
}

const devKey = (userId: string, procedureId: string) => `${userId}::${procedureId}`;

export async function getProcedureProgress(
  user: SessionUser,
  procedureId: string,
): Promise<ProcedureProgress | null> {
  try {
    if (!supabaseConfigured()) {
      const db = await devLoad();
      const row = db[devKey(user.id, procedureId)];
      return row
        ? {
            viewedWorkedCorrectAt: row.viewedWorkedCorrectAt,
            masteryPassedAt: row.masteryPassedAt,
            masteryScore: row.masteryScore,
            // Rows written before W7 have no cooldown fields — default them.
            masteryAttempts: typeof row.masteryAttempts === "number" ? row.masteryAttempts : 0,
            lastMasteryAttemptAt: row.lastMasteryAttemptAt ?? null,
          }
        : null;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[fixwork] SUPABASE_SERVICE_ROLE_KEY unset — gate state unavailable (closed).");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("procedure_progress")
      .select("viewed_worked_correct_at, mastery_passed_at, mastery_score, mastery_attempts, last_mastery_attempt_at")
      .eq("user_id", user.id)
      .eq("procedure_id", procedureId)
      .maybeSingle();
    if (error) {
      console.error(`[fixwork] progress read failed for user ${user.id}: ${error.message}`);
      return null;
    }
    if (!data) return null;
    return {
      viewedWorkedCorrectAt: (data.viewed_worked_correct_at as string | null) ?? null,
      masteryPassedAt: (data.mastery_passed_at as string | null) ?? null,
      masteryScore: (data.mastery_score as number | null) ?? null,
      masteryAttempts: (data.mastery_attempts as number | null) ?? 0,
      lastMasteryAttemptAt: (data.last_mastery_attempt_at as string | null) ?? null,
    };
  } catch (e) {
    console.error(
      `[fixwork] progress read failed for user ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

async function upsertProgress(
  user: SessionUser,
  procedureId: string,
  patch: Partial<ProcedureProgress>,
): Promise<boolean> {
  const now = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      const db = await devLoad();
      const k = devKey(user.id, procedureId);
      const cur: ProgressRow = db[k] ?? {
        userId: user.id,
        procedureId,
        viewedWorkedCorrectAt: null,
        masteryPassedAt: null,
        masteryScore: null,
        masteryAttempts: 0,
        lastMasteryAttemptAt: null,
        updatedAt: now,
      };
      // First-write wins for the two timestamps: a re-view or a later
      // pass never rewrites when the gate half was first cleared.
      // Cooldown fields are NOT first-write: they take the patch value
      // outright (including the pass-clearing 0 / null).
      db[k] = {
        ...cur,
        viewedWorkedCorrectAt:
          patch.viewedWorkedCorrectAt !== undefined
            ? (cur.viewedWorkedCorrectAt ?? patch.viewedWorkedCorrectAt)
            : cur.viewedWorkedCorrectAt,
        masteryPassedAt:
          patch.masteryPassedAt !== undefined
            ? (cur.masteryPassedAt ?? patch.masteryPassedAt)
            : cur.masteryPassedAt,
        masteryScore: patch.masteryScore !== undefined ? patch.masteryScore : cur.masteryScore,
        masteryAttempts:
          patch.masteryAttempts !== undefined
            ? patch.masteryAttempts
            : (typeof cur.masteryAttempts === "number" ? cur.masteryAttempts : 0),
        lastMasteryAttemptAt:
          patch.lastMasteryAttemptAt !== undefined
            ? patch.lastMasteryAttemptAt
            : (cur.lastMasteryAttemptAt ?? null),
        updatedAt: now,
      };
      await devPersist();
      return true;
    }
    if (!supabaseAdminConfigured()) {
      console.error("[fixwork] SUPABASE_SERVICE_ROLE_KEY unset — progress not persisted.");
      return false;
    }
    const existing = await getProcedureProgress(user, procedureId);
    const row = {
      user_id: user.id,
      procedure_id: procedureId,
      viewed_worked_correct_at:
        patch.viewedWorkedCorrectAt !== undefined
          ? (existing?.viewedWorkedCorrectAt ?? patch.viewedWorkedCorrectAt)
          : (existing?.viewedWorkedCorrectAt ?? null),
      mastery_passed_at:
        patch.masteryPassedAt !== undefined
          ? (existing?.masteryPassedAt ?? patch.masteryPassedAt)
          : (existing?.masteryPassedAt ?? null),
      mastery_score: patch.masteryScore !== undefined ? patch.masteryScore : (existing?.masteryScore ?? null),
      mastery_attempts:
        patch.masteryAttempts !== undefined ? patch.masteryAttempts : (existing?.masteryAttempts ?? 0),
      last_mastery_attempt_at:
        patch.lastMasteryAttemptAt !== undefined
          ? patch.lastMasteryAttemptAt
          : (existing?.lastMasteryAttemptAt ?? null),
      updated_at: now,
    };
    const { error } = await supabaseAdmin()
      .from("procedure_progress")
      .upsert(row, { onConflict: "user_id,procedure_id" });
    if (error) {
      console.error(`[fixwork] progress write failed for user ${user.id}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(
      `[fixwork] progress write failed for user ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return false;
  }
}

/**
 * VIEWED SEAM — client-callable ONLY while procedures are synthetic
 * TEST-ONLY; before any real procedure ships, the stamp must be issued
 * server-side by the Watch Me First completion path and this action
 * removed or token-bound.
 *
 * (Play-test F3, W7: the viewed half of the gate is currently a client
 * self-attestation through POST {action:"viewed"}. That cannot be truly
 * cured until Watch Me First exists — there is no completion event to
 * bind the stamp to yet — so the honest hardening now is this named
 * seam + the unblock step recorded in the Content Hold file. Do NOT
 * ship a real procedure while this seam is still client-callable.)
 *
 * Record a worked-correct viewing. This is the seam Watch Me First
 * (NGR-03) will call when its scripts exist; today the Fix the Work
 * gate screen calls it against the synthetic TEST-ONLY procedure. */
export async function recordWorkedCorrectView(
  user: SessionUser,
  procedureId: string,
): Promise<boolean> {
  return upsertProgress(user, procedureId, { viewedWorkedCorrectAt: new Date().toISOString() });
}

/** Record a server-graded mastery attempt: the score always lands;
 *  mastery_passed_at stamps only on a pass; the W7 cooldown accounting
 *  advances via nextMasteryAttemptState (a pass clears it). `now` is
 *  injectable so the harness can drive the accounting with fixed
 *  times. Returns the fresh gate. */
export async function recordMasteryResult(
  user: SessionUser,
  procedureId: string,
  score: number,
  passed: boolean,
  now: MasteryNow = new Date(),
): Promise<GateState> {
  const existing = await getProcedureProgress(user, procedureId);
  const attemptState = nextMasteryAttemptState(
    existing?.masteryAttempts ?? 0,
    existing?.lastMasteryAttemptAt ?? null,
    now,
    passed,
  );
  await upsertProgress(user, procedureId, {
    masteryScore: score,
    masteryAttempts: attemptState.masteryAttempts,
    lastMasteryAttemptAt: attemptState.lastMasteryAttemptAt,
    ...(passed ? { masteryPassedAt: new Date(masteryNowMs(now)).toISOString() } : {}),
  });
  return evaluateGate(await getProcedureProgress(user, procedureId));
}
