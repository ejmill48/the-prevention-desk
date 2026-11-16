/**
 * "Read the Imager" (TIC) — build audit (blueprint §7.4, Steps 1–7).
 *
 * Method — exercise the SHIPPED pure machinery (lib/tic-data.ts +
 * lib/tic-core.ts) and the chassis seams (lib/lab-lookup.ts,
 * lib/scenario-telemetry.ts) exactly as the player plays them, and
 * prove the plan's named verifications as enumerated checks:
 *  1. Registration + access seam (Step 1): slug resolves as kind
 *     "tic", PLUS/ff2; locked accounts refused by labAllowed; PLUS
 *     and ff2-system accounts admitted; other-pathway owners refused.
 *  2. Renderer math (Step 2): both transfer functions over one field;
 *     the fixture pair's hidden/saturated reads true BY CONSTRUCTION;
 *     palette switches change colors and nothing else.
 *  3. Player scoring (Step 3): READ IT keys, the caution trap's
 *     override (wrong WHATEVER else is right), mode keys, and THE
 *     SWEEP's arithmetic against hand-computed fixture outcomes.
 *  4. Persistence + telemetry seams (Step 4): the pd_tic_v1 store
 *     shape, the shared miss queue, the scenarioDoor registry entry.
 *  5. Capture path + gate posture (Steps 5–6): zero captures ship;
 *     no capture can seat in MODE/SWEEP by data; the Step 6 gate
 *     stands PASSED as data; fixtures are labeled test data keyed to
 *     no teaching point.
 *  6. The load census (Step 7): TIC_SET points at the passed staged
 *     exports (the same array objects — byte-identity by
 *     construction); counts 28 scenes (18/6/4) + 30 items (20/6/4);
 *     every teaching point 1–18 carried; every §7.3.3 task keyed;
 *     caution traps exactly 3, each ≠ its key; every key re-proved
 *     against tic-core's scorers; sweep victim counts = prompts.
 *
 * Usage: node scripts/tic-audit.mjs
 */
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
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
const staged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? staged : {});
const ticCore = loadTs(join(webapp, "lib/tic-core.ts"), () => ({}));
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

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { TIC_SET } = ticData;
const { transfer, isClipped, readable, hiddenIn, paletteColor, ticReadScore, ticModeScore, ticSweepScore, TIC_EMPTY_STAT } = ticCore;
const fxScenes = TIC_SET.fixtures.scenes;
const fxItems = TIC_SET.fixtures.items;
const byId = (id) => fxScenes.find((s) => s.id === id);
const itemById = (id) => fxItems.find((i) => i.id === id);
const aScenes = TIC_SET.scenes;
const aItems = TIC_SET.items;
const aById = (id) => aScenes.find((s) => s.id === id);
const aItemById = (id) => aItems.find((i) => i.id === id);

/* ---------------- 1 · Registration + access (Step 1) --------------- */
section("Step 1 — registration + access seam");
const found = lookup.findActivity("read-the-imager");
check("slug resolves", !!found && found.kind === "tic");
check("tier/pathway of record", found.tier === "plus" && found.pathway === "ff2", `${found.tier}/${found.pathway}`);
check("card exists exactly once", lookup.LAB_CARDS.filter((c) => c.id === "read-the-imager").length === 1);
check("activityCopy carries brief/pairline", lookup.activityCopy(found).blurb === TIC_SET.brief && lookup.activityCopy(found).pairline === TIC_SET.pairline);
const signedOut = { user: null, isPlus: false, canSystem: () => false };
const plus = { user: { id: "x" }, isPlus: true, canSystem: () => false };
const ff2Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff2" };
const ff1Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff1" };
check("locked account refused (zero-data gate)", lookup.labAllowed(found, signedOut) === false);
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
check("proxy slug guard knows the slug (route-validity sync — the soft-404 cure's list)",
  /LAB_ACTIVITY_IDS[\s\S]*?"read-the-imager"/.test(rvSrc));
check("PLUS admitted", lookup.labAllowed(found, plus) === true);
check("ff2 system owner admitted", lookup.labAllowed(found, ff2Owner) === true);
check("ff1-only owner refused", lookup.labAllowed(found, ff1Owner) === false);

/* ---------------- 2 · Renderer math (Step 2) ----------------------- */
section("Step 2 — transfer functions, palettes, fixture reads");
check("high gain spreads cool detail", Math.abs(transfer(0.36, "high") - 0.36 / 0.65) < 1e-9, transfer(0.36, "high").toFixed(3));
check("low gain floors the cool shape", transfer(0.36, "low") === 0);
check("high gain clips the fire block", transfer(0.97, "high") === 1 && isClipped(0.97, "high"));
check("whiteout is the clip: 0.78 saturates high, reads 0.60 low",
  transfer(0.78, "high") === 1 && Math.abs(transfer(0.78, "low") - 0.6) < 1e-9);
