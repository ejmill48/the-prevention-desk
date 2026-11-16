/**
 * SERVER-ONLY Gauge sessions + grading (The Gauge, adopted Oct 29,
 * 2026) — the storage/grader face of lib/gauge.ts, built on the
 * mini-diagnostic server patterns (lib/mini-diagnostic.server.ts).
 *
 * Account-bound, unlike the anonymous mini: a session belongs to
 * the signed-in account that holds the track's Gauge (the API
 * routes check lib/entitlements' canAccessGauge before minting).
 * The start response carries public questions only — no answer key
 * ever reaches the browser. Submit is sanitized against the
 * session's own item set and graded HERE, from the bank; a session
 * grades once, and its graded result is the report of record the
 * face re-reads.
 *
 * Storage: dev face is JSON beside the dev store; production face
 * writes through the service role (migration 0058 — STAGED;
 * without it the writes log and the run still completes, the
 * mini-diagnostic posture). Persistence is best-effort: it never
 * fails a run.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { bankFor } from "./questions";
import {
  drawGaugeItems,
  gaugePool,
  GAUGE_BUDGET_SEC,
  type GaugeResult,
} from "./gauge";
import type { DrawBasis } from "./diagnostic";
import { reserveIdsFor } from "./measurement";
import { listPracticeSeenIds } from "./attempts.server";
import type { CertSlug, Question } from "./types";

export interface GaugeSession {
  token: string;
  userId: string;
  cert: CertSlug;
  itemIds: string[];
  mix: Record<string, number>;
  createdAt: string;
  gradedAt: string | null;
  result: GaugeResult | null;
  /** Annex #11 (Nov 1, 2026): the draw basis counted at mint —
   *  persisted with the session (dev JSON field · migration 0058's
   *  basis column, re-cut in place) so the graded result and the
   *  results face state what the score was drawn from. Null on
   *  sessions minted before the field existed. */
  basis: DrawBasis | null;
}

const PRUNE_MS = 7 * 24 * 60 * 60 * 1000;

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_SESSIONS = path.join(DEV_DIR, "gauge-sessions.json");

async function devReadSessions(): Promise<GaugeSession[]> {
  try {
    const raw = await fs.readFile(DEV_SESSIONS, "utf8");
    const parsed = JSON.parse(raw) as { sessions?: GaugeSession[] };
    return Array.isArray(parsed.sessions) ? parsed.sessions : [];
  } catch {
    return [];
  }
}

async function devWriteSessions(sessions: GaugeSession[]): Promise<void> {
  await fs.mkdir(DEV_DIR, { recursive: true });
  await fs.writeFile(DEV_SESSIONS, JSON.stringify({ sessions }, null, 2), "utf8");
}

function pruned(sessions: GaugeSession[]): GaugeSession[] {
  const cutoff = Date.now() - PRUNE_MS;
  return sessions.filter((s) => new Date(s.createdAt).getTime() >= cutoff);
}

