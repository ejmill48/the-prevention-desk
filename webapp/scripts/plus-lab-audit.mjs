/**
 * PLUS Lab audit (Advancement lane, Oct 23, 2026).
 *
 * Scope: every game registered in the PLUS tier of the Training Lab —
 * the LAB_PLUS slice of the generated lib/lab-data.ts (packs, circuits,
 * radios, bottles, triages, plans, maydays, sizeups, kits) plus the
 * standalone PLUS Word Games (lib/word-games.server.ts: Crossword № 1,
 * Crossword № 2, the daily Word Search).
 *
 * Method — exercise, not just inspection. For every registered activity
 * the script runs the shipped engine (lib/lab-core.ts) the way the
 * component plays it: a perfect run must score perfect, a wrong run
 * must miss, and the data must be internally consistent (unique ids,
 * keys in range, references resolving). Bottles additionally prove an
 * exit plan exists from every zone — a zone with no way out is a
 * soft-lock defect. Word Games prove the public projections are
 * keyless (the Panel P3-7 standard: no answer readable client-side).
 *
 * With --base <url> it also probes the served routes signed-out on a
 * local instance (gate dropped, no session): every PLUS activity must
 * answer its lock state with ZERO activity-data bytes in the response
 * (the [activity] page's own server-gate standard).
 *
 * Usage: node scripts/plus-lab-audit.mjs [--base http://localhost:PORT]
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");

function loadTs(absPath, stubs = {}) {
  const src = readFileSync(absPath, "utf8");
  let { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  for (const [pat, rep] of Object.entries(stubs)) outputText = outputText.replace(new RegExp(pat, "g"), rep);
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, require);
  return mod.exports;
}

const data = loadTs(join(webapp, "lib/lab-data.ts"));
const core = loadTs(join(webapp, "lib/lab-core.ts"), { 'require\\("\\./lab-data"\\)': "({})" });
const wg = loadTs(join(webapp, "lib/word-games.server.ts"));

let pass = 0, fail = 0;
const lines = [];
const defects = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); defects.push(name + (detail ? " — " + detail : "")); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

/* ---------- census ---------- */
const KINDS = ["packs", "circuits", "radios", "bottles", "triages", "plans", "maydays", "sizeups", "kits"];
const PLUS = data.LAB_PLUS, MEMBER = data.LAB_MEMBER;
const census = {};
let plusTotal = 0, memberTotal = 0;
for (const k of KINDS) { census[k] = PLUS[k].length; plusTotal += PLUS[k].length; memberTotal += MEMBER[k].length; }
section("Census — PLUS tier registry");
check("PLUS registry is non-empty in every populated kind", plusTotal > 0, `PLUS total ${plusTotal} · member total ${memberTotal}`);
lines.push("INFO  PLUS by kind: " + KINDS.map((k) => `${k} ${census[k]}`).join(" · "));
const pathways = {};
for (const k of KINDS) for (const a of PLUS[k]) pathways[a.pathway] = (pathways[a.pathway] || 0) + 1;
lines.push("INFO  PLUS by pathway: " + Object.entries(pathways).map(([p, n]) => `${p} ${n}`).join(" · "));
{
  const ids = [];
  for (const k of KINDS) for (const a of [...PLUS[k], ...MEMBER[k]]) ids.push(a.id);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  check("activity ids unique across both tier slices", dup.length === 0, dup.length ? "dupes: " + [...new Set(dup)].join(",") : `${ids.length} ids`);
  const badTier = [];
  for (const k of KINDS) for (const a of PLUS[k]) if (a.tier !== "plus") badTier.push(a.id + ":" + a.tier);
  check("every LAB_PLUS activity carries tier:\"plus\" in its data", badTier.length === 0, badTier.join(", ") || "0 exceptions");
}

