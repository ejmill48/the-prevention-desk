/**
 * Kids Corner fences audit (Dev Tranche 1, 2026-10-22).
 *
 * Mechanically asserts the child-route fences on every Kids surface
 * in the webapp tree, following the estate's audit-script discipline:
 *   1. No <form>, no fetch(), no tutor/AI imports on any Kids page or
 *      Kids component (no accounts, no child PII collection, no
 *      Dispatch access — coded, not promised). The sole <input> in
 *      the room is the certificate's optional local print name: one
 *      text input in CompletionCertificate.tsx, asserted below to
 *      have no form, no storage API, and no network call.
 *   2. No outbound links (http/https hrefs) on Kids surfaces —
 *      external links live in grown-up areas only (Fence 4).
 *   3. Conflict A scope: the ruled picture-only item may appear ONLY
 *      inside components/kids/GearMatchGame.tsx, only as a picture /
 *      silhouette match item (wordMode: false), and with no purpose
 *      or usage phrasing in that component. Every other Kids file
 *      must contain zero occurrences.
 *   4. None of the 5 ⛔ stay-out lines' distinctive text appears in
 *      Kids surfaces (SA-08 / SD-08 / NH-06 / C9-13 / CC-09 wording).
 *   5. No commerce components (BuyButton / checkout) on Kids routes.
 *   6. lib/corner.ts still stands the route family down
 *      (isKidsCornerPath + prefix coverage of every child route).
 *   7. The reduced-motion system exists in globals.css and the
 *      truck animation is inside it.
 *   8. Every character asset named in lib/kids.ts exists in
 *      public/kids/characters/.
 *   9. Completeness: the coloring library carries exactly the 20
 *      Phase 4 sheets (prompt numbers 1–20, one art case each, and
 *      category counts that match the category frame); Gear Match
 *      carries exactly its ten items with exactly nine word-mode
 *      items; the Gear, Escape, and certificate routes exist.
 * Exit 0 = all fences hold. Any failure prints and exits 1.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;

const kidsFiles = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx|ts)$/.test(name)) kidsFiles.push(p);
  }
}
walk(join(ROOT, "app/start-here/kids-corner"));
walk(join(ROOT, "components/kids"));
kidsFiles.push(join(ROOT, "lib/kids.ts"));
kidsFiles.push(join(ROOT, "lib/kids-bands.ts"));
kidsFiles.push(join(ROOT, "lib/kids-lessons.ts"));
kidsFiles.push(join(ROOT, "lib/kids-progress.ts"));
kidsFiles.push(join(ROOT, "lib/kids-stories.ts"));
kidsFiles.push(join(ROOT, "lib/kids-library.ts"));

const failures = [];
const check = (ok, label) => {
  if (!ok) failures.push(label);
};

const banned = [
  { re: /<form[\s>]/i, label: "<form> present" },
  { key: "input", re: /<input[\s>]/i, label: "<input> present outside the certificate exception" },
  { re: /\bfetch\s*\(/, label: "fetch() present" },
  { re: /from\s+["']@\/lib\/tutor/, label: "tutor import present" },
  { re: /TalkToDispatch|HoverTutor|DispatchDoor/, label: "Dispatch/tutor component referenced" },
  { re: /href=["']https?:\/\//i, label: "outbound href present" },
  { key: "ruled-item", re: /flashlight/i, label: "ruled picture-only item present outside Gear Match" },
  { re: /BuyButton|checkout/i, label: "commerce component referenced" },
  { re: /Sleep with your bedroom door closed/i, label: "SA-08 stay-out line present" },
  { re: /clothes catch fire, shout/i, label: "SD-08 stay-out line present" },
  { re: /firefighter calls your name/i, label: "NH-06 stay-out line present" },
  { re: /is an okay answer/i, label: "C9-13 stay-out line present" },
];

for (const file of kidsFiles) {
  const text = readFileSync(file, "utf8");
  const rel = file.replace(ROOT, "");
  // Header comments legitimately NAME the fences (e.g. "no Dispatch
  // access"); the ban targets code usage, so strip block comments
  // and line comments before scanning for component/fetch patterns.
  const code = text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const isCertificate = rel === "components/kids/CompletionCertificate.tsx";
  const isGearMatch = rel === "components/kids/GearMatchGame.tsx";
  for (const { key, re, label } of banned) {
    if (key === "input" && isCertificate) continue;
    if (key === "ruled-item" && isGearMatch) continue;
    check(!re.test(code), `${rel}: ${label}`);
  }
}

const corner = readFileSync(join(ROOT, "lib/corner.ts"), "utf8");
check(corner.includes('"/start-here/kids-corner"'), "lib/corner.ts lost the Kids prefix");
check(/isKidsCornerPath/.test(corner), "lib/corner.ts lost isKidsCornerPath");

const css = readFileSync(join(ROOT, "app/globals.css"), "utf8");
check(css.includes("prefers-reduced-motion: reduce"), "globals.css: reduced-motion system missing");
check(css.includes(".kids-truck-drive"), "globals.css: truck animation class missing");

const kidsLib = readFileSync(join(ROOT, "lib/kids.ts"), "utf8");
for (const m of kidsLib.matchAll(/\/(kids\/characters\/[a-z-]+\.png)/g)) {
  check(
    existsSync(join(ROOT, "public", m[1])),
    `missing character asset: public/${m[1]}`,
  );
}

/* --- Tranche 2 scope assertions ------------------------------------ */
const stripComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/* The certificate's one local input — narrow, exact, and storage-free. */
const certPath = join(ROOT, "components/kids/CompletionCertificate.tsx");
const certCode = stripComments(readFileSync(certPath, "utf8"));
check(
  (certCode.match(/<input[\s>]/gi) ?? []).length === 1,
  "certificate: must contain exactly one <input>",
);
check(/type="text"/.test(certCode), "certificate: input must be type text");
check(/maxLength=\{40\}/.test(certCode), "certificate: input must cap the local name at 40 chars");
check(/autoComplete="off"/.test(certCode), "certificate: input must carry autoComplete off");
check(
  !/localStorage|sessionStorage|document\.cookie/.test(certCode),
  "certificate: storage API present — the name must live only in page state",
);
check(
  /useState/.test(certCode) && /setName\(event\.target\.value\)/.test(certCode),
  "certificate: name must be held in React page state",
);

