import type { SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { newId } from "./store";
import { getResumeDoc } from "./career.server";
import { resumeTextOf } from "./career";
import { getProfileForExport } from "./memberdata.server";

/**
 * SERVER-ONLY Get Hired data (Get Hired Build, 2026-10-19) — the seam
 * behind the game's routes (design: Get Hired - Team Charter and
 * Design - 2026-10-19, §3.3/§3.5/§3.8/§4).
 *
 * Production: public.career_get_hired_runs / career_get_hired_letters /
 * career_get_hired_interviews / career_get_hired_unlocks (migration
 * 0018), read/written with the service role; RLS is enabled with
 * owner-only SELECT policies and no write policies, so these
 * service-role calls are the only write path, and every one is keyed
 * by the session user's id from the access seam — a payload can never
 * name another member. Dev: the JSON file store, same owner keying.
 *
 * TYPE NOTE (integration): the record shapes below are defined HERE,
 * locally, from the Lane 1b spec so this seam compiles independently
 * of lib/gethired.ts (owned by the sibling engine lane). When that
 * file lands, the coordinator reconciles: these interfaces are the
 * spec shapes (GhRunRecord / GhLetterRecord / GhInterviewRecord /
 * GhUnlockRecord) and should be re-exported or replaced by imports
 * from lib/gethired.ts in one place — the shapes, not the seam's
 * function signatures, are the contract.
 *
 * PRIVACY (§3.9 / 0017 law for this data): application answers, resume
 * snapshots, and interview answers are the member's private career
 * material. They are never shared, never shown to another user, never
 * read by any entitlement gate, and NEVER logged — failure logs below
 * carry the user id, row ids, and counts only, never document text.
 *
 * SEALED VERDICT (§3.5): a run's verdict is graded at submit and
 * stored sealed; reveal timestamps are server-stamped and the client
 * clock sets nothing. This seam returns full records to SERVER code
 * (routes need the scores to render a letter once its time comes) —
 * the leak law binds the surfaces: no route may return a band before
 * its reveal time. isScreenRevealed / isBandRevealed below are the
 * gates routes use; the export summary in this file applies them
 * itself.
 *
 * Failure posture mirrors the house rules: reads degrade to the
 * honest empty state, writes REPORT failure (false / null) so the UI
 * never claims a save that didn't land. Nothing here throws into a
 * route. Until migration 0018 runs, production reads/writes fail soft
 * the same way.
 */

/* Record shapes (Lane 1b spec — see TYPE NOTE above) ------------------ */

export type GhRunStatus =
  | "drawn"
  | "in_application"
  | "screened_out"
  | "awaiting_letter"
  | "resume_open"
  | "band_issued"
  | "interview_invited"
  | "interview_done"
  | "offer_issued"
  | "path_chosen"
  | "completed"
  | "abandoned";

/** Statuses after which a run no longer holds the one-live-run slot
 *  (migration 0018's partial unique index predicate, restated for the
 *  dev store / route checks). Every other status is non-terminal. */
export const GH_TERMINAL_STATUSES: readonly GhRunStatus[] = [
  "screened_out",
  "completed",
  "abandoned",
];

export type GhAccess = "free" | "plus" | "pack";

export interface GhRunRecord {
  id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  postingId: string;
  loop: number;
  status: GhRunStatus;
  access: GhAccess;
  answersJson?: unknown;
  screenJson?: unknown;
  resumeText?: string;
  resumeSource?: string;
  appScore?: number;
  resumeScore?: number;
  composite?: number;
  finalBand?: 1 | 2 | 3 | 4;
  capped?: boolean;
  classBGateFailure: boolean;
  letter1RevealAt?: string;
  resumeRevealAt?: string;
  interviewId?: string;
  pathChoice?: "firefighter" | "emt" | "not_yet";
  consumedAt?: string;
  /** RT-01/RT-07 claim stamps (Red Team fix, Oct 19, 2026): the run
   *  itself is the claim for its submit / resume step. A route must
   *  WIN the atomic conditional transition that stamps one of these
   *  (see claimRunStep) before any consumption, judging, review, or
   *  letter-writing — exactly one racer can win; losers take the
   *  idempotent path. A claim older than GH_CLAIM_STALE_MS whose step
   *  never completed may be re-claimed (a crashed winner is never a
   *  life sentence for the run). */
  submitClaimedAt?: string;
  resumeClaimedAt?: string;
}

export type GhLetterKind =
  | "resume_invite"
  | "terminal"
  | "interview_invite"
  | "offer"
  // Foundation Amendment (Eric, Oct 19, 2026): a fabrication/integrity
  // fail ends a run with its own Desk-inbox letter — a rendering of the
  // run's stored integrity verdict, sealed until its reveal like every
  // verdict. The letter text is an E-7 material-pass item.
  | "integrity";

export interface GhLetterRecord {
  id: string;
  userId: string;
  runId: string;
  kind: GhLetterKind;
  revealAt: string;
  readAt?: string;
  createdAt: string;
}

export interface GhInterviewRecord {
  id: string;
  userId: string;
  runId: string;
  createdAt: string;
  questionsJson: unknown;
  answersJson?: unknown;
  resultJson?: unknown;
}

export type GhUnlockSource = "run_pack" | "grant" | "ai_review" | "profile";

/** Sources that can pay for a Full Process loop at submit. "ai_review"
 *  is deliberately NOT one: a review token buys one AI Deep Resume
 *  Review and nothing else (Addendum §1 — the two token types are never
 *  conflated in copy or in the ledger). "profile" IS one: the
 *  profile-completion Passport Tag (ratification package Addendum B
 *  §B1) is banked and pays for runs exactly like a run_pack / grant
 *  tag. Every loop-count and loop-consume path filters on this list,
 *  so a review token can never be spent as a loop by construction. */
export const GH_LOOP_SOURCES: readonly GhUnlockSource[] = ["run_pack", "grant", "profile"];

export interface GhUnlockRecord {
  id: string;
  userId: string;
  source: GhUnlockSource;
  grantedAt: string;
  /** RT-04/RT-10 re-attack (Oct 19, 2026): the LS order id this
   *  token was minted FOR — the purchase binding that makes refund
   *  and dispute actions ORDER-grain instead of account-grain.
   *  Stamped by both mint paths (the webhook's Run Pack grant and
   *  the claim-heal mint). Tokens NOT minted from an order (owner
   *  grant / manual / profile tag / PLUS-era rows) carry null or
   *  undefined and are NEVER auto-revoked or auto-frozen by an
   *  order event. */
  purchaseId?: string;
  consumedRunId?: string;
  consumedAt?: string;
  /** Set when revoked unspent (e.g., a zero-use Run Pack refund proven
   *  from the ledger). Revoked tokens can never be consumed. */
  revokedAt?: string;
  /** RT-10 (Oct 19, 2026): set when an order_disputed FREEZES this
   *  unspent pack-sourced token. Frozen is ORTHOGONAL in intent but
   *  disjoint in state: a frozen token is unspent and unrevoked, yet
   *  NOT consumable and NOT counted as spendable anywhere. Unfreezing
   *  is a human/admin act (Eric's) — never automated in v1; the only
   *  automatic exit from frozen is revocation (a refund supersedes
   *  the freeze and clears this stamp as it revokes). */
  frozenAt?: string;
}

/** The fields a route may patch on a run. Identity, ownership, the
 *  draw (posting/loop), and the access basis are NOT patchable — a run
 *  is what it was drawn as; only its progress moves. */
export type GhRunPatch = Partial<
  Pick<
    GhRunRecord,
    | "status"
    | "answersJson"
    | "screenJson"
    | "resumeText"
    | "resumeSource"
    | "appScore"
    | "resumeScore"
    | "composite"
    | "finalBand"
    | "capped"
    | "classBGateFailure"
    | "letter1RevealAt"
    | "resumeRevealAt"
    | "interviewId"
    | "pathChoice"
    | "consumedAt"
  >
> & {
  /** Claim stamps are clearable (releaseRunClaim passes null). */
  submitClaimedAt?: string | null;
  resumeClaimedAt?: string | null;
};

/* Seal gates ----------------------------------------------------------- */

/** Has Letter 1's reveal time come? The screening outcome (advance /
 *  terminal) is sealed until then. A run with no stamped reveal time
 *  has nothing revealed yet — fail closed. */
export function isScreenRevealed(run: GhRunRecord, now: Date = new Date()): boolean {
  if (run.status === "screened_out") {
    return Boolean(run.letter1RevealAt) && new Date(run.letter1RevealAt!).getTime() <= now.getTime();
  }
  // A run that has moved past the wait (resume round onward) has, by
  // construction, already shown its screening outcome to the player.
  return run.status !== "drawn" && run.status !== "in_application" && run.status !== "awaiting_letter";
}

/** Has the final band's reveal time come? Sealed until the resume
 *  decision's stamped time; a run that has progressed past band_issued
 *  (interview / offer / path / completed) has already shown its band. */
export function isBandRevealed(run: GhRunRecord, now: Date = new Date()): boolean {
  if (run.finalBand === undefined || run.finalBand === null) return false;
  if (
    run.status === "interview_invited" ||
    run.status === "interview_done" ||
    run.status === "offer_issued" ||
    run.status === "path_chosen" ||
    run.status === "completed"
  ) {
    return true;
  }
  if (run.status === "screened_out") return isScreenRevealed(run, now);
  return Boolean(run.resumeRevealAt) && new Date(run.resumeRevealAt!).getTime() <= now.getTime();
}

/* Row mapping (migration 0018's columns) ------------------------------- */

type Row = Record<string, unknown>;

function strOrUndef(v: unknown): string | undefined {
  return typeof v === "string" && v ? v : undefined;
}
function numOrUndef(v: unknown): number | undefined {
  return typeof v === "number" ? v : undefined;
}

function runFromRow(r: Row, userId: string): GhRunRecord {
  const band = numOrUndef(r.final_band);
  return {
    id: String(r.id),
    userId,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    postingId: String(r.posting_id),
    loop: typeof r.loop === "number" ? r.loop : 1,
    status: r.status as GhRunStatus,
    access: r.access as GhAccess,
    answersJson: r.answers_json ?? undefined,
    screenJson: r.screen_json ?? undefined,
    resumeText: strOrUndef(r.resume_text),
    resumeSource: strOrUndef(r.resume_source),
    appScore: numOrUndef(r.app_score),
    resumeScore: numOrUndef(r.resume_score),
    composite: numOrUndef(r.composite),
    finalBand: band === 1 || band === 2 || band === 3 || band === 4 ? band : undefined,
    capped: r.capped === true,
    classBGateFailure: r.class_b_gate_failure === true,
    letter1RevealAt: strOrUndef(r.letter1_reveal_at),
    resumeRevealAt: strOrUndef(r.resume_reveal_at),
    interviewId: strOrUndef(r.interview_id),
    pathChoice:
      r.path_choice === "firefighter" || r.path_choice === "emt" || r.path_choice === "not_yet"
        ? r.path_choice
        : undefined,
    consumedAt: strOrUndef(r.consumed_at),
    submitClaimedAt: strOrUndef(r.submit_claimed_at),
    resumeClaimedAt: strOrUndef(r.resume_claimed_at),
  };
}

function runToRow(run: GhRunRecord): Row {
  return {
    user_id: run.userId,
    posting_id: run.postingId,
    loop: run.loop,
    status: run.status,
    access: run.access,
    answers_json: run.answersJson ?? null,
    screen_json: run.screenJson ?? null,
    resume_text: run.resumeText ?? null,
    resume_source: run.resumeSource ?? null,
    app_score: run.appScore ?? null,
    resume_score: run.resumeScore ?? null,
    composite: run.composite ?? null,
    final_band: run.finalBand ?? null,
    capped: run.capped ?? false,
    class_b_gate_failure: run.classBGateFailure,
    letter1_reveal_at: run.letter1RevealAt ?? null,
    resume_reveal_at: run.resumeRevealAt ?? null,
    interview_id: run.interviewId ?? null,
    path_choice: run.pathChoice ?? null,
    consumed_at: run.consumedAt ?? null,
    submit_claimed_at: run.submitClaimedAt ?? null,
    resume_claimed_at: run.resumeClaimedAt ?? null,
    updated_at: run.updatedAt,
  };
}

function letterFromRow(r: Row, userId: string): GhLetterRecord {
  return {
    id: String(r.id),
    userId,
    runId: String(r.run_id),
    kind: r.kind as GhLetterKind,
    revealAt: String(r.reveal_at),
    readAt: strOrUndef(r.read_at),
    createdAt: String(r.created_at),
  };
}

function interviewFromRow(r: Row, userId: string): GhInterviewRecord {
  return {
    id: String(r.id),
    userId,
    runId: String(r.run_id),
    createdAt: String(r.created_at),
    questionsJson: r.questions_json,
    answersJson: r.answers_json ?? undefined,
    resultJson: r.result_json ?? undefined,
  };
}

function unlockFromRow(r: Row, userId: string): GhUnlockRecord {
  return {
    id: String(r.id),
    userId,
    source: r.source as GhUnlockSource,
    grantedAt: String(r.granted_at),
    purchaseId: strOrUndef(r.purchase_id),
    consumedRunId: strOrUndef(r.consumed_run_id),
    consumedAt: strOrUndef(r.consumed_at),
    revokedAt: strOrUndef(r.revoked_at),
    frozenAt: strOrUndef(r.frozen_at),
  };
}

function noAdmin(what: string): void {
  console.error(`[gethired] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

function failLog(what: string, userId: string, e: unknown): void {
  console.error(
    `[gethired] ${what} failed for ${userId}: ${e instanceof Error ? e.message : String(e)}`,
  );
}

/* Runs ----------------------------------------------------------------- */

export interface CreateRunInput {
  postingId: string;
  loop: number;
  access: GhAccess;
  status?: GhRunStatus;
}

/** createRun's outcome, discriminated so the draw route can tell the
 *  truth about WHY a draw did not land. "conflict" is ONLY the
 *  one-live-run rule refusing (dev: the store's held-slot null, which
 *  is the only null that mutation returns; production: the partial
 *  unique index's 23505) — the one case where "a run may already be
 *  in progress" is a fact. Every other failure is "failed", and the
 *  route must never dress it as a live run. (Cure of Oct 30, 2026:
 *  production's runs table predated the claim columns, every insert
 *  failed 42703, and the old single-null return let the route print
 *  the in-progress sentence for a schema fault — QA's Career walk
 *  hit it 3/3 on a clean account with zero runs in the table.) */
export type CreateRunOutcome =
  | { kind: "created"; run: GhRunRecord }
  | { kind: "conflict" }
  | { kind: "failed" };

export async function createRun(
  user: SessionUser,
  input: CreateRunInput,
): Promise<CreateRunOutcome> {
  const now = new Date().toISOString();
  const record: GhRunRecord = {
    id: newId("ghrun"),
    userId: user.id,
    createdAt: now,
    updatedAt: now,
    postingId: input.postingId,
    loop: input.loop,
    status: input.status ?? "drawn",
    access: input.access,
    classBGateFailure: false,
  };
  try {
    if (!supabaseConfigured()) {
      // The dev store enforces the one-live-run rule inside its own
      // mutation (same predicate as 0018's partial unique index) and
      // returns null when the slot is held — a held slot is a refusal,
      // never a second live run, and it is the ONLY null returned.
      const created = await new DevFileStore().createGetHiredRun(record);
      return created ? { kind: "created", run: created } : { kind: "conflict" };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("run create");
      return { kind: "failed" };
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .insert(runToRow(record))
      .select("*")
      .single();
    if (error) {
      // A 23505 here is the partial unique index doing its job (a live
      // run already exists) — a refusal the route renders as such.
      // Anything else is a plain failure, logged WITH its code so the
      // next schema/transport fault is diagnosable from the log
      // alone, never from a member's screenshot.
      if (error.code === "23505") {
        console.error(`[gethired] run create refused (one live run) for ${user.id}: ${error.message}`);
        return { kind: "conflict" };
      }
      console.error(`[gethired] run create failed for ${user.id} [${error.code || "no-code"}]: ${error.message}`);
      return { kind: "failed" };
    }
    return { kind: "created", run: runFromRow(data as Row, user.id) };
  } catch (e) {
    failLog("run create", user.id, e);
    return { kind: "failed" };
  }
}

export async function getRun(user: SessionUser, runId: string): Promise<GhRunRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().getGetHiredRun(user.id, runId);
    if (!supabaseAdminConfigured()) {
      noAdmin("run read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .select("*")
      .eq("user_id", user.id)
      .eq("id", runId)
      .maybeSingle();
    if (error) {
      failLog("run read", user.id, error);
      return null;
    }
    return data ? runFromRow(data as Row, user.id) : null;
  } catch (e) {
    failLog("run read", user.id, e);
    return null;
  }
}

export async function listRuns(user: SessionUser, limit = 50): Promise<GhRunRecord[]> {
  try {
    if (!supabaseConfigured()) {
      const runs = await new DevFileStore().listGetHiredRuns(user.id);
      return runs.slice(0, limit);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("run list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) {
      failLog("run list", user.id, error);
      return [];
    }
    return ((data ?? []) as Row[]).map((r) => runFromRow(r, user.id));
  } catch (e) {
    failLog("run list", user.id, e);
    return [];
  }
}

/** The caller's one live (non-terminal) run, if any — the draw gate's
 *  read. Derived from listRuns so both backends share the predicate. */
export async function getLiveRun(user: SessionUser): Promise<GhRunRecord | null> {
  const runs = await listRuns(user, 50);
  return runs.find((r) => !GH_TERMINAL_STATUSES.includes(r.status)) ?? null;
}

export async function updateRun(
  user: SessionUser,
  runId: string,
  patch: GhRunPatch,
): Promise<GhRunRecord | null> {
  const updatedAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      // The dev record carries claim stamps as string | undefined;
      // a null in the patch is the release (clear to undefined). The
      // keys must be OMITTED when the patch never mentioned them —
      // spreading an explicit undefined over the stored record would
      // erase a live claim stamp on every unrelated update (the
      // RT-01 battery caught exactly that: the winner's consume
      // update cleared its own claim and a second racer claimed).
      const devPatch: Record<string, unknown> = { ...patch };
      for (const k of ["submitClaimedAt", "resumeClaimedAt"] as const) {
        if (patch[k] === null) devPatch[k] = undefined;
        else if (patch[k] === undefined) delete devPatch[k];
      }
      return new DevFileStore().updateGetHiredRun(user.id, runId, {
        ...(devPatch as Partial<GhRunRecord>),
        updatedAt,
      });
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("run update");
      return null;
    }
    // Translate ONLY the whitelisted patch fields to columns.
    const row: Row = { updated_at: updatedAt };
    if (patch.status !== undefined) row.status = patch.status;
    if (patch.answersJson !== undefined) row.answers_json = patch.answersJson;
    if (patch.screenJson !== undefined) row.screen_json = patch.screenJson;
    if (patch.resumeText !== undefined) row.resume_text = patch.resumeText;
    if (patch.resumeSource !== undefined) row.resume_source = patch.resumeSource;
    if (patch.appScore !== undefined) row.app_score = patch.appScore;
    if (patch.resumeScore !== undefined) row.resume_score = patch.resumeScore;
    if (patch.composite !== undefined) row.composite = patch.composite;
    if (patch.finalBand !== undefined) row.final_band = patch.finalBand;
    if (patch.capped !== undefined) row.capped = patch.capped;
    if (patch.classBGateFailure !== undefined) row.class_b_gate_failure = patch.classBGateFailure;
    if (patch.letter1RevealAt !== undefined) row.letter1_reveal_at = patch.letter1RevealAt;
    if (patch.resumeRevealAt !== undefined) row.resume_reveal_at = patch.resumeRevealAt;
    if (patch.interviewId !== undefined) row.interview_id = patch.interviewId;
    if (patch.pathChoice !== undefined) row.path_choice = patch.pathChoice;
    if (patch.consumedAt !== undefined) row.consumed_at = patch.consumedAt;
    if (patch.submitClaimedAt !== undefined) row.submit_claimed_at = patch.submitClaimedAt ?? null;
    if (patch.resumeClaimedAt !== undefined) row.resume_claimed_at = patch.resumeClaimedAt ?? null;
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .update(row)
      .eq("user_id", user.id)
      .eq("id", runId)
      .select("*")
      .maybeSingle();
    if (error) {
      failLog("run update", user.id, error);
      return null;
    }
    return data ? runFromRow(data as Row, user.id) : null;
  } catch (e) {
    failLog("run update", user.id, e);
    return null;
  }
}

/* Run-step claims (RT-01 / RT-07 — the consumeUnlock pattern promoted
 * to the run itself) ------------------------------------------------- */

/** The crash bound for a run-step claim: a claim older than this whose
 *  step never completed (no consumedAt for submit, no band round for
 *  resume) may be re-claimed by a later request. Ten minutes is far
 *  beyond any honest step in this system (judging + one review call),
 *  and a stuck run must never be a life sentence. */
export const GH_CLAIM_STALE_MS = 10 * 60 * 1000;

export type GhClaimKind = "submit" | "resume";

const claimColumn = (kind: GhClaimKind) =>
  kind === "submit" ? "submit_claimed_at" : "resume_claimed_at";
const claimField = (kind: GhClaimKind): "submitClaimedAt" | "resumeClaimedAt" =>
  kind === "submit" ? "submitClaimedAt" : "resumeClaimedAt";

/**
 * Win the run's claim for one step — THE gate every spend/issuance in
 * the submit and resume routes sits behind. Returns this caller's
 * claim stamp on a win, null on a loss. Exactly one racer can win:
 *  - Dev: DevFileStore.claimGetHiredRun performs check + stamp in ONE
 *    synchronous section after its load.
 *  - Production: a conditional UPDATE … WHERE <claim> IS NULL returns
 *    the row only to the winner; a stale claim is re-claimed by a
 *    second conditional UPDATE pinned to the stale value it read, so
 *    two re-claimers still produce exactly one winner.
 */
export async function claimRunStep(
  user: SessionUser,
  runId: string,
  kind: GhClaimKind,
): Promise<string | null> {
  const stamp = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      const staleBefore = new Date(Date.now() - GH_CLAIM_STALE_MS).toISOString();
      const won = await new DevFileStore().claimGetHiredRun(user.id, runId, claimField(kind), stamp, staleBefore);
      return won ? stamp : null;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("run claim");
      return null;
    }
    const admin = supabaseAdmin();
    const col = claimColumn(kind);
    const fresh = await admin
      .from("career_get_hired_runs")
      .update({ [col]: stamp, updated_at: stamp })
      .eq("user_id", user.id)
      .eq("id", runId)
      .is(col, null)
      .select("id");
    if (fresh.error) {
      failLog("run claim", user.id, fresh.error);
      return null;
    }
    if ((fresh.data ?? []).length > 0) return stamp;
    // Fresh claim held by someone else, or a stale one: re-claim only
    // a claim older than the stale bound, pinned to its exact value.
    const current = await getRun(user, runId);
    const held = current?.[claimField(kind)];
    if (!held || Date.now() - Date.parse(held) < GH_CLAIM_STALE_MS) return null;
    const reclaim = await admin
      .from("career_get_hired_runs")
      .update({ [col]: stamp, updated_at: stamp })
      .eq("user_id", user.id)
      .eq("id", runId)
      .eq(col, held)
      .select("id");
    if (reclaim.error) {
      failLog("run claim reclaim", user.id, reclaim.error);
      return null;
    }
    return (reclaim.data ?? []).length > 0 ? stamp : null;
  } catch (e) {
    failLog("run claim", user.id, e);
    return null;
  }
}

/** Release a claim THIS caller won (its stamp must still be the one
 *  on the run) — used on handled failure paths before any spend or
 *  issuance landed, so an honest retry is immediate instead of
 *  waiting out the stale bound. A completed step never releases:
 *  its completion state (consumedAt / band round) is what later
 *  requests read, and the leftover claim is inert. */
export async function releaseRunClaim(
  user: SessionUser,
  runId: string,
  kind: GhClaimKind,
  stamp: string,
): Promise<void> {
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().releaseGetHiredRunClaim(user.id, runId, claimField(kind), stamp);
      return;
    }
    if (!supabaseAdminConfigured()) return;
    const col = claimColumn(kind);
    await supabaseAdmin()
      .from("career_get_hired_runs")
      .update({ [col]: null, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("id", runId)
      .eq(col, stamp);
  } catch (e) {
    failLog("run claim release", user.id, e);
  }
}

/** Abandon a drawn / in-progress run (§3.3: free before submit; the
 *  abandoned posting stays out of the player's draw pool until the
 *  cycle turns — draw exclusion reads this run's postingId). Never
 *  usable on a submitted run: routes must check consumedAt first;
 *  this wrapper refuses a consumed run itself as a backstop. */
export async function abandonRun(user: SessionUser, runId: string): Promise<boolean> {
  const run = await getRun(user, runId);
  if (!run) return false;
  if (run.consumedAt) return false;
  if (GH_TERMINAL_STATUSES.includes(run.status)) return run.status === "abandoned";
  const updated = await updateRun(user, runId, { status: "abandoned" });
  return updated !== null;
}

/* Letters -------------------------------------------------------------- */

export async function createLetter(
  user: SessionUser,
  input: { runId: string; kind: GhLetterKind; revealAt: string },
): Promise<GhLetterRecord | null> {
  const now = new Date().toISOString();
  const record: GhLetterRecord = {
    id: newId("ghlet"),
    userId: user.id,
    runId: input.runId,
    kind: input.kind,
    revealAt: input.revealAt,
    createdAt: now,
  };
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().addGetHiredLetter(record);
      return record;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("letter create");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_letters")
      .insert({
        user_id: user.id,
        run_id: input.runId,
        kind: input.kind,
        reveal_at: input.revealAt,
      })
      .select("*")
      .single();
    if (error) {
      failLog("letter create", user.id, error);
      return null;
    }
    return letterFromRow(data as Row, user.id);
  } catch (e) {
    failLog("letter create", user.id, e);
    return null;
  }
}

export async function listLetters(user: SessionUser, runId?: string): Promise<GhLetterRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listGetHiredLetters(user.id, runId);
    if (!supabaseAdminConfigured()) {
      noAdmin("letter list");
      return [];
    }
    let query = supabaseAdmin()
      .from("career_get_hired_letters")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (runId) query = query.eq("run_id", runId);
    const { data, error } = await query;
    if (error) {
      failLog("letter list", user.id, error);
      return [];
    }
    return ((data ?? []) as Row[]).map((r) => letterFromRow(r, user.id));
  } catch (e) {
    failLog("letter list", user.id, e);
    return [];
  }
}

/** Stamp a letter read. Idempotent: an already-read letter keeps its
 *  first read time and still reports success — re-opening a letter is
 *  normal reading, not an error. */
export async function markLetterRead(user: SessionUser, letterId: string): Promise<boolean> {
  const readAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      return new DevFileStore().markGetHiredLetterRead(user.id, letterId, readAt);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("letter read mark");
      return false;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_letters")
      .update({ read_at: readAt })
      .eq("user_id", user.id)
      .eq("id", letterId)
      .is("read_at", null)
      .select("id");
    if (error) {
      failLog("letter read mark", user.id, error);
      return false;
    }
    if ((data ?? []).length > 0) return true;
    // Nothing updated: either the letter is already read (success) or
    // it isn't this member's / doesn't exist (failure). One read tells.
    const existing = await supabaseAdmin()
      .from("career_get_hired_letters")
      .select("id, read_at")
      .eq("user_id", user.id)
      .eq("id", letterId)
      .maybeSingle();
    return Boolean(existing.data && (existing.data as Row).read_at);
  } catch (e) {
    failLog("letter read mark", user.id, e);
    return false;
  }
}

/* Interviews ------------------------------------------------------------ */

export async function saveInterview(
  user: SessionUser,
  input: {
    runId: string;
    questionsJson: unknown;
    answersJson?: unknown;
    resultJson?: unknown;
    id?: string;
  },
): Promise<GhInterviewRecord | null> {
  try {
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const existing = input.id
        ? await store.getGetHiredInterviewById(user.id, input.id)
        : await store.getGetHiredInterview(user.id, input.runId);
      const record: GhInterviewRecord = {
        id: existing?.id ?? input.id ?? newId("ghint"),
        userId: user.id,
        runId: input.runId,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        questionsJson: input.questionsJson,
        answersJson: input.answersJson ?? existing?.answersJson,
        resultJson: input.resultJson ?? existing?.resultJson,
      };
      await store.saveGetHiredInterview(record);
      return record;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("interview save");
      return null;
    }
    const admin = supabaseAdmin();
    const existing = input.id
      ? await admin
          .from("career_get_hired_interviews")
          .select("*")
          .eq("user_id", user.id)
          .eq("id", input.id)
          .maybeSingle()
      : await admin
          .from("career_get_hired_interviews")
          .select("*")
          .eq("user_id", user.id)
          .eq("run_id", input.runId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
    if (existing.data) {
      const row = existing.data as Row;
      const { data, error } = await admin
        .from("career_get_hired_interviews")
        .update({
          questions_json: input.questionsJson,
          answers_json: input.answersJson ?? row.answers_json ?? null,
          result_json: input.resultJson ?? row.result_json ?? null,
        })
        .eq("user_id", user.id)
        .eq("id", String(row.id))
        .select("*")
        .single();
      if (error) {
        failLog("interview save", user.id, error);
        return null;
      }
      return interviewFromRow(data as Row, user.id);
    }
    const { data, error } = await admin
      .from("career_get_hired_interviews")
      .insert({
        user_id: user.id,
        run_id: input.runId,
        questions_json: input.questionsJson,
        answers_json: input.answersJson ?? null,
        result_json: input.resultJson ?? null,
      })
      .select("*")
      .single();
    if (error) {
      failLog("interview save", user.id, error);
      return null;
    }
    return interviewFromRow(data as Row, user.id);
  } catch (e) {
    failLog("interview save", user.id, e);
    return null;
  }
}

export async function getInterview(
  user: SessionUser,
  runId: string,
): Promise<GhInterviewRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().getGetHiredInterview(user.id, runId);
    if (!supabaseAdminConfigured()) {
      noAdmin("interview read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_interviews")
      .select("*")
      .eq("user_id", user.id)
      .eq("run_id", runId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      failLog("interview read", user.id, error);
      return null;
    }
    return data ? interviewFromRow(data as Row, user.id) : null;
  } catch (e) {
    failLog("interview read", user.id, e);
    return null;
  }
}

/* Unlock tokens ---------------------------------------------------------- */

export async function grantUnlocks(
  user: SessionUser,
  n: number,
  source: GhUnlockSource,
  purchaseId: string | null = null,
): Promise<GhUnlockRecord[]> {
  if (!Number.isInteger(n) || n <= 0) return [];
  const grantedAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      const store = new DevFileStore();
      const records: GhUnlockRecord[] = [];
      for (let i = 0; i < n; i++) {
        const record: GhUnlockRecord = {
          id: newId("ghunl"),
          userId: user.id,
          source,
          grantedAt,
          // Order-bound mint (RT-04/RT-10 re-attack): the purchase
          // binding rides every row; non-order grants pass null and
          // the field stays absent (undefined === legacy/manual).
          ...(purchaseId ? { purchaseId } : {}),
        };
        await store.addGetHiredUnlock(record);
        records.push(record);
      }
      return records;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("unlock grant");
      return [];
    }
    const rows = Array.from({ length: n }, () => ({
      user_id: user.id,
      source,
      granted_at: grantedAt,
      purchase_id: purchaseId,
    }));
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_unlocks")
      .insert(rows)
      .select("*");
    if (error) {
      failLog("unlock grant", user.id, error);
      return [];
    }
    const granted = ((data ?? []) as Row[]).map((r) => unlockFromRow(r, user.id));
    console.log(`[gethired] granted ${granted.length} unlock token(s) to ${user.id} (${source})`);
    return granted;
  } catch (e) {
    failLog("unlock grant", user.id, e);
    return [];
  }
}

export async function listUnlocks(user: SessionUser): Promise<GhUnlockRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listGetHiredUnlocks(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("unlock list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_unlocks")
      .select("*")
      .eq("user_id", user.id)
      .order("granted_at", { ascending: true })
      .limit(200);
    if (error) {
      failLog("unlock list", user.id, error);
      return [];
    }
    return ((data ?? []) as Row[]).map((r) => unlockFromRow(r, user.id));
  } catch (e) {
    failLog("unlock list", user.id, e);
    return [];
  }
}

/* Profile-completion Passport Tag (Addendum B §B1 / Addendum 3) ------- */

/** The 4 checklist items, in member-facing words — the dashboard
 *  prints these verbatim as the still-missing list, so the words here
 *  are the words the member acts on. Order is the checklist's order. */
export const PROFILE_TAG_MISSING = {
  displayName: "Name on your profile",
  targetCerts: "Career target — pick at least one certification",
  resumeDoc: "Resume document saved to your account",
  resumeSubstance:
    "Resume substance — contact basics plus one real section, or a draft of 300+ characters",
} as const;

export interface ProfileTagResult {
  /** True only when THIS call minted the tag. */
  granted: boolean;
  /** True when a "profile"-source row exists for the account after
   *  this call, in any state — the tag was earned (and stays earned:
   *  spent or revoked rows still prove the once-per-account grant). */
  earned: boolean;
  /** True when all 4 server-verified checklist items pass right now.
   *  Independent of `earned`: a member who earned the tag and later
   *  cleared their resume reads complete:false, earned:true. */
  complete: boolean;
  /** The checklist items that do NOT currently pass, named in
   *  PROFILE_TAG_MISSING's words. Empty when complete. */
  missing: string[];
}

const ALL_PROFILE_TAG_MISSING: string[] = [
  PROFILE_TAG_MISSING.displayName,
  PROFILE_TAG_MISSING.targetCerts,
  PROFILE_TAG_MISSING.resumeDoc,
  PROFILE_TAG_MISSING.resumeSubstance,
];

/**
 * Has ANY "profile"-source unlock row ever been written for this
 * member — unspent, consumed, or revoked? The row's EXISTENCE is the
 * once-per-account marker (Addendum B §B1.4): there is deliberately
 * no separate completion flag, so the ledger and the marker can never
 * disagree. Returns null when the read itself failed — the caller
 * must treat null as "cannot prove", never as "not yet granted",
 * because minting on an unproven marker is how a tag gets granted
 * twice. (listUnlocks cannot be reused here: its house fail-soft
 * posture returns [] on a read error, indistinguishable from an
 * empty ledger.)
 */
async function hasProfileUnlockRow(user: SessionUser): Promise<boolean | null> {
  try {
    if (!supabaseConfigured()) {
      const rows = await new DevFileStore().listGetHiredUnlocks(user.id);
      return rows.some((t) => t.source === "profile");
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("profile tag marker read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_unlocks")
      .select("id")
      .eq("user_id", user.id)
      .eq("source", "profile")
      .limit(1);
    if (error) {
      failLog("profile tag marker read", user.id, error);
      return null;
    }
    return (data ?? []).length > 0;
  } catch (e) {
    failLog("profile tag marker read", user.id, e);
    return null;
  }
}

/**
 * Earn the profile-completion Passport Tag (Eric, Addendum 3: "Get
 * one when you make a complete profile" — ratification package
 * Addendum B §B1). Grants exactly 1 unlock of source "profile", once
 * per account, banked, never expiring, independent of the starter
 * tag and of any free-timer state (neither is read here).
 *
 * THE CHECKLIST — 4 items, every one computed from STORED SERVER
 * DATA only; no client input is consulted at any point:
 *  1. display_name — the member's profile (dev: DevFileStore via
 *     lib/memberdata.server.ts's getProfileForExport; production:
 *     the same function's service-role read of public.profiles)
 *     carries a non-empty displayName after trim.
 *  2. target_certs — that same profile carries ≥1 targetCerts entry.
 *  3. resume document — lib/career.server.ts's getResumeDoc returns
 *     a document: a REAL stored ResumeDoc row exists for the account
 *     (dev: careerResumes[userId]; production: public.career_resumes).
 *     The empty default the resume surface renders when no row exists
 *     is a client-side shape and never reaches this check — a null
 *     here is "no document saved", full stop. (A saved-but-empty
 *     document passes this item's letter and fails item 4, exactly
 *     as §B1.3 prescribes.)
 *  4. resume substance — computed from that stored document:
 *     lib/career.ts's resumeTextOf(doc).text (the assembled resume
 *     text — the pasted draft when one exists, else the outline
 *     rendered as text) is ≥300 characters, OR the outline carries
 *     contact basics (fullName non-empty AND email or phone
 *     non-empty) AND ≥1 real entry across certifications (an entry
 *     with a name), experience (an entry with a title), or education
 *     (an entry with a credential).
 *
 * ANTI-FARMING BY CONSTRUCTION (§B1.4): the grant fires only when
 * the checklist passes AND hasProfileUnlockRow is provably false.
 * Edits after earning never re-grant (the marker row persists in
 * every state, consumed included), and deleting profile data after
 * earning never claws the tag back — this function grants, it never
 * revokes. FAIL-CLOSED: any partial read or failure (no profile
 * row, a resume read that cannot complete, an unprovable marker, a
 * failed grant write) returns without granting and without throwing
 * — the caller renders the honest not-yet state.
 *
 * RACE (double-mint fix, Oct 19, 2026): the marker check and the
 * grant are separated by awaits, so two concurrent calls for a
 * just-completed member could both see "no marker" and both grant.
 * The invariant therefore does NOT rest on this check — it is
 * structural in both backends: production carries migration 0020's
 * partial unique index on (user_id) WHERE source = 'profile' (a
 * racing insert fails unique-violation, fails soft in grantUnlocks,
 * and the re-read below reports it as earned); the dev store grants
 * through grantProfileUnlockIfAbsent, whose check + insert are one
 * synchronous section after the store load. Exactly one caller can
 * mint; every other concurrent caller reports granted:false,
 * earned:true.
 */
export async function ensureProfileTag(user: SessionUser): Promise<ProfileTagResult> {
  try {
    const [profile, doc] = await Promise.all([getProfileForExport(user), getResumeDoc(user)]);

    const missing: string[] = [];
    if (!profile || !(profile.displayName ?? "").trim()) missing.push(PROFILE_TAG_MISSING.displayName);
    if (!profile || !Array.isArray(profile.targetCerts) || profile.targetCerts.length < 1) {
      missing.push(PROFILE_TAG_MISSING.targetCerts);
    }
    if (!doc) {
      // No stored document: item 3 fails. Item 4 is a property of the
      // saved document, so it is not separately named until a document
      // exists to judge — the member's next step is one, not two.
      missing.push(PROFILE_TAG_MISSING.resumeDoc);
    } else {
      const { text } = resumeTextOf(doc);
      const o = doc.outline;
      const contactBasics = Boolean(
        (o.fullName ?? "").trim() && ((o.email ?? "").trim() || (o.phone ?? "").trim()),
      );
      const hasEntry =
        (o.certifications ?? []).some((c) => (c.name ?? "").trim()) ||
        (o.experience ?? []).some((j) => (j.title ?? "").trim()) ||
        (o.education ?? []).some((e) => (e.credential ?? "").trim());
      const substance = text.trim().length >= 300 || (contactBasics && hasEntry);
      if (!substance) missing.push(PROFILE_TAG_MISSING.resumeSubstance);
    }
    const complete = missing.length === 0;

    const marker = await hasProfileUnlockRow(user);
    if (marker === null) {
      // Cannot prove the once-per-account marker — fail closed.
      return { granted: false, earned: false, complete, missing };
    }
    if (marker) return { granted: false, earned: true, complete, missing };
    if (!complete) return { granted: false, earned: false, complete, missing };

    if (!supabaseConfigured()) {
      // DEV: the check above and this grant are separated by awaits,
      // so the grant itself must be atomic — the store performs
      // check-for-a-profile-row + insert in ONE synchronous section
      // after its load (the consumeGetHiredUnlock discipline). A
      // false here means a profile row exists by construction (a
      // racing call minted it first): earned, never a second mint.
      const record: GhUnlockRecord = {
        id: newId("ghunl"),
        userId: user.id,
        source: "profile",
        grantedAt: new Date().toISOString(),
      };
      const inserted = await new DevFileStore().grantProfileUnlockIfAbsent(record);
      return inserted
        ? { granted: true, earned: true, complete, missing }
        : { granted: false, earned: true, complete, missing };
    }

    // PRODUCTION: migration 0020's partial unique index is the
    // backstop — a racing grant's insert fails with a unique
    // violation, which grantUnlocks fails soft into []. Distinguish
    // that case here: re-read the marker, and if a profile row now
    // exists the tag was granted (by the racing call), so report
    // earned — the violation is the invariant holding, never an
    // error surfaced to the route. Any other grant failure leaves
    // no row behind: claim nothing, and a later dashboard read
    // retries honestly.
    const granted = await grantUnlocks(user, 1, "profile");
    if (granted.length === 1) {
      return { granted: true, earned: true, complete, missing };
    }
    const after = await hasProfileUnlockRow(user);
    if (after) return { granted: false, earned: true, complete, missing };
    return { granted: false, earned: false, complete, missing };
  } catch (e) {
    failLog("profile tag ensure", user.id, e);
    return { granted: false, earned: false, complete: false, missing: [...ALL_PROFILE_TAG_MISSING] };
  }
}

/** Unspent LOOP tokens only — ai_review tokens are excluded by source,
 *  so holding a review token alone can never open a paid run. */
export async function unspentUnlockCount(user: SessionUser): Promise<number> {
  const tokens = await listUnlocks(user);
  return tokens.filter(
    (t) => GH_LOOP_SOURCES.includes(t.source) && !t.consumedAt && !t.revokedAt && !t.frozenAt,
  ).length;
}

/** Unspent AI Deep Resume Review tokens — counted separately, always.
 *  COORDINATOR WIRING NOTE (wave 2c): the resume-review route (wave 2a)
 *  must count and consume ONLY source "ai_review" tokens (its free-first
 *  / PLUS-monthly allowances are separate); it must never read the loop
 *  count above, and no loop path may read this one. */
export async function unspentReviewCount(user: SessionUser): Promise<number> {
  const tokens = await listUnlocks(user);
  return tokens.filter((t) => t.source === "ai_review" && !t.consumedAt && !t.revokedAt && !t.frozenAt).length;
}

/**
 * Revoke every UNSPENT, unrevoked token of ONE source — the ledger
 * mechanics behind a zero-use Run Pack refund (the refund DECISION is
 * Eric's; this function is only ever called after that decision, from
 * the webhook's refund path). Fail-safe by construction: the filters
 * require consumed_at absent AND revoked_at absent in both backends,
 * so a spent token can never be revoked here, and a token of any other
 * source is untouched. Returns how many tokens were revoked.
 */
export async function revokeUnspentUnlocks(
  user: SessionUser,
  source: GhUnlockSource,
  purchaseId?: string,
): Promise<number> {
  const revokedAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      return new DevFileStore().revokeGetHiredUnlocks(user.id, source, revokedAt, purchaseId);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("unlock revoke");
      return 0;
    }
    // Revocation SUPERSEDES a dispute freeze (RT-10): a frozen
    // unspent row is revocable, and the freeze stamp clears in the
    // same write so the disjoint CHECK (frozen ⇒ unspent +
    // unrevoked) never trips. When purchaseId is given the revoke
    // is ORDER-scoped (RT-04 re-attack): rows minted for any other
    // order — and legacy rows with no purchase binding — are never
    // matched by an order's refund.
    let query = supabaseAdmin()
      .from("career_get_hired_unlocks")
      .update({ revoked_at: revokedAt, frozen_at: null })
      .eq("user_id", user.id)
      .eq("source", source)
      .is("consumed_at", null)
      .is("revoked_at", null);
    if (purchaseId !== undefined) query = query.eq("purchase_id", purchaseId);
    const { data, error } = await query.select("id");
    if (error) {
      failLog("unlock revoke", user.id, error);
      return 0;
    }
    const revoked = (data ?? []).length;
    if (revoked > 0) {
      console.log(`[gethired] revoked ${revoked} unspent ${source} token(s) for ${user.id}`);
    }
    return revoked;
  } catch (e) {
    failLog("unlock revoke", user.id, e);
    return 0;
  }
}

/**
 * RT-10, re-scoped by the RT-04 re-attack (Oct 19, 2026) — freeze
 * every UNSPENT, unrevoked, unfrozen pack-sourced token (run_pack +
 * ai_review) BOUND TO ONE ORDER (purchaseId), on an order_disputed
 * for that order. The freeze is ORDER-grain: rows minted for other
 * orders are never touched, and legacy rows with NO purchase
 * binding (predating purchase stamping) are never auto-frozen —
 * when the disputed order names no stamped rows but the account
 * holds unspent legacy pack rows, nothing is frozen and a human-
 * reconciliation line is logged for Eric (the order's tokens cannot
 * be told apart from any other legacy rows by construction).
 * A frozen token is not consumable and counts nowhere as spendable,
 * but it is NOT revoked: the dispute may resolve either way. There
 * is deliberately NO unfreeze function in v1 — unfreezing is a
 * human/admin act (Eric's), per the coordinator ruling; the only
 * automatic exit is revocation on a later refund of the SAME order
 * (revokeUnspentUnlocks supersedes the freeze). Returns how many
 * tokens were frozen by this call.
 */
export async function freezeUnspentPackTokens(
  user: SessionUser,
  purchaseId: string,
): Promise<number> {
  const frozenAt = new Date().toISOString();
  try {
    const tokens = await listUnlocks(user);
    const boundUnspent = tokens.filter(
      (t) =>
        t.purchaseId === purchaseId &&
        (t.source === "run_pack" || t.source === "ai_review") &&
        !t.consumedAt &&
        !t.revokedAt,
    );
    if (boundUnspent.length === 0) {
      const legacyUnspent = tokens.filter(
        (t) =>
          !t.purchaseId &&
          (t.source === "run_pack" || t.source === "ai_review") &&
          !t.consumedAt &&
          !t.revokedAt,
      ).length;
      if (legacyUnspent > 0) {
        console.log(
          `[gethired] HUMAN RECONCILIATION — dispute for order ${purchaseId} (${user.id}): ` +
            `no tokens carry this order's purchase binding, but ${legacyUnspent} unspent pack ` +
            `token(s) predate purchase stamping (null purchase_id) and cannot be attributed ` +
            `to the order — nothing frozen automatically; Eric reconciles by hand`,
        );
      }
    }
    if (!supabaseConfigured()) {
      return new DevFileStore().freezeGetHiredUnlocks(user.id, frozenAt, purchaseId);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("unlock freeze");
      return 0;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_unlocks")
      .update({ frozen_at: frozenAt })
      .eq("user_id", user.id)
      .eq("purchase_id", purchaseId)
      .in("source", ["run_pack", "ai_review"])
      .is("consumed_at", null)
      .is("revoked_at", null)
      .is("frozen_at", null)
      .select("id");
    if (error) {
      failLog("unlock freeze", user.id, error);
      return 0;
    }
    const frozen = (data ?? []).length;
    if (frozen > 0) {
      console.log(
        `[gethired] froze ${frozen} unspent pack token(s) of order ${purchaseId} for ${user.id} (dispute)`,
      );
    }
    return frozen;
  } catch (e) {
    failLog("unlock freeze", user.id, e);
    return 0;
  }
}

