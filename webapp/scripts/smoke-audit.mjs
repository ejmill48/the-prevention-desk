/**
 * "Reading Smoke" (the `smoke` kind) — build audit (blueprint
 * ASSEMBLY 2026-10-31 §3, Steps 1–4).
 *
 * Method — exercise the SHIPPED pure machinery (lib/smoke-data.ts +
 * lib/smoke-core.ts) and the chassis seams (lib/lab-lookup.ts,
 * lib/scenario-telemetry.ts) exactly as the player plays them, and
 * prove the sequence's named verifications as enumerated checks:
 *  1. Registration + access seam (Step 4): slug resolves as kind
 *     "smoke", PLUS/ff1; locked accounts refused by labAllowed;
 *     PLUS and ff1-system accounts admitted; other-pathway owners
 *     refused; the proxy's route-validity list knows the slug (the
 *     §4 soft-404 lesson); the telemetry door exists.
 *  2. Generator + truth carriage (Step 2): every composition's
 *     rendered attributes == its recorded truth, machine-checked
 *     across the axis space — the generator re-derived by an
 *     INDEPENDENT inline implementation of the spec arithmetic,
 *     the fixtures' truths asserted as hand-carried literals, the
 *     scenario-code round-trip proven (a code reproduces the
 *     identical composition).
 *  3. Player + filing + scoring (Step 3): the certified filing
 *     order; the keyed filing hits every element on every fixture;
 *     read-wrong and missed states reachable per element; missed
 *     CUE types extract correctly; the unwinnable census is 0 —
 *     across the fixtures AND across the axis sweep.
 *  4. Gate posture (Step 5, AS LOADED Nov 12, 2026; Step 6,
 *     AS COMPLETED Nov 12, 2026): the gate reads COMPLETED —
 *     QA's served verification of the loaded stock landed, the
 *     closing act the passed face named — and the authored
 *     scenarios stand loaded: Tranche 1's six photographic
 *     records seated byte-faithful to the staged file; the
 *     preset-layer `banking` flag seated NOWHERE (the served
 *     type drops it, and the banked-pane re-key to the truth's
 *     own fields is proven against the staged flag, record by
 *     record); the plates seat by reference and hash to their
 *     registry pins; the player serves the seated scenarios
 *     under the completed gate and prints its completed card;
 *     the assessment phase stands open — the scored read keyed
 *     to each seated record's own truth + anchors, proven in
 *     section 3; the fixtures stand whole as this audit's test
 *     corpus; no price figure or SKU language on any public
 *     string; the renderer carries the simulated-view label.
 *
 * Usage: node scripts/smoke-audit.mjs
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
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
const labCore = loadTs(join(webapp, "lib/lab-core.ts"), () => ({}));
const staged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? staged : {});
const doorData = loadTs(join(webapp, "lib/door-data.ts"), () => ({}));
const smokeStaged = loadTs(join(webapp, "lib/smoke-data-step5-staged.ts"), () => ({}));
const smokeData = loadTs(join(webapp, "lib/smoke-data.ts"), (id) =>
  id === "./smoke-data-step5-staged" ? smokeStaged : {});
const smokeCore = loadTs(join(webapp, "lib/smoke-core.ts"), (id) =>
  id === "./lab-core" ? labCore : id === "./smoke-data" ? smokeData : {});
const b1 = loadTs(join(webapp, "lib/mayday-batch1.ts"), (id) => (id === "./lab-core" ? labCore : {}));
/* The lookup's module map, completed at the stock load:
 * lib/lab-lookup.ts also imports the interview/call/occupancy
 * data and the door staged scenes — unmapped, this audit died
 * at load on the first of them (a pre-existing harness gap,
 * repaired here so the audit runs at all). */
const interviewData = loadTs(join(webapp, "lib/interview-data.ts"), () => ({}));
const callData = loadTs(join(webapp, "lib/call-data.ts"), () => ({}));
const occupancyData = loadTs(join(webapp, "lib/occupancy-data.ts"), () => ({}));
const doorStaged = loadTs(join(webapp, "lib/door-data-staged.ts"), (id) =>
  id === "./door-data" ? doorData : {});
