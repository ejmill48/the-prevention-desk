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
import { deleteAllMemberFiles, listStoredPaths } from "./member-files.server";
import { deleteAllRecordings, listRecordingPaths } from "./recordings.server";
import { recordDeletionAudit } from "./observability.server";
import type { SessionUser } from "./types";
import {
  grantKeyFor,
  prepareVouchersForAccountDeletion,
  refreshDevVoucherStoreIfFileChanged,
} from "./vouchers.server";
import {
  prepareComponentCodesForAccountDeletion,
  refreshDevComponentCodeStoreIfFileChanged,
} from "./component-codes.server";
import {
  prepareDiscountCodesForAccountDeletion,
  refreshDevRegisterIfFileChanged,
} from "./discount-codes.server";
import { prepareMobileTokensForAccountDeletion } from "./mobile-tokens.server";
import { closeConsentsForAccount } from "./kids-consent.server";
import { closeTeenNotificationsForAccount } from "./teen-account.server";
import { deleteTeenTutorProgressForUser } from "./teen-tutor-progress.server";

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
 *  - Component codes (migration 0029): an UNREVEALED code returns to
 *    inventory; a REVEALED-unredeemed code is VOIDED (its value was
 *    seen; it must never redeem for anyone) and detached; a REDEEMED
 *    code stays redeemed as its delivery record, detached.
 *  - Discount codes (migration 0038; audit S-1 cure, Oct 26, 2026):
 *    a still-ISSUED PLUS10 code is VOIDED (+ LS archive) — a live
 *    discount never outlives its account; EVERY bound row is
 *    anonymized in place (bound_user_id detached, bound_email
 *    scrubbed) and kept as the code's ledger entry; the events
 *    ledger survives anonymized (the member's own emails nulled
 *    out of held_binding details). Without this prep the register's
 *    no-cascade FK would block the profile delete for every member
 *    who ever held a code; 0038's ON DELETE SET NULL is the
 *    backstop, this prep is the act.
 *  - Orders: RETAINED as business / tax records with the buyer identity
 *    detached (user_id nulled; the buyer email scrubbed from `raw`).
 *    Lemon Squeezy, as merchant of record, holds the payment record;
 *    this table is our fulfillment mirror, and a retained row with no
 *    identity serves the books without keeping the person.
 *  - The shared tutor explanation cache is keyed by question, not by
 *    user — it is not user data and is never touched.
 *  - Stored files (P3, migration 0028): the member's photo + vault
 *    objects are removed EXPLICITLY from the bucket listing and the
 *    removal is proven from that listing before the identity delete
 *    — storage objects do not cascade; only their metadata rows do.
 *
 * DELETION PROOF (S-11, Remediation, Oct 22, 2026): on success,
 * deleteOwnAccount writes a counters-only deletion_audit row through
 * lib/observability.server.ts (POST-SITTING migration; the table has
 * NO user FK/cascade, no email column — verified in the migration
 * file). A failed proof write logs loudly but never fails the
 * deletion, and no line in this module logs the account's email.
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
  /** P3 (migration 0028): stored file objects removed explicitly
   *  before the account delete — storage objects do not cascade.
   *  The count is tallied from the bucket/directory listing the
   *  removal enumerated, never from a metadata-row count. */
  objectsRemoved: number;
  /** Discount register (migration 0038; audit S-1): bound rows
   *  anonymized in place, and of those, the still-live codes that
   *  were voided (+ archived) so no discount outlives the account. */
  discountCodesAnonymized: number;
  discountCodesVoided: number;
  /** Mobile bearer tokens (bridge, Oct 27, 2026; migration 0046):
   *  live tokens REVOKED in the prep phase, so no mobile transport
   *  outlives the account — in dev mode this revocation is the only
   *  mechanism (no FK); in production it precedes the cascade. */
  mobileTokensRevoked: number;
  /** Miss journal (Hour 111; migration 0065): the member's
   *  journal entries ERASED whole — privacy absolute, the
   *  journal purges on deletion (every row, no anonymized
   *  retention, no copy kept). Count only, like every field
   *  here. */
  missJournalEntriesErased: number;
  /** The Notebook carries NO field here: device-first by
   *  Eric's ruling (Nov 4, 2026), the Notebook lives on the
   *  member's device (lib/notebook.ts) — the Desk holds no
   *  Notebook store, so account deletion erases no notebook
   *  rows and reports no count. The member's device copy is
   *  theirs; it goes with the device's own data (and the
   *  sign-out sweep clears this browser's copy). */
}

