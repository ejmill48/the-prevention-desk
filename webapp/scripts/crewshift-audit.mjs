/**
 * "The Crew Shift" — build audit (New Training Formats §4, Oct 31, 2026).
 *
 * Method — exercise the SHIPPED pure machinery (lib/crewshift-
 * data.ts + lib/crewshift-core.ts) and the chassis seams
 * (lib/lab-lookup.ts's labAllowed, lib/scenario-telemetry.ts,
 * lib/route-validity.ts) exactly as the player plays them, and
 * prove the build's named verifications as enumerated checks:
 *  1. Registration + access: the static-sibling route stands in
 *     route-validity (and "crew-shift" is NOT a LAB_ACTIVITY_IDS
 *     member — no dynamic twin of the slug may stand); the hub
 *     door stands; the scenarioDoor entry stands (crewshifts,
 *     plus); labAllowed refuses locked/other-pathway accounts
 *     and admits PLUS + FF-I system owners; the face wires the
 *     server gate; the player never imports the staged file —
 *     the served data module imports it (the Step 7 load).
 *  2. Gate posture: the gate stands PASSED as data (Eric's pass,
 *     Oct 31, 2026); the served set IS the staged export — the
 *     load is an import, proven by object identity, per-scenario
 *     JSON equality, and the pin struck at the loading act; the
 *     fixtures are NOT the served set.
 *  3. Fixtures: the audit's test corpus (retired from the served
 *     payload at the load) — labeled test data, invented fixture
 *     department only; every commitment's after-action line
 *     carries the construction-true marker, and no real-doctrine
 *     source (NFPA / IFSTA / NFPA numbers) appears anywhere in
 *     the fixture corpus.
 *  4. The passed authored set: census per scenario — exactly
 *     four beats, exactly four commitments per beat, exactly one
 *     held + one thin per beat, unique ids across both sets, the
 *     staged source line on every scenario (as passed).
 *  5. Shape census shared by both sets + the positional-tell
 *     guard: held positions spread over at least three distinct
 *     slots in each set.
 *  6. Winnability census over BOTH sets by scripted playthrough
 *     against the pure core: the all-held playthrough FULLY
 *     HOLDS every scenario; any single non-held commitment
 *     breaks the fully-held state and reads thin/missed as
 *     authored; a run of perfect scenarios is CLEAN and one
 *     miss breaks it; the after-action walk derives from the
 *     picks — four beats in order, each line the picked
 *     option's own authored text.
 *  7. Persistence: the pd_crewshift_v1 store shape via
 *     csRecordRun (clean streak + clearing), the shared miss
 *     queue wiring in the player source, per-beat queue keys.
 *
 * Usage: node scripts/crewshift-audit.mjs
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
const csStaged = loadTs(join(webapp, "lib/crewshift-data-staged.ts"), () => ({}));
const csData = loadTs(join(webapp, "lib/crewshift-data.ts"), (id) =>
  id === "./crewshift-data-staged" ? csStaged : id === "./lab-data" ? data : {});
const csCore = loadTs(join(webapp, "lib/crewshift-core.ts"), (id) => (id === "./crewshift-data" ? csData : {}));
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

const src = (p) => readFileSync(join(webapp, p), "utf8");
const rvSrc = src("lib/route-validity.ts");
const hubSrc = src("app/lab/page.tsx");
const pageSrc = src("app/lab/crew-shift/page.tsx");
const playerSrc = src("components/CrewShift.tsx");
const csDataSrc = src("lib/crewshift-data.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { CS_SET } = csData;
const { CS_STAGED_SCENARIOS } = csStaged;
const { csScoreScenario, csResolveRun, csAfterAction, csRecordRun } = csCore;

/* ---------------- 1 · Registration + access ----------------------- */
section("1 — registration + access seam");
check("route-validity: 'crew-shift' stands in STATIC_SIBLINGS.lab",
  /STATIC_SIBLINGS[\s\S]*?lab: new Set\(\[[^\]]*"crew-shift"/.test(rvSrc));
check("route-validity: 'crew-shift' is NOT a LAB_ACTIVITY_IDS member (static/dynamic collision guard)",
  !/"crew-shift"/.test(rvSrc.split("LAB_ACTIVITY_IDS")[1]?.split("];")[0] ?? ""));
check("hub door: /lab links The Crew Shift card to /lab/crew-shift",
  hubSrc.includes('href="/lab/crew-shift"'));
check("scenarioDoor registry entry exists (plus, crewshifts) at the route slug",
  (() => { const d = telemetry.scenarioDoor("crew-shift"); return !!d && d.tier === "plus" && d.family === "crewshifts"; })());
check("the set carries its own tier/pathway of record (plus · ff1, the lead set's rule)",
  CS_SET.tier === "plus" && CS_SET.pathway === "ff1" && CS_SET.id === "crew-shift");

const noAccess = { user: null, isPlus: false, canSystem: () => false };
const plusAccess = { user: { id: "u" }, isPlus: true, canSystem: () => false };
const ff1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "ff1" };
const fi1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi1" };
check("labAllowed refuses a signed-out / non-owner account", lookup.labAllowed(CS_SET, noAccess) === false);
check("labAllowed admits PLUS", lookup.labAllowed(CS_SET, plusAccess) === true);
check("labAllowed admits FF-I system owners (packet-owner scope)", lookup.labAllowed(CS_SET, ff1Access) === true);
check("labAllowed refuses other-pathway owners", lookup.labAllowed(CS_SET, fi1Access) === false);
check("coexistence: findActivity('crew-shift') does NOT resolve — the slug belongs to the static route alone",
  lookup.findActivity("crew-shift") === null);
