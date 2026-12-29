/**
 * SERVER-ONLY mini-check sessions + grading (Idea Run #1, Oct 26,
 * 2026) — the storage/grader face of lib/mini-diagnostic.ts, built on
 * the Stage 1 diagnostic server patterns (lib/diagnostic.server.ts).
 *
 * Anonymous by design: a session is a single-use random token, no
 * account, no identity. The start response carries public questions
 * only — no answer key ever reaches the browser. Submit is sanitized
 * against the session's own item set and graded HERE, from the bank;
 * a session grades once.
 *
 * Consent + benchmarks (design of record): grading computes the
 * result and holds the graded telemetry TRANSIENTLY on the session
 * (pendingTelemetry) so the result screen's opt-in can act on it.
 * Only an explicit consent call writes the anonymous benchmark row;
 * a decline — or the 24-hour prune — purges the telemetry without
 * writing anything. Publication (ring item 7, separately gated) is
 * aggregate-only, n labeled, n<10 suppressed.
 *
 * Storage: dev face is JSON beside the dev store; production face
 * writes through the service role (migration 0039 — STAGED; without
 * it the writes log and the run still completes, the diagnostic
 * posture). Persistence is best-effort: it never fails a run.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import {
  diagnosticPool,
  matchTip,
  paceProfile,
  repSetSignals,
  type PaceProfile,
  type Tip,
} from "./diagnostic";
import { gradeTelemetry, sanitizeTelemetry } from "./diagnostic.server";
import { drawMiniItems, MINI_BUDGET_SEC } from "./mini-diagnostic";
import type { Question } from "./types";

export interface MiniSession {
  token: string;
  itemIds: string[];
  mix: Record<string, number>;
  createdAt: string;
  gradedAt: string | null;
  /** Graded telemetry awaiting the visitor's consent decision.
   *  Purged on consent (after the benchmark write), on decline, and
   *  by the 24-hour prune — never identity-linked, never published
   *  raw. */
  pendingTelemetry: unknown | null;
}

export interface MiniResult {
  correct: number;
  total: number;
  quadrant: PaceProfile["quadrant"];
  quadrantLine: string;
  medianTimeCorrectSec: number | null;
  /** The n behind the median label (correct answers timed). */
  medianN: number;
  withinBudgetPct: number;
  budgetSecPerQ: number;
  mix: Record<string, number>;
  tip: Tip | null;
  contentSignal: boolean;
}

const PRUNE_MS = 24 * 60 * 60 * 1000;

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_SESSIONS = path.join(DEV_DIR, "mini-sessions.json");
const DEV_BENCH = path.join(DEV_DIR, "mini-benchmarks.json");

async function devReadSessions(): Promise<MiniSession[]> {
  try {
    const raw = await fs.readFile(DEV_SESSIONS, "utf8");
    const parsed = JSON.parse(raw) as { sessions?: MiniSession[] };
    return Array.isArray(parsed.sessions) ? parsed.sessions : [];
  } catch {
    return [];
  }
}

async function devWriteSessions(sessions: MiniSession[]): Promise<void> {
  await fs.mkdir(DEV_DIR, { recursive: true });
  await fs.writeFile(DEV_SESSIONS, JSON.stringify({ sessions }, null, 2), "utf8");
}

function pruned(sessions: MiniSession[]): MiniSession[] {
  const cutoff = Date.now() - PRUNE_MS;
  return sessions.filter((s) => {
    if (new Date(s.createdAt).getTime() < cutoff) return false;
    return true;
  });
}

