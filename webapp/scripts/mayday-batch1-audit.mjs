/**
 * MAYDAY Transmitter — Script Batch 1 (S1–S4) audit.
 *
 * Method — exercise the SHIPPED pure machinery (lib/mayday-batch1.ts on
 * top of lib/lab-core.ts's scoreTransmission) exactly as
 * components/MaydayScenario.tsx plays it, and prove the five accuracy
 * mechanisms of the build charge as enumerated proofs, not samples:
 *  1. S1's debrief is the VC-04 doctrine verbatim (Correction #39).
 *  2. A declaration is NEVER scored wrong — every Act-1 choice in every
 *     scenario is enumerated; every declaration path's classification
 *     lands in {clean, late}; the only "never" outcome is NOT declaring.
 *  3. Deterministic taught costs — fixed decision scripts replayed 25×
 *     deep-equal; RNG census over the scoring path.
 *  4. The department-format-governs rule (ACT2_RULE) is the scripts'
 *     exact wording and is rendered by the runner's Act 2.
 *  5. CLOSING_FRAME closes every scenario, verbatim, in closing position.
 * Plus: data internal consistency, strong + taught-cost + never-declare
 * playthroughs per scenario, the S4 rewind and S3 self-cut mechanics,
 * and the access seam (labAllowed / findActivity / LAB_CARDS).
 *
 * Cure sections (verify findings F-1/F-2/F-3, Oct 27, 2026): a verbatim
 * census of every scripted string the batch carries (briefs, debriefs,
 * sources, S1's model — the F-1 class, so a one-character drift fails
 * here ever after); the S3 self-cut's scripted chain SHORTENING
 * mechanized (F-2); and the two scripted hesitation textures
 * mechanized — S3's hesitation cost on a post-wait clean declaration
 * and S2's per-beat chain degradation (F-3).
 *
 * With --base <url> it also probes the served routes signed-out (on a
 * gate-dropped local rig): every batch route must answer its lock state
 * carrying ZERO scenario-content bytes (beats, builder options, model,
 * chain, debrief) beyond the estate's locknote face (title/brief/pairline).
 *
 * Usage: node scripts/mayday-batch1-audit.mjs [--base http://localhost:PORT]
 */
import { createRequire } from "node:module";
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
const core = loadTs(join(webapp, "lib/lab-core.ts"), () => ({}));
const b1 = loadTs(join(webapp, "lib/mayday-batch1.ts"), (id) => (id === "./lab-core" ? core : {}));
const ticStaged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? ticStaged : id === "./lab-data" ? data : {});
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

let pass = 0, fail = 0;
const lines = [];
const defects = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); defects.push(name + (detail ? " — " + detail : "")); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { MAYDAY_BATCH1, ACT2_RULE, CLOSING_FRAME, act1Start, act1Choose, chainStart, chainChoose,
  fieldsFor, evaluateRun, enumerateAct1Choices, classifyDeclare } = b1;

/* ---------- helpers: play a run through the shipped reducers ---------- */
function playAct1(sc, script) { // script: ("wait"|"declare")[]
  let st = act1Start();
  for (const c of script) { st = act1Choose(sc, st, c); if (st.over) break; }
  return st;
}
function perfectAnswers(sc, format) {
  const a = {};
  for (const f of fieldsFor(sc, format)) a[f.id] = f.truth;
  return a;
}
function playChain(sc, picks) {
  let st = chainStart();
  for (const p of picks) { st = chainChoose(sc, st, p); }
  return st;
}
function playRun(sc, { act1Script, format = "LUNAR", answers = null, chainPicks = [] }) {
  const act1 = playAct1(sc, act1Script);
  const chain = playChain(sc, chainPicks);
  return evaluateRun(sc, { act1, format: act1.declared ? format : null, answers: answers ?? (act1.declared ? perfectAnswers(sc, format) : {}), chain });
}

