#!/usr/bin/env node
/**
 * comp-profiles — the reviewer-comp program's operator tool (Comp
 * Review Program, Oct 26, 2026). The dev-face companion to
 * owner-grant.mjs: it drives /api/dev/comp on a running dev server.
 *
 * Actions:
 *   create      Create Test 1 · Test 2 · Test 3 DORMANT (no
 *               entitlements — the grant arms at first sign-on).
 *               Requires --by <operator>.
 *   status      Print one seat's comp record + derived status.
 *               Requires --seat "Test 1".
 *   expire-now  Proof/ops helper: move a seat's rows into the past so
 *               the real lapse path closes its surfaces. --seat.
 *   delete      The verified deletion (login, profile, personal
 *               data), with the verification result printed. --seat.
 *
 * The server must be booted with PD_DEV_ROUTES=1 + PD_DEV_GRANT_SECRET
 * and this script needs the same PD_DEV_GRANT_SECRET in its env —
 * the dev grant fence (same as owner-grant).
 *
 * PASSWORDS: this tool never creates, sets, reads, or prints a
 * password. The profiles' hand-out passwords belong to the Secure
 * Vault step (Eric sets them via secure cards — see the program's
 * build record). Production runs through this script's future
 * --prod variant at the sitting (migration 0037 + the ops_grants
 * 'reviewer-comp' source), sequenced behind the Phase I owner grant.
 *
 * Usage:
 *   node scripts/comp-profiles.mjs --action create --by "Slappy" [--base http://127.0.0.1:3000]
 *   node scripts/comp-profiles.mjs --action status --seat "Test 1"
 *   node scripts/comp-profiles.mjs --action expire-now --seat "Test 1"
 *   node scripts/comp-profiles.mjs --action delete --seat "Test 1"
 */

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const action = arg("action") ?? "";
const seat = arg("seat") ?? "";
const by = arg("by") ?? "";
const base = (arg("base") ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const key = process.env.PD_DEV_GRANT_SECRET ?? "";

if (!["create", "status", "expire-now", "delete"].includes(action)) {
  console.error("comp-profiles: --action create|status|expire-now|delete is required");
  process.exit(1);
}
if (action === "create" && !by.trim()) {
  console.error("comp-profiles: --by <operator> is required for create — an unaudited creation is not a creation");
  process.exit(1);
}
if (action !== "create" && !seat) {
  console.error("comp-profiles: --seat \"Test 1\" is required");
  process.exit(1);
}
if (!key) {
  console.error("comp-profiles: PD_DEV_GRANT_SECRET is unset in this env — the dev grant fence will refuse, and so does this tool");
  process.exit(1);
}

const body =
  action === "create" ? { action, by } : { action, seat };

const res = await fetch(`${base}/api/dev/comp`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-pd-dev-grant-key": key },
  body: JSON.stringify(body),
});
const json = await res.json().catch(() => ({}));
if (!res.ok || !json.ok) {
  console.error(`comp-profiles: ${action} failed (${res.status}): ${JSON.stringify(json)}`);
  process.exit(1);
}
console.log(JSON.stringify(json, null, 2));
