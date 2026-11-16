/**
 * Code Chase — instrument audit (the redtag-audit.mjs / tic-audit
 * pattern). Re-derives everything the game claims, from the data
 * and the pure core, never from the components:
 *
 *   1. registration + access: the slug stands as a static sibling
 *      (and NOT a dynamic lab activity), the hub door exists, the
 *      telemetry door is registered at PLUS in family "codechases",
 *      the set's own tier/pathway gate the face through labAllowed
 *      (signed-out and other-pathway owners refused; PLUS and FI-I
 *      owners admitted), the face wires the server gate, and the
 *      player never imports the staged authored file directly —
 *      the load runs through lib/codechase-data.ts (the TIC
 *      Step 7 pattern).
 *   2. the accuracy gate, as data (RE-BASED at the Step 7 loading,
 *      Oct 31, 2026): state "passed"; the served set IS the passed
 *      authored set — proven field-for-field against the staged
 *      module's export and against the PINNED canonical hash of
 *      the set as passed, so equality survives any later
 *      disposition of the staged file; the fixtures are proven
 *      NOT served (the audit's corpus, not the payload).
 *   3. the fixture census: items labeled as test data on their face,
 *      citing an invented fixture code ONLY (no real code string
 *      anywhere in a fixture), keyed leaf exists, key in range,
 *      situation in two sentences, chase at the 30s calibration.
 *   4. the passed authored set census (was: the staged census):
 *      six authored items, each re-derived from the BANK OF
 *      RECORD (data/questions/fi1.json) — question, options, and
 *      answer key verbatim, citation the banked pinpoint; keyed
 *      leaf's cite === the item's cite of record; 45s window (the
 *      format's number); at least two decoy leaves; node ids
 *      unique; situation in two sentences.
 *   5. winnability by scripted playthrough: perfect play lands
 *      every item (chase + answer); every decoy leaf resolves
 *      wrong-section; a landed chase with a wrong answer resolves
 *      answer-off; unpicked inside the window resolves unresolved,
 *      past it time-expired with the walk derived root→key; the
 *      window's boundary is inclusive.
 *   6. persistence: ccRecordRun streak semantics (clean set = all
 *      items landed; two consecutive clean sets clear; a miss
 *      resets), player wiring (pd_codechase_v1, pd_lab_queue_v1,
 *      scenario telemetry).
 *
 * Usage: node scripts/codechase-audit.mjs
 */
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");

function loadTs(absPath, fakeRequire) {
  const src = readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, fakeRequire || require);
  return mod.exports;
}

const data = loadTs(join(webapp, "lib/lab-data.ts"));
const ccStaged = loadTs(join(webapp, "lib/codechase-data-staged.ts"), (id) =>
  id === "./lab-data" ? data : {});
const ccData = loadTs(join(webapp, "lib/codechase-data.ts"), (id) =>
  id === "./lab-data" ? data : id === "./codechase-data-staged" ? ccStaged : {});
const ccCore = loadTs(join(webapp, "lib/codechase-core.ts"), (id) => (id === "./codechase-data" ? ccData : {}));
const ticStaged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? ticStaged : id === "./lab-data" ? data : {});
const b1 = loadTs(join(webapp, "lib/mayday-batch1.ts"), (id) => (id === "./lab-core" ? loadTs(join(webapp, "lib/lab-core.ts"), () => ({})) : {}));
const smokeStaged = loadTs(join(webapp, "lib/smoke-data-step5-staged.ts"), () => ({}));
const smokeData = loadTs(join(webapp, "lib/smoke-data.ts"), (id) =>
  id === "./smoke-data-step5-staged" ? smokeStaged : {});
const doorData = loadTs(join(webapp, "lib/door-data.ts"), () => ({}));
/* The lookup's module map, completed at the harness loader
 * repair (Nov 12, 2026): lib/lab-lookup.ts also imports the
 * interview/call/occupancy data and the door staged scenes —
 * unmapped, this audit died at load on the first of them
 * (INTERVIEW_SETS). Loader-only; no check changes. */
const interviewData = loadTs(join(webapp, "lib/interview-data.ts"), () => ({}));
const callData = loadTs(join(webapp, "lib/call-data.ts"), () => ({}));
const occupancyData = loadTs(join(webapp, "lib/occupancy-data.ts"), () => ({}));
const doorStaged = loadTs(join(webapp, "lib/door-data-staged.ts"), (id) =>
  id === "./door-data" ? doorData : {});
