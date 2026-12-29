import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { RecordingEntry, RecordingRecord, SessionUser } from "./types";
import {
  AUDIO_CONTENT_TYPES,
  AUDIO_EXTENSIONS,
  CONSENT_VERSION,
  RECORDINGS_BUCKET,
  capVerdict,
  validateRecordingUpload,
  type AudioFormat,
  type Coaching,
  type TranscriptSource,
  type TranscriptState,
} from "./recordings";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY interview recordings (AI Oral Board, practice door;
 * D-OB-1 fired Oct 27, 2026; migration 0031) — the storage half of
 * the design in files/My Career - Oral Board Recordings - Design -
 * 2026-10-23.md §§3–6. The discipline is the member-files pipeline's
 * (Package 5 P3, migration 0028), extended — not reinvented:
 *
 *  - PRIVATE, always. A separate bucket (`career-recordings`,
 *    design §3.1) with no anon/authenticated storage policies;
 *    every byte moves through the /api/member/recordings routes
 *    after the access seam resolves the caller. Per-user paths
 *    only: <user_id>/recordings/<recording_id>.<ext>. There is no
 *    signed URL, no public URL, and no direct storage path for a
 *    recording anywhere in the product — the mediated playback
 *    route is the only door (§4.1).
 *  - Uploads are judged by MAGIC BYTES (lib/recordings.ts), never
 *    by name or claimed type; the stored content type is the
 *    SNIFFED one. Audio is NOT re-encoded (there is no honest
 *    audio re-encode bargain in the browser pipeline, §3.2) —
 *    which is why the sniff, the caps, and the mediated playback
 *    carry the whole safety story.
 *  - Consent gates the write: no current-version stamp, no save —
 *    the route refuses before a byte is stored (battery 7).
 *  - Retention is R-5: life of account; a per-recording delete
 *    removes the object AND the row — audio, transcript, and
 *    coaching together (§3.5). Account deletion enumerates the
 *    member's objects from the stored-state listing and proves
 *    removal from that listing (lib/account.server.ts).
 *  - Never logged: transcript text, coaching text, and audio
 *    metadata beyond ids/counts appear in no log line (§3.5).
 *  - No training use, ever (§3.5): nothing here feeds any model.
 *    The coaching layer reads a recording's corrected transcript
 *    only at the member's request, through
 *    lib/recordings-coaching.server.ts.
 *
 * ED-10 SEPARATION: recording metadata is private row data. Nothing
 * here is read by entitlement gates, the Bridge, department code,
 * or any scoring path — a member's recordings change no access
 * outcome, ever (battery 5 proves it by fixture).
 *
 * Production: public.career_interview_recordings +
 * public.career_recording_consents + the career-recordings bucket,
 * service role only. Dev: metadata rows in the dev file store and
 * bytes under <PD_DEVDB_DIR|cwd>/career-recordings/<userId>/ — the
 * dev bucket, whose directory listing is the deletion proof's
 * evidence.
 *
 * Failure posture mirrors the house rules: reads degrade to the
 * honest empty shelf, writes REPORT failure so no surface ever
 * claims a recording the store didn't keep. Nothing here throws
 * into a route.
 */

/** A corrected transcript is the member's own short text; the
 *  career-review surface's 20k discipline is the estate's shape. */
export const MAX_TRANSCRIPT_CHARS = 20000;

