import type {
  AttemptRecord,
  AttemptTag,
  CertSlug,
  DomainScore,
  Entitlement,
  GradeResult,
  SessionUser,
} from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import { fencedReadout } from "./fenced-readout";
import { resolveAttemptTag } from "./bureau";
import { loadBureauSeats } from "./bureau.server";

/**
 * SERVER-ONLY attempt persistence — AI Tutor Build Spec Step 0 + Profiles
 * audit B2. /api/grade calls recordAttempt() after grading a signed-in
 * user's run; /profile reads the rows back through /api/attempts and shows
 * them as the member's diagnostics / Tool Roll history.
 *
 * Production: public.attempts + public.attempt_answers, written with the
 * service role (the schema's write path). Requires migration
 * 0003_attempts_profiles.sql — it widens the attempts.mode check to the
 * grade modes ('sample' | 'system' | 'sim'); without it, inserts of those
 * modes are rejected by the 0001 constraint and logged here. TEI answer
 * rows additionally require 0006_tei_attempts.sql (chosen_set /
 * chosen_order columns); without it, TEI answer inserts fail and log the
 * same way — the attempt summary row still lands.
 *
 * Dev: the JSON file store, keyed by the same user id the dev session
 * cookie carries.
 *
 * Writes are BEST-EFFORT by design: a persistence failure is logged and
 * never fails the grade the student already earned.
 */

/**
 * Bureau Console Stage 1 — THE tagging seam (S0-1: exactly one
 * attempt write seam exists, and this is it). The caller (the grade
 * route, at the grade-claim winner's call only — retries write
 * nothing) passes the winner's entitlement list; the F-1 resolution
 * (lib/bureau.ts) stamps the run's entitlement source exactly once,
 * here, at creation. Tagging is best-effort like the write itself:
 * a resolution failure degrades to an UNTAGGED row (aggregate-only
 * forever) — never to a guessed tag, because over-attribution is the
 * consent harm.
 */
export async function recordAttempt(
  user: SessionUser,
  result: GradeResult,
  durationSeconds: number | null = null,
  opts?: { entitlements?: Entitlement[]; entryContext?: "org" | null },
): Promise<void> {
  let tag: AttemptTag | null = null;
  if (opts?.entitlements) {
    try {
      const seats = await loadBureauSeats();
      tag = resolveAttemptTag({
        userId: user.id,
        entitlements: opts.entitlements,
        mode: result.mode,
        cert: result.cert,
        seats,
        entryContext: opts.entryContext ?? null,
      });
    } catch (e) {
      console.error(
        `[attempts] entitlement-source tagging failed for user ${user.id} (${result.cert}/${result.mode}) — row lands untagged: ${
          e instanceof Error ? e.message : String(e)
        }`,
      );
      tag = null;
    }
  }
  try {
    if (supabaseConfigured()) {
      await recordAttemptSupabase(user, result, durationSeconds, tag);
    } else {
      await new DevFileStore().recordAttempt(user.id, result, durationSeconds, tag);
    }
  } catch (e) {
    console.error(
      `[attempts] persist failed for user ${user.id} (${result.cert}/${result.mode}): ${
        e instanceof Error ? e.message : String(e)
      }`,
    );
  }
}

