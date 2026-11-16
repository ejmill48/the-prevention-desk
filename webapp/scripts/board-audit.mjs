/**
 * Beat the Board — instrument audit (the codechase-audit.mjs /
 * redtag-audit.mjs pattern). Re-derives everything the game
 * claims, from the data and the pure core, never from the
 * components:
 *
 *   1. registration + access: the telemetry door is registered at
 *      MEMBER in family "boards", the set carries its own tier of
 *      record, the face wires the server-side member gate
 *      (getServerAccess + the signed-in check + the player), the
 *      Interviews page doors into the face (its #beat-the-board
 *      section + the conformed DoorRow label), no served module
 *      imports the staged authored file DIRECTLY (player, page),
 *      and the data module imports it — that import is the load.
 *   2. the accuracy gate, as data: state "passed" (Eric's pass,
 *      Oct 31, 2026, as staged); the served set is the authored
 *      set, proven the staged export three ways (object identity,
 *      per-board JSON equality, the passed-set pin); the fixtures
 *      are not the served set — the audit corpus only.
 *   3. the fixture census: boards labeled as test data on their
 *      face, disjoint from the bank AND the open practice pool,
 *      four frames per board (exactly one full-structure frame
 *      whose only shortfall is a thin joint; every frame carrying
 *      a pressable joint), exactly one keyed probe reply, the
 *      curveball carrying exactly one absorbed reply + one each
 *      of ignored/rattled/deflected, calibration pace band.
 *   4. the staged census: six authored boards, each re-derived
 *      from the BANK OF RECORD (lib/gethired-interview.ts) —
 *      rung-1 question and rung-2 probe line VERBATIM, family
 *      equal, normalized-disjoint from the open practice pool —
 *      with the same structural census as the fixtures.
 *   5. winnability by scripted playthrough: a perfect climb
 *      (full frame + probe key + absorbed + at-pace rungs) STANDS
 *      OUT on every board; a missed probe leaves the pressed joint
 *      unrepaired and cannot stand out; a rattled curveball on an
 *      otherwise-perfect climb reads BELOW; an ignored curveball
 *      reads MEETS; two hip rungs break the pace hold and cannot
 *      stand out; the probe's target limb is the frame's true
 *      weakest joint (argmin, Desk limb order) for every frame.
 *   6. persistence: btRecordRun streak semantics (clean set = all
 *      boards climbed; two consecutive clean sets clear; a miss
 *      resets), player wiring (pd_beattheboard_v1, the shared
 *      pd_lab_queue_v1 with its three limb keys, telemetry).
 *
 * Usage: node scripts/board-audit.mjs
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
/* Loader conform (the estate's stale-loader rule, Red Tag form):
 * the staged module loads FIRST and is handed to board-data.ts's
 * loader — the data module's new import of it is the load, and
 * without this hand-off it would resolve empty. */
const btStaged = loadTs(join(webapp, "lib/board-data-staged.ts"), (id) =>
  id === "./lab-data" ? data : {});
const btData = loadTs(join(webapp, "lib/board-data.ts"), (id) =>
  id === "./board-data-staged" ? btStaged : id === "./lab-data" ? data : {});
const btCore = loadTs(join(webapp, "lib/board-core.ts"), (id) => (id === "./board-data" ? btData : {}));
const ghBank = loadTs(join(webapp, "lib/gethired-interview.ts"), () => ({}));
const telemetry = loadTs(join(webapp, "lib/scenario-telemetry.ts"), () => ({}));

