// Bureau Console Stage 4 — pure-logic harness (Oct 27, 2026).
// Suites over lib/bureau.ts's Stage 4 additions (the rendered
// surfaces + server faces are proven by the rig drive):
//   A. real-catalog wiring (deskContentItems over the compiled
//      lib/products.ts: guide+system per cert, basis keying, and
//      the projection's behavior against the REAL items)
//   B. D4 dashboard ordering (actionable rows first: unactivated →
//      unmeasured → stalest measured; non-mutating)
//   C. A-N8 mirror visibility (named · aggregate_only · paused ·
//      not_activated · closed — decided from the seam's own facts)
//   D. shape census (no readiness-% / score / plan / v3 key on any
//      Stage 4 shape; the rendered row stays exactly six fields)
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

const T = "2026-09-01T00:00:00.000Z";
const org = { id: "org-1", name: "Example Fire Department", orgType: "career", paused: false, pauseReason: null, pausedAt: null, createdAt: T };
const mkSeat = (id, opts = {}) => ({
  id, orgId: "org-1", stationId: null, crewId: null, orderRef: "ORD-1", seatNo: 1,
  status: opts.status ?? "activated",
  memberUserId: opts.memberUserId ?? `u-${id}`,
  memberName: opts.memberName ?? `Member ${id}`, memberEmail: `${id}@x.org`,
  title: "ICC Fire Inspector I", cert: "fi1", rank: null, shift: null, planLabel: null,
  entitlementSource: "crew_pack", assignedAt: T, activationAt: T,
  disclosureDeliveredAt: null, firstAccessAt: null, revokedAt: null, revokeReason: null, createdAt: T,
});
const mkConsent = (seatId, opts = {}) => ({
  id: `c-${seatId}`, seatId, memberUserId: opts.memberUserId ?? `u-${seatId}`, orgId: "org-1",
  cert: "fi1", fieldListVersion: opts.version ?? B.FIELD_LIST_VERSION,
  instrument: "console_acceptance", toNameShown: "TO", toOrgShown: "Example FD",
  deliveredAt: T, acceptedAt: T, status: opts.status ?? "active", createdAt: T, updatedAt: T,
});

/* ── A. real-catalog wiring ─────────────────────────────────────── */
suite("A-catalog");
const items = B.deskContentItems();
check("12 descriptors (6 certs × guide+system)", items.length === 12);
check("every descriptor is a guide or system slug", items.every((i) => /-(guide|system)$/.test(i.id)));
check("no upgrade/bundle/offer became a descriptor", !items.some((i) => /upgrade|bundle|plus|crew|all-access|track|kit/.test(i.id)));
check("fi1/fi2 keyed IFC 2021", items.filter((i) => i.id.startsWith("fi")).every((i) => i.family === "IFC" && i.edition === "2021"));
check("cfi keyed NFPA 1030 2024", items.filter((i) => i.id.startsWith("cfi")).every((i) => i.family === "NFPA 1030" && i.edition === "2024"));
check("ff keyed NFPA 1010 2024", items.filter((i) => i.id.startsWith("ff")).every((i) => i.family === "NFPA 1010" && i.edition === "2024"));
check("emt carries edition null (no edition claim)", items.filter((i) => i.id.startsWith("emt")).every((i) => i.edition === null));
check("titles are the catalog's own names", items.find((i) => i.id === "fi1-system")?.title.includes("Exam System"));

// The REAL items through the Stage 3 projection against profiles:
const profile2021 = { orgId: "org-1", jurisdictionName: "Example", jurisdictionLevel: "municipal", adoptedCodes: [{ family: "IFC", edition: "2021", note: null }, { family: "NFPA 1010", edition: "2024", note: null }], trainingMatrix: null, updatedBy: null, createdAt: T, updatedAt: T };
const projA = B.projectMemberContent({ org, profile: profile2021, amendments: [], items });
const idsA = projA.items.map((x) => x.item.id).sort();
check("IFC-2021 + NFPA-1010-2024 org: fi (4) + ff (4) + emt (2) surface", idsA.length === 10 && idsA.includes("fi1-guide") && idsA.includes("ff2-system") && idsA.includes("emt-guide"));
check("cfi withheld as unkeyed family ×2", projA.withheld.unkeyedFamily === 2 && !idsA.some((i) => i.startsWith("cfi")));
const profile2024 = { ...profile2021, adoptedCodes: [{ family: "IFC", edition: "2024", note: null }] };
const projB = B.projectMemberContent({ org, profile: profile2024, amendments: [], items });
check("IFC-2024 org: fi items edition-withheld ×4, never surfaced", projB.withheld.editionMismatch === 4 && !projB.items.some((x) => x.item.id.startsWith("fi")));
check("edition-null emt items surface under any profile", projB.items.some((x) => x.item.id === "emt-system"));

