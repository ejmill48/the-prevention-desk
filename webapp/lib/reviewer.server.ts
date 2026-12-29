import { promises as fs } from "node:fs";
import path from "node:path";
import { getCompByEmail, compStatusFor, type CompSeat } from "./comp.server";
import { newId } from "./store";

/**
 * The First Seven — reviewer surfaces data layer (Comp Review Program
 * proposal §3 + §5; tester-surfaces build, Oct 26, 2026). DEV face,
 * like lib/comp.server.ts: a JSON store beside the devdb. The
 * production face is migration 0040 (STAGED) behind the sitting's
 * Phase I step, exactly as the comp mechanic itself.
 *
 * The law this module enforces, from the proposal:
 *  - CONSENT FIRST. Nothing — no instrument, no review, no bug note —
 *    is accepted before the tester's separate written consent is on
 *    file (§3: "Nothing from a tester prints before their consent is
 *    on file"). Consent is revocable; withdrawal stops future use
 *    immediately and the tester chooses, for an already-published
 *    review, removal or a dated withdrawal note.
 *  - NO SENTIMENT CONDITIONING, EVER. A review publishes whole on
 *    submission — the Desk never sees it first, never edits it. Any
 *    words the surface shows inside quotation are the tester's exact
 *    words.
 *  - DISCLOSURE TRAVELS WITH THE WORDS. Every published review
 *    carries REVIEW_DISCLOSURE in its furniture (rendered by the
 *    surface from this record — it cannot be cropped away from the
 *    words because it is part of the artifact's own record).
 *  - Instruments key to the lifecycle: day 0 intake · day 3–4
 *    midpoint · day 6–7 exit, the day counted from ARMING (the
 *    comp record's activatedAt), and everything closes at expiry.
 *  - THE ONE REMINDER (fork (b) completion mechanics of record;
 *    F-1, built Oct 26, 2026 on Eric's seat ruling — build, not
 *    waive, not defer): exactly ONE in-product nudge per comp,
 *    fired by reviewerStateFor the first time the desk is served
 *    inside the exit window while the exit instrument is still
 *    incomplete. Its firing rule (exitReminderDue) reads ONLY the
 *    exit instrument's state — never the review's: the review is
 *    the ask the desk header already carries, and the reminder
 *    neither reads, implies, nor leverages review state. The
 *    shown stamp persists per user in this store (one row, ever),
 *    so a second visit, a later day, and a reminded-then-expired
 *    comp never re-fire. A dormant comp has no day 6 and can
 *    never fire. Production shape: the reviewer_reminders table
 *    in migration 0040 (staged; its primary key is the insert-once
 *    guarantee the production seam relies on).
 */

export const REVIEW_DISCLOSURE = "Received 7 days of free access for this review";
export const CONSENT_TERMS_VERSION = "first-seven-consent-2026-10-26";
export const BUG_NOTE_SUBJECT = "REVIEWER — bug / friction note";

export type InstrumentKind = "day0" | "mid" | "exit";
export const INSTRUMENT_WINDOWS: Record<InstrumentKind, { from: number; to: number; label: string }> = {
  day0: { from: 0, to: 2, label: "Day 0 — intake" },
  mid: { from: 3, to: 4, label: "Day 3–4 — midpoint" },
  exit: { from: 6, to: 7, label: "Day 6–7 — exit + review" },
};

export interface ReviewerConsent {
  userId: string;
  seat: CompSeat;
  agreedAt: string;
  termsVersion: string;
  firstName: string;
  lastInitial: string;
  track: string;
  examDate: string;
  departmentOptIn: string | null;
  withdrawnAt: string | null;
}

export interface InstrumentRecord {
  userId: string;
  seat: CompSeat;
  kind: InstrumentKind;
  payload: Record<string, unknown>;
  submittedAt: string;
}

export interface PublishedReview {
  id: string;
  userId: string;
  seat: CompSeat;
  body: string;
  attribution: { firstName: string; lastInitial: string; track: string; examDate: string; department: string | null };
  disclosure: string;
  publishedAt: string;
  /** Consent-withdrawal handling (§3): "removed" leaves the public
   *  list; "noted" stays with a dated withdrawal line in furniture. */
  withdrawal: { at: string; choice: "remove" | "note" } | null;
}

export interface BugNote {
  id: string;
  userId: string;
  seat: CompSeat;
  subject: string;
  surface: string;
  body: string;
  createdAt: string;
  state: "queued";
}