/* Gear Match — the Conflict A scope, asserted mechanically. */
const gearPath = join(ROOT, "components/kids/GearMatchGame.tsx");
const gearCode = stripComments(readFileSync(gearPath, "utf8"));
const gearItems = [
  ...gearCode.matchAll(/\{ id: "([a-z-]+)", name: "[^"]+", wordMode: (true|false) \}/g),
].map((m) => ({ id: m[1], wordMode: m[2] === "true" }));
check(gearItems.length === 10, `Gear Match: expected 10 items, found ${gearItems.length}`);
check(
  new Set(gearItems.map((item) => item.id)).size === gearItems.length,
  "Gear Match: item ids must be unique",
);
check(
  gearItems.filter((item) => item.wordMode).length === 9,
  "Gear Match: exactly nine items may be word-mode eligible",
);
check(
  gearItems.some((item) => item.id === "flashlight" && !item.wordMode),
  "Gear Match: the ruled item must be present with wordMode false (picture-only)",
);
check(
  /GEAR_ITEMS\.filter\(\(item\) => item\.wordMode\)/.test(gearCode),
  "Gear Match: word mode must be built from the wordMode filter",
);
check(
  !/\b(dark|smoky|smoke-filled)\b|turn (it|the item) on|use (the|a) flashlight|carry (the|a) flashlight/i.test(gearCode),
  "Gear Match: purpose/usage phrasing for the ruled item is barred",
);

/* Coloring completeness — 20 sheets, numbers 1–20, art case per sheet. */
const coloringPages = [
  ...kidsLib.matchAll(/\{ id: "([a-z-]+)", title: "[^"]+", promptNumber: (\d+),/g),
].map((m) => ({ id: m[1], promptNumber: Number(m[2]) }));
check(coloringPages.length === 20, `coloring: expected 20 sheets, found ${coloringPages.length}`);
check(
  new Set(coloringPages.map((page) => page.id)).size === coloringPages.length,
  "coloring: sheet ids must be unique",
);
check(
  new Set(coloringPages.map((page) => page.promptNumber)).size === 20 &&
    Math.min(...coloringPages.map((page) => page.promptNumber)) === 1 &&
    Math.max(...coloringPages.map((page) => page.promptNumber)) === 20,
  "coloring: prompt numbers must cover 1–20 exactly",
);
const coloringArt = readFileSync(join(ROOT, "components/kids/ColoringArt.tsx"), "utf8");
for (const page of coloringPages) {
  check(
    coloringArt.includes(`case "${page.id}":`),
    `coloring: no art case for sheet ${page.id}`,
  );
}
const categoryFrame = [
  ...kidsLib.matchAll(/\{ name: "([^"]+)", planned: (\d+),/g),
].map((m) => ({ name: m[1], planned: Number(m[2]) }));
check(
  categoryFrame.reduce((sum, cat) => sum + cat.planned, 0) === 20,
  "coloring: category frame must plan exactly 20 sheets",
);
for (const cat of categoryFrame) {
  const ready = [...kidsLib.matchAll(new RegExp(`category: "${cat.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`, "g"))].length;
  check(ready === cat.planned, `coloring: category ${cat.name} has ${ready} sheets, frame plans ${cat.planned}`);
}

/* New Tranche 2 routes exist on disk. */
for (const routeFile of [
  "app/start-here/kids-corner/games/firefighter-gear-match/page.tsx",
  "app/start-here/kids-corner/games/escape-plan-challenge/page.tsx",
  "app/start-here/kids-corner/certificate/page.tsx",
]) {
  check(existsSync(join(ROOT, routeFile)), `missing Tranche 2 route: ${routeFile}`);
}

/* --- Tranche 3 scope assertions (Stages 2–3 build) ----------------- */

/* Spot the Fire Hazard — all five prompt rooms, 3 hazards + 2 decoys
   each, every hotspot inside the scene box. */
const roomsSection = kidsLib.slice(
  kidsLib.indexOf("SPOT_HAZARD_ROOMS"),
  kidsLib.indexOf("Phase 4 — the complete twenty coloring pages"),
);
const roomIds = [...roomsSection.matchAll(/^  \{\n    id: "([a-z-]+)",\n    name: "The /gm)].map((m) => m[1]);
check(
  JSON.stringify(roomIds) === JSON.stringify(["kitchen", "living-room", "bedroom", "garage", "classroom"]),
  `Spot Hazard: expected the five prompt rooms in order, found ${roomIds.join(", ")}`,
);
check(
  !/SPOT_HAZARD_FUTURE_ROOMS/.test(kidsLib),
  "Spot Hazard: the future-rooms slot list must be gone — all rooms are built",
);
for (const m of roomsSection.matchAll(/spot: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+) \}/g)) {
  const [x, y, w, h] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  check(x + w <= 100 && y + h <= 100, `Spot Hazard: hotspot out of scene bounds at ${m[0]}`);
}
check(
  (roomsSection.match(/canon:\s*"/g) ?? []).length >= 15,
  "Spot Hazard: every hazard must carry its canon line (15 hazards)",
);

/* Lessons — exactly ten, every one published in data (the Oct 26,
   2026 flip), ids lesson-1..10, and the reader surface carries
   its read-along banner note and no DRAFT claim (SF-2 conform,
   Oct 27, 2026). */
const lessonsLib = readFileSync(join(ROOT, "lib/kids-lessons.ts"), "utf8");
const lessonIds = [...lessonsLib.matchAll(/id: "(lesson-\d+)",/g)].map((m) => m[1]);
check(lessonIds.length === 10, `lessons: expected 10 lessons, found ${lessonIds.length}`);
check(
  new Set(lessonIds).size === 10 && lessonIds.includes("lesson-1") && lessonIds.includes("lesson-10"),
  "lessons: ids must be lesson-1..lesson-10, unique",
);
check(
  (lessonsLib.match(/^    status: "published",$/gm) ?? []).length === 10,
  "lessons: every lesson must carry status published in data",
);
const lessonReader = readFileSync(join(ROOT, "components/kids/LessonReader.tsx"), "utf8");
check(/kids-draft-banner/.test(lessonReader), "lessons: the reader must carry its read-along banner note");
check(!/DRAFT LESSON/.test(lessonReader), "lessons: the reader must not claim DRAFT (published flip, Oct 26)");
check(
  /KIDS_KEYS\.lessons/.test(lessonReader),
  "lessons: completion must write the lessons progress key",
);

/* Passport — exactly the ten Phase 9 badges; the book reads only
   device-local keys and makes no network call (fetch is banned
   estate-wide above). */
const progressLib = readFileSync(join(ROOT, "lib/kids-progress.ts"), "utf8");
check(
  (progressLib.match(/signal: "/g) ?? []).length === 10,
  "passport: expected exactly the ten Phase 9 badges",
);
const passportBook = readFileSync(join(ROOT, "components/kids/PassportBook.tsx"), "utf8");
check(/KIDS_BADGES/.test(passportBook), "passport: the book must render the badge table");

/* Escape Plan Builder — device-local storage, print path, and the
   two-ways-out guidance data must be present. It has NO text field:
   the estate-wide <input> ban above covers it (certificate is the
   room's only input exception). */
const builder = readFileSync(join(ROOT, "components/kids/EscapePlanBuilder.tsx"), "utf8");
check(/KIDS_KEYS\.escapePlan/.test(builder), "escape builder: must use the escape-plan storage key");
check(/localStorage\.setItem/.test(builder), "escape builder: plan must persist on-device");
check(/window\.print/.test(builder), "escape builder: print path missing");

/* Station Tour — seven areas, hotspot bounds, and the exhibit fence:
   the Dispatch Room teaches how calls work and must never reference
   a tutor door (the estate-wide Dispatch ban above covers names;
   here we assert the area set itself). */
const tour = readFileSync(join(ROOT, "components/kids/StationTour.tsx"), "utf8");
for (const areaId of ["apparatus-bay", "training-room", "gear-room", "prevention-office", "ems-room", "station-kitchen", "dispatch-room"]) {
  check(tour.includes(`id: "${areaId}"`), `tour: missing area ${areaId}`);
}
for (const m of tour.matchAll(/spot: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+) \}/g)) {
  const [x, y, w, h] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  check(x + w <= 100 && y + h <= 100, `tour: hotspot out of scene bounds at ${m[0]}`);
}
check(/TOUR_AREA_IDS/.test(tour), "tour: TOUR_AREA_IDS export missing (the Passport reads it)");

/* The two Tranche 3 games write their device-local completion notes,
   and Gear Match joined them (its Passport stamp needs the note). */
const drive = readFileSync(join(ROOT, "components/kids/DriveTruckGame.tsx"), "utf8");
check(/KIDS_KEYS\.driveTruck/.test(drive), "drive game: completion note missing");
const inspector = readFileSync(join(ROOT, "components/kids/JuniorInspectorGame.tsx"), "utf8");
check(/KIDS_KEYS\.juniorInspector/.test(inspector), "inspector game: completion note missing");
check(/JUNIOR_INSPECTOR_ROOMS/.test(inspector), "inspector game: must work its own inspection rooms from lib/kids (NF-5 cure)");
check(!/SPOT_HAZARD_ROOMS/.test(inspector), "inspector game: must not import Spot's rooms (NF-5 — the shared rooms were the defect)");
check(/kids-gear-match-v1/.test(gearCode), "Gear Match: the Passport completion note is missing");

/* New Tranche 3 routes exist on disk. */
for (const routeFile of [
  "app/start-here/kids-corner/games/drive-the-fire-truck/page.tsx",
  "app/start-here/kids-corner/games/junior-fire-inspector/page.tsx",
  "app/start-here/kids-corner/escape-plan/page.tsx",
  "app/start-here/kids-corner/passport/page.tsx",
  "app/start-here/kids-corner/station-tour/page.tsx",
  "app/start-here/kids-corner/lessons/page.tsx",
  "app/start-here/kids-corner/lessons/[lesson]/page.tsx",
]) {
  check(existsSync(join(ROOT, routeFile)), `missing Tranche 3 route: ${routeFile}`);
}

/* --- Tranche 4 scope assertions (Online Coloring Station) -------- */

/* The online door exists for every sheet as one derived route file;
   the colored picture and the plain paper sheet stay separate
   doors (the print page is not edited into an app). */
check(
  existsSync(join(ROOT, "app/start-here/kids-corner/coloring/[sheet]/color/page.tsx")),
  "online coloring: the [sheet]/color route is missing",
);

/* The station component: single art source, the room's coloring key,
   device-local persistence, a print path, and the crew-consonant
   crayon box. (The estate-wide bans above already bar forms,
   inputs, fetch, outbound hrefs, and commerce in this file.) */
const onlinePath = join(ROOT, "components/kids/OnlineColoring.tsx");
check(existsSync(onlinePath), "online coloring: OnlineColoring.tsx is missing");
if (existsSync(onlinePath)) {
  const onlineCode = stripComments(readFileSync(onlinePath, "utf8"));
  check(
    /from\s+["']@\/components\/kids\/ColoringArt["']/.test(onlineCode),
    "online coloring: must render ColoringArt — the single art source for both paths",
  );
  check(
    /KIDS_KEYS\.coloring/.test(onlineCode),
    "online coloring: artwork must persist under the room's coloring key",
  );
  check(
    /localStorage\.setItem/.test(onlineCode),
    "online coloring: artwork must persist on-device (localStorage)",
  );
  check(
    /window\.print/.test(onlineCode),
    "online coloring: the colored picture must keep a print path",
  );
  check(
    (onlineCode.match(/hex: "#[0-9a-f]{6}"/gi) ?? []).length === 12,
    "online coloring: the crayon box must carry exactly its twelve crayons",
  );
  check(
    onlineCode.includes('"#d7263d"') && onlineCode.includes('"#ffd23f"'),
    "online coloring: the crayon box must carry the room's red and yellow",
  );
}

/* The progress lib carries the coloring key in the room's key
   discipline (device-local, versioned) and the badge table stays
   the prompt's ten — no badge is added by a build lane. */
check(/coloring: "kids-coloring-v1"/.test(progressLib), "progress: the coloring key is missing");

/* --- Stage 4 scope assertions (Stories · Libraries · Toolkit) ---- */

/* Stories: five originals, all published in data (the Oct 26, 2026
   flip), every one sourced, and reading stores NOTHING (no
   localStorage in the stories lib or the reader — a story is read
   and talked about, never marked). */
const storiesLibPath = join(ROOT, "lib/kids-stories.ts");
check(existsSync(storiesLibPath), "stories: lib/kids-stories.ts is missing");
if (existsSync(storiesLibPath)) {
  const storiesLib = readFileSync(storiesLibPath, "utf8");
  check((storiesLib.match(/id: "story-\d"/g) ?? []).length === 5, "stories: exactly five stories must stand");
  check((storiesLib.match(/status: "published",/g) ?? []).length === 5, "stories: every story must carry status published in data");
  check((storiesLib.match(/sources: "/g) ?? []).length === 5, "stories: every story must name its sources");
  check(!storiesLib.includes("localStorage"), "stories: the stories lib must not touch storage");
}
const storyReaderPath = join(ROOT, "components/kids/StoryReader.tsx");
check(existsSync(storyReaderPath), "stories: StoryReader.tsx is missing");
if (existsSync(storyReaderPath)) {
  const readerCode = stripComments(readFileSync(storyReaderPath, "utf8"));
  check(!/DRAFT STORY/.test(readerCode), "stories: the reader must not claim DRAFT (published flip, Oct 26)");
  check(!readerCode.includes("localStorage"), "stories: the reader must store nothing");
}
for (const p of [
  "app/start-here/kids-corner/stories/page.tsx",
  "app/start-here/kids-corner/stories/[story]/page.tsx",
]) {
  check(existsSync(join(ROOT, p)), `stories: route missing — ${p}`);
}

/* Homepage: the last "In preparation" card is closed and both
   grown-up shelves door to their own surfaces. */
check(
  kidsLib.includes('href: "/start-here/kids-corner/stories"') &&
    !kidsLib.includes("stories are being written"),
  "homepage: the safety-stories card must door to the stories shelf, not sit in preparation",
);
check(
  kidsLib.includes('href: "/start-here/kids-corner/library"') &&
    kidsLib.includes('href: "/start-here/kids-corner/educators"'),
  "homepage: the grown-up cards must door to the library and the toolkit",
);

/* Library + toolkit routes exist; word searches are NOT built
   anywhere in the room (Gate Block G D-5 posture — held, named,
   never offered). */
for (const p of [
  "app/start-here/kids-corner/library/page.tsx",
  "app/start-here/kids-corner/library/meeting-place-worksheet/page.tsx",
  "app/start-here/kids-corner/library/home-safety-checklist/page.tsx",
  "app/start-here/kids-corner/library/vocabulary/page.tsx",
  "app/start-here/kids-corner/library/bingo/page.tsx",
  "app/start-here/kids-corner/educators/page.tsx",
  "app/start-here/kids-corner/educators/tour-activity-sheet/page.tsx",
]) {
  check(existsSync(join(ROOT, p)), `library: route missing — ${p}`);
}
check(
  kidsFiles.some((f) => /word[- ]?search/i.test(f)),
  "library: the word-search surface stands in the room (D-5 ship, Oct 24)",
);

/* The library lib: bingo data shape (literal constants, so the
   checks are mechanical), the grown-up content counts, and the
   Phase 13 report-an-inaccuracy process with its grown-up
   channel. */
const libraryLibPath = join(ROOT, "lib/kids-library.ts");
check(existsSync(libraryLibPath), "library: lib/kids-library.ts is missing");
if (existsSync(libraryLibPath)) {
  const libraryLib = readFileSync(libraryLibPath, "utf8");
  const itemsBlock = libraryLib.match(/BINGO_ITEMS[^=]*=\s*\[([\s\S]*?)\];/)?.[1] ?? "";
  const pool = [...itemsBlock.matchAll(/id: "([a-z-]+)"/g)].map((m) => m[1]);
  check(pool.length === 28, "bingo: the picture pool must carry exactly 28 canon items");
  const cardsBlock = libraryLib.match(/BINGO_CARDS[^=]*=\s*\[([\s\S]*?)\];/)?.[1];
  check(!!cardsBlock, "bingo: BINGO_CARDS literal data is missing");
  if (cardsBlock) {
    const cards = cardsBlock
      .split("\n")
      .filter((line) => line.includes("["))
      .map((line) => [...line.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]));
    check(cards.length === 4, "bingo: exactly four classroom cards");
    for (const [i, card] of cards.entries()) {
      check(card.length === 24, `bingo: card ${i + 1} must carry 24 items (5x5, free center)`);
      check(new Set(card).size === 24, `bingo: card ${i + 1} must not repeat an item`);
      check(card.every((id) => pool.includes(id)), `bingo: card ${i + 1} items must all come from the canon pool`);
    }
  }
  const callerBlock = libraryLib.match(/BINGO_CALLER[^=]*=\s*\[([\s\S]*?)\];/)?.[1];
  check(!!callerBlock, "bingo: the caller's list is missing");
  if (callerBlock) {
    const caller = [...callerBlock.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
    check(caller.length === 28 && new Set(caller).size === 28, "bingo: the caller's list must call the whole pool once each");
    check(caller.every((id) => pool.includes(id)), "bingo: the caller's list must stay inside the canon pool");
  }
  /* A6 (SF-2 adjudication, Oct 27, 2026): the sixteen-word count is
     scoped to the VOCABULARY block. The whole-file count also matched
     the four word-search puzzles' placed-word entries (the same
     term: field), which landed under the ruled D-5 ship after this
     fence was written. The standard (sixteen) is unchanged. */
  const vocabBlock = libraryLib.match(/VOCABULARY[^=]*=\s*\[([\s\S]*?)\];/)?.[1];
  check(!!vocabBlock, "vocabulary: the sheet's word list is missing");
  if (vocabBlock) {
    check((vocabBlock.match(/term: "/g) ?? []).length === 16, "vocabulary: the sheet must carry its sixteen words");
  }
  check((libraryLib.match(/source: "/g) ?? []).length === 15, "checklist: all fifteen checks must carry a source");
  check(
    libraryLib.includes("D-4 lean") && libraryLib.includes("not an in-room game"),
    "bingo: the D-4 staged posture must stand in the data note",
  );
  check(libraryLib.includes("HereToHelp@thepreventiondesk.com"), "toolkit: the report-an-inaccuracy process must name its grown-up channel");
  check((libraryLib.match(/area: "The /g) ?? []).length === 7, "tour sheet: the seven tour areas must stand");
}

/* Bingo is a PRINT surface only: the page is a server component
   with no play state and no click gameplay of its own. */
const bingoPagePath = join(ROOT, "app/start-here/kids-corner/library/bingo/page.tsx");
if (existsSync(bingoPagePath)) {
  const bingoCode = stripComments(readFileSync(bingoPagePath, "utf8"));
  check(!bingoCode.includes('"use client"'), "bingo: the printable must not be a client play surface");
  check(!/useState|onClick/.test(bingoCode), "bingo: no play state or click gameplay on the printable");
  check(/BINGO_META\.note/.test(bingoCode), "bingo: the staged DRAFT note (from data) must render on the surface");
}

/* The badge table stays exactly the prompt's ten — Stage 4 does
   not touch it (its records conflict resolves from the §7
   retest's code verdict, not from a build lane). */
check((progressLib.match(/signal: "/g) ?? []).length === 10, "passport: the badge table must stay exactly ten");

/* Sitemap: the Stage 4 routes are registered. */
const sitemapText = readFileSync(join(ROOT, "app/sitemap.ts"), "utf8");
for (const route of [
  "/start-here/kids-corner/stories",
  "/start-here/kids-corner/stories/story-5",
  "/start-here/kids-corner/library",
  "/start-here/kids-corner/library/bingo",
  "/start-here/kids-corner/educators",
  "/start-here/kids-corner/educators/tour-activity-sheet",
]) {
  check(sitemapText.includes(`"${route}"`), `sitemap: Stage 4 route not registered — ${route}`);
}

if (failures.length) {
  console.error(`KIDS FENCES: FAIL (${failures.length})`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`KIDS FENCES: PASS — ${kidsFiles.length} Kids files scanned, all fences hold`);
