// Teen Account Model — machinery harness (Nov 1, 2026;
// REBUILT the same day for the RECALIBRATION: the account is
// live at signup, the parent is notified with standing rights —
// the consent-first suites (pending · the act · resends · the
// 30-day un-acted sweep) are retired with the shape they tested).
// Drives the REAL server module (lib/teen-account.server.ts) on
// its dev face against a throwaway PD_DEVDB_DIR, with the
// Supabase seams stubbed to "not configured" and DevFileStore
// replaced by a small in-memory profile double (the teen
// module's only uses of it are getProfile/updateProfile; the
// estate store itself is proven elsewhere). Whole-account
// deletion is INJECTED (the estate's one path is
// lib/account.server.ts deleteOwnAccount) — the harness's
// deleter records its calls, proving the revocation acts call it
// with the right identity; the deletion's own depth is
// account.server's proven machinery, not this model's claim.
// A SECOND server instance runs against a failing mail stub to
// prove the notice-failure record (QA §10 Amendment Note 4).
// Suites:
//   A. censuses + the route whitelist (record keys exactly the
//      core's census · the retired consent actions are refused ·
//      the door drops a birth DAY / phone / school)
//   B. screen routing + conversion math + the kind matrix
//      (notice-failed still teen · revoked ≠ standard · lapse ≠
//      conversion · grant ≠ kind)
//   C. start → notified (kind TEEN immediately — activation at
//      signup · the notification record written whole: parent
//      email · teen email · version · timestamp · delivery
//      state · the parent mail carries the full notice + the
//      manage link, and NO confirm link exists anywhere)
//   D. notice failure (delivery outcome recorded · the failure
//      is census-readable · the account is teen anyway)
//   E. manage from the notice (view · export · the purchase
//      block log rides along)
//   F. revoke by manage (kind suspended · grants fall via the
//      deleter · the manage token burns · notices to BOTH the
//      parent's email and the account email)
//   G. misrepresentation revocation (the misuse ground, same path)
//   H. conversion (the sweep closes the record on the conversion
//      channel · kind reads standard · day mails · the ahead
//      notice fires inside its window and not outside it)
//   I. retention (a closed record deletes at its schedule — the
//      second deletion)
//   J. zero forbidden data + the verbs rule (attack strings and
//      prior-approval phrasing nowhere in the store or the mail
//      capture; no confirm-token machinery exists in the store)
// ANNEX #12 suites (Nov 1, 2026 — the authority conforms; QA's
// §10 six gates are the served set these build-side probes feed):
//   K. action tokens (scope · single-use · expiry — the gate-1
//      probes; the export pair itself runs in E: unverified
//      claim → no export, verified → narrowed export only)
//   L. tutor progress (the minimum-progress definition: keys
//      exactly the census, no content field exists · cost sums
//      keep the meter whole · operational detail expires on its
//      named period, facts remain · deletion purges)
//   M. the incident protocol (suspicion flags + restricts,
//      never deletes · the run in order: suspend → restrict →
//      assess (counts only) → delete with the vendor ledger ·
//      intent-independent · retention on the same schedule)
//   N. the teen's own path (view · export · correct · request
//      deletion) + the self-confirm conversion (token +
//      attestation · parent notice stands · derivation flips)
//   O. grantor-blindness (no credential but the parent's reaches
//      the record · the export/view shapes carry no grantor
//      data · the teen module reads no grant store)
//   P. minimization census hooks (code-level: the Clarity teen
//      gate stands · analytics carries no user identifier ·
//      the Academy's records never leave the device — no fetch
//      exists in the kids components; consent is the only
//      server path and it is the parent's)
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const DIR = mkdtempSync(join(tmpdir(), "teen-acct-"));
const DIR2 = mkdtempSync(join(tmpdir(), "teen-acct-fail-"));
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
const stubStore = asUrl(`
  const profiles = new Map();
  export class DevFileStore {
    async getProfile(id) { const p = profiles.get(id); return p ? { ...p } : null; }
    async updateProfile(id, patch) {
      const cur = profiles.get(id);
      if (!cur) throw new Error("Profile not found.");
      const next = { ...cur, ...patch };
      profiles.set(id, next);
      return { ...next };
    }
  }
  export const __seedProfile = (p) => profiles.set(p.id, { ...p });
  export const __getProfile = (id) => profiles.get(id) ?? null;
`);
const notice = asUrl(tr("teen-account-notice.ts"));
const core = asUrl(tr("teen-account.ts", [['"./teen-account-notice"', `"${notice}"`]]));
const mail = asUrl(
  tr("teen-account-mail.server.ts", [
    ['"./auth.supabase"', `"${stubAuth}"`],
    ['"./teen-account-notice"', `"${notice}"`],
  ]),
);
const progress = asUrl(
  tr("teen-tutor-progress.server.ts", [
    ['"./auth.supabase"', `"${stubAuth}"`],
    ['"./supabase.server"', `"${stubSb}"`],
    ['"./teen-account-notice"', `"${notice}"`],
  ]),
);
const serverWith = (mailUrl) =>
  asUrl(
    tr("teen-account.server.ts", [
      ['"./auth.supabase"', `"${stubAuth}"`],
      ['"./supabase.server"', `"${stubSb}"`],
      ['"./store.server"', `"${stubStore}"`],
      ['"./teen-account"', `"${core}"`],
      ['"./teen-account-notice"', `"${notice}"`],
      ['"./teen-account-mail.server"', `"${mailUrl}"`],
      ['"./teen-tutor-progress.server"', `"${progress}"`],
      ['"./types"', `"${asUrl("export {};")}"`],
    ]),
  );
const S = await import(serverWith(mail));
const P = await import(progress);
/* The failing-mail twin: every send reports NOT delivered, the
   way the production-shaped seam does before the Sitting wires
   the sender — the failure path the census must be able to read. */
