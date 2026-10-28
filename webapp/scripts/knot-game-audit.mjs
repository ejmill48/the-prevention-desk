/**
 * Knot game audit — "Name That Knot" (Coverage G-1), BUILT state
 * (Advancement lane, Oct 23, 2026). Supersedes the staging-era harness
 * in hidden_files/draft-content-builds-2026-10-22/knot-game/harness.mjs:
 * the game is now built (components/KnotGame.tsx +
 * app/lab/name-that-knot), so the old isolation rule ("nothing imports
 * the draft") is replaced by the built-state rule — exactly the game
 * route + its two components may import the draft module, nothing
 * else may, the Lab hub / registry / navigation must NOT reference
 * it, and the generated lib/lab-data.ts stays untouched.
 *
 * What this proves, headlessly:
 *  1. Content: 6 knots / 6 ID rounds / 5 bowline steps; every knot,
 *     round, art brief, step and the pack itself carries draft:true in
 *     the data; keys are self-consistent and in range; the bank
 *     substrate ff1-126…ff1-133 is cited.
 *  2. Loop logic, exactly as components/KnotGame.tsx plays it: the ID
 *     scorer over a perfect run (6/6 clean), a mixed run (exact score
 *     + named misses), an all-blank run (0/6), determinism; the shipped
 *     order engine over a wrong-then-clean run (no advance on a wrong
 *     tap, miss kept), a clean run, and a post-done no-op.
 *  3. Wiring: the route exists and renders the built component; the
 *     DRAFT banner is in both page and component; no hub/registry/
 *     navigation reference; lab-data.ts has no knot reference.
 *
 * With --base <url> it additionally exercises the served route
 * (a local `next dev` instance with the gate dropped): 200, page
 * markers, DRAFT banner, and the hub NOT linking the game.
 *
 * Usage: node scripts/knot-game-audit.mjs [--base http://localhost:PORT]
 */
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const webapp = resolve(here, "..");
const require = createRequire(join(webapp, "package.json"));
const ts = require("typescript");

function loadTs(absPath, stubLabData = false) {
  const src = readFileSync(absPath, "utf8");
  let { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: absPath,
  });
  if (stubLabData) outputText = outputText.replace(/require\("\.\/lab-data"\)/g, "({})");
  const mod = { exports: {} };
  new Function("module", "exports", "require", outputText)(mod, mod.exports, require);
  return mod.exports;
}

const draft = loadTs(join(webapp, "lib/knot-game-draft.ts"));
const core = loadTs(join(webapp, "lib/lab-core.ts"), true);

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}

/* ---------- 1 · content + draft flags ---------- */
const { DRAFT_KNOTS, BOWLINE_ORDER_PACK_DRAFT, KNOT_ID_ROUNDS_DRAFT, KNOT_GAME_DRAFT_META, KNOT_GAME_DRAFT_COUNTS } = draft;
check("meta: draft, not passed, Eric's pass required",
  KNOT_GAME_DRAFT_META.status === "draft" && KNOT_GAME_DRAFT_META.draft === true &&
  KNOT_GAME_DRAFT_META.live === false && KNOT_GAME_DRAFT_META.ericPassRequired === true);
check("working set = the G-1 six knots",
  DRAFT_KNOTS.length === 6 &&
  JSON.stringify(DRAFT_KNOTS.map((k) => k.id).sort()) ===
  JSON.stringify(["bowline", "clove-hitch", "figure-eight-family", "handcuff-knot", "hoisting-knots", "sheet-bend"].sort()),
  DRAFT_KNOTS.map((k) => k.id).join(", "));
check("ID rounds = 6 · bowline steps = 5 · counts export agrees",
  KNOT_ID_ROUNDS_DRAFT.length === 6 && BOWLINE_ORDER_PACK_DRAFT.steps.length === 5 &&
  KNOT_GAME_DRAFT_COUNTS.knots === 6 && KNOT_GAME_DRAFT_COUNTS.idRounds === 6 && KNOT_GAME_DRAFT_COUNTS.bowlineOrderSteps === 5);

