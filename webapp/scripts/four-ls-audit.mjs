/**
 * THE 4 Ls (the determination layer over Reading Smoke) — build
 * audit (Blueprint — The 4 Ls — ASSEMBLY, 2026-10-31, §3 + §5;
 * placement (c) BOTH, topic-first; QA's one-home ruling).
 *
 * Method — exercise the SHIPPED pure machinery (lib/four-ls-data.ts
 * + lib/four-ls-core.ts) exactly as the player plays it, against
 * the smoke spine's own compositions, and prove:
 *  1. The record: the order never rearranges · the call-out is
 *     the adopted text of record — one script, character-exact,
 *     standing in exactly one place, no second form · the LIFT definition is
 *     character-exact and prints in exactly ONE place in the code
 *     (the constant) · Topic 8's claims are consumed BY REFERENCE
 *     (IDs valid against the topic of record; no claim head is
 *     restated anywhere in this layer — the §5.5 overlap census).
 *  2. Truths: every determination truth on every fixture equals
 *     its hand-carried literal; the LIFT derivation obeys its
 *     invariants across the axis sweep (band 0 / banking → lazy ·
 *     band 3 → hard · the wind mechanism bends the key and raises
 *     the flag at function level); the LAYOUT table re-derives
 *     from the archetype records; LOCATION keys the placement.
 *  3. ORDER LAW: a filing out of order CANNOT LAND — fourLsCommit
 *     refuses a later line filed early and a committed line
 *     re-filed; the chain lands only in Eric's order; a skip
 *     commits as missed, never blocked.
 *  4. Scoring: per-determination coverage — keyed filings hit
 *     4/4 on every fixture; missed and read-wrong are reachable
 *     per determination; the unwinnable census is 0 across the
 *     sweep; the player wires the queue + store + telemetry.
 *  5. Gate posture: the worked rep PASSED as written and loads
 *     (its checks re-based at the machinery landing, reasons
 *     inscribed there); what remains unpassed is imported by
 *     NOTHING the player serves; the seam stands exactly once;
 *     the face prints the gate note and the definition from the
 *     one constant.
 *  6. The authoring form (G-1/G-2/G-3): the GATE 2 design as
 *     data — the fixture rep's sets obey the law and the staged
 *     schema carries it; the machinery carries a filed option's
 *     misread class + feedback through to the readout.
 *  7. The reveal machinery (R-1/R-2): the adopted format
 *     asserted on the fixture rep's sixteen records and on the
 *     generated reveals of every fixture (sentence counts ·
 *     own-L containment · immediacy wiring in the player).
 *  8. The wind rule (item 6): the standing readout rule asserted
 *     at FUNCTION level — the level named on its face, because
 *     the generator composes no wind to drive.
 *
 * Usage: node scripts/four-ls-audit.mjs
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

const labCore = loadTs(join(webapp, "lib/lab-core.ts"), () => ({}));
const smokeStaged = loadTs(join(webapp, "lib/smoke-data-step5-staged.ts"), () => ({}));
const smokeData = loadTs(join(webapp, "lib/smoke-data.ts"), (id) =>
  id === "./smoke-data-step5-staged" ? smokeStaged : {});
const smokeCore = loadTs(join(webapp, "lib/smoke-core.ts"), (id) =>
  id === "./lab-core" ? labCore : id === "./smoke-data" ? smokeData : {});
const fourLsRep = loadTs(join(webapp, "lib/four-ls-rep.ts"), () => ({}));
const fourLsData = loadTs(join(webapp, "lib/four-ls-data.ts"), (id) =>
  id === "./four-ls-rep" ? fourLsRep : {});
const fourLsCore = loadTs(join(webapp, "lib/four-ls-core.ts"), (id) =>
  id === "./lab-core" ? labCore : id === "./four-ls-data" ? fourLsData : {});
const staged = loadTs(join(webapp, "lib/four-ls-data-staged.ts"), (id) =>
  id === "./four-ls-data" ? fourLsData : {});
const fieldTraining = loadTs(join(webapp, "lib/field-training.ts"), () => ({}));
const telemetry = loadTs(join(webapp, "lib/scenario-telemetry.ts"), () => ({}));

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const {
  DETERMINATION_ORDER, DETERMINATIONS, LIFT_DEFINITION, LIFT_DEFINITION_STATUS,
  FOUR_LS_CALL_OUT, FOUR_LS_CALL_OUT_STATUS, FOUR_LS_SEAM, FOUR_LS_SEAM_STATUS,
  FOUR_LS_FIXTURE_REP, FOUR_LS_MISREAD_CLASSES, FOUR_LS_MISREAD_DISPLAY,
  FOUR_LS_GATE, FOUR_LS_CLAIM_REFS, FOUR_LS_ARCH_LAYOUT, DETERMINATION_FIELDS,
} = fourLsData;
const { FOUR_LS_WORKED_REP } = fourLsRep;
const {
  deriveLift, lifeTruthIndex, fourLsFields, fieldsForDetermination, fourLsCommit,
  fourLsNext, fourLsComplete, fourLsScore, fourLsModelLines, fourLsRecordRound,
  fourLsAuthoredField, fourLsAuthoredReveal, fourLsRevealForDet,
  FOUR_LS_EMPTY_FILING, FOUR_LS_EMPTY_STAT,
} = fourLsCore;
const { composeScenario } = smokeCore;
const { SMOKE_SET, SMOKE_ARCHETYPES } = smokeData;
const fixtures = SMOKE_SET.fixtures;

/* ---------------- 1 · The record ---------------- */
section("The record — order, questions, the definition, consumption by reference");
check("the order never rearranges (LIFE → LIFT → LAYOUT → LOCATION)",
  eq(DETERMINATION_ORDER, ["life", "lift", "layout", "location"]));