/* ---------- 0. Data internal consistency ---------- */
section("Data consistency");
check("exactly 4 scenarios", MAYDAY_BATCH1.length === 4, MAYDAY_BATCH1.map((s) => s.id).join(", "));
check("unique ids", new Set(MAYDAY_BATCH1.map((s) => s.id)).size === 4);
for (const sc of MAYDAY_BATCH1) {
  check(`${sc.id}: tier/pathway of record`, sc.tier === "plus" && sc.pathway === "ff1");
  check(`${sc.id}: 3 beats / 4 chain nodes`, sc.beats.length === 3 && sc.chain.length === 4);
  check(`${sc.id}: LUNAR carries the five LUNAR elements`, ["Location", "Unit", "Name", "Assignment / Air", "Resources needed"].every((e) => sc.lunar.some((f) => f.element === e) || sc.lunar.some((f) => f.element.startsWith(e.split(" ")[0]))));
  check(`${sc.id}: UCAN carries the four UCAN elements`, ["Unit", "Conditions", "Actions", "Needs"].every((e) => sc.ucan.some((f) => f.element === e)));
  let fieldsOk = true;
  for (const f of [...sc.lunar, ...sc.ucan, sc.radio]) {
    if (!Array.isArray(f.options) || f.options.length < 2) fieldsOk = false;
    if (typeof f.truth !== "number" || f.truth < 0 || f.truth >= f.options.length) fieldsOk = false;
    if (f.trap && (f.trap.option < 0 || f.trap.option >= f.options.length || f.trap.option === f.truth)) fieldsOk = false;
  }
  check(`${sc.id}: every builder field well-formed (options ≥2, truth in range, trap ≠ truth)`, fieldsOk);
  check(`${sc.id}: model + debrief + sources present`, !!sc.model && sc.debrief.length >= 1 && !!sc.sources);
  check(`${sc.id}: every chain node has good + branch + scripted cost`, sc.chain.every((n) => n.goodLabel && n.branchLabel && n.branchCost));
}

/* ---------- Mechanism 1: S1 debrief = VC-04 doctrine verbatim ---------- */
section("Mechanism 1 — S1 debrief is the VC-04 doctrine verbatim");
const VC04 = "Exit together, before the alarm. If your low-air alarm is going off, you should be out or almost out.";
const S1 = MAYDAY_BATCH1[0];
check("S1 debrief line equals the doctrine string exactly", S1.debrief.includes(VC04), JSON.stringify(S1.debrief[0]));

/* ---------- Mechanism 2: a declaration is never scored wrong ---------- */
section("Mechanism 2 — declaration enumeration (no declaration is a scored-wrong choice)");
for (const sc of MAYDAY_BATCH1) {
  const choices = enumerateAct1Choices(sc);
  check(`${sc.id}: census enumerates 6 Act-1 choices (3 beats × declare/wait)`, choices.length === 6,
    choices.map((c) => `b${c.beat + 1}:${c.kind}`).join(" "));
  // Every declaration, at every beat, played through the shipped reducers:
  const classes = [];
  for (let b = 0; b < 3; b++) {
    const script = [...Array(b).fill("wait"), "declare"];
    const out = playRun(sc, { act1Script: script });
    classes.push(out.declareClass);
  }
  check(`${sc.id}: declare at beats 1/2/3 classifies only clean/late`, classes.every((c) => c === "clean" || c === "late"), classes.join("/"));
  check(`${sc.id}: beat-1 and beat-2 declarations are clean`, classes[0] === "clean" && classes[1] === "clean");
  check(`${sc.id}: beat-3 declaration is the late flag, not a wrong mark`, classes[2] === "late");
  // The ONLY non-declared outcome is the scripted worst case:
  const never = playRun(sc, { act1Script: ["wait", "wait", "wait"] });
  check(`${sc.id}: never declaring is the sole 'never' outcome, with no transmission and no chain`,
    never.declareClass === "never" && never.transmission === null && never.chain.length === 0);
  // No chain pick is a declaration act (the chain is post-call by construction):
  check(`${sc.id}: no chain label is a declaration`, sc.chain.every((n) => !/declare/i.test(n.goodLabel + n.branchLabel + (n.altGood ? n.altGood.label : ""))));
  // The format choice is never scored, in either format:
  for (const fmt of ["LUNAR", "UCAN"]) {
    const out = playRun(sc, { act1Script: ["declare"], format: fmt });
    const fmtEl = out.transmission.elements.find((e) => e.unscored);
    check(`${sc.id}/${fmt}: format element present and unscored`, !!fmtEl && fmtEl.name === "Transmission format");
  }
  // classifyDeclare's codomain over every reachable Act-1 state:
  const codomain = new Set();
  for (const script of [["declare"], ["wait", "declare"], ["wait", "wait", "declare"], ["wait", "wait", "wait"]]) {
    codomain.add(classifyDeclare(sc, playAct1(sc, script)).cls);
  }
  check(`${sc.id}: classification codomain ⊆ {clean, late, never}`, [...codomain].every((c) => ["clean", "late", "never"].includes(c)), [...codomain].join(","));
}