export interface RunPackRefundOutcome {
  /** The LS order id this refund acted on — the refund's grain. */
  purchaseId: string;
  /** Loop tokens OF THIS ORDER ever consumed. */
  consumedLoopTokens: number;
  /** Unspent tokens OF THIS ORDER revoked by this call (loop + review). */
  revoked: number;
  /** Unspent tokens OF THIS ORDER frozen by this call (the
   *  refund-after-use branch, RT-10 re-attack). */
  frozen: number;
  /** True when the outcome needs Eric's hand: a partially used order
   *  (its unspent remainder is FROZEN, not revoked — the refund
   *  stands and he unfreezes or revokes via admin), or an order with
   *  no purchase-bound rows at all (nothing could be attributed). */
  humanReconciliation: boolean;
}

/**
 * The Run Pack refund rule at ORDER grain (RT-04 re-attack, Oct 19,
 * 2026 — replaces the account-wide rule the re-attack proved takes a
 * second, undisputed purchase's tokens). Only rows whose
 * purchase_id IS the refunded order are ever considered; rows of
 * other orders, and rows with no purchase binding (owner grants,
 * manual grants, legacy rows), are never touched:
 *  - NONE of the order's loop tokens consumed → revoke the order's
 *    unspent rows (loop + ai_review of that order).
 *  - ≥1 of the order's loop tokens consumed → revoke NOTHING;
 *    FREEZE the order's unspent rows (RT-10 freeze machinery) and
 *    log human reconciliation — the refund stands, and the frozen
 *    remainder is Eric's call (unfreeze or revoke via admin);
 *    nothing further is automated.
 *  - No rows carry the order's binding at all → nothing is touched
 *    and human reconciliation is flagged (a legacy purchase cannot
 *    be attributed by construction).
 * Consumed rows are never touched in any branch.
 */