check("the face wires the server gate (getServerAccess + labAllowed + the player)",
  pageSrc.includes("getServerAccess") && pageSrc.includes("labAllowed(CS_SET, access)") && pageSrc.includes("<CrewShift set={playerSet}"));
check("the face strips the fixture corpus from the player prop once the gate has passed (retired data does not ride the payload)",
  pageSrc.includes('CS_SET.gate.state === "passed" ? { ...CS_SET, fixtures: [] } : CS_SET'));
check("the player never imports the staged authored file (comments may name it; no import may)",
  !/import[^;]*crewshift-data-staged/.test(playerSrc)
  && !/from\s+["'][^"']*crewshift-data-staged/.test(playerSrc));
check("the served data module imports the staged set (the Step 7 load — an import, so the passed bytes never move)",
  /import\s*\{\s*CS_STAGED_SCENARIOS\s*\}\s*from\s*["']\.\/crewshift-data-staged["']/.test(csDataSrc));

/* ---------------- 2 · Gate posture -------------------------------- */
section("2 — the accuracy gate, as data");
const sha256 = (s) => createHash("sha256").update(s).digest("hex");
/* The pin struck at the loading act: sha256 of the canonical JSON
 * of the passed set as it stood when the pass landed — struck at
 * the first load (Oct 31, 2026) over 3 scenarios (cs-s1…cs-s3),
 * 50,503 bytes (sha256 5539d53e…), and RE-STRUCK at the cs-s4
 * expansion load (Nov 12, 2026) over the four-scenario set as
 * passed, 59,788 bytes. Embedded so equality stays provable
 * whatever the staged file's later disposition. */
const PASSED_SET_PIN = "2a9828ee9423a8e95c820bf14a53446da046001465d51dc8eb46fa00a92b0916";
check("the gate stands PASSED (Eric's pass landed Oct 31, 2026)", CS_SET.gate.state === "passed");
check("the served set IS the staged export — the very objects (the load is an import)", CS_SET.scenarios === CS_STAGED_SCENARIOS);
check("served set == staged set, per-scenario JSON equality in passed order",
  CS_SET.scenarios.length === CS_STAGED_SCENARIOS.length
  && CS_SET.scenarios.every((s, i) => JSON.stringify(s) === JSON.stringify(CS_STAGED_SCENARIOS[i])));
check("both the served set and the staged export hash to the pin struck at the loading act",
  sha256(JSON.stringify(CS_SET.scenarios)) === PASSED_SET_PIN
  && sha256(JSON.stringify(CS_STAGED_SCENARIOS)) === PASSED_SET_PIN,
  `canonical JSON ${Buffer.byteLength(JSON.stringify(CS_STAGED_SCENARIOS))} B · sha256 ${PASSED_SET_PIN.slice(0, 8)}…`);
check("the player serves the authored set behind the passed gate (its served-set wiring)",
  playerSrc.includes('set.gate.state === "passed" ? set.scenarios : set.fixtures'));
check("the fixtures are NOT the served set (ids disjoint — they stand as the audit corpus)",
  CS_SET.fixtures.every((f) => !CS_SET.scenarios.some((s) => s.id === f.id)));
check("the gate note names the passed state (the batch of three + the cs-s4 expansion, each on its own pass)",
  /PASSED/i.test(CS_SET.gate.note) && /first batch of three/i.test(CS_SET.gate.note)
  && /cs-s4/i.test(CS_SET.gate.note) && /Nov 12, 2026/.test(CS_SET.gate.note));

/* ---------------- shared scenario-shape census --------------------- */
function scenarioShape(s) {
  check(`${s.id}: exactly four beats`, s.beats.length === 4);
  check(`${s.id}: beat ids unique inside the scenario`,
    new Set(s.beats.map((b) => b.id)).size === s.beats.length);
  check(`${s.id}: every beat offers exactly four commitments`,
    s.beats.every((b) => b.options.length === 4));
  check(`${s.id}: every beat carries exactly one held and one thin commitment (the third and fourth are refused)`,
    s.beats.every((b) => b.options.filter((o) => o.read === "held").length === 1
      && b.options.filter((o) => o.read === "thin").length === 1
      && b.options.filter((o) => o.read === "missed").length === 2));
  check(`${s.id}: every commitment is whole (action · rationale · consequence · after-action line, none empty)`,
    s.beats.every((b) => b.options.every((o) =>
      o.action.length > 0 && o.rationale.length > 0 && o.consequence.length > 0 && o.afterText.length > 0)));
  check(`${s.id}: the opening names its dispatch and its fact that doesn't fit`,
    s.dispatch.length > 0 && s.oddFact.length > 0);
}

function scenarioShapeS4(s) {
  /* cs-s4's shape, as authored at the Division desk, PLI-verified
   * (re-pin filing 9ce90dbe…) and passed whole (Nov 12, 2026): the
   * pack's form note states it plainly — each HELD commitment
   * carries action · rationale · consequence · afterText; each
   * thin/missed commitment carries its text + consequence only;
   * and the reads run held · thin · missed · thin per beat. The
   * batch-1 shape law above is NOT relaxed for the batch — this
   * scenario carries the shape it was passed in, asserted exactly. */
  check(`${s.id}: exactly four beats`, s.beats.length === 4);
  check(`${s.id}: beat ids unique inside the scenario`,
    new Set(s.beats.map((b) => b.id)).size === s.beats.length);
  check(`${s.id}: every beat offers exactly four commitments`,
    s.beats.every((b) => b.options.length === 4));
  check(`${s.id}: every beat carries exactly one held, two thin and one missed commitment (the reads as authored + verified)`,
    s.beats.every((b) => b.options.filter((o) => o.read === "held").length === 1
      && b.options.filter((o) => o.read === "thin").length === 2
      && b.options.filter((o) => o.read === "missed").length === 1));
  check(`${s.id}: held commitments are whole (action · rationale · consequence · after-action line, none empty)`,
    s.beats.every((b) => b.options.filter((o) => o.read === "held").every((o) =>
      o.action.length > 0 && o.rationale.length > 0 && o.consequence.length > 0 && o.afterText.length > 0)));
  check(`${s.id}: non-held commitments carry their text + consequence, with rationale and after-action line empty — the as-passed form (the pack's form note)`,
    s.beats.every((b) => b.options.filter((o) => o.read !== "held").every((o) =>
      o.action.length > 0 && o.consequence.length > 0 && o.rationale === "" && o.afterText === "")));
  check(`${s.id}: the opening names its dispatch and its fact that doesn't fit`,
    s.dispatch.length > 0 && s.oddFact.length > 0);
}

/* ---------------- 3 · Fixtures ------------------------------------ */
section("3 — fixtures: the audit's test corpus (retired from the served payload)");
const fx = CS_SET.fixtures;
check("every fixture is labeled test data on its face", fx.every((s) => /Fixture/.test(s.sourceLine) && /test data/i.test(s.sourceLine)));
check("every fixture commitment's after-action line carries the construction-true marker",
  fx.every((s) => s.beats.every((b) => b.options.every((o) => /true by construction/.test(o.afterText)))));
check("fixture scenarios assert no real doctrine (no NFPA / IFSTA / Essentials anywhere in the fixture corpus)",
  fx.every((s) => !/NFPA|IFSTA|Essentials/.test(JSON.stringify(s))));
for (const s of fx) scenarioShape(s);
check("fixture held positions spread (no positional tell: at least three distinct slots)",
  new Set(fx.flatMap((s) => s.beats.map((b) => b.options.findIndex((o) => o.read === "held")))).size >= 3,
  [...new Set(fx.flatMap((s) => s.beats.map((b) => b.options.findIndex((o) => o.read === "held"))))].sort().join(","));

/* ---------------- 4 · The staged authored set ---------------------- */
section("4 — the passed authored set census");
const staged = CS_STAGED_SCENARIOS;
check("passed-set census: 4 scenarios — the lead desk's first batch of three (the filing's three-per-desk shape) + cs-s4, the station-side expansion", staged.length === 4);
check("unique scenario ids across both sets", new Set([...fx, ...staged].map((s) => s.id)).size === fx.length + staged.length);
const CS_S4_SOURCE_LINE = "Composed at the Division desk on P&D's Crew Shift scope ruling (Nov 11, 2026): board postings as truth-layer data over CD's blank-by-design boards; gear-state reads keyed to the banks' PLI-checked leaves (ff1-044 · ff1-040 · ff2-149); citations at the estate's staged granularity (NFPA 1010 (2024) JPR areas · IFSTA Essentials 8e). Staged for PLI verification and the founder's accuracy pass; serves before neither.";
check("every passed scenario wears its source line as passed (byte-preservation outranks comment freshness)",
  staged.filter((s) => s.id !== "cs-s4").every((s) => /staged for the founder's accuracy pass/i.test(s.sourceLine))
  && staged.find((s) => s.id === "cs-s4")?.sourceLine === CS_S4_SOURCE_LINE);
check("every passed scenario is authored for the FF company-level desk (the lead desk)",
  staged.every((s) => /FF company-level/.test(s.desk)));
for (const s of staged) (s.id === "cs-s4" ? scenarioShapeS4 : scenarioShape)(s);
check("passed-set held positions spread (no positional tell: at least three distinct slots)",
  new Set(staged.flatMap((s) => s.beats.map((b) => b.options.findIndex((o) => o.read === "held")))).size >= 3,
  [...new Set(staged.flatMap((s) => s.beats.map((b) => b.options.findIndex((o) => o.read === "held"))))].sort().join(","));

/* ---------------- 5 · Winnability census --------------------------- */
section("5 — scripted playthroughs: every scenario winnable, reads as authored");
function heldPicks(s) { return s.beats.map((b) => b.options.findIndex((o) => o.read === "held")); }
for (const s of [...fx, ...staged]) {
  const res = csScoreScenario(s, heldPicks(s));
  check(`${s.id}: the all-held playthrough FULLY HOLDS the scenario`, res.fullyHeld === true && res.held === 4 && res.total === 4);
  const breakOne = s.beats.every((b, bi) => {
    const alt = b.options.findIndex((o) => o.read !== "held");
    const picks = heldPicks(s).map((p, j) => (j === bi ? alt : p));
    const r = csScoreScenario(s, picks);
    return r.fullyHeld === false && r.held === 3 && r.beats[bi].read === b.options[alt].read;
  });
  check(`${s.id}: any single non-held commitment breaks fully-held and reads as authored (thin/missed)`, breakOne);
  const walk = csAfterAction(s, heldPicks(s));
  check(`${s.id}: the after-action walk derives from the picks — four beats in order, each line the picked commitment's own`,
    walk.length === 4 && walk.every((w, i) =>
      w.beatTitle === s.beats[i].title
      && w.result.afterText === s.beats[i].options[heldPicks(s)[i]].afterText
      && w.result.consequence === s.beats[i].options[heldPicks(s)[i]].consequence
      && w.result.action === s.beats[i].options[heldPicks(s)[i]].action));
}
check("run resolution: every served scenario fully held makes a CLEAN run",
  (() => { const r = csResolveRun(CS_SET.scenarios.map((s) => ({ scenario: s, picks: heldPicks(s) })));
    return r.clean === true && r.held === 16 && r.total === 16 && r.fullyHeld === 4; })());
check("run resolution: one thin commitment breaks the clean, held count drops by exactly one",
  (() => { const plays = CS_SET.scenarios.map((s) => ({ scenario: s, picks: heldPicks(s) }));
    const thin = CS_SET.scenarios[0].beats[1].options.findIndex((o) => o.read === "thin");
    plays[0] = { scenario: CS_SET.scenarios[0], picks: heldPicks(CS_SET.scenarios[0]).map((p, j) => (j === 1 ? thin : p)) };
    const r = csResolveRun(plays); return r.clean === false && r.held === 15 && r.fullyHeld === 3; })());

/* ---------------- 6 · Persistence + queue seams -------------------- */
section("6 — persistence + telemetry seams");
{
  let st = csRecordRun({ rounds: {} }, "set", { held: 8, total: 8, clean: true }, "2026-10-31");
  check("store: a first clean run records round 1, clean streak 1, not yet cleared",
    st.stat.roundsDone === 1 && st.stat.streak === 1 && st.stat.cleared === false && st.stat.bestHeld === 8);
  st = csRecordRun(st.store, "set", { held: 8, total: 8, clean: true }, "2026-10-31");
  check("store: a second clean run clears the set (the two-clean discipline)",
    st.stat.streak === 2 && st.stat.cleared === true);
  st = csRecordRun(st.store, "set", { held: 7, total: 8, clean: false }, "2026-11-01");
  check("store: a non-clean run resets the clean streak, keeps the clear and the best",
    st.stat.streak === 0 && st.stat.cleared === true && st.stat.lastHeld === 7 && st.stat.bestHeld === 8);
}
check("player wires the per-device store (pd_crewshift_v1) and the shared miss queue (pd_lab_queue_v1)",
  playerSrc.includes('"pd_crewshift_v1"') && playerSrc.includes('"pd_lab_queue_v1"'));
check("player wires scenario telemetry on the set id",
  playerSrc.includes("useScenarioTelemetry(set.id)"));
check("player keys the miss queue per beat (<scenario>:<beatId>)",
  playerSrc.includes("`${scenario.id}:${b.beatId}`"));

console.log(lines.join("\n"));
console.log(`\nCREWSHIFT AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail === 0 ? 0 : 1);