async function persistNewSession(session: GaugeSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin().from("gauge_sessions").insert({
        token: session.token,
        user_id: session.userId,
        cert: session.cert,
        item_ids: session.itemIds,
        mix: session.mix,
        created_at: session.createdAt,
        graded_at: session.gradedAt,
        result: session.result,
        basis: session.basis,
      });
      if (error) console.error(`[gauge] supabase create failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = pruned(await devReadSessions());
      all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[gauge] create persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function persistSession(session: GaugeSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("gauge_sessions")
        .update({ graded_at: session.gradedAt, result: session.result })
        .eq("token", session.token);
      if (error) console.error(`[gauge] supabase update failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = await devReadSessions();
      const i = all.findIndex((s) => s.token === session.token);
      if (i >= 0) all[i] = session;
      else all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[gauge] persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

function rowToSession(data: Record<string, unknown>): GaugeSession {
  return {
    token: data.token as string,
    userId: data.user_id as string,
    cert: data.cert as CertSlug,
    itemIds: (data.item_ids as string[]) ?? [],
    mix: (data.mix as Record<string, number>) ?? {},
    createdAt: data.created_at as string,
    gradedAt: (data.graded_at as string | null) ?? null,
    result: (data.result as GaugeResult | null) ?? null,
    basis: (data.basis as DrawBasis | null) ?? null,
  };
}

export async function getGaugeSession(token: string): Promise<GaugeSession | null> {
  if (!token || typeof token !== "string") return null;
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data, error } = await supabaseAdmin()
        .from("gauge_sessions")
        .select("token, user_id, cert, item_ids, mix, created_at, graded_at, result, basis")
        .eq("token", token)
        .maybeSingle();
      if (error || !data) return null;
      return rowToSession(data as Record<string, unknown>);
    }
    if (!supabaseConfigured()) {
      const all = await devReadSessions();
      return all.find((s) => s.token === token) ?? null;
    }
  } catch (e) {
    console.error(`[gauge] read failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return null;
}

async function listGaugeSessions(userId: string, cert: CertSlug): Promise<GaugeSession[]> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data, error } = await supabaseAdmin()
        .from("gauge_sessions")
        .select("token, user_id, cert, item_ids, mix, created_at, graded_at, result, basis")
        .eq("user_id", userId)
        .eq("cert", cert)
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return (data as Record<string, unknown>[]).map(rowToSession);
    }
    if (!supabaseConfigured()) {
      const all = await devReadSessions();
      return all
        .filter((s) => s.userId === userId && s.cert === cert)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  } catch (e) {
    console.error(`[gauge] list failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return [];
}

/* ── lifecycle ───────────────────────────────────────────────────── */

export function gaugeBankById(cert: CertSlug): Map<string, Question> {
  return new Map(gaugePool(bankFor(cert)).map((q) => [q.id, q]));
}

/** Mint a session for the account's track — or resume the account's
 *  live ungraded one (the mini's resume rule: the same instrument).
 *
 *  Annex #11 (Nov 1, 2026): a fresh mint draws UNSEEN-FIRST against
 *  the account's exposure on the track — items answered in graded
 *  practice (lib/attempts.server.ts listPracticeSeenIds) plus every
 *  item any earlier Gauge session on the track served them — with
 *  the track's held-out reserve ranked first among the unseen
 *  (lib/measurement.ts). The counted basis persists on the session
 *  and rides into the graded result. A resumed session keeps its
 *  original draw and basis: resuming never re-draws. */
export async function createGaugeSession(
  userId: string,
  cert: CertSlug,
): Promise<{ session: GaugeSession; resumed: boolean }> {
  const existing = await listGaugeSessions(userId, cert);
  const live = existing.find((s) => !s.gradedAt);
  if (live) return { session: live, resumed: true };
  const token = randomBytes(24).toString("hex");
  const seenIds = await listPracticeSeenIds(userId, cert);
  for (const s of existing) for (const id of s.itemIds) seenIds.add(id);
  const { items, mix, basis } = drawGaugeItems(gaugePool(bankFor(cert)), token, {
    seenIds,
    reserveIds: reserveIdsFor(cert),
  });
  const session: GaugeSession = {
    token,
    userId,
    cert,
    itemIds: items.map((q) => q.id),
    mix,
    createdAt: new Date().toISOString(),
    gradedAt: null,
    result: null,
    basis,
  };
  await persistNewSession(session);
  return { session, resumed: false };
}

/** The account's latest graded result on a track — the report of
 *  record the face re-reads after the run. */
export async function latestGaugeResult(
  userId: string,
  cert: CertSlug,
): Promise<GaugeResult | null> {
  const sessions = await listGaugeSessions(userId, cert);
  const graded = sessions.find((s) => s.gradedAt && s.result);
  return graded?.result ?? null;
}

interface GaugeAnswer {
  itemId: string;
  answerIndex: number;
}

/** Sanitize the submitted wire against the session's own items:
 *  known ids only, first answer per item, an integer index inside
 *  the item's options. Anything else is dropped, never trusted. */
function sanitizeAnswers(wire: unknown, session: GaugeSession, byId: Map<string, Question>): GaugeAnswer[] {
  if (!Array.isArray(wire)) return [];
  const allowed = new Set(session.itemIds);
  const seen = new Set<string>();
  const out: GaugeAnswer[] = [];
  for (const raw of wire) {
    if (typeof raw !== "object" || raw === null) continue;
    const { itemId, answerIndex } = raw as { itemId?: unknown; answerIndex?: unknown };
    if (typeof itemId !== "string" || !allowed.has(itemId) || seen.has(itemId)) continue;
    const q = byId.get(itemId);
    if (!q) continue;
    if (typeof answerIndex !== "number" || !Number.isInteger(answerIndex)) continue;
    if (answerIndex < 0 || answerIndex >= q.options.length) continue;
    seen.add(itemId);
    out.push({ itemId, answerIndex });
  }
  return out;
}

/** Grade a submitted run. Returns the result, or a state string
 *  when the session can't grade ("unknown" | "not-yours" |
 *  "already-graded"). Unanswered items grade as missed — the run
 *  the buyer submits is the run that is measured. */
export async function gradeGaugeSession(
  token: string,
  userId: string,
  wireAnswers: unknown,
  elapsedSec: unknown,
): Promise<{ result: GaugeResult } | { state: "unknown" | "not-yours" | "already-graded" }> {
  const session = await getGaugeSession(token);
  if (!session) return { state: "unknown" };
  if (session.userId !== userId) return { state: "not-yours" };
  if (session.gradedAt) return { state: "already-graded" };

  const byId = gaugeBankById(session.cert);
  const answers = sanitizeAnswers(wireAnswers, session, byId);
  const chosen = new Map(answers.map((a) => [a.itemId, a.answerIndex]));

  const domainTallies = new Map<string, { asked: number; correct: number }>();
  let correct = 0;
  for (const id of session.itemIds) {
    const q = byId.get(id);
    if (!q) continue;
    const tally = domainTallies.get(q.domain) ?? { asked: 0, correct: 0 };
    tally.asked += 1;
    if (chosen.get(id) === q.answerIndex) {
      tally.correct += 1;
      correct += 1;
    }
    domainTallies.set(q.domain, tally);
  }
  // Domain rows in the bank's own domain order (the draw's mix order).
  const domains = Object.keys(session.mix)
    .filter((d) => domainTallies.has(d))
    .map((d) => {
      const t = domainTallies.get(d)!;
      return {
        domain: d,
        asked: t.asked,
        correct: t.correct,
        pct: t.asked > 0 ? Math.round((t.correct / t.asked) * 100) : 0,
      };
    });
  const weakest = [...domains]
    .sort((a, b) => a.pct - b.pct || b.asked - a.asked)
    .slice(0, 3)
    .map((r) => r.domain);
  const total = session.itemIds.length;
  const elapsed =
    typeof elapsedSec === "number" && Number.isFinite(elapsedSec) && elapsedSec >= 0
      ? Math.round(elapsedSec)
      : null;
  const result: GaugeResult = {
    cert: session.cert,
    correct,
    total,
    pct: total > 0 ? Math.round((correct / total) * 100) : 0,
    domains,
    weakest,
    mix: session.mix,
    elapsedSec: elapsed,
    budgetSec: GAUGE_BUDGET_SEC,
    gradedAt: new Date().toISOString(),
    basis: session.basis,
  };
  session.gradedAt = result.gradedAt;
  session.result = result;
  await persistSession(session);
  return { result };
}
