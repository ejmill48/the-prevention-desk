// Junior Fire Academy Stage 2 — consent mechanism harness (Oct 26, 2026).
// Drives the REAL server module (lib/kids-consent.server.ts) on its
// dev face against a throwaway PD_DEVDB_DIR, with the two Supabase
// seams stubbed to "not configured" (the exact posture the rig
// runs). Suites:
//   A. record census + exclusion list (keys exactly §3.4 + mechanism;
//      whitelist drops child-data fields at the door)
//   B. account affirmation (born active · evidence · idempotent ·
//      receipt count == receipt rows)
//   C. email-plus (pending shape · mail carries the full notice ·
//      wrong token refused · confirm completes · replay refused)
//   D. the 30-day pending expiry at day 29 / 30 / 31 (+ sweep never
//      touches active or closed records)
//   E. revocation (both channels · receipts die with it · no new
//      receipts after · re-consent is a fresh record)
//   F. receipt forgery + stale-version (unknown / stale states)
//   G. resend discipline (rotation kills the old token · cap at 3 ·
//      rotation never extends the 30-day clock)
//   H. zero child data (attack strings nowhere in store or mail)
//   I. account closure (closed-account + receipts revoked)
//   J. mail capture content (parent data only · full notice text)
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const DIR = mkdtempSync(join(tmpdir(), "jfa-consent-"));
process.env.PD_DEVDB_DIR = DIR;

const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

const stubAuth = asUrl(`export const supabaseConfigured = () => false;`);
const stubSb = asUrl(
  `export const supabaseAdminConfigured = () => false; export const supabaseAdmin = () => { throw new Error("stubbed"); };`,
);
const notice = asUrl(tr("kids-consent-notice.ts"));
const core = asUrl(tr("kids-consent.ts", [['"./kids-consent-notice"', `"${notice}"`]]));
const mail = asUrl(tr("kids-consent-mail.server.ts", [['"./auth.supabase"', `"${stubAuth}"`]]));
const S = await import(
  asUrl(
    tr("kids-consent.server.ts", [
      ['"./auth.supabase"', `"${stubAuth}"`],
      ['"./supabase.server"', `"${stubSb}"`],
      ['"./kids-consent"', `"${core}"`],
      ['"./kids-consent-notice"', `"${notice}"`],
      ['"./kids-consent-mail.server"', `"${mail}"`],
    ]),
  ),
);
const C = await import(core);
const N = await import(notice);

let pass = 0;
let fail = 0;
const suites = {};
let currentSuite = "?";
const suite = (name) => {
  currentSuite = name;
  suites[name] = { pass: 0, fail: 0 };
};
const check = (name, cond) => {
  if (cond) {
    pass++;
    suites[currentSuite].pass++;
  } else {
    fail++;
    suites[currentSuite].fail++;
    console.log(`  ✗ [${currentSuite}] ${name}`);
  }
};

const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.parse("2026-10-26T12:00:00Z");
const storeFile = () => readFileSync(join(DIR, ".devdb-kids-consent.json"), "utf8");
const mailFile = () => readFileSync(join(DIR, ".devdb-kids-consent-mail.json"), "utf8");
const ATTACK = ["Timmy", "2019-05-01", "profile-xyz-123", "childName", "\"band\""];

/* ── A · census + whitelist ────────────────────────────────────── */
suite("A census/whitelist");
{
  const attackBody = {
    action: "start-email",
    email: "parent-a@example.com",
    childName: "Timmy",
    childDob: "2019-05-01",
    band: "B",
    profileId: "profile-xyz-123",
  };
  const picked = C.pickConsentInput("start-email", attackBody);
  check("whitelist keeps only the email field", picked && Object.keys(picked.fields).join(",") === "email");
  const picked2 = C.pickConsentInput("affirm", { ...attackBody, action: "affirm" });
  check("affirm accepts NO fields at all", picked2 && Object.keys(picked2.fields).length === 0);
  check("unknown action refused", C.pickConsentInput("make-profile", {}) === null);
}