/* ---------- Mechanism 3: deterministic taught costs, no RNG ---------- */
section("Mechanism 3 — determinism battery + RNG census");
const DECISION_SCRIPTS = [];
for (const sc of MAYDAY_BATCH1) {
  DECISION_SCRIPTS.push({ sc, name: `${sc.id} strong`, run: { act1Script: ["declare"], chainPicks: ["good", "good", "good", "good"] } });
  DECISION_SCRIPTS.push({ sc, name: `${sc.id} taught-cost`, run: { act1Script: ["wait", "wait", "declare"], chainPicks: ["branch", "good", "branch", "good"] } });
  DECISION_SCRIPTS.push({ sc, name: `${sc.id} never`, run: { act1Script: ["wait", "wait", "wait"], chainPicks: [] } });
}
DECISION_SCRIPTS.push({ sc: MAYDAY_BATCH1[3], name: "mayday-s4 rewind path", run: { act1Script: ["declare"], chainPicks: ["branch", "good", "good", "good", "good"] } });
DECISION_SCRIPTS.push({ sc: MAYDAY_BATCH1[2], name: "mayday-s3 self-cut path", run: { act1Script: ["declare"], chainPicks: ["alt", "good", "good", "good"] } });
DECISION_SCRIPTS.push({ sc: MAYDAY_BATCH1[1], name: "mayday-s2 degraded path (F-3)", run: { act1Script: ["wait", "declare"], chainPicks: ["good", "good", "good", "good"] } });
DECISION_SCRIPTS.push({ sc: MAYDAY_BATCH1[2], name: "mayday-s3 hesitation path (F-3)", run: { act1Script: ["wait", "declare"], chainPicks: ["good", "good", "good", "good"] } });
for (const ds of DECISION_SCRIPTS) {
  const first = JSON.stringify(playRun(ds.sc, ds.run));
  let same = true;
  for (let i = 0; i < 25; i++) if (JSON.stringify(playRun(ds.sc, ds.run)) !== first) same = false;
  check(`determinism: ${ds.name} replays 25× deep-equal`, same);
}
const libSrc = readFileSync(join(webapp, "lib/mayday-batch1.ts"), "utf8");
const cmpSrc = readFileSync(join(webapp, "components/MaydayScenario.tsx"), "utf8");
check("RNG census: no Math.random in lib/mayday-batch1.ts", !libSrc.includes("Math.random"));
check("RNG census: no Math.random in components/MaydayScenario.tsx", !cmpSrc.includes("Math.random"));
check("RNG census: the scoring path never calls shuffle", !libSrc.includes("shuffle(") && !cmpSrc.includes("shuffle("));
check("Date census: no Date in the scoring lib", !libSrc.includes("Date"));
const dateLines = cmpSrc.split("\n").filter((l) => l.includes("new Date"));
check("Date census: component Dates are recording-only (queue due date + clean-run day)",
  dateLines.length === 2 && dateLines.every((l) => l.includes("setDate") || l.includes("cleanRuns")), dateLines.map((l) => l.trim().slice(0, 60)).join(" | "));

