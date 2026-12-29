import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { MemberFileEntry, MemberFileRecord, SessionUser } from "./types";
import {
  DOC_CONTENT_TYPES,
  DOC_EXTENSIONS,
  MAX_VAULT_DOCS,
  MEMBER_FILES_BUCKET,
  PHOTO_CONTENT_TYPES,
  PHOTO_EXTENSIONS,
  cleanOriginalName,
  validateDocUpload,
  validatePhotoUpload,
  type VaultKind,
} from "./member-files";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";

/**
 * SERVER-ONLY member files (Package 5 P3; Profile Enrichment
 * Exploration E1/E4/E7(b), migration 0028) — the Desk's first and
 * only ingestion pipeline, behind /api/member/photo and
 * /api/member/files.
 *
 * Posture, per the exploration's binding conditions:
 *  - PRIVATE, always. The bucket is not public and carries no
 *    anon/authenticated policies; every byte moves through these
 *    routes after the access seam resolves the caller. Per-user
 *    paths only. There is no share link, no public profile, and no
 *    surface where one member can reach another's file.
 *  - Photos are RE-ENCODED server-side on ingest (sharp): EXIF and
 *    every other metadata block are stripped always — a photo's GPS
 *    block is the member's home or station, and the Desk does not
 *    keep it. What is stored is the encoder's output, never the
 *    member's original bytes (which is also the polyglot cure: a
 *    file that merely wears image magic bytes fails the decode).
 *  - Vault documents are validated by magic bytes and stored
 *    UNPARSED — never read, extracted, or rendered inline by any
 *    product system in v1; downloads serve as attachments with
 *    nosniff. "Your file. Only you can open it. We don't read it."
 *  - The photo NEVER joins the exported resume: the resume export
 *    reads only the member-built resume document, and no code path
 *    here feeds it. The photo reaches the member's own by-request
 *    export only as an asset-manifest line, like every vault file.
 *
 * ED-10 SEPARATION: file metadata is private row data. Nothing here
 * is read by entitlement gates, the Bridge, or department code.
 *
 * Production: public.member_files + the member-files bucket,
 * service role only. Dev: metadata rows in the dev file store and
 * bytes under <PD_DEVDB_DIR|cwd>/member-files/<userId>/ — the dev
 * bucket, whose directory listing is the deletion proof's evidence.
 *
 * Failure posture mirrors the house rules: reads degrade to empty,
 * writes REPORT failure so the UI never claims an upload the store
 * didn't keep. Nothing here throws into a route.
 */

