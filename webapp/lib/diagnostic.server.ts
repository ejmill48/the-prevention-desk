/**
 * SERVER-ONLY diagnostic session persistence + grading (Stage 1,
 * Oct 25, 2026) — the storage/grader face of lib/diagnostic.ts.
 *
 * Pattern follows lib/attempts.server.ts: production face writes
 * through the service role (requires migration
 * 0036_diagnostic_sessions.sql — staged; without it the write logs
 * and the grade still returns), dev face is a JSON file beside the
 * dev store (.devdb.json's directory). Writes are best-effort: a
 * persistence failure never fails a completed run.
 *
 * The wire is never trusted: submitted telemetry passes
 * sanitizeTelemetry (form membership, clamps, enum coercion) before
 * anything grades or stores it. Correctness is computed HERE, from
 * the bank — the client never sees an answer key.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import {
  assembleFormsForRoute,
  deriveFirstBookRight,
  diagnosticPoolForRoute,
  isFormBWithinSprintWindow,
  paceProfile,
  prescribeFix,
  sprintWindowClosesAt,
  telemetryEngagement,
  tagItem,
  type Confidence,
  type DiagForm,
  type DiagItemTelemetry,
  type FixPacket,
  type PaceProfile,
  type RouteKind,
  type SprintRouteEdition,
} from "./diagnostic";
import type { AttemptTag, Entitlement, Question, SessionUser } from "./types";
import { resolveDiagnosticTag } from "./bureau";
import { loadBureauSeats } from "./bureau.server";
import { listPracticeSeenIds } from "./attempts.server";
import { reserveIdsFor } from "./measurement";

export interface DiagnosticSession {
  id: string;
  userId: string;
  seed: string;
  budgetSecPerQ: number;
  deliveryRoute: "pronto" | "paper";
  /** Sprint route edition (Run #9): a property of the enrolment,
   *  stated in the data. Sessions enrolled before routes existed
   *  are 2021 — the only route that was built. */
  routeEdition: SprintRouteEdition;
  createdAt: string;
  /** Early Training completion stamp (§5.1: the sprint's first
   *  recorded event; audit F-08). Null until stamped. */
  orientationCompletedAt: string | null;
  /** Bureau Console Stage 1 (migration 0042): the F-1 entitlement-
   *  source tag resolved ONCE at enrolment (S0-1 N-1) — diagnostic
   *  completions are the second measured-run source relation. Null
   *  on sessions enrolled before tagging existed: aggregate-only
   *  forever, never retro-attributed. */
  entitlementSource?: import("./types").AttemptEntitlementSource | null;
  seatId?: string | null;
  orgId?: string | null;
  orderRef?: string | null;
  forms: { A: DiagForm; B: DiagForm };
  submissions: Partial<
    Record<
      "A" | "B",
      {
        telemetry: DiagItemTelemetry[];
        profile: PaceProfile;
        fix: FixPacket;
        submittedAt: string;
      }
    >
  >;
}

const ROUTES: RouteKind[] = ["recall", "index", "chapter-map", "table", "dc-find", "guess"];
const CONFIDENCES: Confidence[] = ["sure", "unsure", "guess"];

/** The telemetry shape the client may send (no correctness fields —
 *  the server derives them). */