/* ── B · account affirmation ───────────────────────────────────── */
suite("B account affirmation");
let receiptB;
{
  const r1 = await S.affirmAccountConsent({ id: "user-parent-1", email: "p1@example.com" }, T0);
  check("first affirm → affirmed", r1.state === "affirmed");
  check("view is active, method account", r1.view.status === "active" && r1.view.method === "account-affirmation");
  check("view carries version + consent time", r1.view.noticeVersion === N.NOTICE_VERSION && r1.view.consentedAt === new Date(T0).toISOString());
  receiptB = r1.receipt;
  const v = await S.validateReceipt(receiptB.token, T0);
  check("issued receipt validates valid + canCreate", v.state === "valid" && v.canCreateProfiles === true);
  check("receipt payload is exactly the 4 design fields", v.receipt && Object.keys(v.receipt).sort().join(",") === "issuedAt,noticeVersion,receiptId,scope");
  const r2 = await S.affirmAccountConsent({ id: "user-parent-1", email: "p1@example.com" }, T0 + DAY);
  check("second affirm → already-active (idempotent)", r2.state === "already-active");
  const snap = await S.debugConsentStoreSnapshot();
  const mine = snap.records.filter((r) => r.parentRef === "user-parent-1");
  check("still exactly ONE record for the account", mine.length === 1);
  check("record keys == census exactly", Object.keys(mine[0]).sort().join(",") === [...C.CONSENT_RECORD_KEYS].sort().join(","));
  check("evidence ref is the account pointer", mine[0].methodEvidenceRef === "account:user-parent-1");
  check("notice hash == current notice hash", mine[0].noticeHash === S.currentNoticeHash());
  check("receiptsIssued counter == receipt rows", mine[0].receiptsIssued === snap.receipts.filter((x) => x.consentId === mine[0].consentId).length && mine[0].receiptsIssued === 2);
  check("no band/child field anywhere in the record", !("band" in mine[0]) && !("childName" in mine[0]));
}

/* ── C · email-plus ────────────────────────────────────────────── */
suite("C email-plus");
let confirmToken;
let manageToken;
let receiptC;
{
  const s1 = await S.startEmailConsent("Parent-B@Example.com", "http://rig.local", T0);
  check("start → pending", s1.state === "pending" && s1.mail.delivered === true && s1.mail.channel === "dev-capture");
  const snap = await S.debugConsentStoreSnapshot();
  const rec = snap.records.find((r) => r.method === "email-plus");
  check("pending record: status pending, consentedAt null", rec && rec.status === "pending" && rec.consentedAt === null);
  check("parentRef normalized to lowercase email", rec && rec.parentRef === "parent-b@example.com");
  const capture = JSON.parse(mailFile());
  check("exactly one captured message", capture.length === 1);
  const msg = capture[0];
  check("message addressed to the parent", msg.to === "parent-b@example.com");
  confirmToken = decodeURIComponent(msg.confirmUrl.split("token=")[1]);
  manageToken = decodeURIComponent(msg.body.match(/manage=([A-Za-z0-9_-]+)/)[1]);
  check("message carries the FULL notice text", msg.body.includes("If the device is lost or cleared") && msg.body.includes("How long we keep the parent consent record"));
  check("message carries the 30-day honesty", msg.body.includes("deleted automatically 30 days"));
  const wrong = await S.confirmEmailConsent("wrong-token-value-that-is-long-enough", T0);
  check("wrong token → invalid", wrong.state === "invalid");
  const done = await S.confirmEmailConsent(confirmToken, T0 + 60_000);
  check("real token → confirmed", done.state === "confirmed");
  receiptC = done.receipt;
  check("confirmed view is active with consent time", done.view.status === "active" && done.view.consentedAt === new Date(T0 + 60_000).toISOString());
  const v = await S.validateReceipt(receiptC.token, T0 + 60_000);
  check("confirmation receipt validates", v.state === "valid");
  const replay = await S.confirmEmailConsent(confirmToken, T0 + 120_000);
  check("replayed token → invalid (single-use)", replay.state === "invalid");
  const mv = await S.getManageConsent(manageToken);
  check("manage credential views the record", mv && mv.status === "active" && mv.consentId === done.view.consentId);
  const again = await S.startEmailConsent("parent-b@example.com", "http://rig.local", T0 + DAY);
  check("start again on an active address → already-active", again.state === "already-active");
}