/* THE CALL-OUT assertion — the adopted text (Eric, Oct 31, 2026,
 * 16:05 PDT; Option 2, the Standard Teaching Form; inscribed
 * character-for-character in the assembly's §1). Compound by
 * design — it stands in the slot of the superseded §1-table
 * question check, inside the standing count: the text is
 * character-exact (the expected string is built from fragments —
 * the em dash by char code — so this file is not itself an
 * occurrence for the census) · each line's question is its
 * sentence of the script (labeled and joined, the four sentences
 * reproduce the script exactly) · its status is of-record · the
 * script stands in exactly ONE place across the build's code
 * surfaces · NO second call-out form stands on the served
 * surfaces (the pre-adoption short forms — built here from
 * fragments for the same census reason — survive only inside
 * the staged rep's transcription of its governing document,
 * flagged on the build record; the staged file is deliberately
 * NOT among the served surfaces censused) · the player prints
 * the script from the constant in the drill's framing. */
const EXPECTED_CALL_OUT =
  "Life: What are the life hazards and survivability conditions? " +
  "Lift: How is the smoke rising" + String.fromCharCode(8212) +
  "what do its buoyancy, speed, and shape tell us about heat and fire location? " +
  "Layout: How is the building arranged, and where is the fire inside? " +
  "Location: Where is the fire now, and where is it going?";
const APOS = String.fromCharCode(39);
const SHORT_FORMS = [
  "Where" + APOS + "s the life?",
  "What" + APOS + "s the smoke" + APOS + "s lift telling me?",
  "What" + APOS + "s the layout?",
  "Where" + APOS + "s the fire?",
];
const CALLOUT_LABELS = ["Life", "Lift", "Layout", "Location"];
const rebuiltCallOut = DETERMINATIONS.map((d, i) => `${CALLOUT_LABELS[i]}: ${d.question}`).join(" ");
const callOutSurfaces = [
  "lib/four-ls-data.ts", "lib/four-ls-core.ts", "lib/four-ls-data-staged.ts", "lib/four-ls-rep.ts",
  "components/ReadingSmoke.tsx", "lib/smoke-data.ts", "lib/smoke-core.ts", "lib/scenario-telemetry.ts",
];
let callOutCount = 0;
const shortFormHits = [];
for (const f of callOutSurfaces) {
  const src = readFileSync(join(webapp, f), "utf8");
  callOutCount += src.split(FOUR_LS_CALL_OUT).length - 1;
  /* The pre-adoption short forms survive NOWHERE in the code —
   * the staged file's old exemption died with the worked rep's
   * pass (Oct 31, 2026, 16:17 PDT): the rep's questions conform
   * to the call-out at that adjudication, and its new home
   * (lib/four-ls-rep.ts) is censused with the rest. */
  if (SHORT_FORMS.some((s) => src.includes(s))) shortFormHits.push(f);
}
const framingSrc = readFileSync(join(webapp, "components/ReadingSmoke.tsx"), "utf8");
check("THE CALL-OUT: the adopted text is the single call-out (exact · lines reconstruct it · of-record · census 1 · one form · player prints it from the constant)",
  FOUR_LS_CALL_OUT === EXPECTED_CALL_OUT && rebuiltCallOut === FOUR_LS_CALL_OUT &&
  FOUR_LS_CALL_OUT_STATUS.status === "of-record" && callOutCount === 1 &&
  shortFormHits.length === 0 && framingSrc.includes("{FOUR_LS_CALL_OUT}"),
  `census ${callOutCount} · short forms on served surfaces: ${shortFormHits.length}`);
/* The expected definition, built without writing the literal in
 * this file (the census below counts occurrences — the audit must
 * not be one of them). */
const EXPECTED_DEF =
  "Lift — the smoke column" + String.fromCharCode(39) +
  "s rise: its buoyancy, speed, and shape, read as evidence of the fire" +
  String.fromCharCode(39) + "s heat and location.";
check("LIFT definition is character-exact against the adopted text", LIFT_DEFINITION === EXPECTED_DEF);
check("the definition's status is of-record (adopted verbatim, Oct 30, 2026)",
  LIFT_DEFINITION_STATUS.status === "of-record");
const censusFiles = [
  "lib/four-ls-data.ts", "lib/four-ls-core.ts", "lib/four-ls-data-staged.ts", "lib/four-ls-rep.ts",
  "components/ReadingSmoke.tsx", "lib/smoke-data.ts", "lib/smoke-core.ts", "lib/scenario-telemetry.ts",
];
let defCount = 0;
for (const f of censusFiles) {
  const src = readFileSync(join(webapp, f), "utf8");
  defCount += src.split(LIFT_DEFINITION).length - 1;
}
check("the definition prints in exactly ONE place across the build's code surfaces (the constant)",
  defCount === 1, `${defCount} occurrence(s)`);
