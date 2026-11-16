/**
 * SERVER-ONLY — the Daily Size-Up graded submission log (QOTD
 * gate-at-submit conform, Oct 30, 2026).
 *
 * Built on the estate's event-log pattern (the B1 probe's, the rep
 * log's): an append-only metadata log with two faces of one shape —
 * the dev face is JSON beside the dev store (PD_DEVDB_DIR); the
 * production face writes through the service role to
 * public.qotd_submissions (migration 0060 — STAGED-NOT-APPLIED;
 * until the Launch Sitting applies it, production inserts log their
 * failure and recordQotdSubmission reports not-recorded, so the
 * caller hears the truth instead of a silent drop).
 *
 * The log is the graded submission of record: one member, one day,
 * one pick, the server's grade. A member's FIRST event for a day is
 * that day's graded submission (the widget locks the pick, so a
 * second event for the same day can only arrive from a crafted
 * caller — it stands in the log as an attempt, never overwriting
 * the first). The streak itself stays where it has always lived —
 * the device store (lib/retention) — by the standing per-device
 * design; this log is the account-side record the gate rules over,
 * not a streak replacement.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import type { QotdSubmission } from "./qotd-submit";

/* ── storage ─────────────────────────────────────────────────────── */

const DEV_DIR = process.env.PD_DEVDB_DIR ?? process.cwd();
const DEV_EVENTS = path.join(DEV_DIR, "qotd-submissions.json");

async function devReadSubmissions(): Promise<QotdSubmission[]> {
  try {
    const raw = await fs.readFile(DEV_EVENTS, "utf8");
    const parsed = JSON.parse(raw) as { rows?: QotdSubmission[] };
    return Array.isArray(parsed.rows) ? parsed.rows : [];
  } catch {
    return [];
  }
}

async function devAppendSubmission(sub: QotdSubmission): Promise<boolean> {
  try {
    const rows = await devReadSubmissions();
    rows.push(sub);
    await fs.mkdir(DEV_DIR, { recursive: true });
    await fs.writeFile(DEV_EVENTS, JSON.stringify({ rows }, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error(`[qotd] dev submission write failed: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

interface QotdSubmissionRow {
  member_key: string;
  day_number: number;
  question_id: string;
  picked: number;
  correct: boolean;
  at: string;
}

function rowToSubmission(r: QotdSubmissionRow): QotdSubmission {
  return {
    memberKey: r.member_key,
    day: r.day_number,
    questionId: r.question_id,
    picked: r.picked,
    correct: Boolean(r.correct),
    at: r.at,
  };
}

async function readAllSubmissions(): Promise<QotdSubmission[]> {
  if (!supabaseConfigured()) return devReadSubmissions();
  if (!supabaseAdminConfigured()) return [];
  try {
    const { data, error } = await supabaseAdmin()
      .from("qotd_submissions")
      .select("member_key, day_number, question_id, picked, correct, at")
      .order("at", { ascending: true })
      .limit(100000);
    if (error) {
      console.error(`[qotd] read failed: ${error.message}`);
      return [];
    }
    return (data as QotdSubmissionRow[]).map(rowToSubmission);
  } catch (e) {
    console.error(`[qotd] read threw: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

/* ── the write ───────────────────────────────────────────────────── */

export async function recordQotdSubmission(input: {
  memberKey: string;
  day: number;
  questionId: string;
  picked: number;
  correct: boolean;
}): Promise<boolean> {
  const sub: QotdSubmission = { ...input, at: new Date().toISOString() };
  if (!supabaseConfigured()) return devAppendSubmission(sub);
  if (!supabaseAdminConfigured()) {
    console.error("[qotd] SUPABASE_SERVICE_ROLE_KEY unset — submission unavailable.");
    return false;
  }
  try {
    const { error } = await supabaseAdmin().from("qotd_submissions").insert({
      member_key: sub.memberKey,
      day_number: sub.day,
      question_id: sub.questionId,
      picked: sub.picked,
      correct: sub.correct,
      at: sub.at,
    });
    if (error) {
      console.error(`[qotd] submission write failed for ${sub.memberKey}: ${error.message}`);
      return false;
    }
    return true;
  } catch (e) {
    console.error(`[qotd] submission write threw: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}

/** The member's own read-back: their graded submissions in recorded
 *  order, nobody else's. */
export async function listQotdSubmissionsForMember(memberKey: string): Promise<QotdSubmission[]> {
  const all = await readAllSubmissions();
  return all.filter((s) => s.memberKey === memberKey);
}
