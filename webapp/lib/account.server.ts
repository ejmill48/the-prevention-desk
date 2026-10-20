import { supabaseConfigured } from "./auth.supabase";
import {
  listEntitlementsAdmin,
  supabaseAdmin,
  supabaseAdminConfigured,
} from "./supabase.server";
import {
  applyDevDeletion,
  collectDevDeletionTargets,
  refreshDevStoreIfFileChanged,
} from "./store.server";
import { getTutorStore, refreshDevTutorDbIfFileChanged } from "./tutor/store";
import type { SessionUser } from "./types";
import {
  grantKeyFor,
  prepareVouchersForAccountDeletion,
  refreshDevVoucherStoreIfFileChanged,
} from "./vouchers.server";

/**
 * SERVER-ONLY — self-serve account deletion (POST /api/account/delete).
 *
 * The caller is ALWAYS the verified session user from the access seam —
 * this module never accepts a target user id from the client. Deletion is
 * FAIL-CLOSED: any step that errors aborts with a throw (the route answers
 * 502), and the Supabase path proves admin reachability BEFORE mutating
 * anything, so a configured-but-unreachable backend deletes nothing.
 *
 * What "delete" means, per store:
 *  - Identity: the Supabase auth user (production) / the dev user rows.
 *  - Everything the user made: profile, attempts (+ answers), tutor
 *    conversations / messages / usage counters, entitlements (library
 *    access ends with the account).
 *  - Voucher codes: an UNREVEALED code returns to inventory (the buyer
 *    never received it); a REVEALED code was delivered — it stays
 *    revealed as its delivery record, detached from the user.
 *  - Orders: RETAINED as business / tax records with the buyer identity
 *    detached (user_id nulled; the buyer email scrubbed from `raw`).
 *    Lemon Squeezy, as merchant of record, holds the payment record;
 *    this table is our fulfillment mirror, and a retained row with no
 *    identity serves the books without keeping the person.
 *  - The shared tutor explanation cache is keyed by question, not by
 *    user — it is not user data and is never touched.
 *
 * NO migration was needed for 0001–0006: every user-owned table in
 * that set already cascades from profiles/auth.users. The exceptions
 * are handled explicitly below, in code, before the auth delete:
 * orders.user_id and voucher_codes.assigned_user_id (plain references)
 * are detached, and question_flags.user_id (migration 0007, S4-01 —
 * a plain reference with NO ON DELETE action, added after this path
 * was built) is DELETED outright. That order is the deletion order;
 * a migration would only have restated it.
 */

export interface AccountDeletionOutcome {
  mode: "dev" | "supabase";
  ordersRetainedAnonymized: number;
  vouchersReleased: number;
  vouchersRevealedDetached: number;
}

export async function deleteOwnAccount(user: SessionUser): Promise<AccountDeletionOutcome> {
  return supabaseConfigured() ? deleteSupabaseAccount(user) : deleteDevAccount(user);
}

// ---------------------------------------------------------------------------

async function deleteDevAccount(user: SessionUser): Promise<AccountDeletionOutcome> {
  // Phase 0 (V-2): revalidate every dev store's in-memory cache against
  // its committed file BEFORE anything is read, mutated, or counted.
  // The dev stores load once per process and never re-read; a process
  // whose files were replaced underneath it (a battery re-seeding, a
  // lingering server from a prior run) would otherwise tally the
  // outcome below from a state the files no longer hold — the
  // Oct 18 Vigilance Sweep reproduced exactly that: counters 0/0/0
  // against a disk state that ended up correct, because the stale
  // process's wholesale persist rewrote the file from its own cache.
  // After this revalidation, every counter in the outcome is tallied
  // from mutations applied to the committed state itself.
  await refreshDevStoreIfFileChanged();
  await refreshDevVoucherStoreIfFileChanged();
  await refreshDevTutorDbIfFileChanged();
  // Phase 1 (read-only): the session id + the webhook mirror id are two
  // rows for one person — both must go, or the survivor resurrects data.
  const targets = await collectDevDeletionTargets(user);
  // Phase 2: vouchers (unrevealed → stock; revealed → detached).
  const vouchers = await prepareVouchersForAccountDeletion(targets.userIds, targets.grantKeys);
  // Phase 3: tutor conversations / messages / usage.
  const tutor = getTutorStore();
  if (tutor) await tutor.deleteUserData(targets.userIds);
  // Phase 4: users, profiles, entitlements, attempts out; orders kept,
  // anonymized.
  const applied = await applyDevDeletion(targets.userIds);
  console.log(
    `[account] deleted dev account ${user.email} (ids: ${targets.userIds.join(", ")}): ` +
      `${applied.usersRemoved} user row(s), ${applied.attemptsRemoved} attempt(s), ` +
      `${applied.questionFlagsRemoved} question flag(s), ` +
      `${applied.ordersAnonymized} order(s) retained anonymized, ` +
      `${vouchers.released} voucher(s) released, ${vouchers.detachedRevealed} revealed detached`,
  );
  return {
    mode: "dev",
    ordersRetainedAnonymized: applied.ordersAnonymized,
    vouchersReleased: vouchers.released,
    vouchersRevealedDetached: vouchers.detachedRevealed,
  };
}

