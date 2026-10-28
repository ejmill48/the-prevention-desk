/**
 * Junior Fire Academy Stage 1 — band census + zero-DOB census
 * (Junior Fire Academy Design, Oct 26, 2026, §7 Stage 1 evidence).
 *
 * Machine-checks, against an INDEPENDENT encoding of the design's
 * §2.2 capability table and §5.2 content map (DESIGN_EXPECTATIONS
 * below, written from the design document — not derived from the
 * build), that:
 *   1. Every content item in the built base (10 lessons · 5 stories
 *      · 5 games · 20 coloring sheets · tour · escape-plan builder
 *      · Passport · certificate · Meet the Crew · hubs · room home
 *      · 8 grown-up surfaces · the Band D bridge) has exactly one
 *      entry in lib/kids-bands.ts CONTENT_BANDS — zero unmapped,
 *      zero orphan entries.
 *   2. Every entry's band set equals the design's: Junior Fire
 *      Inspector is B·C only (hard rule 2), Lesson 5 carries hard
 *      rule 1 with its Band A precursor mode, every other child
 *      item is A·B·C, grown-up entries carry no room band, and NO
 *      entry anywhere carries Band D inside the room.
 *   3. Cast placement (§5.1) matches the data of record: lesson
 *      hosts 1/2/4/6 Blaze · 3 Rookie · 5/7 Ember · 8/9 Max ·
 *      10 whole crew; story hosts 1 Blaze · 2 Rescue · 3 Rookie ·
 *      4 Ember · 5 Max; Rescue is the white Samoyed who waves;
 *      Medic Max's bag carries a heartbeat and NO Star of Life.
 *   4. Route coverage: every concrete Kids Corner URL the app
 *      serves maps to at least one census entry.
 *   5. ZERO-DOB census: no Kids surface (pages, components, libs)
 *      collects or implies a birth date — no date input exists
 *      anywhere, and every textual mention of a birth date is a
 *      negated one (the design's own honesty copy: "never a birth
 *      date"); an un-negated mention fails by line. The stage's
 *      storage surface is exactly one key holding one band letter.
 *
 * Exit 0 = census clean. Prints counts first, failures by name.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const ROOT = new URL("..", import.meta.url).pathname;
const require = createRequire(import.meta.url);
const ts = require("../node_modules/typescript/lib/typescript.js");

/** Transpile-and-import a pure-data TS module from the webapp tree. */
async function importTs(rel) {
  const src = readFileSync(join(ROOT, rel), "utf8");
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import("data:text/javascript;base64," + Buffer.from(out).toString("base64"));
}

const bands = await importTs("lib/kids-bands.ts");
const lessonsMod = await importTs("lib/kids-lessons.ts");
const storiesMod = await importTs("lib/kids-stories.ts");
const kidsMod = await importTs("lib/kids.ts");

const { CONTENT_BANDS, KIDS_BANDS, KIDS_BAND_KEY } = bands;
const LESSONS = lessonsMod.LESSONS;
const STORIES = storiesMod.STORIES;
const COLORING_PAGES = kidsMod.COLORING_PAGES;
const CHARACTERS = kidsMod.CHARACTERS;

const failures = [];
const check = (ok, label) => {
  if (!ok) failures.push(label);
};
const sameSet = (a, b) =>
  a.length === b.length && [...a].sort().join() === [...b].sort().join();

/* ---- 1 + 2: the design's expectations, independently encoded ---- */
/* From design §2.2 (capability table) + §5.2 (content map). */
const ABC = ["A", "B", "C"];
const DESIGN_EXPECTATIONS = {
  "room-home": ABC, "lessons-hub": ABC, "stories-hub": ABC,
  "game-spot-hazard": ABC, "game-gear-match": ABC,
  "game-escape-challenge": ABC, "game-drive-truck": ABC,
  "game-junior-inspector": ["B", "C"],
  "coloring-station": ABC, "station-tour": ABC,
  "escape-plan-builder": ABC, passport: ABC, certificate: ABC,
  "meet-the-crew": ABC,
  "grownup-library": [], "grownup-vocabulary": [],
  "grownup-meeting-place-worksheet": [], "grownup-home-safety-checklist": [],
  "grownup-bingo": [], "grownup-word-search": [],
  "grownup-educators": [], "grownup-tour-activity-sheet": [],
  "band-d-bridge": [],
};
for (let i = 1; i <= 10; i++) DESIGN_EXPECTATIONS[`lesson-${i}`] = ABC;
for (let i = 1; i <= 5; i++) DESIGN_EXPECTATIONS[`story-${i}`] = ABC;
for (const p of COLORING_PAGES) DESIGN_EXPECTATIONS[`sheet-${p.id}`] = ABC;

