// First Seven reviewer surfaces — lib harness (Oct 26, 2026).
// Consent-first gating · lifecycle windows · evidence enforcement ·
// review publication with disclosure · withdrawal handling · the
// bug-note queue. comp.server is stubbed with three armed profiles
// at different lifecycle days; the store is a throwaway dir.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "../node_modules/typescript/lib/typescript.js";

process.env.PD_DEVDB_DIR = mkdtempSync(join(tmpdir(), "pd-reviewer-"));
const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;

const day = 86_400_000;
const now = Date.now();
const mk = (seat, email, userId, daysAgo) => ({
  seat, email, userId, state: "armed",
  createdAt: new Date(now - daysAgo * day).toISOString(),
  activatedAt: new Date(now - daysAgo * day).toISOString(),
  expiresAt: new Date(now + (7 - daysAgo) * day).toISOString(),
  deletedAt: null, deletionVerified: false, grantRecordId: "g", activePersonaId: null,
  personas: [], personasClearedAtDeletion: null,
});
const RECORDS = {
  "mid@example": mk("Test 1", "mid@example", "u-mid", 4),
  "exit@example": mk("Test 2", "exit@example", "u-exit", 6),
  "gone@example": mk("Test 3", "gone@example", "u-gone", 6),
  // F-1 reminder fixtures (Oct 26, 2026): day 5 (before the window),
  // day 6 ×2 (fires / completes first), day 7 (the window's last
  // day), expired (armed 8 days ago, expiry in the past), dormant
  // (never signed on — no clock at all).
  "rem5@example": mk("Test 1", "rem5@example", "u-rem5", 5),
  "rem1@example": mk("Test 2", "rem1@example", "u-rem1", 6),
  "rem2@example": mk("Test 3", "rem2@example", "u-rem2", 6),
  // day 7 built by hand: mk(…, 7) puts expiresAt exactly at "now",
  // which the stub (like the real status read) reads as expired a
  // moment later; a live day-7 comp has its term still running.
  "rem7@example": {
    ...mk("Test 1", "rem7@example", "u-rem7", 7),
    expiresAt: new Date(now + 12 * 3_600_000).toISOString(),
  },
  "expired@example": mk("Test 2", "expired@example", "u-expired", 8),
  "dormant@example": {
    seat: "Test 3", email: "dormant@example", userId: "u-dormant", state: "dormant",
    createdAt: new Date(now - 2 * day).toISOString(), activatedAt: null, expiresAt: null,
    deletedAt: null, deletionVerified: false, grantRecordId: null, activePersonaId: null,
    personas: [], personasClearedAtDeletion: null,
  },
};
const compStub = `
  export const COMP_TERM_DAYS = 7;
  export const COMP_SEATS = ["Test 1", "Test 2", "Test 3"];
  const RECORDS = ${JSON.stringify(RECORDS)};
  export const getCompByEmail = async (email) => RECORDS[email.trim().toLowerCase()] ?? null;
  export const compStatusFor = async (email) => {
    const r = RECORDS[email.trim().toLowerCase()];
    if (!r) return null;
    const state = !r.activatedAt ? "dormant" : (Date.now() > new Date(r.expiresAt).getTime() ? "expired" : "armed");
    return { seat: r.seat, state, activatedAt: r.activatedAt, expiresAt: r.expiresAt, personas: 0 };
  };
`;
const storeStub = `let n = 0; export const newId = (p) => p + "_" + (++n);`;

const R = await import(asUrl(tr("reviewer.server.ts", [
  ['from "./comp.server"', `from "${asUrl(compStub)}"`],
  ['from "./store"', `from "${asUrl(storeStub)}"`],
])));

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };
const err = (r) => r && typeof r === "object" && "error" in r;

// windows as pure functions
check("dayIndex counts whole days from arming", R.dayIndexOf(new Date(now - 4 * day).toISOString()) === 4);
check("window: day0 closed at day 4", R.windowState("day0", 4, false, false) === "closed");
check("window: mid open at day 4", R.windowState("mid", 4, false, false) === "open");
check("window: exit early at day 4", R.windowState("exit", 4, false, false) === "early");
check("window: done beats expiry", R.windowState("exit", 9, true, true) === "done");

// consent first
check("instrument refused before consent", err(await R.submitInstrument("mid@example", "mid", { surfaces: [{ surface: "X", evidence: "y" }], topFriction: "z" })));
check("note refused before consent", err(await R.submitBugNote("mid@example", "Lab", "broke")));
check("consent refused without affirmative agree", err(await R.recordConsent("mid@example", { agree: false, firstName: "Dan", lastInitial: "R", track: "ICC Fire Inspector I", examDate: "Dec 12" })));
const consent = await R.recordConsent("mid@example", { agree: true, firstName: "Dan", lastInitial: "r", track: "ICC Fire Inspector I", examDate: "Dec 12, 2026", department: "" });
check("consent recorded with attribution (initial uppercased, no department)", consent.firstName === "Dan" && consent.lastInitial === "R" && consent.departmentOptIn === null);