export async function revokeRunPackOnRefund(
  user: SessionUser,
  purchaseId: string,
): Promise<RunPackRefundOutcome> {
  const tokens = await listUnlocks(user);
  const packBound = tokens.filter(
    (t) =>
      t.purchaseId === purchaseId && (t.source === "run_pack" || t.source === "ai_review"),
  );
  if (packBound.length === 0) {
    console.log(
      `[gethired] HUMAN RECONCILIATION — Run Pack refund for order ${purchaseId} (${user.id}): ` +
        `no tokens carry this order's purchase binding (legacy or unminted order); ` +
        `nothing auto-revoked or frozen — Eric reconciles by hand`,
    );
    return { purchaseId, consumedLoopTokens: 0, revoked: 0, frozen: 0, humanReconciliation: true };
  }
  const consumedLoopTokens = packBound.filter(
    (t) => t.source === "run_pack" && t.consumedAt,
  ).length;
  if (consumedLoopTokens > 0) {
    const frozen = await freezeUnspentPackTokens(user, purchaseId);
    console.log(
      `[gethired] HUMAN RECONCILIATION — Run Pack refund for order ${purchaseId} (${user.id}): ` +
        `${consumedLoopTokens} of the order's loop token(s) already consumed; nothing auto-revoked, ` +
        `${frozen} unspent token(s) of the order FROZEN — the frozen remainder is Eric's call ` +
        `(refund stands; he unfreezes or revokes via admin; nothing further is automated)`,
    );
    return { purchaseId, consumedLoopTokens, revoked: 0, frozen, humanReconciliation: true };
  }
  const loops = await revokeUnspentUnlocks(user, "run_pack", purchaseId);
  const review = await revokeUnspentUnlocks(user, "ai_review", purchaseId);
  return {
    purchaseId,
    consumedLoopTokens: 0,
    revoked: loops + review,
    frozen: 0,
    humanReconciliation: false,
  };
}

