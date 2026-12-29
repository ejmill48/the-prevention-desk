/**
 * SERVER-ONLY B1 probe sessions + grading + the uptake counters —
 * the storage/grader face of lib/b1-probe.ts, built on the mini's
 * server patterns (lib/mini-diagnostic.server.ts).
 *
 * A session is a single-use random token; the start response carries
 * public questions only — no answer key and no pinpoint ever reaches
 * the browser before grading. Submit is sanitized against the
 * session's own item set (the Diagnostic's own sanitizer) and graded
 * HERE, from the set; a session grades once.
 *
 * INSTRUMENTATION (the probe's whole commercial purpose — Eric's
 * posture, Oct 29, 2026: instrument it, so the demand reads back as
 * evidence): three uptake counters recorded server-side as an
 * append-only event log —
 *   door_opened  · the probe's door was opened (one per intake mount)
 *   set_started  · a run began (a fresh session minted; a resume is
 *                  not a new start)
 *   set_finished · a session graded (once, at its graded transition)
 * Each event carries only metadata: the kind, the edition in play
 * (null on a bare door open), the timestamp, and — where the visitor
 * is signed in — the member's own account id, resolved from the
 * server access seam by the calling route. Nothing else about the
 * visitor is recorded. The read surface: GET /api/dev/b1-probe/tally
 * (dev-fenced, the estate's dev-route pattern) on the rig face; the
 * b1_probe_events table is the production face of the same log.
 *
 * Storage: dev face is JSON beside the dev store; the production face
 * writes through the service role (migration 0057 — STAGED-NOT-
 * APPLIED; without it the writes log and the run still completes,
 * the diagnostic posture). Persistence is best-effort: it never
 * fails a run.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { sanitizeTelemetry } from "./diagnostic.server";
import {
  isB1Edition,
  probeItemById,
  probeRunItems,
  toB1Public,
  type B1Edition,
  type B1PublicItem,
} from "./b1-probe";

export interface B1ProbeSession {
  token: string;
  edition: B1Edition;
  itemIds: string[];
  userId: string | null;
  createdAt: string;
  gradedAt: string | null;
}

export type B1ProbeEventKind = "door_opened" | "set_started" | "set_finished";

export interface B1ProbeEvent {
  kind: B1ProbeEventKind;
  edition: B1Edition | null;
  userId: string | null;
  at: string;
}

const PRUNE_MS = 24 * 60 * 60 * 1000;

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_SESSIONS = path.join(DEV_DIR, "b1-probe-sessions.json");
const DEV_EVENTS = path.join(DEV_DIR, "b1-probe-events.json");

async function devReadSessions(): Promise<B1ProbeSession[]> {
  try {
    const raw = await fs.readFile(DEV_SESSIONS, "utf8");
    const parsed = JSON.parse(raw) as { sessions?: B1ProbeSession[] };
    return Array.isArray(parsed.sessions) ? parsed.sessions : [];
  } catch {
    return [];
  }
}

async function devWriteSessions(sessions: B1ProbeSession[]): Promise<void> {
  await fs.mkdir(DEV_DIR, { recursive: true });
  await fs.writeFile(DEV_SESSIONS, JSON.stringify({ sessions }, null, 2), "utf8");
}

function pruned(sessions: B1ProbeSession[]): B1ProbeSession[] {
  const cutoff = Date.now() - PRUNE_MS;
  return sessions.filter((s) => new Date(s.createdAt).getTime() >= cutoff);
}

async function devReadEvents(): Promise<B1ProbeEvent[]> {
  try {
    const raw = await fs.readFile(DEV_EVENTS, "utf8");
    const parsed = JSON.parse(raw) as { rows?: B1ProbeEvent[] };
    return Array.isArray(parsed.rows) ? parsed.rows : [];
  } catch {
    return [];
  }
}

async function devAppendEvent(event: B1ProbeEvent): Promise<void> {
  try {
    const rows = await devReadEvents();
    rows.push(event);
    await fs.mkdir(DEV_DIR, { recursive: true });
    await fs.writeFile(DEV_EVENTS, JSON.stringify({ rows }, null, 2), "utf8");
  } catch (e) {
    console.error(`[b1-probe] event write failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/* ── the counters ────────────────────────────────────────────────── */