// instruments at day 4
check("day0 refused at day 4 (window closed)", err(await R.submitInstrument("mid@example", "day0", { studyMethod: "books", judgeHardest: ["pace"] })));
check("mid refused without evidence", err(await R.submitInstrument("mid@example", "mid", { surfaces: [{ surface: "Timed runs", rating: 2, evidence: "" }], topFriction: "slow" })));
check("mid refused when a marked bug has no report", err(await R.submitInstrument("mid@example", "mid", { surfaces: [{ surface: "Timed runs", rating: 2, evidence: "froze on Q3" }], topFriction: "slow", bugOccurred: true, bugReport: "" })));
const mid = await R.submitInstrument("mid@example", "mid", { surfaces: [{ surface: "Timed runs", rating: 2, evidence: "froze on Q3" }], topFriction: "slow", bugOccurred: true, bugReport: "froze", paceNotes: "index first" });
check("mid accepted with evidence + bug report", !err(mid) && mid.kind === "mid");
check("review refused before exit instrument", err(await R.submitReview("mid@example", "words")));
const note = await R.submitBugNote("mid@example", "Lab", "crossword keyboard trap");
check("bug note queued with REVIEWER subject", !err(note) && note.subject.startsWith("REVIEWER") && note.state === "queued");

// exit-day user: full path to publication
await R.recordConsent("exit@example", { agree: true, firstName: "Pri", lastInitial: "S", track: "NFPA CFI", examDate: "Jan 20, 2027", department: "Example Fire Dept" });
check("exit refused without the trust answer", err(await R.submitInstrument("exit@example", "exit", { journey: [], trustAnswer: "" })));
const exit = await R.submitInstrument("exit@example", "exit", { journey: [{ leg: "Study", rating: 4, note: "" }], wouldPay: false, trustAnswer: "Not yet — the CFI bank felt thin." });
check("exit accepted at day 6", !err(exit));
const review = await R.submitReview("exit@example", "Straight answer: it found my weak domain in one sitting. The CFI bank felt thin.");
check("review publishes on submission", !err(review) && review.body.includes("Straight answer"));
const published = await R.listPublishedReviews();
check("published list carries the review WITH disclosure + opt-in department",
  published.length === 1 && published[0].disclosure === R.REVIEW_DISCLOSURE && published[0].attribution.department === "Example Fire Dept");

// withdrawal: note choice keeps it standing, flagged in furniture data
await R.withdrawConsent("exit@example", "note");
const afterNote = await R.listPublishedReviews();
check("withdrawal (note) keeps the review standing, flagged", afterNote.length === 1 && afterNote[0].withdrawal?.choice === "note");
check("no new review after withdrawal (consent dead)", err(await R.submitReview("exit@example", "second")));

// withdrawal: remove choice clears the public list
await R.recordConsent("gone@example", { agree: true, firstName: "Jo", lastInitial: "K", track: "ICC Fire Inspector I", examDate: "Dec 30, 2026" });
await R.submitInstrument("gone@example", "exit", { journey: [], wouldPay: true, trustAnswer: "Yes — paid for itself in the first timed run." });
await R.submitReview("gone@example", "It is good. That is the whole review.");
check("second review listed before withdrawal", (await R.listPublishedReviews()).length === 2);
await R.withdrawConsent("gone@example", "remove");
const afterRemove = await R.listPublishedReviews();
check("withdrawal (remove) clears the review from the public list", afterRemove.length === 1 && afterRemove[0].attribution.firstName === "Pri");

const queue = await R.listBugNoteQueue();
check("program log queue holds the note", queue.length === 1 && queue[0].surface === "Lab");

// ---- F-1: THE ONE REMINDER (fork (b) mechanics of record; seat
// ruling Oct 26, 2026: BUILD). Fires on the exit instrument's
// incomplete state inside its window — never on review state. ----
const DUE = R.exitReminderDue;
const base = { dayIndex: 6, expired: false, exitDone: false, consentLive: true, alreadyShown: false };
check("F-1 rule: due in the window, exit incomplete", DUE(base) === true);
check("F-1 rule: not due at day 5 (before the window)", DUE({ ...base, dayIndex: 5 }) === false);
check("F-1 rule: not due at day 8 (past the window)", DUE({ ...base, dayIndex: 8 }) === false);
check("F-1 rule: not due when expired", DUE({ ...base, expired: true }) === false);
check("F-1 rule: not due when the exit instrument is done", DUE({ ...base, exitDone: true }) === false);
check("F-1 rule: not due without live consent", DUE({ ...base, consentLive: false }) === false);
check("F-1 rule: not due when already shown (once, ever)", DUE({ ...base, alreadyShown: true }) === false);
check("F-1 rule: not due for a dormant comp (no day 6)", DUE({ ...base, dayIndex: null }) === false);