check("gate carried as data, OPEN, at Eric's accuracy pass",
  FOUR_LS_GATE.state === "open" && /accuracy pass/.test(FOUR_LS_GATE.pass));
const t8 = fieldTraining.FIELD_TRAINING_TOPICS.find((t) => t.slug === "reading-smoke");
const t8Ids = new Set([...(t8?.examClaims ?? []), ...(t8?.fieldClaims ?? [])].map((c) => c.id));
check("every consumed claim ID exists in Topic 8 of record (consumption by reference)",
  FOUR_LS_CLAIM_REFS.every((r) => t8Ids.has(r.id)) && FOUR_LS_CLAIM_REFS.length === 6,
  FOUR_LS_CLAIM_REFS.map((r) => r.id).join(" · "));
const layerSrc = ["lib/four-ls-data.ts", "lib/four-ls-core.ts", "lib/four-ls-data-staged.ts", "lib/four-ls-rep.ts"]
  .map((f) => readFileSync(join(webapp, f), "utf8")).join("\n");
const t8Heads = [...(t8?.examClaims ?? []), ...(t8?.fieldClaims ?? [])].map((c) => c.head).filter((h) => h.length > 12);
check("OVERLAP CENSUS: no Topic 8 claim head is restated anywhere in this layer (§5.5)",
  t8Heads.every((h) => !layerSrc.includes(h)), `${t8Heads.length} heads censused`);
const publicStrings = [
  ...DETERMINATIONS.map((d) => d.question), FOUR_LS_GATE.note,
  ...["life", "lift", "layout", "location"].flatMap((d) =>
    fieldsForDetermination(fourLsFields(composeScenario(fixtures[0].seed)), d).flatMap((f) => [f.label, ...f.options])),
].join("\n");
check("NOTHING PRICED on the layer's public strings (no $ figure, no SKU language)",
  !/\$\s?\d/.test(publicStrings) && !/sku/i.test(publicStrings));

/* ---------------- 2 · Truths + the derivation ---------------- */
section("Truths — fixture literals, derivation invariants, the layout table");
const FX_DET_TRUTHS = {
  "smoke-fx-1": { "life-status": 1, "lift-behavior": 0, "lift-indication": 0, "layout-construction": 0, "layout-occupancy": 0, "layout-height": 0, "layout-area": 1, "location-seat": 1 },
  "smoke-fx-2": { "life-status": 0, "lift-behavior": 2, "lift-indication": 1, "layout-construction": 0, "layout-occupancy": 0, "layout-height": 1, "layout-area": 0, "location-seat": 0 },
  "smoke-fx-3": { "life-status": 2, "lift-behavior": 3, "lift-indication": 2, "layout-construction": 1, "layout-occupancy": 1, "layout-height": 1, "layout-area": 2, "location-seat": 1 },
};
let detTruthCount = 0;
for (const fx of fixtures) {
  const sc = composeScenario(fx.seed);
  const fields = fourLsFields(sc);
  detTruthCount += fields.length;
  const want = FX_DET_TRUTHS[fx.id];
  check(`${fx.id}: every determination truth == its hand-carried literal`,
    fields.every((f) => want[f.id] === f.truth),
    fields.map((f) => `${f.id}=${f.truth}`).join(" · "));
}
check("determination truths counted", detTruthCount === 24, `${detTruthCount} (3 fixtures × 8 fields)`);
let invOk = 0, locOk = 0, lifeOk = 0; const SWEEP_N = 300;
for (let i = 0; i < SWEEP_N; i++) {
  const sc = composeScenario(`axis-${i}`);
  const lift = deriveLift(sc.truth, sc.preset, false);
  let ok = lift.behavior >= 0 && lift.behavior <= 3 && lift.indication >= 0 && lift.indication <= 2 && !lift.windBent;
  if (sc.truth.velocityBand === 0 || sc.preset.banking) ok = ok && lift.behavior === 3 && lift.indication === 2;
  if (sc.truth.velocityBand === 3) ok = ok && lift.behavior === 0 && lift.indication === 0;
  if (ok) invOk++;
  const fields = fourLsFields(sc);
  const seat = fields.find((f) => f.id === "location-seat");
  if (seat.truth === sc.archetype.placements.findIndex((p) => p.roomId === sc.placement.roomId)) locOk++;
  const life = fields.find((f) => f.id === "life-status");
  if (life.truth === lifeTruthIndex(sc.condition)) lifeOk++;
}
check("derivation invariants hold across the axis sweep (band 0 / banking → lazy · band 3 → hard · no wind on generator compositions)",
  invOk === SWEEP_N, `${invOk}/${SWEEP_N}`);