async function recordAttemptSupabase(
  user: SessionUser,
  result: GradeResult,
  durationSeconds: number | null,
  tag: AttemptTag | null,
): Promise<void> {
  if (!supabaseAdminConfigured()) {
    // Auth is configured but the service key is not: no safe write path
    // from a route handler (RLS would need the user's JWT, which the seam
    // deliberately keeps in the browser). Log and move on — the sitting
    // checklist carries the key.
    console.error(
      "[attempts] SUPABASE_SERVICE_ROLE_KEY unset — attempt not persisted (grade unaffected).",
    );
    return;
  }
  const admin = supabaseAdmin();
  const now = new Date().toISOString();
  const { data, error } = await admin
    .from("attempts")
    .insert({
      user_id: user.id,
      cert: result.cert,
      mode: result.mode,
      total: result.total,
      correct: result.correct,
      scaled_score: result.scaledScore,
      domain_scores: result.domains,
      // Fork 2 Q1 (migration 0035): the grade-time by-book split,
      // recorded additively; null when the run carried no IBC items.
      // The wave carrying this insert deploys only after 0035 applies.
      book_split: result.bookSplit,
      // VDOC-1: the run's measured practice time when the grade
      // carried a usable dwell map; null otherwise (pre-0009 rows and
      // dwell-less runs simply never enter the practice-time sum).
      duration_seconds: durationSeconds,
      // Bureau Console Stage 1 (migration 0042): the F-1 entitlement-
      // source tag, written once at creation; nulls = untagged
      // (tagging unavailable at grade time). The wave carrying this
      // insert deploys only after 0042 applies.
      entitlement_source: tag?.source ?? null,
      seat_id: tag?.seatId ?? null,
      org_id: tag?.orgId ?? null,
      order_ref: tag?.orderRef ?? null,
      started_at: now,
      finished_at: now,
    })
    .select("id")
    .single();
  if (error) {
    console.error(`[attempts] insert failed (${result.cert}/${result.mode}): ${error.message}`);
    return;
  }
  // Answer detail for the tutor's missed-item reads. Only answered items.
  // Single-answer rows write chosen_index, as always; TEI rows (migration
  // 0006) write chosen_set / chosen_order with chosen_index null and the
  // item's question_type recorded. A failure here (e.g. the questions
  // table not yet imported) must not orphan the attempt row the profile
  // displays, so it logs and continues.
  const answered = result.review.filter((r) =>
    r.type === "multi"
      ? (r.selected?.length ?? 0) > 0
      : r.type === "order"
        ? (r.order?.length ?? 0) > 0
        : r.chosen !== null,
  );
  if (answered.length > 0) {
    const rows = answered.map((r) => ({
      attempt_id: data.id as string,
      question_id: r.questionId,
      chosen_index: r.type === undefined ? (r.chosen as number) : null,
      chosen_set: r.type === "multi" ? (r.selected as number[]) : null,
      chosen_order: r.type === "order" ? (r.order as number[]) : null,
      question_type: r.type ?? "single",
      correct: r.correct,
    }));
    const { error: ansError } = await admin.from("attempt_answers").insert(rows);
    if (ansError) {
      console.error(`[attempts] answer rows failed for attempt ${data.id}: ${ansError.message}`);
    }
  }
}

interface AttemptRow {
  id: string;
  user_id: string;
  cert: AttemptRecord["cert"];
  mode: AttemptRecord["mode"];
  total: number;
  correct: number;
  scaled_score: number | null;
  domain_scores: DomainScore[] | Record<string, DomainScore> | null;
  book_split: import("./types").BookSplit | null;
  duration_seconds: number | null;
  entitlement_source: import("./types").AttemptEntitlementSource | null;
  seat_id: string | null;
  org_id: string | null;
  order_ref: string | null;
  finished_at: string | null;
  started_at: string;
}

function domainScoresFrom(row: AttemptRow): DomainScore[] {
  const raw = row.domain_scores;
  if (Array.isArray(raw)) return raw;
  if (raw && typeof raw === "object") {
    // Tolerate the object-map shape ({domain: {total, correct, pct}}) so a
    // row written by any writer still displays.
    return Object.entries(raw).map(([domain, d]) => ({
      domain,
      total: d.total ?? 0,
      correct: d.correct ?? 0,
      pct: d.pct ?? (d.total ? Math.round(((d.correct ?? 0) / d.total) * 100) : 0),
    }));
  }
  return [];
}

/**
 * The F-1 rider readout lives in lib/fenced-readout.ts — ONE
 * definition, imported by this member path AND by the Bureau seam's
 * loader (lib/bureau.server.ts), so the officer's field 5 and the
 * member's own surface recompute a pre-fence row identically
 * (Bureau Stage 1 cure round 2, Oct 26, 2026). Never re-define it
 * here.
 */

