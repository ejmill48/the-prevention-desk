// Diagnostic Interval Rule — FIX-3 harness (Oct 26, 2026).
// Eric's ruling: "The sprint ends when final test is done or 14 days."
// Proves on the REAL submit path (lib/diagnostic.server.ts, dev face),
// the REAL end-state derivation (lib/diagnostic.ts sprintEndState —
// the exact function the state route composes), and the REAL cohort
// aggregate + reader (lib/cohort-aggregate.ts / .server.ts):
//   · early completion (Day 3) ends the sprint, delta over the
//     ACTUAL interval, report state issues exactly as Day 14
//   · the boundary: A+14d−1min IN · exactly A+14d OUT · +1min OUT
//   · in-flight: the submission (receipt) instant governs and is
//     the instant stored
//   · Day 14 with no Form B: ended-incomplete, no delta served
//   · aggregate populations: early completer completes · stored
//     late B measured-not-completed · A-only measured-not-completed
//     · degenerate inside the window still excluded (V-2(c) stands)
//   · the cured V-2 guards unbroken on these bytes (B-before-A,
//     empty / untimed telemetry)
// Run: PD_DEVDB_DIR=<devdb> node scripts/diagnostic-interval-harness.mjs
import { readFileSync, writeFileSync } from "node:fs";
import ts from "../node_modules/typescript/lib/typescript.js";

