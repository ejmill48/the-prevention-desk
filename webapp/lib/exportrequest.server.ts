import type { ExportRequestRecord, SessionUser } from "./types";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import {
  listMemberFilesForExport,
  type MemberFileManifestEntry,
} from "./member-files.server";
import {
  listRecordingsForExport,
  type RecordingManifestEntry,
} from "./recordings.server";

export type { MemberFileManifestEntry };
export type { RecordingManifestEntry };

/**
 * SERVER-ONLY own-data export requests (Phase 2 Lane C, Oct 20, 2026
 * boundary; Account Deletion Spec §4, B-X1/B-X2).
 *
 * The boundary: personal-data export is a privacy/exit right exercised
 * BY REQUEST — fulfilled by hand through the HereToHelp path. The
 * in-product surface only INITIATES the request: this seam records who
 * asked and when, and reads the member's own latest request back so
 * the surface can show its confirmation state. No member data payload
 * is assembled, returned, or downloaded here — ever. (The one
 * sanctioned in-product export is the member-built resume document,
 * served by the Resume Builder's export view, which reads only the
 * resume doc.)
 *
 * Production: public.member_export_requests (migration 0021),
 * service-role only — RLS enabled with no policies; every call is
 * keyed by the session user's id from the access seam, so a request
 * can never name another member. Dev: the JSON file store, same
 * owner keying.
 *
 * Failure posture mirrors the house rules: reads degrade to null
 * (the card renders its not-yet-requested state), writes REPORT
 * failure (null) so the UI never claims a request was filed when it
 * wasn't. Nothing here ever throws into a route.
 */

function noAdmin(what: string): void {
  console.error(`[export-request] SUPABASE_SERVICE_ROLE_KEY unset — ${what} unavailable.`);
}

function newRequestId(): string {
  return `exr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export async function recordExportRequest(
  user: SessionUser,
): Promise<ExportRequestRecord | null> {
  const record: ExportRequestRecord = {
    id: newRequestId(),
    userId: user.id,
    email: user.email,
    requestedAt: new Date().toISOString(),
    status: "requested",
  };
  try {
    if (!supabaseConfigured()) {
      await new DevFileStore().addExportRequest(record);
      return record;
    }
    if (!supabaseAdminConfigured()) {
      noAdmin("export request write");
      return null;
    }
    const { error } = await supabaseAdmin().from("member_export_requests").insert({
      id: record.id,
      user_id: record.userId,
      email: record.email,
      requested_at: record.requestedAt,
      status: record.status,
    });
    if (error) {
      console.error(`[export-request] write failed for ${user.id}: ${error.message}`);
      return null;
    }
    return record;
  } catch (e) {
    console.error(
      `[export-request] write failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}

/**
 * ASSET MANIFEST (P3, migration 0028; exploration §8) — the file half
 * of the by-request export. The hand-fulfilled export payload gains
 * an `assets: [...]` section built from this read: one line per
 * stored file (kind, original name, stored content type, size,
 * uploaded date), the profile photo included AS A FILE — plus, in
 * production, a time-boxed signed URL per file, minted here at
 * fulfillment time. No product surface renders this; it exists for
 * the fulfillment path only, exactly like the other ForExport reads.
 *
 * The boundary that binds: the photo NEVER joins the exported
 * resume document. The resume export (/profile/resume/export) reads
 * only the member-built resume doc — no code path joins the photo
 * or any vault file to it (proven in scripts/member-files-audit.mjs).
 */
export async function listMemberFilesManifest(
  user: SessionUser,
): Promise<MemberFileManifestEntry[]> {
  return listMemberFilesForExport(user);
}

/**
 * The recordings half of the same asset manifest (Oral Board design
 * §5 point 7, second half — wired at the D-OB-1 merge, Audit SF-1):
 * one line per interview recording (kind, id, recorded date, size),
 * plus, in production, a time-boxed signed URL per recording,
 * minted at fulfillment time by the ForExport read. The composition
 * is the pair of reads — the fulfillment payload's `assets: [...]`
 * section is the file manifest above JOINED with this one, so a
 * fulfilled own-data export can no longer silently omit the
 * member's recordings. Same boundary as the file half: no product
 * surface renders this, and recordings NEVER join the exported
 * resume document (the resume export reads only the resume doc).
 */
export async function listRecordingsManifest(
  user: SessionUser,
): Promise<RecordingManifestEntry[]> {
  return listRecordingsForExport(user);
}

export async function latestExportRequest(
  user: SessionUser,
): Promise<ExportRequestRecord | null> {
  try {
    if (!supabaseConfigured()) return new DevFileStore().latestExportRequest(user.id);
    if (!supabaseAdminConfigured()) {
      noAdmin("export request read");
      return null;
    }
    const { data, error } = await supabaseAdmin()
      .from("member_export_requests")
      .select("id, user_id, email, requested_at, status")
      .eq("user_id", user.id)
      .order("requested_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error(`[export-request] read failed for ${user.id}: ${error.message}`);
      return null;
    }
    if (!data) return null;
    const row = data as {
      id: string;
      user_id: string;
      email: string;
      requested_at: string;
      status: string;
    };
    return {
      id: row.id,
      userId: row.user_id,
      email: row.email,
      requestedAt: row.requested_at,
      status: row.status === "fulfilled" ? "fulfilled" : "requested",
    };
  } catch (e) {
    console.error(
      `[export-request] read failed for ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
    );
    return null;
  }
}