function noAdmin(what: string): void {
  console.error(`[recordings] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Storage primitives ------------------------------------------------------- */

function devBucketDir(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "career-recordings");
}

function devBytePath(storagePath: string): string {
  return path.join(devBucketDir(), ...storagePath.split("/"));
}

async function putBytes(storagePath: string, bytes: Buffer, contentType: string): Promise<boolean> {
  if (!supabaseConfigured()) {
    try {
      const p = devBytePath(storagePath);
      await fs.mkdir(path.dirname(p), { recursive: true });
      await fs.writeFile(p, bytes);
      return true;
    } catch (e) {
      console.error(`[recordings] dev write failed for ${storagePath}: ${e instanceof Error ? e.message : String(e)}`);
      return false;
    }
  }
  if (!supabaseAdminConfigured()) {
    noAdmin("recording write");
    return false;
  }
  const { error } = await supabaseAdmin()
    .storage.from(RECORDINGS_BUCKET)
    .upload(storagePath, bytes, { contentType, upsert: true });
  if (error) {
    console.error(`[recordings] storage upload failed for ${storagePath}: ${error.message}`);
    return false;
  }
  return true;
}

async function getBytes(storagePath: string): Promise<Buffer | null> {
  if (!supabaseConfigured()) {
    try {
      return await fs.readFile(devBytePath(storagePath));
    } catch {
      return null;
    }
  }
  if (!supabaseAdminConfigured()) {
    noAdmin("recording read");
    return null;
  }
  const { data, error } = await supabaseAdmin().storage.from(RECORDINGS_BUCKET).download(storagePath);
  if (error || !data) return null;
  return Buffer.from(await data.arrayBuffer());
}

async function removeBytes(storagePaths: string[]): Promise<boolean> {
  if (!storagePaths.length) return true;
  if (!supabaseConfigured()) {
    let ok = true;
    for (const p of storagePaths) {
      try {
        await fs.unlink(devBytePath(p));
      } catch {
        ok = false;
      }
    }
    return ok;
  }
  if (!supabaseAdminConfigured()) {
    noAdmin("recording remove");
    return false;
  }
  const { error } = await supabaseAdmin().storage.from(RECORDINGS_BUCKET).remove(storagePaths);
  if (error) {
    console.error(`[recordings] storage remove failed: ${error.message}`);
    return false;
  }
  return true;
}

/** The stored-state listing for one member — dev: the directory
 *  itself; production: the bucket listing under the member's
 *  prefix. Deletion proof reads THIS, never a response counter. */
export async function listRecordingPaths(userId: string): Promise<string[]> {
  if (!supabaseConfigured()) {
    const base = path.join(devBucketDir(), userId);
    const out: string[] = [];
    const walk = async (dir: string, prefix: string): Promise<void> => {
      let names: string[] = [];
      try {
        names = await fs.readdir(dir);
      } catch {
        return;
      }
      for (const name of names) {
        const full = path.join(dir, name);
        const stat = await fs.stat(full).catch(() => null);
        if (stat?.isDirectory()) await walk(full, `${prefix}${name}/`);
        else if (stat?.isFile()) out.push(`${userId}/${prefix}${name}`);
      }
    };
    await walk(base, "");
    return out.sort();
  }
  if (!supabaseAdminConfigured()) {
    noAdmin("bucket listing");
    return [];
  }
  const storage = supabaseAdmin().storage.from(RECORDINGS_BUCKET);
  const out: string[] = [];
  const top = await storage.list(userId, { limit: 100 });
  if (top.error) {
    console.error(`[recordings] bucket list failed for ${userId}: ${top.error.message}`);
    return [];
  }
  for (const item of top.data ?? []) {
    if (item.id) {
      out.push(`${userId}/${item.name}`);
    } else {
      const sub = await storage.list(`${userId}/${item.name}`, { limit: 1000 });
      for (const inner of sub.data ?? []) {
        if (inner.id) out.push(`${userId}/${item.name}/${inner.name}`);
      }
    }
  }
  return out.sort();
}

/* Metadata rows -------------------------------------------------------------- */

interface RecordingRow {
  id: string;
  storage_path: string;
  created_at: string;
  context: string;
  run_id: string | null;
  interview_id: string | null;
  question_id: string | null;
  question_prompt: string | null;
  content_type: string;
  size_bytes: number;
  duration_sec: number | null;
  transcript_text: string | null;
  transcript_source: TranscriptSource | null;
  transcript_state: TranscriptState | null;
  coaching_json: Coaching | null;
  consent_version: string;
}

function rowToRecord(r: RecordingRow, userId: string): RecordingRecord {
  return {
    id: r.id,
    userId,
    storagePath: r.storage_path,
    createdAt: r.created_at,
    context: r.context,
    runId: r.run_id,
    interviewId: r.interview_id,
    questionId: r.question_id,
    questionPrompt: r.question_prompt,
    contentType: r.content_type,
    sizeBytes: r.size_bytes,
    durationSec: r.duration_sec,
    transcriptText: r.transcript_text,
    transcriptSource: r.transcript_source,
    transcriptState: r.transcript_state,
    coaching: r.coaching_json,
    consentVersion: r.consent_version,
  };
}

const RECORDING_COLUMNS =
  "id, storage_path, created_at, context, run_id, interview_id, question_id, question_prompt, content_type, size_bytes, duration_sec, transcript_text, transcript_source, transcript_state, coaching_json, consent_version";

function toEntry(rec: RecordingRecord): RecordingEntry {
  const { userId: _owner, storagePath: _path, ...entry } = rec;
  void _owner; void _path; // omitted from the entry by the rest pattern above
  return entry;
}

async function listRecords(user: SessionUser): Promise<RecordingRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listRecordings(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("recording list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("career_interview_recordings")
      .select(RECORDING_COLUMNS)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[recordings] list failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as RecordingRow[]).map((r) => rowToRecord(r, user.id));
  } catch (e) {
    console.error(`[recordings] list failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

async function insertRecord(user: SessionUser, rec: RecordingRecord): Promise<RecordingEntry | null> {
  try {
    if (!supabaseConfigured()) {
      const stored = await new DevFileStore().addRecording(rec);
      return toEntry(stored);
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("recording write");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_interview_recordings")
      .insert({
        id: rec.id,
        user_id: user.id,
        storage_path: rec.storagePath,
        context: rec.context,
        run_id: rec.runId,
        interview_id: rec.interviewId,
        question_id: rec.questionId,
        question_prompt: rec.questionPrompt,
        content_type: rec.contentType,
        size_bytes: rec.sizeBytes,
        duration_sec: rec.durationSec,
        transcript_text: rec.transcriptText,
        transcript_source: rec.transcriptSource,
        transcript_state: rec.transcriptState,
        coaching_json: rec.coaching,
        consent_version: rec.consentVersion,
      })
      .select(RECORDING_COLUMNS)
      .single();
    if (error) {
      console.error(`[recordings] record write failed for ${user.id}: ${error.message}`);
      return null;
    }
    return toEntry(rowToRecord(data as RecordingRow, user.id));
  } catch (e) {
    console.error(`[recordings] record write failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function deleteRecord(user: SessionUser, id: string): Promise<RecordingRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteRecording(user.id, id);
    if (!supabaseAdminConfigured()) {
      noAdmin("recording delete");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("career_interview_recordings")
      .delete()
      .eq("user_id", user.id)
      .eq("id", id)
      .select(RECORDING_COLUMNS)
      .maybeSingle();
    if (error) {
      console.error(`[recordings] record delete failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? rowToRecord(data as RecordingRow, user.id) : null;
  } catch (e) {
    console.error(`[recordings] record delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function patchRecord(
  user: SessionUser,
  id: string,
  patch: Partial<RecordingRecord>,
): Promise<RecordingRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().updateRecording(user.id, id, patch);
    if (!supabaseAdminConfigured()) {
      noAdmin("recording patch");
      return null;
    }
    const cols: Record<string, unknown> = {};
    if (patch.transcriptText !== undefined) cols.transcript_text = patch.transcriptText;
    if (patch.transcriptSource !== undefined) cols.transcript_source = patch.transcriptSource;
    if (patch.transcriptState !== undefined) cols.transcript_state = patch.transcriptState;
    if (patch.coaching !== undefined) cols.coaching_json = patch.coaching;
    const { data, error } = await supabaseAdmin()
      .from("career_interview_recordings")
      .update(cols)
      .eq("user_id", user.id)
      .eq("id", id)
      .select(RECORDING_COLUMNS)
      .maybeSingle();
    if (error) {
      console.error(`[recordings] record patch failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? rowToRecord(data as RecordingRow, user.id) : null;
  } catch (e) {
    console.error(`[recordings] record patch failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

/* Consent (design §6.1: the stamp, versioned, never pre-ticked) -------------- */

export interface ConsentState {
  /** The consent text version new recordings require. */
  currentVersion: string;
  /** The version this member has stamped, or null. */
  stampedVersion: string | null;
  consentedAt: string | null;
  /** True when the stamp is of the current version — the record
   *  control may exist and the upload route may accept a take. */
  current: boolean;
}

export async function getConsentState(user: SessionUser): Promise<ConsentState> {
  try {
    if (!supabaseConfigured()) {
      const stamp = await new DevFileStore().getRecordingConsent(user.id);
      return {
        currentVersion: CONSENT_VERSION,
        stampedVersion: stamp?.consentVersion ?? null,
        consentedAt: stamp?.consentedAt ?? null,
        current: stamp?.consentVersion === CONSENT_VERSION,
      };
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("consent read");
      return { currentVersion: CONSENT_VERSION, stampedVersion: null, consentedAt: null, current: false };
    }
    const { data, error } = await supabaseAdmin()
      .from("career_recording_consents")
      .select("consent_version, consented_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      console.error(`[recordings] consent read failed for ${user.id}: ${error.message}`);
      return { currentVersion: CONSENT_VERSION, stampedVersion: null, consentedAt: null, current: false };
    }
    const row = data as { consent_version: string; consented_at: string } | null;
    return {
      currentVersion: CONSENT_VERSION,
      stampedVersion: row?.consent_version ?? null,
      consentedAt: row?.consented_at ?? null,
      current: row?.consent_version === CONSENT_VERSION,
    };
  } catch (e) {
    console.error(`[recordings] consent read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return { currentVersion: CONSENT_VERSION, stampedVersion: null, consentedAt: null, current: false };
  }
}

/** Record the member's stamp of the CURRENT consent version. The
 *  stamp is the member's act on the consent surface — this function
 *  is only reachable from the consent route, behind the session. */
export async function stampConsent(user: SessionUser): Promise<ConsentState> {
  const stamp = {
    userId: user.id,
    consentVersion: CONSENT_VERSION,
    consentedAt: new Date().toISOString(),
  };
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().setRecordingConsent(stamp);
    } else if (supabaseAdminConfigured()) {
      const { error } = await supabaseAdmin()
        .from("career_recording_consents")
        .upsert({
          user_id: user.id,
          consent_version: stamp.consentVersion,
          consented_at: stamp.consentedAt,
        });
      if (error) console.error(`[recordings] consent stamp failed for ${user.id}: ${error.message}`);
    } else {
      noAdmin("consent stamp");
    }
  } catch (e) {
    console.error(`[recordings] consent stamp failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
  }
  return getConsentState(user);
}

/* The shelf ------------------------------------------------------------------ */

export async function listRecordings(user: SessionUser): Promise<RecordingEntry[]> {
  const records = await listRecords(user);
  return records.map(toEntry);
}

export async function getRecording(user: SessionUser, id: string): Promise<RecordingRecord | null> {
  const records = await listRecords(user);
  return records.find((r) => r.id === id) ?? null;
}

export async function getRecordingBytes(
  user: SessionUser,
  id: string,
): Promise<{ bytes: Buffer; entry: RecordingEntry } | null> {
  const rec = await getRecording(user, id);
  if (!rec) return null;
  const bytes = await getBytes(rec.storagePath);
  if (!bytes) return null;
  return { bytes, entry: toEntry(rec) };
}

/* Save (design §2 step 7, §3.4) ---------------------------------------------- */

export type SaveRecordingResult =
  | { ok: true; entry: RecordingEntry }
  | { ok: false; code: "consent" | "invalid" | "cap" | "store"; reason: string };

export interface SaveRecordingInput {
  bytes: Buffer;
  /** Client-reported duration in seconds — stored labeled as
   *  reported (§3.3); sanity-checked, never presented as measured. */
  reportedDurationSec: unknown;
  questionId: string;
  questionPrompt: string;
  /** The member-corrected transcript, or null when declined. */
  transcriptText: string | null;
  transcriptSource: TranscriptSource;
  transcriptState: TranscriptState;
}

/**
 * Save a submitted take: consent gate first (no current stamp →
 * refused before a byte is stored), then magic-byte judgment and
 * the per-answer caps, then the per-member caps, then the object,
 * then the row. A row that fails to write removes the object, so
 * the store never holds an orphan the shelf can't see.
 */
export async function saveRecording(
  user: SessionUser,
  input: SaveRecordingInput,
): Promise<SaveRecordingResult> {
  const consent = await getConsentState(user);
  if (!consent.current) {
    return {
      ok: false,
      code: "consent",
      reason: "Recording needs your consent first — read the consent on the record screen and stamp it to continue.",
    };
  }
  const verdict = validateRecordingUpload(input.bytes, input.reportedDurationSec);
  if (!verdict.ok) return { ok: false, code: "invalid", reason: verdict.reason };

  let transcriptText: string | null = null;
  if (input.transcriptState === "corrected") {
    const text = (input.transcriptText ?? "").trim();
    if (!text) {
      return { ok: false, code: "invalid", reason: "A corrected transcript can't be empty — correct it, or save the recording without one." };
    }
    if (text.length > MAX_TRANSCRIPT_CHARS) {
      return { ok: false, code: "invalid", reason: "That transcript is longer than a five-minute answer can hold." };
    }
    transcriptText = text;
  }

  const existing = await listRecords(user);
  const usage = {
    count: existing.length,
    bytes: existing.reduce((sum, r) => sum + r.sizeBytes, 0),
  };
  const cap = capVerdict(usage, input.bytes.length);
  if (cap) return { ok: false, code: "cap", reason: cap };

  const format: AudioFormat = verdict.format;
  const id = randomUUID();
  const storagePath = `${user.id}/recordings/${id}.${AUDIO_EXTENSIONS[format]}`;
  if (!(await putBytes(storagePath, input.bytes, AUDIO_CONTENT_TYPES[format]))) {
    return { ok: false, code: "store", reason: "That recording didn't save — try again." };
  }
  const entry = await insertRecord(user, {
    id,
    userId: user.id,
    storagePath,
    createdAt: new Date().toISOString(),
    context: "practice",
    runId: null,
    interviewId: null,
    questionId: input.questionId,
    questionPrompt: input.questionPrompt,
    contentType: AUDIO_CONTENT_TYPES[format],
    sizeBytes: input.bytes.length,
    durationSec:
      typeof input.reportedDurationSec === "number"
        ? Math.round(input.reportedDurationSec * 10) / 10
        : null,
    transcriptText,
    transcriptSource: input.transcriptSource,
    transcriptState: input.transcriptState,
    coaching: null,
    consentVersion: CONSENT_VERSION,
  });
  if (!entry) {
    await removeBytes([storagePath]);
    return { ok: false, code: "store", reason: "That recording didn't save — try again." };
  }
  return { ok: true, entry };
}

/* Delete (design §3.5: object + row — audio, transcript, coaching) ---------- */

export async function deleteRecording(user: SessionUser, id: string): Promise<boolean> {
  const removed = await deleteRecord(user, id);
  if (!removed) return false;
  await removeBytes([removed.storagePath]);
  return true;
}

/* Coaching attach (the coaching layer's one write) ---------------------------- */

export async function attachCoaching(
  user: SessionUser,
  id: string,
  coaching: Coaching,
): Promise<RecordingEntry | null> {
  const updated = await patchRecord(user, id, { coaching });
  return updated ? toEntry(updated) : null;
}

/* Deletion + export ------------------------------------------------------------ */

/**
 * ACCOUNT DELETION (the storage half): remove EVERY object stored
 * under the members' prefixes in the recordings bucket, enumerated
 * from the stored state itself — including any object whose
 * metadata row is already gone. Returns the number of objects
 * removed. Metadata rows are the caller's business (dev:
 * applyDevDeletion; production: the auth-delete cascade on
 * migration 0031's FKs).
 */
export async function deleteAllRecordings(userIds: string[]): Promise<number> {
  let removed = 0;
  for (const userId of userIds) {
    const paths = await listRecordingPaths(userId);
    if (!paths.length) continue;
    if (await removeBytes(paths)) removed += paths.length;
    if (!supabaseConfigured()) {
      await fs.rm(path.join(devBucketDir(), userId), { recursive: true, force: true }).catch(() => {});
    }
  }
  return removed;
}

export interface RecordingManifestEntry {
  kind: "interview-recording";
  id: string;
  createdAt: string;
  sizeBytes: number;
  /** Time-boxed signed URL (production), for the by-request
   *  fulfillment only. Null in dev. Never rendered on a product
   *  surface — recordings have NO in-product export (design §5
   *  point 7); the member's own-data exit runs through the
   *  HereToHelp fulfillment, where recordings join the asset
   *  manifest on the member-files pattern. */
  signedUrl: string | null;
}

/** By-request export manifest (design §5 point 7, second half):
 *  the fulfillment seam's view of the member's recordings. */
export async function listRecordingsForExport(
  user: SessionUser,
): Promise<RecordingManifestEntry[]> {
  const records = await listRecords(user);
  const out: RecordingManifestEntry[] = [];
  for (const rec of records) {
    let signedUrl: string | null = null;
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data } = await supabaseAdmin()
        .storage.from(RECORDINGS_BUCKET)
        .createSignedUrl(rec.storagePath, 60 * 60 * 24 * 7);
      signedUrl = data?.signedUrl ?? null;
    }
    out.push({
      kind: "interview-recording",
      id: rec.id,
      createdAt: rec.createdAt,
      sizeBytes: rec.sizeBytes,
      signedUrl,
    });
  }
  return out;
}