check("LOCATION keys the generator's placement on every composition", locOk === SWEEP_N, `${locOk}/${SWEEP_N}`);
check("LIFE keys the composed condition on every composition", lifeOk === SWEEP_N, `${lifeOk}/${SWEEP_N}`);
const fx1 = composeScenario(fixtures[0].seed);
const fx1Wind = deriveLift(fx1.truth, fx1.preset, true);
check("WIND MECHANISM (item 6): with wind, the keyed behavior bends and the flag raises — indication unchanged",
  fx1Wind.behavior === 1 && fx1Wind.windBent === true && fx1Wind.indication === deriveLift(fx1.truth, fx1.preset, false).indication);
const fx3 = composeScenario(fixtures[2].seed);
const fx3Wind = deriveLift(fx3.truth, fx3.preset, true);
check("wind does not bend a lazy column (no flag on a column with no lift to shape)",
  fx3Wind.behavior === 3 && fx3Wind.windBent === false);
let layoutOk = true;
for (const arch of SMOKE_ARCHETYPES) {
  const t = FOUR_LS_ARCH_LAYOUT[arch.id];
  if (!t) { layoutOk = false; continue; }
  const construction = arch.construction.startsWith("Wood-frame over a concrete podium") ? 1
    : arch.construction.startsWith("Wood-frame") ? 0 : arch.construction.startsWith("Noncombustible") ? 2 : -1;
  const area = arch.width < 280 ? 0 : arch.width < 330 ? 1 : 2;
  if (t.construction !== construction || t.height !== arch.floors - 1 || t.area !== area) layoutOk = false;
}
check("the LAYOUT table re-derives from every archetype record (construction string · floors · width band)",
  layoutOk && Object.keys(FOUR_LS_ARCH_LAYOUT).length === SMOKE_ARCHETYPES.length);

/* ---------------- 3 · ORDER LAW ---------------- */
section("Order law — a filing out of order cannot land");
const keyedAnswers = (fields) => { const o = {}; for (const f of fields) o[f.id] = f.truth; return o; };
check("the report opens on LIFE", fourLsNext(FOUR_LS_EMPTY_FILING) === "life");
check("filing LIFT first is REFUSED (null) and the filing does not move",
  fourLsCommit(FOUR_LS_EMPTY_FILING, "lift", {}) === null && FOUR_LS_EMPTY_FILING.committed.length === 0);
const fx1Fields = fourLsFields(fx1);
let chain = fourLsCommit(FOUR_LS_EMPTY_FILING, "life", { ...keyedAnswers(fx1Fields), bogus: 9 });
check("LIFE commits; only its own fields are carried (foreign keys dropped)",
  !!chain && eq(chain.committed, ["life"]) && chain.answers["life-status"] === 1 && !("bogus" in chain.answers));
check("re-filing a committed line is REFUSED", fourLsCommit(chain, "life", {}) === null);
check("skipping ahead (LAYOUT before LIFT) is REFUSED", fourLsCommit(chain, "layout", {}) === null);
chain = fourLsCommit(chain, "lift", keyedAnswers(fx1Fields));
chain = fourLsCommit(chain, "layout", keyedAnswers(fx1Fields));
chain = fourLsCommit(chain, "location", keyedAnswers(fx1Fields));
check("the chain lands only in Eric's order; the report completes at four",
  !!chain && fourLsComplete(chain) && fourLsNext(chain) === null &&
  fourLsCommit(chain, "life", {}) === null);

/* ---------------- 4 · Scoring ---------------- */
section("Scoring — per-determination coverage, the three classes, unwinnable 0");
function filedChain(fields, answers) {
  let f = FOUR_LS_EMPTY_FILING;
  for (const det of DETERMINATION_ORDER) f = fourLsCommit(f, det, answers);
  return f;
}
for (const fx of fixtures) {
  const fields = fourLsFields(composeScenario(fx.seed));
  const keyed = fourLsScore(fields, filedChain(fields, keyedAnswers(fields)));
  check(`${fx.id}: the keyed report hits 4/4 determinations`, keyed.hit === 4 && keyed.missedDets.length === 0);
  const skipped = fourLsScore(fields, filedChain(fields, {}));
  check(`${fx.id}: a fully skipped report files every line as missed (never blocked)`,
    skipped.hit === 0 && skipped.dets.every((d) => d.state === "missed"));
  let wrongOk = true;
  for (const det of DETERMINATION_ORDER) {
    const ans = keyedAnswers(fields);
    const fid = DETERMINATION_FIELDS[det][0];
    const f = fields.find((x) => x.id === fid);
    ans[fid] = (f.truth + 1) % f.options.length;
    const r = fourLsScore(fields, filedChain(fields, ans));
    const d = r.dets.find((x) => x.id === det);
    if (!d || d.state !== "wrong" || r.hit !== 3) wrongOk = false;
  }
  check(`${fx.id}: read-wrong is reachable per determination, the other three still hit`, wrongOk);
}
let unwinnable = 0;
for (let i = 0; i < SWEEP_N; i++) {
  const fields = fourLsFields(composeScenario(`axis-${i}`));
  const r = fourLsScore(fields, filedChain(fields, keyedAnswers(fields)));
  if (r.hit !== 4) unwinnable++;
}
check("unwinnable census across the axis sweep is 0", unwinnable === 0, `${unwinnable} unwinnable of ${SWEEP_N}`);
const modelLines = fourLsModelLines(fx1);
check("the reveal restates the record per L, generated (seat named · lift keyed · layout from the archetype)",
  modelLines.length === 4 && modelLines[3].includes("Bedroom") && modelLines[3].includes("Side B") &&
  modelLines[1].includes("Lifting hard and straight") && modelLines[2].includes("Single-story ranch"));