const failMail = asUrl(`
  const b = (kind) => (input) => ({ messageId: input.messageId, to: input.to, kind, subject: "", body: "", sentAt: input.nowIso, manageUrl: input.manageUrl });
  export const buildParentNotificationMail = b("parent-notification");
  export const buildTeenOpenMail = b("teen-open");
  export const buildConversionAheadParentMail = b("conversion-ahead-parent");
  export const buildConversionAheadTeenMail = b("conversion-ahead-teen");
  export const buildConversionDayParentMail = b("conversion-day-parent");
  export const buildConversionDayTeenMail = b("conversion-day-teen");
  export const buildRevokedParentMail = b("revoked-parent");
  export const buildRevokedTeenMail = b("revoked-teen");
  export const buildActionTokenParentMail = b("action-token-parent");
  export const buildCloseScheduledParentMail = b("close-scheduled-parent");
  export const buildCloseScheduledTeenMail = b("close-scheduled-teen");
  export const buildCloseCancelledParentMail = b("close-cancelled-parent");
  export const buildCloseCancelledTeenMail = b("close-cancelled-teen");
  export const buildExportNoticeTeenMail = b("export-notice-teen");
  export const buildIncidentOpenParentMail = b("incident-open-parent");
  export const buildIncidentClosedParentMail = b("incident-closed-parent");
  export const buildIncidentClosedTeenMail = b("incident-closed-teen");
  export const buildDeletionRequestedParentMail = b("deletion-requested-parent");
  export const buildSelfConfirmTeenMail = b("self-confirm-teen");
  export const sendTeenMail = async (m) => ({ delivered: false, channel: "no-sender", messageId: m.messageId });
  export const readTeenMailCapture = async () => [];
`);
const S2 = await import(serverWith(failMail));
const C = await import(core);
const N = await import(notice);
const M = await import(mail);
const storeStub = await import(stubStore);

let pass = 0;
let fail = 0;
const check = (name, cond) => {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.log(`FAIL: ${name}`);
  }
};

const T0 = Date.UTC(2026, 10, 1, 12, 0, 0); // Nov 1, 2026
const DAY = 24 * 60 * 60 * 1000;
const BASE = "https://desk.test";

const deletions = [];
const deleter = async (accountId, email) => {
  deletions.push({ accountId, email });
};

/* The export's injected attempts read (the route injects the
   estate's attempts store; the harness injects this double —
   one graded run on the record, in AttemptRecord shape). */
const fakeAttempts = async (accountId) => [
  {
    id: `att-${accountId}`,
    userId: accountId,
    cert: "ff1",
    mode: "practice",
    total: 10,
    correct: 7,
    pct: 70,
    scaledScore: null,
    domainScores: [],
    createdAt: new Date(T0).toISOString(),
  },
];

function seedTeen(id, email) {
  storeStub.__seedProfile({
    id,
    email,
    displayName: "",
    targetCerts: [],
    examDate: null,
    examEditions: {},
    birthMonth: null,
    birthYear: null,
    createdAt: new Date(T0).toISOString(),
    updatedAt: new Date(T0).toISOString(),
  });
}

async function capture() {
  return M.readTeenMailCapture();
}
function tokenFrom(url, param) {
  const u = new URL(url);
  return u.searchParams.get(param);
}

/* ── A. censuses + whitelist ───────────────────────────────────── */
{
  const picked = C.pickTeenInput("start-notification", {
    parentEmail: "p@example.com",
    birthMonth: "3",
    birthYear: "2009",
    birthDay: "14",
    phone: "555-0100",
    school: "Central High",
  });
  check(
    "whitelist keeps parentEmail + birth month/year ONLY (day/phone/school dropped)",
    picked && Object.keys(picked.fields).sort().join(",") === "birthMonth,birthYear,parentEmail",
  );
  check("unknown action refused", C.pickTeenInput("make-adult", {}) === null);
  check("RETIRED action refused: start-consent", C.pickTeenInput("start-consent", {}) === null);
  check("RETIRED action refused: confirm", C.pickTeenInput("confirm", { token: "t" }) === null);
  check("RETIRED action refused: resend", C.pickTeenInput("resend", { token: "t" }) === null);
  check("RETIRED action refused: confirm-preview", C.pickTeenInput("confirm-preview", { token: "t" }) === null);
}

/* ── B. screen + conversion + kind matrix ──────────────────────── */
{
  const now = new Date(Date.UTC(2026, 10, 1)); // Nov 2026
  check("12y11m → under13", C.screenBand(12, 2013, now) === "under13");
  check("13y0m → teen", C.screenBand(11, 2013, now) === "teen");
  check("17y11m → teen", C.screenBand(12, 2008, now) === "teen");
  check("18y0m → adult", C.screenBand(11, 2008, now) === "adult");
  check("born May 2008: not converted May 2026", !C.hasConverted(5, 2008, new Date(Date.UTC(2026, 4, 31))));
  check("born May 2008: converted Jun 1 2026", C.hasConverted(5, 2008, new Date(Date.UTC(2026, 5, 1))));
  const kind = (over) =>
    C.deriveAccountKind({ birthMonth: 5, birthYear: 2009, notificationStatus: "notified", now, ...over });
  check("notified + pre-conversion → teen", kind({}) === "teen");
  check("notice-failed + pre-conversion → teen (access not held back)", kind({ notificationStatus: "notice-failed" }) === "teen");
  check("revoked ≠ standard (suspended)", kind({ notificationStatus: "revoked" }) === "suspended");
  check("closed (other channel) → suspended", kind({ notificationStatus: "closed" }) === "suspended");
  check(
    "closed on conversion → standard",
    kind({ notificationStatus: "closed", revocationChannel: "conversion" }) === "standard",
  );
  check(
    "closed on SELF-CONFIRMED conversion → standard (Annex #12 limb (7))",
    kind({ notificationStatus: "closed", revocationChannel: "self-confirmed-conversion" }) === "standard",
  );
  check(
    "notified + post-conversion → standard",
    C.deriveAccountKind({
      birthMonth: 5,
      birthYear: 2008,
      notificationStatus: "notified",
      now: new Date(Date.UTC(2026, 5, 2)),
    }) === "standard",
  );
  check(
    "no birth data → standard (pre-model estate untouched)",
    C.deriveAccountKind({ birthMonth: null, birthYear: null, notificationStatus: null, now }) === "standard",
  );
  check("invalid month refused", !C.validBirthMonthYear(13, 2010, now));
  check("future birth refused", !C.validBirthMonthYear(1, 2027, now));
}

