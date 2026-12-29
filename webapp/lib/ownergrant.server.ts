import { supabaseConfigured } from "./auth.supabase";
import { isByobSlug } from "./byob";
import { isActive } from "./entitlements";
import { PRODUCTS } from "./products";
import { DevFileStore } from "./store.server";
import { newId } from "./store";
import type { GrantRecord } from "./types";

/**
 * The owner-comp grant (Eric's direction, Oct 19, 2026: "Make sure i
 * have a full account to train on this thing! I want the app. Full
 * account.").
 *
 * What it does: given an account's VERIFIED EMAIL, grant that account
 * every product in the catalog — derived from PRODUCTS at runtime,
 * never a hardcoded list that can drift — with no expiry (PLUS terms
 * included: a plus_term row with expires_at null is active forever, so
 * the tutor resolves its top "plus" tier from it like any PLUS row).
 * One exclusion, by the same token: the BYOB tiers (byob-2…byob-6)
 * are skipped with a logged skip — a byob-N slug is a count, not
 * contents; a comp carries no pick, so a bare row would confer
 * nothing (BYOB has no COVERS entry) and invent nothing. The owner
 * still reaches every packet through its own slug.
 *
 * How it stays honest:
 *  - It writes ORDINARY entitlement rows (source "admin", orderId null)
 *    through DevFileStore.grantEntitlement — the same store path the
 *    webhook's grants use. Access checks read entitlements only; there
 *    is no owner flag, no email special-case, nothing for another
 *    account to inherit. Revoking the rows revokes the access.
 *  - It writes NO order row. Orders mirror the payment processor, and
 *    the sales ledger counts revenue from them — a comp that appeared
 *    there would be countable as a sale. Instead each run appends a
 *    GrantRecord (kind "owner-comp", grantedBy, grantedAt, the exact
 *    slugs granted vs already active), the audit trail that lets
 *    Finance prove the exclusion.
 *  - It keys on the email alone: whoever holds the account bearing
 *    that email gets the grant. The team never creates, sets, or
 *    stores the account's password — the account is registered by its
 *    owner through the normal signup, and the grant attaches after.
 *  - Idempotent: a slug with any ACTIVE entitlement already on the
 *    account is skipped (listed as already active); a re-run appends a
 *    record showing zero new grants and changes no entitlement state.
 *
 * Mode: this module is the DEV face (file store). In Supabase mode it
 * refuses — production has exactly one grant path, the ops script
 * (scripts/owner-grant.mjs --prod), which performs the identical rules
 * against Postgres (products table read at runtime, entitlements
 * source 'admin', one ops_grants row per run, migration 0012).
 */

export interface OwnerGrantResult {
  userId: string;
  email: string;
  grantedNow: string[];
  alreadyActive: string[];
  record: GrantRecord;
}

export async function grantOwnerComp(input: {
  email: string;
  grantedBy: string;
}): Promise<OwnerGrantResult | null> {
  if (supabaseConfigured()) {
    throw new Error(
      "grantOwnerComp is the dev-store face — in Supabase mode the grant runs through scripts/owner-grant.mjs --prod.",
    );
  }
  const email = input.email.trim().toLowerCase();
  const grantedBy = input.grantedBy.trim();
  if (!email || !grantedBy) return null;

  const store = new DevFileStore();
  const user = await store.findUserByEmail(email);
  if (!user) return null; // no account bears that email — register first

  const existing = await store.listEntitlements(user.id);
  const now = new Date();
  const grantedNow: string[] = [];
  const alreadyActive: string[] = [];
  for (const product of PRODUCTS) {
    // BYOB tiers are never comp-granted (BYOB provisioning conform,
    // Oct 27, 2026): a comp carries no pick, and a bare byob-N row
    // confers nothing and invents nothing. Skip, and say so.
    if (isByobSlug(product.slug)) {
      console.log(
        `[owner-grant] skipped ${product.slug} for ${email} — BYOB slugs are never comp-granted (a comp carries no pick; a bare byob row confers nothing and invents nothing)`,
      );
      continue;
    }
    const covered = existing.some(
      (e) => e.productSlug === product.slug && isActive(e, now),
    );
    if (covered) {
      alreadyActive.push(product.slug);
      continue;
    }
    // termDays null for every slug — PLUS terms included — so the comp
    // never expires. This is the one deliberate difference from a
    // purchase grant, and it is the owner's own account.
    await store.grantEntitlement(user.id, product.slug, "admin", null, null);
    grantedNow.push(product.slug);
  }

  const record: GrantRecord = {
    id: newId("grant"),
    kind: "owner-comp",
    userId: user.id,
    email,
    grantedBy,
    grantedAt: now.toISOString(),
    slugsGranted: grantedNow,
    slugsAlreadyActive: alreadyActive,
  };
  await store.recordGrant(record);
  console.log(
    `[owner-grant] ${email}: ${grantedNow.length} granted, ${alreadyActive.length} already active (by ${grantedBy})`,
  );
  return { userId: user.id, email, grantedNow, alreadyActive, record };
}