let allDraft = true; const undrafted = [];
for (const k of DRAFT_KNOTS) {
  if (!(k.draft === true && k.status === "draft")) { allDraft = false; undrafted.push(k.id); }
  if (!(k.art.draft === true && k.art.status === "draft" && k.art.kind === "placeholder-svg-brief" && /PLACEHOLDER/.test(k.art.note))) { allDraft = false; undrafted.push(k.id + ":art"); }
  if (!(k.idRound.draft === true && k.idRound.status === "draft")) { allDraft = false; undrafted.push(k.id + ":round"); }
  if (!k.bankRefs.length || !k.keyDraft.startsWith("DRAFT") || !k.idRound.whyDraft.startsWith("DRAFT")) { allDraft = false; undrafted.push(k.id + ":text"); }
  if (!(k.idRound.answerIndex >= 0 && k.idRound.answerIndex < k.idRound.options.length && k.idRound.options.length === 4)) { allDraft = false; undrafted.push(k.id + ":key-range"); }
}
for (const s of BOWLINE_ORDER_PACK_DRAFT.steps) if (!(s.draft === true && s.status === "draft" && s.why.startsWith("DRAFT"))) { allDraft = false; undrafted.push(s.id); }
if (!(BOWLINE_ORDER_PACK_DRAFT.draft === true && BOWLINE_ORDER_PACK_DRAFT.status === "draft")) { allDraft = false; undrafted.push("order-pack"); }
check("every knot/step/key/use-line/art brief is draft-flagged IN THE DATA", allDraft, undrafted.length ? "undrafted: " + undrafted.join(",") : "0 exceptions");
check("every ID key names its own knot in the keyed option (self-consistency, not an accuracy judgment)",
  DRAFT_KNOTS.every((k) => {
    const keyed = k.idRound.options[k.idRound.answerIndex].toLowerCase();
    return k.id === "hoisting-knots" ? keyed.includes("hoisting") : keyed.includes(k.name.split(" ")[0].toLowerCase());
  }));
check("bank substrate cited (ff1-126…ff1-133 union + meta)",
  ["ff1-126", "ff1-128", "ff1-129", "ff1-130", "ff1-131", "ff1-132"].every((r) => DRAFT_KNOTS.some((k) => k.bankRefs.includes(r))) &&
  KNOT_GAME_DRAFT_META.bankSubstrate.length === 8);

/* ---------- 2 · loop logic as the built component plays it ---------- */
{
  const rounds = KNOT_ID_ROUNDS_DRAFT;
  const allRight = rounds.map((r) => r.answerIndex);
  const a = draft.scoreKnotIdRoundsDraft(rounds, allRight);
  const b = draft.scoreKnotIdRoundsDraft(rounds, allRight);
  check("ID loop: perfect run = 6/6 clean", a.right === 6 && a.total === 6 && a.clean === true && a.misses.length === 0);
  check("ID loop: deterministic (same picks → identical result)", JSON.stringify(a) === JSON.stringify(b));
  const mixed = allRight.slice(); mixed[1] = (mixed[1] + 1) % 4; mixed[4] = (mixed[4] + 2) % 4;
  const c = draft.scoreKnotIdRoundsDraft(rounds, mixed);
  check("ID loop: two wrong = 4/6, both misses named",
    c.right === 4 && c.clean === false && JSON.stringify(c.misses) === JSON.stringify([rounds[1].id, rounds[4].id]),
    `misses=${c.misses}`);
  const blank = draft.scoreKnotIdRoundsDraft(rounds, rounds.map(() => null));
  check("ID loop: all blank = 0/6, not clean", blank.right === 0 && blank.clean === false);
}
{
  const steps = BOWLINE_ORDER_PACK_DRAFT.steps;
  const st = core.orderStart();
  const wrong = core.orderAnswer(st, steps, steps[2].id);
  check("order loop: wrong tap does not advance, miss recorded on the wanted step",
    wrong.correct === false && wrong.step.id === "bow-1" && st.i === 0 && JSON.stringify(st.misses) === JSON.stringify(["bow-1"]));
  let last;
  for (const s of steps) last = core.orderAnswer(st, steps, s.id);
  check("order loop: wrong-then-clean completes, the miss is kept on the record", last.done === true && st.i === steps.length && st.misses.length === 1);
  const st2 = core.orderStart();
  let last2, allCorrect = true;
  for (const s of steps) { const r = core.orderAnswer(st2, steps, s.id); if (!r.correct) allCorrect = false; last2 = r; }
  check("order loop: clean run = every pick correct, done, zero misses", allCorrect && last2.done === true && st2.misses.length === 0);
  const after = core.orderAnswer(st2, steps, steps[0].id);
  check("order loop: post-done answer is a safe no-op", after.done === true && after.step === null && after.correct === false);
}