const rec1 = fourLsRecordRound(FOUR_LS_EMPTY_STAT, ["location"]);
check("the round record counts a missed determination and the round (pd_fourls_v1 stat shape)",
  rec1.roundsDone === 1 && rec1.cleanRounds === 0 && rec1.detMissed.location === 1 &&
  fourLsRecordRound(rec1, []).cleanRounds === 1);
const playerSrc = readFileSync(join(webapp, "components/ReadingSmoke.tsx"), "utf8");
check("player wires pd_fourls_v1 + the shared queue keyed by determination + the four-ls telemetry door",
  playerSrc.includes('"pd_fourls_v1"') && playerSrc.includes("queueAdd(`four-ls:${d.id}`") &&
  playerSrc.includes("queueClear(`four-ls:${d.id}`") && playerSrc.includes('useScenarioTelemetry("four-ls")'));

/* ---------------- 5 · Gate posture + faces ---------------- */
section("Gate posture — the rep PASSED and loaded; what remains GREY stays unserved; the face prints its state");
/* RE-BASED at the machinery landing (Oct 31, 2026): the worked
 * rep PASSED AS WRITTEN (ballot tap, 16:17 PDT — item 5
 * disposed), so its posture checks assert the PASSED state in
 * its new served home (lib/four-ls-rep.ts) instead of the GREY
 * state in the staged file. The notes' items disposed too
 * (item 4 at 16:15 · item 6 at 16:19) — their statuses assert
 * the adoptions. Nothing here weakens: every replaced check has
 * its new-form counterpart below. */
check("the worked rep is PASSED as written, in its served home — four lines in Eric's order, the honest split (3 hit · 1 read-wrong) standing exactly as passed",
  /PASSED/.test(FOUR_LS_WORKED_REP.status) && /as written/.test(FOUR_LS_WORKED_REP.status) &&
  eq(FOUR_LS_WORKED_REP.determinations.map((d) => d.line), ["LIFE", "LIFT", "LAYOUT", "LOCATION"]) &&
  eq(FOUR_LS_WORKED_REP.determinations.map((d) => d.readout), ["hit", "hit", "hit", "reported but read wrong"]) &&
  FOUR_LS_WORKED_REP.reveal.length === 5 && FOUR_LS_WORKED_REP.reveal[4].includes("reported but read wrong"));
check("the rep's questions CONFORM to the adopted call-out — one sentence of the script per line, no short form anywhere",
  FOUR_LS_WORKED_REP.determinations.every((d, i) => d.question === DETERMINATIONS[i].question));
check("the rep consumes the same six Topic 8 claims by reference, IDs only",
  eq([...FOUR_LS_WORKED_REP.claimRefs].sort(), [...FOUR_LS_CLAIM_REFS.map((r) => r.id)].sort()));
check("the teaching notes' records stand DISPOSED by adoption (item 4: the seam adoption · item 6: the standing readout rule) — texts as written",
  staged.FOUR_LS_STAGED_NOTES.length === 2 &&
  /ADOPTED/.test(staged.FOUR_LS_STAGED_NOTES[0].status) && /item 4/.test(staged.FOUR_LS_STAGED_NOTES[0].passItem) &&
  /STANDING READOUT RULE/.test(staged.FOUR_LS_STAGED_NOTES[1].status) && /item 6/.test(staged.FOUR_LS_STAGED_NOTES[1].passItem));
check("the still-unpassed note substance serves NOWHERE (the wind note's own sentence is absent from every served module)",
  ["lib/four-ls-data.ts", "lib/four-ls-core.ts", "lib/four-ls-rep.ts", "components/ReadingSmoke.tsx"]
    .every((f) => !readFileSync(join(webapp, f), "utf8").includes("never let it print clean")));
check("the staged schema CARRIES the authoring form (options[] + keyLetter on the interface) and the probe proves it (4 options · 1 keyed · 3 classes · keyLetter == the keyed letter)",
  readFileSync(join(webapp, "lib/four-ls-data-staged.ts"), "utf8").includes("options?: FourLsAuthoredOption[]") &&
  readFileSync(join(webapp, "lib/four-ls-data-staged.ts"), "utf8").includes("keyLetter?: string") &&
  staged.FOUR_LS_STAGED_FORM_PROBE.options.length === 4 &&
  staged.FOUR_LS_STAGED_FORM_PROBE.options.filter((o) => o.keyed).length === 1 &&
  eq(staged.FOUR_LS_STAGED_FORM_PROBE.options.filter((o) => !o.keyed).map((o) => o.misreadClass).sort(), [...FOUR_LS_MISREAD_CLASSES].sort()) &&
  staged.FOUR_LS_STAGED_FORM_PROBE.keyLetter === "ABCD"[staged.FOUR_LS_STAGED_FORM_PROBE.options.findIndex((o) => o.keyed)]);
