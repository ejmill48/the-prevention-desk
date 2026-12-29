// Walk the Inspection — cross-verification harness (Oct 27, 2026).
// Independent read of the engine vs the PASSED content of record
// (Build Spec + Scenario 1, Eric's accuracy pass, CEO seat, Oct 27,
// 2026): the expected citations, weights, bands, and tier behavior
// below are transcribed from the passed record, NOT derived from the
// code under test — a drift between the record and the build fails
// here. Follows the cite-harness transpile-and-import pattern.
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

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail = "") {
  if (cond) {
    pass += 1;
  } else {
    fail += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
  }
}
function eq(name, a, b) {
  check(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
}

const insp = await import(asUrl(tr("inspection.ts")));
const scenario = JSON.parse(readFileSync(`${W}/data/inspections/scenario-1.json`, "utf8"));

/* ---- A. Shape parity vs the passed spec ---- */
eq("A1 zones = 4", scenario.zones.length, 4);
eq("A2 zone names", scenario.zones.map((z) => z.name), [
  "Sales Floor",
  "Stockroom",
  "Rear Corridor & Exit",
  "Exterior & Front",
]);
const hotspots = scenario.zones.flatMap((z) => z.hotspots);
eq("A3 hotspots = 13", hotspots.length, 13);
const findings = hotspots.filter((h) => h.finding);
const compliant = hotspots.filter((h) => !h.finding);
eq("A4 findings = 10", findings.length, 10);
eq("A5 compliant distractors = 3", compliant.length, 3);
check(
  "A6 every hotspot has exactly 4 options",
  hotspots.every((h) => Array.isArray(h.options) && h.options.length === 4),
);
check(
  "A7 every correctOption in range",
  findings.every((h) => h.finding.correctOption >= 0 && h.finding.correctOption < h.options.length),
);
eq("A8 FINDING_POINTS = 2", insp.FINDING_POINTS, 2);
eq("A9 CITATION_POINTS = 1", insp.CITATION_POINTS, 1);
eq("A10 FALSE_ALARM_PENALTY = 1", insp.FALSE_ALARM_PENALTY, 1);
eq("A11 bands at 90/70/50", insp.INSPECTION_BANDS.map((b) => b.minPct), [90, 70, 50, 0]);
eq("A12 maxPoints = 30", insp.maxPoints(scenario), 30);
eq("A13 accessTier = member", scenario.accessTier, "member");
eq("A14 level = Beginner", scenario.level, "Beginner");

/* ---- B. Citations vs the passed record (independent transcription) ---- */
const EXPECTED = {
  "st-cartons-sprinkler": "2021 IFC §315.3.1", // spec table, fi1-013
  "rc-corridor-storage": "2021 IFC §1003.6", // fi1-027
  "sf-extinguisher-tag": "2021 IFC §906.2", // fi1-017
  "sf-extinguisher-height": "2021 IFC §906.9.1", // fi1-016
  "rc-exit-sign": "2021 IFC §1013.6.1", // SETTLED at the pass — fi1-020's §1013.6.1
  "rc-emergency-light": "2021 IFC/IBC §1008.3.4", // fi1-021
  "ex-dumpster": "2021 IFC §304.3.3", // fi1-030
  "ex-hydrant": "2021 IFC §507.5.5", // fi1-010
  "sf-pull-station": "2021 IFC §907.4.2.1", // spec as passed (bank field §907.4.2.2 named in the Pass note)
  "st-fire-door": "2021 IFC §705.2", // SETTLED at the pass — Ch. 7 opening-protectives maintenance
};
for (const h of findings) {
  eq(`B citation ${h.id}`, h.finding.citation.label, EXPECTED[h.id]);
  eq(
    `B key points at the citation ${h.id}`,
    h.options[h.finding.correctOption].startsWith(EXPECTED[h.id]),
    true,
  );
}
eq(
  "B citationPool = the 10 correct labels",
  [...scenario.citationPool].sort(),
  Object.values(EXPECTED).sort(),
);
const bank = JSON.parse(readFileSync(`${W}/data/questions/fi1.json`, "utf8"));
const bankById = new Map(bank.map((q) => [q.id, q]));
for (const h of findings) {
  const ref = h.finding.bankRef;
  if (bankById.has(ref) && ref !== "fi1-018") {
    eq(`B bank ${ref} agrees`, bankById.get(ref).citation.startsWith(h.finding.citation.label), true);
  }
}
// NAMED EXCEPTION (Pass note, tension 2): fi1-018's bank citation field
// reads §907.4.2.2 while its stem states the §907.4.2.1 location rule;
// the scenario follows the spec as passed (§907.4.2.1). This assertion
// pins the divergence of record — if the bank lane cures the field,
// this fails deliberately and the exception gets re-adjudicated.
eq(
  "B fi1-018 bank field is the named divergence (§907.4.2.2)",
  bankById.get("fi1-018").citation,
  "2021 IFC §907.4.2.2",
);
check("B fi1-020 keys §1013.6.1 (F5's settler)", bankById.get("fi1-020").citation === "2021 IFC §1013.6.1");

/* ---- C. Public projection: no key can leak ---- */
const pub = insp.publicScenario(scenario);
const pubJson = JSON.stringify(pub);
for (const field of ["correctOption", "rationale", "bankRef", "compliantNote", "citationPool", "finding"]) {
  check(`C projection has no ${field}`, !pubJson.includes(`"${field}"`));
}
eq("C projection hotspotCount", pub.hotspotCount, 13);
eq("C projection findingCount", pub.findingCount, 10);
check(
  "C projection keeps 4 options per hotspot",
  pub.zones.flatMap((z) => z.hotspots).every((h) => h.options.length === 4),
);
check(
  "C projection observations present",
  pub.zones.flatMap((z) => z.hotspots).every((h) => typeof h.observe === "string" && h.observe.length > 10),
);

/* ---- D. Scripted runs ---- */
const correctFlags = findings.map((h) => ({ hotspotId: h.id, pickIndex: h.finding.correctOption }));
const perfect = insp.gradeInspection(scenario, correctFlags);
eq("D1 perfect points", perfect.points, 30);
eq("D1 perfect pct", perfect.pct, 100);
eq("D1 perfect band", perfect.band.key, "command");
eq("D1 perfect found/cited/FA", [perfect.findingsFound, perfect.citationsCorrect, perfect.falseAlarms], [10, 10, 0]);

const faRun = insp.gradeInspection(
  scenario,
  compliant.map((h, i) => ({ hotspotId: h.id, pickIndex: i % 4 })),
);
eq("D2 all-false-alarms points floored", faRun.points, 0);
eq("D2 all-false-alarms pct", faRun.pct, 0);
eq("D2 all-false-alarms band", faRun.band.key, "first-walk");
eq("D2 all-false-alarms FA count", faRun.falseAlarms, 3);
eq("D2 all findings missed", faRun.verdicts.filter((v) => v.outcome === "missed").length, 10);

const wrongFlags = findings.map((h) => ({
  hotspotId: h.id,
  pickIndex: (h.finding.correctOption + 1) % 4,
}));
const wrongRun = insp.gradeInspection(scenario, wrongFlags);
eq("D3 all-wrong-citation points", wrongRun.points, 20);
eq("D3 all-wrong-citation pct", wrongRun.pct, 67);
eq("D3 all-wrong-citation band", wrongRun.band.key, "developing");
check(
  "D3 all outcomes found-uncited",
  wrongRun.verdicts.filter((v) => v.correctLabel).every((v) => v.outcome === "found-uncited"),
);

const mixedFlags = [
  { hotspotId: "st-cartons-sprinkler", pickIndex: 1 }, // F1 correct → 3
  { hotspotId: "rc-corridor-storage", pickIndex: 0 }, // F2 wrong → 2
  // F5 rc-exit-sign missed → 0
  { hotspotId: "sf-address-numbers", pickIndex: 0 }, // D1 false alarm → −1
  ...findings
    .filter((h) => !["st-cartons-sprinkler", "rc-corridor-storage", "rc-exit-sign"].includes(h.id))
    .map((h) => ({ hotspotId: h.id, pickIndex: h.finding.correctOption })), // 7 × 3 = 21
];
const mixed = insp.gradeInspection(scenario, mixedFlags);
eq("D4 mixed points (3+2+0−1+21)", mixed.points, 25);
eq("D4 mixed pct", mixed.pct, 83);
eq("D4 mixed band", mixed.band.key, "solid");
eq("D4 mixed counts", [mixed.findingsFound, mixed.citationsCorrect, mixed.falseAlarms], [9, 8, 1]);

const empty = insp.gradeInspection(scenario, []);
eq("D5 empty report", [empty.points, empty.pct, empty.findingsFound, empty.falseAlarms], [0, 0, 0, 0]);
eq("D5 empty left-alone compliant", empty.verdicts.filter((v) => v.outcome === "left-alone").length, 3);

const again = insp.gradeInspection(scenario, mixedFlags);
eq("D6 deterministic re-grade", JSON.stringify(again), JSON.stringify(mixed));

const oob = insp.gradeInspection(scenario, [{ hotspotId: "st-cartons-sprinkler", pickIndex: 99 }]);
eq("D7 out-of-range pick = found, uncited", [oob.points, oob.verdicts.find((v) => v.hotspotId === "st-cartons-sprinkler")?.outcome], [2, "found-uncited"]);

const dup = insp.gradeInspection(scenario, [
  { hotspotId: "ex-dumpster", pickIndex: 0 },
  { hotspotId: "ex-dumpster", pickIndex: 1 },
]);
eq("D8 duplicate flag: first wins", dup.citationsCorrect, 1);

/* ---- E. Access predicate (tier gate, both ways) ---- */
const productsStub = asUrl(
  `export function productBySlug(slug){ return slug.startsWith("plus-") ? { slug, kind: "plus_term" } : { slug, kind: "packet" }; }`,
);
const ent = await import(
  asUrl(tr("entitlements.ts", [['"./products"', `"${productsStub}"`]])),
);
const mk = (slug, expiresAt = null) => ({
  id: `e-${slug}`,
  userId: "u1",
  productSlug: slug,
  source: "purchase",
  orderId: null,
  startsAt: "2026-01-01T00:00:00.000Z",
  expiresAt,
});
check("E1 member tier: no entitlements → open", ent.canAccessInspectionScenario([], "member") === true);
check("E2 plus-or-owner: none → closed", ent.canAccessInspectionScenario([], "plus-or-owner") === false);
check("E3 plus-or-owner: PLUS term → open", ent.canAccessInspectionScenario([mk("plus-1yr", "2027-01-01T00:00:00.000Z")], "plus-or-owner") === true);
check("E4 plus-or-owner: expired PLUS → closed", ent.canAccessInspectionScenario([mk("plus-1yr", "2026-06-01T00:00:00.000Z")], "plus-or-owner") === false);
for (const slug of ["fi1-guide", "fi1-system-upgrade", "fi2-system", "cfi-guide", "guides-bundle", "systems-bundle", "career-track", "all-access"]) {
  check(`E5 plus-or-owner: ${slug} → open`, ent.canAccessInspectionScenario([mk(slug)], "plus-or-owner") === true);
}
for (const slug of ["ff1-guide", "emt-system", "ff2-guide"]) {
  check(`E6 plus-or-owner: ${slug} → closed`, ent.canAccessInspectionScenario([mk(slug)], "plus-or-owner") === false);
}
for (const slug of ["fi2-exam-room-kit", "ff1-exam-room-kit"]) {
  check(`E7 plus-or-owner: ${slug} → open (kit = owner, F-2 cure)`, ent.canAccessInspectionScenario([mk(slug)], "plus-or-owner") === true);
  check(`E7b plus-or-owner: ${slug} expired → closed`, ent.canAccessInspectionScenario([mk(slug, "2026-06-01T00:00:00.000Z")], "plus-or-owner") === false);
}

console.log(`\nINSPECTION HARNESS — pass ${pass} · fail ${fail}`);
if (failures.length) {
  console.log("FAILURES:");
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log("ALL GREEN");