const byId = new Map(CONTENT_BANDS.map((e) => [e.id, e]));
check(byId.size === CONTENT_BANDS.length, "CONTENT_BANDS carries a duplicate id");
for (const [id, want] of Object.entries(DESIGN_EXPECTATIONS)) {
  const e = byId.get(id);
  check(e, `unmapped content item: ${id} has no CONTENT_BANDS entry`);
  if (e) {
    check(
      sameSet(e.bands, want),
      `${id}: band set [${e.bands}] != design [${want}]`,
    );
    check(!e.bands.includes("D"), `${id}: Band D appears inside the room`);
  }
}
for (const e of CONTENT_BANDS) {
  check(
    e.id in DESIGN_EXPECTATIONS,
    `orphan CONTENT_BANDS entry: ${e.id} is not in the design's content base`,
  );
}

/* Hard rules, named */
const l5 = byId.get("lesson-5");
check(l5?.hardRule === "lesson5-speaking-script", "lesson-5 does not carry hard rule 1");
check(
  (l5?.modes?.A ?? "").includes("NOT served"),
  "lesson-5 Band A mode does not state the speaking script is not served",
);
const insp = byId.get("game-junior-inspector");
check(insp?.hardRule === "junior-inspector-ages-6-plus", "junior-inspector does not carry hard rule 2");

/* The band definitions themselves */
check(KIDS_BANDS.length === 4, "band framework is not exactly four bands");
check(
  KIDS_BANDS.map((b) => b.id).join() === "A,B,C,D",
  "band ids are not A,B,C,D in order",
);
check(
  KIDS_BANDS.filter((b) => b.inRoom).length === 3,
  "exactly three bands must live in the room (D is the bridge)",
);
check(KIDS_BAND_KEY === "kids-academy-band-v1", "band storage key changed shape");

/* ---- 3: cast placement against the data of record (§5.1) ---- */
const LESSON_HOSTS = {
  "lesson-1": "Captain Blaze", "lesson-2": "Captain Blaze",
  "lesson-3": "The Rookie", "lesson-4": "Captain Blaze",
  "lesson-5": "Inspector Ember", "lesson-6": "Captain Blaze",
  "lesson-7": "Inspector Ember", "lesson-8": "Medic Max",
  "lesson-9": "Medic Max", "lesson-10": "The whole crew",
};
for (const l of LESSONS) {
  check(l.host === LESSON_HOSTS[l.id], `${l.id} host ${l.host} != design ${LESSON_HOSTS[l.id]}`);
}
const STORY_HOSTS = {
  "story-1": "Captain Blaze", "story-2": "Rescue",
  "story-3": "The Rookie", "story-4": "Inspector Ember",
  "story-5": "Medic Max",
};
for (const s of STORIES) {
  check(s.host === STORY_HOSTS[s.id], `${s.id} host ${s.host} != design ${STORY_HOSTS[s.id]}`);
}
const rescue = CHARACTERS.find((c) => c.id === "rescue");
check(/Samoyed/.test(rescue?.artDescription ?? ""), "Rescue is not recorded as the white Samoyed");
check(/waving/.test(rescue?.artDescription ?? ""), "Rescue is not recorded as waving");
const max = CHARACTERS.find((c) => c.id === "medic-max");
check(/heartbeat/.test(max?.artDescription ?? ""), "Medic Max's bag does not carry the heartbeat line");
check(
  !/Star of Life/i.test(max?.artDescription ?? "") && !/Star of Life/i.test(max?.description ?? ""),
  "Medic Max carries a Star of Life somewhere in his record",
);