export async function listAttempts(user: SessionUser): Promise<AttemptRecord[]> {
  if (!supabaseConfigured()) {
    return (await new DevFileStore().listAttempts(user.id)).map(fencedReadout);
  }
  if (!supabaseAdminConfigured()) {
    console.error("[attempts] SUPABASE_SERVICE_ROLE_KEY unset — attempt history unavailable.");
    return [];
  }
  const { data, error } = await supabaseAdmin()
    .from("attempts")
    .select("*")
    .eq("user_id", user.id)
    .order("finished_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error(`[attempts] history read failed for ${user.id}: ${error.message}`);
    return [];
  }
  return ((data ?? []) as AttemptRow[]).map((row) =>
    fencedReadout({
      id: row.id,
      userId: row.user_id,
      cert: row.cert,
      mode: row.mode,
      total: row.total,
      correct: row.correct,
      pct: row.total > 0 ? Math.round((row.correct / row.total) * 100) : 0,
      scaledScore: row.scaled_score,
      domainScores: domainScoresFrom(row),
      bookSplit: row.book_split ?? null,
      createdAt: row.finished_at ?? row.started_at,
      durationSeconds: typeof row.duration_seconds === "number" ? row.duration_seconds : null,
      entitlementSource: row.entitlement_source ?? null,
      seatId: row.seat_id ?? null,
      orgId: row.org_id ?? null,
      orderRef: row.order_ref ?? null,
    }),
  );
}

/**
 * Annex #11 measurement integrity (Nov 1, 2026): the item ids this
 * member has MET in practice on a cert — the exposure set the
 * instruments' unseen-first draws prefer against. "Met" is what
 * the stored record honestly supports, and the two faces differ:
 *
 *  · Production: items ANSWERED in graded practice attempts
 *    (attempt_answers rows under attempts in the practice modes —
 *    sample · system · sim · simtaste · cite; the inspection
 *    instrument's rows are measurement, not practice, and never
 *    count). An in-progress run that has not graded yet has no
 *    rows: its items enter the set at grade. That gap is named,
 *    not papered over (Annex #11 build record).
 *  · Dev: the store keeps no per-item graded detail, so the read
 *    is the member's saved run states on the cert (answered or
 *    dwelt-on items — DevFileStore.listRunStateItemIds).
 *
 * Best-effort like every read here: a failure returns what was
 * gathered (possibly empty), which degrades a draw to the plain
 * seeded draw — never to a wrong preference.
 */
const PRACTICE_SEEN_MODES = ["sample", "system", "sim", "simtaste", "cite"] as const;

export async function listPracticeSeenIds(userId: string, cert: CertSlug): Promise<Set<string>> {
  const out = new Set<string>();
  try {
    if (!supabaseConfigured()) {
      for (const id of await new DevFileStore().listRunStateItemIds(userId, cert)) out.add(id);
      return out;
    }
    if (!supabaseAdminConfigured()) return out;
    const admin = supabaseAdmin();
    const { data: attempts, error } = await admin
      .from("attempts")
      .select("id")
      .eq("user_id", userId)
      .eq("cert", cert)
      .in("mode", [...PRACTICE_SEEN_MODES])
      .limit(500);
    if (error || !attempts?.length) return out;
    const attemptIds = (attempts as { id: string }[]).map((a) => a.id);
    const { data: answers, error: ansError } = await admin
      .from("attempt_answers")
      .select("question_id")
      .in("attempt_id", attemptIds);
    if (ansError || !answers) return out;
    for (const row of answers as { question_id: string }[]) out.add(row.question_id);
  } catch (e) {
    console.error(
      `[attempts] practice-seen read failed for ${userId} (${cert}): ${
        e instanceof Error ? e.message : String(e)
      }`,
    );
  }
  return out;
}