/** The ONE reminder's shown stamp (F-1): one row per user, ever.
 *  Its existence is the whole state — written at the firing serve,
 *  never removed, so the nudge can never repeat. */
export interface ExitReminderRecord {
  userId: string;
  seat: CompSeat;
  shownAt: string;
}

interface ReviewerDb {
  consents: ReviewerConsent[];
  instruments: InstrumentRecord[];
  reviews: PublishedReview[];
  notes: BugNote[];
  reminders: ExitReminderRecord[];
}

function reviewerFile(): string {
  return path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), "reviewer-program.json");
}

async function loadDb(): Promise<ReviewerDb> {
  try {
    const parsed = JSON.parse(await fs.readFile(reviewerFile(), "utf8")) as Partial<ReviewerDb>;
    return {
      consents: Array.isArray(parsed.consents) ? parsed.consents : [],
      instruments: Array.isArray(parsed.instruments) ? parsed.instruments : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
    };
  } catch {
    return { consents: [], instruments: [], reviews: [], notes: [], reminders: [] };
  }
}

async function saveDb(db: ReviewerDb): Promise<void> {
  await fs.mkdir(path.dirname(reviewerFile()), { recursive: true });
  await fs.writeFile(reviewerFile(), JSON.stringify(db, null, 2), "utf8");
}

/** Whole days since arming (the lifecycle clock). Null pre-arming. */
export function dayIndexOf(activatedAt: string | null, now = new Date()): number | null {
  if (!activatedAt) return null;
  const ms = now.getTime() - new Date(activatedAt).getTime();
  if (ms < 0) return 0;
  return Math.floor(ms / 86_400_000);
}

export type WindowState = "done" | "open" | "early" | "closed";

export function windowState(
  kind: InstrumentKind,
  dayIndex: number | null,
  expired: boolean,
  done: boolean,
): WindowState {
  if (done) return "done";
  if (dayIndex === null || expired) return "closed";
  const w = INSTRUMENT_WINDOWS[kind];
  if (dayIndex < w.from) return "early";
  if (dayIndex > w.to) return "closed";
  return "open";
}

/** The ONE reminder's firing rule (F-1) — pure, so the harness
 *  pins it directly. Fires only inside the exit window, only
 *  while the exit instrument is incomplete, only for an armed
 *  comp with live consent, and only if it has never fired.
 *  Review state is deliberately NOT an input: the reminder never
 *  reads it, so it fires identically whether or not a review
 *  exists. A dormant comp (dayIndex null) can never fire. */
export function exitReminderDue(input: {
  dayIndex: number | null;
  expired: boolean;
  exitDone: boolean;
  consentLive: boolean;
  alreadyShown: boolean;
}): boolean {
  if (input.alreadyShown || input.exitDone || !input.consentLive) return false;
  if (input.dayIndex === null || input.expired) return false;
  const w = INSTRUMENT_WINDOWS.exit;
  return input.dayIndex >= w.from && input.dayIndex <= w.to;
}

export interface ReviewerState {
  seat: CompSeat;
  lifecycle: "dormant" | "armed" | "expired" | "deleted";
  dayIndex: number | null;
  expiresAt: string | null;
  consent: ReviewerConsent | null;
  instruments: Record<InstrumentKind, { state: WindowState; submittedAt: string | null }>;
  myReview: PublishedReview | null;
  notesCount: number;
  /** "firing" = THIS serve is the one reminder — the desk renders
   *  the nudge. "shown" = it fired on an earlier serve and never
   *  renders again. null = not (or never) due. */
  exitReminder: { state: "firing" | "shown"; shownAt: string } | null;
}