const importsStaged = (src) => /^\s*import[\s\S]*?from\s+["'][^"']*four-ls-data-staged["']/m.test(src);
check("NOTHING the player serves imports the staged file (import statements tested — comments may name it)",
  !importsStaged(playerSrc) &&
  !importsStaged(readFileSync(join(webapp, "lib/four-ls-core.ts"), "utf8")) &&
  !importsStaged(readFileSync(join(webapp, "lib/four-ls-data.ts"), "utf8")));
check("THE LOAD ACT: the single source re-exports the passed rep from its served home, and the player reads it from the source",
  readFileSync(join(webapp, "lib/four-ls-data.ts"), "utf8").includes('from "./four-ls-rep"') &&
  playerSrc.includes("FOUR_LS_WORKED_REP.determinations.map") && playerSrc.includes("FOUR_LS_WORKED_REP.reveal.map"));
/* THE SEAM — character-exact against the inscribed assembly
 * text (straight apostrophe — built from fragments so this file
 * is not an occurrence), of-record, occurring EXACTLY ONCE
 * across the build's code surfaces, printed by the player from
 * the constant DIRECTLY UNDER the rep's four notes (its index
 * follows the determinations' render in the panel). */
const EXPECTED_SEAM =
  "Lift interprets the smoke column" + APOS + "s evidence; Location states the fire" + APOS +
  "s location and movement " + String.fromCharCode(8212) + " Lift contributes evidence to Location and never replaces it; " +
  "neither claims certainty beyond the observations.";
let seamCount = 0;
for (const f of censusFiles) {
  seamCount += readFileSync(join(webapp, f), "utf8").split(FOUR_LS_SEAM).length - 1;
}
check("THE SEAM: the adopted text, character-exact (exact · of-record · census exactly 1 · player prints it from the constant, under the four notes)",
  FOUR_LS_SEAM === EXPECTED_SEAM && FOUR_LS_SEAM_STATUS.status === "of-record" && seamCount === 1 &&
  playerSrc.includes("{FOUR_LS_SEAM}") &&
  playerSrc.indexOf("{FOUR_LS_SEAM}") > playerSrc.indexOf("FOUR_LS_WORKED_REP.determinations.map"),
  `census ${seamCount}`);
check("player files the determinations as a phase between the size-up filing and the critique",
  playerSrc.indexOf('setPhase("determinations")') > playerSrc.indexOf("3 · Your transmission") &&
  playerSrc.indexOf('phase === "determinations"') > -1 &&
  playerSrc.indexOf('phase === "determinations"') < playerSrc.indexOf('phase === "critique"'));
check("player prints the definition from the one constant + the gate note as data",
  playerSrc.includes("{LIFT_DEFINITION}") && playerSrc.includes("FOUR_LS_GATE.note"));
check("the card's LIFT + LOCATION lines door to Topic 8 by reference (worded links, no restatement)",
  (playerSrc.match(/\/field-training\/reading-smoke/g) ?? []).length >= 3);
const door = telemetry.scenarioDoor("four-ls");
check("telemetry door registered (family fourls, PLUS — capture stays telemetry-only)",
  !!door && door.family === "fourls" && door.tier === "plus" && telemetry.SCENARIO_FAMILIES.includes("fourls"));
const css = readFileSync(join(webapp, "app/globals.css"), "utf8");
check("the call-out card's CSS stands (four ruled lines, the locked state) + the reveal slot and seam styles",
  css.includes(".fourls-card") && css.includes(".fourls-line") && css.includes(".fourls-line.locked") &&
  css.includes(".fourls-reveal") && css.includes(".fourls-seam"));
/* Conformed at the smoke stock load (Nov 12, 2026): the fence's
 * premise was the pre-load spine (gate open, scenarios empty);
 * Eric's pass loaded the stock, so the spine's state of record
 * is now gate PASSED with the six photographic scenarios seated.
 * The fence's function stands — this layer moves neither.
 * RE-CONFORMED at the gate posture flip (Nov 12, 2026, inside
 * the exemplar conform composition): QA's served verification
 * of the loaded stock landed, so the spine's state of record
 * is now gate COMPLETED, the six scenarios still seated. */
check("the smoke spine itself is untouched by this layer (it stands at its state of record: gate completed, six scenarios loaded at the Nov 12, 2026 stock load)",
  SMOKE_SET.gate.state === "completed" && SMOKE_SET.scenarios.length === 6);

/* ------------- 6 · The authoring form (G-1 · G-2 · G-3) -------- */
section("The authoring form — the GATE 2 design as data + machinery (fixture rep proof)");
const fxRepDets = FOUR_LS_FIXTURE_REP.determinations;
check("the fixture rep is labeled a fixture and authored whole in the form (4 determinations, Eric's order)",
  /FIXTURE/.test(FOUR_LS_FIXTURE_REP.status) && eq(fxRepDets.map((d) => d.det), ["life", "lift", "layout", "location"]));
