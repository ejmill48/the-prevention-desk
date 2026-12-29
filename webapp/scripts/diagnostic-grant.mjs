#!/usr/bin/env node
/**
 * diagnostic-grant — the pilot path's enrolment grant operation
 * (Diagnostic Code Enforcement, Oct 26, 2026).
 *
 * Issues ONE diagnostic enrolment — ONE route (2021 | 2024) — to the
 * account bearing --email, writing the route's entitlement row through
 * grantDiagnosticEnrollment (lib/store.server.ts) via the fenced dev
 * route. The grant is route-level: a second route is a second call,
 * never a side effect of the first.
 *
 *   --order-ref <ref>   Paid enrolment: the pilot ledger / invoice
 *                       reference (Money's $495 cohort ledger or the
 *                       individual-seat record). Recorded as the
 *                       entitlement's order_id; source "purchase".
 *                       Omitted = comp enrolment (source "admin",
 *                       order_id NULL, plus an ops grant record).
 *
 * It keys on the email alone and never creates, sets, reads, or
 * prints a password. Idempotent: re-running returns the live row.
 *
 * Usage (dev server running with PD_DEV_ROUTES=1 + PD_DEV_GRANT_SECRET,
 * the same secret in this script's env):
 *   node scripts/diagnostic-grant.mjs --email a@b.c --edition 2021 --by "Slappy" [--order-ref PILOT-0001] [--base http://127.0.0.1:3000]
 *
 * Production enrolment grants run through the ops execution pattern
 * (service-role writes of record) at the sitting — this driver is the
 * dev-face tool, exactly as owner-grant.mjs's route face is.
 *
 * Exit 0 on success (including an idempotent re-issue), 1 on failure.
 */

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const email = (arg("email") ?? "").trim().toLowerCase();
const grantedBy = (arg("by") ?? "").trim();
const editionRaw = Number(arg("edition") ?? "");
const edition = editionRaw === 2024 ? 2024 : editionRaw === 2021 ? 2021 : null;
const orderRef = (arg("order-ref") ?? "").trim() || null;
const base = (arg("base") ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const secret = process.env.PD_DEV_GRANT_SECRET ?? "";

if (!email || !email.includes("@")) {
  console.error("diagnostic-grant: --email <account email> is required");
  process.exit(1);
}
if (edition === null) {
  console.error("diagnostic-grant: --edition 2021|2024 is required — the grant is route-level, exactly one route per call");
  process.exit(1);
}
if (!grantedBy) {
  console.error("diagnostic-grant: --by <grantor name> is required — a grant with no grantor named is not auditable");
  process.exit(1);
}
if (!secret) {
  console.error("diagnostic-grant: PD_DEV_GRANT_SECRET is not set in this script's env — the dev route's fence needs it");
  process.exit(1);
}

const res = await fetch(`${base}/api/dev/diagnostic-grant`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-pd-dev-grant-key": secret },
  body: JSON.stringify({ email, edition, orderRef, grantedBy }),
});
const body = await res.json().catch(() => null);
if (!res.ok || !body?.ok) {
  console.error(`diagnostic-grant: FAILED (${res.status}) ${body?.reason ?? "no response body"}`);
  process.exit(1);
}
console.log(
  `diagnostic-grant: ${body.email} ← ${body.entitlement.productSlug} ` +
    `(source ${body.entitlement.source}, order ${body.entitlement.orderId ?? "—"}, starts ${body.entitlement.startsAt})`,
);