function noAdmin(what: string): void {
  console.error(`[member-files] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

/* Storage primitives ------------------------------------------------------- */

function devBucketDir(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "member-files");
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
      console.error(`[member-files] dev write failed for ${storagePath}: ${e instanceof Error ? e.message : String(e)}`);
      return false;
    }
  }
  if (!supabaseAdminConfigured()) {
    noAdmin("file write");
    return false;
  }
  const { error } = await supabaseAdmin()
    .storage.from(MEMBER_FILES_BUCKET)
    .upload(storagePath, bytes, { contentType, upsert: true });
  if (error) {
    console.error(`[member-files] storage upload failed for ${storagePath}: ${error.message}`);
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
    noAdmin("file read");
    return null;
  }
  const { data, error } = await supabaseAdmin().storage.from(MEMBER_FILES_BUCKET).download(storagePath);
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
    noAdmin("file remove");
    return false;
  }
  const { error } = await supabaseAdmin().storage.from(MEMBER_FILES_BUCKET).remove(storagePaths);
  if (error) {
    console.error(`[member-files] storage remove failed: ${error.message}`);
    return false;
  }
  return true;
}

/** The stored-state listing for one member — dev: the directory
 *  itself; production: the bucket listing under the member's prefix.
 *  Deletion proof reads THIS, never a response counter (V-2). */
export async function listStoredPaths(userId: string): Promise<string[]> {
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
  const storage = supabaseAdmin().storage.from(MEMBER_FILES_BUCKET);
  const out: string[] = [];
  const top = await storage.list(userId, { limit: 100 });
  if (top.error) {
    console.error(`[member-files] bucket list failed for ${userId}: ${top.error.message}`);
    return [];
  }
  for (const item of top.data ?? []) {
    if (item.id) {
      out.push(`${userId}/${item.name}`);
    } else {
      const sub = await storage.list(`${userId}/${item.name}`, { limit: 100 });
      for (const inner of sub.data ?? []) {
        if (inner.id) out.push(`${userId}/${item.name}/${inner.name}`);
      }
    }
  }
  return out.sort();
}

/* Metadata rows ------------------------------------------------------------ */

interface FileRow {
  id: string;
  kind: MemberFileEntry["kind"];
  storage_path: string;
  content_type: string;
  size_bytes: number;
  original_name: string | null;
  created_at: string;
}

function rowToRecord(r: FileRow, userId: string): MemberFileRecord {
  return {
    id: r.id,
    userId,
    kind: r.kind,
    storagePath: r.storage_path,
    contentType: r.content_type,
    sizeBytes: r.size_bytes,
    originalName: r.original_name ?? "",
    createdAt: r.created_at,
  };
}

const FILE_COLUMNS = "id, kind, storage_path, content_type, size_bytes, original_name, created_at";

async function listRecords(user: SessionUser): Promise<MemberFileRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().listMemberFiles(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("file list");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("member_files")
      .select(FILE_COLUMNS)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });
    if (error) {
      console.error(`[member-files] list failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as FileRow[]).map((r) => rowToRecord(r, user.id));
  } catch (e) {
    console.error(`[member-files] list failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

async function insertRecord(user: SessionUser, rec: MemberFileRecord): Promise<MemberFileEntry | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().addMemberFile(rec);
    if (!supabaseAdminConfigured()) {
      noAdmin("file record write");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_files")
      .insert({
        id: rec.id,
        user_id: user.id,
        kind: rec.kind,
        storage_path: rec.storagePath,
        content_type: rec.contentType,
        size_bytes: rec.sizeBytes,
        original_name: rec.originalName || null,
      })
      .select(FILE_COLUMNS)
      .single();
    if (error) {
      console.error(`[member-files] record write failed for ${user.id}: ${error.message}`);
      return null;
    }
    const row = rowToRecord(data as FileRow, user.id);
    const { userId: _owner, storagePath: _path, ...entry } = row;
    void _owner; void _path; // omitted from the entry by the rest pattern above
    return entry;
  } catch (e) {
    console.error(`[member-files] record write failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function deleteRecord(user: SessionUser, id: string): Promise<MemberFileRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteMemberFile(user.id, id);
    if (!supabaseAdminConfigured()) {
      noAdmin("file record delete");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_files")
      .delete()
      .eq("user_id", user.id)
      .eq("id", id)
      .select(FILE_COLUMNS)
      .maybeSingle();
    if (error) {
      console.error(`[member-files] record delete failed for ${user.id}: ${error.message}`);
      return null;
    }
    return data ? rowToRecord(data as FileRow, user.id) : null;
  } catch (e) {
    console.error(`[member-files] record delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  }
}

async function deleteRecordsByKind(
  user: SessionUser,
  kind: MemberFileEntry["kind"],
): Promise<MemberFileRecord[]> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().deleteMemberFilesByKind(user.id, kind);
    if (!supabaseAdminConfigured()) {
      noAdmin("file record delete");
      return [];
    }
    const { data, error } = await supabaseAdmin()
      .from("member_files")
      .delete()
      .eq("user_id", user.id)
      .eq("kind", kind)
      .select(FILE_COLUMNS);
    if (error) {
      console.error(`[member-files] record delete failed for ${user.id}: ${error.message}`);
      return [];
    }
    return ((data ?? []) as FileRow[]).map((r) => rowToRecord(r, user.id));
  } catch (e) {
    console.error(`[member-files] record delete failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`);
    return [];
  }
}

function toEntry(rec: MemberFileRecord): MemberFileEntry {
  const { userId: _owner, storagePath: _path, ...entry } = rec;
  void _owner; void _path; // omitted from the entry by the rest pattern above
  return entry;
}

/* E1 — profile photo --------------------------------------------------------- */

export type SavePhotoResult =
  | { ok: true; entry: MemberFileEntry }
  | { ok: false; reason: string };

/**
 * Ingest a profile photo: magic-byte validation, then a server
 * re-encode that bakes any EXIF orientation and strips ALL metadata
 * (sharp writes no metadata unless asked). Replace-in-place: the old
 * photo's object and row go first, so a member never has two.
 */
export async function savePhoto(user: SessionUser, raw: Buffer): Promise<SavePhotoResult> {
  const verdict = validatePhotoUpload(raw);
  if (!verdict.ok) return { ok: false, reason: verdict.reason };
  let encoded: Buffer;
  try {
    let pipe = sharp(raw, { failOn: "error" }).rotate();
    pipe = pipe.resize({ width: 1024, height: 1024, fit: "inside", withoutEnlargement: true });
    if (verdict.format === "jpeg") pipe = pipe.jpeg({ quality: 88 });
    else if (verdict.format === "png") pipe = pipe.png();
    else pipe = pipe.webp({ quality: 88 });
    encoded = await pipe.toBuffer();
  } catch {
    return { ok: false, reason: "That picture couldn't be read — try a different one." };
  }
  const storagePath = `${user.id}/photo.${PHOTO_EXTENSIONS[verdict.format]}`;
  const replaced = await deleteRecordsByKind(user, "photo");
  await removeBytes(replaced.map((r) => r.storagePath));
  if (!(await putBytes(storagePath, encoded, PHOTO_CONTENT_TYPES[verdict.format]))) {
    return { ok: false, reason: "That picture didn't save — try again." };
  }
  const entry = await insertRecord(user, {
    id: randomUUID(),
    userId: user.id,
    kind: "photo",
    storagePath,
    contentType: PHOTO_CONTENT_TYPES[verdict.format],
    sizeBytes: encoded.length,
    originalName: "",
    createdAt: new Date().toISOString(),
  });
  if (!entry) {
    await removeBytes([storagePath]);
    return { ok: false, reason: "That picture didn't save — try again." };
  }
  return { ok: true, entry };
}

export async function getPhoto(user: SessionUser): Promise<{ bytes: Buffer; contentType: string } | null> {
  const records = await listRecords(user);
  const photo = records.find((r) => r.kind === "photo");
  if (!photo) return null;
  const bytes = await getBytes(photo.storagePath);
  if (!bytes) return null;
  return { bytes, contentType: photo.contentType };
}

export async function getPhotoEntry(user: SessionUser): Promise<MemberFileEntry | null> {
  const records = await listRecords(user);
  const photo = records.find((r) => r.kind === "photo");
  return photo ? toEntry(photo) : null;
}

export async function deletePhoto(user: SessionUser): Promise<boolean> {
  const removed = await deleteRecordsByKind(user, "photo");
  if (!removed.length) return false;
  await removeBytes(removed.map((r) => r.storagePath));
  return true;
}

/* E4 + E7(b) — the vault ----------------------------------------------------- */

export type SaveDocResult =
  | { ok: true; entry: MemberFileEntry }
  | { ok: false; reason: string };

export async function listVaultFiles(user: SessionUser): Promise<MemberFileEntry[]> {
  const records = await listRecords(user);
  return records.filter((r) => r.kind !== "photo").map(toEntry);
}

/**
 * Ingest a vault document: magic-byte validation only — the bytes
 * are stored as the member's own file, unparsed, and served back
 * only as an attachment download to the owner. One active resume:
 * a new resume replaces the old (no version maze); the vault holds
 * at most MAX_VAULT_DOCS documents.
 */
export async function saveVaultDoc(
  user: SessionUser,
  kind: VaultKind,
  originalName: string,
  raw: Buffer,
): Promise<SaveDocResult> {
  const verdict = validateDocUpload(raw);
  if (!verdict.ok) return { ok: false, reason: verdict.reason };
  const records = await listRecords(user);
  const docs = records.filter((r) => r.kind !== "photo");
  if (kind === "resume") {
    const replaced = await deleteRecordsByKind(user, "resume");
    await removeBytes(replaced.map((r) => r.storagePath));
  } else {
    // The §8 count law, stated exactly: ONE active resume + up to 4
    // supporting documents. The supporting cap binds on its own —
    // five supporting documents with no resume is still over it.
    const supporting = docs.filter((r) => r.kind !== "resume");
    if (supporting.length >= MAX_VAULT_DOCS - 1 || docs.length >= MAX_VAULT_DOCS) {
      return {
        ok: false,
        reason: `The vault holds one resume plus up to ${MAX_VAULT_DOCS - 1} supporting documents — remove one to add another.`,
      };
    }
  }
  const id = randomUUID();
  const storagePath = `${user.id}/docs/${id}.${DOC_EXTENSIONS[verdict.format]}`;
  if (!(await putBytes(storagePath, raw, DOC_CONTENT_TYPES[verdict.format]))) {
    return { ok: false, reason: "That file didn't save — try again." };
  }
  const entry = await insertRecord(user, {
    id,
    userId: user.id,
    kind,
    storagePath,
    contentType: DOC_CONTENT_TYPES[verdict.format],
    sizeBytes: raw.length,
    originalName: cleanOriginalName(originalName),
    createdAt: new Date().toISOString(),
  });
  if (!entry) {
    await removeBytes([storagePath]);
    return { ok: false, reason: "That file didn't save — try again." };
  }
  return { ok: true, entry };
}

export async function getVaultFile(
  user: SessionUser,
  id: string,
): Promise<{ bytes: Buffer; entry: MemberFileEntry } | null> {
  const records = await listRecords(user);
  const rec = records.find((r) => r.id === id && r.kind !== "photo");
  if (!rec) return null;
  const bytes = await getBytes(rec.storagePath);
  if (!bytes) return null;
  return { bytes, entry: toEntry(rec) };
}

export async function deleteVaultFile(user: SessionUser, id: string): Promise<boolean> {
  const records = await listRecords(user);
  const rec = records.find((r) => r.id === id && r.kind !== "photo");
  if (!rec) return false;
  const removed = await deleteRecord(user, id);
  if (!removed) return false;
  await removeBytes([removed.storagePath]);
  return true;
}

/* Deletion + export ---------------------------------------------------------- */

/**
 * ACCOUNT DELETION (the storage half): remove EVERY object stored
 * under the members' prefixes, enumerated from the stored state
 * itself (dev directory listing / bucket listing) — including any
 * object whose metadata row is already gone. Returns the number of
 * objects removed. Metadata rows are the caller's business (dev:
 * applyDevDeletion; production: the auth-delete cascade).
 */
export async function deleteAllMemberFiles(userIds: string[]): Promise<number> {
  let removed = 0;
  for (const userId of userIds) {
    const paths = await listStoredPaths(userId);
    if (!paths.length) continue;
    if (await removeBytes(paths)) removed += paths.length;
    if (!supabaseConfigured()) {
      // The member's directory itself goes too — an empty per-user
      // directory is still a trace of the account.
      await fs.rm(path.join(devBucketDir(), userId), { recursive: true, force: true }).catch(() => {});
    }
  }
  return removed;
}

export interface MemberFileManifestEntry extends MemberFileEntry {
  /** Time-boxed signed URL (production), for the by-request
   *  fulfillment only. Null in dev, where fulfillment reads the
   *  dev bucket directly. Never rendered on a product surface. */
  signedUrl: string | null;
}

/** By-request export (TDOC-9 lineage): the asset manifest for the
 *  member's files — the photo included as a file, NEVER as part of
 *  the resume document. */
export async function listMemberFilesForExport(
  user: SessionUser,
): Promise<MemberFileManifestEntry[]> {
  const records = await listRecords(user);
  const out: MemberFileManifestEntry[] = [];
  for (const rec of records) {
    let signedUrl: string | null = null;
    if (supabaseConfigured() && supabaseAdminConfigured()) {
      const { data } = await supabaseAdmin()
        .storage.from(MEMBER_FILES_BUCKET)
        .createSignedUrl(rec.storagePath, 60 * 60 * 24 * 7);
      signedUrl = data?.signedUrl ?? null;
    }
    out.push({ ...toEntry(rec), signedUrl });
  }
  return out;
}