/* ---------- Mechanism 4: the department-format rule, on screen in Act 2 ---------- */
section("Mechanism 4 — department-format-governs rule");
check("ACT2_RULE is the scripts' exact wording",
  ACT2_RULE === "Your department's format governs — this trainer teaches the elements, your SOP is the standard.");
check("the runner renders ACT2_RULE inside its Act 2 phase",
  cmpSrc.includes("{ACT2_RULE}") && cmpSrc.indexOf("{ACT2_RULE}") > cmpSrc.indexOf('phase === "act2"'));

/* ---------- Mechanism 5: the closing frame, every scenario ---------- */
section("Mechanism 5 — closing frame verbatim, in closing position");
check("CLOSING_FRAME is the scripts' exact wording",
  CLOSING_FRAME === "Training aid — your department's MAYDAY policy is the standard.");
for (const sc of MAYDAY_BATCH1) {
  const out = playRun(sc, { act1Script: ["declare"], chainPicks: ["good", "good", "good", "good"] });
  check(`${sc.id}: evaluated outcome closes on the frame`, out.closingFrame === CLOSING_FRAME);
  const never = playRun(sc, { act1Script: ["wait", "wait", "wait"] });
  check(`${sc.id}: even the never-declared outcome closes on the frame`, never.closingFrame === CLOSING_FRAME);
}
check("the runner prints the frame in the summary's closing position (after the debrief)",
  cmpSrc.lastIndexOf("{CLOSING_FRAME}") > cmpSrc.indexOf("Structured debrief"));

/* ---------- Playthroughs: strong / taught-cost / scenario mechanics ---------- */
section("Playthroughs");
for (const sc of MAYDAY_BATCH1) {
  for (const fmt of ["LUNAR", "UCAN"]) {
    const strong = playRun(sc, { act1Script: ["declare"], format: fmt, chainPicks: ["good", "good", "good", "good"] });
    check(`${sc.id}/${fmt} strong path: perfect transmission + clean run`,
      strong.transmission.hit === strong.transmission.total && strong.clean === true,
      `${strong.transmission.hit}/${strong.transmission.total}`);
  }
  const cost = (() => {
    const act1 = playAct1(sc, ["wait", "wait", "declare"]);
    const answers = perfectAnswers(sc, "LUNAR");
    const trapField = fieldsFor(sc, "LUNAR").find((f) => f.trap);
    if (trapField) answers[trapField.id] = trapField.trap.option;
    const unanswered = fieldsFor(sc, "LUNAR").find((f) => !f.trap && f.id !== "format");
    if (unanswered) answers[unanswered.id] = null;
    const chain = playChain(sc, ["branch", "good", "good", "good"]);
    return evaluateRun(sc, { act1, format: "LUNAR", answers, chain });
  })();
  check(`${sc.id} taught-cost path: late + element misses + trap note + chain cost, not clean`,
    cost.declareClass === "late" && cost.transmission.hit < cost.transmission.total &&
    cost.trapNotes.length >= 1 && cost.costFlags.length === 1 && cost.clean === false,
    `hit ${cost.transmission.hit}/${cost.transmission.total}, traps ${cost.trapNotes.length}, costs ${cost.costFlags.length}`);
}
// S1 at beat 2 is clean too (the scripted window):
check("S1 declare at beat 2 = clean", playRun(S1, { act1Script: ["wait", "declare"] }).declareClass === "clean");
// S2 beat-1 commendation rides the flags:
const s2 = playRun(MAYDAY_BATCH1[1], { act1Script: ["declare"] });
check("S2 beat-1 declaration carries the scripted commendation", s2.act1Flags.some((f) => f.includes("still had air and options")));
// S4 named miss: waiting at beat 2 draws it; declaring at beat 2 does not:
const s4wait = playRun(MAYDAY_BATCH1[3], { act1Script: ["wait", "wait", "declare"] });
check("S4 waiting at beat 2 draws the scripted named miss (TI/glass line)",
  s4wait.act1Flags.some((f) => f.includes("the TI cannot see through glass or reflective surfaces")));
