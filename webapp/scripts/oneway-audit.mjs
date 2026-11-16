/**
 * The recorded one-way interview — instrument audit (A2 build,
 * Oct 31, 2026; the board-audit.mjs / codechase-audit.mjs pattern).
 * Re-derives the form's claims from the data and the sources,
 * never from the component's behavior:
 *
 *   1. the form's constants: the fixed window is 120 s everywhere
 *      it is declared (the module constant + every question).
 *   2. the accuracy gate, as data: state "open" — the authored
 *      set is NOT served; the served set is exactly the fixture
 *      set, disjoint from the staged set by id.
 *   3. the fixture census: every fixture prompt labeled fixture
 *      on its face; ids unique.
 *   4. the staged census: six authored questions in the six
 *      convergent families, ids unique, prompts non-empty, the
 *      file carrying its GREY staging marker — and normalized-
 *      disjoint from the open practice pool (the bank-lint fence:
 *      practice surfaces never repeat scored/practice prompts).
 *   5. the load fence: no served module imports the staged
 *      authored set as a value (the data module's type-only
 *      import is the sole reference); the player reads the served
 *      export from the data module.
 *   6. the face wiring: the Interviews page names the stage
 *      (section + DoorRow door + the documented-form facts) and
 *      mounts the form; the component carries the form's laws in
 *      source (countdown window + auto-stop, NO pause control,
 *      playback, nothing-saved posture).
 *
 * Usage: node scripts/oneway-audit.mjs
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

const owData = loadTs(join(webapp, "lib/oneway-data.ts"), () => ({}));
const owStaged = loadTs(join(webapp, "lib/oneway-data-staged.ts"), () => ({}));
const ghBank = loadTs(join(webapp, "lib/gethired-interview.ts"), () => ({}));

const src = (p) => readFileSync(join(webapp, p), "utf8");
const pageSrc = src("app/profile/success/interviews/page.tsx");
const playerSrc = src("components/OneWayRecorder.tsx");
const dataSrc = src("lib/oneway-data.ts");
const stagedSrc = src("lib/oneway-data-staged.ts");

let pass = 0, fail = 0;
const lines = [];
function check(name, cond, detail = "") {
  if (cond) { pass++; lines.push(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; lines.push(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
}
function section(t) { lines.push(`\n== ${t} ==`); }

const { ONEWAY_WINDOW_SEC, ONEWAY_GATE, ONEWAY_FIXTURE_QUESTIONS, ONEWAY_SERVED_QUESTIONS } = owData;
const { ONEWAY_STAGED_QUESTIONS } = owStaged;
const { OPEN_PRACTICE_POOL_PROMPTS, normalizePrompt } = ghBank;

/* ---------------- 1 · Constants ---------------------------------- */
section("1 — the fixed window");
check("the window constant is 120 s", ONEWAY_WINDOW_SEC === 120, String(ONEWAY_WINDOW_SEC));
check("every served question carries the 120 s window",
  ONEWAY_SERVED_QUESTIONS.every((q) => q.windowSec === 120));
check("every staged question carries the 120 s window",
  ONEWAY_STAGED_QUESTIONS.every((q) => q.windowSec === 120));

/* ---------------- 2 · The gate ------------------------------------ */
section("2 — the accuracy gate, as data");
check("gate state is OPEN (authored set not loaded)", ONEWAY_GATE.state === "open", ONEWAY_GATE.state);
check("the served set is exactly the fixture set",
  ONEWAY_SERVED_QUESTIONS === ONEWAY_FIXTURE_QUESTIONS);
check("served ids are disjoint from staged ids",
  ONEWAY_SERVED_QUESTIONS.every((q) => !ONEWAY_STAGED_QUESTIONS.some((s) => s.id === q.id)));

/* ---------------- 3 · Fixture census ------------------------------ */
section("3 — the fixture census");
check("six fixture prompts", ONEWAY_FIXTURE_QUESTIONS.length === 6, String(ONEWAY_FIXTURE_QUESTIONS.length));
check("fixture ids unique", new Set(ONEWAY_FIXTURE_QUESTIONS.map((q) => q.id)).size === ONEWAY_FIXTURE_QUESTIONS.length);
check("every fixture prompt is labeled fixture on its face",
  ONEWAY_FIXTURE_QUESTIONS.every((q) => q.prompt.startsWith("Fixture prompt")));

/* ---------------- 4 · Staged census ------------------------------- */
section("4 — the staged authored census");
check("the staged file carries its GREY staging marker", stagedSrc.includes("GREY") && stagedSrc.includes("STAGED"));
check("six staged questions", ONEWAY_STAGED_QUESTIONS.length === 6, String(ONEWAY_STAGED_QUESTIONS.length));
check("staged ids unique", new Set(ONEWAY_STAGED_QUESTIONS.map((q) => q.id)).size === 6);
check("staged families are the six convergent families",
  JSON.stringify(ONEWAY_STAGED_QUESTIONS.map((q) => q.family)) ===
  JSON.stringify(["Opening", "Preparation", "Situational judgment", "Ethics & integrity", "Teamwork & station life", "Closing"]),
  ONEWAY_STAGED_QUESTIONS.map((q) => q.family).join(" · "));
check("every staged prompt is non-empty", ONEWAY_STAGED_QUESTIONS.every((q) => q.prompt.trim().length > 20));
const poolNorm = new Set(OPEN_PRACTICE_POOL_PROMPTS.map(normalizePrompt));
check("staged prompts are normalized-disjoint from the open practice pool",
  ONEWAY_STAGED_QUESTIONS.every((q) => !poolNorm.has(normalizePrompt(q.prompt))));
check("fixture prompts are normalized-disjoint from the open practice pool",
  ONEWAY_FIXTURE_QUESTIONS.every((q) => !poolNorm.has(normalizePrompt(q.prompt))));

/* ---------------- 5 · The load fence ------------------------------ */
section("5 — the load fence");
check("no served module imports the staged set as a value",
  !/import\s*\{[^}]*ONEWAY_STAGED/.test(playerSrc + pageSrc + dataSrc));
check("the data module's only staged import is the type import",
  (dataSrc.match(/^import[^;]*oneway-data-staged[^;]*;/gm) ?? []).length === 1 &&
  /^import type[^;]*oneway-data-staged/m.test(dataSrc));
check("the player reads the served export from the data module",
  playerSrc.includes("ONEWAY_SERVED_QUESTIONS") && playerSrc.includes("ONEWAY_GATE"));

/* ---------------- 6 · Face wiring --------------------------------- */
section("6 — the face wiring");
check("the Interviews page names the stage (section id)", pageSrc.includes('id="one-way"'));
check("the DoorRow doors to the section", pageSrc.includes("The recorded one-way interview"));
check("the page mounts the form", pageSrc.includes("<OneWayRecorder />"));
check("the page carries the documented-form facts (NTN · five questions at two minutes)",
  pageSrc.includes("pre-recorded online interview") && pageSrc.includes("five questions at two minutes each"));
check("the component enforces the window (countdown + auto-stop)",
  playerSrc.includes("ONEWAY_WINDOW_SEC") && playerSrc.includes("left <= 0"));
check("the component offers NO pause control (the form's law)",
  !playerSrc.includes(".pause(") && !playerSrc.includes("Pause"));
check("the component plays the take back", playerSrc.includes("<audio controls"));
check("the component prints its nothing-saved posture",
  playerSrc.includes("Nothing is saved or sent"));

console.log(lines.join("\n"));
console.log(`\nONEWAY AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