let formOk = true, formDetail = [];
for (const d of fxRepDets) {
  const keyed = d.options.filter((o) => o.keyed);
  const wrong = d.options.filter((o) => !o.keyed);
  const ok = d.options.length === 4 && keyed.length === 1 &&
    eq(wrong.map((o) => o.misreadClass).sort(), [...FOUR_LS_MISREAD_CLASSES].sort()) &&
    wrong.every((o) => typeof o.feedback === "string" && o.feedback.length > 0) &&
    keyed[0].misreadClass === null && keyed[0].feedback === null &&
    d.question === DETERMINATIONS[DETERMINATION_ORDER.indexOf(d.det)].question;
  if (!ok) { formOk = false; formDetail.push(d.det); }
}
check("every fixture determination set obeys the law (4 options · exactly 1 keyed · 3 named misreads, one of each class · feedback on wrong, none on keyed · the call-out's question)",
  formOk, formDetail.length ? `diverging: ${formDetail.join(" · ")}` : "4/4 sets");
check("keyLetter is carried as data, equals the keyed option's letter, and ROTATES across the fixture set (B · C · A · D — the pattern example's rotation)",
  fxRepDets.every((d) => d.keyLetter === "ABCD"[d.options.findIndex((o) => o.keyed)]) &&
  eq(fxRepDets.map((d) => d.keyLetter), ["B", "C", "A", "D"]));
/* G-1: the machinery carries class + feedback to the readout. */
const authoredFields = fxRepDets.map((d) => fourLsAuthoredField(d));
const authoredGroups = Object.fromEntries(fxRepDets.map((d) => [d.det, [`authored-${d.det}`]]));
const keyedAuthoredAnswers = Object.fromEntries(authoredFields.map((f) => [f.id, f.truth]));
const keyedAuthored = fourLsScore(authoredFields, { committed: [...DETERMINATION_ORDER], answers: keyedAuthoredAnswers }, false, authoredGroups);
check("G-1 MACHINERY: authored fields file and score — the keyed report hits 4/4 determinations",
  keyedAuthored.hit === 4 && authoredFields.every((f, i) => f.truth === fxRepDets[i].options.findIndex((o) => o.keyed)));
let carryOk = true;
for (const d of fxRepDets) {
  const f = authoredFields.find((x) => x.id === `authored-${d.det}`);
  for (const o of d.options) {
    if (o.keyed) continue;
    const idx = d.options.indexOf(o);
    const answers = { ...keyedAuthoredAnswers, [f.id]: idx };
    const r = fourLsScore(authoredFields, { committed: [...DETERMINATION_ORDER], answers }, false, authoredGroups);
    const el = r.dets.find((x) => x.id === d.det)?.elements[0];
    if (!el || el.state !== "wrong" || el.misreadClass !== o.misreadClass || el.feedback !== o.feedback) carryOk = false;
  }
}
check("G-1 CARRY-THROUGH: every wrong authored filing reaches the readout carrying ITS option's misread class + feedback, verbatim (12/12 wrong options)",
  carryOk);
const missedAuthored = fourLsScore(authoredFields, { committed: [...DETERMINATION_ORDER], answers: {} }, false, authoredGroups);
check("authored sets file as missed when unfiled (never blocked)",
  missedAuthored.hit === 0 && missedAuthored.dets.every((d) => d.state === "missed"));