const m1 = byId("tic-fx-m1");
check("pair 1: the cool shape is hidden in low, readable in high",
  hiddenIn(m1, "high", "low").includes("cool-figure-m1") && readable(transfer(0.36, "high")));
check("pair 1: nothing the task needs hides the other way for the victim",
  !hiddenIn(m1, "low", "high").includes("cool-figure-m1"));
const m2 = byId("tic-fx-m2");
check("pair 2: the hot block saturates high, keeps structure low",
  hiddenIn(m2, "low", "high").includes("hotspot-m2"));
check("palette switch changes colors only (white-hot ≠ black-hot at 0.25; data path has no palette input)",
  paletteColor(0.25, "white-hot") !== paletteColor(0.25, "black-hot") &&
  paletteColor(0, "white-hot") === "rgb(0,0,0)" && paletteColor(1, "white-hot") === "rgb(255,255,255)" &&
  paletteColor(0, "black-hot") === "rgb(255,255,255)");
check("ironbow is a color table (channels diverge mid-range)", (() => {
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(paletteColor(0.55, "ironbow"));
  return !!m && !(m[1] === m[2] && m[2] === m[3]);
})());
check("every fixture scene is a labeled simulation", fxScenes.every((s) => s.simulated === true && s.render === "field" && /Fixture/.test(s.sourceLine)));

/* ---------------- 3 · Scoring (Step 3) ------------------------------ */
section("Step 3 — pure scorers on fixtures, hand-computed");
check("READ IT hottest key", ticReadScore(itemById("tic-fx-r1-a"), { entityId: "fire-block" }).correct === true);
check("READ IT hottest wrong tap", ticReadScore(itemById("tic-fx-r1-a"), { entityId: "warm-appliance" }).correct === false);
check("READ IT victim key", ticReadScore(itemById("tic-fx-r1-b"), { entityId: "cool-figure" }).correct === true);
const trapItem = itemById("tic-fx-r1-c");
const trapPick = ticReadScore(trapItem, { choiceIndex: 0 });
check("caution trap scores wrong + flags trap", trapPick.correct === false && trapPick.trap === true);
check("caution item's physical-search choice scores right", ticReadScore(trapItem, { choiceIndex: 1 }).correct === true);
const overrideItem = { ...trapItem, id: "synthetic", key: { choiceIndex: 0 }, trapChoice: 0, cautionTrap: true };
check("trap OVERRIDES the key (same index is both key and trap → wrong)",
  ticReadScore(overrideItem, { choiceIndex: 0 }).correct === false);
check("MODE keys", ticModeScore(itemById("tic-fx-m1-a"), "high").correct && !ticModeScore(itemById("tic-fx-m1-a"), "low").correct &&
  ticModeScore(itemById("tic-fx-m2-a"), "low").correct && !ticModeScore(itemById("tic-fx-m2-a"), "high").correct);
const s1 = byId("tic-fx-s1");
const sweepClean = ticSweepScore(s1, ["victim-s1-a", "victim-s1-b"], ["charger-s1"], 40, 8);
check("SWEEP hand-computed: 2/2, 1 FP, 4.0 moves/find, disciplined, complete",
  sweepClean.victimsFound === 2 && sweepClean.victimsTotal === 2 && sweepClean.falsePositives === 1 &&
  sweepClean.panPerFind === 4 && sweepClean.panDiscipline === true && sweepClean.complete === true);
const sweepWild = ticSweepScore(s1, ["victim-s1-a"], [], 90, 20);
check("SWEEP hand-computed: wild panning loses discipline (20/find > 6)",
  sweepWild.victimsFound === 1 && sweepWild.panPerFind === 20 && sweepWild.panDiscipline === false && sweepWild.complete === false);

/* ---------------- 4 · Persistence + telemetry (Step 4) -------------- */
section("Step 4 — store shape, miss queue, telemetry door");
check("pd_tic_v1 stat shape carries modeClean + sweepBest (plan §7.3)",
  "modeClean" in TIC_EMPTY_STAT && "sweepBest" in TIC_EMPTY_STAT && "roundsDone" in TIC_EMPTY_STAT && "bestStreak" in TIC_EMPTY_STAT);
const playerSrc = readFileSync(join(webapp, "components/ReadTheImager.tsx"), "utf8");
check("player writes pd_tic_v1 + the shared pd_lab_queue_v1 miss queue",
  playerSrc.includes('"pd_tic_v1"') && playerSrc.includes('"pd_lab_queue_v1"') && playerSrc.includes("queueAdd") && playerSrc.includes("queueClear"));