const lookup = loadTs(join(webapp, "lib/lab-lookup.ts"), (id) =>
  id === "./lab-data" ? data : id === "./mayday-batch1" ? b1 : id === "./tic-data" ? ticData :
  id === "./door-data" ? doorData : id === "./smoke-data" ? smokeData :
  id === "./interview-data" ? interviewData : id === "./call-data" ? callData :
  id === "./occupancy-data" ? occupancyData : id === "./door-data-staged" ? doorStaged : {});
const telemetry = loadTs(join(webapp, "lib/scenario-telemetry.ts"), () => ({}));

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { SMOKE_SET } = smokeData;
const {
  composeScenario, composeFromHash, seedHash, smokeCode, smokeHashFromCode,
  smokeFields, smokePhotoFields, smokePhotoModelLines, smokeScore, smokePlume, smokeSideOpenings, planeFraction,
  smokePhotoPlume, smokePhotoBankedPane,
  archetypeOpenings, SMOKE_VELOCITY, SMOKE_VOLUME, SMOKE_DENSITY, SMOKE_EMPTY_STAT,
} = smokeCore;
const fixtures = SMOKE_SET.fixtures;
const fxById = (id) => fixtures.find((f) => f.id === id);
const keyedAns = (fields) => {
  const o = {};
  for (const f of fields) o[f.id] = f.multi ? [...f.truth] : f.truth;
  return o;
};

/* ---------------- 1 · Registration + access (Step 4) -------------- */
section("Step 4 — registration + access seam");
const found = lookup.findActivity("reading-smoke");
check("slug resolves", !!found && found.kind === "smoke");
check("tier/pathway of record", found.tier === "plus" && found.pathway === "ff1", `${found.tier}/${found.pathway}`);
check("card exists exactly once", lookup.LAB_CARDS.filter((c) => c.id === "reading-smoke").length === 1);
check("activityCopy carries brief/pairline", lookup.activityCopy(found).blurb === SMOKE_SET.brief && lookup.activityCopy(found).pairline === SMOKE_SET.pairline);
const signedOut = { user: null, isPlus: false, canSystem: () => false };
const plus = { user: { id: "x" }, isPlus: true, canSystem: () => false };
const row = (productSlug) => ({ productSlug, startsAt: "2026-01-01T00:00:00.000Z", expiresAt: null });
const ff1Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff1", entitlements: [row("ff1-system")] };
const ff2Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff2" };
const aaOnly = { user: { id: "x" }, isPlus: false, canSystem: () => true, entitlements: [row("all-access")] };
const moduleOwner = { user: { id: "x" }, isPlus: false, canSystem: () => false, entitlements: [row("reading-smoke")] };
check("locked account refused (zero-data gate)", lookup.labAllowed(found, signedOut) === false);
check("PLUS admitted", lookup.labAllowed(found, plus) === true);
check("ff1 system owner admitted", lookup.labAllowed(found, ff1Owner) === true);
check("ff2-only owner refused", lookup.labAllowed(found, ff2Owner) === false);
check("All-Access-only refused (the Nov 1, 2026 fence — family boundary)", lookup.labAllowed(found, aaOnly) === false);
check("module owner admitted on its own row", lookup.labAllowed(found, moduleOwner) === true);
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
check("proxy slug guard knows the slug (route-validity sync — the soft-404 cure's list)",
  /LAB_ACTIVITY_IDS[\s\S]*?"reading-smoke"/.test(rvSrc));
const door = telemetry.scenarioDoor("reading-smoke");
check("scenarioDoor registry entry exists (telemetry-only capture)",
  !!door && door.tier === "plus" && door.family === "smokes" && telemetry.SCENARIO_FAMILIES.includes("smokes"));

/* ------------- 2 · Generator + truth carriage (Step 2) ------------ */
section("Step 2 — the generator, re-derived independently");
/* An independent implementation of the spec arithmetic, written
 * from the blueprint's rules — NOT imported from smoke-core. If the
 * shipped generator drifts from the spec, this disagrees with it. */