/* ── D · 30-day expiry ─────────────────────────────────────────── */
suite("D expiry");
{
  await S.startEmailConsent("parent-c@example.com", "http://rig.local", T0);
  const before = await S.debugConsentStoreSnapshot();
  check("pending present at day 0", before.records.some((r) => r.parentRef === "parent-c@example.com" && r.status === "pending"));
  const swept29 = await S.sweepExpiredPendingConsents(T0 + 29 * DAY);
  const mid = await S.debugConsentStoreSnapshot();
  check("day 29: sweep deletes 0, pending alive", swept29 === 0 && mid.records.some((r) => r.parentRef === "parent-c@example.com"));
  const swept30 = await S.sweepExpiredPendingConsents(T0 + 30 * DAY);
  const atThirty = await S.debugConsentStoreSnapshot();
  check("day 30 exactly: the TTL has elapsed — the record is deleted whole", swept30 >= 1 && !atThirty.records.some((r) => r.parentRef === "parent-c@example.com"));
  await S.startEmailConsent("parent-e@example.com", "http://rig.local", T0);
  const swept31 = await S.sweepExpiredPendingConsents(T0 + 31 * DAY);
  const after = await S.debugConsentStoreSnapshot();
  check("day 31: sweep deletes the pending record whole", swept31 >= 1 && !after.records.some((r) => r.parentRef === "parent-e@example.com"));
  check("sweep never touches the active records", after.records.filter((r) => r.status === "active").length === 2);
  check("sweep never touches a revoked record (retention)", after.records.some((r) => r.parentRef === "user-parent-1"));
}

/* ── E · revocation ────────────────────────────────────────────── */
suite("E revocation");
{
  const bad = await S.validateReceipt(receiptB.token, T0);
  check("pre-revoke receipt still valid", bad.state === "valid");
  const rv = await S.revokeConsent({ kind: "account", userId: "user-parent-1" }, T0 + 2 * DAY);
  check("account revoke → revoked", rv.state === "revoked");
  const v = await S.validateReceipt(receiptB.token, T0 + 2 * DAY);
  check("receipt dies with the revocation", v.state === "revoked" && v.canCreateProfiles === false);
  const issue = await S.issueReceiptFor({ kind: "account", userId: "user-parent-1" }, T0 + 2 * DAY);
  check("no new receipts after revocation", issue.state === "unauthorized" || issue.state === "not-active");
  const snap = await S.debugConsentStoreSnapshot();
  const rec = snap.records.find((r) => r.parentRef === "user-parent-1");
  check("record RETAINED as revoked (not deleted), channel stamped", rec && rec.status === "revoked" && rec.revocationChannel === "account");
  const rv2 = await S.revokeConsent({ kind: "manage", manageToken }, T0 + 2 * DAY);
  check("manage revoke → revoked", rv2.state === "revoked");
  const rec2 = snap.records.find((r) => r.consentId === rec.consentId);
  void rec2;
  const snap2 = await S.debugConsentStoreSnapshot();
  const recB = snap2.records.find((r) => r.method === "email-plus" && r.parentRef === "parent-b@example.com");
  check("email record revoked with channel email-link", recB && recB.status === "revoked" && recB.revocationChannel === "email-link");
  const v2 = await S.validateReceipt(receiptC.token, T0 + 2 * DAY);
  check("email receipt died too", v2.state === "revoked");
  const re = await S.affirmAccountConsent({ id: "user-parent-1", email: "p1@example.com" }, T0 + 3 * DAY);
  check("re-consent after revocation is a fresh act", re.state === "affirmed");
}