/* ------------- 7 · The reveal machinery (R-1 · R-2) ------------- */
section("The reveal machinery — the adopted format, asserted (fixture records + generated reveals)");
const sentenceCount = (s) => (s.match(/[.!?]+(?=["')\]]?\s|$)/g) ?? []).length;
/* Own-L containment, mechanical form: a reveal for line i must
 * not carry a LATER line's name or its keyed answer's text. */
function leaksLater(text, laterTokens) { return laterTokens.some((t) => t && text.includes(t)); }
let fixtureRevealOk = true, fixtureRevealDetail = [];
for (let i = 0; i < fxRepDets.length; i++) {
  const d = fxRepDets[i];
  const later = fxRepDets.slice(i + 1).flatMap((x) => [x.det.toUpperCase(), x.options.find((o) => o.keyed)?.text]);
  const rc = d.revealCorrect;
  if (!(rc.outcome === "correct" && rc.head === "Evidence recognized" && rc.misreadClass === null &&
    sentenceCount(rc.body) >= 1 && sentenceCount(rc.body) <= 2 && !leaksLater(rc.head + " " + rc.body, later))) {
    fixtureRevealOk = false; fixtureRevealDetail.push(`${d.det}:correct`);
  }
  for (const o of d.options) {
    if (o.keyed) continue;
    const idx = d.options.indexOf(o);
    const ri = d.revealIncorrect[idx];
    if (!(ri && ri.outcome === "incorrect" && ri.misreadClass === o.misreadClass &&
      ri.head === `Misread — ${FOUR_LS_MISREAD_DISPLAY[o.misreadClass]}` &&
      sentenceCount(ri.body) === 1 && !leaksLater(ri.head + " " + ri.body, later))) {
      fixtureRevealOk = false; fixtureRevealDetail.push(`${d.det}:${idx}`);
    }
    /* The authored-reveal selector returns the set's own records. */
    if (fourLsAuthoredReveal(d, idx) !== ri || fourLsAuthoredReveal(d, d.options.findIndex((x) => x.keyed)) !== d.revealCorrect ||
      fourLsAuthoredReveal(d, null) !== null) { fixtureRevealOk = false; fixtureRevealDetail.push(`${d.det}:selector`); }
  }
}
check("the fixture rep's SIXTEEN reveal records conform to the format (correct: 'Evidence recognized', 1–2 sentences · incorrect: the named misread, exactly 1 sentence · own-L containment · the selector returns the records)",
  fixtureRevealOk, fixtureRevealDetail.length ? `diverging: ${fixtureRevealDetail.join(" · ")}` : "16/16 records");
let genRevealOk = true, genDetail = [];
for (const fx of fixtures) {
  const sc = composeScenario(fx.seed);
  const fields = fourLsFields(sc);
  let filing = FOUR_LS_EMPTY_FILING;
  for (const det of DETERMINATION_ORDER) {
    const later = DETERMINATION_ORDER.slice(DETERMINATION_ORDER.indexOf(det) + 1)
      .flatMap((x) => [x.toUpperCase(), fieldsForDetermination(fields, x).map((f) => f.options[f.truth])].flat());
    /* keyed commit → the correct reveal fires on the commit */
    const keyedFiling = fourLsCommit(filing, det, keyedAnswers(fields));
    const rc = fourLsRevealForDet(sc, fields, det, keyedFiling);
    if (!(rc && rc.outcome === "correct" && rc.head === "Evidence recognized" &&
      sentenceCount(rc.body) >= 1 && sentenceCount(rc.body) <= 2 && !leaksLater(rc.head + " " + rc.body, later))) {
      genRevealOk = false; genDetail.push(`${fx.id}:${det}:keyed`);
    }
    /* wrong commit → the incorrect reveal, exactly one sentence */
    const ans = keyedAnswers(fields);
    const f0 = fieldsForDetermination(fields, det)[0];
    ans[f0.id] = (f0.truth + 1) % f0.options.length;
    const wrongFiling = fourLsCommit(filing, det, ans);
    const rw = fourLsRevealForDet(sc, fields, det, wrongFiling);
    if (!(rw && rw.outcome === "incorrect" && rw.misreadClass === "contradicts-the-scene" &&
      sentenceCount(rw.body) === 1 && !leaksLater(rw.head + " " + rw.body, later))) {
      genRevealOk = false; genDetail.push(`${fx.id}:${det}:wrong`);
    }
    /* a skip fires NO reveal — the format's forms presuppose a filing */
    const skipFiling = fourLsCommit(filing, det, {});
    if (fourLsRevealForDet(sc, fields, det, skipFiling) !== null) { genRevealOk = false; genDetail.push(`${fx.id}:${det}:skip`); }
    filing = keyedFiling;
  }
}
check("GENERATED reveals obey the format on every fixture (commit fires · correct 1–2 sentences · incorrect exactly 1, class derived · skip fires none · own-L containment)",
  genRevealOk, genDetail.length ? `diverging: ${genDetail.join(" · ")}` : "3 fixtures × 4 lines × 3 filings");
check("R-1 WIRING: the player computes the reveal on commit and renders it in the committed line's own slot",
  playerSrc.includes("fourLsRevealForDet(scenario, detFields, det, next)") &&
  playerSrc.includes("const reveal = reveals[spec.id]") && playerSrc.includes('className="fourls-reveal"') &&
  playerSrc.includes("{reveal.head}") && playerSrc.includes("{reveal.body}"));

/* ------------- 8 · The wind rule (item 6) — FUNCTION LEVEL ------ */
section("The wind-flag standing rule (item 6, adopted Oct 31, 2026, 16:19 PDT) — asserted at FUNCTION level");
/* EVIDENCE LEVEL, named plainly: the generator composes NO wind
 * (deriveLift's wind parameter is false on every composition —
 * §2's sweep), so no served wind drive exists to run. The rule
 * is asserted where the evidence lives: the derivation (§2's
 * wind mechanism checks) + the score's flag + the player's
 * print path beside the LIFT readout. */
check("the LIFT readout CARRIES the flag when the score is wind-bent — and only LIFT, only then",
  (() => {
    const fields = fourLsFields(fx1);
    const filing = filedChain(fields, keyedAnswers(fields));
    const bent = fourLsScore(fields, filing, true);
    const clean = fourLsScore(fields, filing, false);
    return bent.dets.find((d) => d.id === "lift")?.windFlag === true &&
      bent.dets.filter((d) => d.id !== "lift").every((d) => d.windFlag === false) &&
      clean.dets.every((d) => d.windFlag === false);
  })());
check("the player prints the flag line beside the LIFT determination in the readout (the standing rule's print path)",
  playerSrc.includes("d.windFlag") && playerSrc.includes("{FOUR_LS_WIND_FLAG_LINE}"));
check("the standing example: the PASSED worked rep prints the flag in this form (its LIFT note + its reveal carry it)",
  FOUR_LS_WORKED_REP.determinations[1].readoutNote.includes("Wind flag") &&
  FOUR_LS_WORKED_REP.reveal[1].includes("Wind flag"));

console.log(lines.join("\n"));
console.log(`\nFOUR-LS AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