const src = (p) => readFileSync(join(webapp, p), "utf8");
const pageSrc = src("app/profile/success/interviews/beat-the-board/page.tsx");
const parentSrc = src("app/profile/success/interviews/page.tsx");
const playerSrc = src("components/BeatTheBoard.tsx");
const btDataSrc = src("lib/board-data.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { BT_SET } = btData;
const { BT_STAGED_BOARDS } = btStaged;
const { btProbeLimb, btPaceRead, btResolveBoard, btRecordRun } = btCore;
const { INTERVIEW_QUESTION_BY_ID, OPEN_PRACTICE_POOL_PROMPTS, normalizePrompt } = ghBank;

const LIMBS = ["frame", "facts", "close"];
const sum = (o) => LIMBS.reduce((a, l) => a + o.structure[l], 0);
const minLimb = (o) => Math.min(...LIMBS.map((l) => o.structure[l]));
const argmin = (o) => { let limb = "frame", m = o.structure.frame; for (const l of LIMBS) if (o.structure[l] < m) { m = o.structure[l]; limb = l; } return limb; };
const strongest = (b) => b.rung1.indexOf(b.rung1.reduce((a, o) => (sum(o) > sum(a) ? o : a), b.rung1[0]));
const keyProbe = (b) => b.probeOptions.findIndex((o) => o.key);
const absorbedIdx = (b) => b.curveball.options.findIndex((o) => o.mode === "absorbed");
const modeIdx = (b, m) => b.curveball.options.findIndex((o) => o.mode === m);
const inside = (b) => Math.floor((b.pace.floorSec + b.pace.ceilSec) / 2);

/* ---------------- 1 · Registration + access ----------------------- */
section("1 — registration + access seam");
check("scenarioDoor registry entry exists (member, boards)",
  (() => { const d = telemetry.scenarioDoor("beat-the-board"); return !!d && d.tier === "member" && d.family === "boards"; })());
check("the set carries its own id/tier of record (beat-the-board · member)",
  BT_SET.id === "beat-the-board" && BT_SET.tier === "member");
check("the face wires the server member gate (getServerAccess + signed-in check + the player)",
  pageSrc.includes("getServerAccess") && pageSrc.includes("access.user") && pageSrc.includes("<BeatTheBoard set={playerSet}"));
check("the face strips the fixture corpus from the player prop once the gate has passed (retired data does not ride the payload)",
  pageSrc.includes('BT_SET.gate.state === "passed" ? { ...BT_SET, fixtures: [] } : BT_SET'));
check("the face's locknote ships zero board data (no fixture strings in the page module)",
  !pageSrc.includes("fixture officer") && !pageSrc.includes("Fixture Board"));
check("the Interviews page doors into the face (section stands + route linked + DoorRow label conformed)",
  parentSrc.includes('id="beat-the-board"') && parentSrc.includes('href="/profile/success/interviews/beat-the-board"')
  && parentSrc.includes("Beat the Board — the ladder") && !parentSrc.includes("Beat the Board — in build"));
check("no served module imports the staged authored file directly (player, page)",
  !/from\s+["'][^"']*board-data-staged/.test(playerSrc + pageSrc));
check("the data module imports the staged set — the load, in exact import form",
  btDataSrc.includes('import { BT_STAGED_BOARDS } from "./board-data-staged";'));

/* ---------------- 2 · Gate posture -------------------------------- */
section("2 — the accuracy gate, as data");
/* The passed set, pinned at the loading act (Oct 31, 2026): the
 * canonical JSON of BT_STAGED_BOARDS as it stood when Eric's pass
 * landed — 6 boards (bt-s1…bt-s6), 34,793 bytes — so equality with
 * the passed bytes stays provable whatever the staged file's
 * later disposition. */
const PASSED_SET_PIN = "8b4693f91c80c64489cf1177672d32bb6e5d938acdf793b5b59bc94b9b0b7e56";
const pinOf = (boards) => createHash("sha256").update(JSON.stringify(boards)).digest("hex");
check("the gate stands PASSED (Eric's accuracy pass, Oct 31, 2026)", BT_SET.gate.state === "passed");
check("the served set is the authored set — six boards, in passed order",
  Array.isArray(BT_SET.boards) && BT_SET.boards.length === 6
  && BT_SET.boards.map((b) => b.id).join() === BT_STAGED_BOARDS.map((b) => b.id).join());
check("the served set IS the staged export (same objects, per board)",
  BT_SET.boards.every((b, i) => b === BT_STAGED_BOARDS[i]));
check("per-board JSON equality, served vs staged",
  BT_SET.boards.every((b, i) => JSON.stringify(b) === JSON.stringify(BT_STAGED_BOARDS[i])));
check("the passed set hashes to its pin — staged export and served set alike",
  pinOf(BT_STAGED_BOARDS) === PASSED_SET_PIN && pinOf(BT_SET.boards) === PASSED_SET_PIN);
check("the fixtures are NOT the served set (ids disjoint — audit corpus only)",
  BT_SET.fixtures.every((f) => !BT_SET.boards.some((b) => b.id === f.id)));
check("the gate note names the passed state (passed · six · fixtures retired)",
  /passed/i.test(BT_SET.gate.note) && /six/i.test(BT_SET.gate.note) && /retire/i.test(BT_SET.gate.note));
check("the player serves by the gate (passed → authored set) and the gate card renders only behind an open gate",
  playerSrc.includes('set.gate.state === "passed" ? set.boards : set.fixtures')
  && playerSrc.includes('set.gate.state === "open"'));

/* ---------------- shared structural census ------------------------ */
function censusBoard(b, label) {
  check(`${b.id}: four answer frames`, b.rung1.length === 4);
  check(`${b.id}: exactly one full-structure frame (min ≥ 1, sum ≥ 5) — the climbable answer`,
    b.rung1.filter((o) => minLimb(o) >= 1 && sum(o) >= 5).length === 1);
  check(`${b.id}: every frame carries a pressable joint (min ≤ 1)`,
    b.rung1.every((o) => minLimb(o) <= 1));
  check(`${b.id}: the probe's target is each frame's true weakest joint (argmin, limb order)`,
    b.rung1.every((o) => btProbeLimb(o) === argmin(o)));
  check(`${b.id}: every frame names its probe lead-in + weak-joint note`,
    b.rung1.every((o) => o.probeLead.length > 0 && o.probeWhy.length > 0));
  check(`${b.id}: four probe replies, exactly one keyed`,
    b.probeOptions.length === 4 && b.probeOptions.filter((o) => o.key).length === 1);
  check(`${b.id}: curveball carries exactly one absorbed + one each ignored/rattled/deflected`,
    b.curveball.options.length === 4
    && ["absorbed", "ignored", "rattled", "deflected"].every((m) => b.curveball.options.filter((o) => o.mode === m).length === 1));
  check(`${b.id}: pace band is sane (floor < ceiling)`, b.pace.floorSec < b.pace.ceilSec);
  check(`${b.id}: feedback + source line stand`, b.feedback.length > 0 && b.sourceLine.length > 0);
}

/* ---------------- 3 · Fixture census ------------------------------ */
section("3 — fixtures: construction-true, doctrine-free");
const poolNorm = new Set(OPEN_PRACTICE_POOL_PROMPTS.map(normalizePrompt));
const bankNorm = new Set([...INTERVIEW_QUESTION_BY_ID.values()].map((q) => normalizePrompt(q.prompt)));
for (const fx of BT_SET.fixtures) {
  check(`${fx.id}: labeled test data on its face`,
    /test data/i.test(fx.title) && /Fixture/i.test(fx.sourceLine) && /synthetic/i.test(fx.provenance.authority));
  check(`${fx.id}: bank-free and disjoint from the bank + the open practice pool`,
    fx.bankId === "" && !bankNorm.has(normalizePrompt(fx.question)) && !poolNorm.has(normalizePrompt(fx.question)));
  check(`${fx.id}: calibration pace band (5–240s)`, fx.pace.floorSec === 5 && fx.pace.ceilSec === 240);
  censusBoard(fx, "fixture");
}

/* ---------------- 4 · Staged census ------------------------------- */
section("4 — the staged authored set, re-derived from the bank of record");
check("six authored boards stand staged", BT_STAGED_BOARDS.length === 6, `count ${BT_STAGED_BOARDS.length}`);
check("staged ids unique", new Set(BT_STAGED_BOARDS.map((b) => b.id)).size === BT_STAGED_BOARDS.length);
for (const b of BT_STAGED_BOARDS) {
  const bankQ = INTERVIEW_QUESTION_BY_ID.get(b.bankId);
  check(`${b.id}: rides bank item ${b.bankId} — question + probe line VERBATIM, family equal`,
    !!bankQ && b.question === bankQ.prompt && b.probe === bankQ.probe && b.family === bankQ.family);
  check(`${b.id}: normalized-disjoint from the open practice pool (the bank's own law)`,
    !poolNorm.has(normalizePrompt(b.question)));
  check(`${b.id}: authored pace band (10–300s)`, b.pace.floorSec === 10 && b.pace.ceilSec === 300);
  censusBoard(b, "staged");
}

/* ---------------- 5 · Winnability --------------------------------- */
section("5 — winnability by scripted playthrough (core, not components)");
const allBoards = [...BT_SET.fixtures, ...BT_STAGED_BOARDS];
for (const b of allBoards) {
  const s = strongest(b);
  const kp = keyProbe(b);
  const ab = absorbedIdx(b);
  const mid = inside(b);
  const perfect = btResolveBoard(b, { rung1Pick: s, rung2Pick: kp, rung3Pick: ab, rungSec: [mid, mid, mid] });
  check(`${b.id}: perfect climb STANDS OUT and climbs (structure whole, probe repaired/held, absorbed, at pace)`,
    perfect.verdict === "stands-out" && perfect.climbed && perfect.structureHeld === 3 && perfect.recovery.absorbed);
  const wrongProbe = (kp + 1) % b.probeOptions.length;
  const probeMissed = btResolveBoard(b, { rung1Pick: s, rung2Pick: wrongProbe, rung3Pick: ab, rungSec: [mid, mid, mid] });
  const pressed = probeMissed.limbs.find((l) => l.limb === probeMissed.probe.limb);
  check(`${b.id}: a missed probe leaves the pressed joint (${probeMissed.probe.limb}) unrepaired — cannot stand out`,
    !probeMissed.probe.key && pressed.state === "open" && probeMissed.verdict !== "stands-out" && probeMissed.structureHeld === 2);
  const rattled = btResolveBoard(b, { rung1Pick: s, rung2Pick: kp, rung3Pick: modeIdx(b, "rattled"), rungSec: [mid, mid, mid] });
  check(`${b.id}: a rattled curveball on a perfect climb reads BELOW`,
    rattled.verdict === "below" && !rattled.climbed && rattled.structureHeld === 3);
  const ignored = btResolveBoard(b, { rung1Pick: s, rung2Pick: kp, rung3Pick: modeIdx(b, "ignored"), rungSec: [mid, mid, mid] });
  check(`${b.id}: an ignored curveball on a perfect climb reads MEETS (structure holds, recovery open)`,
    ignored.verdict === "meets" && !ignored.recovery.absorbed && ignored.structureHeld === 3);
  const hipSec = Math.max(0, b.pace.floorSec - 1);
  const hip = btResolveBoard(b, { rung1Pick: s, rung2Pick: kp, rung3Pick: ab, rungSec: [hipSec, hipSec, mid] });
  check(`${b.id}: two shot-from-the-hip rungs break the pace hold — cannot stand out`,
    hip.pace.atPace === 1 && !hip.pace.held && hip.verdict !== "stands-out");
  check(`${b.id}: pace reads at the band edges (floor/ceiling inclusive, outside reads hip/waited)`,
    btPaceRead(b, b.pace.floorSec) === "at-pace" && btPaceRead(b, b.pace.ceilSec) === "at-pace"
    && btPaceRead(b, hipSec) === (b.pace.floorSec === 0 ? "at-pace" : "hip")
    && btPaceRead(b, b.pace.ceilSec + 60) === "waited");
}

/* ---------------- 6 · Persistence --------------------------------- */
section("6 — persistence + player wiring");
{
  let store = { rounds: {} };
  const total = BT_SET.boards.length;
  let r = btRecordRun(store, BT_SET.id, { climbed: total - 1, total });
  store = r.store;
  check("a set with a miss records no streak", r.stat.streak === 0 && r.stat.cleared === false && r.stat.lastClimbed === total - 1);
  r = btRecordRun(store, BT_SET.id, { climbed: total, total }); store = r.store;
  check("one clean set starts the streak", r.stat.streak === 1 && r.stat.cleared === false);
  r = btRecordRun(store, BT_SET.id, { climbed: total, total }); store = r.store;
  check("two consecutive clean sets clear the set", r.stat.streak === 2 && r.stat.cleared === true && r.stat.roundsDone === 3);
  r = btRecordRun(store, BT_SET.id, { climbed: 0, total }); store = r.store;
  check("a miss resets the streak; the clear stands", r.stat.streak === 0 && r.stat.cleared === true);
}
check("the player wires pd_beattheboard_v1 + the shared pd_lab_queue_v1 (three limb keys)",
  playerSrc.includes('"pd_beattheboard_v1"') && playerSrc.includes('"pd_lab_queue_v1"')
  && playerSrc.includes(':structure') && playerSrc.includes(':probe') && playerSrc.includes(':recovery'));
check("the player wires scenario telemetry on the set id",
  playerSrc.includes("useScenarioTelemetry(set.id)"));
check("the readout renders in the ruled Scorecard layout (ob-scorecard rows)",
  playerSrc.includes("ob-scorecard") && playerSrc.includes("ob-sc-row"));

console.log(lines.join("\n"));
console.log(`\nBOARD AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