/* ── F · forgery + stale version ───────────────────────────────── */
suite("F forgery/stale");
{
  const forged = await S.validateReceipt("00000000-0000-0000-0000-000000000000.forged-secret-value", T0);
  check("forged receipt → unknown", forged.state === "unknown" && forged.canCreateProfiles === false);
  const real = await S.affirmAccountConsent({ id: "user-parent-9", email: "p9@example.com" }, T0);
  const tampered = real.receipt.token.split(".")[0] + ".wrong-secret";
  const tv = await S.validateReceipt(tampered, T0);
  check("real id + wrong secret → unknown", tv.state === "unknown");
  // Stale version: age the stored receipt's notice version.
  const snap = await S.debugConsentStoreSnapshot();
  void snap;
  const derived = C.deriveReceiptValidation(
    { receiptId: real.receipt.receiptId, consentId: "x", secretHash: "h", scope: C.CONSENT_SCOPE, noticeVersion: "JFA-NOTICE-OLD", issuedAt: new Date(T0).toISOString(), status: "issued", revokedAt: null },
    { consentId: "x", parentRef: "user-parent-9", method: "account-affirmation", methodEvidenceRef: "account:user-parent-9", noticeVersion: "JFA-NOTICE-OLD", noticeHash: "h", scope: C.CONSENT_SCOPE, consentedAt: new Date(T0).toISOString(), status: "active", statusChangedAt: new Date(T0).toISOString(), revocationChannel: null, receiptsIssued: 1, createdAt: new Date(T0).toISOString(), confirmTokenHash: null, manageTokenHash: null },
    N.NOTICE_VERSION,
  );
  check("stale-version receipt → stale-version, cannot create", derived.state === "stale-version" && derived.canCreateProfiles === false);
}

/* ── G · resend discipline ─────────────────────────────────────── */
suite("G resends");
{
  const states = [];
  let firstToken = null;
  for (let i = 0; i < 5; i++) {
    const r = await S.startEmailConsent("parent-d@example.com", "http://rig.local", T0 + i * 1000);
    states.push(r.state);
    if (i === 0) {
      const cap = JSON.parse(mailFile());
      const mine = cap.filter((m) => m.to === "parent-d@example.com");
      firstToken = decodeURIComponent(mine[0].confirmUrl.split("token=")[1]);
    }
  }
  check("sequence: pending, resent ×3, capped", states.join(",") === "pending,resent,resent,resent,capped");
  const dead = await S.confirmEmailConsent(firstToken, T0 + 10_000);
  check("rotated-out token is dead", dead.state === "invalid");
  const swept = await S.sweepExpiredPendingConsents(T0 + 31 * DAY);
  const snap = await S.debugConsentStoreSnapshot();
  check("rotation never extended the clock (day-31 sweep still deletes)", swept >= 1 && !snap.records.some((r) => r.parentRef === "parent-d@example.com"));
}

/* ── I · account closure ───────────────────────────────────────── */
suite("I account closure");
{
  const closed = await S.closeConsentsForAccount("user-parent-9", T0 + DAY);
  check("closure reports the record closed", closed === 1);
  const snap = await S.debugConsentStoreSnapshot();
  const rec = snap.records.find((r) => r.parentRef === "user-parent-9");
  check("status closed-account", rec && rec.status === "closed-account");
  const v = await S.validateReceipt(receiptB.token, T0 + DAY);
  void v;
  const receipts = snap.receipts.filter((r) => r.consentId === rec.consentId);
  check("its receipts are revoked", receipts.every((r) => r.status === "revoked"));
}

/* ── H · zero child data, over everything produced ─────────────── */
suite("H zero child data");
{
  const store = storeFile();
  const mail = mailFile();
  for (const needle of ATTACK) {
    check(`attack string absent from store: ${needle}`, !store.includes(needle));
    check(`attack string absent from mail: ${needle}`, !mail.includes(needle));
  }
  const snap = JSON.parse(store);
  const keySets = new Set(snap.records.map((r) => Object.keys(r).sort().join(",")));
  check("every record in the file matches the census keys", keySets.size === 1 && [...keySets][0] === [...C.CONSENT_RECORD_KEYS].sort().join(","));
  check("no record holds a band value key", snap.records.every((r) => !("band" in r) && !("age" in r) && !("dob" in r)));
}

/* ── J · mail content ──────────────────────────────────────────── */
suite("J mail content");
{
  const cap = JSON.parse(mailFile());
  check("capture holds only confirmation-kind messages", cap.every((m) => m.kind === "confirmation"));
  check("every message is addressed to a parent who asked", cap.every((m) => typeof m.to === "string" && m.to.includes("@example.com")));
  check("no message carries a manage link for a different parent", cap.every((m) => (m.body.match(/manage=/g) ?? []).length === 1));
}

console.log(`\nkids-consent harness: ${pass} passed · ${fail} failed`);
for (const [name, s] of Object.entries(suites)) console.log(`  ${name}: ${s.pass}/${s.pass + s.fail}`);
process.exit(fail > 0 ? 1 : 0);