export async function reviewerStateFor(email: string): Promise<ReviewerState | null> {
  const record = await getCompByEmail(email);
  if (!record) return null;
  const status = await compStatusFor(email);
  const lifecycle = status?.state ?? record.state;
  const dayIndex = dayIndexOf(record.activatedAt);
  const expired = lifecycle === "expired" || lifecycle === "deleted";
  const db = await loadDb();
  const consent = db.consents.find((c) => c.userId === record.userId && !c.withdrawnAt) ??
    db.consents.find((c) => c.userId === record.userId) ?? null;
  const instruments = {} as ReviewerState["instruments"];
  for (const kind of Object.keys(INSTRUMENT_WINDOWS) as InstrumentKind[]) {
    const rec = db.instruments.find((i) => i.userId === record.userId && i.kind === kind);
    instruments[kind] = {
      state: windowState(kind, dayIndex, expired, Boolean(rec)),
      submittedAt: rec?.submittedAt ?? null,
    };
  }
  // THE ONE REMINDER (F-1): the first desk serve inside the exit
  // window with the exit instrument incomplete IS the firing —
  // the shown stamp is persisted before this state returns, so
  // no later serve can fire it again.
  let exitReminder: ReviewerState["exitReminder"] = null;
  if (record.userId) {
    const userId = record.userId;
    const prior = db.reminders.find((r) => r.userId === userId) ?? null;
    if (prior) {
      exitReminder = { state: "shown", shownAt: prior.shownAt };
    } else if (
      exitReminderDue({
        dayIndex,
        expired,
        exitDone: Boolean(db.instruments.find((i) => i.userId === userId && i.kind === "exit")),
        consentLive: Boolean(consent && !consent.withdrawnAt),
        alreadyShown: false,
      })
    ) {
      const shown: ExitReminderRecord = { userId, seat: record.seat, shownAt: new Date().toISOString() };
      db.reminders.push(shown);
      await saveDb(db);
      exitReminder = { state: "firing", shownAt: shown.shownAt };
    }
  }
  return {
    seat: record.seat,
    lifecycle,
    dayIndex,
    expiresAt: record.expiresAt,
    consent,
    instruments,
    myReview: db.reviews.find((r) => r.userId === record.userId) ?? null,
    notesCount: db.notes.filter((n) => n.userId === record.userId).length,
    exitReminder,
  };
}

function str(v: unknown, max = 4000): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Record the separate written consent (§3). Refused unless the
 *  tester affirmatively agrees and names their attribution. */
export async function recordConsent(
  email: string,
  input: Record<string, unknown>,
): Promise<ReviewerConsent | { error: string }> {
  const record = await getCompByEmail(email);
  if (!record || !record.userId) return { error: "not a comp profile" };
  if (input.agree !== true) return { error: "consent requires an affirmative agreement" };
  const firstName = str(input.firstName, 60);
  const lastInitial = str(input.lastInitial, 2).toUpperCase();
  const track = str(input.track, 120);
  const examDate = str(input.examDate, 20);
  if (!firstName || !lastInitial || !track || !examDate) {
    return { error: "first name, last initial, track, and exam date are all required" };
  }
  const db = await loadDb();
  const existing = db.consents.find((c) => c.userId === record.userId && !c.withdrawnAt);
  if (existing) return existing;
  const consent: ReviewerConsent = {
    userId: record.userId,
    seat: record.seat,
    agreedAt: new Date().toISOString(),
    termsVersion: CONSENT_TERMS_VERSION,
    firstName,
    lastInitial,
    track,
    examDate,
    departmentOptIn: str(input.department, 120) || null,
    withdrawnAt: null,
  };
  db.consents.push(consent);
  await saveDb(db);
  return consent;
}

/** Withdraw consent: stops all future use at once. For a published
 *  review the tester picks removal or a dated note (§3). */
export async function withdrawConsent(
  email: string,
  choice: "remove" | "note",
): Promise<boolean> {
  const record = await getCompByEmail(email);
  if (!record || !record.userId) return false;
  const db = await loadDb();
  const consent = db.consents.find((c) => c.userId === record.userId && !c.withdrawnAt);
  if (!consent) return false;
  const at = new Date().toISOString();
  consent.withdrawnAt = at;
  for (const r of db.reviews) {
    if (r.userId === record.userId) r.withdrawal = { at, choice };
  }
  await saveDb(db);
  return true;
}

async function activeConsent(db: ReviewerDb, userId: string): Promise<ReviewerConsent | null> {
  return db.consents.find((c) => c.userId === userId && !c.withdrawnAt) ?? null;
}

/** Submit an instrument. Consent first; the lifecycle window binds;
 *  per-kind required fields are enforced here, not just in the UI. */
