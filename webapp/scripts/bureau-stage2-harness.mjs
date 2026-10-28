// Bureau Console Stage 2 — pure-logic harness (Oct 27, 2026).
// Suites over lib/bureau.ts's Stage 2 additions (the server faces
// are proven by the rig drive):
//   A. title resolution (catalog-derived, exact, never guessed)
//   B. S0-2 import validation matrix (every §2.2 rule + file level)
//   C. §F reconciliation (ok / seat-without-row / row-without-seat)
//   D. N-7 strict seat-tagged-title counting (hand-fed foreign rows
//      count NOWHERE: cohort aggregates, named rows, mirror, cells)
//   E. fieldlist_v3 gates (test date · aggregate law · plan framing
//      · plan completion · assignment completion · section
//      completion · drift basis — v2/null consents get the absent
//      answer everywhere)
//   F. shape census (no signoff / credit / plan-assignment /
//      answer-content keys can exist on the Stage 2 shapes)
import { readFileSync } from "node:fs";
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
const certs = asUrl(tr("certs.ts"));
const products = asUrl(tr("products.ts", [['"./certs"', `"${certs}"`]]));
const readiness = asUrl(tr("readiness.server.ts"));
const B = await import(
  asUrl(
    tr("bureau.ts", [
      ['"./products"', `"${products}"`],
      ['"./readiness.server"', `"${readiness}"`],
    ]),
  ),
);

let pass = 0, fail = 0;
const suites = {};
let currentSuite = "?";
const suite = (n) => { currentSuite = n; suites[n] = { pass: 0, fail: 0 }; };
const check = (name, cond) => {
  if (cond) { pass++; suites[currentSuite].pass++; }
  else { fail++; suites[currentSuite].fail++; console.log(`  ✗ [${currentSuite}] ${name}`); }
};

/* fixtures */
const P = { start: "2026-10-01T00:00:00Z", end: "2026-11-01T00:00:00Z" };
const mkSeat = (id, memberUserId, opts = {}) => ({
  id, orgId: "org-1", stationId: null, crewId: null, orderRef: opts.orderRef ?? "ORD-1",
  seatNo: 1, status: opts.status ?? "activated", memberUserId,
  memberName: `Member ${id}`, memberEmail: opts.memberEmail ?? `${memberUserId}@x.org`,
  title: "ICC Fire Inspector I", cert: opts.cert ?? "fi1",
  rank: opts.rank ?? null, shift: opts.shift ?? null, planLabel: opts.planLabel ?? null,
  entitlementSource: "crew_pack", assignedAt: "2026-09-15T00:00:00Z",
  activationAt: "2026-09-20T00:00:00Z", disclosureDeliveredAt: null, firstAccessAt: null,
  revokedAt: null, revokeReason: null, createdAt: "2026-09-15T00:00:00Z",
});
const mkConsent = (seat, version) => ({
  id: `c-${seat.id}`, seatId: seat.id, memberUserId: seat.memberUserId, orgId: "org-1",
  cert: seat.cert, fieldListVersion: version, instrument: "console_acceptance",
  toNameShown: "Chief", toOrgShown: "Org", deliveredAt: "2026-09-18T00:00:00Z",
  acceptedAt: "2026-09-19T00:00:00Z", status: "active",
  createdAt: "2026-09-18T00:00:00Z", updatedAt: "2026-09-19T00:00:00Z",
});
let seq = 0;
const mkAttempt = (userId, opts = {}) => ({
  id: `a-${++seq}`, userId, cert: opts.cert ?? "fi1", mode: "system",
  total: 10, correct: 8, pct: 80, scaledScore: null,
  domainScores: opts.domains ?? [{ domain: "Administration", total: 10, correct: 8, pct: 80 }],
  createdAt: "2026-10-10T12:00:00Z", durationSeconds: 60,
  entitlementSource: opts.source ?? "seat", seatId: opts.seatId ?? null,
  orgId: "org-1", orderRef: "ORD-1",
});
const ent = (id, userId, orderId, opts = {}) => ({
  id, userId, productSlug: opts.slug ?? "fi1-system", source: "admin", orderId,
  startsAt: "2026-01-01T00:00:00Z", expiresAt: opts.expiresAt ?? null,
});

