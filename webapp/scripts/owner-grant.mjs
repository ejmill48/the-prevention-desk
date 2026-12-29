#!/usr/bin/env node
/**
 * owner-grant — the repeatable owner-comp grant operation (Eric's
 * direction, Oct 19, 2026: "Make sure i have a full account to train on
 * this thing! I want the app. Full account.").
 *
 * Grants the account bearing --email EVERY product in the catalog,
 * with no expiry (PLUS terms included — the tutor resolves its top
 * "plus" tier, 150/day coach, from the permanent PLUS row). The
 * catalog is derived at runtime — the dev catalog (lib/products.ts via
 * the dev route) or the production products table with --prod — never
 * a hardcoded slug list.
 *
 * The grant writes ordinary entitlement rows (source "admin",
 * order_id NULL) through the same grant path purchases use, and ONE
 * ops grant record per run (grantedBy, time, slugs granted vs already
 * active). It writes NO order row: a comp must never be countable as
 * revenue. Idempotent: re-running grants nothing new and its record
 * shows zero new slugs.
 *
 * It keys on the email alone. It never creates, sets, reads, or prints
 * a password — the account is registered by its owner through the
 * normal signup first; the grant attaches to that account after.
 *
 * Usage:
 *   Dev (server running):  node scripts/owner-grant.mjs --email a@b.c --by "Slappy" [--base http://127.0.0.1:3000]
 *     The server must be booted with PD_DEV_ROUTES=1 + PD_DEV_GRANT_SECRET
 *     and this script needs the same PD_DEV_GRANT_SECRET in its env —
 *     the dev grant route's fence (Error Hunt F-2 cure, Oct 22, 2026).
 *   Production (sitting):  node scripts/owner-grant.mjs --prod --email a@b.c --by "Slappy"
 *     --prod reads NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 *     from the environment (the vault/Vercel values, passed in by the
 *     operator — never printed, never written to disk by this script)
 *     and requires migration 0012 (ops_grants) to have run; it fails
 *     loud, granting nothing, when the table is absent.
 *
 * Exit 0 on success (including an idempotent no-op re-run), 1 on any
 * failure. Record: hidden_files/Owner Account - Full Access Build -
 * 2026-10-19.md.
 */

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const has = (name) => process.argv.includes(`--${name}`);

const email = (arg("email") ?? "").trim().toLowerCase();
const grantedBy = (arg("by") ?? "").trim();
if (!email || !email.includes("@")) {
  console.error("owner-grant: --email <account email> is required");
  process.exit(1);
}
if (!grantedBy) {
  console.error("owner-grant: --by <grantor name> is required — a grant with no grantor named is not auditable");
  process.exit(1);
}

if (!has("prod")) {
  // ---- dev: the dev route on a running dev server ---------------------
  // FENCE (Error Hunt F-2 cure, Oct 22, 2026): the route stands behind
  // PD_DEV_ROUTES=1 on the server AND the grant key — this script must
  // present PD_DEV_GRANT_SECRET (from the operator's environment, the
  // same value the server was booted with; never printed, never stored
  // by this script). Unset here ⇒ fail loud before any request: a
  // grant attempt with no key is refused by the route anyway, and the
  // operator should hear it from the tool they ran, not a bare 404.
  const grantSecret = process.env.PD_DEV_GRANT_SECRET ?? "";
  if (!grantSecret) {
    console.error(
      "owner-grant (dev): FAILED — PD_DEV_GRANT_SECRET is not set in the environment. " +
        "The dev grant route requires the grant key (Error Hunt F-2 fence): boot the dev " +
        "server with PD_DEV_ROUTES=1 and PD_DEV_GRANT_SECRET=<key>, and run this script " +
        "with the same PD_DEV_GRANT_SECRET. Nothing was granted.",
    );
    process.exit(1);
  }
  const base = (arg("base") ?? "http://127.0.0.1:3000").replace(/\/$/, "");
  const res = await fetch(`${base}/api/dev/owner-grant`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-pd-dev-grant-key": grantSecret },
    body: JSON.stringify({ email, grantedBy }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    console.error(`owner-grant (dev): FAILED — ${data.reason ?? `HTTP ${res.status}`}`);
    process.exit(1);
  }
  console.log(
    `owner-grant (dev): ${data.email} — ${data.grantedNow.length} granted now, ` +
      `${data.alreadyActive.length} already active; record ${data.recordId} at ${data.grantedAt}`,
  );
  process.exit(0);
}

// ---- production: service role against Postgres -------------------------
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "owner-grant (--prod): NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in the environment (vault values, passed in — never stored by this script)",
  );
  process.exit(1);
}
const { createClient } = await import("@supabase/supabase-js");
const admin = createClient(url, serviceKey, { auth: { persistSession: false } });