const reviewerFile = join(process.env.PD_DEVDB_DIR, "reviewer-program.json");
const reminderRowsFor = (uid) => (JSON.parse(readFileSync(reviewerFile, "utf8")).reminders ?? []).filter((r) => r.userId === uid);

// before the window: day 4 (already consented above) and day 5
check("F-1: no reminder at day 4", (await R.reviewerStateFor("mid@example")).exitReminder === null);
await R.recordConsent("rem5@example", { agree: true, firstName: "Sam", lastInitial: "T", track: "ICC Fire Inspector I", examDate: "Feb 2, 2027" });
check("F-1: no reminder at day 5", (await R.reviewerStateFor("rem5@example")).exitReminder === null);

// day 6, exit incomplete: fires exactly once; later serves are "shown"
await R.recordConsent("rem1@example", { agree: true, firstName: "Rue", lastInitial: "M", track: "ICC Fire Inspector II", examDate: "Feb 9, 2027" });
const fire1 = await R.reviewerStateFor("rem1@example");
check("F-1: fires in the window when the exit instrument is incomplete (no review exists)", fire1.exitReminder?.state === "firing");
const fire2 = await R.reviewerStateFor("rem1@example");
check("F-1: second serve does NOT re-fire (state: shown)", fire2.exitReminder?.state === "shown");
const fire3 = await R.reviewerStateFor("rem1@example");
check("F-1: third serve still shown, never firing again", fire3.exitReminder?.state === "shown" && fire3.exitReminder?.shownAt === fire1.exitReminder?.shownAt);
check("F-1: exactly one persisted reminder record for the comp", reminderRowsFor("u-rem1").length === 1);

// exit completed first: never fires — and the review's existence
// changes nothing either way
await R.recordConsent("rem2@example", { agree: true, firstName: "Val", lastInitial: "P", track: "NFPA CFI", examDate: "Feb 16, 2027" });
await R.submitInstrument("rem2@example", "exit", { journey: [], wouldPay: true, trustAnswer: "Yes — the timed runs alone." });
check("F-1: exit instrument complete → no reminder", (await R.reviewerStateFor("rem2@example")).exitReminder === null);
await R.submitReview("rem2@example", "Complete, in every sense that counts.");
check("F-1: review published, exit complete → still no reminder, no record",
  (await R.reviewerStateFor("rem2@example")).exitReminder === null && reminderRowsFor("u-rem2").length === 0);
// the other direction, by fixture: a review on file with the exit
// instrument REMOVED from the store fires identically — the firing
// rule never reads review state
{
  const dbNow = JSON.parse(readFileSync(reviewerFile, "utf8"));
  dbNow.instruments = dbNow.instruments.filter((i) => !(i.userId === "u-rem2" && i.kind === "exit"));
  writeFileSync(reviewerFile, JSON.stringify(dbNow, null, 2), "utf8");
}
check("F-1: review on file + exit incomplete → fires (review state is not an input)",
  (await R.reviewerStateFor("rem2@example")).exitReminder?.state === "firing");

// day 7 — the window's last day — still fires (once)
await R.recordConsent("rem7@example", { agree: true, firstName: "Kit", lastInitial: "D", track: "ICC Fire Inspector I", examDate: "Feb 23, 2027" });
check("F-1: fires on day 7, the window's last day", (await R.reviewerStateFor("rem7@example")).exitReminder?.state === "firing");

// expired and dormant comps never fire
await R.recordConsent("expired@example", { agree: true, firstName: "Ash", lastInitial: "B", track: "ICC Fire Inspector I", examDate: "Mar 2, 2027" });
check("F-1: an expired comp never fires", (await R.reviewerStateFor("expired@example")).exitReminder === null && reminderRowsFor("u-expired").length === 0);
await R.recordConsent("dormant@example", { agree: true, firstName: "Noa", lastInitial: "F", track: "ICC Fire Inspector I", examDate: "Mar 9, 2027" });
check("F-1: a dormant comp never fires (it has no day 6)", (await R.reviewerStateFor("dormant@example")).exitReminder === null && reminderRowsFor("u-dormant").length === 0);

console.log(`\nREVIEWER HARNESS: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
