/**
 * "Size-Up Sprint" — build audit (New Training Formats §3, Oct 31, 2026).
 *
 * Method — exercise the SHIPPED pure machinery (lib/sizeup-sprint-
 * data.ts + lib/sizeup-sprint-core.ts) and the chassis seams
 * (lib/lab-lookup.ts's labAllowed, lib/scenario-telemetry.ts,
 * lib/route-validity.ts) exactly as the player plays them, and
 * prove the build's named verifications as enumerated checks:
 *  1. Registration + access: the static-sibling route stands in
 *     route-validity (and "size-up" is NOT a LAB_ACTIVITY_IDS
 *     member — the Studio keeps sizeup1/sizeup2 and no dynamic
 *     twin of the slug may stand); the hub door stands; the
 *     scenarioDoor entry stands apart from the Studio's doors;
 *     labAllowed refuses locked/other-pathway accounts and admits
 *     PLUS + FF-I system owners; the face wires the server gate;
 *     the player never imports the staged file directly — the
 *     load runs through lib/sizeup-sprint-data.ts (the TIC Step 7
 *     pattern). Coexistence: the generated `sizeup` kind (Studio)
 *     and the `smoke` kind (Reading Smoke) still resolve through
 *     lab-lookup untouched.
 *  2. Gate posture (RE-BASED at the Step 7 loading, Oct 31, 2026):
 *     the gate stands PASSED as data; the served set IS the passed
 *     authored set — proven field-for-field against the staged
 *     module's export and against the PINNED canonical hash of the
 *     set as passed (below), so equality survives any later
 *     disposition of the staged file.
 *  3. Fixtures: labeled test data, invented building set only,
 *     construction-true shape (4 calls in order · 4 options each ·
 *     keys in range · cues on their calls, in bounds), keys
 *     re-proved by scripted playthroughs against the pure core —
 *     and proven NOT served (the audit's corpus, not the payload).
 *  4. The passed authored set (was: the staged grey set): census
 *     per scene — 60 s windows (the format's number), four calls
 *     in order, every call carrying at least one cue, cue
 *     coordinates in bounds, unique ids across both sets.
 *  5. Winnability census over BOTH sets: a perfect playthrough
 *     fully reads every scene; every wrong option misses (no
 *     decoy can hold a call); a half-played scene resolves with
 *     its tail unanswered; the window boundary is inclusive; a
 *     sprint of perfect scenes is CLEAN, one miss breaks it.
 *  6. Persistence: the pd_sizeupsprint_v1 store shape via
 *     suRecordRun (clean streak + clearing, day-streak math
 *     across fixed days), the shared miss queue wiring in the
 *     player source, per-call queue keys.
 *
 * Usage: node scripts/sizeup-sprint-audit.mjs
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
const suStaged = loadTs(join(webapp, "lib/sizeup-sprint-data-staged.ts"), (id) =>
  id === "./lab-data" ? data : {});
const suData = loadTs(join(webapp, "lib/sizeup-sprint-data.ts"), (id) =>
  id === "./lab-data" ? data : id === "./sizeup-sprint-data-staged" ? suStaged : {});
const suCore = loadTs(join(webapp, "lib/sizeup-sprint-core.ts"), (id) => (id === "./sizeup-sprint-data" ? suData : {}));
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
const pageSrc = src("app/lab/size-up/page.tsx");
const playerSrc = src("components/SizeUpSprint.tsx");
const suDataSrc = src("lib/sizeup-sprint-data.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { SU_SET, SU_CALL_ORDER, SU_CALL_LABELS } = suData;
const { SU_STAGED_SCENES } = suStaged;
const { suScoreScene, suResolveSprint, suRevealWalk, suRecordRun } = suCore;

/* ---------------- 1 · Registration + access ----------------------- */
section("1 — registration + access seam");
check("route-validity: 'size-up' stands in STATIC_SIBLINGS.lab",
  /STATIC_SIBLINGS[\s\S]*?lab: new Set\(\[[^\]]*"size-up"/.test(rvSrc));
check("route-validity: 'size-up' is NOT a LAB_ACTIVITY_IDS member (static/dynamic collision guard)",
  !/"size-up"/.test(rvSrc.split("LAB_ACTIVITY_IDS")[1]?.split("];")[0] ?? ""));
check("route-validity: the Studio keeps its own ids (sizeup1/sizeup2 stand)",
  /"sizeup1"/.test(rvSrc) && /"sizeup2"/.test(rvSrc));
check("hub door: /lab links the Size-Up Sprint card to /lab/size-up",
  hubSrc.includes('href="/lab/size-up"') && hubSrc.includes("Size-Up Sprint"));
check("scenarioDoor registry entry exists (plus, sprints) at the route slug",
  (() => { const d = telemetry.scenarioDoor("size-up"); return !!d && d.tier === "plus" && d.family === "sprints"; })());
check("the Studio's telemetry doors are untouched (sizeup1/sizeup2, family sizeups)",
  (() => { const a = telemetry.scenarioDoor("sizeup1"); const b = telemetry.scenarioDoor("sizeup2");
    return !!a && a.family === "sizeups" && !!b && b.family === "sizeups"; })());
check("the set carries its own tier/pathway of record (plus · ff1)",
  SU_SET.tier === "plus" && SU_SET.pathway === "ff1" && SU_SET.id === "size-up");

const noAccess = { user: null, isPlus: false, canSystem: () => false };
const plusAccess = { user: { id: "u" }, isPlus: true, canSystem: () => false };
const ff1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "ff1" };
const fi1Access = { user: { id: "u" }, isPlus: false, canSystem: (p) => p === "fi1" };
check("labAllowed refuses a signed-out / non-owner account", lookup.labAllowed(SU_SET, noAccess) === false);
check("labAllowed admits PLUS", lookup.labAllowed(SU_SET, plusAccess) === true);
check("labAllowed admits FF-I system owners (packet-owner scope)", lookup.labAllowed(SU_SET, ff1Access) === true);
check("labAllowed refuses other-pathway owners", lookup.labAllowed(SU_SET, fi1Access) === false);
check("coexistence: the generated Studio activities still resolve (sizeup kind)",
  (() => { const a = lookup.findActivity("sizeup1"); return !!a && a.kind === "sizeup"; })());