const W = process.cwd();
const tr = (f, reps = []) => {
  let js = ts.transpileModule(readFileSync(`${W}/lib/${f}`, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [a, b] of reps) js = js.split(a).join(b);
  return js;
};
const asUrl = (js) => `data:text/javascript;base64,${Buffer.from(js, "utf8").toString("base64")}`;
const fi1Json = readFileSync(`${W}/data/questions/fi1.json`, "utf8");
const ibcJson = readFileSync(`${W}/data/questions/ibc-fi1.json`, "utf8");
const stubs = {
  types: `export {};`,
  questions: `const fi1 = ${fi1Json}; export const bankFor = (c) => (c === "fi1" ? fi1 : []);`,
  ibc: `const ibcFi1 = ${ibcJson}; export const ibcPool = (c) => (c === "fi1" ? ibcFi1 : []);`,
  disp: `export const DISPOSITIONS_2024 = []; export const DISPOSITION_COUNTS = {}; export const SERVED_2024_VARIANTS = {};`,
  authSupa: `export const supabaseConfigured = () => false;`,
  supaServer: `export const supabaseAdminConfigured = () => false; export const supabaseAdmin = () => { throw new Error("stub"); };`,
  bureau: `export const resolveDiagnosticTag = () => null;`,
  bureauServer: `export const loadBureauSeats = async () => [];`,
};
const diagUrl = asUrl(tr("diagnostic.ts", [
  ['from "@/lib/types"', `from "${asUrl(stubs.types)}"`],
  ['from "@/lib/questions"', `from "${asUrl(stubs.questions)}"`],
  ['from "@/lib/ibc-data"', `from "${asUrl(stubs.ibc)}"`],
  ['from "@/lib/sprint-2024-dispositions"', `from "${asUrl(stubs.disp)}"`],
]));
const D = await import(diagUrl);
const serverUrl = asUrl(tr("diagnostic.server.ts", [
  ['from "./auth.supabase"', `from "${asUrl(stubs.authSupa)}"`],
  ['from "./supabase.server"', `from "${asUrl(stubs.supaServer)}"`],
  ['from "./diagnostic"', `from "${diagUrl}"`],
  ['from "./types"', `from "${asUrl(stubs.types)}"`],
  ['from "./bureau"', `from "${asUrl(stubs.bureau)}"`],
  ['from "./bureau.server"', `from "${asUrl(stubs.bureauServer)}"`],
]));
const SRV = await import(serverUrl);
const aggUrl = asUrl(tr("cohort-aggregate.ts", [['from "@/lib/diagnostic"', `from "${diagUrl}"`]]));
const AGG = await import(aggUrl);
const feedUrl = asUrl(tr("cohort-aggregate.server.ts", [
  ['from "./auth.supabase"', `from "${asUrl(stubs.authSupa)}"`],
  ['from "./cohort-aggregate"', `from "${aggUrl}"`],
  ['from "./diagnostic.server"', `from "${serverUrl}"`],
]));
const FEED = await import(feedUrl);

let pass = 0, fail = 0;
const check = (n, c, extra = "") => { if (c) { pass++; } else { fail++; } console.log(`${c ? "PASS" : "FAIL"} ${n} ${extra}`); };

const pool = D.diagnosticPool();
const byId = new Map(pool.map((q) => [q.id, q]));
const genuineWire = (form, correctEvery = 2) => form.itemIds.map((id, i) => {
  const q = byId.get(id);
  const correct = i % correctEvery === 0;
  return {
    itemId: id,
    answerIndex: correct ? q.answerIndex : (q.answerIndex + 1) % 4,
    timeSec: 40 + (i % 7) * 15, firstActionSec: 4, route: "index", bookChosen: "IFC",
    firstBookRight: null, footnoteChecked: true, exceptionChecked: false,
    flagged: false, revisited: false, confidence: "sure",
  };
});
const blankWire = (form) => form.itemIds.map((id) => ({
  itemId: id, answerIndex: null, timeSec: 0, firstActionSec: null, route: null,
  bookChosen: null, firstBookRight: null, footnoteChecked: null,
  exceptionChecked: null, flagged: false, revisited: false, confidence: null,
}));

const T0 = new Date("2026-10-01T12:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;
const at = (ms) => new Date(T0.getTime() + ms);
const CLOSE = T0.getTime() + 14 * DAY;

let seq = 0;
const newSession = async () => {
  seq += 1;
  const user = { id: `interval-user-${seq}`, email: `interval${seq}@example.test` };
  const s = await SRV.createDiagnosticSession(user, { budgetSecPerQ: 120, deliveryRoute: "pronto" });
  return { user, s };
};
const submitA = async (user, s, instant = T0) =>
  SRV.submitDiagnosticForm(user, s, "A", genuineWire(s.forms.A, 3), instant);

// ── 1. EARLY COMPLETION — Day 3 ends the sprint ───────────────────
{
  const { user, s } = await newSession();
  const aOk = await submitA(user, s);
  check("EARLY: Form A grades at Day 0", aOk !== null && !!s.submissions.A);
  check("EARLY: stored Form A instant is the submission instant",
    s.submissions.A.submittedAt === T0.toISOString(), s.submissions.A.submittedAt);
  const bOk = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(3 * DAY));
  check("EARLY: Form B at Day 3 grades (no time-lock before Day 14)", bOk !== null && !!s.submissions.B);
  const st = D.sprintEndState(s.submissions, at(3 * DAY));
  check("EARLY: end state is complete at Day 3", st.status === "complete", st.status);
  check("EARLY: actual interval is 3 days, not 14",
    st.actualIntervalDays === 3 && st.completedAt === at(3 * DAY).toISOString(),
    `days=${st.actualIntervalDays}`);
  check("EARLY: window close still reads A + 14 days",
    st.windowClosesAt === new Date(CLOSE).toISOString(), st.windowClosesAt ?? "null");
  // The state route's exact composition: delta iff status complete.
  const delta = st.status === "complete"
    ? D.deltaProfile(s.submissions.A.profile, s.submissions.B.profile) : null;
  check("EARLY: delta issues at completion exactly as at Day 14",
    delta !== null && delta.pct === s.submissions.B.profile.pct - s.submissions.A.profile.pct,
    `delta=${delta?.pct}`);
  const bAgain = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 5), at(20 * DAY));
  check("EARLY: repeat submit of a completed-in-window B stays idempotent (stored result, even after the close)",
    bAgain !== null && bAgain.profile.pct === bOk.profile.pct);
}

// ── 2. THE BOUNDARY — window closes AT A + 14 days ────────────────
{
  const { user, s } = await newSession();
  await submitA(user, s);
  const bIn = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(14 * DAY - 60_000));
  check("BOUNDARY: B at A+14d−1min is IN (grades, stored)", bIn !== null && !!s.submissions.B);
  check("BOUNDARY: A+14d−1min state is complete",
    D.sprintEndState(s.submissions, at(14 * DAY)).status === "complete");
}
{
  const { user, s } = await newSession();
  await submitA(user, s);
  const bExact = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(14 * DAY));
  check("BOUNDARY: B at exactly A+14d is OUT (refused, null)", bExact === null);
  check("BOUNDARY: exact-close refusal stores NOTHING", !s.submissions.B);
  const bAfter = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(14 * DAY + 60_000));
  check("BOUNDARY: B at A+14d+1min is OUT (refused, nothing stored)", bAfter === null && !s.submissions.B);
  const st = D.sprintEndState(s.submissions, at(14 * DAY + 60_000));
  check("BOUNDARY: the refused session reads ended-incomplete", st.status === "ended-incomplete", st.status);
}