/* ---------- shared closer exercise ---------- */
function exerciseClosers(owner, closers) {
  if (!closers || !closers.length) return;
  const badKey = closers.filter((c) => !(c.a >= 0 && c.a < c.o.length));
  check(`${owner}: closer keys in range`, badKey.length === 0, badKey.length ? `${badKey.length} bad` : `${closers.length} closers`);
  const perfect = core.scoreCloser(closers, closers.map((c) => c.a));
  check(`${owner}: closer perfect run scores ${closers.length}/${closers.length}`, perfect.right === closers.length && perfect.misses.length === 0);
  const wrong = core.scoreCloser(closers, closers.map((c) => (c.a + 1) % c.o.length));
  check(`${owner}: closer all-wrong run scores 0`, wrong.right === 0 && wrong.misses.length === closers.length);
}

/* ---------- packs (label drill + order + closers) ---------- */
section("Packs");
for (const p of PLUS.packs) {
  const tag = `pack ${p.id}`;
  if (p.parts && p.parts.length) {
    const partIds = p.parts.map((x) => x.id);
    check(`${tag}: part ids unique`, new Set(partIds).size === partIds.length, `${partIds.length} parts`);
    const st = core.drillStart(partIds, () => 0.5);
    let guard = 0, finished = false;
    while (guard++ < partIds.length * 3) {
      const r = core.drillAnswer(st, st.queue[0]);
      if (r.finished) { finished = true; break; }
    }
    check(`${tag}: label drill perfect run finishes, zero misses`, finished && st.misses.length === 0 && st.found.length === partIds.length);
    const st2 = core.drillStart(partIds, () => 0.5);
    const front = st2.queue[0];
    const wrongPart = partIds.find((x) => x !== front);
    const wr = core.drillAnswer(st2, wrongPart);
    check(`${tag}: label drill wrong tap misses + requeues the target, never advances`,
      wr.correct === false && st2.misses.length === 1 && st2.found.length === 0 &&
      st2.queue[0] === front && st2.queue.length === partIds.length + 1,
      `queue ${partIds.length} → ${st2.queue.length} (target requeued at the back, by design)`);
    check(`${tag}: scoreNameRun perfect entries = clean`, (() => { const s = core.scoreNameRun(partIds.map((id) => ({ id, ok: true }))); return s.right === partIds.length && s.clean; })());
  }
  if (p.steps && p.steps.length) {
    const st = core.orderStart();
    let last, okAll = true;
    for (const s of p.steps) { const r = core.orderAnswer(st, p.steps, s.id); if (!r.correct) okAll = false; last = r; }
    check(`${tag}: order perfect run completes clean`, okAll && last.done === true && st.misses.length === 0, `${p.steps.length} steps`);
  }
  if (!p.parts?.length && !p.steps?.length) check(`${tag}: carries parts or steps`, false, "neither present");
  exerciseClosers(tag, p.closer);
}

/* ---------- circuits ---------- */
section("Circuits");
for (const c of PLUS.circuits) {
  const tag = `circuit ${c.id}`;
  check(`${tag}: gates non-empty, ids unique`, c.gates.length > 0 && new Set(c.gates.map((g) => g.id)).size === c.gates.length, `${c.gates.length} gates`);
  const st = core.circuitStart();
  for (const g of c.gates) core.circuitAnswer(st, c, g.name);
  check(`${tag}: perfect walk completes, unassisted`, st.done === true && st.assisted === false);
  const st2 = core.circuitStart();
  const wr = core.circuitAnswer(st2, c, "∅ not a gate name ∅");
  check(`${tag}: wrong name at gate 1 misses, does not advance`, wr.correct === false && st2.i === 0 && st2.assisted === true);
  exerciseClosers(tag, c.closer);
}

