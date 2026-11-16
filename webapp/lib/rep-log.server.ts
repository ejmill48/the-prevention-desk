/**
 * SERVER-ONLY — the Skills Check rep log's storage face + the
 * derived measures (CURE-08, Oct 30, 2026; grammar: lib/rep-log.ts;
 * spec: R&I's requirements note in the R-12 record, Oct 27, 2026).
 *
 * Built on the estate's event-log pattern (the B1 probe's,
 * lib/b1-probe.server.ts): an append-only metadata log with two
 * faces of one shape — the dev face is JSON beside the dev store
 * (PD_DEVDB_DIR); the production face writes through the service
 * role to public.rep_events (migration 0059 — STAGED-NOT-APPLIED;
 * until the Launch Sitting applies it, production inserts log their
 * failure and recordRepEvent reports not-recorded, so the caller
 * hears the truth instead of a silent drop).
 *
 * The measures at the bottom are computed from the three events and
 * nothing else, exactly as the requirements note derives them:
 * completion · second-clean-rep return · pool gating (the first 30
 * non-insider openers) · most-failed rubric lines (aggregate only).
 * Insider events and mental reps stand in the log, labeled, and
 * outside every measure — the tally reports them as their own lines
 * (recorded, never counted) so the exclusion is itself auditable.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import {
  isPhysicalMode,
  type RepEvent,
  type RepEventInput,
} from "./rep-log";

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_EVENTS = path.join(DEV_DIR, "rep-events.json");

async function devReadEvents(): Promise<RepEvent[]> {
  try {
    const raw = await fs.readFile(DEV_EVENTS, "utf8");
    const parsed = JSON.parse(raw) as { rows?: RepEvent[] };
    return Array.isArray(parsed.rows) ? parsed.rows : [];
  } catch {
    return [];
  }
}

async function devAppendEvent(event: RepEvent): Promise<boolean> {
  try {
    const rows = await devReadEvents();
    rows.push(event);
    await fs.mkdir(DEV_DIR, { recursive: true });
    await fs.writeFile(DEV_EVENTS, JSON.stringify({ rows }, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error(`[rep-log] dev event write failed: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

interface RepEventRow {
  kind: RepEvent["kind"];
  member_key: string;
  sheet_id: string;
  pathway: string;
  mode: RepEvent["mode"];
  outcome: RepEvent["outcome"];
  break_steps: number[] | null;
  drill_id: string | null;
  insider: boolean;
  at: string;
}

function rowToEvent(r: RepEventRow): RepEvent {
  return {
    kind: r.kind,
    memberKey: r.member_key,
    sheetId: r.sheet_id,
    pathway: r.pathway,
    mode: r.mode ?? null,
    outcome: r.outcome ?? null,
    breakSteps: Array.isArray(r.break_steps) ? r.break_steps : [],
    drillId: r.drill_id ?? null,
    insider: Boolean(r.insider),
    at: r.at,
  };
}

async function readAllEvents(): Promise<RepEvent[]> {
  if (!supabaseConfigured()) return devReadEvents();
  if (!supabaseAdminConfigured()) return [];
  try {
    const { data, error } = await supabaseAdmin()
      .from("rep_events")
      .select("kind, member_key, sheet_id, pathway, mode, outcome, break_steps, drill_id, insider, at")
      .order("at", { ascending: true })
      .limit(100000);
    if (error) {
      console.error(`[rep-log] read failed: ${error.message}`);
      return [];
    }
    return (data as RepEventRow[]).map(rowToEvent);
  } catch (e) {
    console.error(`[rep-log] read threw: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

/* ── the write ───────────────────────────────────────────────────── */

/**
 * Record one event. The route resolves the actor from the server
 * access seam (member key + insider flag, both set from the
 * account); this function stamps the time and appends. Returns
 * whether the event was durably recorded — unlike a side-effect
 * counter, this endpoint's whole product is the record, so a failed
 * write is reported, not absorbed.
 */
