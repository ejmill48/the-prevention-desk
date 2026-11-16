// Topic-tag aggregation — worked check (topic-tag aggregation
// conform, Nov 13, 2026). Exercises the SHIPPED machinery
// (lib/inspection-scenes.ts gradeSceneRead + aggregateSceneTopics)
// against the five seated scene documents of record, following
// the inspection-harness transpile-and-import pattern. The
// expectations below are transcribed from Division's tags filing
// (the consumption rule + the scenes' keyed tags), NOT derived
// from the code under test.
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
  if (cond) pass += 1;
  else {
    fail += 1;
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
  }
}
function eq(name, a, b) {
  check(name, JSON.stringify(a) === JSON.stringify(b), `got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
}

const inspectionUrl = asUrl(tr("inspection.ts"));
const scenes = await import(asUrl(tr("inspection-scenes.ts", [["./inspection", inspectionUrl]])));
const { gradeSceneRead, aggregateSceneTopics, INSPECTION_TOPIC_ORDER } = scenes;

const load = (f) => JSON.parse(readFileSync(`${W}/data/inspections/${f}`, "utf8"));
const SCENES = {
  eventHall: load("scene-event-hall.json"),
  store: load("scene-store.json"),
  warehouse: load("scene-warehouse.json"),
  office: load("scene-office.json"),
  stripMall: load("scene-strip-mall.json"),
};
const perfect = (s) => s.reads.map((r) => ({ readId: r.id, saidPresent: r.present }));
const topic = (grade, tag) => grade.topics.find((t) => t.tag === tag);

/* ---- V. Vocabulary census: every keyed tag sits in the filing's
 * vocabulary, and the print order is the filing's order ---- */
eq("V1 topic order is the filing's vocabulary order", [...INSPECTION_TOPIC_ORDER], [
  "egress",
  "extinguishers",
  "sprinkler-protection",
  "storage",
  "alarm-and-detection",
  "housekeeping",
  "occupancy",
]);
const allTags = Object.values(SCENES).flatMap((s) => s.reads.flatMap((r) => r.tags));
check(
  "V2 every keyed tag in the five scenes sits inside the vocabulary",
  allTags.every((t) => INSPECTION_TOPIC_ORDER.includes(t)),
  `tags seen: ${[...new Set(allTags)].join(", ")}`,
);

/* ---- A. Strengths stand open — a perfect Office run: every
 * scored topic prints with hits == scored and no misses ---- */
{
  const g = gradeSceneRead(SCENES.office, perfect(SCENES.office));
  eq("A1 office topics print in vocabulary order", g.topics.map((t) => t.tag), [
    "egress",
    "extinguishers",
    "storage",
    "alarm-and-detection",
    "occupancy",
  ]);
  check(
    "A2 every office topic is all strengths, no misses behind any door",
    g.topics.every((t) => t.hits === t.scored && t.misses.length === 0 && t.strengths.length === t.scored),
  );
  eq("A3 the pillar cluster aggregates under alarm-and-detection, 1/1", [
    topic(g, "alarm-and-detection").scored,
    topic(g, "alarm-and-detection").hits,
  ], [1, 1]);
  eq("A4 office egress scores the elevator + the three egress-tagged absences", topic(g, "egress").scored, 4);
}

/* ---- B. Miss-doors aggregate by topic — a Strip-Mall run with
 * two misses: the aisle presence read, and ONE compound absence
 * read (the second-extinguisher absence, which keys egress +
 * extinguishers + sprinkler-protection) ---- */
const stripRun = (() => {
  const miss = new Set(["sm-aisle", "sm-no-second-extinguisher"]);
  const judgments = SCENES.stripMall.reads.map((r) => ({
    readId: r.id,
    saidPresent: miss.has(r.id) ? !r.present : r.present,
  }));
  return gradeSceneRead(SCENES.stripMall, judgments);
})();
{
  const g = stripRun;
  eq("B1 strip-mall topics print in vocabulary order", g.topics.map((t) => t.tag), [
    "egress",
    "extinguishers",
    "sprinkler-protection",
    "storage",
    "housekeeping",
    "occupancy",
  ]);
  eq("B2 egress: 6 scored (aisle + the five absence reads), 4 hits, both misses behind its door", [
    topic(g, "egress").scored,
    topic(g, "egress").hits,
    topic(g, "egress").misses.map((v) => v.readId),
  ], [6, 4, ["sm-aisle", "sm-no-second-extinguisher"]]);
  eq("B3 extinguishers: the missed absence read stands behind its door; the extinguisher read stands open as a strength", [
    topic(g, "extinguishers").misses.map((v) => v.readId),
    topic(g, "extinguishers").strengths.map((v) => v.readId),
  ], [["sm-no-second-extinguisher"], ["sm-extinguisher", "sm-no-exit-sign", "sm-no-posters", "sm-no-egress-storage", "sm-no-blocked-head"]]);
  eq("B4 sprinkler-protection: the same missed read behind its door — one miss, three doors, per its keyed classes", [
    topic(g, "sprinkler-protection").misses.map((v) => v.readId),
  ], [["sm-no-second-extinguisher"]]);
  eq("B5 storage is untouched by the misses: 1/1, no door", [
    topic(g, "storage").scored,
    topic(g, "storage").hits,
    topic(g, "storage").misses.length,
  ], [1, 1, 0]);
  eq("B6 accounting: topic scored counts sum to the verdicts' carried tags", 
    g.topics.reduce((n, t) => n + t.scored, 0),
    g.verdicts.reduce((n, v) => n + v.tags.length, 0),
  );
  const behindDoors = new Set(g.topics.flatMap((t) => t.misses.map((v) => v.readId)));
  const standingOpen = new Set(g.topics.flatMap((t) => t.strengths.map((v) => v.readId)));
  check(
    "B7 no verdict is lost: every missed read stands behind >= 1 door, every hit read stands open somewhere",
    g.verdicts.every((v) => (v.hit ? standingOpen.has(v.readId) : behindDoors.has(v.readId))),
  );
}

/* ---- C. Coverage honesty — an Event Hall run: topics no scored
 * entry carries never print ---- */
{
  const g = gradeSceneRead(SCENES.eventHall, perfect(SCENES.eventHall));
  eq("C1 event-hall prints exactly its scored topics", g.topics.map((t) => t.tag), [
    "egress",
    "extinguishers",
    "storage",
    "occupancy",
  ]);
  check(
    "C2 sprinkler-protection / alarm-and-detection / housekeeping never report",
    !g.topics.some((t) => ["sprinkler-protection", "alarm-and-detection", "housekeeping"].includes(t.tag)),
  );
}

/* ---- D. The standalone aggregator agrees with the grade's ---- */
{
  const g = gradeSceneRead(SCENES.warehouse, perfect(SCENES.warehouse));
  eq("D1 aggregateSceneTopics(verdicts) == grade.topics", aggregateSceneTopics(g.verdicts), g.topics);
}

console.log(`\nPASS ${pass} · FAIL ${fail}`);
if (failures.length) {
  console.log("FAILURES:");
  for (const f of failures) console.log(`  - ${f}`);
}

/* The Strip-Mall run of section B, rendered as the summary
 * reports it (strengths counted open; misses named per door). */
console.log("\nWORKED SUMMARY — Strip-Mall run, two misses (sm-aisle · sm-no-second-extinguisher):");
for (const t of stripRun.topics) {
  console.log(
    `  ${t.tag}: ${t.hits} of ${t.scored} reads right` +
      (t.misses.length ? ` · door holds: ${t.misses.map((v) => v.readId).join(", ")}` : " · no door"),
  );
}
process.exit(fail ? 1 : 0);