const s4decl = playRun(MAYDAY_BATCH1[3], { act1Script: ["wait", "declare"] });
check("S4 declaring at beat 2 does NOT draw the named miss", !s4decl.act1Flags.some((f) => f.includes("cannot see through glass")));
// S4 rewind mechanics:
{
  let st = chainStart();
  st = chainChoose(MAYDAY_BATCH1[3], st, "branch");
  check("S4 split-exits branch rewinds to the door node with the accountability flag",
    st.node === 0 && st.picks.length === 0 && st.flags.length === 1 && st.flags[0].includes("Accountability failure"));
  st = chainChoose(MAYDAY_BATCH1[3], st, "good");
  check("S4 after the rewind, the trained move advances", st.node === 1 && st.picks.length === 1);
}
// S3 self-cut after the call is an acceptable pick, never a cost:
{
  const st = playChain(MAYDAY_BATCH1[2], ["alt", "good", "good", "good"]);
  check("S3 self-cut AFTER declaration completes the chain with zero cost flags", st.done && st.flags.length === 0);
}
// S1 scripted branch cost text:
{
  const out = playRun(S1, { act1Script: ["declare"], chainPicks: ["good", "branch", "good", "good"] });
  check("S1 'finish sweeping' branch carries the scripted degradation cost",
    out.costFlags.some((f) => f.includes("partner's bottle becomes the lowest and the exit tightens")));
}

/* ---------- Cure F-1: verbatim census of the scripted strings ----------
 * Every string the scripts carry as text of record — the four setup
 * briefs, the four debrief lines, the four source lines, S1's model —
 * compared character-for-character against the scripts of record.
 * F-1 was a single-character drift in S4's brief (period for comma);
 * this census makes the whole class fail loudly if it ever recurs. */
section("Cure F-1 — verbatim census (briefs / debriefs / sources / model)");
const SCRIPTED_TEXT = [
  { id: "mayday-s1",
    brief: "Two-person crew, primary search, second floor of a single-family home, moderate smoke, victim reported. You are the nozzleman's partner on the search team. Air check discipline has been running: last check 2,400 psi.",
    debrief: "Exit together, before the alarm. If your low-air alarm is going off, you should be out or almost out.",
    sources: "L-19 (IFSTA FF1, pp. 234/456/458/49) · L-03 (mayday is department-defined, FF2 Ch. 1, p. 38)." },
  { id: "mayday-s2",
    brief: "Commercial occupancy, wide-open floor plate, search on a rope bag / wall pattern off the entry point. Visibility zero. You have been on the left-hand wall pattern for what feels like longer than the plan said.",
    debrief: "Orientation is a maintained reference, not a memory — wall contact, hoseline/search line back to the entry point, and call the change of position.",
    sources: "L-05 (FF1 Ch. 11, pp. 456/464/465/478) · L-07 (acknowledge + repeat emergency traffic, FF1 Ch. 3, pp. 80/85)." },
  { id: "mayday-s3",
    brief: "Basement, residential, fire above you on the first floor you passed through. Ceiling wires and duct straps have come down in the heat. You pushed through a doorway into a utility room to check a reported occupant space.",
    debrief: "Declare first, then work the problem — help cannot start toward you until the call exists. Mayday format is department-defined; the elements travel.",
    sources: "L-03 (FF2 Ch. 1, p. 38) · L-19 (exit together, lowest bottle)." },
  { id: "mayday-s4",
    brief: "First floor, working fire in the rear, you are on the attack team's backup position with the thermal imager. The TIC shows a readable picture and the officer is making decisions off your calls.",
    debrief: "Trust the heat on your knees over a flat screen: the TI extends your senses, it does not replace them.",
    sources: "L-04 (FF2 Ch. 1, p. 42 + Skill Sheet 1-3, p. 55 — TI limits, aid-not-replacement) · L-05 (orientation references) · L-19 (exit together, before the alarm)." },
];
for (const t of SCRIPTED_TEXT) {
  const sc = MAYDAY_BATCH1.find((s) => s.id === t.id);
  check(`${t.id}: setup brief is the scripts' text, character-for-character`, sc.brief === t.brief);
  check(`${t.id}: debrief is the scripts' text, character-for-character`, sc.debrief.length === 1 && sc.debrief[0] === t.debrief);
  check(`${t.id}: source line is the scripts' text, character-for-character`, sc.sources === t.sources);
}
check("S1: model transmission is the scripts' verbatim call, character-for-character",
  MAYDAY_BATCH1[0].model === "Mayday, Mayday, Mayday — Division 2, second floor rear bedroom — Engine 31 search team — Firefighter [name] — primary search, my partner and I are exiting — air low, 1,350 and dropping — need the stairwell kept clear and a crew at the top of the stairs.");