export async function recordRepEvent(
  input: RepEventInput,
  actor: { memberKey: string; insider: boolean },
): Promise<boolean> {
  const event: RepEvent = {
    kind: input.kind,
    memberKey: actor.memberKey,
    sheetId: input.sheetId,
    pathway: input.pathway,
    mode: input.kind === "drill_prescribed" ? null : input.mode,
    outcome: input.kind === "rep_completed" ? input.outcome : null,
    breakSteps: input.kind === "rep_completed" ? input.breakSteps : [],
    drillId: input.kind === "drill_prescribed" ? input.drillId : null,
    insider: actor.insider,
    at: new Date().toISOString(),
  };
  try {
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin().from("rep_events").insert({
        kind: event.kind,
        member_key: event.memberKey,
        sheet_id: event.sheetId,
        pathway: event.pathway,
        mode: event.mode,
        outcome: event.outcome,
        break_steps: event.breakSteps,
        drill_id: event.drillId,
        insider: event.insider,
        at: event.at,
      });
      if (error) {
        console.error(`[rep-log] insert failed: ${error.message}`);
        return false;
      }
      return true;
    }
    if (!supabaseConfigured()) return devAppendEvent(event);
    console.error("[rep-log] supabase configured without admin — cannot record");
    return false;
  } catch (e) {
    console.error(`[rep-log] write threw: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/* ── the member's own read-back ──────────────────────────────────── */

/** A member's rep record is their own, visible to themselves —
 *  their events, in the order they were recorded, and no one
 *  else's. Capped at the most recent 500. */
export async function listRepEventsForMember(memberKey: string): Promise<RepEvent[]> {
  const all = await readAllEvents();
  return all.filter((e) => e.memberKey === memberKey).slice(-500);
}

/* ── the derived measures (Stage B's instrument read) ────────────── */

export interface RepCompletionCell {
  /** Physical rep_opened events (the note's denominator). */
  opened: number;
  /** Physical rep_completed events (the note's numerator). */
  completed: number;
  /** The note's literal formula: completed ÷ opened (event-based;
   *  a member's re-reps can carry it past 1 — reported as computed,
   *  beside the member-based rate the thresholds read on). */
  eventRatio: number | null;
  /** Distinct pool members who opened. */
  openers: number;
  /** Distinct pool members with at least one physical completion. */
  completers: number;
  /** Member-based completion: completers ÷ openers — the rate
   *  Stage B's ≥50% floor reads ("of openers complete a first
   *  self-critique"). */
  openerCompletionRate: number | null;
}

export interface RepLogTally {
  face: "supabase" | "dev-json";
  totals: {
    events: number;
    repOpened: number;
    repCompleted: number;
    drillPrescribed: number;
    /** Events stamped insider — in the log, outside every measure. */
    insiderEvents: number;
    /** Mental-mode events — recorded, labeled, never counted. */
    mentalEvents: number;
    /** Non-insider openers past the pool's cap of 30 — their events
     *  stand in the log, outside the pool's measures. */
    openersPastPoolCap: number;
  };
  /** The pool: the first 30 non-insider openers, by first-open. */
  pool: { cap: 30; openers: number };
  completion: { pooled: RepCompletionCell; bySheet: Record<string, RepCompletionCell> };
  secondCleanReturn: {
    /** Member×sheet pairs (pool, physical) with a first completion. */
    pairsWithFirstCompletion: number;
    /** Pairs whose second clean completion lands within 14 days of
     *  the pair's first completion (any outcome). */
    returnerPairs: number;
    rate: number | null;
  };
  /** Most-failed rubric lines, aggregate only: break-step counts
   *  across the pool's physical not-clean completions. */
  mostFailedLines: { step: number; breaks: number }[];
}

const POOL_CAP = 30;
const RETURN_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

function emptyCell(): RepCompletionCell {
  return {
    opened: 0,
    completed: 0,
    eventRatio: null,
    openers: 0,
    completers: 0,
    openerCompletionRate: null,
  };
}

function finishCell(c: RepCompletionCell): RepCompletionCell {
  return {
    ...c,
    eventRatio: c.opened > 0 ? c.completed / c.opened : null,
    openerCompletionRate: c.openers > 0 ? c.completers / c.openers : null,
  };
}

export async function getRepLogTally(): Promise<RepLogTally> {
  const all = await readAllEvents();
  const totals: RepLogTally["totals"] = {
    events: all.length,
    repOpened: all.filter((e) => e.kind === "rep_opened").length,
    repCompleted: all.filter((e) => e.kind === "rep_completed").length,
    drillPrescribed: all.filter((e) => e.kind === "drill_prescribed").length,
    insiderEvents: all.filter((e) => e.insider).length,
    mentalEvents: all.filter((e) => e.mode === "mental").length,
    openersPastPoolCap: 0,
  };

  // Pool gating: the first 30 non-insider openers, by first-open
  // timestamp (the log is append-ordered by record time).
  const firstOpenOrder: string[] = [];
  for (const e of all) {
    if (e.kind === "rep_opened" && !e.insider && !firstOpenOrder.includes(e.memberKey)) {
      firstOpenOrder.push(e.memberKey);
    }
  }
  const pool = new Set(firstOpenOrder.slice(0, POOL_CAP));
  totals.openersPastPoolCap = Math.max(0, firstOpenOrder.length - POOL_CAP);

  // The measure set: pool members' events only, insider-stamped
  // events never included (a pool member is non-insider by the
  // gate; the stamp check is belt-and-braces on the same fact).
  const inPool = all.filter((e) => pool.has(e.memberKey) && !e.insider);

  const pooled = emptyCell();
  const bySheet: Record<string, RepCompletionCell> = {};
  const openerSets = new Map<string, Set<string>>();
  const completerSets = new Map<string, Set<string>>();
  const pooledOpeners = new Set<string>();
  const pooledCompleters = new Set<string>();
  const breakCounts = new Map<number, number>();
  // member×sheet physical completion timeline, for the return rate.
  const pairCompletions = new Map<string, { at: number; outcome: string | null }[]>();

  const cellFor = (sheet: string) => {
    bySheet[sheet] ??= emptyCell();
    openerSets.set(sheet, openerSets.get(sheet) ?? new Set());
    completerSets.set(sheet, completerSets.get(sheet) ?? new Set());
    return bySheet[sheet];
  };

  for (const e of inPool) {
    if (e.kind === "rep_opened") {
      cellFor(e.sheetId);
      if (isPhysicalMode(e.mode)) {
        bySheet[e.sheetId].opened += 1;
        pooled.opened += 1;
        openerSets.get(e.sheetId)!.add(e.memberKey);
        pooledOpeners.add(e.memberKey);
      }
    } else if (e.kind === "rep_completed") {
      cellFor(e.sheetId);
      if (isPhysicalMode(e.mode)) {
        bySheet[e.sheetId].completed += 1;
        pooled.completed += 1;
        completerSets.get(e.sheetId)!.add(e.memberKey);
        pooledCompleters.add(e.memberKey);
        const key = `${e.memberKey}::${e.sheetId}`;
        const list = pairCompletions.get(key) ?? [];
        list.push({ at: new Date(e.at).getTime(), outcome: e.outcome });
        pairCompletions.set(key, list);
        if (e.outcome === "not-clean") {
          for (const step of e.breakSteps) {
            breakCounts.set(step, (breakCounts.get(step) ?? 0) + 1);
          }
        }
      }
    }
  }

  pooled.openers = pooledOpeners.size;
  pooled.completers = pooledCompleters.size;
  for (const sheet of Object.keys(bySheet)) {
    bySheet[sheet].openers = openerSets.get(sheet)!.size;
    bySheet[sheet].completers = completerSets.get(sheet)!.size;
    bySheet[sheet] = finishCell(bySheet[sheet]);
  }

  let pairsWithFirstCompletion = 0;
  let returnerPairs = 0;
  for (const list of pairCompletions.values()) {
    if (list.length === 0) continue;
    pairsWithFirstCompletion += 1;
    const sorted = [...list].sort((a, b) => a.at - b.at);
    const firstAt = sorted[0].at;
    const cleans = sorted.filter((c) => c.outcome === "clean");
    if (cleans.length >= 2 && cleans[1].at - firstAt <= RETURN_WINDOW_MS) {
      returnerPairs += 1;
    }
  }

  return {
    face: supabaseConfigured() ? "supabase" : "dev-json",
    totals,
    pool: { cap: POOL_CAP, openers: pool.size },
    completion: { pooled: finishCell(pooled), bySheet },
    secondCleanReturn: {
      pairsWithFirstCompletion,
      returnerPairs,
      rate: pairsWithFirstCompletion > 0 ? returnerPairs / pairsWithFirstCompletion : null,
    },
    mostFailedLines: [...breakCounts.entries()]
      .map(([step, breaks]) => ({ step, breaks }))
      .sort((a, b) => b.breaks - a.breaks || a.step - b.step),
  };
}