/** One event, both faces. A failed write logs and never breaks the
 *  visitor's run. */
export async function recordB1ProbeEvent(
  kind: B1ProbeEventKind,
  edition: B1Edition | null,
  userId: string | null,
): Promise<void> {
  const event: B1ProbeEvent = { kind, edition, userId, at: new Date().toISOString() };
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("b1_probe_events")
        .insert({ kind, edition, user_id: userId });
      if (error) console.error(`[b1-probe] event insert failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      await devAppendEvent(event);
    }
  } catch (e) {
    console.error(`[b1-probe] event write threw: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/* ── sessions ────────────────────────────────────────────────────── */

async function persistNewSession(session: B1ProbeSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin().from("b1_probe_sessions").insert({
        token: session.token,
        edition: session.edition,
        item_ids: session.itemIds,
        user_id: session.userId,
        created_at: session.createdAt,
        graded_at: session.gradedAt,
      });
      if (error) console.error(`[b1-probe] supabase create failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = pruned(await devReadSessions());
      all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[b1-probe] create persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function persistSession(session: B1ProbeSession): Promise<void> {
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("b1_probe_sessions")
        .update({ graded_at: session.gradedAt })
        .eq("token", session.token);
      if (error) console.error(`[b1-probe] supabase update failed: ${error.message}`);
    } else if (!supabaseConfigured()) {
      const all = await devReadSessions();
      const i = all.findIndex((s) => s.token === session.token);
      if (i >= 0) all[i] = session;
      else all.push(session);
      await devWriteSessions(all);
    }
  } catch (e) {
    console.error(`[b1-probe] persist failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export async function getB1ProbeSession(token: string): Promise<B1ProbeSession | null> {
  if (!token || typeof token !== "string") return null;
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data, error } = await supabaseAdmin()
        .from("b1_probe_sessions")
        .select("token, edition, item_ids, user_id, created_at, graded_at")
        .eq("token", token)
        .maybeSingle();
      if (error || !data) return null;
      return {
        token: data.token as string,
        edition: data.edition as B1Edition,
        itemIds: (data.item_ids as string[]) ?? [],
        userId: (data.user_id as string | null) ?? null,
        createdAt: data.created_at as string,
        gradedAt: (data.graded_at as string | null) ?? null,
      };
    }
    if (!supabaseConfigured()) {
      const all = await devReadSessions();
      return all.find((s) => s.token === token) ?? null;
    }
  } catch (e) {
    console.error(`[b1-probe] read failed: ${e instanceof Error ? e.message : String(e)}`);
  }
  return null;
}

/* ── lifecycle ───────────────────────────────────────────────────── */

/** Resume only the same run — the saved token, the same edition
 *  pick, and not yet graded. Anything else mints fresh: a changed
 *  pick is a new run, and the set_started counter moves with it. */
export async function getOrCreateB1ProbeSession(
  token: string | undefined,
  edition: B1Edition,
  userId: string | null,
): Promise<{ session: B1ProbeSession; resumed: boolean }> {
  if (token) {
    const existing = await getB1ProbeSession(token);
    if (existing && !existing.gradedAt && existing.edition === edition) {
      return { session: existing, resumed: true };
    }
  }
  const freshToken = randomBytes(24).toString("hex");
  const session: B1ProbeSession = {
    token: freshToken,
    edition,
    itemIds: probeRunItems(freshToken).map((i) => i.id),
    userId,
    createdAt: new Date().toISOString(),
    gradedAt: null,
  };
  await persistNewSession(session);
  await recordB1ProbeEvent("set_started", edition, userId);
  return { session, resumed: false };
}

export function publicB1ProbeSession(session: B1ProbeSession): {
  token: string;
  edition: B1Edition;
  questions: B1PublicItem[];
} {
  const byId = probeItemById();
  const questions = session.itemIds
    .map((id) => byId.get(id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i))
    .map(toB1Public);
  return { token: session.token, edition: session.edition, questions };
}

export interface B1ProbeResultItem {
  id: string;
  domain: string;
  stem: string;
  options: string[];
  pickedIndex: number | null;
  correctIndex: number;
  correct: boolean;
  /** The rule, printed at the result. */
  fact: string;
  /** The pinpoint AS PRINTED IN THE PICKED EDITION's book. */
  pinpoint: string;
}

export interface B1ProbeResult {
  correct: number;
  total: number;
  edition: B1Edition;
  items: B1ProbeResultItem[];
}

/** Grade a submitted run. Returns the result, or a state string when
 *  the session can't grade ("unknown" | "already-graded"). */
export async function gradeB1ProbeSession(
  token: string,
  wireInput: unknown,
): Promise<{ result: B1ProbeResult } | { state: "unknown" | "already-graded" }> {
  const session = await getB1ProbeSession(token);
  if (!session) return { state: "unknown" };
  if (session.gradedAt) return { state: "already-graded" };

  const wire = sanitizeTelemetry(wireInput, session.itemIds);
  const chosen = new Map(wire.map((w) => [w.itemId, w.answerIndex]));
  const byId = probeItemById();
  const items: B1ProbeResultItem[] = [];
  let correct = 0;
  for (const id of session.itemIds) {
    const item = byId.get(id);
    if (!item) continue;
    const picked = chosen.get(id) ?? null;
    const isCorrect = picked === item.answerIndex;
    if (isCorrect) correct += 1;
    items.push({
      id: item.id,
      domain: item.domain,
      stem: item.stem,
      options: item.options,
      pickedIndex: picked,
      correctIndex: item.answerIndex,
      correct: isCorrect,
      fact: item.fact,
      pinpoint: item.pinpoint[session.edition],
    });
  }

  session.gradedAt = new Date().toISOString();
  await persistSession(session);
  await recordB1ProbeEvent("set_finished", session.edition, session.userId);
  return { result: { correct, total: items.length, edition: session.edition, items } };
}

/* ── the tally (the Secretary's read) ────────────────────────────── */

export interface B1ProbeTally {
  face: "dev-json" | "supabase";
  door_opened: number;
  set_started: number;
  set_finished: number;
  byEdition: {
    "2021": Record<B1ProbeEventKind, number>;
    "2024": Record<B1ProbeEventKind, number>;
    unpicked: Record<B1ProbeEventKind, number>;
  };
}

/** The three uptake counters, whole-log and per edition. On the rig
 *  face this reads the event JSON beside the devdb; on the production
 *  face it counts b1_probe_events (the 0057 tables are the sitting's
 *  to apply — until then the production counts read zero and the
 *  face marker says which face answered). */
export async function getB1ProbeTally(): Promise<B1ProbeTally> {
  const empty = (): Record<B1ProbeEventKind, number> => ({
    door_opened: 0,
    set_started: 0,
    set_finished: 0,
  });
  const tally: B1ProbeTally = {
    face: supabaseConfigured() ? "supabase" : "dev-json",
    door_opened: 0,
    set_started: 0,
    set_finished: 0,
    byEdition: { "2021": empty(), "2024": empty(), unpicked: empty() },
  };
  const fold = (kind: B1ProbeEventKind, edition: B1Edition | null) => {
    tally[kind] += 1;
    if (isB1Edition(edition)) tally.byEdition[String(edition) as "2021" | "2024"][kind] += 1;
    else tally.byEdition.unpicked[kind] += 1;
  };
  if (!supabaseConfigured()) {
    for (const e of await devReadEvents()) fold(e.kind, e.edition);
    return tally;
  }
  if (!supabaseAdminConfigured()) return tally;
  try {
    const { data, error } = await supabaseAdmin()
      .from("b1_probe_events")
      .select("kind, edition");
    if (error) {
      console.error(`[b1-probe] tally read failed: ${error.message}`);
      return tally;
    }
    for (const row of data ?? []) {
      fold(row.kind as B1ProbeEventKind, (row.edition as B1Edition | null) ?? null);
    }
  } catch (e) {
    console.error(`[b1-probe] tally read threw: ${e instanceof Error ? e.message : String(e)}`);
  }
  return tally;
}