/* ---------- Cure F-2: S3's self-cut SHORTENS the chain (scripted) ----------
 * The script: the post-call self-cut "can shorten the chain." The cure
 * mechanizes it — the pick completes the entrapment phase and play
 * resumes at the exit node (node 3, "Cut free."). The outcome text
 * that claims the shortening now describes a performed mechanic. */
section("Cure F-2 — S3 self-cut shortens the chain");
{
  const S3c = MAYDAY_BATCH1[2];
  let st = chainChoose(S3c, chainStart(), "alt");
  check("S3 self-cut at node 0 resumes play at the exit node (3), pick recorded at node 0",
    st.node === 3 && st.picks.length === 1 && st.picks[0] === "alt" && st.nodes.length === 1 && st.nodes[0] === 0 && st.done === false && st.flags.length === 0);
  st = chainChoose(S3c, st, "good");
  check("S3 shortened chain completes in two played nodes, recorded at nodes 0 and 3",
    st.done === true && st.picks.length === 2 && JSON.stringify(st.nodes) === "[0,3]" && st.flags.length === 0);
  const run = playRun(S3c, { act1Script: ["declare"], chainPicks: ["alt", "good"] });
  check("S3 self-cut run: outcome chain reads steps 1 and 4, and the run is clean",
    JSON.stringify(run.chain) === JSON.stringify([{ node: 0, pick: "alt" }, { node: 3, pick: "good" }]) && run.clean === true && run.costFlags.length === 0);
  const full = playChain(S3c, ["good", "good", "good", "good"]);
  check("S3 unshortened chain still plays all four nodes in order",
    full.done === true && JSON.stringify(full.nodes) === "[0,1,2,3]");
  check("the shortening lives on S3's self-cut node only",
    S3c.chain[0].altShortensTo === 3 && MAYDAY_BATCH1.every((s) => s.chain.every((n, i) => (s === S3c && i === 0) || n.altShortensTo === undefined)));
}

/* ---------- Cure F-3: the scripted hesitation textures ----------
 * (a) S2: "each beat waited degrades the Act 3 chain" — mechanized as
 * one degradation flag per beat waited, carried on the outcome and
 * scored (it poisons a clean run; the declaration classification is
 * untouched). (b) S3: "self-rescue attempts BEFORE declaring are
 * scored as the hesitation cost" — mechanized as the hesitation flag
 * on a clean declaration that follows waits; a late declaration's own
 * flag already carries the cost, so it is never doubled. */
