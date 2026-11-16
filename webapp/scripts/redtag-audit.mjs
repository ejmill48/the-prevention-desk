/**
 * "The Red Tag" — build audit (the fused format, Oct 31, 2026).
 *
 * Method — exercise the SHIPPED pure machinery (lib/redtag-data.ts +
 * lib/redtag-core.ts) and the chassis seams (lib/lab-lookup.ts's
 * labAllowed, lib/scenario-telemetry.ts, lib/route-validity.ts)
 * exactly as the player plays them, and prove the build's named
 * verifications as enumerated checks:
 *  1. Registration + access: the static-sibling route stands in
 *     route-validity (and NOT in the [activity] id set — the
 *     collision guard); the hub door stands; the scenarioDoor entry
 *     stands; labAllowed refuses locked/other-pathway accounts and
 *     admits PLUS + FI-I system owners; the face wires the server
 *     gate; the player never imports the staged file directly — the
 *     load runs through lib/redtag-data.ts (the TIC Step 7 pattern).
 *  2. Gate posture (RE-BASED at the Step 7 loading, Oct 31, 2026):
 *     the gate stands PASSED as data; the served set IS the passed
 *     authored set — proven field-for-field against the staged
 *     module's export and against the PINNED canonical hash of the
 *     set as passed (below), so equality survives any later
 *     disposition of the staged file.
 *  3. Fixtures: labeled test data, invented-code cites only, keys
 *     re-proved by scripted playthroughs against the pure core —
 *     and proven NOT served (the audit's corpus, not the payload).
 *  4. The passed authored set (was: the staged grey set): census per
 *     scene — exactly one planted violation, the autopsy palette
 *     intact, the key leaf's cite === the scene's cite of record,
 *     decoys present, 45 s windows, coordinates in bounds; rt-s4's
 *     subsection-depth flag carried as written in its feedback.
 *  5. Winnability census over BOTH sets: a perfect playthrough
 *     lands every scene; exactly one leaf per scene can land (no
 *     decoy lands); wrong-section and time-expired resolve as
 *     named; the chase boundary is inclusive; the missed-window
 *     walk derives from the tree.
 *  6. Persistence: the pd_redtag_v1 store shape via rtRecordRun
 *     (streak + two-clean-days-style clearing on the TicRoundStat
 *     discipline: two consecutive clean sets), the shared miss
 *     queue wiring in the player source.
 *
 * Usage: node scripts/redtag-audit.mjs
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
const rtStaged = loadTs(join(webapp, "lib/redtag-data-staged.ts"), (id) =>
  id === "./lab-data" ? data : {});
const rtData = loadTs(join(webapp, "lib/redtag-data.ts"), (id) =>
  id === "./lab-data" ? data : id === "./redtag-data-staged" ? rtStaged : {});
const rtCore = loadTs(join(webapp, "lib/redtag-core.ts"), (id) => (id === "./redtag-data" ? rtData : {}));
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
const pageSrc = src("app/lab/red-tag/page.tsx");
const playerSrc = src("components/RedTag.tsx");
const rtDataSrc = src("lib/redtag-data.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { RT_SET } = rtData;
const { RT_STAGED_SCENES } = rtStaged;
const { rtLeaves, rtPathTo, rtTurns, rtWalkTo, rtChaseScore, rtResolveScene, rtRecordRun } = rtCore;

/* ---------------- 1 · Registration + access ----------------------- */
section("1 — registration + access seam");
check("route-validity: 'red-tag' stands in STATIC_SIBLINGS.lab",
  /STATIC_SIBLINGS[\s\S]*?lab: new Set\(\[[^\]]*"red-tag"/.test(rvSrc));
check("route-validity: 'red-tag' is NOT a LAB_ACTIVITY_IDS member (static/dynamic collision guard)",
  !/LAB_ACTIVITY_IDS[\s\S]*?"red-tag"/.test(rvSrc.split("const ROAD_STAGE_IDS")[0].split("LAB_ACTIVITY_IDS")[1] ?? ""));
check("hub door: /lab links The Red Tag card to /lab/red-tag",
  hubSrc.includes('href="/lab/red-tag"') && hubSrc.includes("The Red Tag"));
check("scenarioDoor registry entry exists (plus, redtags)",
  (() => { const d = telemetry.scenarioDoor("red-tag"); return !!d && d.tier === "plus" && d.family === "redtags"; })());
check("the set carries its own tier/pathway of record (plus · fi1)",
  RT_SET.tier === "plus" && RT_SET.pathway === "fi1" && RT_SET.id === "red-tag");

const noAccess = { user: null, isPlus: false, canSystem: () => false };
const plusAccess = { user: { id: "u" }, isPlus: true, canSystem: () => false };
const fi1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi1" };
const fi2Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi2" };
check("labAllowed refuses a signed-out / non-owner account", lookup.labAllowed(RT_SET, noAccess) === false);
check("labAllowed admits PLUS", lookup.labAllowed(RT_SET, plusAccess) === true);
check("labAllowed admits FI-I system owners (packet-owner scope)", lookup.labAllowed(RT_SET, fi1Access) === true);
check("labAllowed refuses other-pathway owners", lookup.labAllowed(RT_SET, fi2Access) === false);
check("the face wires the server gate (getServerAccess + labAllowed + the player)",
  pageSrc.includes("getServerAccess") && pageSrc.includes("labAllowed(RT_SET, access)") && pageSrc.includes("<RedTag set={playerSet}"));
check("the face strips the fixture corpus from the player prop once the gate has passed (retired data does not ride the payload)",
  pageSrc.includes('RT_SET.gate.state === "passed" ? { ...RT_SET, fixtures: [] } : RT_SET'));
check("the player never imports the staged authored file directly (the load runs through the data module)",
  !/(^|\n)\s*import[^;]*redtag-data-staged/.test(playerSrc)
  && !/(^|\n)\s*import[^;]*from\s+["'][^"']*redtag-data-staged/.test(playerSrc));
check("the data module loads the passed set by import from the staged module (the TIC Step 7 pattern)",
  /import\s*\{\s*RT_STAGED_SCENES\s*\}\s*from\s*["']\.\/redtag-data-staged["']/.test(rtDataSrc));

/* ---------------- 2 · Gate posture -------------------------------- */
section("2 — the accuracy gate, as data (passed + loaded, Step 7)");
/* The passed set AS PASSED, pinned at the loading act (Oct 31, 2026):
 * canonical JSON of RT_STAGED_SCENES as it stood when Eric's pass
 * landed (6 scenes, 24,398 bytes of canonical JSON). The served set
 * must hash to this value — equality provable independent of the
 * staged file's later disposition. */
const PASSED_SET_PIN = "0328defd2162911f4e6c72975c3b7f50fbf95fa89cebcc1e145af27586e0bd98";
const canonHash = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
check("the gate stands PASSED (Eric's accuracy pass, Oct 31, 2026)", RT_SET.gate.state === "passed");
check("the served set is the authored set: 6 scenes (5 worked + 1 autopsy)",
  Array.isArray(RT_SET.scenes) && RT_SET.scenes.length === 6
  && RT_SET.scenes.filter((s) => s.kind === "scene").length === 5
  && RT_SET.scenes.filter((s) => s.kind === "autopsy").length === 1);
check("the served scenes stand in the passed order (rt-s1…rt-s6)",
  RT_SET.scenes.map((s) => s.id).join(",") === "rt-s1,rt-s2,rt-s3,rt-s4,rt-s5,rt-s6");
check("the served set IS the staged module's export (same objects, field-for-field)",
  RT_SET.scenes === RT_STAGED_SCENES
  && RT_SET.scenes.every((s, i) => JSON.stringify(s) === JSON.stringify(RT_STAGED_SCENES[i])));
check("the served set hashes to the PINNED canonical hash of the set as passed",
  canonHash(RT_SET.scenes) === PASSED_SET_PIN, PASSED_SET_PIN.slice(0, 12) + "…");
check("the staged module's export still hashes to the same pin (no drift since the pass)",
  canonHash(RT_STAGED_SCENES) === PASSED_SET_PIN);
check("the gate note names the passed set's shape (5 scenes + 1 autopsy)",
  /five worked scenes/i.test(RT_SET.gate.note) && /autopsy/i.test(RT_SET.gate.note));
check("the player serves the authored set behind the passed gate (fixtures only behind an open one)",
  playerSrc.includes('set.gate.state === "passed" ? set.scenes : set.fixtures'));

/* ---------------- 3 · Fixtures ------------------------------------ */
section("3 — fixtures: construction-true, teaching nothing");
const fx = RT_SET.fixtures;
check("fixture census: 1 worked scene + 1 autopsy", fx.filter((s) => s.kind === "scene").length === 1 && fx.filter((s) => s.kind === "autopsy").length === 1);
check("every fixture is labeled test data on its face", fx.every((s) => /Fixture/.test(s.sourceLine) && /test data/i.test(s.sourceLine)));
check("fixture cites are invented-code cites only (no real code asserted)",
  fx.every((s) => /^Fixture /.test(s.cite) && !/20\d\d (IFC|IBC)/.test(s.cite)));
check("fixture trees key to fixture sections only",
  fx.every((s) => rtLeaves(s.tree).every((l) => /^Fixture /.test(l.node.section.cite))));
check("the fixtures are NOT the served set (ids disjoint from the authored payload)",
  fx.every((f) => !RT_SET.scenes.some((s) => s.id === f.id)));

/* ---------------- 4 · The passed authored set ---------------------- */
section("4 — the passed authored set census (was: the staged grey set)");
const staged = RT_STAGED_SCENES;
check("rt-s4's subsection-depth flag is carried AS WRITTEN in its feedback (not resolved, not deepened)",
  staged.find((s) => s.id === "rt-s4").feedback.includes("Subsection depth past the corpus line is flagged for the accuracy pass on the build record")
  && staged.find((s) => s.id === "rt-s4").cite === "2021 IFC §603");
check("passed census: 6 scenes (5 worked + 1 autopsy)",
  staged.length === 6 && staged.filter((s) => s.kind === "scene").length === 5 && staged.filter((s) => s.kind === "autopsy").length === 1);
check("unique scene ids across both sets", new Set([...fx, ...staged].map((s) => s.id)).size === fx.length + staged.length);
for (const s of staged) {
  const leaves = rtLeaves(s.tree);
  const key = leaves.find((l) => l.node.id === s.keySectionId);
  check(`${s.id}: keyed leaf exists and its cite === the scene's cite of record`,
    !!key && key.node.section.cite === s.cite, s.cite);
  check(`${s.id}: cite rides the 2021 IFC/IBC spine`, /^2021 (IFC|IBC) /.test(s.cite));
  check(`${s.id}: chase window is the spec's 45 s`, s.chaseSec === 45);
  check(`${s.id}: at least two decoy leaves stand beside the key`,
    leaves.filter((l) => l.node.id !== s.keySectionId).length >= 2, `${leaves.length} leaves`);
  check(`${s.id}: every tree node id is unique`,
    (() => { const ids = []; const walk = (n) => { ids.push(n.id); (n.children ?? []).forEach(walk); }; s.tree.forEach(walk); return new Set(ids).size === ids.length; })());
  if (s.kind === "scene") {
    const v = s.elements.filter((e) => e.violation);
    check(`${s.id}: exactly one planted violation, at least two compliant elements`,
      v.length === 1 && s.elements.filter((e) => !e.violation).length >= 2);
    const [vx, vy, vw, vh] = s.vb.split(/\s+/).map(Number);
    check(`${s.id}: every element sits inside the viewBox`,
      s.elements.every((e) => e.x >= vx && e.x <= vx + vw && e.y >= vy && e.y <= vy + vh));
  } else {
    const a = s.autopsy;
    check(`${s.id}: autopsy shape — palette of record intact, key + flaw line in range`,
      !!a && a.flawTags.join("|") === "Wrong section|Wrong edition|Right answer, wrong reason|Arithmetic|Missed exception"
      && a.flawTagKey >= 0 && a.flawTagKey < a.flawTags.length && a.flawLine >= 0 && a.flawLine < a.worked.length);
  }
  const walkLabels = rtWalkTo(s);
  const path = rtPathTo(s.tree, s.keySectionId);
  check(`${s.id}: the missed-window walk derives from the tree (root→key, key last)`,
    !!path && walkLabels.length === path.length && walkLabels[walkLabels.length - 1] === key.node.label);
}

/* ---------------- 5 · Winnability census --------------------------- */
section("5 — scripted playthroughs: every scene winnable, no decoy lands");
function perfectPlay(s) {
  const path = rtPathTo(s.tree, s.keySectionId);
  return rtResolveScene(s, {
    spotPicks: s.kind === "scene" ? [s.elements.find((e) => e.violation).id] : [],
    tagPick: s.kind === "autopsy" ? s.autopsy.flawTagKey : null,
    pickedLeafId: s.keySectionId, elapsedSec: 9, turnsTaken: rtTurns(path),
  });
}
for (const s of [...fx, ...staged]) {
  const res = perfectPlay(s);
  check(`${s.id}: a perfect playthrough LANDS the tag`, res.outcome === "landed" && res.chase.landed === true);
  const decoys = rtLeaves(s.tree).filter((l) => l.node.id !== s.keySectionId);
  check(`${s.id}: no decoy leaf can land (wrong-section for every decoy)`,
    decoys.every((d) => rtResolveScene(s, {
      spotPicks: s.kind === "scene" ? [s.elements.find((e) => e.violation).id] : [],
      tagPick: s.kind === "autopsy" ? s.autopsy.flawTagKey : null,
      pickedLeafId: d.node.id, elapsedSec: 9, turnsTaken: 3,
    }).outcome === "wrong-section"), `${decoys.length} decoys`);
  const foundPlay = {
    spotPicks: s.kind === "scene" ? [s.elements.find((e) => e.violation).id] : [],
    tagPick: s.kind === "autopsy" ? s.autopsy.flawTagKey : null,
  };
  check(`${s.id}: a started chase left unpicked inside the window is unresolved; past it, time-expired`,
    rtResolveScene(s, { ...foundPlay, pickedLeafId: null, elapsedSec: 3, turnsTaken: 0 }).outcome === "unresolved"
    && rtResolveScene(s, { ...foundPlay, pickedLeafId: null, elapsedSec: s.chaseSec + 1, turnsTaken: 0 }).outcome === "time-expired");
  if (s.kind === "scene") {
    check(`${s.id}: a chase that never started (no find) stays unresolved at any clock`,
      rtResolveScene(s, { spotPicks: [], tagPick: null, pickedLeafId: null, elapsedSec: s.chaseSec + 30, turnsTaken: 0 }).outcome === "unresolved");
  }
}
check("chase boundary is inclusive: a key pick at exactly the window lands",
  rtChaseScore(staged[0], staged[0].keySectionId, staged[0].chaseSec, 2).landed === true);
check("autopsy tag independence: the right section with the WRONG flaw tag still lands the chase, tag half off",
  (() => { const a = staged.find((s) => s.kind === "autopsy"); const wrong = (a.autopsy.flawTagKey + 1) % a.autopsy.flawTags.length;
    const r = rtResolveScene(a, { spotPicks: [], tagPick: wrong, pickedLeafId: a.keySectionId, elapsedSec: 9, turnsTaken: 2 });
    return r.outcome === "landed" && r.autopsy && r.autopsy.tagCorrect === false; })());
check("spot discipline: a scene whose violation was never found cannot land",
  rtResolveScene(staged[0], { spotPicks: ["not-the-violation"], tagPick: null, pickedLeafId: staged[0].keySectionId, elapsedSec: 9, turnsTaken: 2 }).outcome === "unresolved");

/* ---------------- 6 · Persistence + queue seams -------------------- */
section("6 — persistence + telemetry seams");
{
  let st = rtRecordRun({ rounds: {} }, "set", { landed: 6, total: 6 });
  check("store: a first fully-tagged set records round 1, streak 1, not yet cleared",
    st.stat.roundsDone === 1 && st.stat.streak === 1 && st.stat.cleared === false && st.stat.bestLanded === 6);
  st = rtRecordRun(st.store, "set", { landed: 6, total: 6 });
  check("store: a second consecutive fully-tagged set clears the set",
    st.stat.streak === 2 && st.stat.cleared === true);
  st = rtRecordRun(st.store, "set", { landed: 4, total: 6 });
  check("store: a partial set resets the streak and keeps the record",
    st.stat.streak === 0 && st.stat.roundsDone === 3 && st.stat.cleared === true && st.stat.lastLanded === 4);
}
check("player wires the per-device store (pd_redtag_v1) and the shared miss queue (pd_lab_queue_v1)",
  playerSrc.includes('"pd_redtag_v1"') && playerSrc.includes('"pd_lab_queue_v1"'));
check("player wires scenario telemetry on the set id",
  playerSrc.includes("useScenarioTelemetry(set.id)"));
check("misses queue; landings clear (the Lab queue discipline in the player source)",
  playerSrc.includes("queueAdd(") && playerSrc.includes("queueClear("));

console.log(lines.join("\n"));
console.log(`\nRED TAG AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