/**
 * Spend ONE unspent LOOP token on a run — the Run Pack's consumption
 * point (a run's submit, §3.3/§3.8). Only loop sources (GH_LOOP_SOURCES:
 * "run_pack" | "grant" | "profile") are candidates in both backends: an
 * ai_review token is never spendable here. Candidates are taken
 * OLDEST-FIRST regardless of source — see the PRE-RATIFICATION NOTE at
 * the access seam (lib/gethired-access.server.ts): the ratification
 * package's spend order (FREE → PLUS → PROFILE → PURCHASED) is NOT
 * implemented until Eric ratifies it. Returns the spent token, or null
 * when the member holds no unspent loop token.
 *
 * Race safety: a token is spent by a CONDITIONAL write that only
 * lands while the row is still unspent, so two concurrent submits can
 * never spend the same token twice, and a token already spent can
 * never be spent again (idempotence is a property of the write, not
 * of the caller retrying politely).
 *  - Dev: DevFileStore.consumeGetHiredUnlock performs find-oldest-
 *    unspent + stamp in ONE synchronous section after its load — the
 *    claimGradeMark pattern; no second request in this process can
 *    interleave between the check and the stamp.
 *  - Production: SELECT the oldest unspent row, then UPDATE … WHERE
 *    consumed_at IS NULL. Postgres takes a row lock for the update;
 *    a racing loser updates 0 rows and retries against the next
 *    unspent token (bounded at 5 attempts — a member realistically
 *    holds a handful). The migration's consumed-pair CHECK forbids
 *    any half-stamped outcome.
 */