export async function submitInstrument(
  email: string,
  kind: InstrumentKind,
  payload: Record<string, unknown>,
): Promise<InstrumentRecord | { error: string }> {
  const record = await getCompByEmail(email);
  if (!record || !record.userId) return { error: "not a comp profile" };
  const db = await loadDb();
  if (!(await activeConsent(db, record.userId))) return { error: "consent first" };
  const state = await reviewerStateFor(email);
  const w = state?.instruments[kind];
  if (!w || (w.state !== "open" && w.state !== "done")) {
    return { error: `the ${INSTRUMENT_WINDOWS[kind].label} instrument is not open now` };
  }
  if (kind === "day0") {
    if (!str(payload.studyMethod, 2000) || !Array.isArray(payload.judgeHardest) || payload.judgeHardest.filter((x) => str(x, 500)).length < 1) {
      return { error: "day 0 needs your current study method and at least one thing you expect to judge hardest" };
    }
  }
  if (kind === "mid") {
    const surfaces = Array.isArray(payload.surfaces) ? payload.surfaces : [];
    const valid = surfaces.filter(
      (s) => s && typeof s === "object" && str((s as Record<string, unknown>).surface, 120) && str((s as Record<string, unknown>).evidence, 2000),
    );
    if (valid.length < 1 || !str(payload.topFriction, 2000)) {
      return { error: "midpoint needs at least one surface rating WITH its evidence (the screen / question / moment), and your top friction" };
    }
    if (payload.bugOccurred === true && !str(payload.bugReport, 2000)) {
      return { error: "you marked a bug or breakage — its report is required" };
    }
  }
  if (kind === "exit") {
    if (!str(payload.trustAnswer, 4000)) {
      return { error: "the exit instrument needs your answer to the trust question" };
    }
  }
  const rec: InstrumentRecord = {
    userId: record.userId,
    seat: record.seat,
    kind,
    payload,
    submittedAt: new Date().toISOString(),
  };
  db.instruments = [...db.instruments.filter((i) => !(i.userId === record.userId && i.kind === kind)), rec];
  await saveDb(db);
  return rec;
}

/** Publish the tester's review — whole, on submission, unedited.
 *  Requires the exit instrument first (§5's order) and live consent.
 *  One review per tester; a resubmission replaces their own words
 *  with their own newer words, stamped anew. */
export async function submitReview(
  email: string,
  bodyText: string,
): Promise<PublishedReview | { error: string }> {
  const record = await getCompByEmail(email);
  if (!record || !record.userId) return { error: "not a comp profile" };
  const body = str(bodyText, 8000);
  if (!body) return { error: "the review is empty" };
  const db = await loadDb();
  const consent = await activeConsent(db, record.userId);
  if (!consent) return { error: "consent first" };
  if (!db.instruments.some((i) => i.userId === record.userId && i.kind === "exit")) {
    return { error: "the exit instrument comes first — the review is its second half" };
  }
  const review: PublishedReview = {
    id: newId("review"),
    userId: record.userId,
    seat: record.seat,
    body,
    attribution: {
      firstName: consent.firstName,
      lastInitial: consent.lastInitial,
      track: consent.track,
      examDate: consent.examDate,
      department: consent.departmentOptIn,
    },
    disclosure: REVIEW_DISCLOSURE,
    publishedAt: new Date().toISOString(),
    withdrawal: null,
  };
  db.reviews = [...db.reviews.filter((r) => r.userId !== record.userId), review];
  await saveDb(db);
  return review;
}

/** The standing bug channel: an in-app note into the program log
 *  queue, REVIEWER subject (§5). Consent first (charge order). */
export async function submitBugNote(
  email: string,
  surface: string,
  bodyText: string,
): Promise<BugNote | { error: string }> {
  const record = await getCompByEmail(email);
  if (!record || !record.userId) return { error: "not a comp profile" };
  const body = str(bodyText, 4000);
  if (!body) return { error: "the note is empty" };
  const db = await loadDb();
  if (!(await activeConsent(db, record.userId))) return { error: "consent first" };
  const note: BugNote = {
    id: newId("note"),
    userId: record.userId,
    seat: record.seat,
    subject: BUG_NOTE_SUBJECT,
    surface: str(surface, 200),
    body,
    createdAt: new Date().toISOString(),
    state: "queued",
  };
  db.notes.push(note);
  await saveDb(db);
  return note;
}

/** The public surface's read: published reviews, whole, in publish
 *  order — removed-on-withdrawal ones leave the list entirely. */
export async function listPublishedReviews(): Promise<PublishedReview[]> {
  const db = await loadDb();
  return db.reviews
    .filter((r) => r.withdrawal?.choice !== "remove")
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
}

/** The operator's program-log queue read (bug notes, all seats). */
export async function listBugNoteQueue(): Promise<BugNote[]> {
  const db = await loadDb();
  return [...db.notes].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