// ---------------------------------------------------------------------------

async function deleteSupabaseAccount(user: SessionUser): Promise<AccountDeletionOutcome> {
  if (!supabaseAdminConfigured()) {
    // Auth without the service key has no safe deletion path — fail
    // closed rather than deleting the auth user and orphaning rows.
    throw new Error(
      "[account] SUPABASE_SERVICE_ROLE_KEY unset — account deletion unavailable, nothing deleted",
    );
  }
  const admin = supabaseAdmin();

  // Preflight BEFORE any mutation: prove the admin API can see this exact
  // user. Configured-but-unreachable (or a wrong-project key) stops here,
  // with every row still in place.
  const found = await admin.auth.admin.getUserById(user.id);
  if (found.error || !found.data.user) {
    throw new Error(
      `[account] admin preflight failed for ${user.id}: ${found.error?.message ?? "user not found"} — nothing deleted`,
    );
  }

  const entitlements = await listEntitlementsAdmin(user.id);
  const grantKeys = entitlements.map(grantKeyFor);

  // Handle the non-cascading references first — each would block the
  // profile delete: voucher rows (release / detach), orders (retain,
  // anonymized), and question flags (S4-01: migration 0007's FK has no
  // ON DELETE action, so the user's flag rows are deleted here, before
  // the auth delete, or the profile cascade fails and the route 502s).
  const flagDel = await admin.from("question_flags").delete().eq("user_id", user.id);
  if (flagDel.error) {
    throw new Error(`[account] question_flags delete failed for ${user.id}: ${flagDel.error.message}`);
  }
  const vouchers = await prepareVouchersForAccountDeletion([user.id], grantKeys);

  const tutor = getTutorStore();
  if (tutor) await tutor.deleteUserData([user.id]);

  const orderRows = await admin.from("orders").select("id, raw").eq("user_id", user.id);
  if (orderRows.error) {
    throw new Error(`[account] order read failed for ${user.id}: ${orderRows.error.message}`);
  }
  let ordersAnonymized = 0;
  for (const row of (orderRows.data ?? []) as { id: string; raw: unknown }[]) {
    const raw =
      row.raw && typeof row.raw === "object" && !Array.isArray(row.raw)
        ? { ...(row.raw as Record<string, unknown>) }
        : {};
    delete raw.user_email;
    const upd = await admin
      .from("orders")
      .update({ user_id: null, raw })
      .eq("id", row.id);
    if (upd.error) {
      throw new Error(`[account] order anonymize failed for ${row.id}: ${upd.error.message}`);
    }
    ordersAnonymized++;
  }

  // The auth delete is the point of no return — and the cascade does the
  // rest: profiles → entitlements, attempts → attempt_answers, and the
  // tutor tables all carry ON DELETE CASCADE from 0001/0003/0004.
  const del = await admin.auth.admin.deleteUser(user.id);
  if (del.error) {
    throw new Error(`[account] auth delete failed for ${user.id}: ${del.error.message}`);
  }
  console.log(
    `[account] deleted account ${user.email} (${user.id}): ${ordersAnonymized} order(s) ` +
      `retained anonymized, ${vouchers.released} voucher(s) released, ` +
      `${vouchers.detachedRevealed} revealed detached`,
  );
  return {
    mode: "supabase",
    ordersRetainedAnonymized: ordersAnonymized,
    vouchersReleased: vouchers.released,
    vouchersRevealedDetached: vouchers.detachedRevealed,
  };
}