/* ── B. D4 dashboard ordering ───────────────────────────────────── */
suite("B-ordering");
const row = (name, status, deskCheck, lastActiveDate) => ({
  memberName: name, title: "ICC Fire Inspector I", activationStatus: status,
  activationDate: "2026-09-01", measuredRuns: deskCheck === "No runs yet" ? 0 : 3,
  lastActiveDate, deskCheck, weakestDomain: null,
});
const rowsIn = [
  row("Measured Recent", "activated", "On pace", "2026-10-20"),
  row("Unmeasured", "activated", "No runs yet", null),
  row("Not Activated", "assigned_unactivated", "No runs yet", null),
  row("Measured Stale", "activated", "Behind", "2026-09-15"),
  row("Measured Mid", "activated", "On pace", "2026-10-01"),
];
const ordered = B.orderDashboardRows(rowsIn);
check("unactivated leads", ordered[0].memberName === "Not Activated");
check("unmeasured second", ordered[1].memberName === "Unmeasured");
check("measured follow, stalest first", ordered.slice(2).map((r) => r.memberName).join("|") === "Measured Stale|Measured Mid|Measured Recent");
check("input array not mutated", rowsIn[0].memberName === "Measured Recent" && rowsIn.length === 5);
check("empty in, empty out", B.orderDashboardRows([]).length === 0);

/* ── C. A-N8 mirror visibility ──────────────────────────────────── */
suite("C-visibility");
const seat = mkSeat("s1");
check("active consent at current version → named", B.mirrorVisibility({ seat, consents: [mkConsent("s1")], org }).state === "named");
check("named carries the version + officerSeesNamedRow", (() => { const v = B.mirrorVisibility({ seat, consents: [mkConsent("s1")], org }); return v.officerSeesNamedRow === true && v.consentVersion === B.FIELD_LIST_VERSION && v.countedRunsBasis === "seat_tagged_title_runs"; })());
check("no consent → aggregate_only", B.mirrorVisibility({ seat, consents: [], org }).state === "aggregate_only");
check("consent at an older version only → aggregate_only", B.mirrorVisibility({ seat, consents: [mkConsent("s1", { version: "fieldlist_v1" })], org }).state === "aggregate_only");
check("consent left → aggregate_only", B.mirrorVisibility({ seat, consents: [mkConsent("s1", { status: "left" })], org }).state === "aggregate_only");
check("consent superseded → aggregate_only", B.mirrorVisibility({ seat, consents: [mkConsent("s1", { status: "superseded_by_new_version" })], org }).state === "aggregate_only");
check("another member's consent does not name this seat", B.mirrorVisibility({ seat, consents: [mkConsent("s1", { memberUserId: "u-other" })], org }).state === "aggregate_only");
check("paused org → paused (even with active consent)", B.mirrorVisibility({ seat, consents: [mkConsent("s1")], org: { ...org, paused: true } }).state === "paused");
check("assigned_unactivated → not_activated", B.mirrorVisibility({ seat: mkSeat("s2", { status: "assigned_unactivated" }), consents: [], org }).state === "not_activated");
check("revoked → closed", B.mirrorVisibility({ seat: mkSeat("s3", { status: "revoked" }), consents: [mkConsent("s3")], org }).state === "closed");
check("refunded → closed", B.mirrorVisibility({ seat: mkSeat("s4", { status: "refunded" }), consents: [], org }).state === "closed");

/* ── D. shape census ────────────────────────────────────────────── */
suite("D-shapes");
const FORBIDDEN = /readiness|score|percent|plan|credit|signoff|evaluator/i;
const vis = B.mirrorVisibility({ seat, consents: [mkConsent("s1")], org });
check("visibility shape carries no forbidden key", !Object.keys(vis).some((k) => FORBIDDEN.test(k)));
check("content descriptors carry exactly id/title/family/edition", items.every((i) => Object.keys(i).sort().join(",") === "edition,family,id,title"));
const namedRow = B.projectNamedRow({ seat, seatTitleAttempts: [], seatDiagnosticRuns: [], seatRunsInPeriod: 0 });
check("the row shape is exactly the six fields' eight properties (1=name+title · 2=status+date · 3 · 4 · 5 · 6)", Object.keys(namedRow).sort().join(",") === "activationDate,activationStatus,deskCheck,lastActiveDate,measuredRuns,memberName,title,weakestDomain");
check("FIELD_LIST_VERSION still fieldlist_v2 (no flip in this stage)", B.FIELD_LIST_VERSION === "fieldlist_v2");

console.log(`\nBUREAU STAGE 4 HARNESS: ${pass} passed / ${fail} failed`);
for (const [n, s] of Object.entries(suites)) console.log(`  suite ${n}: ${s.pass}/${s.pass + s.fail}`);
process.exit(fail ? 1 : 0);