// ── 3. IN-FLIGHT — the submission (receipt) instant governs ───────
{
  const { user, s } = await newSession();
  await submitA(user, s);
  // The submit is RECEIVED 30s before the close; grading/storage
  // completing after the close must not change the verdict, and
  // the stored stamp is the receipt instant.
  const receipt = at(14 * DAY - 30_000);
  const bOk = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), receipt);
  check("IN-FLIGHT: B received before the close grades", bOk !== null && !!s.submissions.B);
  check("IN-FLIGHT: stored submittedAt is the receipt instant, not a later clock",
    s.submissions.B.submittedAt === receipt.toISOString(), s.submissions.B.submittedAt);
  check("IN-FLIGHT: state is complete when read after the close",
    D.sprintEndState(s.submissions, at(15 * DAY)).status === "complete");
}

// ── 4. DAY 14, NO FORM B — ended-incomplete ───────────────────────
{
  const { user, s } = await newSession();
  await submitA(user, s);
  const before = D.sprintEndState(s.submissions, at(13 * DAY));
  check("ENDED: A-only at Day 13 reads in-window", before.status === "in-window", before.status);
  const after = D.sprintEndState(s.submissions, at(14 * DAY));
  check("ENDED: A-only at the close reads ended-incomplete", after.status === "ended-incomplete", after.status);
  check("ENDED: no completion is fabricated (completedAt / interval null)",
    after.completedAt === null && after.actualIntervalMs === null);
  // The state route serves a delta only when complete — here the
  // composition yields null, so the report shows Form A + the
  // ended state and the delta-gated pitch cannot attach.
  const delta = after.status === "complete" ? D.deltaProfile(s.submissions.A.profile, s.submissions.A.profile) : null;
  check("ENDED: state composition yields NO delta for the report", delta === null);
}

// ── 5. AGGREGATE POPULATIONS (pure aggregate, real profiles) ──────
{
  const { user: u1, s: s1 } = await newSession();
  await submitA(u1, s1);
  await SRV.submitDiagnosticForm(u1, s1, "B", genuineWire(s1.forms.B, 2), at(3 * DAY));
  const profA = s1.submissions.A.profile, profB = s1.submissions.B.profile;
  const input = (over) => ({
    createdAt: T0.toISOString(), budgetSecPerQ: 120,
    formA: profA, formB: profB,
    formASubmittedAt: T0.toISOString(), formBSubmittedAt: at(3 * DAY).toISOString(),
    ...over,
  });
  const early = AGG.aggregateCohort([input({})]);
  check("AGG: Day-3 completer counts completed", early.nCompleted === 1 && early.nMeasured === 1,
    `m=${early.nMeasured} c=${early.nCompleted}`);
  const late = AGG.aggregateCohort([input({ formBSubmittedAt: at(15 * DAY).toISOString() })]);
  check("AGG: stored Form B at Day 15 — measured, NOT completed",
    late.nMeasured === 1 && late.nCompleted === 0, `m=${late.nMeasured} c=${late.nCompleted}`);
  const exact = AGG.aggregateCohort([input({ formBSubmittedAt: at(14 * DAY).toISOString() })]);
  check("AGG: stored Form B at exactly the close — NOT completed",
    exact.nCompleted === 0, `c=${exact.nCompleted}`);
  const aOnly = AGG.aggregateCohort([input({ formB: null, formBSubmittedAt: null })]);
  check("AGG: A-only (ended-incomplete) — measured, NOT completed",
    aOnly.nMeasured === 1 && aOnly.nCompleted === 0, `m=${aOnly.nMeasured} c=${aOnly.nCompleted}`);
  const degenB = D.paceProfile(blankWire(s1.forms.B).map((t) => ({
    ...t, correct: false, firstActionSec: null, secondPassCorrect: null,
  })), byId, 120);
  const degen = AGG.aggregateCohort([input({ formB: degenB })]);
  check("AGG: degenerate Form B inside the window still excluded (V-2(c) stands)",
    degen.nCompleted === 0, `c=${degen.nCompleted}`);
  const noStamp = AGG.aggregateCohort([input({ formASubmittedAt: null })]);
  check("AGG: missing Form A stamp fails closed — NOT completed",
    noStamp.nCompleted === 0, `c=${noStamp.nCompleted}`);
}