check("player posts telemetry through the shared hook", playerSrc.includes("useScenarioTelemetry(set.id)"));
const door = telemetry.scenarioDoor("read-the-imager");
check("scenarioDoor registry entry exists", !!door && door.tier === "plus" && door.family === "tics");

/* ---------------- 5 · Capture path + gate (Steps 5–6) --------------- */
section("Step 5/6 — capture census + the accuracy gate");
check("GATE: gate carried as data, Step 6 PASSED (Oct 31, 2026)",
  TIC_SET.gate.step === 6 && TIC_SET.gate.state === "passed");
check("capture census: zero captures ship",
  [...TIC_SET.scenes, ...fxScenes].filter((s) => s.render === "capture").length === 0);
check("no capture can seat in MODE/SWEEP by data",
  [...TIC_SET.scenes, ...fxScenes].filter((s) => s.form !== "read").every((s) => s.render === "field"));
const publicTic = [];
(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/tic|imager/i.test(e.name)) publicTic.push(p);
  }
})(join(webapp, "public"));
check("no TIC capture asset entered public/", publicTic.length === 0, publicTic.join(","));
check("fixtures key to NO teaching point (teachingPoint 0, test data)", fxItems.every((i) => i.teachingPoint === 0));
check("fixture set covers all three forms", ["read", "mode", "sweep"].every((f) => fxScenes.some((s) => s.form === f)),
  `read ${fxScenes.filter((s) => s.form === "read").length} · mode ${fxScenes.filter((s) => s.form === "mode").length} · sweep ${fxScenes.filter((s) => s.form === "sweep").length}`);
check("every fixture item's scene + key entity resolve", fxItems.every((i) => {
  const sc = byId(i.sceneId);
  if (!sc) return false;
  if (i.key.entityId) return sc.entities.some((e) => e.id === i.key.entityId);
  return true;
}));
check("1010-only frame on the provenance (no packet counterpart)",
  /NFPA 1010 \(2024\) §7\.3\.3/.test(TIC_SET.provenance.authority) && /no WA packet sheet/.test(TIC_SET.provenance.authority) &&
  !/packet 077|WA packet sheet exists/i.test(TIC_SET.brief + TIC_SET.pairline));
const sceneSrc = readFileSync(join(webapp, "components/TicScene.tsx"), "utf8");
check("renderer carries the simulated-view label + capture branch",
  sceneSrc.includes("Simulated view") && sceneSrc.includes('scene.render === "capture"'));
check("player face carries the honest state (Still completing + gate note as data)",
  playerSrc.includes("Still completing") && playerSrc.includes("set.gate.note"));

/* ---------------- 6 · The load census (Step 7) --------------------- */
section("Step 7 — the load: passed content, exactly as staged");
check("LOAD: TIC_SET points at the staged exports (same array objects = byte-identity by construction)",
  TIC_SET.scenes === staged.TIC_STEP6_SCENES && TIC_SET.items === staged.TIC_STEP6_ITEMS);
const formOf = (item) => (aById(item.sceneId) || {}).form;
check("LOAD: scene counts 28 = READ IT 18 · MODE 6 · SWEEP 4",
  aScenes.length === 28 &&
  aScenes.filter((s) => s.form === "read").length === 18 &&
  aScenes.filter((s) => s.form === "mode").length === 6 &&
  aScenes.filter((s) => s.form === "sweep").length === 4,
  `read ${aScenes.filter((s) => s.form === "read").length} · mode ${aScenes.filter((s) => s.form === "mode").length} · sweep ${aScenes.filter((s) => s.form === "sweep").length}`);
check("LOAD: item counts 30 = READ 20 · MODE 6 · SWEEP 4",
  aItems.length === 30 &&
  aItems.filter((i) => formOf(i) === "read").length === 20 &&
  aItems.filter((i) => formOf(i) === "mode").length === 6 &&
  aItems.filter((i) => formOf(i) === "sweep").length === 4,
  `read ${aItems.filter((i) => formOf(i) === "read").length} · mode ${aItems.filter((i) => formOf(i) === "mode").length} · sweep ${aItems.filter((i) => formOf(i) === "sweep").length}`);
check("LOAD: every item keys a Teaching-Point Bank point, 1..18, and all 18 are carried",
  aItems.every((i) => i.teachingPoint >= 1 && i.teachingPoint <= 18) &&
  [...Array(18)].every((_, n) => aItems.some((i) => i.teachingPoint === n + 1)));
check("LOAD: every item keys one of §7.3.3's four tasks, and all four are keyed",
  aItems.every((i) => ["victims", "hotspots", "overhaul", "liquid-level"].includes(i.jprTask)) &&
  ["victims", "hotspots", "overhaul", "liquid-level"].every((t) => aItems.some((i) => i.jprTask === t)));