function specHash(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function specRnd(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function specCompose(seed) {
  const rnd = specRnd(specHash(seed));
  const arch = smokeData.SMOKE_ARCHETYPES[Math.floor(rnd() * smokeData.SMOKE_ARCHETYPES.length)];
  const preset = smokeData.SMOKE_PRESETS[Math.floor(rnd() * smokeData.SMOKE_PRESETS.length)];
  const placement = arch.placements[Math.floor(rnd() * arch.placements.length)];
  const condition = smokeData.SMOKE_CONDITIONS[Math.floor(rnd() * smokeData.SMOKE_CONDITIONS.length)];
  const openings = archetypeOpenings(arch);
  const exhaust = preset.volume > 0 ? openings.filter((o) => o.side === placement.side && o.floor >= placement.floor).map((o) => o.id) : [];
  const doorOp = openings.find((o) => o.kind === "door");
  const intake = preset.volume > 0 && doorOp && !exhaust.includes(doorOp.id) ? [doorOp.id] : [];
  const plane = preset.volume === 0 ? "none-showing" : preset.banking ? "at-floor" :
    preset.density === 3 ? "low" : preset.density === 2 ? (preset.velocityBand >= 2 ? "mid" : "low") :
    preset.density === 1 ? (preset.velocityBand >= 2 ? "mid" : "high") : "high";
  return {
    arch: arch.id, preset: preset.id, room: placement.roomId, condition,
    truth: { volume: preset.volume, velocityBand: preset.velocityBand, turbulence: preset.turbulence, density: preset.density, color: preset.color, neutralPlane: plane, exhaust, intake },
  };
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let sweepOk = 0; const SWEEP_N = 300;
for (let i = 0; i < SWEEP_N; i++) {
  const seed = `axis-${i}`;
  const sc = composeScenario(seed);
  const spec = specCompose(seed);
  if (sc.archetype.id === spec.arch && sc.preset.id === spec.preset && sc.placement.roomId === spec.room &&
      sc.condition === spec.condition && eq(sc.truth, spec.truth)) sweepOk++;
}
check(`axis sweep: shipped generator == independent spec derivation on ${SWEEP_N} seeds`, sweepOk === SWEEP_N, `${sweepOk}/${SWEEP_N}`);
let detOk = true, codeOk = 0;
for (let i = 0; i < SWEEP_N; i++) {
  const seed = `axis-${i}`;
  const a = composeScenario(seed), b = composeScenario(seed);
  if (!eq(a.truth, b.truth) || a.code !== b.code) detOk = false;
  const back = smokeHashFromCode(smokeCode(seed));
  if (back === seedHash(seed) && eq(composeFromHash(back).truth, a.truth)) codeOk++;
}
check("composition is deterministic (same seed, same fire)", detOk);
check("scenario code round-trips to the identical composition", codeOk === SWEEP_N, `${codeOk}/${SWEEP_N}`);

/* Fixture truths as hand-carried literals (produced by the seed
 * hunt of record, asserted here as constants — a generator change
 * that moves a fixture fails this check, loudly). */
const FX_TRUTHS = {
  "smoke-fx-1": { arch: "ranch", preset: "s3", room: "bedroom", condition: "Night · occupants reported out",
    truth: { volume: 3, velocityBand: 3, turbulence: "turbulent", density: 3, color: "black", neutralPlane: "low",
      exhaust: ["B-garage", "B-win-0-0", "B-win-0-1", "B-win-0-2"], intake: ["A-door"] } },
  "smoke-fx-2": { arch: "colonial", preset: "s1", room: "kitchen", condition: "Day · occupancy unknown",
    truth: { volume: 2, velocityBand: 1, turbulence: "laminar", density: 1, color: "grey-brown", neutralPlane: "high",
      exhaust: ["C-win-0-0", "C-win-0-1", "C-win-0-2", "C-win-1-0", "C-win-1-1", "C-win-1-2"], intake: ["A-door"] } },
  "smoke-fx-3": { arch: "garden", preset: "s6", room: "bedroom", condition: "Night · occupants reported inside",
    truth: { volume: 2, velocityBand: 0, turbulence: "laminar", density: 2, color: "dark-grey", neutralPlane: "at-floor",
      exhaust: ["C-win-0-0", "C-win-0-1", "C-win-0-2", "C-win-0-3", "C-win-1-0", "C-win-1-1", "C-win-1-2", "C-win-1-3"], intake: ["A-door"] } },
};
for (const fx of fixtures) {
  const want = FX_TRUTHS[fx.id];
  const sc = composeScenario(fx.seed);
  check(`${fx.id} lands on its declared composition (arch · preset · room · condition)`,
    !!want && fx.archId === want.arch && fx.presetId === want.preset && fx.roomId === want.room &&
    sc.archetype.id === want.arch && sc.preset.id === want.preset && sc.placement.roomId === want.room && sc.condition === want.condition,
    `${sc.archetype.id} · ${sc.preset.id} · ${sc.placement.roomId} · ${sc.condition}`);
  check(`${fx.id} truth record == the hand-carried literal`, !!want && eq(sc.truth, want.truth));
  const lh = fx.sizeupFields.find((f) => f.id === "lifehazard");
  check(`${fx.id} life-hazard key agrees with its composed condition`,
    !!lh && ((sc.condition.includes("reported out") && lh.truth === 0) ||
             (sc.condition.includes("reported inside") && lh.truth === 1) ||
             (sc.condition.includes("unknown") && lh.truth === 2)), sc.condition);
}

/* Render == truth, across the sweep: the plume parameters are the
 * truth's band entries and nothing else; per-side opening roles
 * reproduce the truth's flow path exactly; the plane fraction is
 * monotone in the plane order. */
let renderOk = 0, flowOk = 0;
for (let i = 0; i < SWEEP_N; i++) {
  const sc = composeScenario(`axis-${i}`);
  const p = smokePlume(sc.truth);
  if (p.riseMs === SMOKE_VELOCITY[sc.truth.velocityBand].riseMs &&
      p.drift === SMOKE_VELOCITY[sc.truth.velocityBand].drift &&
      p.count === SMOKE_VOLUME[sc.truth.volume].count &&
      p.opacity === SMOKE_DENSITY[sc.truth.density].opacity &&
      p.dash === SMOKE_DENSITY[sc.truth.density].dash &&
      p.color === smokeData.SMOKE_PALETTES[sc.truth.color].core &&
      p.turbulent === (sc.truth.turbulence === "turbulent")) renderOk++;
  let ok = true;
  for (const side of ["A", "B", "C", "D"]) {
    for (const o of smokeSideOpenings(sc, side)) {
      if ((o.role === "exhaust") !== sc.truth.exhaust.includes(o.id)) ok = false;
      if ((o.role === "intake") !== sc.truth.intake.includes(o.id)) ok = false;
    }
  }
  if (ok) flowOk++;
}
check("render model carries the truth's bands exactly (velocity→motion · volume→footprint · density→opacity+texture · color→palette)",
  renderOk === SWEEP_N, `${renderOk}/${SWEEP_N}`);
check("per-side opening roles reproduce the truth's flow path on every composition", flowOk === SWEEP_N, `${flowOk}/${SWEEP_N}`);
check("neutral-plane fractions are monotone (high < mid < low < at-floor; none-showing → null)",
  planeFraction("high") < planeFraction("mid") && planeFraction("mid") < planeFraction("low") &&
  planeFraction("low") < planeFraction("at-floor") && planeFraction("at-floor") === 1 && planeFraction("none-showing") === null);
check("velocity bands are strictly faster as the band rises (motion is the grade)",
  SMOKE_VELOCITY[0].riseMs > SMOKE_VELOCITY[1].riseMs && SMOKE_VELOCITY[1].riseMs > SMOKE_VELOCITY[2].riseMs && SMOKE_VELOCITY[2].riseMs > SMOKE_VELOCITY[3].riseMs);

/* ---------------- 3 · Filing + scoring (Step 3) ------------------- */
section("Step 3 — filing order, scoring classes, cue extraction");
const fieldsOf = (fx) => { const sc = composeScenario(fx.seed); return [...smokeFields(sc), ...fx.sizeupFields]; };
check("filing order is the certified order (smoke read first, flow path before the size-up)",
  smokeFields(composeScenario(fixtures[0].seed)).map((f) => f.id).join(",") === "volume,velocity,turbulence,density,color,plane,exhaust,intake");
let truthCount = 0;
for (const fx of fixtures) {
  const fields = fieldsOf(fx);
  truthCount += fields.length;
  const keyed = smokeScore(fields, keyedAns(fields));
  check(`${fx.id}: the keyed filing hits every element`, keyed.hit === keyed.total && keyed.missedCues.length === 0,
    `${keyed.hit}/${keyed.total}`);
  const blank = smokeScore(fields, {});
  check(`${fx.id}: a blank filing misses every element (missed state reachable)`,
    blank.hit === 0 && blank.elements.every((e) => e.state === "missed"));
  let wrongOk = true;
  for (const f of fields) {
    const ans = keyedAns(fields);
    if (f.multi) { ans[f.id] = [...f.truth, f.options.length - 1 === f.truth[f.truth.length - 1] ? 0 : f.options.length - 1].filter((v, i, a) => a.indexOf(v) === i); if (eq([...ans[f.id]].sort(), [...f.truth].sort())) ans[f.id] = f.truth.slice(1); }
    else ans[f.id] = (f.truth + 1) % f.options.length;
    const r = smokeScore(fields, ans);
    const el = r.elements.find((e) => e.fieldId === f.id);
    if (!el || el.state !== "wrong") wrongOk = false;
  }
  check(`${fx.id}: a wrong answer on any element scores read-wrong (the third class is reachable per element)`, wrongOk);
}
check("fixture truths counted", truthCount === 33, `${truthCount} scored field truths (3 fixtures × 11 fields)`);
const fx1 = fxById("smoke-fx-1");
const fx1Fields = fieldsOf(fx1);
const velOnly = keyedAns(fx1Fields); velOnly.velocity = 0;
const velRes = smokeScore(fx1Fields, velOnly);
check("hand-computed: fx-1 with velocity read lazy scores 10/11, velocity element read-wrong, missedCues = [velocity]",
  velRes.hit === 10 && velRes.total === 11 &&
  velRes.elements.find((e) => e.fieldId === "velocity").state === "wrong" &&
  eq(velRes.missedCues, ["velocity"]));
const exhOnly = keyedAns(fx1Fields); exhOnly.exhaust = [];
const exhRes = smokeScore(fx1Fields, exhOnly);
check("hand-computed: fx-1 with exhaust unreported misses by the flow-path CUE (cue types, not elements)",
  exhRes.elements.find((e) => e.fieldId === "exhaust").state === "missed" && eq(exhRes.missedCues, ["flow-path"]));
let unwinnable = 0;
for (let i = 0; i < SWEEP_N; i++) {
  const fields = smokeFields(composeScenario(`axis-${i}`));
  const r = smokeScore(fields, keyedAns(fields));
  if (r.hit !== r.total) unwinnable++;
}
check("unwinnable census across the axis sweep is 0", unwinnable === 0, `${unwinnable} unwinnable of ${SWEEP_N}`);

/* The assessment phase (Step 6 — opened at the gate's completion,
 * Nov 12, 2026): the scored read for each SEATED photographic
 * record keys from the record's own truth + anchors — the same
 * filing/scoring proof the fixtures carry above, at the
 * record grain. (Added at the flip: the phase has its own
 * machinery — lib/smoke-core.ts's smokePhotoFields — and it is
 * proven here, not asserted.) */
check("every seated record's flow-path truth names its own anchors (the scored read's options are the record's anchors)",
  SMOKE_SET.scenarios.every((r) => [...r.truth.exhaust, ...r.truth.intake].every((id) => r.anchors.some((a) => a.id === id))));
let photoTruthCount = 0;
for (const r of SMOKE_SET.scenarios) {
  const fields = smokePhotoFields(r);
  photoTruthCount += fields.length;
  const keyed = smokeScore(fields, keyedAns(fields));
  check(`${r.id}: the scored read's keyed filing hits every element (the assessment phase, keyed to the record)`,
    keyed.hit === keyed.total && keyed.missedCues.length === 0, `${keyed.hit}/${keyed.total}`);
  const blank = smokeScore(fields, {});
  check(`${r.id}: a blank filing misses every element on the scored read (missed state reachable)`,
    blank.hit === 0 && blank.elements.every((e) => e.state === "missed"));
}
check("photo-record truths counted", photoTruthCount === 48, `${photoTruthCount} scored field truths (6 records × 8 fields)`);
check("the scored read's model reveal names the record's own truth (5 lines; the flow-path line names the record's anchors)",
  SMOKE_SET.scenarios.every((r) => {
    const ml = smokePhotoModelLines(r);
    return ml.length === 5 && r.truth.exhaust.every((id) => {
      const a = r.anchors.find((x) => x.id === id);
      return a && ml[4].includes(a.label);
    });
  }));
const playerSrc = readFileSync(join(webapp, "components/ReadingSmoke.tsx"), "utf8");
check("player writes pd_smoke_v1 + the shared pd_lab_queue_v1 queue, keyed by cue",
  playerSrc.includes('"pd_smoke_v1"') && playerSrc.includes('"pd_lab_queue_v1"') &&
  playerSrc.includes("queueAdd(`${set.id}:${cue}`") && playerSrc.includes("queueClear"));
check("player posts telemetry through the shared hook", playerSrc.includes("useScenarioTelemetry(set.id)"));
check("player face files in order (smoke group · size-up group · free-text transmission)",
  playerSrc.indexOf("1 · Read the smoke") > -1 &&
  playerSrc.indexOf("1 · Read the smoke") < playerSrc.indexOf("2 · The size-up") &&
  playerSrc.indexOf("2 · The size-up") < playerSrc.indexOf("3 · Your transmission"));
check("pd_smoke_v1 stat shape carries the cue-miss record (SMOKE_EMPTY_STAT)",
  "cuesMissed" in SMOKE_EMPTY_STAT && "roundsDone" in SMOKE_EMPTY_STAT && "bestStreak" in SMOKE_EMPTY_STAT);

/* ---------------- 4 · Gate posture + faces (Steps 1/4) ------------ */
section("Steps 1/4 — gate posture, doors, renderer furniture");
check("GATE: gate carried as data, Step 5, COMPLETED (Nov 12, 2026 — Eric's per-archetype pass + the load, then QA's served verification of the loaded stock, the closing act the passed face named)",
  SMOKE_SET.gate.step === 5 && SMOKE_SET.gate.state === "completed");
check("authored scenarios LOADED: Tranche 1's six photographic records seat as the served scenarios",
  SMOKE_SET.scenarios.length === 6 &&
  eq(SMOKE_SET.scenarios.map((r) => r.id), ["S1-A", "S1-B", "S2-A", "S2-B", "S3-A", "S3-B"]),
  `${SMOKE_SET.scenarios.length} seated · ${SMOKE_SET.fixtures.length} fixtures stand as the test corpus`);
const stagedById = Object.fromEntries(smokeStaged.SMOKE_PHOTO_RECORDS_STAGED.map((r) => [r.id, r]));
let faithful = true;
for (const seated of SMOKE_SET.scenarios) {
  const st = stagedById[seated.id];
  if (!st || seated.title !== st.title || seated.plateId !== st.plateId ||
      !eq(seated.truth, st.truth) || !eq(seated.anchors, st.anchors) ||
      !eq(seated.reads, st.reads) || seated.keying !== st.keying) faithful = false;
}
check("seated records are byte-faithful to the staged records (truth · anchors · reads · keying identical, field by field)", faithful);
check("the preset-layer `banking` flag seats NOWHERE (the served type drops it — Division's conform rider)",
  SMOKE_SET.scenarios.every((r) => !("banking" in r)));
let rekeyOk = true; let bankedCount = 0;
for (const st of smokeStaged.SMOKE_PHOTO_RECORDS_STAGED) {
  const glassExhaust = st.anchors.some((a) => st.truth.exhaust.includes(a.id) && a.render === "glass");
  const derived = smokePhotoBankedPane(st.truth, glassExhaust);
  if (derived) bankedCount++;
  if (derived !== (st.banking === true)) rekeyOk = false;
}
check("THE RE-KEY: smokePhotoBankedPane (low plane · glass exhaust · empty intake) selects exactly the records the staged flag marked",
  rekeyOk && bankedCount === 1, "S3-A alone, by the truth's own fields");
check("the photo plume derives from the seated truths (the renderer's only channel)",
  SMOKE_SET.scenarios.every((r) => {
    const pp = smokePhotoPlume(r.truth);
    return pp.base.riseMs === SMOKE_VELOCITY[r.truth.velocityBand].riseMs &&
      pp.widthFactor === smokeCore.SMOKE_PHOTO_WIDTH[r.truth.volume] &&
      pp.riseMille === smokeCore.SMOKE_PHOTO_RISE[r.truth.velocityBand];
  }));
check("plates seat by reference (the staged registry) and every served WebP hashes to its registry pin",
  eq(SMOKE_SET.plates, smokeStaged.SMOKE_PHOTO_PLATES) &&
  SMOKE_SET.plates.every((p) => {
    const bytes = readFileSync(join(webapp, "public", p.src));
    return createHash("sha256").update(bytes).digest("hex") === p.webpPin;
  }));
check("player serves the seated scenarios under the completed gate (SmokePhotoScene on the served path)",
  playerSrc.includes('set.gate.state === "open"') && playerSrc.includes('set.gate.state === "completed"') &&
  playerSrc.includes("set.scenarios") && playerSrc.includes("SmokePhotoScene") && playerSrc.includes("set.plates"));
/* Conformed to CD's pattern settlement (b) at the exemplar
 * conform (Nov 12, 2026): the flip's form of this check asserted
 * the gate note rendered on the face as data; the settlement —
 * the later design word — struck the note's posture framing
 * from the face whole: the game door's status line stands only
 * while part of the set genuinely completes, in plain state
 * words, and at the completed posture it renders null — no
 * gate-note line stands. The check now asserts the settled
 * form (rulings first; the audit conforms to them): the note
 * renders nowhere on the face, and the completed branch of
 * the status line is null. */
check("player face carries the completed state (the door's status line stands in plain state words while the set completes and strikes whole at the completed posture — the gate note's posture framing renders nowhere on the face)",
  playerSrc.includes('set.gate.state === "completed"') && !playerSrc.includes("set.gate.note") &&
  playerSrc.includes('set.gate.state === "completed" && null') &&
  playerSrc.includes('set.gate.state === "passed"'));
const sceneSrc = readFileSync(join(webapp, "components/SmokeScene.tsx"), "utf8");
check("renderer derives from the truth record only (smokePlume · smokeSideOpenings · planeFraction) and labels the simulation",
  sceneSrc.includes("smokePlume(") && sceneSrc.includes("smokeSideOpenings(") && sceneSrc.includes("planeFraction(") &&
  sceneSrc.includes("Simulated view") && sceneSrc.includes("data-velocity-band") && sceneSrc.includes("data-rise-ms"));
const css = readFileSync(join(webapp, "app/globals.css"), "utf8");
check("stage CSS carries the plume animation + the reduced-motion pause",
  css.includes(".smokestage") && css.includes("@keyframes smoke-rise") && css.includes("@keyframes smoke-churn") &&
  /prefers-reduced-motion[\s\S]*?\.smoke-puff/.test(css));
const hubSrc = readFileSync(join(webapp, "app/lab/page.tsx"), "utf8");
/* Conformed at the stock load (Nov 12, 2026): the check's second
 * limb asserted the DoorRow chip, which the Nov 8, 2026 index
 * conform retired (the hub page's own note carries the ruling);
 * the living door is the Size-Up section pick carrying the
 * smoke kind. The check was unreachable until this build
 * repaired the loader above, so the drift surfaces here first. */
check("hub doors the card in the Size-Up section (the section pick carries the smoke kind; the DoorRow chip retired Nov 8, 2026)",
  hubSrc.includes('c.kind === "smoke"'));
const ftSrc = readFileSync(join(webapp, "app/field-training/[slug]/page.tsx"), "utf8");
check("Field Training Topic 8 carries the cross-reference door, fence language on its face",
  ftSrc.includes('topic.slug === "reading-smoke"') && ftSrc.includes('href="/lab/reading-smoke"') && ftSrc.includes("adjacent, never merged"));
const shelfSrc = readFileSync(join(webapp, "app/lab/size-up/page.tsx"), "utf8");
check("the /lab/size-up shelf carries the family's second door face (§7: one door, two faces)",
  shelfSrc.includes("/lab/reading-smoke"));
const publicStrings = [SMOKE_SET.title, SMOKE_SET.brief, SMOKE_SET.pairline, SMOKE_SET.gate.note,
  ...SMOKE_SET.scenarios.flatMap((r) => [r.title, ...r.reads, r.keying]),
  ...fixtures.flatMap((f) => [f.title, f.brief, f.model])].join("\n");
check("NOTHING PRICED on any public string (no $ figure, no SKU language — ruling 3)",
  !/\$\s?\d/.test(publicStrings) && !/sku/i.test(publicStrings));
check("no FSRI offer on the face strings (ruling 4 — the exclusion lives in the provenance closers only)",
  !/fsri/i.test([SMOKE_SET.brief, SMOKE_SET.pairline, SMOKE_SET.gate.note].join("\n")) &&
  /no FSRI footage/.test(SMOKE_SET.provenance.closers));
check("PRACTICE prints Dodson (the provenance names Dodson; Lewis appears nowhere in the build's data)",
  /Dodson/.test(SMOKE_SET.provenance.authority) && !/Lewis/.test(JSON.stringify(SMOKE_SET)));

console.log(lines.join("\n"));
console.log(`\nSMOKE AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