export interface WireTelemetry {
  itemId: string;
  answerIndex: number | null;
  timeSec: number;
  firstActionSec: number | null;
  route: RouteKind | null;
  bookChosen: "IFC" | "IBC" | null;
  firstBookRight: boolean | null;
  footnoteChecked: boolean | null;
  exceptionChecked: boolean | null;
  flagged: boolean;
  revisited: boolean;
  confidence: Confidence | null;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function clampNum(v: unknown, lo: number, hi: number): number | null {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.min(hi, Math.max(lo, v))
    : null;
}
function boolOrNull(v: unknown): boolean | null {
  return v === true ? true : v === false ? false : null;
}

/** Sanitize untrusted telemetry against the form it claims to answer. */
export function sanitizeTelemetry(
  input: unknown,
  formItemIds: readonly string[],
): WireTelemetry[] {
  if (!Array.isArray(input)) return [];
  const allowed = new Set(formItemIds);
  const seen = new Set<string>();
  const out: WireTelemetry[] = [];
  for (const raw of input.slice(0, 120)) {
    if (!isRecord(raw)) continue;
    const itemId = raw.itemId;
    if (typeof itemId !== "string" || !allowed.has(itemId) || seen.has(itemId)) continue;
    seen.add(itemId);
    const ai = raw.answerIndex;
    out.push({
      itemId,
      answerIndex:
        typeof ai === "number" && Number.isInteger(ai) && ai >= 0 && ai <= 3 ? ai : null,
      timeSec: clampNum(raw.timeSec, 0, 7200) ?? 0,
      firstActionSec: clampNum(raw.firstActionSec, 0, 7200),
      route:
        typeof raw.route === "string" && (ROUTES as string[]).includes(raw.route)
          ? (raw.route as RouteKind)
          : null,
      bookChosen: raw.bookChosen === "IFC" ? "IFC" : raw.bookChosen === "IBC" ? "IBC" : null,
      firstBookRight: boolOrNull(raw.firstBookRight),
      footnoteChecked: boolOrNull(raw.footnoteChecked),
      exceptionChecked: boolOrNull(raw.exceptionChecked),
      flagged: raw.flagged === true,
      revisited: raw.revisited === true,
      confidence:
        typeof raw.confidence === "string" &&
        (CONFIDENCES as string[]).includes(raw.confidence)
          ? (raw.confidence as Confidence)
          : null,
    });
  }
  // Every form item gets a row — items the client never reported are
  // blanks (ran out of time / never reached), never silently dropped.
  for (const id of formItemIds) {
    if (!seen.has(id)) {
      out.push({
        itemId: id,
        answerIndex: null,
        timeSec: 0,
        firstActionSec: null,
        route: null,
        bookChosen: null,
        firstBookRight: null,
        footnoteChecked: null,
        exceptionChecked: null,
        flagged: false,
        revisited: false,
        confidence: null,
      });
    }
  }
  return out;
}

/** Grade sanitized telemetry against the bank and build the full
 *  stored telemetry (with server-derived correctness). */
export function gradeTelemetry(
  wire: readonly WireTelemetry[],
  questionsById: ReadonlyMap<string, Question>,
): DiagItemTelemetry[] {
  return wire.map((w) => {
    const q = questionsById.get(w.itemId);
    const correct = q != null && w.answerIndex !== null && w.answerIndex === q.answerIndex;
    return {
      itemId: w.itemId,
      answerIndex: w.answerIndex,
      correct,
      timeSec: w.timeSec,
      firstActionSec: w.firstActionSec,
      route: w.route,
      bookChosen: w.bookChosen,
      // Panel cure P-03: the stored firstBookRight is the DERIVED
      // value (bookChosen against the item's own book) whenever the
      // candidate reported a book — stored telemetry then agrees
      // with every consumer that derives it again.
      firstBookRight:
        q != null
          ? (deriveFirstBookRight(w.bookChosen, tagItem(q)) ?? w.firstBookRight)
          : w.firstBookRight,
      footnoteChecked: w.footnoteChecked,
      exceptionChecked: w.exceptionChecked,
      flagged: w.flagged,
      secondPassCorrect: w.flagged && w.revisited ? correct : null,
      confidence: w.confidence,
    };
  });
}

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_PATH = path.join(
  process.env.PD_DEVDB_DIR ?? process.cwd(),
  "diagnostic-sessions.json",
);

async function devReadAll(): Promise<DiagnosticSession[]> {
  try {
    const raw = await fs.readFile(DEV_PATH, "utf8");
    const parsed = JSON.parse(raw) as { sessions?: DiagnosticSession[] };
    if (!Array.isArray(parsed.sessions)) return [];
    // Normalize sessions stored before the orientation stamp existed.
    return parsed.sessions.map((s) => ({
      ...s,
      orientationCompletedAt: s.orientationCompletedAt ?? null,
    }));
  } catch {
    return [];
  }
}

async function devWriteAll(sessions: DiagnosticSession[]): Promise<void> {
  await fs.mkdir(path.dirname(DEV_PATH), { recursive: true });
  await fs.writeFile(DEV_PATH, JSON.stringify({ sessions }, null, 2), "utf8");
}

export async function createDiagnosticSession(
  user: SessionUser,
  opts: { budgetSecPerQ: number; deliveryRoute: "pronto" | "paper"; routeEdition?: SprintRouteEdition },
  tagOpts?: { entitlements?: Entitlement[]; entryContext?: "org" | null },
): Promise<DiagnosticSession> {
  const routeEdition: SprintRouteEdition = opts.routeEdition ?? 2021;
  const id = `diag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  // Seed PER ENROLMENT (audit F-11): assembly is deterministic by
  // seed, so seeding with the bare user id re-served the identical
  // forms on every re-enrolment. The session id makes each
  // enrolment's instrument fresh while staying reproducible.
  const seed = `${user.id}:${id}`;
  // Annex #11 unseen-first (Nov 1, 2026): assembly prefers items
  // the candidate has not met — graded FI-I practice answers
  // (listPracticeSeenIds) plus every item an earlier enrolment's
  // forms served them — with the FI-I held-out reserve ranked
  // first among the unseen. The preference is fixed AT ENROLMENT:
  // the forms are the instrument from here; practice during the
  // sprint window is governed by the reserve + Form-B holdout on
  // the practice serving faces (lib/measurement.server.ts), not by
  // re-assembly. Each form's counted basis rides its DiagForm.
  const seenIds = await listPracticeSeenIds(user.id, "fi1");
  for (const prior of await listDiagnosticSessions(user)) {
    for (const id of prior.forms.A.itemIds) seenIds.add(id);
    for (const id of prior.forms.B.itemIds) seenIds.add(id);
  }
  // Route assembly is the only path to forms: for the 2024 route
  // this throws RouteNotClearedError until the route clears the
  // selling bar — no partial or cross-edition form can be created.
  const forms = assembleFormsForRoute(routeEdition, seed, {
    seenIds,
    reserveIds: reserveIdsFor("fi1"),
  });
  // Bureau Console Stage 1: the enrolment tag (S0-1 N-1) — resolved
  // once, here, under the same F-1 rules as graded runs. Best-effort:
  // a resolution failure leaves the session untagged (aggregate-only),
  // never guessed.
  let tag: AttemptTag | null = null;
  if (tagOpts?.entitlements) {
    try {
      tag = resolveDiagnosticTag({
        userId: user.id,
        entitlements: tagOpts.entitlements,
        seats: await loadBureauSeats(),
        entryContext: tagOpts.entryContext ?? null,
      });
    } catch (e) {
      console.error(
        `[diagnostic] enrolment tagging failed for ${user.id} — session lands untagged: ${
          e instanceof Error ? e.message : String(e)
        }`,
      );
      tag = null;
    }
  }
  const session: DiagnosticSession = {
    id,
    userId: user.id,
    seed,
    budgetSecPerQ: opts.budgetSecPerQ,
    deliveryRoute: opts.deliveryRoute,
    routeEdition,
    createdAt: new Date().toISOString(),
    orientationCompletedAt: null,
    forms,
    submissions: {},
    entitlementSource: tag?.source ?? null,
    seatId: tag?.seatId ?? null,
    orgId: tag?.orgId ?? null,
    orderRef: tag?.orderRef ?? null,
  };
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("diagnostic_sessions")
        .insert({
          id: session.id,
          user_id: user.id,
          seed: session.seed,
          budget_sec_per_q: session.budgetSecPerQ,
          delivery_route: session.deliveryRoute,
          // Sprint route edition (migration 0043, staged): the wave
          // carrying this insert deploys only after 0043 applies.
          route_edition: session.routeEdition,
          forms: session.forms,
          submissions: session.submissions,
          orientation_completed_at: session.orientationCompletedAt,
          // Bureau Console Stage 1 (migration 0042): the enrolment
          // tag; the wave carrying this insert deploys only after
          // 0042 applies.
          entitlement_source: session.entitlementSource ?? null,
          seat_id: session.seatId ?? null,
          org_id: session.orgId ?? null,
          order_ref: session.orderRef ?? null,
          created_at: session.createdAt,
        });
      if (error) {
        console.error(`[diagnostic] supabase create failed: ${error.message}`);
      }
    } else if (!supabaseConfigured()) {
      const all = await devReadAll();
      all.push(session);
      await devWriteAll(all);
    }
  } catch (e) {
    console.error(
      `[diagnostic] create persist failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
  return session;
}

/** Persist a mutated session (best-effort, same posture as create). */
export async function persistSession(user: SessionUser, session: DiagnosticSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("diagnostic_sessions")
        .update({
          submissions: session.submissions,
          budget_sec_per_q: session.budgetSecPerQ,
          delivery_route: session.deliveryRoute,
          orientation_completed_at: session.orientationCompletedAt,
        })
        .eq("id", session.id)
        .eq("user_id", user.id);
      if (error) console.error(`[diagnostic] supabase persist failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = await devReadAll();
      const idx = all.findIndex((s) => s.id === session.id);
      if (idx >= 0) {
        all[idx] = session;
        await devWriteAll(all);
      }
    }
  } catch (e) {
    console.error(
      `[diagnostic] persist failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
  }
}

/**
 * Stamp Early Training complete (§5.1: the sprint's first recorded
 * event; audit F-08). ROUTE-EXPLICIT (audit SF-2, Oct 26, 2026):
 * the stamp reads and writes ONLY the given route edition's
 * enrolment — stamping the candidate's open session ON THAT ROUTE,
 * or, when every session on that route is complete, their MOST
 * RECENT session on that route (panel cure O-04: the stamp must
 * land on the enrolment the reps surface reads, not on a fresh
 * enrolment nothing else consults). A new enrolment begins only
 * when orientation is genuinely the candidate's first step ON THAT
 * ROUTE and no session on it exists at all — a 2024 stamp never
 * creates or touches a 2021 enrolment: beginning a 2024 enrolment
 * goes through route assembly, which refuses (RouteNotClearedError)
 * until the route clears, and the API surfaces that truth as a 409.
 * Idempotent.
 */
export async function stampOrientation(
  user: SessionUser,
  edition: SprintRouteEdition,
  tagOpts?: { entitlements?: Entitlement[]; entryContext?: "org" | null },
): Promise<DiagnosticSession> {
  const sessions = (await listDiagnosticSessions(user)).filter(
    (s) => (s.routeEdition ?? 2021) === edition,
  );
  let session =
    sessions.find((s) => !s.submissions.A || !s.submissions.B) ?? sessions[0] ?? null;
  if (!session) {
    session = await createDiagnosticSession(
      user,
      {
        budgetSecPerQ: 120,
        deliveryRoute: "pronto",
        routeEdition: edition,
      },
      tagOpts,
    );
  }
  if (!session.orientationCompletedAt) {
    session.orientationCompletedAt = new Date().toISOString();
    await persistSession(user, session);
  }
  return session;
}

export async function getDiagnosticSession(
  user: SessionUser,
  sessionId: string,
): Promise<DiagnosticSession | null> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return null;
    const { data, error } = await supabaseAdmin()
      .from("diagnostic_sessions")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: data.id as string,
      userId: data.user_id as string,
      seed: data.seed as string,
      budgetSecPerQ: data.budget_sec_per_q as number,
      deliveryRoute: data.delivery_route as "pronto" | "paper",
      routeEdition: (data.route_edition as SprintRouteEdition | null) ?? 2021,
      createdAt: data.created_at as string,
      orientationCompletedAt: (data.orientation_completed_at as string | null) ?? null,
      forms: data.forms as DiagnosticSession["forms"],
      submissions: (data.submissions ?? {}) as DiagnosticSession["submissions"],
      entitlementSource: (data.entitlement_source as DiagnosticSession["entitlementSource"]) ?? null,
      seatId: (data.seat_id as string | null) ?? null,
      orgId: (data.org_id as string | null) ?? null,
      orderRef: (data.order_ref as string | null) ?? null,
    };
  }
  const all = await devReadAll();
  return all.find((s) => s.id === sessionId && s.userId === user.id) ?? null;
}