/* ---------- radios / maydays / sizeups (transmission fields) ---------- */
function exerciseFields(tag, fields) {
  check(`${tag}: fields non-empty`, fields.length > 0, `${fields.length} fields`);
  const badTruth = fields.filter((f) => f.id !== "format" && (f.multi
    ? !(Array.isArray(f.truth) && f.truth.length && f.truth.every((t) => t >= 0 && t < f.options.length))
    : !(typeof f.truth === "number" && f.truth >= 0 && f.truth < f.options.length)));
  check(`${tag}: every field truth in range`, badTruth.length === 0, badTruth.map((f) => f.id).join(",") || "0 bad");
  const ans = {};
  for (const f of fields) ans[f.id] = f.truth;
  const perfect = core.scoreTransmission(fields, ans);
  check(`${tag}: perfect transmission = full hit`, perfect.hit === perfect.total, `${perfect.hit}/${perfect.total}`);
  const blank = core.scoreTransmission(fields, {});
  check(`${tag}: blank transmission = 0 hits`, blank.hit === 0);
}
section("Radios · Maydays · Sizeups");
for (const r of PLUS.radios) exerciseFields(`radio ${r.id}`, r.fields);
for (const m of PLUS.maydays) {
  exerciseFields(`mayday ${m.id}`, m.fields);
  const badBeats = m.beats.filter((b) => !b.choices.some((ch) => ch.good));
  check(`mayday ${m.id}: every beat offers a good choice`, badBeats.length === 0 && m.beats.length > 0, `${m.beats.length} beats`);
  check(`mayday ${m.id}: shouldcall is a valid beat index`, m.shouldcall >= 0 && m.shouldcall < m.beats.length, `shouldcall ${m.shouldcall}`);
}
for (const s of PLUS.sizeups) {
  exerciseFields(`sizeup ${s.id}`, s.fields);
  check(`sizeup ${s.id}: four sides present`, s.sides.length === 4, `${s.sides.length} sides`);
}

/* ---------- bottles (air management) ---------- */
section("Bottles");
for (const b of PLUS.bottles) {
  const tag = `bottle ${b.id}`;
  const zoneIds = new Set(b.zones.map((z) => z.id));
  check(`${tag}: zones non-empty, ids unique`, b.zones.length > 0 && zoneIds.size === b.zones.length, `${b.zones.length} zones`);
  const badLegs = b.legs.filter((l) => !zoneIds.has(l.a) || !zoneIds.has(l.b) || !(l.rate in b.model.rates));
  check(`${tag}: every leg references real zones + a real rate`, badLegs.length === 0, badLegs.length ? `${badLegs.length} bad` : `${b.legs.length} legs`);
  const badCards = b.cards.filter((c) => !zoneIds.has(c.zone) || !(c.rate in b.model.rates));
  check(`${tag}: every work card sits in a real zone with a real rate`, badCards.length === 0, badCards.length ? `${badCards.length} bad` : `${b.cards.length} cards`);
  const noExit = b.zones.filter((z) => !core.bottleExitPlan(b, z.id, false) && !core.bottleExitPlan(b, z.id, true));
  check(`${tag}: an exit plan exists from EVERY zone (no soft-lock)`, noExit.length === 0, noExit.map((z) => z.id).join(",") || "all zones escapable");
  const st = core.bottleStart(b);
  const spend = core.bottleSpend(b, st, 30, Object.keys(b.model.rates)[0]);
  const ro = core.bottleReadout(b, st);
  const vd = core.bottleVerdict(b, ro);
  check(`${tag}: start → spend → readout → verdict all run`, !!spend && !!ro && typeof vd.head === "string" && vd.head.length > 0);
}

/* ---------- triages ---------- */
section("Triages");
for (const t of PLUS.triages) {
  const tag = `triage ${t.id}`;
  const perfect = core.triageScore(t.patients, t.patients.map((p) => p.cat));
  check(`${tag}: perfect sort = ${t.patients.length}/${t.patients.length}`, perfect.right === t.patients.length, `${t.patients.length} patients`);
  const wrong = core.triageScore(t.patients, t.patients.map(() => "∅"));
  check(`${tag}: all-wrong sort = 0`, wrong.right === 0);
}

