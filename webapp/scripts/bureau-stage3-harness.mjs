// Bureau Console Stage 3 — pure-logic harness (Oct 27, 2026).
// Suites over lib/bureau.ts's Stage 3 additions (the server faces
// are proven by the rig drive):
//   A. group evaluation exactness (C-III-2: rank · crew · shift ·
//      station · individuals — incl. empty group, null facts,
//      closed seats, cross-org)
//   B. cohort formation read (F-A: constitution view — structure
//      + lifecycle counts, no member facts)
//   C. Class Pass (S0-2 §2.6 validation matrix · activation-list
//      shape + headcount control arithmetic)
//   D. content projection (C-II-2 slotting + C-II-3 keying: an
//      edition-mismatched item never surfaces; an unkeyed family
//      surfaces nothing; amendments slot as the department's)
//   E. document ingestion validation (C-II-2's build limb)
//   F. session completeness (C-III-3 machinery: close gating +
//      the inconsistency surfacings)
//   G. shape census (no signoff / evaluator / score / plan /
//      credit / drift / readiness keys on any Stage 3 shape)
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
const ids = (seats) => seats.map((s) => s.id);

/* fixtures — a two-station org, depth-2 hierarchy */
const T = "2026-09-01T00:00:00.000Z";
const mkSeat = (id, opts = {}) => ({
  id, orgId: opts.orgId ?? "org-1",
  stationId: opts.stationId ?? null, crewId: opts.crewId ?? null,
  orderRef: opts.orderRef ?? "ORD-1", seatNo: opts.seatNo ?? 1,
  status: opts.status ?? "activated",
  memberUserId: opts.memberUserId ?? `u-${id}`,
  memberName: opts.memberName ?? `Member ${id}`,
  memberEmail: opts.memberEmail === undefined ? `${id}@x.org` : opts.memberEmail,
  title: "ICC Fire Inspector I", cert: "fi1",
  rank: opts.rank ?? null, shift: opts.shift ?? null, planLabel: null,
  entitlementSource: "crew_pack", assignedAt: T, activationAt: T,
  disclosureDeliveredAt: null, firstAccessAt: null, revokedAt: null,
  revokeReason: null, createdAt: T,
});
const snap = B.emptySnapshot();
snap.orgs.push(
  { id: "org-1", name: "Example Fire Department", orgType: "career", paused: false, pauseReason: null, pausedAt: null, createdAt: T },
  { id: "org-2", name: "Other Department", orgType: "volunteer", paused: false, pauseReason: null, pausedAt: null, createdAt: T },
);
snap.stations.push(
  { id: "st-1", orgId: "org-1", name: "Central", createdAt: T },
  { id: "st-2", orgId: "org-1", name: "North", createdAt: T },
);
snap.crews.push(
  { id: "cr-a", orgId: "org-1", stationId: "st-1", name: "A Crew", createdAt: T },
  { id: "cr-b", orgId: "org-1", stationId: "st-1", name: "B Crew", createdAt: T },
  { id: "cr-c", orgId: "org-1", stationId: "st-2", name: "C Crew", createdAt: T },
);
snap.orders.push(
  { orderRef: "ORD-1", orgId: "org-1", orderDate: "2026-09-01", productFamily: "crew_pack", productDetail: "Crew", seatsPurchased: 9, amountCharged: 0, paymentPath: "invoice_check", paymentStatus: "cleared", paymentClearedDate: "2026-09-01", taxExempt: true, exemptionCertOnFile: "yes", buyerName: "Chief", buyerEmail: "chief@x.org", buyerRole: "Chief", authorizingOfficerName: "Chief", authorizingOfficerRole: "Chief", authorizationDate: "2026-09-01", apContact: null, createdAt: T },
  { orderRef: "CP-1", orgId: "org-1", orderDate: "2026-09-01", productFamily: "class_pass", productDetail: "Class Pass", seatsPurchased: 3, amountCharged: 0, paymentPath: "invoice_check", paymentStatus: "cleared", paymentClearedDate: "2026-09-01", taxExempt: true, exemptionCertOnFile: "yes", buyerName: "Chief", buyerEmail: "chief@x.org", buyerRole: "Chief", authorizingOfficerName: "Chief", authorizingOfficerRole: "Chief", authorizationDate: "2026-09-01", apContact: null, createdAt: T },
);
snap.seats.push(
  mkSeat("s1", { seatNo: 1, stationId: "st-1", crewId: "cr-a", rank: "Captain", shift: "A" }),
  mkSeat("s2", { seatNo: 2, stationId: "st-1", crewId: "cr-a", rank: "Firefighter", shift: "A" }),
  mkSeat("s3", { seatNo: 3, stationId: "st-1", crewId: "cr-b", rank: "Firefighter", shift: "B" }),
  mkSeat("s4", { seatNo: 4, stationId: "st-2", crewId: "cr-c", rank: "Lieutenant", shift: "A" }),
  mkSeat("s5", { seatNo: 5, stationId: "st-2", crewId: "cr-c", rank: "Firefighter", shift: "B", status: "assigned_unactivated" }),
  mkSeat("s6", { seatNo: 6, rank: "Captain", shift: "B", status: "assigned_unactivated" }), // unplaced
  mkSeat("s7", { seatNo: 7, stationId: "st-1", crewId: "cr-a", rank: "Captain", shift: "A", status: "revoked" }),
  mkSeat("s8", { seatNo: 8, stationId: "st-1", crewId: "cr-b", status: "unassigned", memberUserId: null, memberName: null, memberEmail: null }),
  mkSeat("s9", { seatNo: 9, orgId: "org-2", rank: "Captain", shift: "A" }), // foreign org
);