export async function listDiagnosticSessions(
  user: SessionUser,
): Promise<DiagnosticSession[]> {
  if (supabaseConfigured()) {
    if (!supabaseAdminConfigured()) return [];
    const { data, error } = await supabaseAdmin()
      .from("diagnostic_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id as string,
      userId: row.user_id as string,
      seed: row.seed as string,
      budgetSecPerQ: row.budget_sec_per_q as number,
      deliveryRoute: row.delivery_route as "pronto" | "paper",
      routeEdition: (row.route_edition as SprintRouteEdition | null) ?? 2021,
      createdAt: row.created_at as string,
      orientationCompletedAt: (row.orientation_completed_at as string | null) ?? null,
      forms: row.forms as DiagnosticSession["forms"],
      submissions: (row.submissions ?? {}) as DiagnosticSession["submissions"],
      entitlementSource: (row.entitlement_source as DiagnosticSession["entitlementSource"]) ?? null,
      seatId: (row.seat_id as string | null) ?? null,
      orgId: (row.org_id as string | null) ?? null,
      orderRef: (row.order_ref as string | null) ?? null,
    }));
  }
  const all = await devReadAll();
  return all
    .filter((s) => s.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);
}

/** Grade + store a form submission; returns the computed profile and
 *  fix packet. A form grades once — a repeat submit returns the
 *  stored result rather than re-grading (idempotent).
 *
 *  SUBMISSION GUARDS (QA attack cure V-2, Oct 26, 2026 — the
 *  one-minute fabrication chain): a refusal returns null and stores
 *  NOTHING, so no profile, no fix packet, no delta, and no
 *  aggregate input can arise from a refused submit.
 *   (a) ORDER: Form B grades only against a stored Form A. The
 *       start route's serving order was never a control — the
 *       submit path is.
 *   (FIX-3) INTERVAL (Eric, Oct 26, 2026: "The sprint ends when
 *       final test is done or 14 days"): Form B grades only when
 *       its submission instant is strictly before Form A's
 *       submittedAt + 14 days. Form B is NOT time-locked before
 *       that edge — an early genuine completion ends the sprint
 *       then. At/after the edge the sprint is ended-incomplete and
 *       no Form B grades. The governing instant is the submission
 *       instant (the caller passes the instant the submit request
 *       was received; direct callers get the invocation instant):
 *       a submission received inside the window grades and stores
 *       THAT instant even if grading/persistence finishes after
 *       the close. One check, here in the seam — the aggregate
 *       side's matching input test is in lib/cohort-aggregate.ts.
 *   (b) TELEMETRY FLOOR: graded telemetry showing no engagement
 *       (telemetryEngagement: nothing answered, or no timing
 *       signal at all) does not grade. The emptiness guard is NOT
 *       optional under any disposition of the interval question. */