/* ── C. start → notified, live at once ─────────────────────────── */
seedTeen("teen-1", "cadet@example.com");
{
  const r = await S.startTeenNotification({
    accountId: "teen-1",
    teenEmail: "cadet@example.com",
    parentEmail: "Parent@Example.com",
    birthMonth: 3,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  check("start → notified", r.state === "notified");
  const st = await S.getTeenState("teen-1", new Date(T0));
  check("kind derives TEEN immediately (activation at signup)", st.kind === "teen" && st.notificationStatus === "notified");
  const prof = storeStub.__getProfile("teen-1");
  check("birth stamped on the profile (month+year only)", prof.birthMonth === 3 && prof.birthYear === 2009);
  const snap = await S.debugTeenStoreSnapshot();
  check("exactly one record", snap.records.length === 1);
  const rec = snap.records[0];
  check(
    "record keys == census exactly",
    Object.keys(rec).sort().join(",") === [...C.TEEN_NOTIFICATION_RECORD_KEYS].sort().join(","),
  );
  check("parent email normalized", rec.parentEmail === "parent@example.com");
  check("teen email on the record", rec.teenEmail === "cadet@example.com");
  check("notifiedAt == the signup moment", rec.notifiedAt === new Date(T0).toISOString());
  check("delivery recorded as delivered, no error", rec.deliveryState === "delivered" && rec.deliveryError === null);
  check("notice version of record stamped", rec.noticeVersion === "TEEN-NOTICE-2026-11-01-v3");
  check("manage token stored as hash only", rec.manageTokenHash && rec.manageTokenHash.length === 64);
  check("NO confirm-token machinery on the record", !("confirmTokenHash" in rec) && !("parentAttestedName" in rec) && !("consentedAt" in rec));
  const mail = await capture();
  const pc = mail.find((m) => m.kind === "parent-notification");
  check("parent notification sent to the parent", pc && pc.to === "parent@example.com");
  check("notification carries the manage link", !!pc.manageUrl);
  check("notification carries NO confirm link (no act exists)", pc.confirmUrl === undefined);
  check("notification body carries the FULL notice", pc.body.includes("Exactly what the account holds"));
  check(
    "the notice states the separation in PLI's exact words (notification ≠ authority)",
    pc.body.includes("This notice tells you the account exists. It does not by itself authorize access to the record or closure of the account"),
  );
  check(
    "the notice states raw tutor conversations are NOT kept (limb (3) copy)",
    pc.body.includes("Tutor conversations themselves are not kept"),
  );
  check(
    "the notice nowhere promises tutor history as held data (the narrowed form)",
    !pc.body.includes("tutor history"),
  );
  check(
    "the notice names the operational period (30 days — an unnamed period does not print)",
    pc.body.includes("30 days"),
  );
  check(
    "the notice inscribes the retention basis (limb (9): proof · regulator/dispute · authority chain)",
    pc.body.includes("the proof we would show a regulator") && pc.body.includes("the proof behind any action a parent took"),
  );
  check("teen open mail sent", mail.some((m) => m.kind === "teen-open" && m.to === "cadet@example.com"));
  var manageToken1 = tokenFrom(pc.manageUrl, "key");
}

/* ── D. notice failure — recorded, census-readable, teen anyway ── */
seedTeen("teen-f1", "failcase@example.com");
{
  process.env.PD_DEVDB_DIR = DIR2;
  try {
    const r = await S2.startTeenNotification({
      accountId: "teen-f1",
      teenEmail: "failcase@example.com",
      parentEmail: "fail-parent@example.com",
      birthMonth: 7,
      birthYear: 2009,
      baseUrl: BASE,
      nowMs: T0,
    });
    check("failed delivery → notice-failed", r.state === "notice-failed");
    const snap = await S2.debugTeenStoreSnapshot();
    const rec = snap.records.find((x) => x.accountId === "teen-f1");
    check("the failure is ON the record", rec && rec.status === "notice-failed" && rec.deliveryState === "failed");
    check("the failure's CLASS is recorded (no payload)", rec && rec.deliveryError === "no-sender");
    const failures = await S2.listTeenNoticeFailures();
    check(
      "the failure is census-readable (listTeenNoticeFailures)",
      failures.length === 1 && failures[0].accountId === "teen-f1" && failures[0].parentEmail === "fail-parent@example.com",
    );
    const st = await S2.getTeenState("teen-f1", new Date(T0));
    check("the account is TEEN anyway (a lost notice holds nothing back)", st.kind === "teen");
  } finally {
    process.env.PD_DEVDB_DIR = DIR;
  }
}

/* ── E. manage from the notice: view · the FENCED export · blocks ── */
{
  const view = await S.getTeenManageView(manageToken1, new Date(T0 + 2 * DAY));
  check("manage view resolves from the notice's link", view && view.status === "notified" && view.kind === "teen");
  check("manage view carries the telling (when + version)", view && view.notifiedAt === new Date(T0).toISOString() && view.deliveryState === "delivered");
  check("wrong manage token → null", (await S.getTeenManageView("bogus", new Date(T0))) === null);
  await S.logTeenPurchaseBlock("teen-1", "/pricing", T0 + 2 * DAY);
  // QA §10's FENCED PAIR, first leg: an unverified claim — the
  // manage link alone, or with a bogus token — exports NOTHING.
  const unv = await S.exportTeenRecord(manageToken1, "", fakeAttempts, T0 + 2 * DAY);
  check("FENCED PAIR 1: manage link alone → no export (token-invalid)", unv.state === "token-invalid");
  const bogus = await S.exportTeenRecord(manageToken1, "bogus-token", fakeAttempts, T0 + 2 * DAY);
  check("FENCED PAIR 1b: a bogus action token → no export", bogus.state === "token-invalid");
  const stranger = await S.exportTeenRecord("not-the-manage-token", "whatever", fakeAttempts, T0);
  check("no manage credential → unauthorized (grantor-blindness leg)", stranger.state === "unauthorized");
  // The verification step: the token is ISSUED to the parent's
  // email — the response carries no token; the mail does.
  const issued = await S.issueTeenActionToken({
    manageToken: manageToken1,
    scope: "export",
    baseUrl: BASE,
    nowMs: T0 + 2 * DAY,
  });
  check("token issue → sent (and the result carries no token)", issued.state === "sent" && !("token" in issued));
  const mailE = await capture();
  const tokenMail = mailE.filter((m) => m.kind === "action-token-parent").pop();
  check("the token traveled to the PARENT's email of record", tokenMail && tokenMail.to === "parent@example.com" && !!tokenMail.actionUrl);
  const actToken = tokenFrom(tokenMail.actionUrl, "act");
  // FENCED PAIR, second leg: verified → the NARROWED export only.
  const exp = await S.exportTeenRecord(manageToken1, actToken, fakeAttempts, T0 + 2 * DAY);
  check("FENCED PAIR 2: verified claim → export releases", exp.state === "exported");
  const doc = exp.state === "exported" ? exp.record : null;
  check("export carries the profile data set", doc && doc.account.email === "cadet@example.com" && doc.account.birthMonth === 3);
  check("export carries the notification facts", doc && doc.notification.notificationId && doc.notification.parentEmail === "parent@example.com");
  check(
    "export NEVER carries the manage credential's hash (mechanism ≠ record)",
    doc && !("manageTokenHash" in doc.notification) && !JSON.stringify(doc).includes("manageTokenHash"),
  );
  check("export carries the purchase-block log", doc && doc.purchaseBlocks.length === 1 && doc.purchaseBlocks[0].surface === "/pricing");
  check("export carries the learning record: practice attempts", doc && doc.practiceAttempts.length === 1 && doc.practiceAttempts[0].cert === "ff1");
  check("export carries the learning record: tutor progress (empty here)", doc && Array.isArray(doc.tutorProgress) && doc.tutorProgress.length === 0);
  check(
    "the export's face states the narrowed definition (no raw transcripts exist to export)",
    doc && doc.containsRawTutorTranscripts === false && doc.definition.includes("Raw tutor transcripts are not retained"),
  );
  const mailE2 = await capture();
  check(
    "the TEEN is told the export happened (limb (1): sensitive actions notified)",
    mailE2.some((m) => m.kind === "export-notice-teen" && m.to === "cadet@example.com"),
  );
  // Single-use: the same token never exports twice.
  const replay = await S.exportTeenRecord(manageToken1, actToken, fakeAttempts, T0 + 2 * DAY);
  check("token replay → refused (single-use)", replay.state === "token-invalid");
  const blocks = await S.listTeenPurchaseBlocks("teen-1");
  check("block keys == census", blocks.length === 1 && Object.keys(blocks[0]).sort().join(",") === [...C.TEEN_PURCHASE_BLOCK_KEYS].sort().join(","));
}

/* ── F. the closing SPLIT, exercised as a split (limb (2)) ─────── */
{
  // An unverified close is refused outright.
  const unv = await S.closeTeenAccountByManage(manageToken1, "", T0 + 3 * DAY);
  check("close without the verification token → refused", unv.state === "token-invalid");
  const issued = await S.issueTeenActionToken({
    manageToken: manageToken1,
    scope: "close-account",
    baseUrl: BASE,
    nowMs: T0 + 3 * DAY,
  });
  check("close token issued", issued.state === "sent");
  const mailF0 = await capture();
  const closeToken = tokenFrom(mailF0.filter((m) => m.kind === "action-token-parent").pop().actionUrl, "act");
  // SCOPE discipline: an EXPORT token cannot close (probed with
  // a fresh export token against the close act).
  const issuedExp = await S.issueTeenActionToken({
    manageToken: manageToken1,
    scope: "export",
    baseUrl: BASE,
    nowMs: T0 + 3 * DAY,
  });
  const mailF0b = await capture();
  const exportToken = tokenFrom(mailF0b.filter((m) => m.kind === "action-token-parent").pop().actionUrl, "act");
  check("second issue also sent", issuedExp.state === "sent" && exportToken !== closeToken);
  const wrongScope = await S.closeTeenAccountByManage(manageToken1, exportToken, T0 + 3 * DAY);
  check("an export-scoped token cannot close the account (scope-bound)", wrongScope.state === "token-invalid");
  // FIRST HALF: suspension is immediate; deletion is NOT.
  const before = deletions.length;
  const rv = await S.closeTeenAccountByManage(manageToken1, closeToken, T0 + 3 * DAY);
  check("verified close → closing scheduled", rv.state === "closing-scheduled");
  check(
    "the deletion falls due at the named window (14 days)",
    rv.state === "closing-scheduled" && rv.deletionDueAt === new Date(T0 + 3 * DAY + 14 * DAY).toISOString(),
  );
  check("the account is NOT deleted in the closing act (the split)", deletions.length === before);
  const stF = await S.getTeenState("teen-1", new Date(T0 + 3 * DAY));
  check("kind derives SUSPENDED at once (suspension immediate)", stF.kind === "suspended");
  const viewF = await S.getTeenManageView(manageToken1, new Date(T0 + 3 * DAY));
  check(
    "the manage link SURVIVES the window (it is the cancel credential) and shows the due date",
    viewF && viewF.closingDueAt === new Date(T0 + 3 * DAY + 14 * DAY).toISOString(),
  );
  const mailF1 = await capture();
  check(
    "the scheduled closing is told to BOTH addresses",
    mailF1.some((m) => m.kind === "close-scheduled-parent" && m.to === "parent@example.com") &&
      mailF1.some((m) => m.kind === "close-scheduled-teen" && m.to === "cadet@example.com"),
  );
  check(
    "no deletion notices yet (nothing has been deleted)",
    !mailF1.some((m) => m.kind === "revoked-parent" && m.to === "parent@example.com"),
  );
  // THE CANCEL: inside the window the account returns exactly.
  const cancel = await S.cancelTeenClosingByManage(manageToken1, T0 + 5 * DAY);
  check("cancel inside the window → cancelled", cancel.state === "cancelled");
  const stF2 = await S.getTeenState("teen-1", new Date(T0 + 5 * DAY));
  check("after cancel the account is TEEN again, live", stF2.kind === "teen" && stF2.notificationStatus === "notified");
  const mailF2 = await capture();
  check(
    "the cancellation is told to both addresses",
    mailF2.some((m) => m.kind === "close-cancelled-parent") && mailF2.some((m) => m.kind === "close-cancelled-teen"),
  );
  // SECOND closing, run to execution by the sweep.
  const issued2 = await S.issueTeenActionToken({
    manageToken: manageToken1,
    scope: "close-account",
    baseUrl: BASE,
    nowMs: T0 + 6 * DAY,
  });
  const mailF3 = await capture();
  const closeToken2 = tokenFrom(mailF3.filter((m) => m.kind === "action-token-parent").pop().actionUrl, "act");
  check("re-issue for the second closing", issued2.state === "sent");
  const rv2 = await S.closeTeenAccountByManage(manageToken1, closeToken2, T0 + 6 * DAY);
  check("second verified close → scheduled", rv2.state === "closing-scheduled");
  const sEarly = await S.sweepTeenAccounts(T0 + 6 * DAY + 13 * DAY, deleter);
  check("sweep a day before the window runs: NO deletion", sEarly.closingsExecuted === 0 && deletions.length === before);
  const sDueNoDeleter = await S.sweepTeenAccounts(T0 + 6 * DAY + 14 * DAY);
  check("a deleter-less sweep counts the closing DUE and executes nothing", sDueNoDeleter.closingsDue === 1 && deletions.length === before);
  const sDue = await S.sweepTeenAccounts(T0 + 6 * DAY + 14 * DAY, deleter);
  check("at the window's end the sweep EXECUTES the deletion", sDue.closingsExecuted === 1);
  check(
    "the deletion ran the estate path with the account's identity (grants fall there)",
    deletions.length === before + 1 && deletions[deletions.length - 1].accountId === "teen-1",
  );
  const snap = await S.debugTeenStoreSnapshot();
  const rec = snap.records.find((r) => r.accountId === "teen-1");
  check("record RETAINED as revoked (proof-of-notification)", rec && rec.status === "revoked" && rec.revocationChannel === "email-link");
  check("manage token burned at execution", rec && rec.manageTokenHash === null);
  check("the closing is no longer in flight after execution", rec && rec.closingDueAt === null);
  check("manage view after execution → null", (await S.getTeenManageView(manageToken1, new Date(T0 + 20 * DAY))) === null);
  const mailF4 = await capture();
  check(
    "the executed deletion is told to BOTH addresses",
    mailF4.some((m) => m.kind === "revoked-parent" && m.to === "parent@example.com") &&
      mailF4.some((m) => m.kind === "revoked-teen" && m.to === "cadet@example.com"),
  );
  var revokedAt = T0 + 6 * DAY;
}

/* ── G. misrepresentation revocation ───────────────────────────── */
seedTeen("teen-4", "four@example.com");
{
  await S.startTeenNotification({
    accountId: "teen-4",
    teenEmail: "four@example.com",
    parentEmail: "four-parent@example.com",
    birthMonth: 9,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  const before = deletions.length;
  const rv = await S.revokeTeenForMisrepresentation("teen-4", deleter, T0 + DAY);
  check("misrepresentation revoke → revoked", rv.state === "revoked");
  const snap = await S.debugTeenStoreSnapshot();
  const rec = snap.records.find((r) => r.accountId === "teen-4");
  check("channel stamped misrepresentation", rec && rec.revocationChannel === "misrepresentation");
  check("account deletion called on the same path", deletions.length === before + 1);
  const mail = await capture();
  check(
    "misuse revocation told to both addresses",
    mail.some((m) => m.kind === "revoked-parent" && m.to === "four-parent@example.com") &&
      mail.some((m) => m.kind === "revoked-teen" && m.to === "four@example.com"),
  );
}

/* ── H. conversion ─────────────────────────────────────────────── */
seedTeen("teen-5", "five@example.com");
{
  // Born Dec 2008 → 18 in Dec 2026 → conversion Jan 1, 2027.
  await S.startTeenNotification({
    accountId: "teen-5",
    teenEmail: "five@example.com",
    parentEmail: "five-parent@example.com",
    birthMonth: 12,
    birthYear: 2008,
    baseUrl: BASE,
    nowMs: T0,
  });
  const stTeen = await S.getTeenState("teen-5", new Date(Date.UTC(2026, 11, 15)));
  check("mid-Dec 2026: still teen", stTeen.kind === "teen");
  // 20 days before conversion (Dec 12): outside the firing window.
  const sEarly = await S.sweepTeenAccounts(Date.UTC(2026, 11, 12));
  check("20 days out: no ahead notice yet", sEarly.aheadNoticesSent === 0);
  // 29 days before conversion (Dec 3): inside the 28–30d window.
  const sAhead = await S.sweepTeenAccounts(Date.UTC(2026, 11, 3));
  check("29 days out: the ahead notices fired", sAhead.aheadNoticesSent === 1);
  const mail2 = await capture();
  check(
    "ahead mails landed (parent + teen)",
    mail2.some((m) => m.kind === "conversion-ahead-parent" && m.to === "five-parent@example.com") &&
      mail2.some((m) => m.kind === "conversion-ahead-teen" && m.to === "five@example.com"),
  );
  // On the day: Jan 1, 2027.
  const sDay = await S.sweepTeenAccounts(Date.UTC(2027, 0, 1));
  check("conversion day: the record closed on the conversion channel", sDay.conversionsClosed === 1);
  const snap = await S.debugTeenStoreSnapshot();
  const rec = snap.records.find((r) => r.accountId === "teen-5");
  check("record closed · channel conversion · retained", rec && rec.status === "closed" && rec.revocationChannel === "conversion");
  const stStd = await S.getTeenState("teen-5", new Date(Date.UTC(2027, 0, 1)));
  check("kind reads STANDARD after conversion", stStd.kind === "standard");
  const mail3 = await capture();
  check("conversion-day mails landed", mail3.some((m) => m.kind === "conversion-day-parent") && mail3.some((m) => m.kind === "conversion-day-teen"));
}

/* ── I. retention — the second deletion ────────────────────────── */
{
  const almost = revokedAt + 3 * 365.25 * DAY - DAY;
  await S.sweepTeenAccounts(almost);
  const snapMid = await S.debugTeenStoreSnapshot();
  check(
    "just inside ITS retention: teen-1's revoked record survives (teen-4's, revoked 2 days earlier, has already run its own schedule)",
    snapMid.records.some((r) => r.accountId === "teen-1" && r.status === "revoked"),
  );
  const s2 = await S.sweepTeenAccounts(revokedAt + 3 * 365.25 * DAY + DAY);
  check("past retention: the record itself deletes", s2.recordsRetentionDeleted >= 1);
  const snap = await S.debugTeenStoreSnapshot();
  check("teen-1's record is gone after its schedule", !snap.records.some((r) => r.accountId === "teen-1"));
}

/* ── J. zero forbidden data + the verbs rule ───────────────────── */
{
  const storeRaw = readFileSync(join(DIR, ".devdb-teen-accounts.json"), "utf8");
  const mailRaw = readFileSync(join(DIR, ".devdb-teen-account-mail.json"), "utf8");
  const attacks = ["555-0100", "Central High", "birthDay", "\"day\""];
  for (const a of attacks) {
    check(`attack string absent from store+mail: ${a}`, !storeRaw.includes(a) && !mailRaw.includes(a));
  }
  check("no confirm machinery in the store", !storeRaw.includes("confirmTokenHash") && !storeRaw.includes("consentedAt"));
  check(
    "no prior-approval phrasing in any mail (verbs rule)",
    !mailRaw.includes("parent-approved") && !mailRaw.includes("with a parent's consent") && !mailRaw.includes("parental consent"),
  );
  check("notice version of record", N.TEEN_NOTICE_VERSION === "TEEN-NOTICE-2026-11-01-v3");
  check(
    "the recovery window is ONE number in copy + code (14 days)",
    N.TEEN_CLOSING_RECOVERY_DAYS === 14,
  );
  check(
    "the canonical notice carries the separation sentence verbatim",
    N.teenNoticeCanonicalText().includes(N.TEEN_NOTICE_AUTHORITY_SENTENCE),
  );
}

/* ── K. action tokens — expiry + census (gate-1 probes) ────────── */
seedTeen("teen-2", "two@example.com");
{
  await S.startTeenNotification({
    accountId: "teen-2",
    teenEmail: "two@example.com",
    parentEmail: "two-parent@example.com",
    birthMonth: 4,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  const mailK = await capture();
  const mt2 = tokenFrom(mailK.filter((m) => m.kind === "parent-notification" && m.to === "two-parent@example.com").pop().manageUrl, "key");
  await S.issueTeenActionToken({ manageToken: mt2, scope: "export", baseUrl: BASE, nowMs: T0 });
  const mailK2 = await capture();
  const expiring = tokenFrom(mailK2.filter((m) => m.kind === "action-token-parent" && m.to === "two-parent@example.com").pop().actionUrl, "act");
  const late = await S.exportTeenRecord(mt2, expiring, fakeAttempts, T0 + 16 * 60 * 1000);
  check("an EXPIRED token (16 minutes) → no export", late.state === "token-invalid");
  const inTime = await S.issueTeenActionToken({ manageToken: mt2, scope: "export", baseUrl: BASE, nowMs: T0 });
  const mailK3 = await capture();
  const fresh = tokenFrom(mailK3.filter((m) => m.kind === "action-token-parent" && m.to === "two-parent@example.com").pop().actionUrl, "act");
  const ok = await S.exportTeenRecord(mt2, fresh, fakeAttempts, T0 + 14 * 60 * 1000);
  check("a token inside its 15 minutes redeems", inTime.state === "sent" && ok.state === "exported");
  const snap = await S.debugTeenStoreSnapshot();
  const toks = snap.tokens.filter((t) => t.accountId === "teen-2");
  check("token rows exist for the account", toks.length === 2);
  check(
    "token keys == census exactly (hash only — no plain value field exists)",
    toks.every((t) => Object.keys(t).sort().join(",") === [...C.TEEN_ACTION_TOKEN_KEYS].sort().join(",")),
  );
  check(
    "the ledger shows one used + one expired-unused, hashes 64-hex",
    toks.filter((t) => t.usedAt !== null).length === 1 &&
      toks.every((t) => /^[0-9a-f]{64}$/.test(t.tokenHash)),
  );
  const picked = C.pickTeenInput("request-action-token", { manageToken: "m", scope: "export", actionToken: "x" });
  check(
    "the whitelist for token issue keeps manageToken + scope ONLY",
    picked && Object.keys(picked.fields).sort().join(",") === "manageToken,scope",
  );
}

/* ── L. tutor progress — the minimum-progress definition ───────── */
{
  const row = await P.recordTeenTutorTurn(
    {
      userId: "teen-2",
      conversationId: "conv-1",
      certScope: "ff1",
      questionId: "ff1-001",
      kind: "chat",
      outcome: "answered",
      editionAskServed: true,
      inputTokens: 120,
      outputTokens: 240,
      costMicrocents: 910,
    },
    T0 + DAY,
  );
  check(
    "progress row keys == the minimum-progress census EXACTLY (no content field exists)",
    Object.keys(row).sort().join(",") === [...P.TEEN_TUTOR_PROGRESS_KEYS].sort().join(","),
  );
  check(
    "no field on the row could hold a word of a conversation",
    !("content" in row) && !("message" in row) && !("text" in row) && !("reply" in row),
  );
  await P.recordTeenTutorTurn(
    {
      userId: "teen-2",
      conversationId: "conv-1",
      certScope: "ff1",
      questionId: null,
      kind: "chat",
      outcome: "cap",
      editionAskServed: false,
      inputTokens: null,
      outputTokens: null,
      costMicrocents: 0,
    },
    T0 + 2 * DAY,
  );
  const rows = await P.listTeenTutorProgress("teen-2");
  check("progress lists the turns (item · outcome · when)", rows.length === 2 && rows[0].questionId === "ff1-001" && rows[1].outcome === "cap");
  check("the edition-ask fact reads from progress (FORK-1 marker)", (await P.teenEditionAskServed("teen-2")) === true);
  check("cost sum inside the window is whole", (await P.sumTeenTutorCost(new Date(T0).toISOString(), new Date(T0 + 3 * DAY).toISOString())) === 910);
  check("cost sum outside the window is zero", (await P.sumTeenTutorCost(new Date(T0 + 40 * DAY).toISOString(), new Date(T0 + 50 * DAY).toISOString())) === 0);
  check(
    "cost sum scopes to a user set",
    (await P.sumTeenTutorCost(new Date(T0).toISOString(), new Date(T0 + 3 * DAY).toISOString(), ["teen-2"])) === 910 &&
      (await P.sumTeenTutorCost(new Date(T0).toISOString(), new Date(T0 + 3 * DAY).toISOString(), ["someone-else"])) === 0,
  );
  const stripped = await P.expireTeenTutorOperationalDetail(T0 + 32 * DAY);
  const rowsAfter = await P.listTeenTutorProgress("teen-2");
  check(
    "past 30 days the metering detail drops, the FACTS remain (item · outcome · when)",
    stripped === 1 &&
      rowsAfter[0].costMicrocents === null &&
      rowsAfter[0].inputTokens === null &&
      rowsAfter[0].questionId === "ff1-001" &&
      rowsAfter[0].outcome === "answered",
  );
  const purged = await P.deleteTeenTutorProgressForUser("teen-2");
  check("account deletion purges the progress rows", purged === 2 && (await P.listTeenTutorProgress("teen-2")).length === 0);
}

/* ── M. the incident protocol (limb (4)) ───────────────────────── */
seedTeen("teen-6", "six@example.com");
seedTeen("teen-7", "seven@example.com");
{
  await S.startTeenNotification({
    accountId: "teen-6",
    teenEmail: "six@example.com",
    parentEmail: "six-parent@example.com",
    birthMonth: 8,
    birthYear: 2010,
    baseUrl: BASE,
    nowMs: T0,
  });
  const mailM = await capture();
  const mt6 = tokenFrom(mailM.filter((m) => m.kind === "parent-notification" && m.to === "six-parent@example.com").pop().manageUrl, "key");
  // SUSPICION: flag + restrict, never delete.
  await S.flagTeenForReview("teen-6", "credible-signal", T0 + DAY);
  const frozenIssue = await S.issueTeenActionToken({ manageToken: mt6, scope: "export", baseUrl: BASE, nowMs: T0 + DAY });
  check("suspicion: token issue is RESTRICTED while a flag is open", frozenIssue.state === "frozen");
  const stFlag = await S.getTeenState("teen-6", new Date(T0 + DAY));
  check("suspicion: the account stays LIVE (no suspension, no deletion)", stFlag.kind === "teen");
  check("suspicion: nothing was deleted", !deletions.some((d) => d.accountId === "teen-6"));
  check("the flag clears on review", (await S.clearTeenReviewFlag("teen-6", T0 + DAY)) === true);
  const okIssue = await S.issueTeenActionToken({ manageToken: mt6, scope: "export", baseUrl: BASE, nowMs: T0 + DAY });
  check("after the flag clears, sensitive actions open again", okIssue.state === "sent");
  // KNOWLEDGE: the incident runs.
  const inc = await S.openTeenIncident({
    accountId: "teen-6",
    trigger: "parent-report",
    basis: "under-13",
    nowMs: T0 + 2 * DAY,
  });
  check(
    "the incident opens with steps 1+2 stamped in the opening act (suspend + restrict)",
    inc.collectionSuspendedAt === new Date(T0 + 2 * DAY).toISOString() && inc.restrictedAt === inc.collectionSuspendedAt,
  );
  const stInc = await S.getTeenState("teen-6", new Date(T0 + 2 * DAY));
  check("an open incident SUSPENDS the kind (collection stops)", stInc.kind === "suspended" && stInc.incidentOpen === true);
  const frozenExport = await S.exportTeenRecord(mt6, "anything", fakeAttempts, T0 + 2 * DAY);
  check("an open incident FREEZES the parent's export", frozenExport.state === "frozen");
  const viewInc = await S.getTeenManageView(mt6, new Date(T0 + 2 * DAY));
  check("the manage view shows the review in neutral terms", viewInc && viewInc.incidentOpen === true);
  const mailM2 = await capture();
  check(
    "the parent's channel is told a review is open",
    mailM2.some((m) => m.kind === "incident-open-parent" && m.to === "six-parent@example.com"),
  );
  // ORDER: deletion before assessment refuses.
  const early = await S.executeTeenIncidentDeletion(inc.incidentId, deleter, T0 + 2 * DAY);
  check("the run's order is enforced: no deletion before ASSESS", early.state === "not-assessed" && !deletions.some((d) => d.accountId === "teen-6"));
  const assessed = await S.assessTeenIncident(inc.incidentId, fakeAttempts, T0 + 2 * DAY);
  check(
    "ASSESS writes counts only (notification held · blocks · progress · attempts)",
    assessed && assessed.assessment && assessed.assessment.notificationRecordHeld === true && assessed.assessment.practiceAttempts === 1,
  );
  check(
    "the incident record keys == census (no free-text field exists on it)",
    Object.keys(assessed).sort().join(",") === [...C.TEEN_INCIDENT_RECORD_KEYS].sort().join(","),
  );
  const beforeM = deletions.length;
  const del = await S.executeTeenIncidentDeletion(inc.incidentId, deleter, T0 + 3 * DAY);
  check("DELETE runs the estate path (the account + its data)", del.state === "deleted" && deletions.length === beforeM + 1 && deletions[deletions.length - 1].accountId === "teen-6");
  const snapM = await S.debugTeenStoreSnapshot();
  const closed = snapM.incidents.find((i) => i.accountId === "teen-6");
  check(
    "the vendor ledger rode the same act (tutor + email requested · analytics not-applicable by construction)",
    closed &&
      closed.vendorDeletions.find((v) => v.vendor === "tutor-provider").confirmation === "requested" &&
      closed.vendorDeletions.find((v) => v.vendor === "email-provider").confirmation === "requested" &&
      closed.vendorDeletions.find((v) => v.vendor === "analytics").confirmation === "not-applicable",
  );
  check("the closure names the lawful re-entry (Academy, device-only)", closed && closed.reentryPath === "academy-device-only" && closed.status === "closed");
  check(
    "a vendor confirmation lands against the incident",
    (await S.recordTeenVendorConfirmation(inc.incidentId, "tutor-provider", T0 + 4 * DAY)) === true,
  );
  const mailM3 = await capture();
  check(
    "closure notices state the path, to both addresses",
    mailM3.some((m) => m.kind === "incident-closed-parent" && m.to === "six-parent@example.com" && m.body.includes("Junior Fire Academy")) &&
      mailM3.some((m) => m.kind === "incident-closed-teen" && m.to === "six@example.com"),
  );
  // A misrepresentation incident on a second account: same data
  // response (intent changes re-entry only).
  await S.startTeenNotification({
    accountId: "teen-7",
    teenEmail: "seven@example.com",
    parentEmail: "seven-parent@example.com",
    birthMonth: 2,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  const inc7 = await S.openTeenIncident({
    accountId: "teen-7",
    trigger: "holder-statement",
    basis: "misrepresentation",
    nowMs: T0 + DAY,
  });
  await S.assessTeenIncident(inc7.incidentId, fakeAttempts, T0 + DAY);
  const del7 = await S.executeTeenIncidentDeletion(inc7.incidentId, deleter, T0 + DAY);
  const snapM2 = await S.debugTeenStoreSnapshot();
  const closed7 = snapM2.incidents.find((i) => i.accountId === "teen-7");
  check(
    "misrepresentation deletes ALIKE (intent changes re-entry only: fresh truthful signup)",
    del7.state === "deleted" && closed7 && closed7.reentryPath === "fresh-truthful-signup",
  );
  // Retention: a closed incident deletes on the notification schedule.
  const sRet = await S.sweepTeenAccounts(T0 + 3 * DAY + 3 * 365.25 * DAY + DAY, deleter);
  const snapM3 = await S.debugTeenStoreSnapshot();
  check(
    "the closed incident record deletes at its schedule",
    sRet.incidentsRetentionDeleted >= 1 && !snapM3.incidents.some((i) => i.accountId === "teen-6"),
  );
}

/* ── N. the teen's own path + self-confirm (limbs (6) + (7)) ───── */
seedTeen("teen-8", "eight@example.com");
{
  await S.startTeenNotification({
    accountId: "teen-8",
    teenEmail: "eight@example.com",
    parentEmail: "eight-parent@example.com",
    birthMonth: 6,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  const view = await S.getTeenSelfView("teen-8", new Date(T0 + DAY));
  check(
    "self VIEW: the teen sees their own facts (incl. who was told)",
    view && view.email === "eight@example.com" && view.parentEmail === "eight-parent@example.com" && view.kind === "teen",
  );
  const selfExp = await S.exportTeenSelfRecord("teen-8", fakeAttempts, T0 + DAY);
  check(
    "self EXPORT: the same narrowed document (no transcripts, attempts ride)",
    selfExp.state === "exported" && selfExp.record.containsRawTutorTranscripts === false && selfExp.record.practiceAttempts.length === 1,
  );
  const corr = await S.correctTeenDisplayName("teen-8", "Cadet Eight", T0 + DAY);
  check("self CORRECT: the display name is the teen's to change", corr.state === "corrected" && storeStub.__getProfile("teen-8").displayName === "Cadet Eight");
  const req = await S.requestTeenSelfDeletion("teen-8", T0 + DAY);
  const mailN = await capture();
  check(
    "self REQUEST-DELETION: recorded + the parent is told",
    req.state === "requested" && mailN.some((m) => m.kind === "deletion-requested-parent" && m.to === "eight-parent@example.com"),
  );
  const req2 = await S.requestTeenSelfDeletion("teen-8", T0 + DAY);
  check("a second request while one stands is the same request", req2.state === "already-open");
  // SELF-CONFIRM: born Jun 2009 → automatic conversion Jul 1,
  // 2027; the holder attests ahead of it.
  const scReq = await S.requestTeenSelfConfirm("teen-8", BASE, T0 + 2 * DAY);
  const mailN2 = await capture();
  const scMail = mailN2.filter((m) => m.kind === "self-confirm-teen" && m.to === "eight@example.com").pop();
  check("self-confirm token is sent to the ACCOUNT's own email", scReq.state === "sent" && !!scMail && !!scMail.actionUrl);
  const scToken = tokenFrom(scMail.actionUrl, "sc");
  const noAttest = await S.confirmTeenSelfConversion("teen-8", scToken, "", T0 + 2 * DAY);
  check("no attestation → no conversion (the statement IS the act)", noAttest.state === "attestation-required");
  const stPre = await S.getTeenState("teen-8", new Date(T0 + 2 * DAY));
  check("still teen before the attestation", stPre.kind === "teen");
  const conv = await S.confirmTeenSelfConversion("teen-8", scToken, "i-am-18-or-older", T0 + 2 * DAY);
  check("token + attestation → CONVERTED ahead of the conservative date", conv.state === "converted");
  const stPost = await S.getTeenState("teen-8", new Date(T0 + 2 * DAY));
  check("the kind derives STANDARD from the self-confirmed closure", stPost.kind === "standard");
  const snapN = await S.debugTeenStoreSnapshot();
  const recN = snapN.records.find((r) => r.accountId === "teen-8");
  check("the record closed on the self-confirmed channel", recN && recN.status === "closed" && recN.revocationChannel === "self-confirmed-conversion");
  const mailN3 = await capture();
  check(
    "the PARENT NOTICE of conversion stands (conversion-day mails to both)",
    mailN3.some((m) => m.kind === "conversion-day-parent" && m.to === "eight-parent@example.com") &&
      mailN3.some((m) => m.kind === "conversion-day-teen" && m.to === "eight@example.com"),
  );
  const replay = await S.confirmTeenSelfConversion("teen-8", scToken, "i-am-18-or-older", T0 + 2 * DAY);
  check("the spent token converts nothing twice", replay.state !== "converted");
}

/* ── O. grantor-blindness (limb (5)) ───────────────────────────── */
{
  // A grantor's credential is a purchase, not an authority: no
  // token a grantor could hold reaches the record (only the
  // parent's manage credential + a fresh action token do).
  const snap = await S.debugTeenStoreSnapshot();
  const rec8 = snap.records.find((r) => r.accountId === "teen-8");
  check("the record of a converted account still answers only to its own credential", rec8 && rec8.manageTokenHash === null);
  const doc = await S.exportTeenSelfRecord("teen-8", fakeAttempts, T0 + 3 * DAY);
  check("a standard (converted) account's teen self-export is closed", doc.state === "not-teen");
  const teen2doc = await S.exportTeenRecord("grantor-has-no-credential", "grantor-token", fakeAttempts, T0);
  check("a grantor-shaped credential pair reaches NO export", teen2doc.state === "unauthorized");
  const src = readFileSync(join(W, "lib", "teen-account.server.ts"), "utf8");
  check(
    "the teen module reads NO grant/entitlement store (a purchase confers no authority in machinery)",
    !src.includes("ops_grants") && !src.includes("from \"./entitlements"),
  );
  seedTeen("teen-9", "nine@example.com");
  await S.startTeenNotification({
    accountId: "teen-9",
    teenEmail: "nine@example.com",
    parentEmail: "nine-parent@example.com",
    birthMonth: 5,
    birthYear: 2009,
    baseUrl: BASE,
    nowMs: T0,
  });
  const expDoc = JSON.stringify((await S.exportTeenSelfRecord("teen-9", fakeAttempts, T0 + DAY)).record ?? {});
  check(
    "the export document carries no grantor/sponsor fields (a sponsor sees no teen data)",
    expDoc.length > 2 &&
      !expDoc.includes("grantor") &&
      !expDoc.includes("grantedBy") &&
      !expDoc.includes("sponsor"),
  );
  check(
    "the export document's top-level shape is exactly the narrowed definition",
    Object.keys((await S.exportTeenSelfRecord("teen-9", fakeAttempts, T0 + DAY)).record).sort().join(",") ===
      "account,containsRawTutorTranscripts,definition,exportedAt,notification,practiceAttempts,purchaseBlocks,tutorProgress",
  );
}

/* ── P. minimization census hooks (limb (8), build-side) ───────── */
{
  const layout = readFileSync(join(W, "app", "layout.tsx"), "utf8");
  check(
    "Clarity stands down on teen sessions BY CONSTRUCTION (kind read server-side, loader gated)",
    layout.includes("teenSession") && layout.includes('"teen", "suspended"'),
  );
  const clarityLoader = readFileSync(join(W, "components", "ClarityLoader.tsx"), "utf8");
  check("the Clarity loader takes the teenSession stand-down", clarityLoader.includes("teenSession"));
  const analytics = readFileSync(join(W, "lib", "analytics.ts"), "utf8");
  check(
    "product analytics emits no user identifier (aggregate only)",
    !analytics.includes("userId") && !analytics.includes("email"),
  );
  const service = readFileSync(join(W, "lib", "tutor", "service.ts"), "utf8");
  check(
    "the tutor service diverts teen writes to progress (the funnel is in the code)",
    service.includes("logTeenProgress") && service.includes('rt.access.kind === "teen"'),
  );
  // The Academy device-only claim, technically: the kids
  // components contain NO network call at all — progress lives
  // in localStorage; the only fetch in the kids estate is the
  // PARENT's consent flow, which carries the parent's act, not
  // the child's record.
  const { readdirSync } = await import("node:fs");
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );
  const kidsFiles = [
    ...walk(join(W, "components", "kids")),
    ...walk(join(W, "app", "kids-corner")),
    ...walk(join(W, "app", "junior-fire-academy")),
  ].filter((f) => /\.(tsx|ts)$/.test(f));
  const fetchers = kidsFiles.filter((f) => readFileSync(f, "utf8").includes("fetch("));
  check(
    "ACADEMY DEVICE-ONLY: no kids component or Academy page makes a network call",
    fetchers.length === 0,
  );
  const passport = readFileSync(join(W, "components", "kids", "PassportBook.tsx"), "utf8");
  check("Academy progress is device storage (localStorage), as claimed", passport.includes("localStorage"));
  const consentFlow = readFileSync(join(W, "components", "kids-consent", "ConsentFlow.tsx"), "utf8");
  check(
    "the one kids-estate fetch is the PARENT's consent flow (parent data, not the child's record)",
    consentFlow.includes("/api/kids-consent"),
  );
}

console.log(`teen-account-harness: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