export async function deleteOwnAccount(user: SessionUser): Promise<AccountDeletionOutcome> {
  // Junior Fire Academy consent closure (Stage 2, Oct 26, 2026;
  // design §3.4): deleting a parent account closes its consent
  // records through the DP-9 schedule — an account deletion never
  // strands an orphan consent. This runs BEFORE either face
  // deletes anything, and it is fail-closed like the rest of this
  // module: if the closure cannot be written, the deletion aborts
  // with the account still intact rather than leaving a live
  // consent pointing at a deleted parent.
  const consentsClosed = await closeConsentsForAccount(user.id);
  if (consentsClosed > 0) {
    console.log(`[account] closed ${consentsClosed} Junior Fire Academy consent record(s) for the deleting account`);
  }
  // Teen account model (Nov 1, 2026; spec §4): the same closure
  // for the account's teen notification records — a teen account
  // that deletes itself (or is deleted) closes its notification
  // record on the account-deletion channel, retained on the DP-9
  // schedule. Fail-closed identically: a closure that cannot be
  // written aborts the deletion with the account intact.
  const teenNotificationsClosed = await closeTeenNotificationsForAccount(user.id);
  if (teenNotificationsClosed > 0) {
    console.log(`[account] closed ${teenNotificationsClosed} teen notification record(s) for the deleting account`);
  }
  // ANNEX #12 limb (3): the teen tutor PROGRESS rows are the
  // account's data too — they purge here, in the same prep
  // phase, so no deletion path (self · parent-split sweep ·
  // incident) can leave the progress record behind. A purge
  // failure throws and aborts the deletion with the account
  // intact, fail-closed like the closures above (for a standard
  // account the purge is a no-op: no rows exist).
  const teenProgressPurged = await deleteTeenTutorProgressForUser(user.id);
  if (teenProgressPurged > 0) {
    console.log(`[account] purged ${teenProgressPurged} teen tutor progress row(s) for the deleting account`);
  }
  const outcome = await (supabaseConfigured()
    ? deleteSupabaseAccount(user)
    : deleteDevAccount(user));
  // S-11 deletion proof (Remediation, Oct 22, 2026): the deletion is
  // DONE at this point — now leave its durable proof. The
  // deletion_audit row carries counters ONLY (mode + the three
  // outcome counts): no user id, no email, and the table has no
  // foreign key to any member table (verified in
  // supabase/migrations/POST-SITTING_remediation_observability.sql),
  // so the proof survives the account it proves gone and can never
  // become a path back to it. recordDeletionAudit never throws; a
  // false return logs loudly here but must NOT fail the deletion —
  // the account is already deleted, and reporting otherwise would be
  // a lie the route would send as a 502.
  const recorded = await recordDeletionAudit({
    mode: outcome.mode,
    ordersRetainedAnonymized: outcome.ordersRetainedAnonymized,
    vouchersReleased: outcome.vouchersReleased,
    vouchersRevealedDetached: outcome.vouchersRevealedDetached,
  });
  if (!recorded) {
    console.error(
      `[account] deletion-audit proof write FAILED for a completed ${outcome.mode} deletion ` +
        `(orders retained ${outcome.ordersRetainedAnonymized}, vouchers released ` +
        `${outcome.vouchersReleased}, revealed detached ${outcome.vouchersRevealedDetached}) — ` +
        `the deletion itself stands; the missing proof row needs ops follow-up`,
    );
  }
  return outcome;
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
  await refreshDevComponentCodeStoreIfFileChanged();
  await refreshDevRegisterIfFileChanged();
  await refreshDevTutorDbIfFileChanged();
  // Phase 1 (read-only): the session id + the webhook mirror id are two
  // rows for one person — both must go, or the survivor resurrects data.
  const targets = await collectDevDeletionTargets(user);
  // Phase 2: vouchers (unrevealed → stock; revealed → detached) and
  // component codes (unrevealed → stock; revealed → voided; redeemed →
  // detached delivery records — migration 0029).
  const vouchers = await prepareVouchersForAccountDeletion(targets.userIds, targets.grantKeys);
  const componentCodes = await prepareComponentCodesForAccountDeletion(
    targets.userIds,
    targets.grantKeys,
  );
  // Discount codes (migration 0038; audit S-1): live code voided,
  // every bound row anonymized in place, event details scrubbed of
  // the account's emails — before any user row is deleted, exactly
  // like the voucher/component preps above.
  const discountCodes = await prepareDiscountCodesForAccountDeletion(targets.userIds, [user.email]);
  // Mobile bearer tokens (bridge, Oct 27, 2026): every live token
  // the account holds is revoked here, before any user row is
  // deleted — in dev mode there is no FK to fall back on, so this
  // revocation is what guarantees no mobile session outlives the
  // account.
  const mobileTokens = await prepareMobileTokensForAccountDeletion(targets.userIds);
  // Phase 3: tutor conversations / messages / usage.
  const tutor = getTutorStore();
  if (tutor) await tutor.deleteUserData(targets.userIds);
  // Phase 3.5 (P3, migration 0028): the member's stored FILES.
  // Storage objects do not cascade the way rows do, so the objects
  // are removed explicitly, enumerated from the dev bucket's own
  // directory listing — and the removal is PROVEN from that listing
  // before the row purge runs: anything left aborts the deletion
  // with the account still intact (fail-closed, as everywhere here).
  const filesRemoved = await deleteAllMemberFiles(targets.userIds);
  for (const id of targets.userIds) {
    const remaining = await listStoredPaths(id);
    if (remaining.length) {
      throw new Error(
        `[account] member-file removal incomplete for ${id}: ${remaining.length} object(s) still listed — nothing further deleted`,
      );
    }
  }
  // Phase 3.6 (Oral Board recordings, migration 0031): the member's
  // recorded practice answers are R-5 data under the same discipline
  // — objects enumerated from the recordings bucket's own listing,
  // removal proven from that listing before the row purge, anything
  // left aborts with the account intact. (The recordings metadata
  // rows and consent stamps purge in applyDevDeletion.)
  const recordingsRemoved = await deleteAllRecordings(targets.userIds);
  for (const id of targets.userIds) {
    const remaining = await listRecordingPaths(id);
    if (remaining.length) {
      throw new Error(
        `[account] recording removal incomplete for ${id}: ${remaining.length} object(s) still listed — nothing further deleted`,
      );
    }
  }
  // Phase 4: users, profiles, entitlements, attempts out; orders kept,
  // anonymized. (member_files metadata rows purge here too.)
  const applied = await applyDevDeletion(targets.userIds);
  // S-11: no email in this line (or anywhere in the deletion path) —
  // the durable deletion_audit row written by deleteOwnAccount is
  // counters-only by design, and the console line follows the same
  // rule: ids and counts, never the deleted account's email.
  console.log(
    `[account] deleted dev account (ids: ${targets.userIds.join(", ")}): ` +
      `${applied.usersRemoved} user row(s), ${applied.attemptsRemoved} attempt(s), ` +
      `${applied.questionFlagsRemoved} question flag(s), ` +
      `${applied.ordersAnonymized} order(s) retained anonymized, ` +
      `${filesRemoved} stored file object(s) removed, ` +
      `${recordingsRemoved} recording object(s) removed, ` +
      `${vouchers.released} voucher(s) released, ${vouchers.detachedRevealed} revealed detached, ` +
      `${componentCodes.released} component code(s) released, ${componentCodes.voided} voided, ` +
      `${componentCodes.detachedDelivered} redeemed detached, ` +
      `${discountCodes.anonymized} discount code row(s) anonymized, ${discountCodes.voidedLive} live voided, ` +
      `${discountCodes.eventsScrubbed} register event(s) scrubbed, ` +
      `${mobileTokens.revoked} mobile token(s) revoked, ` +
      `${applied.missJournalEntriesRemoved} miss journal entr(ies) erased`,
  );
  return {
    mode: "dev",
    ordersRetainedAnonymized: applied.ordersAnonymized,
    vouchersReleased: vouchers.released,
    vouchersRevealedDetached: vouchers.detachedRevealed,
    objectsRemoved: filesRemoved,
    discountCodesAnonymized: discountCodes.anonymized,
    discountCodesVoided: discountCodes.voidedLive,
    mobileTokensRevoked: mobileTokens.revoked,
    missJournalEntriesErased: applied.missJournalEntriesRemoved,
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

  // QA-42 cure (Oct 27, 2026): the entitlement read is discriminated
  // — a DEGRADED read must abort the deletion, never proceed on an
  // unverified empty set: grantKeys drive the voucher prep below,
  // and keys computed from a false empty would mis-release or
  // mis-detach live vouchers. Fail closed, account intact, exactly
  // like this function's other preflight failures.
  const entitlementRead = await listEntitlementsAdmin(user.id);
  if (entitlementRead.status === "degraded") {
    throw new Error(
      `[account] entitlement read degraded for ${user.id} (${entitlementRead.errorClass}: ${entitlementRead.errorMessage}) — nothing deleted`,
    );
  }
  const entitlements = entitlementRead.entitlements;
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
  // Content-error reports (Hour 87; migration 0063): the member's
  // reporter identity is ANONYMIZED, never the record — the key
  // becomes "member:deleted" and the note address is struck, while
  // the report and its disposition stand (the Register's record is
  // never erased; no identity survives the account). The table is
  // keyed by plain text, not an FK, so nothing blocks the cascade.
  // Until 0063 applies the table does not exist: a missing-table
  // answer (42P01 / schema-cache miss, the discount-codes test)
  // no-ops cleanly; any other error throws like its neighbors.
  const corrAnon = await admin
    .from("content_error_reports")
    .update({ reporter_key: "member:deleted", reporter_email: null })
    .eq("reporter_key", `member:${user.id}`);
  if (
    corrAnon.error &&
    !/42P01|PGRST205|does not exist|schema cache/i.test(
      `${corrAnon.error.code ?? ""} ${corrAnon.error.message ?? ""}`,
    )
  ) {
    throw new Error(
      `[account] content_error_reports anonymize failed for ${user.id}: ${corrAnon.error.message}`,
    );
  }
  // Miss journal (Hour 111, ruling 5; migration 0065): PURGED
  // whole — the journal is the member's private record and
  // deletion erases every row it holds, with no anonymized
  // retention and no copy kept (the corrections posture above is
  // the contrast: a report stands anonymized as QA's evidence;
  // a journal entry is the member's own book and goes with the
  // member). The rows are keyed by owner_id text (no FK), so
  // nothing blocks the cascade — this purge is the act. Until
  // 0065 applies the table does not exist: a missing-table
  // answer no-ops cleanly, exactly like the corrections limb;
  // any other error throws.
  const journalPurge = await admin
    .from("miss_journal_entries")
    .delete({ count: "exact" })
    .eq("owner_id", user.id);
  if (
    journalPurge.error &&
    !/42P01|PGRST205|does not exist|schema cache/i.test(
      `${journalPurge.error.code ?? ""} ${journalPurge.error.message ?? ""}`,
    )
  ) {
    throw new Error(
      `[account] miss_journal_entries purge failed for ${user.id}: ${journalPurge.error.message}`,
    );
  }
  const journalErased = journalPurge.count ?? 0;
  // Story + goal ENTRIES (Entries ruling, Nov 7, 2026; migration
  // 0067): the member's accumulating story/goal record goes with
  // the member, on the journal purge's exact terms — owner_id
  // text rows, missing-table answers no-op until 0067 applies.
  for (const table of ["story_entries", "goal_entries"] as const) {
    const entryPurge = await admin
      .from(table)
      .delete({ count: "exact" })
      .eq("owner_id", user.id);
    if (
      entryPurge.error &&
      !/42P01|PGRST205|does not exist|schema cache/i.test(
        `${entryPurge.error.code ?? ""} ${entryPurge.error.message ?? ""}`,
      )
    ) {
      throw new Error(
        `[account] ${table} purge failed for ${user.id}: ${entryPurge.error.message}`,
      );
    }
  }
  // The Notebook is NOT purged here: device-first by Eric's
  // ruling (Nov 4, 2026) — no notebook_notes store stands
  // server-side (migration 0066 stays STAGED-NOT-APPLIED
  // and untouched), so there are no rows to erase.
  const vouchers = await prepareVouchersForAccountDeletion([user.id], grantKeys);
  // Component codes (migration 0029): component_codes.assigned_user_id
  // references profiles with no cascade — the same non-cascading class
  // as the voucher rows above; prep runs before the profile delete.
  const componentCodes = await prepareComponentCodesForAccountDeletion([user.id], grantKeys);
  // Discount codes (migration 0038; audit S-1): discount_codes
  // .bound_user_id references profiles with no cascade either, and
  // bindings live on terminal rows by design — prep (void the live
  // code, anonymize every bound row, scrub event emails) runs here,
  // before the auth delete, or deletion fails for every member who
  // ever held a PLUS10 code. No-ops cleanly until 0038 applies.
  const discountCodes = await prepareDiscountCodesForAccountDeletion([user.id], [user.email]);
  // Mobile bearer tokens (bridge, Oct 27, 2026; migration 0046):
  // live tokens revoked before the auth delete, like the discount
  // prep above — the table's ON DELETE CASCADE is the backstop,
  // this revocation is the act of record. No-ops cleanly until
  // 0046 applies.
  const mobileTokens = await prepareMobileTokensForAccountDeletion([user.id]);

  const tutor = getTutorStore();
  if (tutor) await tutor.deleteUserData([user.id]);

  // P3 (migration 0028): the member's stored FILES. Storage objects
  // do NOT cascade from auth.users, so they are removed explicitly —
  // enumerated from the bucket listing and proven gone from that
  // listing before the auth delete. (The member_files metadata rows
  // DO cascade with the auth delete below.) An incomplete removal
  // aborts the deletion with the account intact.
  const filesRemoved = await deleteAllMemberFiles([user.id]);
  const filesRemaining = await listStoredPaths(user.id);
  if (filesRemaining.length) {
    throw new Error(
      `[account] member-file removal incomplete for ${user.id}: ${filesRemaining.length} object(s) still listed — nothing further deleted`,
    );
  }

  // Oral Board recordings (migration 0031): the member's recorded
  // practice answers. Storage objects do NOT cascade from
  // auth.users, so they are removed explicitly — enumerated from
  // the recordings bucket listing and proven gone from that listing
  // before the auth delete. (The career_interview_recordings rows
  // and the consent stamp DO cascade with the auth delete below.)
  const recordingsRemoved = await deleteAllRecordings([user.id]);
  const recordingsRemaining = await listRecordingPaths(user.id);
  if (recordingsRemaining.length) {
    throw new Error(
      `[account] recording removal incomplete for ${user.id}: ${recordingsRemaining.length} object(s) still listed — nothing further deleted`,
    );
  }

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
  // S-11: ids and counts only — no email (see the dev path's note).
  console.log(
    `[account] deleted account (${user.id}): ${ordersAnonymized} order(s) ` +
      `retained anonymized, ${filesRemoved} stored file object(s) removed, ` +
      `${recordingsRemoved} recording object(s) removed, ` +
      `${vouchers.released} voucher(s) released, ` +
      `${vouchers.detachedRevealed} revealed detached, ` +
      `${componentCodes.released} component code(s) released, ` +
      `${componentCodes.voided} voided, ${componentCodes.detachedDelivered} redeemed detached, ` +
      `${discountCodes.anonymized} discount code row(s) anonymized, ${discountCodes.voidedLive} live voided, ` +
      `${discountCodes.eventsScrubbed} register event(s) scrubbed, ` +
      `${mobileTokens.revoked} mobile token(s) revoked, ` +
      `${journalErased} miss journal entr(ies) erased`,
  );
  return {
    mode: "supabase",
    ordersRetainedAnonymized: ordersAnonymized,
    vouchersReleased: vouchers.released,
    vouchersRevealedDetached: vouchers.detachedRevealed,
    objectsRemoved: filesRemoved,
    discountCodesAnonymized: discountCodes.anonymized,
    discountCodesVoided: discountCodes.voidedLive,
    mobileTokensRevoked: mobileTokens.revoked,
    missJournalEntriesErased: journalErased,
  };
}