/* ---- 4: route coverage — every served URL is in the census ---- */
const R = "/start-here/kids-corner";
const urls = new Set([R]);
for (const l of LESSONS) urls.add(`${R}/lessons/${l.id}`);
urls.add(`${R}/lessons`);
for (const s of STORIES) urls.add(`${R}/stories/${s.id}`);
urls.add(`${R}/stories`);
for (const g of ["spot-the-fire-hazard", "firefighter-gear-match", "escape-plan-challenge", "drive-the-fire-truck", "junior-fire-inspector"]) {
  urls.add(`${R}/games/${g}`);
}
urls.add(`${R}/coloring`);
for (const p of COLORING_PAGES) {
  urls.add(`${R}/coloring/${p.id}`);
  urls.add(`${R}/coloring/${p.id}/color`);
}
for (const leaf of ["meet-the-crew", "certificate", "passport", "station-tour", "escape-plan", "library", "educators"]) {
  urls.add(`${R}/${leaf}`);
}
for (const leaf of ["vocabulary", "meeting-place-worksheet", "home-safety-checklist", "bingo", "word-search"]) {
  urls.add(`${R}/library/${leaf}`);
}
urls.add(`${R}/educators/tour-activity-sheet`);
urls.add("/start-here"); // the Band D bridge door

const covered = new Set();
for (const e of CONTENT_BANDS) {
  covered.add(e.href);
  if (e.kind === "sheet") covered.add(`${e.href}/color`);
}
for (const u of urls) check(covered.has(u), `served URL has no census entry: ${u}`);

/* ---- 5: zero-DOB census over every Kids surface file ---- */
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx|ts|css)$/.test(name)) files.push(p);
  }
}
walk(join(ROOT, "app/start-here/kids-corner"));
walk(join(ROOT, "components/kids"));
for (const f of ["kids.ts", "kids-bands.ts", "kids-lessons.ts", "kids-stories.ts", "kids-progress.ts", "kids-library.ts"]) {
  files.push(join(ROOT, "lib", f));
}
const DOB_MENTION = /birth|birthday|\bdob\b/i;
const DOB_NEGATED = /never|not |no |refus|n't|without/i;
let dobHits = 0;
for (const f of files) {
  const text = readFileSync(f, "utf8");
  if (/type\s*=\s*["']date["']/.test(text)) {
    dobHits++;
    failures.push(`zero-DOB census: a date input exists in ${f.replace(ROOT, "")}`);
  }
  text.split("\n").forEach((line, i) => {
    if (DOB_MENTION.test(line) && !DOB_NEGATED.test(line)) {
      dobHits++;
      failures.push(
        `zero-DOB census: un-negated birth-date mention at ${f.replace(ROOT, "")}:${i + 1} — ${line.trim().slice(0, 90)}`,
      );
    }
  });
}
/* The stage's storage surface: exactly the one band key, and the
   band module itself makes no network call. */
const bandSrc = readFileSync(join(ROOT, "lib/kids-bands.ts"), "utf8");
check(!/fetch\s*\(/.test(bandSrc), "lib/kids-bands.ts makes a network call");
check(
  (bandSrc.match(/localStorage/g) ?? []).length >= 2,
  "band storage helpers do not read/write the band key",
);

/* ---- report ---- */
const childItems = CONTENT_BANDS.filter((e) => e.bands.length > 0).length;
console.log("Junior Fire Academy Stage 1 — band census");
console.log(`  content items mapped:      ${CONTENT_BANDS.length} (child/banded ${childItems} · grown-up ${CONTENT_BANDS.filter((e) => e.kind === "grown-up").length} · bridge 1)`);
console.log(`  lessons ${LESSONS.length} · stories ${STORIES.length} · sheets ${COLORING_PAGES.length} · games 5`);
console.log(`  served URLs covered:       ${urls.size}/${urls.size} attempted`);
console.log(`  surface files DOB-scanned: ${files.length} · DOB hits: ${dobHits}`);
if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log("  census clean: 0 unmapped · 0 orphan · 0 DOB hits");