export async function consumeUnlock(
  user: SessionUser,
  runId: string,
): Promise<GhUnlockRecord | null> {
  const consumedAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      return new DevFileStore().consumeGetHiredUnlock(user.id, runId, consumedAt);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("unlock consume");
      return null;
    }
    const admin = supabaseAdmin();
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: candidates, error: readErr } = await admin
        .from("career_get_hired_unlocks")
        .select("*")
        .eq("user_id", user.id)
        // Loop sources ONLY: an ai_review token can never pay for a run.
        .in("source", [...GH_LOOP_SOURCES])
        .is("consumed_at", null)
        .is("revoked_at", null)
        .is("frozen_at", null)
        .order("granted_at", { ascending: true })
        .limit(1);
      if (readErr) {
        failLog("unlock consume read", user.id, readErr);
        return null;
      }
      const candidate = ((candidates ?? []) as Row[])[0];
      if (!candidate) return null;
      const { data: updated, error: updErr } = await admin
        .from("career_get_hired_unlocks")
        .update({ consumed_run_id: runId, consumed_at: consumedAt })
        .eq("user_id", user.id)
        .eq("id", String(candidate.id))
        .is("consumed_at", null)
        .is("revoked_at", null)
        .is("frozen_at", null)
        .select("*");
      if (updErr) {
        failLog("unlock consume", user.id, updErr);
        return null;
      }
      if ((updated ?? []).length > 0) {
        const token = unlockFromRow((updated as Row[])[0], user.id);
        console.log(`[gethired] unlock ${token.id} consumed by run ${runId} for ${user.id}`);
        return token;
      }
      // Lost the race for this token — loop and try the next unspent.
    }
    console.error(`[gethired] unlock consume for ${user.id} exhausted retries (run ${runId})`);
    return null;
  } catch (e) {
    failLog("unlock consume", user.id, e);
    return null;
  }
}