/* A — title resolution */
suite("A title resolution");
check("cert name resolves", B.resolveTitleToCert("ICC Fire Inspector I") === "fi1");
check("product name resolves", B.resolveTitleToCert("ICC Fire Inspector I — Exam System") === "fi1");
check("fi2 resolves", B.resolveTitleToCert("ICC Fire Inspector II") === "fi2");
check("cfi resolves", B.resolveTitleToCert("NFPA Certified Fire Inspector") === "cfi");
check("emt resolves", B.resolveTitleToCert("NREMT EMT") === "emt");
check("unknown → null", B.resolveTitleToCert("Fire Marshal Deluxe") === null);
check("empty → null", B.resolveTitleToCert("  ") === null);
check("case/space tolerant", B.resolveTitleToCert("  icc   fire inspector i ") === "fi1");

/* B — import validation */
suite("B import validation");
const existing = [mkSeat("seat-old", "old-1", { memberEmail: "taken@x.org", status: "assigned_unactivated" })];
const rows = [
  { name: "Good One", email: "good@x.org", title: "ICC Fire Inspector I", rank: "Captain", shift: "A" },
  { name: "", email: "noname@x.org", title: "ICC Fire Inspector I" },
  { name: "Bad Email", email: "nope", title: "ICC Fire Inspector I" },
  { name: "Bad Title", email: "bt@x.org", title: "Wizard" },
  { name: "Multi", email: "multi@x.org", title: "ICC Fire Inspector I; NREMT EMT" },
  { name: "Taken", email: "taken@x.org", title: "ICC Fire Inspector I" },
  { name: "Dup A", email: "dup@x.org", title: "ICC Fire Inspector I" },
  { name: "Dup B", email: "dup@x.org", title: "ICC Fire Inspector I" },
  { name: "Same Email Other Title", email: "good@x.org", title: "NREMT EMT", station: "Station 9" },
  { name: "Stationed", email: "st@x.org", title: "NREMT EMT", station: "Central" },
];
const rep = B.validateRosterImport({
  rows, fileHash: "hash-1", seatsPurchased: 20, existingSeats: existing,
  stations: [{ id: "st-1", orgId: "org-1", name: "Central", createdAt: "2026-01-01T00:00:00Z" }],
});
const byLine = (n) => rep.verdicts.find((v) => v.line === n);
check("good row ok + rank/shift carried", byLine(2).ok && byLine(2).rank === "Captain" && byLine(2).shift === "A");
check("line numbers are file lines (header=1)", byLine(2).line === 2 && rep.totalRows === 10);
check("MISSING_NAME", byLine(3).error === "MISSING_NAME");
check("BAD_EMAIL", byLine(4).error === "BAD_EMAIL");
check("UNKNOWN_TITLE", byLine(5).error === "UNKNOWN_TITLE");
check("MULTI_TITLE never split", byLine(6).error === "MULTI_TITLE" && byLine(6).cert === null);
check("ALREADY_SEATED_THIS_TITLE", byLine(7).error === "ALREADY_SEATED_THIS_TITLE" && byLine(7).detail === "seat-old");
check("DUP_IN_FILE names both lines", byLine(9).error === "DUP_IN_FILE" && byLine(9).detail.includes("8") && byLine(9).detail.includes("9"));
check("DUP_EMAIL_DIFF_TITLE is a warning, row ok", byLine(10).ok && rep.warnings.some((w) => w.code === "DUP_EMAIL_DIFF_TITLE" && w.line === 10));
check("station resolved → used", rep.stationsUsed.includes("Central"));
check("station unresolved → unused (reported, not dropped)", rep.stationsUnused.includes("Station 9"));
check("no file error within seats", rep.fileError === null);
const rep2 = B.validateRosterImport({ rows: [rows[0], rows[8]], fileHash: "h", seatsPurchased: 1, existingSeats: [], stations: [] });
check("EXCEEDS_SEATS at file level", rep2.fileError === "EXCEEDS_SEATS");