section("Cure F-3 — hesitation cost (S3) + chain degradation (S2)");
{
  const S3h = MAYDAY_BATCH1[2], S2h = MAYDAY_BATCH1[1];
  const HES = "Hesitation cost (scripted): self-rescue attempts before declaring — declare first, then work the problem with help coming.";
  const DEG = "Chain degraded (scripted): each beat waited degrades the chain — the search box is wider and RIT arrival longer than they needed to be.";
  const s3b2 = playRun(S3h, { act1Script: ["wait", "declare"] });
  check("S3 beat-2 declaration after a self-rescue wait still classifies clean", s3b2.declareClass === "clean");
  check("S3 beat-2 declaration carries the scripted hesitation flag", s3b2.act1Flags.includes(HES), s3b2.act1Flags.join(" | "));
  check("S3 hesitation is a scored cost: the run is not clean on an otherwise-perfect play",
    s3b2.clean === false && s3b2.costFlags.length === 0 && s3b2.transmission.hit === s3b2.transmission.total);
  const s3b1 = playRun(S3h, { act1Script: ["declare"] });
  check("S3 beat-1 declaration carries no hesitation flag", !s3b1.act1Flags.includes(HES) && s3b1.act1Flags.length === 0);
  const s3b3 = playRun(S3h, { act1Script: ["wait", "wait", "declare"] });
  check("S3 late declaration: the late flag carries the hesitation cost — never doubled",
    s3b3.declareClass === "late" && s3b3.act1Flags.some((f) => f.includes("hesitation cost this scenario exists to train out")) && !s3b3.act1Flags.includes(HES));
  const s3nv = playRun(S3h, { act1Script: ["wait", "wait", "wait"] });
  check("S3 never-declared carries no hesitation flag (no declaration, no hesitation score)", !s3nv.act1Flags.includes(HES));
  const s2b1 = playRun(S2h, { act1Script: ["declare"], chainPicks: ["good", "good", "good", "good"] });
  check("S2 beat-1 declaration: the chain is undegraded", s2b1.chainDegradation.length === 0 && s2b1.clean === true);
  const s2b2 = playRun(S2h, { act1Script: ["wait", "declare"], chainPicks: ["good", "good", "good", "good"] });
  check("S2 one beat waited: one degradation flag, the scripted text",
    s2b2.chainDegradation.length === 1 && s2b2.chainDegradation[0] === DEG, s2b2.chainDegradation.join(" | "));
  check("S2 degradation is scored, not classification: beat-2 stays clean-class, the run is not clean",
    s2b2.declareClass === "clean" && s2b2.clean === false && s2b2.costFlags.length === 0);
  const s2b3 = playRun(S2h, { act1Script: ["wait", "wait", "declare"], chainPicks: ["good", "good", "good", "good"] });
  check("S2 two beats waited: two degradation flags (each beat waited degrades)", s2b3.chainDegradation.length === 2);
  check("degradation is S2's texture only: S1 and S4 waited runs carry none",
    playRun(MAYDAY_BATCH1[0], { act1Script: ["wait", "wait", "declare"] }).chainDegradation.length === 0 &&
    playRun(MAYDAY_BATCH1[3], { act1Script: ["wait", "wait", "declare"] }).chainDegradation.length === 0);
}

/* ---------- Access seam ---------- */
section("Access seam (lab-lookup)");
const { findActivity, labAllowed, LAB_CARDS } = lookup;
for (const sc of MAYDAY_BATCH1) {
  const found = findActivity(sc.id);
  check(`${sc.id}: findActivity resolves as maydaybatch / plus / ff1`,
    !!found && found.kind === "maydaybatch" && found.tier === "plus" && found.pathway === "ff1");
  check(`${sc.id}: a Lab card is seated`, LAB_CARDS.some((c) => c.id === sc.id && c.kind === "maydaybatch"));
}
check("bogus activity id resolves null", findActivity("mayday-s99") === null);
/* The proxy's slug registry (lib/route-validity.ts) is a literal copy of
 * the Lab ids and hard-404s anything unlisted BEFORE the page renders —
 * a card seated in LAB_CARDS but missing there is a dead route (the
 * defect this census exists to catch; the estate's Lane B harness owns
 * the full sync proof). */
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
for (const sc of MAYDAY_BATCH1) {
  check(`${sc.id}: registered in the proxy slug registry (LAB_ACTIVITY_IDS)`, rvSrc.includes(`"${sc.id}"`));
}
check("proxy registry still refuses a bogus lab slug", (() => {
  const rv = loadTs(join(webapp, "lib/route-validity.ts"), (id) =>
    id === "./certs" ? { CERT_ORDER: [] } : id === "./ibc" ? { IBC_SECTIONS: [] }
    : id === "./fieldmode-registry" ? { FIELD_MODE_JURISDICTIONS: [] } : []);
  return rv.isInvalidDynamicSlug("/lab/mayday-s99") === true && rv.isInvalidDynamicSlug("/lab/mayday-s1") === false;
})());
/* Scenario-telemetry doors of record: the batch joins the maydays
 * family so run statistics can name these scenarios. */