/**
 * Spend ONE unspent AI Deep Resume Review token on a run — the review
 * token's ONLY consumption point (the resume round, wave 2a route;
 * coordinator wiring from wave 2c). Scoped to source "ai_review" ONLY
 * in both backends: a loop token can never be spent here, exactly as
 * consumeUnlock can never spend a review token there — the two
 * ledgers are disjoint by construction, not by caller discipline.
 *
 * The guarded-claim pattern is consumeUnlock's, verbatim in shape:
 *  - Dev: DevFileStore.consumeGetHiredReviewToken performs
 *    find-oldest-unspent + stamp in ONE synchronous section after its
 *    load; no second request in this process can interleave.
 *  - Production: SELECT the oldest unspent ai_review row, then
 *    UPDATE … WHERE consumed_at IS NULL AND revoked_at IS NULL;
 *    a racing loser updates 0 rows and retries the next unspent
 *    token (bounded at 5). Returns the spent token, or null when the
 *    member holds no unspent review token — the caller treats null
 *    as "no review this round", never as a half-state.
 */
export async function consumeReviewToken(
  user: SessionUser,
  runId: string,
): Promise<GhUnlockRecord | null> {
  const consumedAt = new Date().toISOString();
  try {
    if (!supabaseConfigured()) {
      return new DevFileStore().consumeGetHiredReviewToken(user.id, runId, consumedAt);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("review token consume");
      return null;
    }
    const admin = supabaseAdmin();
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: candidates, error: readErr } = await admin
        .from("career_get_hired_unlocks")
        .select("*")
        .eq("user_id", user.id)
        .eq("source", "ai_review")
        .is("consumed_at", null)
        .is("revoked_at", null)
        .is("frozen_at", null)
        .order("granted_at", { ascending: true })
        .limit(1);
      if (readErr) {
        failLog("review token consume read", user.id, readErr);
        return null;
      }
      const candidate = ((candidates ?? []) as Row[])[0];
      if (!candidate) return null;
      const { data: updated, error: updErr } = await admin
        .from("career_get_hired_unlocks")
        .update({ consumed_run_id: runId, consumed_at: consumedAt })
        .eq("user_id", user.id)
        .eq("id", String(candidate.id))
        .is("consumed_at", null)
        .is("revoked_at", null)
        .is("frozen_at", null)
        .select("*");
      if (updErr) {
        failLog("review token consume", user.id, updErr);
        return null;
      }
      if ((updated ?? []).length > 0) {
        const token = unlockFromRow((updated as Row[])[0], user.id);
        console.log(`[gethired] ai_review token ${token.id} consumed by run ${runId} for ${user.id}`);
        return token;
      }
      // Lost the race for this token — loop and try the next unspent.
    }
    console.error(`[gethired] review token consume for ${user.id} exhausted retries (run ${runId})`);
    return null;
  } catch (e) {
    failLog("review token consume", user.id, e);
    return null;
  }
}