/* A — group evaluation exactness */
suite("A group evaluation");
check("by rank lands exactly (closed s7 + foreign s9 excluded)",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { ranks: ["Captain"] }))) === JSON.stringify(["s1", "s6"]));
check("by crew lands exactly",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { crewId: "cr-a" }))) === JSON.stringify(["s1", "s2"]));
check("by shift lands exactly (unpersoned s8 has null shift — never matches)",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { shifts: ["B"] }))) === JSON.stringify(["s3", "s5", "s6"]));
check("combined rank+shift intersects",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { ranks: ["Firefighter"], shifts: ["A"] }))) === JSON.stringify(["s2"]));
check("multi-value rank set",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { ranks: ["Captain", "Lieutenant"] }))) === JSON.stringify(["s1", "s4", "s6"]));
check("dimension match is trimmed + case-insensitive (dept vocabulary)",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { ranks: [" captain "] }))) === JSON.stringify(["s1", "s6"]));
check("station placement: unplaced seats only (stationId null)",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { stationId: null }))) === JSON.stringify(["s6"]));
check("individuals union with dimensions",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", { ranks: ["Lieutenant"], seatIds: ["s2"] }))) === JSON.stringify(["s2", "s4"]));
check("EMPTY group: a rank nobody holds evaluates to []",
  B.evaluateGroup(snap, "org-1", { ranks: ["Chief"] }).length === 0);
check("empty spec = whole live roster of the org",
  JSON.stringify(ids(B.evaluateGroup(snap, "org-1", {}))) === JSON.stringify(["s1", "s2", "s3", "s4", "s5", "s6", "s8"]));

/* B — formation read */
suite("B formation");
const formation = B.readCohortFormation(snap, "ORD-1");
check("formation reads the order's seat set", !!formation && formation.seatCount === 8 && formation.orgId === "org-1");
const nodeAC = formation.nodes.find((n) => n.stationId === "st-1" && n.crewId === "cr-a");
check("node (Central · A Crew): seats + counts exact (s7 closed counts closed)",
  !!nodeAC && JSON.stringify(nodeAC.seatIds) === JSON.stringify(["s1", "s2", "s7"]) &&
  nodeAC.counts.total === 3 && nodeAC.counts.activated === 2 && nodeAC.counts.closed === 1);
const nodeFree = formation.nodes.find((n) => n.stationId === null && n.crewId === null);
check("unplaced node exists with its counts",
  !!nodeFree && nodeFree.counts.assignedUnactivated === 1 && nodeFree.counts.total === 1);
const nodeB = formation.nodes.find((n) => n.stationId === "st-1" && n.crewId === "cr-b");
check("node (Central · B Crew): the unpersoned placeholder counts unassigned",
  !!nodeB && nodeB.counts.total === 2 && nodeB.counts.unassigned === 1 && nodeB.counts.activated === 1);
check("formation carries NO member facts (no name/email keys anywhere)",
  !/memberName|memberEmail/.test(JSON.stringify(formation)));
check("unknown order → null", B.readCohortFormation(snap, "NOPE") === null);

/* C — Class Pass */
suite("C class pass");
const cpReport = B.validateClassList({
  rows: [
    { name: "Student One", email: "one@x.org" },
    { name: "", email: "two@x.org" },
    { name: "Student Three", email: "not-an-email" },
    { name: "Student One Again", email: "ONE@x.org" },
    { name: "Student Four", email: "four@x.org" },
  ],
  existing: [],
  headcount: 3,
});
check("class validation: ok rows counted", cpReport.okRows === 2 && cpReport.rowsReceived === 5);
check("class validation: verdicts name MISSING_NAME · BAD_EMAIL · DUP_IN_FILE",
  cpReport.verdicts.some((v) => v.error === "MISSING_NAME") &&
  cpReport.verdicts.some((v) => v.error === "BAD_EMAIL") &&
  cpReport.verdicts.some((v) => v.error === "DUP_IN_FILE"));
check("class validation: line numbers are header-inclusive (first row = line 2)",
  cpReport.verdicts[0].line === 2 && cpReport.verdicts[4].line === 6);
check("headcount control: 2 existing + 2 ok over headcount 3 flags exceedsHeadcount",
  B.validateClassList({
    rows: [{ name: "A", email: "a@x.org" }, { name: "B", email: "b@x.org" }],
    existing: [{ id: "e1" }, { id: "e2" }].map((e) => ({ ...e, orgId: "org-1", orderRef: "CP-1", memberName: "X", memberEmail: `${e.id}@x.org`, redeemedByUserId: null, redeemedAt: null, createdAt: T, updatedAt: T })),
    headcount: 3,
  }).exceedsHeadcount === true);
check("ALREADY_LISTED names a re-imported student",
  B.validateClassList({
    rows: [{ name: "One", email: "one@x.org" }],
    existing: [{ id: "e1", orgId: "org-1", orderRef: "CP-1", memberName: "One", memberEmail: "one@x.org", redeemedByUserId: null, redeemedAt: null, createdAt: T, updatedAt: T }],
    headcount: 3,
  }).verdicts[0].error === "ALREADY_LISTED");
snap.classEntries.push(
  { id: "ce-1", orgId: "org-1", orderRef: "CP-1", memberName: "Student One", memberEmail: "one@x.org", redeemedByUserId: "u-one", redeemedAt: "2026-09-05T00:00:00.000Z", createdAt: T, updatedAt: T },
  { id: "ce-2", orgId: "org-1", orderRef: "CP-1", memberName: "Student Two", memberEmail: "two@x.org", redeemedByUserId: null, redeemedAt: null, createdAt: T, updatedAt: T },
);
const actList = B.classActivationList(snap, "CP-1");
check("activation list: counts against paid headcount",
  !!actList && actList.listed === 2 && actList.redeemed === 1 && actList.headcount === 3 && actList.remaining === 2);
check("activation list entries carry EXACTLY {memberName, redeemed, redeemedAt}",
  actList.entries.every((e) => JSON.stringify(Object.keys(e).sort()) === JSON.stringify(["memberName", "redeemed", "redeemedAt"])));
check("activation list on a non-Class-Pass order → null", B.classActivationList(snap, "ORD-1") === null);

/* D — content projection */
suite("D content projection");
const org1 = snap.orgs[0];
const profile = {
  orgId: "org-1", jurisdictionName: "City of Example", jurisdictionLevel: "municipal",
  adoptedCodes: [{ family: "IFC", edition: "2021", note: null }],
  trainingMatrix: null, updatedBy: null, createdAt: T, updatedAt: T,
};
const items = [
  { id: "item-ifc-2021", title: "Inspector module (2021)", family: "IFC", edition: "2021" },
  { id: "item-ifc-2024", title: "Inspector module (2024)", family: "IFC", edition: "2024" },
  { id: "item-nfpa1", title: "Fire code module", family: "NFPA 1", edition: "2021" },
  { id: "item-neutral", title: "Edition-neutral drill", family: "Drills", edition: null },
];
const amendments = [
  { id: "am-1", orgId: "org-1", kind: "local_amendment", title: "Local IFC amendment", body: "The department's own text.", appliesTo: "IFC", status: "active", createdBy: "to", createdAt: T, updatedAt: T },
  { id: "am-2", orgId: "org-1", kind: "sop_sog_reference", title: "Department-wide SOP", body: "Org-wide.", appliesTo: null, status: "active", createdBy: "to", createdAt: T, updatedAt: T },
  { id: "am-3", orgId: "org-1", kind: "local_amendment", title: "Retired amendment", body: "Old.", appliesTo: "IFC", status: "retired", createdBy: "to", createdAt: T, updatedAt: T },
  { id: "am-4", orgId: "org-2", kind: "local_amendment", title: "Foreign amendment", body: "Not ours.", appliesTo: "IFC", status: "active", createdBy: "to2", createdAt: T, updatedAt: T },
];
const proj = B.projectMemberContent({ org: org1, profile, amendments, items });
check("keyed item surfaces; edition-mismatched item NEVER surfaces",
  proj.items.some((x) => x.item.id === "item-ifc-2021") && !proj.items.some((x) => x.item.id === "item-ifc-2024"));
check("unkeyed family surfaces nothing (null is not a default edition)",
  !proj.items.some((x) => x.item.id === "item-nfpa1"));
check("edition-neutral item surfaces unkeyed", proj.items.some((x) => x.item.id === "item-neutral"));
check("withheld counts name both gates", proj.withheld.editionMismatch === 1 && proj.withheld.unkeyedFamily === 1);
const slotted = proj.items.find((x) => x.item.id === "item-ifc-2021");
check("amendment slots over the matching item, marked as the department's",
  !!slotted && slotted.amendments.length === 1 && slotted.amendments[0].id === "am-1" &&
  slotted.amendments[0].attribution === "department" && slotted.amendments[0].orgName === "Example Fire Department");
check("org-wide amendment rides at org level; retired + foreign amendments never surface",
  proj.orgAmendments.length === 1 && proj.orgAmendments[0].id === "am-2" &&
  !JSON.stringify(proj).includes("am-3") && !JSON.stringify(proj).includes("am-4"));
const projNoProfile = B.projectMemberContent({ org: org1, profile: null, amendments, items });
check("no profile at all: every editioned item withheld, neutral item still surfaces",
  projNoProfile.items.length === 1 && projNoProfile.items[0].item.id === "item-neutral" &&
  projNoProfile.withheld.unkeyedFamily === 3);

/* E — document ingestion validation */
suite("E ingestion");
const ing = B.validateDocumentIngest([
  { kind: "sop_sog_reference", title: "SOG 1-1", body: "Reference text" },
  { kind: "local_amendment", title: "", body: "x" },
  { kind: "local_amendment", title: "No body", body: "  " },
  { kind: "memo", title: "Bad kind", body: "x" },
  { kind: "sop_sog_reference", title: "sog 1-1", body: "dup" },
  { kind: "local_amendment", title: "Amendment A", body: "The department's text", appliesTo: "IFC" },
]);
check("ingest: ok rows counted", ing.okRows === 2 && ing.rowsReceived === 6);
check("ingest: verdicts name MISSING_TITLE · MISSING_BODY · BAD_KIND · DUP_IN_FILE",
  ["MISSING_TITLE", "MISSING_BODY", "BAD_KIND", "DUP_IN_FILE"].every((c) => ing.verdicts.some((v) => v.error === c)));
check("ingest: header-inclusive line numbers", ing.verdicts[0].line === 2);

/* F — session completeness */
suite("F session completeness");
const session = {
  id: "ses-1", orgId: "org-1", orderRef: "ORD-1", stationId: "st-1", crewId: "cr-a",
  scheduledFor: "2026-10-02", contentFamily: "company_drill", contentRef: "drill-001",
  groupSpec: { crewId: "cr-a" }, status: "open", openedBy: "to", openedAt: T,
  closedBy: null, closedAt: null, createdAt: T,
};
const att = (seatId, present) => ({
  id: `att-${seatId}`, sessionId: "ses-1", orgId: "org-1", seatId,
  present, recordedBy: present === null ? null : "to",
  recordedAt: present === null ? null : T, createdAt: T,
});
const comp = (seatId) => ({
  id: `cmp-${seatId}`, sessionId: "ses-1", orgId: "org-1", seatId,
  contentRef: "drill-001", recordedBy: "to", recordedAt: T, createdAt: T,
});
let completeness = B.sessionCompleteness({
  session, attendance: [att("s1", true), att("s2", null), att("s3", false)], completions: [comp("s1")],
});
check("unmarked attendance blocks close and is named",
  completeness.closable === false && JSON.stringify(completeness.unmarkedSeatIds) === JSON.stringify(["s2"]));
completeness = B.sessionCompleteness({
  session, attendance: [att("s1", true), att("s2", true), att("s3", false)],
  completions: [comp("s1"), comp("s3")],
});
check("fully marked record is closable with exact counts",
  completeness.closable === true && completeness.presentCount === 2 && completeness.absentCount === 1 && completeness.completionCount === 2);
check("present-without-completion is surfaced, not hidden",
  JSON.stringify(completeness.presentWithoutCompletion) === JSON.stringify(["s2"]));
check("completion-without-presence is surfaced, not adjudicated away",
  JSON.stringify(completeness.completionWithoutPresence) === JSON.stringify(["s3"]));
check("a closed session is never closable again",
  B.sessionCompleteness({ session: { ...session, status: "closed" }, attendance: [att("s1", true)], completions: [] }).closable === false);

/* G — shape census */
suite("G shape census");
const banned = /signoff|sign_off|evaluator|score|grade|plan|credit|drift|readiness/i;
const deepKeys = (o, acc = []) => {
  if (Array.isArray(o)) o.forEach((x) => deepKeys(x, acc));
  else if (o && typeof o === "object") for (const k of Object.keys(o)) { acc.push(k); deepKeys(o[k], acc); }
  return acc;
};
const censusTargets = {
  session, attendanceRow: att("s1", true), completion: comp("s1"),
  classEntry: snap.classEntries[0], activationList: actList,
  formation, projection: proj, groupSpec: { ranks: ["Captain"], crewId: "cr-a" },
};
for (const [name, obj] of Object.entries(censusTargets)) {
  check(`no banned key on ${name}`, !deepKeys(obj).some((k) => banned.test(k)));
}
check("FIELD_LIST_VERSION untouched by Stage 3 (the F-1 flip is Stage 4's)",
  B.FIELD_LIST_VERSION === "fieldlist_v2");

for (const [n, s] of Object.entries(suites)) console.log(`  ${n}: ${s.pass}/${s.pass + s.fail}`);
console.log(`\nbureau-stage3-harness: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