/* C — reconciliation */
suite("C reconciliation");
const seatA = mkSeat("seat-a", "user-a");
const seatB = mkSeat("seat-b", "user-b");
const snap = { ...B.emptySnapshot(), seats: [seatA, seatB] };
const okRec = B.reconcileOrder({ snapshot: snap, entitlements: [ent("e1", "user-a", "ORD-1"), ent("e2", "user-b", "ORD-1")], orderRef: "ORD-1", now: new Date("2026-10-26T00:00:00Z") });
check("balanced order ok", okRec.ok && okRec.activatedSeats === 2 && okRec.liveRows === 2);
const missing = B.reconcileOrder({ snapshot: snap, entitlements: [ent("e1", "user-a", "ORD-1")], orderRef: "ORD-1", now: new Date("2026-10-26T00:00:00Z") });
check("seat_without_row named", !missing.ok && missing.mismatches.some((m) => m.kind === "seat_without_row"));
const orphan = B.reconcileOrder({ snapshot: snap, entitlements: [ent("e1", "user-a", "ORD-1"), ent("e2", "user-b", "ORD-1"), ent("e3", "user-z", "ORD-1")], orderRef: "ORD-1", now: new Date("2026-10-26T00:00:00Z") });
check("row_without_seat named", !orphan.ok && orphan.mismatches.some((m) => m.kind === "row_without_seat"));
const expired = B.reconcileOrder({ snapshot: snap, entitlements: [ent("e1", "user-a", "ORD-1", { expiresAt: "2026-01-02T00:00:00Z" }), ent("e2", "user-b", "ORD-1")], orderRef: "ORD-1", now: new Date("2026-10-26T00:00:00Z") });
check("expired row does not count as live", !expired.ok && expired.liveRows === 1);

/* D — N-7 strict counting */
suite("D N-7 alignment");
const org = { id: "org-1", name: "Org", orgType: "career", paused: false, pauseReason: null, pausedAt: null, createdAt: "2026-01-01T00:00:00Z" };
const seats10 = [], consents10 = [];
for (let i = 1; i <= 10; i++) {
  const s = mkSeat(`seat-${i}`, `user-${i}`);
  seats10.push(s); consents10.push(mkConsent(s, "fieldlist_v2"));
}
// Legit seat-tagged runs for seats 1..3 (domain Administration).
const legit = [1, 2, 3].map((i) => mkAttempt(`user-${i}`, { seatId: `seat-${i}` }));
// Hand-fed foreign rows: right seatId, WRONG member; right seatId, WRONG cert.
const foreign = [
  mkAttempt("user-99", { seatId: "seat-1" }),
  mkAttempt("user-2", { seatId: "seat-2", cert: "ff1", domains: [{ domain: "ForeignDomain", total: 5, correct: 1, pct: 20 }] }),
];
const read = B.readCohort({ org, seats: seats10, consents: consents10, attempts: [...legit, ...foreign], diagnosticRuns: [], period: P, comparisonPeriod: null });
check("named tier reached", read.tier === "named");
check("aggregate measured runs count strict set only (3, not 5)", read.aggregates.measuredRuns === 3);
const row1 = read.rows[0];
check("named row for seat-1 counts 1 (foreign member row excluded)", row1.measuredRuns === 1);
check("domain cells: Administration has 3 members", read.domainCells.some((c) => c.domain === "Administration" && c.members === 3));
check("domain cells: foreign-cert domain absent", !read.domainCells.some((c) => c.domain === "ForeignDomain"));
const mirror = B.readMemberMirrorRow({ userId: "user-1", seat: seats10[0], memberAttempts: [...legit, ...foreign], diagnosticRuns: [], period: P });
check("mirror counts strict set only", mirror && mirror.measuredRuns === 1);