export async function submitDiagnosticForm(
  user: SessionUser,
  session: DiagnosticSession,
  formId: "A" | "B",
  rawTelemetry: unknown,
  submissionInstant: Date = new Date(),
): Promise<{ profile: PaceProfile; fix: FixPacket } | null> {
  if (!Number.isFinite(submissionInstant.getTime())) {
    console.error(
      `[diagnostic] submit refused for ${user.id}: invalid submission instant on Form ${formId} (session ${session.id})`,
    );
    return null;
  }
  const existing = session.submissions[formId];
  if (existing) {
    // Idempotence holds for a Form B that completed INSIDE the
    // window. A stored Form B at/after the close (pre-rule or
    // bypass-written) completed nothing under FIX-3 and is not
    // re-served as a result.
    if (
      formId === "B" &&
      !isFormBWithinSprintWindow(session.submissions.A?.submittedAt, existing.submittedAt)
    ) {
      console.error(
        `[diagnostic] submit refused for ${user.id}: stored Form B stands outside the sprint window (session ${session.id})`,
      );
      return null;
    }
    return { profile: existing.profile, fix: existing.fix };
  }

  // Guard (a) — A-before-B order, enforced on the submit path.
  if (formId === "B" && !session.submissions.A) {
    console.error(
      `[diagnostic] submit refused for ${user.id}: Form B before Form A (session ${session.id})`,
    );
    return null;
  }

  // Guard (FIX-3) — the interval, in the named seam between (a)
  // and (b): the window closes AT Form A + 14 days.
  if (formId === "B") {
    const closesAt = sprintWindowClosesAt(session.submissions.A!.submittedAt);
    if (!closesAt || submissionInstant.getTime() >= closesAt.getTime()) {
      console.error(
        `[diagnostic] submit refused for ${user.id}: Form B at/after the sprint window close (${closesAt?.toISOString() ?? "unproven Form A instant"}) (session ${session.id})`,
      );
      return null;
    }
  }

  const form = session.forms[formId];
  const pool = diagnosticPoolForRoute(session.routeEdition ?? 2021);
  const byId = new Map(pool.map((q) => [q.id, q]));
  const wire = sanitizeTelemetry(rawTelemetry, form.itemIds);
  const telemetry = gradeTelemetry(wire, byId);
  // Guard (b) — non-degenerate telemetry floor.
  if (telemetryEngagement(telemetry).degenerate) {
    console.error(
      `[diagnostic] submit refused for ${user.id}: degenerate telemetry on Form ${formId} (session ${session.id})`,
    );
    return null;
  }
  const profile = paceProfile(telemetry, byId, session.budgetSecPerQ);
  const fix = prescribeFix(profile);
  session.submissions[formId] = {
    telemetry,
    profile,
    fix,
    // The SUBMISSION instant governs (FIX-3): the instant the
    // submit was received, not the instant grading/persistence
    // happened to finish — an in-flight submission across the
    // window close is judged, and stamped, by its receipt.
    submittedAt: submissionInstant.toISOString(),
  };
  await persistSession(user, session);
  return { profile, fix };
}