/* ---------- plans (find the violations) ---------- */
section("Plans");
for (const p of PLUS.plans) {
  const tag = `plan ${p.id}`;
  const violations = p.parts.filter((e) => e.violation);
  check(`${tag}: planted violations exist`, violations.length > 0, `${violations.length} violations / ${p.parts.length} elements`);
  const perfect = core.findScore(p, violations.map((e) => e.id));
  check(`${tag}: tapping exactly the violations finds all, no false taps`,
    perfect.found.length === violations.length && perfect.missed.length === 0 && perfect.falseTaps.length === 0);
  const clean = core.findScore(p, p.parts.filter((e) => !e.violation).map((e) => e.id));
  check(`${tag}: tapping only clean elements finds none, all flagged false`,
    clean.found.length === 0 && clean.falseTaps.length === p.parts.length - violations.length);
  const noCite = violations.filter((e) => !e.cite);
  check(`${tag}: every violation carries its citation`, noCite.length === 0, noCite.map((e) => e.id).join(",") || "all cited");
  exerciseClosers(tag, p.closer);
}

/* ---------- kits (jump kit dosing) ---------- */
section("Kits");
for (const k of PLUS.kits) {
  const tag = `kit ${k.id}`;
  const badRounds = k.rounds.filter((r) => !(r.truth >= 0 && r.truth < r.call.length) ||
    (r.dose ? !(typeof r.doseTruth === "number" && r.doseTruth >= 0 && r.doseTruth < r.dose.length) : false));
  check(`${tag}: round truths in range`, badRounds.length === 0 && k.rounds.length > 0, `${k.rounds.length} rounds`);
  const ans = {};
  for (const r of k.rounds) ans[r.id] = { call: r.truth, dose: r.dose ? r.doseTruth : null };
  const s = core.scoreKit(k, ans);
  const expected = k.rounds.length + k.rounds.filter((r) => r.dose).length;
  check(`${tag}: perfect calls score full`, s.hit === expected && s.total === expected, `${s.hit}/${s.total} elements`);
}

/* ---------- word games (PLUS standalone) ---------- */
section("Word Games");
{
  for (const [id, p, title] of [["crossword-1", wg.CROSSWORD_1, "Crossword № 1"], ["crossword-2", wg.CROSSWORD_2, "Crossword № 2"]]) {
    const pub = wg.publicCrossword(id, p, title);
    const json = JSON.stringify(pub);
    const leakedWords = [...p.across, ...p.down].map((e) => e.word).filter((w) => new RegExp(`"${w}"`).test(json));
    check(`${id}: public projection carries NO answer word`, leakedWords.length === 0, leakedWords.join(",") || "keyless");
    check(`${id}: public projection has no word/grid fields`, !/"word"|"grid"/.test(json) && Array.isArray(pub.blocks));
    check(`${id}: grid geometry consistent (rows × size, words fit)`,
      p.grid.length === p.size && p.grid.every((r) => r.length === p.size) &&
      [...p.across].every((e) => e.col + e.word.length <= p.size) && [...p.down].every((e) => e.row + e.word.length <= p.size));
    const entries = {};
    for (const e of p.across) for (let i = 0; i < e.word.length; i++) entries[`${e.row},${e.col + i}`] = e.word[i];
    for (const e of p.down) for (let i = 0; i < e.word.length; i++) entries[`${e.row + i},${e.col}`] = e.word[i];
    const g = wg.gradeCrossword(p, entries);
    check(`${id}: server grade of a perfect grid = all words correct`, g.correctWords === p.across.length + p.down.length, `${g.correctWords}/${p.across.length + p.down.length}`);
    const gBad = wg.gradeCrossword(p, {});
    check(`${id}: server grade of an empty grid = 0 words correct`, gBad.correctWords === 0);
  }
  const board = wg.todaysWordSearch();
  const pubWs = wg.publicWordSearch(board);
  check("word search: today's board builds with placed words", board.words.length > 0 && board.grid.length === board.size, `${board.words.length} words on a ${board.size}×${board.size}`);
  check("word search: public projection withholds the placement map", !("meta" in pubWs) && !JSON.stringify(pubWs).includes('"meta"'));
  const w0 = board.words[0], m0 = board.meta[w0];
  check("word search: server check accepts the true placement, rejects a wrong one",
    wg.checkWordSearch(board, w0, m0.r1, m0.c1, m0.r2, m0.c2) === true &&
    wg.checkWordSearch(board, w0, m0.r1, m0.c1, m0.r2, (m0.c2 + 1) % board.size) === false, w0);
}