const telem = loadTs(join(webapp, "lib/scenario-telemetry.ts"));
for (const sc of MAYDAY_BATCH1) {
  const door = telem.scenarioDoor(sc.id);
  check(`${sc.id}: telemetry door registered (maydays / plus)`, !!door && door.family === "maydays" && door.tier === "plus");
}
const A = {
  signedOut: { user: null, isPlus: false, canSystem: () => false },
  freeMember: { user: { id: "u1" }, isPlus: false, canSystem: () => false },
  plusHolder: { user: { id: "u2" }, isPlus: true, canSystem: () => false },
  ffSystemOwner: { user: { id: "u3" }, isPlus: false, canSystem: (p) => p === "ff1" },
  fiSystemOwner: { user: { id: "u4" }, isPlus: false, canSystem: (p) => p === "fi1" },
};
const probe = { tier: "plus", pathway: "ff1" };
check("labAllowed: signed-out refused", labAllowed(probe, A.signedOut) === false);
check("labAllowed: free member refused (PLUS tier)", labAllowed(probe, A.freeMember) === false);
check("labAllowed: PLUS holder admitted", labAllowed(probe, A.plusHolder) === true);
check("labAllowed: FF packet (System) owner admitted", labAllowed(probe, A.ffSystemOwner) === true);
check("labAllowed: FI packet owner refused (wrong pathway)", labAllowed(probe, A.fiSystemOwner) === false);

/* ---------- Served-route probe (optional) ---------- */
const baseIdx = process.argv.indexOf("--base");
if (baseIdx >= 0) {
  section("Served routes — signed-out lock carries zero scenario content");
  const base = process.argv[baseIdx + 1];
  const LEAKS = [
    ["model fragment", "1,350 and dropping"],
    ["S1 beat prompt fragment", "banking down"],
    ["debrief doctrine fragment", "out or almost out"],
    ["Act-2 rule", "Your department's format governs"],
    ["chain prompt fragment", "repeats your mayday back"],
    ["builder option fragment", "Stairwell kept clear"],
    ["S2 reference fragment", "approximately 60 feet in"],
    ["S3 needs fragment", "wire cutters to the basement utility room"],
    ["S4 conditions fragment", "Flashover precursors in the corridor"],
  ];
  for (const sc of MAYDAY_BATCH1) {
    const res = await fetch(`${base}/lab/${sc.id}`);
    const body = await res.text();
    const leaked = LEAKS.filter(([, s]) => body.includes(s)).map(([n]) => n);
    check(`${sc.id}: lock face present`, body.includes("This is PLUS content"), `HTTP ${res.status}`);
    check(`${sc.id}: zero scenario-content bytes on the refusal`, leaked.length === 0, leaked.join(", ") || "clean");
  }
}

console.log(lines.join("\n"));
console.log(`\nMAYDAY BATCH 1 AUDIT: ${pass} pass / ${fail} fail`);
if (defects.length) { console.log("DEFECTS:\n" + defects.map((d) => " - " + d).join("\n")); process.exit(1); }