/* Cooldown ---------------------------------------------------------------- */

/**
 * When the member's most recent SUBMITTED run consumed its slot — the
 * stamp cooldown math reads (§3.3: consumption happens at submit,
 * never at draw, never at abandon). Returns the ISO timestamp or null
 * (no submitted run yet → the free/PLUS door is open). Routes compute
 * availability DATES from this (free: +7 days; PLUS: +48 hours) and
 * print a date, never a ticking timer (§3.5/§6 placement law).
 */
export async function lastConsumedAt(user: SessionUser): Promise<string | null> {
  try {
    if (!supabaseConfigured()) {
      const runs = await new DevFileStore().listGetHiredRuns(user.id);
      const stamps = runs
        .map((r) => r.consumedAt)
        .filter((s): s is string => typeof s === "string" && s.length > 0)
        .sort();
      return stamps.length ? stamps[stamps.length - 1] : null;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("cooldown read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .select("consumed_at")
      .eq("user_id", user.id)
      .not("consumed_at", "is", null)
      .order("consumed_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      failLog("cooldown read", user.id, error);
      return null;
    }
    return data ? strOrUndef((data as Row).consumed_at) ?? null : null;
  } catch (e) {
    failLog("cooldown read", user.id, e);
    return null;
  }
}

/**
 * When the member's most recent COMPLETED full application run consumed
 * its slot — the anchor the ruled tag cadence reads (Eric, Oct 20, 2026;
 * Phase 2 Lane E2, MC-03). A run counts only once its verdict is sealed
 * (finalBand set): consumption is stamped at submit BEFORE grading, and
 * a consumed-but-never-graded run must not start the cadence clock —
 * the clock starts only at completion of a full run (TASTE M-3:
 * completion = a full application run). Returns the ISO timestamp or
 * null (no completed run yet → the door is open).
 */
export async function lastCompletedAt(user: SessionUser): Promise<string | null> {
  try {
    if (!supabaseConfigured()) {
      const runs = await new DevFileStore().listGetHiredRuns(user.id);
      const stamps = runs
        .filter((r) => typeof r.finalBand === "number")
        .map((r) => r.consumedAt)
        .filter((s): s is string => typeof s === "string" && s.length > 0)
        .sort();
      return stamps.length ? stamps[stamps.length - 1] : null;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("cadence read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_get_hired_runs")
      .select("consumed_at")
      .eq("user_id", user.id)
      .not("consumed_at", "is", null)
      .not("final_band", "is", null)
      .order("consumed_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      failLog("cadence read", user.id, error);
      return null;
    }
    return data ? strOrUndef((data as Row).consumed_at) ?? null : null;
  } catch (e) {
    failLog("cadence read", user.id, e);
    return null;
  }
}

/* Export ------------------------------------------------------------------ */

export interface GhRunExportSummary {
  /** Always true — these are PRACTICE runs for fictional departments,
   *  never real applications (§3.9 Passport fence). */
  practice: true;
  postingId: string;
  loop: number;
  status: GhRunStatus;
  access: GhAccess;
  createdAt: string;
  consumedAt: string | null;
  /** Present ONLY once the band's reveal time has come (the leak law
   *  names export explicitly: no API — history, export, letter list —
   *  may return a band before its reveal time). */
  finalBand: 1 | 2 | 3 | 4 | null;
  pathChoice: GhRunRecord["pathChoice"] | null;
}

/** The owner's Get Hired run summaries for the member export: posting,
 *  band (reveal-gated), dates, path — a SUMMARY. No answers, no resume
 *  text, no interview answers: beyond what the career export already
 *  carries for practice submissions, answer text does not ride the
 *  export. */
export async function listRunSummariesForExport(
  user: SessionUser,
): Promise<GhRunExportSummary[]> {
  const runs = await listRuns(user, 100);
  const now = new Date();
  return runs.map((r) => ({
    practice: true as const,
    postingId: r.postingId,
    loop: r.loop,
    status: r.status,
    access: r.access,
    createdAt: r.createdAt,
    consumedAt: r.consumedAt ?? null,
    finalBand: isBandRevealed(r, now) ? (r.finalBand ?? null) : null,
    pathChoice: r.pathChoice ?? null,
  }));
}