/* ---------- served leak probes (optional) ---------- */
const baseIdx = process.argv.indexOf("--base");
if (baseIdx >= 0 && process.argv[baseIdx + 1]) {
  const base = process.argv[baseIdx + 1].replace(/\/$/, "");
  section("Served — PLUS routes signed-out (local instance)");
  const probes = [];
  for (const k of KINDS) for (const a of PLUS[k]) {
    let probe = null;
    if (k === "packs" && a.parts?.length) probe = (a.parts[0].why || "").slice(0, 40); // part NAMES can be public blurb vocabulary (the aerial/turntable false positive); the why-line is gated teaching text
    if (k === "circuits") probe = a.gates[0].fn;
    if (k === "radios" || k === "maydays" || k === "sizeups") probe = a.model.slice(0, 40);
    if (k === "triages") probe = a.patients[0].why.slice(0, 40);
    if (k === "plans") probe = (a.parts.find((e) => e.violation) || {}).why?.slice(0, 40);
    if (k === "kits") probe = a.rounds[0].reveal.slice(0, 40);
    if (k === "bottles") probe = a.cards[0]?.detail?.slice(0, 40);
    probes.push({ id: a.id, probe });
  }
  let leakCount = 0, statusBad = [];
  for (const { id, probe } of probes) {
    try {
      const r = await fetch(base + "/lab/" + id, { redirect: "manual" });
      const body = await r.text();
      if (r.status !== 200) statusBad.push(`${id}:${r.status}`);
      if (probe && body.includes(probe)) { leakCount++; defects.push(`served leak: /lab/${id} exposes "${probe}" signed-out`); }
      if (!body.includes("locknote") && !body.includes("🔒")) statusBad.push(`${id}:no-locknote`);
    } catch (e) { statusBad.push(`${id}:fetch-error`); }
  }
  check(`served: all ${probes.length} PLUS activity routes answer 200 with their lock state`, statusBad.length === 0, statusBad.slice(0, 6).join(", ") || "all locked");
  check("served: ZERO activity-data bytes leak into locked PLUS responses", leakCount === 0, leakCount ? `${leakCount} leaks` : "0 leaks");
  try {
    const r = await fetch(base + "/lab/word-games", { redirect: "manual" });
    const body = await r.text();
    const clue = wg.CROSSWORD_1.across[0].clue;
    check("served: word-games locked response carries the lock and NO clue text",
      r.status === 200 && body.includes("locknote") && !body.includes(clue), `status ${r.status}`);
    const api = await fetch(base + "/api/games/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "crossword", id: "crossword-1", entries: {} }) });
    check("served: /api/games/check refuses a signed-out grade", api.status === 401 || api.status === 403, `status ${api.status}`);
  } catch (e) { check("served: word-games probes reachable", false, String(e && e.message || e)); }
} else {
  lines.push("\nSKIP  served probes (pass --base <url> against a local instance to run them)");
}

console.log(lines.join("\n"));
console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
if (defects.length) console.log("DEFECTS:\n- " + defects.join("\n- "));
process.exit(fail ? 1 : 0);