/* ---------- 3 · wiring (built, gated, unpromoted) ---------- */
{
  const routePath = join(webapp, "app/lab/name-that-knot/page.tsx");
  const compPath = join(webapp, "components/KnotGame.tsx");
  check("route exists: app/lab/name-that-knot/page.tsx", existsSync(routePath));
  check("built component exists: components/KnotGame.tsx", existsSync(compPath));
  const route = existsSync(routePath) ? readFileSync(routePath, "utf8") : "";
  const comp = existsSync(compPath) ? readFileSync(compPath, "utf8") : "";
  check("route renders the built game component", route.includes("KnotGame") && route.includes("🪢 Name That Knot"));
  check("component plays BOTH rounds from the draft data + shipped order engine",
    comp.includes("DRAFT_KNOTS") && comp.includes("BOWLINE_ORDER_PACK_DRAFT") &&
    comp.includes("scoreKnotIdRoundsDraft") && comp.includes("orderAnswer") && comp.includes("orderStart"));
  check("DRAFT banner is wired in the component (accuracy-review language)",
    /DRAFT — IN ACCURACY REVIEW/.test(comp) && /not tying diagrams/i.test(comp));
  check("component is a complete loop (start → rounds → readout → run-it-again)",
    comp.includes('"intro"') && comp.includes('"done"') && /Run it again/.test(comp) && /Readout/.test(comp));
  const compCode = comp.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  check("component is prerender-safe: no Math.random in code (the Oct 23 build-killer class)",
    !compCode.includes("Math.random") && /shuffle\(STEPS\.map\(\(s\) => s\.id\),\s*\(\) => 0\.42\)|useState<string\[\]>\(\[\]\)/.test(comp),
    "chip shuffle is seeded at init and re-shuffled only in event handlers");

  const allowed = new Set([
    join(webapp, "lib/knot-game-draft.ts"),
    join(webapp, "components/KnotGameDraftStaging.tsx"),
    join(webapp, "components/KnotGame.tsx"),
    join(webapp, "app/lab/name-that-knot/page.tsx"),
    join(webapp, "scripts/knot-game-audit.mjs"),
    // Named exception (cross-lane, Oct 23, 2026): the Site Advancement
    // SEO lane's census cure added "/lab/name-that-knot" to
    // app/sitemap.ts — the sitemap is an index surface that stays
    // behind the site gate, and the entry is recorded in this lane's
    // advancement record as a seat-visible collision: whether a
    // sitemap entry counts as promotion of an unpassed game is the
    // seat's call, not either lane's. Every OTHER surface stays clean.
    join(webapp, "app/sitemap.ts"),
    // REQUIRED wiring, not an exception: lib/route-validity.ts is the
    // proxy slug guard, and a static Lab sibling must be named in its
    // STATIC_SIBLINGS.lab set or the proxy rewrites the route to the
    // branded 404 (the second Oct 23 defect — the route built and
    // generated, yet 404'd at request time). Presence is asserted
    // positively below; this entry only keeps the scan from flagging
    // the guard's own necessary reference.
    join(webapp, "lib/route-validity.ts"),
  ]);
  const offenders = [];
  const skipDirs = new Set(["node_modules", ".next"]);
  (function walk(dir) {
    for (const e of readdirSync(dir)) {
      if (skipDirs.has(e)) continue;
      const p = join(dir, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!/\.(ts|tsx|js|jsx|mjs)$/.test(e) || allowed.has(p)) continue;
      const t = readFileSync(p, "utf8");
      if (/knot-game-draft|KnotGame|name-that-knot/.test(t)) offenders.push(p.replace(webapp + "/", ""));
    }
  })(webapp);
  check("no other live file imports/references the knot game (hub, registry, nav, cert pages untouched; sitemap = named SEO-cure exception; route-validity = required slug-guard wiring, asserted positively below)",
    offenders.length === 0, offenders.join(", ") || "0 offenders beyond the named exception + required wiring");
  const labData = readFileSync(join(webapp, "lib/lab-data.ts"), "utf8");
  check("generated lab-data.ts untouched (no knot-game reference)", !/knot-game|Name That Knot/i.test(labData));
  const hub = readFileSync(join(webapp, "app/lab/page.tsx"), "utf8");
  check("Lab hub does NOT link the unpromoted game", !/name-that-knot|Name That Knot/.test(hub));
  const rv = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
  check("slug guard names the route as a static Lab sibling (absence = the Oct 23 request-time 404)",
    /STATIC_SIBLINGS[\s\S]*?lab: new Set\(\[[^\]]*"name-that-knot"/.test(rv));
}

/* ---------- 4 · served exercise (optional) ---------- */
const baseIdx = process.argv.indexOf("--base");
if (baseIdx >= 0 && process.argv[baseIdx + 1]) {
  const base = process.argv[baseIdx + 1].replace(/\/$/, "");
  try {
    const r = await fetch(base + "/lab/name-that-knot", { redirect: "manual" });
    const body = await r.text();
    check("served: /lab/name-that-knot answers 200 on the local instance", r.status === 200, `status ${r.status}`);
    check("served: page title + DRAFT banner + start of loop render",
      body.includes("Name That Knot") && body.includes("DRAFT — IN ACCURACY REVIEW") && body.includes("Start Round 1"),
      `${body.length} B`);
    check("served: the abstract-art honesty line renders (not tying diagrams)", /not tying diagrams/i.test(body));
    const hub = await (await fetch(base + "/lab", { redirect: "manual" })).text();
    check("served: the Lab hub does not link the game", !hub.includes("/lab/name-that-knot"));
  } catch (e) {
    check("served: local instance reachable", false, String(e && e.message || e));
  }
} else {
  lines.push("SKIP  served checks (pass --base <url> against a local instance to run them)");
}

console.log(lines.join("\n"));
console.log(`\nRESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