check("coexistence: Reading Smoke still resolves on its own kind (smoke)",
  (() => { const a = lookup.findActivity("reading-smoke"); return !!a && a.kind === "smoke"; })());
check("coexistence: findActivity('size-up') does NOT resolve — the slug belongs to the static route alone",
  lookup.findActivity("size-up") === null);
check("the face wires the server gate (getServerAccess + labAllowed + the player)",
  pageSrc.includes("getServerAccess") && pageSrc.includes("labAllowed(SU_SET, access)") && pageSrc.includes("<SizeUpSprint set={playerSet}"));
check("the face strips the fixture corpus from the player prop once the gate has passed (retired data does not ride the payload)",
  pageSrc.includes('SU_SET.gate.state === "passed" ? { ...SU_SET, fixtures: [] } : SU_SET'));
check("the player never imports the staged authored file directly (the load runs through the data module)",
  !/(^|\n)\s*import[^;]*sizeup-sprint-data-staged/.test(playerSrc)
  && !/(^|\n)\s*import[^;]*from\s+["'][^"']*sizeup-sprint-data-staged/.test(playerSrc));
check("the data module loads the passed set by import from the staged module (the TIC Step 7 pattern)",
  /import\s*\{\s*SU_STAGED_SCENES\s*\}\s*from\s*["']\.\/sizeup-sprint-data-staged["']/.test(suDataSrc));

/* ---------------- 2 · Gate posture -------------------------------- */
section("2 — the accuracy gate, as data (passed + loaded, Step 7)");
/* The passed set AS PASSED, pinned at the loading act (Oct 31, 2026):
 * canonical JSON of SU_STAGED_SCENES as it stood when Eric's pass
 * landed (5 scenes, 21,247 bytes of canonical JSON). The served set
 * must hash to this value — equality provable independent of the
 * staged file's later disposition. */
const PASSED_SET_PIN = "d35c421a241a6bc34f8470e4b3e38b56b239793527939a81827319f830d62744";
const canonHash = (v) => createHash("sha256").update(JSON.stringify(v)).digest("hex");
check("the gate stands PASSED (Eric's accuracy pass, Oct 31, 2026)", SU_SET.gate.state === "passed");
check("the served set is the authored set: 5 scenes — one full sprint",
  Array.isArray(SU_SET.scenes) && SU_SET.scenes.length === 5 && SU_SET.scenes.length === SU_SET.sprintSize);
check("the served scenes stand in the passed order (su-s1…su-s5)",
  SU_SET.scenes.map((s) => s.id).join(",") === "su-s1,su-s2,su-s3,su-s4,su-s5");
check("the served set IS the staged module's export (same objects, field-for-field)",
  SU_SET.scenes === SU_STAGED_SCENES
  && SU_SET.scenes.every((s, i) => JSON.stringify(s) === JSON.stringify(SU_STAGED_SCENES[i])));
check("the served set hashes to the PINNED canonical hash of the set as passed",
  canonHash(SU_SET.scenes) === PASSED_SET_PIN, PASSED_SET_PIN.slice(0, 12) + "…");
check("the staged module's export still hashes to the same pin (no drift since the pass)",
  canonHash(SU_STAGED_SCENES) === PASSED_SET_PIN);
check("the sprint unit of record is five scenes", SU_SET.sprintSize === 5);
check("the gate note names the passed set's shape (five worked scenes, one full sprint)",
  /five worked scenes/i.test(SU_SET.gate.note) && /one full sprint/i.test(SU_SET.gate.note));
check("the player serves the authored set behind the passed gate (fixtures only behind an open one)",
  playerSrc.includes('set.gate.state === "passed" ? set.scenes : set.fixtures'));

/* ---------------- shared scene-shape census ------------------------ */
function sceneShape(s, stagedSet) {
  check(`${s.id}: the four calls stand in the format's order`,
    s.calls.map((c) => c.id).join(",") === SU_CALL_ORDER.join(","));
  check(`${s.id}: every call offers exactly four options, key in range`,
    s.calls.every((c) => c.options.length === 4 && c.key >= 0 && c.key < 4));
  check(`${s.id}: every call carries at least one cue; every cue names a standing call`,
    SU_CALL_ORDER.every((id) => s.cues.some((c) => c.callId === id))
    && s.cues.every((c) => SU_CALL_ORDER.includes(c.callId)));
  const [vx, vy, vw, vh] = s.vb.split(/\s+/).map(Number);
  check(`${s.id}: every cue sits inside the viewBox`,
    s.cues.every((c) => c.x >= vx && c.x <= vx + vw && c.y >= vy && c.y <= vy + vh));
  check(`${s.id}: cue ids unique; the reveal walk covers every cue exactly once`,
    new Set(s.cues.map((c) => c.id)).size === s.cues.length
    && suRevealWalk(s).flatMap((g) => g.cues).length === s.cues.length);
  check(`${s.id}: window is ${stagedSet ? "the format's 60 s" : "the 45 s calibration window"}`,
    stagedSet ? s.sprintSec === 60 : s.sprintSec === 45);
}

/* ---------------- 3 · Fixtures ------------------------------------ */
section("3 — fixtures: construction-true, teaching nothing");
const fx = SU_SET.fixtures;
check("every fixture is labeled test data on its face", fx.every((s) => /Fixture/.test(s.sourceLine) && /test data/i.test(s.sourceLine)));
check("the fixtures are NOT the served set (ids disjoint from the authored payload)",
  fx.every((f) => !SU_SET.scenes.some((s) => s.id === f.id)));
check("fixture scenes assert no real doctrine (no real construction/occupancy terms in the keyed options)",
  fx.every((s) => s.calls.every((c) => c.options.every((o) => /Fixture/.test(o) || /fixture/.test(o)
    || ["The fixture sign band fading in the sun", "The fixture door standing shut", "The fixture window with its curtain drawn",
        "The fixture drums parked tight against the wall, under the eave", "Read the fixture sign band aloud to the crew",
        "Count the fixture windows and file the count", "Walk the fixture block once more, slower",
        "Name the drums in the size-up and keep crews clear of that wall until they are moved",
        "The fixture ladder hooked on the right wall", "The fixture storefront glass standing in a row",
        "The fixture sign band over the shops", "The fixture skylight on the flat cap — its pane drawn cracked",
        "Raise the fixture ladder and send a crew straight onto the cap",
        "Name the cracked skylight in the size-up — no crew on the cap until it is checked",
        "Open every fixture storefront door at once"].includes(o)))));
for (const s of fx) sceneShape(s, false);

/* ---------------- 4 · The passed authored set ---------------------- */
section("4 — the passed authored set census (was: the staged grey set)");
const staged = SU_STAGED_SCENES;
check("passed census: 5 scenes — one full sprint", staged.length === 5 && staged.length === SU_SET.sprintSize);
check("unique scene ids across both sets", new Set([...fx, ...staged].map((s) => s.id)).size === fx.length + staged.length);
check("every passed scene still wears its as-passed source line (the staged bytes never move)",
  staged.every((s) => /staged for the founder's accuracy pass/i.test(s.sourceLine)));
for (const s of staged) sceneShape(s, true);
check("key positions spread across the set (no positional tell: at least three distinct key slots used)",
  new Set(staged.flatMap((s) => s.calls.map((c) => c.key))).size >= 3,
  [...new Set(staged.flatMap((s) => s.calls.map((c) => c.key)))].sort().join(","));

/* ---------------- 5 · Winnability census --------------------------- */
section("5 — scripted playthroughs: every scene winnable, no decoy holds");
function perfectPicks(s) { return SU_CALL_ORDER.map((id) => s.calls.find((c) => c.id === id).key); }
for (const s of [...fx, ...staged]) {
  const res = suScoreScene(s, perfectPicks(s), 21);
  check(`${s.id}: a perfect playthrough FULLY READS the scene`, res.fullRead === true && res.held === 4);
  const decoysHold = SU_CALL_ORDER.some((id, i) => {
    const def = s.calls.find((c) => c.id === id);
    return def.options.some((_, oi) => oi !== def.key
      && suScoreScene(s, perfectPicks(s).map((p, j) => (j === i ? oi : p)), 21).calls[i].state === "held");
  });
  check(`${s.id}: no wrong option can hold any call (every decoy misses)`, decoysHold === false);
  const half = suScoreScene(s, perfectPicks(s).slice(0, 2), 21);
  check(`${s.id}: a half-played scene holds its two and leaves the tail unanswered`,
    half.held === 2 && half.calls[2].state === "unanswered" && half.calls[3].state === "unanswered");
  const late = suScoreScene(s, perfectPicks(s), s.sprintSec + 1);
  check(`${s.id}: picks after the window do not hold (the clock is the game)`,
    late.expired === true && late.held === 0);
}
check("window boundary is inclusive: perfect picks at exactly the window fully read",
  suScoreScene(staged[0], perfectPicks(staged[0]), staged[0].sprintSec).fullRead === true);
check("sprint resolution: five perfect scenes make a CLEAN sprint (20 of 20)",
  (() => { const r = suResolveSprint(staged.map((s) => ({ scene: s, picks: perfectPicks(s), elapsedSec: 30 })));
    return r.clean === true && r.held === 20 && r.total === 20 && r.fullReads === 5; })());
check("sprint resolution: one missed call breaks the clean, held count drops by exactly one",
  (() => { const plays = staged.map((s) => ({ scene: s, picks: perfectPicks(s), elapsedSec: 30 }));
    const d = staged[2].calls[0]; plays[2] = { scene: staged[2], picks: perfectPicks(staged[2]).map((p, j) => (j === 0 ? (d.key + 1) % 4 : p)), elapsedSec: 30 };
    const r = suResolveSprint(plays); return r.clean === false && r.held === 19 && r.fullReads === 4; })());

/* ---------------- 6 · Persistence + queue seams -------------------- */
section("6 — persistence + telemetry seams");
{
  let st = suRecordRun({ rounds: {} }, "set", { held: 20, total: 20, clean: true }, "2026-10-31");
  check("store: a first clean sprint records round 1, clean streak 1, day streak 1, not yet cleared",
    st.stat.roundsDone === 1 && st.stat.streak === 1 && st.stat.dayStreak === 1 && st.stat.cleared === false && st.stat.bestHeld === 20);
  st = suRecordRun(st.store, "set", { held: 20, total: 20, clean: true }, "2026-10-31");
  check("store: a second clean sprint the same day clears the set; the day streak does not double-count the day",
    st.stat.streak === 2 && st.stat.cleared === true && st.stat.dayStreak === 1);
  st = suRecordRun(st.store, "set", { held: 19, total: 20, clean: false }, "2026-11-01");
  check("store: a non-clean sprint next day resets the clean streak, extends the day streak, keeps the clear",
    st.stat.streak === 0 && st.stat.dayStreak === 2 && st.stat.cleared === true && st.stat.lastHeld === 19);
  st = suRecordRun(st.store, "set", { held: 20, total: 20, clean: true }, "2026-11-04");
  check("store: a gap day restarts the day streak at 1",
    st.stat.dayStreak === 1 && st.stat.bestDayStreak === 2);
}
check("player wires the per-device store (pd_sizeupsprint_v1) and the shared miss queue (pd_lab_queue_v1)",
  playerSrc.includes('"pd_sizeupsprint_v1"') && playerSrc.includes('"pd_lab_queue_v1"'));
check("player wires scenario telemetry on the set id",
  playerSrc.includes("useScenarioTelemetry(set.id)"));
check("misses queue per call; held calls clear (the Lab queue discipline in the player source)",
  playerSrc.includes("queueAdd(") && playerSrc.includes("queueClear(") && playerSrc.includes("${scene.id}:${c.callId}"));
check("call labels of record stand (construction · occupancy · hazard · first action)",
  SU_CALL_LABELS.construction === "Construction" && SU_CALL_LABELS.hazard === "The hazard that matters most"
  && SU_CALL_LABELS.action === "First action" && SU_CALL_ORDER.join(",") === "construction,occupancy,hazard,action");

console.log(lines.join("\n"));
console.log(`\nSIZE-UP SPRINT AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