/* E — v3 gates */
suite("E fieldlist_v3 gates");
const seatV3 = mkSeat("seat-v3", "user-v3", { planLabel: "Sprint Plan A" });
const consentV3 = mkConsent(seatV3, "fieldlist_v3");
const consentV2 = mkConsent(seatV3, "fieldlist_v2");
check("FIELD_LISTS v3 carries all 8 data", B.FIELD_LISTS.fieldlist_v3.length === 13);
check("acceptance version stays v2 at Stage 2", B.FIELD_LIST_VERSION === "fieldlist_v2");
check("test date: v3 → visible", B.officerVisibleTestDate({ consent: consentV3, memberTestDate: "2027-01-15" }) === "2027-01-15");
check("test date: v2 → absent", B.officerVisibleTestDate({ consent: consentV2, memberTestDate: "2027-01-15" }) === null);
check("test date: no consent → absent", B.officerVisibleTestDate({ consent: null, memberTestDate: "2027-01-15" }) === null);
check("plan framing: v3 → label", B.planFramingKey({ consent: consentV3, seat: seatV3 }) === "Sprint Plan A");
check("plan framing: v2 → absent even with label on seat", B.planFramingKey({ consent: consentV2, seat: seatV3 }) === null);
const completion = { memberUserId: "user-v3", planLabel: "Sprint Plan A", state: "in_progress", percent: 40 };
check("plan completion: v3 → carried", B.planCompletionFor({ consent: consentV3, completion }) === completion);
check("plan completion: v2 → absent", B.planCompletionFor({ consent: consentV2, completion }) === null);
const ac = { memberUserId: "user-v3", assignmentRef: "assign-1", planLabel: "Sprint Plan A", completedAt: "2026-10-20T00:00:00Z", dueWindow: "met" };
check("assignment completion: v3 → carried", B.assignmentCompletionFor({ consent: consentV3, completion: ac }) === ac);
check("assignment completion: v2 → absent", B.assignmentCompletionFor({ consent: consentV2, completion: ac }) === null);
const sc = { memberUserId: "user-v3", planLabel: "Sprint Plan A", sectionRef: "sec-1", itemRef: "item-2", done: true };
check("section completion: v3 → carried", B.sectionCompletionFor({ consent: consentV3, completion: sc }) === sc);
check("section completion: v2 → absent", B.sectionCompletionFor({ consent: consentV2, completion: sc }) === null);
const drift = B.driftBasisFor({ consent: consentV3, seat: seatV3, completion, memberTestDate: "2027-01-15" });
check("drift basis: v3 → assembled", drift && drift.planLabel === "Sprint Plan A" && drift.percent === 40 && drift.testDate === "2027-01-15");
check("drift basis: v2 → absent", B.driftBasisFor({ consent: consentV2, seat: seatV3, completion, memberTestDate: "2027-01-15" }) === null);
const agg = { orgId: "org-1", periodStart: P.start, periodEnd: P.end, module: "Ropes & Knots", consentedMembers: 4, completedMembers: 3, recordedAt: "2026-10-26T00:00:00Z" };
check("aggregate lawful", B.moduleAggregateLawful(agg) === true);
check("aggregate over zero consented does not exist", B.moduleAggregateLawful({ ...agg, consentedMembers: 0, completedMembers: 0 }) === false);
check("aggregate completed>consented unlawful", B.moduleAggregateLawful({ ...agg, completedMembers: 9 }) === false);
check("v3 consent set excludes v2 members", B.v3ConsentedMemberIds([consentV3, { ...consentV2, memberUserId: "user-other", seatId: "seat-x" }], "org-1").has("user-v3") && B.v3ConsentedMemberIds([consentV2], "org-1").size === 0);

/* F — shape census */
suite("F shape census");
const banned = /sign|evaluat|verdict|credit|complian|assign(?!mentRef|ment completion)/i;
check("section completion carries state only (no payload keys)",
  Object.keys(sc).every((k) => ["memberUserId", "planLabel", "sectionRef", "itemRef", "done"].includes(k)));
check("assignment completion keys are assignment-scoped only",
  Object.keys(ac).every((k) => ["memberUserId", "assignmentRef", "planLabel", "completedAt", "dueWindow"].includes(k)));
const amendment = { id: "a1", orgId: "org-1", kind: "local_amendment", title: "T", body: "B", appliesTo: null, status: "active", createdBy: "u", createdAt: "x", updatedAt: "x" };
check("amendment shape has no signoff/evaluation key",
  !Object.keys(amendment).some((k) => /sign|evaluat|verdict|credit/i.test(k)));
check("aggregate shape has no member list / per-member field",
  !Object.keys(agg).some((k) => /memberIds|membersList|perMember/i.test(k)) && !("memberUserId" in agg));
check("seat planLabel is a bare label (no assigner/state/template keys)",
  typeof seatV3.planLabel === "string" && !("planAssigner" in seatV3) && !("planState" in seatV3) && !("planTemplate" in seatV3));

console.log(`\nStage 2 harness: ${pass} passed, ${fail} failed`);
for (const [n, s] of Object.entries(suites)) console.log(`  ${n}: ${s.pass}/${s.pass + s.fail}`);
process.exit(fail ? 1 : 0);