const traps = aItems.filter((i) => i.cautionTrap);
check("LOAD: caution traps exactly 3 (tic-r02-a · tic-r08-a · tic-r12-b), each trap choice ≠ its key",
  traps.length === 3 &&
  ["tic-r02-a", "tic-r08-a", "tic-r12-b"].every((id) => traps.some((i) => i.id === id)) &&
  traps.every((i) => i.trapChoice !== undefined && i.trapChoice !== i.key.choiceIndex && i.trapChoice < i.options.length),
  traps.map((i) => `${i.id} trap=${i.trapChoice} key=${i.key.choiceIndex}`).join(" · "));
check("LOAD: every item's scene resolves and its task matches the scene's form (read tasks: hottest · not-told · victim · hazard)",
  aItems.every((i) => {
    const sc = aById(i.sceneId);
    if (!sc) return false;
    if (sc.form === "read") return ["hottest", "not-told", "victim", "hazard"].includes(i.task);
    if (sc.form === "mode") return i.task === "commit-mode";
    return i.task === "sweep-find";
  }));
check("LOAD: every keyed entity resolves to a tappable entity of its scene",
  aItems.every((i) => {
    if (!i.key.entityId) return true;
    const sc = aById(i.sceneId);
    const e = sc && sc.entities.find((x) => x.id === i.key.entityId);
    return !!e && e.tappable !== false;
  }));
check("LOAD: every key re-proves against tic-core (read + mode scorers, keyed answers correct)",
  aItems.every((i) => {
    const sc = aById(i.sceneId);
    if (!sc || sc.form === "sweep") return true;
    if (i.task === "commit-mode") return ticModeScore(i, i.key.mode).correct === true;
    const given = i.key.entityId ? { entityId: i.key.entityId } : { choiceIndex: i.key.choiceIndex };
    return ticReadScore(i, given).correct === true;
  }));
check("LOAD: every trap choice re-proves as a trap (wrong + flagged, whatever the key)",
  traps.every((i) => {
    const r = ticReadScore(i, { choiceIndex: i.trapChoice });
    return r.correct === false && r.trap === true;
  }));
check("LOAD: every MODE pair's keyed mode hides something the other keeps (hiddenIn non-empty)",
  aItems.filter((i) => i.task === "commit-mode").every((i) => {
    const sc = aById(i.sceneId);
    const other = i.key.mode === "high" ? "low" : "high";
    return sc && hiddenIn(sc, i.key.mode, other).length > 0;
  }));
check("LOAD: READ arithmetic re-proofs — r01 key = the field's max · r02 band [0.44, 0.50] · r03 all clipped high · r08 no victim role",
  (() => {
    const r01 = aItemById("tic-r01-a"); const s01 = aById("tic-r01");
    const maxE = s01.entities.reduce((a, b) => (b.intensity > a.intensity ? b : a));
    const s02 = aById("tic-r02");
    const s03 = aById("tic-r03");
    const s08 = aById("tic-r08");
    return r01.key.entityId === maxE.id &&
      s02.entities.every((e) => e.intensity >= 0.44 && e.intensity <= 0.50) &&
      s03.entities.every((e) => isClipped(e.intensity, "high")) &&
      s08.entities.every((e) => e.role !== "victim");
  })());
const sweepScenes = aScenes.filter((s) => s.form === "sweep");
check("LOAD: sweep victim counts equal the prompts (2/2/3/2 in room order)",
  sweepScenes.map((s) => s.entities.filter((e) => e.role === "victim").length).join("/") === "2/2/3/2",
  sweepScenes.map((s) => `${s.id}:${s.entities.filter((e) => e.role === "victim").length}`).join(" · "));
check("LOAD: every sweep victim is readable in high sensitivity, and every room carries its layer + pan line",
  sweepScenes.every((s) => !!s.layer && typeof s.panPerFind === "number" &&
    s.entities.filter((e) => e.role === "victim").every((e) => readable(transfer(e.intensity, "high")))));
check("LOAD: every authored scene is a labeled simulation field — no capture, no captureSrc",
  aScenes.every((s) => s.render === "field" && s.simulated === true && !("captureSrc" in s) && /Simulated/.test(s.sourceLine)));
check("LOAD: the player serves the authored set, not the fixtures",
  playerSrc.includes("set.scenes") && playerSrc.includes("set.items") && !playerSrc.includes("set.fixtures"));
check("LOAD: the sweep seats its rooms + the sweep item's feedback rides the readout (packet §8 build notes)",
  playerSrc.includes("SweepRoom") && playerSrc.includes('i.task === "sweep-find"') && playerSrc.includes("item.feedback"));

console.log(lines.join("\n"));
console.log(`\nTIC AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