const lookup = loadTs(join(webapp, "lib/lab-lookup.ts"), (id) =>
  id === "./lab-data" ? data : id === "./mayday-batch1" ? b1 : id === "./tic-data" ? ticData
  : id === "./smoke-data" ? smokeData : id === "./door-data" ? doorData
  : id === "./interview-data" ? interviewData : id === "./call-data" ? callData
  : id === "./occupancy-data" ? occupancyData : id === "./door-data-staged" ? doorStaged : {});
const telemetry = loadTs(join(webapp, "lib/scenario-telemetry.ts"), () => ({}));

const bank = JSON.parse(readFileSync(join(webapp, "data/questions/fi1.json"), "utf8"));
const bankById = new Map(bank.map((q) => [q.id, q]));

const src = (p) => readFileSync(join(webapp, p), "utf8");
const rvSrc = src("lib/route-validity.ts");
const hubSrc = src("app/lab/page.tsx");
const pageSrc = src("app/lab/code-chase/page.tsx");
const playerSrc = src("components/CodeChase.tsx");
const ccDataSrc = src("lib/codechase-data.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { CC_SET } = ccData;
const { CC_STAGED_ITEMS } = ccStaged;
const { ccLeaves, ccPathTo, ccTurns, ccWalkTo, ccChaseScore, ccResolveItem, ccRecordRun } = ccCore;

const sentences = (s) => (s.match(/[.!?](\s|$)/g) ?? []).length;
const nodeIds = (tree) => {
  const ids = [];
  const walk = (n) => { ids.push(n.id); (n.children ?? []).forEach(walk); };
  tree.forEach(walk);
  return ids;
};

/* ---------------- 1 · Registration + access ----------------------- */
section("1 — registration + access seam");
check("route-validity: 'code-chase' stands in STATIC_SIBLINGS.lab",
  /STATIC_SIBLINGS[\s\S]*?lab: new Set\(\[[^\]]*"code-chase"/.test(rvSrc));
check("route-validity: 'code-chase' is NOT a LAB_ACTIVITY_IDS member (static/dynamic collision guard)",
  !/LAB_ACTIVITY_IDS[\s\S]*?"code-chase"/.test(rvSrc.split("const ROAD_STAGE_IDS")[0].split("LAB_ACTIVITY_IDS")[1] ?? ""));
check("hub door: /lab links the Code Chase card to /lab/code-chase",
  hubSrc.includes('href="/lab/code-chase"') && hubSrc.includes("Code Chase"));
check("scenarioDoor registry entry exists (plus, codechases)",
  (() => { const d = telemetry.scenarioDoor("code-chase"); return !!d && d.tier === "plus" && d.family === "codechases"; })());
check("the set carries its own tier/pathway of record (plus · fi1)",
  CC_SET.tier === "plus" && CC_SET.pathway === "fi1" && CC_SET.id === "code-chase");

const noAccess = { user: null, isPlus: false, canSystem: () => false };
const plusAccess = { user: { id: "u" }, isPlus: true, canSystem: () => false };
const fi1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi1" };
const fi2Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi2" };
check("labAllowed refuses a signed-out / non-owner account", lookup.labAllowed(CC_SET, noAccess) === false);
check("labAllowed admits PLUS", lookup.labAllowed(CC_SET, plusAccess) === true);
check("labAllowed admits FI-I system owners (packet-owner scope)", lookup.labAllowed(CC_SET, fi1Access) === true);
check("labAllowed refuses other-pathway owners", lookup.labAllowed(CC_SET, fi2Access) === false);
check("the face wires the server gate (getServerAccess + labAllowed + the player)",
  pageSrc.includes("getServerAccess") && pageSrc.includes("labAllowed(") && pageSrc.includes("<CodeChase set={playerSet}"));
check("the face strips the fixture corpus from the player prop once the gate has passed (retired data does not ride the payload)",
  pageSrc.includes('CC_SET.gate.state === "passed" ? { ...CC_SET, fixtures: [] } : CC_SET'));
check("the player + face never import the staged authored file directly (the load runs through the data module)",
  !/from\s+["'][^"']*codechase-data-staged/.test(playerSrc + pageSrc));
check("the data module loads the passed set by import from the staged module (the TIC Step 7 pattern)",
  /import\s*\{\s*CC_STAGED_ITEMS\s*\}\s*from\s*["']\.\/codechase-data-staged["']/.test(ccDataSrc));

/* ---------------- 2 · Gate posture -------------------------------- */
section("2 — the accuracy gate, as data (passed + loaded, Step 7)");
/* The passed set AS PASSED, pinned at the loading act (Oct 31, 2026):
 * canonical JSON of CC_STAGED_ITEMS as it stood when Eric's pass
 * landed (6 items, 19,440 bytes of canonical JSON). The served set
 * must hash to this value — equality provable independent of the
 * staged file's later disposition. */
const PASSED_SET_PIN = "5b45621b71bef955f42eb5ad6ec63bec79d11fcf39fd3bf5eca756f0a5173eb7";
const canonHash = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
check("the gate stands PASSED (Eric's accuracy pass, Oct 31, 2026)", CC_SET.gate.state === "passed");
check("the served set is the authored set: 6 chases",
  Array.isArray(CC_SET.items) && CC_SET.items.length === 6);
check("the served items stand in the passed order (cc-s1…cc-s6)",
  CC_SET.items.map((i) => i.id).join(",") === "cc-s1,cc-s2,cc-s3,cc-s4,cc-s5,cc-s6");
check("the served set IS the staged module's export (same objects, field-for-field)",
  CC_SET.items === CC_STAGED_ITEMS
  && CC_SET.items.every((it, i) => JSON.stringify(it) === JSON.stringify(CC_STAGED_ITEMS[i])));
check("the served set hashes to the PINNED canonical hash of the set as passed",
  canonHash(CC_SET.items) === PASSED_SET_PIN, PASSED_SET_PIN.slice(0, 12) + "…");
check("the staged module's export still hashes to the same pin (no drift since the pass)",
  canonHash(CC_STAGED_ITEMS) === PASSED_SET_PIN);
check("the gate note names the passed set's shape (six chases, fixtures retired)",
  /six chases/i.test(CC_SET.gate.note) && /fixtures retire/i.test(CC_SET.gate.note));
check("the player serves the authored set behind the passed gate (fixtures only behind an open one)",
  playerSrc.includes('set.gate.state === "passed" ? set.items : set.fixtures'));

/* ---------------- 3 · Fixture census ------------------------------ */
section("3 — fixtures: construction-true, doctrine-free");
for (const fx of CC_SET.fixtures) {
  const leaves = ccLeaves(fx.tree);
  const keyLeaf = leaves.find((l) => l.node.id === fx.keySectionId);
  check(`${fx.id}: labeled test data on its face`,
    /test data/i.test(fx.title) && /Fixture/i.test(fx.sourceLine) && /synthetic/i.test(fx.provenance.authority));
  check(`${fx.id}: cites the invented fixture code ONLY (no real code anywhere)`,
    leaves.every((l) => l.node.section.cite.startsWith("Fixture §"))
    && fx.cite.startsWith("Fixture §")
    && !/2021 (IFC|IBC)|NFPA \d/.test(JSON.stringify(fx)));
  check(`${fx.id}: keyed leaf exists and carries the item's cite`,
    !!keyLeaf && keyLeaf.node.section.cite === fx.cite);
  check(`${fx.id}: answer key in range, four options`,
    fx.answerKey >= 0 && fx.answerKey < fx.options.length && fx.options.length === 4);
  check(`${fx.id}: situation states in two sentences; bank-free`,
    sentences(fx.situation) === 2 && fx.bankId === "");
  check(`${fx.id}: calibration window is 30s; at least two decoy leaves`,
    fx.chaseSec === 30 && leaves.filter((l) => l.node.id !== fx.keySectionId).length >= 2);
  check(`${fx.id}: node ids unique`, new Set(nodeIds(fx.tree)).size === nodeIds(fx.tree).length);
}
check("the fixtures are NOT the served set (ids disjoint from the authored payload)",
  CC_SET.fixtures.every((f) => !CC_SET.items.some((i) => i.id === f.id)));

/* ---------------- 4 · Staged census ------------------------------- */
section("4 — the passed authored set, re-derived from the bank of record");
check("six authored items stand in the passed set", CC_STAGED_ITEMS.length === 6,
  `count ${CC_STAGED_ITEMS.length}`);
check("staged ids unique", new Set(CC_STAGED_ITEMS.map((i) => i.id)).size === CC_STAGED_ITEMS.length);
for (const item of CC_STAGED_ITEMS) {
  const leaves = ccLeaves(item.tree);
  const keyLeaf = leaves.find((l) => l.node.id === item.keySectionId);
  const bankItem = bankById.get(item.bankId);
  check(`${item.id}: rides bank item ${item.bankId} — question, options, key VERBATIM`,
    !!bankItem && item.question === bankItem.stem
    && JSON.stringify(item.options) === JSON.stringify(bankItem.options)
    && item.answerKey === bankItem.answerIndex);
  check(`${item.id}: citation is the banked pinpoint (${item.cite})`,
    !!bankItem && bankItem.citation.startsWith(item.cite) && /^2021 I(FC|BC) §/.test(item.cite));
  check(`${item.id}: keyed leaf exists and carries the cite of record`,
    !!keyLeaf && keyLeaf.node.section.cite === item.cite);
  check(`${item.id}: the format's window (45s)`, item.chaseSec === 45);
  check(`${item.id}: at least two decoy leaves in the tree`,
    leaves.filter((l) => l.node.id !== item.keySectionId).length >= 2);
  check(`${item.id}: situation states in two sentences`, sentences(item.situation) === 2);
  check(`${item.id}: node ids unique`, new Set(nodeIds(item.tree)).size === nodeIds(item.tree).length);
}

/* ---------------- 5 · Winnability --------------------------------- */
section("5 — winnability by scripted playthrough (core, not components)");
const allItems = [...CC_SET.fixtures, ...CC_STAGED_ITEMS];
for (const item of allItems) {
  const leaves = ccLeaves(item.tree);
  const par = ccTurns(ccPathTo(item.tree, item.keySectionId) ?? []);
  const perfect = ccResolveItem(item, { pickedLeafId: item.keySectionId, elapsedSec: 9, turnsTaken: par, answerPick: item.answerKey });
  check(`${item.id}: perfect play LANDS (chase + answer)`,
    perfect.outcome === "landed" && perfect.chase.landed && perfect.answer.correct);
  const decoys = leaves.filter((l) => l.node.id !== item.keySectionId);
  check(`${item.id}: every decoy leaf resolves wrong-section (${decoys.length} decoys)`,
    decoys.every((d) => ccResolveItem(item, { pickedLeafId: d.node.id, elapsedSec: 9, turnsTaken: par, answerPick: null }).outcome === "wrong-section"));
  const wrongPick = (item.answerKey + 1) % item.options.length;
  check(`${item.id}: landed chase + wrong answer resolves answer-off`,
    ccResolveItem(item, { pickedLeafId: item.keySectionId, elapsedSec: 9, turnsTaken: par, answerPick: wrongPick }).outcome === "answer-off");
  check(`${item.id}: untouched inside the window is unresolved; past it, time-expired`,
    ccResolveItem(item, { pickedLeafId: null, elapsedSec: item.chaseSec - 1, turnsTaken: 0, answerPick: null }).outcome === "unresolved"
    && ccResolveItem(item, { pickedLeafId: null, elapsedSec: item.chaseSec + 1, turnsTaken: 0, answerPick: null }).outcome === "time-expired");
  check(`${item.id}: the window's boundary is inclusive (exactly ${item.chaseSec}s lands)`,
    ccChaseScore(item, item.keySectionId, item.chaseSec, par).landed === true);
  const walk = ccWalkTo(item);
  const path = ccPathTo(item.tree, item.keySectionId) ?? [];
  check(`${item.id}: the walk derives root→key (par ${par} turns)`,
    walk.length === path.length && walk[walk.length - 1] === path[path.length - 1].label && par >= 1);
}

/* ---------------- 6 · Persistence --------------------------------- */
section("6 — persistence + player wiring");
{
  let store = { rounds: {} };
  const total = CC_SET.items.length; // the served (passed) set's run total
  let r = ccRecordRun(store, CC_SET.id, { landed: total - 1, total });
  store = r.store;
  check("a set with a miss records no streak", r.stat.streak === 0 && r.stat.cleared === false && r.stat.lastLanded === total - 1);
  r = ccRecordRun(store, CC_SET.id, { landed: total, total }); store = r.store;
  check("one clean set starts the streak", r.stat.streak === 1 && r.stat.cleared === false);
  r = ccRecordRun(store, CC_SET.id, { landed: total, total }); store = r.store;
  check("two consecutive clean sets clear the set", r.stat.streak === 2 && r.stat.cleared === true && r.stat.roundsDone === 3);
  r = ccRecordRun(store, CC_SET.id, { landed: 0, total }); store = r.store;
  check("a miss resets the streak; the clear stands", r.stat.streak === 0 && r.stat.cleared === true);
}
check("the player wires pd_codechase_v1 + the shared pd_lab_queue_v1 (two-limb keys)",
  playerSrc.includes('"pd_codechase_v1"') && playerSrc.includes('"pd_lab_queue_v1"')
  && playerSrc.includes(':chase') && playerSrc.includes(':answer'));
check("the player wires scenario telemetry on the set id",
  playerSrc.includes("useScenarioTelemetry(set.id)"));

console.log(lines.join("\n"));
console.log(`\nCODECHASE AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