// ── 6. THE CURED V-2 GUARDS, UNBROKEN ON THESE BYTES ──────────────
{
  const { user, s } = await newSession();
  const bFirst = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B), T0);
  check("GUARDS: B-before-A refused, nothing stored", bFirst === null && !s.submissions.B && !s.submissions.A);
  const aEmpty = await SRV.submitDiagnosticForm(user, s, "A", [], T0);
  check("GUARDS: empty telemetry on A refused", aEmpty === null && !s.submissions.A);
  const aBlank = await SRV.submitDiagnosticForm(user, s, "A", blankWire(s.forms.A), T0);
  check("GUARDS: all-blank telemetry on A refused", aBlank === null && !s.submissions.A);
  const aUntimed = await SRV.submitDiagnosticForm(user, s, "A",
    genuineWire(s.forms.A).map((t) => ({ ...t, timeSec: 0 })), T0);
  check("GUARDS: answered-but-untimed telemetry on A refused", aUntimed === null && !s.submissions.A);
  const aOk = await submitA(user, s);
  const bEmpty = await SRV.submitDiagnosticForm(user, s, "B", [], at(1 * DAY));
  check("GUARDS: empty telemetry on B (A stored, in window) refused, no B stored",
    aOk !== null && bEmpty === null && !s.submissions.B);
}

// ── 7. STORED LATE B — never re-served, never completed ───────────
{
  const { user, s } = await newSession();
  await submitA(user, s);
  // Simulate a pre-rule / bypass-written stored Form B at Day 16.
  const bProf = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(2 * DAY));
  s.submissions.B.submittedAt = at(16 * DAY).toISOString();
  const again = await SRV.submitDiagnosticForm(user, s, "B", genuineWire(s.forms.B, 2), at(16 * DAY));
  check("STORED-LATE: a stored Form B outside the window is not re-served as a result",
    bProf !== null && again === null);
  check("STORED-LATE: its sprint reads ended-incomplete",
    D.sprintEndState(s.submissions, at(16 * DAY)).status === "ended-incomplete");
}

// ── 8. END-TO-END THROUGH THE REAL AGGREGATE READER ───────────────
{
  const devdbPath = `${process.env.PD_DEVDB_DIR}/diagnostic-sessions.json`;
  const store = JSON.parse(readFileSync(devdbPath, "utf8"));
  const before = store.sessions.length;
  const mkStored = (id, aAt, bAt) => ({
    id, userId: `reader-${id}`, seed: `seed:${id}`,
    budgetSecPerQ: 120, deliveryRoute: "pronto", routeEdition: 2021,
    createdAt: T0.toISOString(), orientationCompletedAt: null,
    forms: { A: { itemIds: [] }, B: { itemIds: [] } },
    submissions: {
      A: { telemetry: [], profile: null, fix: null, submittedAt: aAt },
      ...(bAt ? { B: { telemetry: [], profile: null, fix: null, submittedAt: bAt } } : {}),
    },
  });
  // Profiles must be real to pass the input test — borrow the
  // genuine profiles from a live session above by re-reading the
  // store: the sessions this harness submitted carry real ones.
  const genuine = store.sessions.find((x) => x.submissions?.A?.profile && x.submissions?.B?.profile);
  const gp = { A: genuine.submissions.A.profile, B: genuine.submissions.B.profile };
  const earlyStored = mkStored("reader-early", T0.toISOString(), at(3 * DAY).toISOString());
  earlyStored.submissions.A.profile = gp.A; earlyStored.submissions.B.profile = gp.B;
  const lateStored = mkStored("reader-late", T0.toISOString(), at(15 * DAY).toISOString());
  lateStored.submissions.A.profile = gp.A; lateStored.submissions.B.profile = gp.B;
  store.sessions.push(earlyStored, lateStored);
  writeFileSync(devdbPath, JSON.stringify(store, null, 2), "utf8");
  const feed = await FEED.getCohortAggregateFeed();
  // Exact census of this run's store: 8 live sessions (§1 complete ·
  // §2 one complete + one refused · §3 complete · §4 A-only ·
  // §5 complete · §6 A-only · §7 complete AS STORED — its Day-16
  // tamper above was in-memory only; the file holds the Day-2
  // stamp) + the 2 injected = 10 enrolled, all 10 measured, and
  // completed = 6: the five in-window live completions + the
  // injected Day-3 session. The injected Day-15 session is the
  // one stored-B the reader must NOT complete.
  check("READER: exact populations through the real reader (10 enrolled · 10 measured · 6 completed)",
    feed.aggregate.nEnrolled === before + 2 &&
    feed.aggregate.nMeasured === 10 &&
    feed.aggregate.nCompleted === 6,
    `n=${feed.aggregate.nEnrolled} m=${feed.aggregate.nMeasured} c=${feed.aggregate.nCompleted}`);
}

console.log(`\n${pass}/${pass + fail} — ${fail === 0 ? "ALL PASS" : `${fail} FAILED`}`);
process.exit(fail === 0 ? 0 : 1);