// 0. The audit table must exist BEFORE anything is granted: a grant
//    with no record is exactly what this operation exists to prevent.
{
  const probe = await admin.from("ops_grants").select("id").limit(1);
  if (probe.error) {
    console.error(
      `owner-grant (--prod): FAILED — public.ops_grants is not readable (${probe.error.message}). ` +
        "Run migration 0012 first (the sitting's OWNER GRANT step); nothing was granted.",
    );
    process.exit(1);
  }
}

// 1. Resolve the account by its verified email (profiles mirror).
const profileRes = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
if (profileRes.error || !profileRes.data) {
  console.error(
    `owner-grant (--prod): FAILED — no account with email ${email}. ` +
      "The account must be registered first (by its owner, with their own password); nothing was granted.",
  );
  process.exit(1);
}
const userId = profileRes.data.id;

// 2. The catalog, from the products table at runtime.
const productsRes = await admin.from("products").select("slug");
if (productsRes.error || !productsRes.data?.length) {
  console.error("owner-grant (--prod): FAILED — products table unreadable or empty; nothing was granted.");
  process.exit(1);
}
const slugs = productsRes.data.map((r) => r.slug);

// 3. Grant what's missing. Active = started and unexpired; any active
//    row for a slug (any source) already covers it.
const existingRes = await admin
  .from("entitlements")
  .select("product_slug, starts_at, expires_at")
  .eq("user_id", userId);
if (existingRes.error) {
  console.error(`owner-grant (--prod): FAILED — entitlement read failed (${existingRes.error.message}); nothing was granted.`);
  process.exit(1);
}
const now = new Date();
const isActiveRow = (r) =>
  new Date(r.starts_at).getTime() <= now.getTime() &&
  (!r.expires_at || new Date(r.expires_at).getTime() > now.getTime());
const covered = new Set((existingRes.data ?? []).filter(isActiveRow).map((r) => r.product_slug));
const grantedNow = [];
const alreadyActive = [];
for (const slug of slugs) {
  if (covered.has(slug)) {
    alreadyActive.push(slug);
    continue;
  }
  const ins = await admin.from("entitlements").insert({
    user_id: userId,
    product_slug: slug,
    source: "admin",
    order_id: null,
    starts_at: now.toISOString(),
    expires_at: null,
  });
  if (ins.error) {
    console.error(
      `owner-grant (--prod): FAILED inserting ${slug} (${ins.error.message}) after ${grantedNow.length} grant(s). ` +
        "The run is idempotent — fix the cause and re-run; the re-run grants only what's still missing.",
    );
    process.exit(1);
  }
  grantedNow.push(slug);
}

// 4. The audit record for THIS run.
const rec = await admin.from("ops_grants").insert({
  user_id: userId,
  email,
  source: "owner-comp",
  granted_by: grantedBy,
  slugs_granted: grantedNow,
  slugs_already_active: alreadyActive,
});
if (rec.error) {
  console.error(
    `owner-grant (--prod): entitlements granted (${grantedNow.length}) but the ops_grants record FAILED (${rec.error.message}). ` +
      "Write the record by hand before anyone relies on this grant, and note the failure in the sitting log.",
  );
  process.exit(1);
}
console.log(
  `owner-grant (--prod): ${email} — ${grantedNow.length} granted now, ${alreadyActive.length} already active; ops_grants record written`,
);
process.exit(0);