async function persistNewSession(session: MiniSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin().from("mini_sessions").insert({
        token: session.token,
        item_ids: session.itemIds,
        mix: session.mix,
        created_at: session.createdAt,
        graded_at: session.gradedAt,
        pending_telemetry: session.pendingTelemetry,
      });
      if (error) console.error(`[mini] supabase create failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = pruned(await devReadSessions());
      all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[mini] create persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function persistSession(session: MiniSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("mini_sessions")
        .update({ graded_at: session.gradedAt, pending_telemetry: session.pendingTelemetry })
        .eq("token", session.token);
      if (error) console.error(`[mini] supabase update failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = await devReadSessions();
      const i = all.findIndex((s) => s.token === session.token);
      if (i >= 0) all[i] = session;
      else all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[mini] persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export async function getMiniSession(token: string): Promise<MiniSession | null> {
  if (!token || typeof token !== "string") return null;
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data, error } = await supabaseAdmin()
        .from("mini_sessions")
        .select("token, item_ids, mix, created_at, graded_at, pending_telemetry")
        .eq("token", token)
        .maybeSingle();
      if (error || !data) return null;
      return {
        token: data.token as string,
        itemIds: (data.item_ids as string[]) ?? [],
        mix: (data.mix as Record<string, number>) ?? {},
        createdAt: data.created_at as string,
        gradedAt: (data.graded_at as string | null) ?? null,
        pendingTelemetry: data.pending_telemetry ?? null,
      };
    }
    if (!supabaseConfigured()) {
      const all = await devReadSessions();
      return all.find((s) => s.token === token) ?? null;
    }
  } catch (e) {
    console.error(`[mini] read failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return null;
}

/* ── lifecycle ───────────────────────────────────────────────────── */

export async function createMiniSession(): Promise<MiniSession> {
  const token = randomBytes(24).toString("hex");
  const { items, mix } = drawMiniItems(diagnosticPool(), token);
  const session: MiniSession = {
    token,
    itemIds: items.map((q) => q.id),
    mix,
    createdAt: new Date().toISOString(),
    gradedAt: null,
    pendingTelemetry: null,
  };
  await persistNewSession(session);
  return session;
}

export function poolById(): Map<string, Question> {
  return new Map(diagnosticPool().map((q) => [q.id, q]));
}

/** Grade a submitted run. Returns the result, or a state string when
 *  the session can't grade ("unknown" | "already-graded"). */
export async function gradeMiniSession(
  token: string,
  wireInput: unknown,
): Promise<{ result: MiniResult } | { state: "unknown" | "already-graded" }> {
  const session = await getMiniSession(token);
  if (!session) return { state: "unknown" };
  if (session.gradedAt) return { state: "already-graded" };

  const byId = poolById();
  const wire = sanitizeTelemetry(wireInput, session.itemIds);
  const graded = gradeTelemetry(wire, byId);
  const profile = paceProfile(graded, byId, MINI_BUDGET_SEC);
  const signals = repSetSignals(
    graded.map((g) => ({
      itemId: g.itemId,
      correct: g.correct,
      timeSec: g.timeSec,
      route: g.route,
      bookChosen: g.bookChosen,
      firstBookRight: g.firstBookRight,
      footnoteChecked: g.footnoteChecked,
      flagged: g.flagged,
    })),
    byId,
    MINI_BUDGET_SEC,
  );
  const matched = matchTip(signals, MINI_BUDGET_SEC);
  const result: MiniResult = {
    correct: profile.correct,
    total: profile.total,
    quadrant: profile.quadrant,
    quadrantLine: profile.quadrantLine,
    medianTimeCorrectSec: profile.medianTimeCorrectSec,
    medianN: graded.filter((g) => g.correct).length,
    withinBudgetPct: profile.withinBudgetPct,
    budgetSecPerQ: MINI_BUDGET_SEC,
    mix: session.mix,
    tip: matched.contentSignal ? null : matched.tip,
    contentSignal: matched.contentSignal,
  };

  session.gradedAt = new Date().toISOString();
  // The SANITIZED wire is what pends: it carries the answer indexes
  // the consent-time re-grade needs, and nothing the sanitizer
  // already stripped can ride back in.
  session.pendingTelemetry = wire;
  await persistSession(session);
  return { result };
}

/** The consent decision. consent=true writes the anonymous benchmark
 *  row, then purges; consent=false purges only. Either way the
 *  telemetry leaves the session with this call. */
export async function resolveMiniConsent(
  token: string,
  consent: boolean,
): Promise<{ ok: boolean; counted: boolean }> {
  const session = await getMiniSession(token);
  if (!session || !session.gradedAt) return { ok: false, counted: false };
  const pending = session.pendingTelemetry;
  let counted = false;
  if (consent && Array.isArray(pending) && pending.length) {
    const byId = poolById();
    const graded = gradeTelemetry(
      sanitizeTelemetry(pending, session.itemIds),
      byId,
    );
    const profile = paceProfile(graded, byId, MINI_BUDGET_SEC);
    const row = {
      at: new Date().toISOString(),
      items: graded.map((g) => ({
        itemId: g.itemId,
        correct: g.correct,
        timeSec: g.timeSec,
        route: g.route,
        confidence: g.confidence,
      })),
      quadrant: profile.quadrant,
      medianTimeCorrectSec: profile.medianTimeCorrectSec,
      correct: profile.correct,
      total: profile.total,
    };
    try {
      if (supabaseConfigured() && supabaseAdminConfigured()) {
        const { error } = await supabaseAdmin().from("mini_benchmarks").insert({
          at: row.at,
          items: row.items,
          quadrant: row.quadrant,
          median_time_correct_sec: row.medianTimeCorrectSec,
          correct: row.correct,
          total: row.total,
        });
        if (error) console.error(`[mini] benchmark write failed: ${error.message}`);
        else counted = true;
      } else if (!supabaseConfigured()) {
        let rows: unknown[] = [];
        try {
          const raw = await fs.readFile(DEV_BENCH, "utf8");
          const parsed = JSON.parse(raw) as { rows?: unknown[] };
          if (Array.isArray(parsed.rows)) rows = parsed.rows;
        } catch {
          /* first row */
        }
        rows.push(row);
        await fs.mkdir(DEV_DIR, { recursive: true });
        await fs.writeFile(DEV_BENCH, JSON.stringify({ rows }, null, 2), "utf8");
        counted = true;
      }
    } catch (e) {
      console.error(`[mini] benchmark write failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  session.pendingTelemetry = null;
  await persistSession(session);
  return { ok: true, counted };
}
