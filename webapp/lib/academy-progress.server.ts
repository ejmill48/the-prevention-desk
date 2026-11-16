import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import type { AcademyProgressRow } from "./academy-types";

/**
 * lib/academy-progress.server.ts — THE ACADEMY COMPLETION
 * RECORD'S SERVER STORE (Academy Seating Machinery build,
 * Nov 12, 2026). SERVER USE ONLY — progress rows carry a
 * member's service identity; nothing here crosses to a client.
 *
 * THE TABLE (migration 0072 · public.academy_progress — Eric's
 * form (a) ruling, Nov 12, 2026, applied and service-verified;
 * the application record stands at files/Academy Progress
 * Table - MIGRATION APPLICATION RECORD (App) - 2026-11-12.md):
 * one row per (user_id, academy, module_id) — the completion
 * bound to the module's ID, the bank pin the check graded
 * against, and the learner (Division's binding requirement).
 * score is the check's percentage correct; score/band/bank_pin
 * are null exactly on lesson-only rows (a check-less module —
 * T-9/T-11 — completing at its lesson's own exit, D3). A
 * re-attempt updates its module's row (the named module's
 * latest outcome), never a second row. RLS is enabled with
 * zero policies: the table is read and written only here,
 * server-side, under the admin client.
 *
 * THE DUAL FACE (the estate's teen-tutor / grade-marks store
 * pattern): with Supabase configured, rows live ONLY in
 * academy_progress — the site's database is the database of
 * record, and a dev mirror would split a record whose whole
 * point is one line per learner. With Supabase unconfigured
 * (the dev rig), the same semantics run against a dev JSON
 * file under PD_DEVDB_DIR (or the cwd): `.devdb-academy-
 * progress.json`. The build battery's progress round-trip
 * proof runs against this dev face, named as such.
 *
 * FAILURE POSTURE (the completeness rider's honesty rule,
 * design §4.3): a record act that fails THROWS — a face may
 * print "recorded" only on a true return from here. A read
 * failure also throws: a chain state read on a failed read
 * would serve a member a false lock or a false completion.
 */

const TABLE = "academy_progress";

interface AcademyDbShape {
  rows: AcademyProgressRow[];
}

function devFile(): string {
  const dir = process.env.PD_DEVDB_DIR ?? process.cwd();
  return path.join(dir, ".devdb-academy-progress.json");
}

async function devRead(): Promise<AcademyDbShape> {
  try {
    const raw = await fs.readFile(devFile(), "utf8");
    const parsed = JSON.parse(raw) as Partial<AcademyDbShape>;
    return { rows: Array.isArray(parsed.rows) ? (parsed.rows as AcademyProgressRow[]) : [] };
  } catch {
    return { rows: [] };
  }
}

async function devWrite(shape: AcademyDbShape): Promise<void> {
  const file = devFile();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(shape, null, 2), "utf8");
}

interface AcademyRowDb {
  user_id: string;
  academy: string;
  module_id: string;
  completed_at: string;
  score: number | null;
  band: string | null;
  lesson_only: boolean;
  bank_pin: string | null;
}

function rowToProgress(row: AcademyRowDb): AcademyProgressRow {
  return {
    userId: row.user_id,
    academy: row.academy,
    moduleId: row.module_id,
    completedAt: row.completed_at,
    score: row.score,
    band: row.band,
    lessonOnly: row.lesson_only,
    bankPin: row.bank_pin,
  };
}

function supabaseFaceActive(): boolean {
  if (!supabaseConfigured()) return false;
  if (!supabaseAdminConfigured()) {
    throw new Error("Supabase is configured but the admin (service-role) client is not.");
  }
  return true;
}

/* ── The acts ─────────────────────────────────────────────── */

/** A member's completion rows for one academy — the read the
 *  chain state, the module faces, and the desk door table all
 *  stand on. Throws on a failed read (see the posture above). */
export async function listAcademyProgress(
  userId: string,
  academy: string,
): Promise<AcademyProgressRow[]> {
  if (supabaseFaceActive()) {
    const { data, error } = await supabaseAdmin()
      .from(TABLE)
      .select("*")
      .eq("user_id", userId)
      .eq("academy", academy);
    if (error) throw new Error(`academy_progress read failed: ${error.message}`);
    return (data as AcademyRowDb[]).map(rowToProgress);
  }
  const shape = await devRead();
  return shape.rows.filter((r) => r.userId === userId && r.academy === academy);
}

/** Record one module's completion — the ONLY write an academy
 *  exit makes. Upsert on the table's primary key: a re-attempt
 *  updates the same row. Returns the row as stored; THROWS if
 *  the write fails, so no caller can claim a record that did
 *  not land. */
export async function recordAcademyCompletion(input: {
  userId: string;
  academy: string;
  moduleId: string;
  score: number | null;
  band: string | null;
  lessonOnly: boolean;
  bankPin: string | null;
}): Promise<AcademyProgressRow> {
  const row: AcademyProgressRow = {
    userId: input.userId,
    academy: input.academy,
    moduleId: input.moduleId,
    completedAt: new Date().toISOString(),
    score: input.score,
    band: input.band,
    lessonOnly: input.lessonOnly,
    bankPin: input.bankPin,
  };
  if (supabaseFaceActive()) {
    const { error } = await supabaseAdmin()
      .from(TABLE)
      .upsert(
        {
          user_id: row.userId,
          academy: row.academy,
          module_id: row.moduleId,
          completed_at: row.completedAt,
          score: row.score,
          band: row.band,
          lesson_only: row.lessonOnly,
          bank_pin: row.bankPin,
        },
        { onConflict: "user_id,academy,module_id" },
      );
    if (error) throw new Error(`academy_progress record failed: ${error.message}`);
    return row;
  }
  const shape = await devRead();
  const idx = shape.rows.findIndex(
    (r) => r.userId === row.userId && r.academy === row.academy && r.moduleId === row.moduleId,
  );
  if (idx >= 0) shape.rows[idx] = row;
  else shape.rows.push(row);
  await devWrite(shape);
  return row;
}
