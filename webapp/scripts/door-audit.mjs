/**
 * "Read the Door" (forcible entry, NFPA 1010 §6.3.4) — build audit
 * (feasibility limb §4.1/§6 step 5; QA fence §4 door-truth, §8 step 5).
 *
 * Method — exercise the SHIPPED pure machinery (lib/door-data.ts +
 * lib/door-core.ts) and the chassis seams (lib/lab-lookup.ts,
 * lib/scenario-telemetry.ts) exactly as the player plays them:
 *  1. Registration + access: slug resolves as kind "door", PLUS/ff1;
 *     locked refused; PLUS + ff1-system admitted; other-pathway
 *     owner refused; the proxy slug guard knows the slug.
 *  2. Key derivation + read scoring: the read key is a pure
 *     function of the documented configuration; every fixture's
 *     keyed read scores clean; can't-tell scores HIT where the
 *     render withholds the security and MISSED where it shows it;
 *     a definite wrong answer scores READ WRONG (all three coverage
 *     classes, QA §5).
 *  3. Call scoring: exactly one method reads "works" per fixture
 *     (the keyed one); the keyed call (method + tool set + first
 *     move) scores on-key; verdicts come from the scene's own table.
 *  4. Trap provenance (QA §4 check 2): exactly one named trap per
 *     fixture, and the trap exists in the door's configuration
 *     record — never only in the reveal.
 *  5. Anatomy: the fixture diagram's members carry the anatomy of
 *     record (fork two-prong · horn thick/round/tapered · ADZ, a
 *     trapezoidal wedge — no member named pick or blade); every
 *     item's key resolves and re-proves against the scorer.
 *  6. Gate + fence posture: the gate stands OPEN as data; the
 *     authored set is empty behind it; the fence sentence stands
 *     verbatim in the data and the player; the FE-2 SLOT stands
 *     FILLED with Eric's adopted sentence (Option 3 (Firmest),
 *     verbatim), printing exactly at its two ruled seats (beside
 *     the fence at each) and as a literal nowhere else; the
 *     player serves fixtures while the gate stands open.
 *
 * Usage: node scripts/door-audit.mjs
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
const staged = loadTs(join(webapp, "lib/tic-data-step6-staged.ts"), () => ({}));
const ticData = loadTs(join(webapp, "lib/tic-data.ts"), (id) =>
  id === "./tic-data-step6-staged" ? staged : {});
const doorData = loadTs(join(webapp, "lib/door-data.ts"), () => ({}));
const smokeStaged = loadTs(join(webapp, "lib/smoke-data-step5-staged.ts"), () => ({}));
const smokeData = loadTs(join(webapp, "lib/smoke-data.ts"), (id) =>
  id === "./smoke-data-step5-staged" ? smokeStaged : {});
const doorCore = loadTs(join(webapp, "lib/door-core.ts"), () => ({}));
const b1 = loadTs(join(webapp, "lib/mayday-batch1.ts"), (id) => (id === "./lab-core" ? loadTs(join(webapp, "lib/lab-core.ts"), () => ({})) : {}));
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
  id === "./lab-data" ? data : id === "./mayday-batch1" ? b1 : id === "./tic-data" ? ticData : id === "./door-data" ? doorData : id === "./smoke-data" ? smokeData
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

const { DOOR_SET, DOOR_FENCE, DOOR_TOOL_SETS, DOOR_FIRST_MOVES, FE2_SLOT } = doorData;
const { doorReadKey, doorReadScore, doorCallScore, doorAnatomyScore, classifyRead, DOOR_EMPTY_STAT } = doorCore;
const fx = DOOR_SET.fixtures.scenes;
const byId = (id) => fx.find((s) => s.id === id);
const keyedRead = (s) => doorReadKey(s.config);

/* ---------------- 1 · Registration + access ----------------------- */
section("Registration + access seam");
const found = lookup.findActivity("read-the-door");
check("slug resolves", !!found && found.kind === "door");
check("tier/pathway of record", found.tier === "plus" && found.pathway === "ff1", `${found.tier}/${found.pathway}`);
check("card exists exactly once", lookup.LAB_CARDS.filter((c) => c.id === "read-the-door").length === 1);
check("activityCopy carries brief/pairline", lookup.activityCopy(found).blurb === DOOR_SET.brief && lookup.activityCopy(found).pairline === DOOR_SET.pairline);
const signedOut = { user: null, isPlus: false, canSystem: () => false };
const plus = { user: { id: "x" }, isPlus: true, canSystem: () => false };
const row = (productSlug) => ({ productSlug, startsAt: "2026-01-01T00:00:00.000Z", expiresAt: null });
const ff1Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff1", entitlements: [row("ff1-system")] };
const ff2Owner = { user: { id: "x" }, isPlus: false, canSystem: (p) => p === "ff2" };
const aaOnly = { user: { id: "x" }, isPlus: false, canSystem: () => true, entitlements: [row("all-access")] };
const moduleOwner = { user: { id: "x" }, isPlus: false, canSystem: () => false, entitlements: [row("read-the-door")] };
check("locked account refused (zero-data gate)", lookup.labAllowed(found, signedOut) === false);
check("PLUS admitted", lookup.labAllowed(found, plus) === true);
check("ff1 system owner admitted (pathway scope)", lookup.labAllowed(found, ff1Owner) === true);
check("ff2-only owner refused", lookup.labAllowed(found, ff2Owner) === false);
check("All-Access-only refused (the Nov 1, 2026 fence — family boundary)", lookup.labAllowed(found, aaOnly) === false);
check("module owner admitted on its own row", lookup.labAllowed(found, moduleOwner) === true);
const rvSrc = readFileSync(join(webapp, "lib/route-validity.ts"), "utf8");
check("proxy slug guard knows the slug (route-validity sync — the soft-404 cure's list)",
  /LAB_ACTIVITY_IDS[\s\S]*?"read-the-door"/.test(rvSrc));
const door = telemetry.scenarioDoor("read-the-door");
check("scenarioDoor registry entry exists (family doors, PLUS)", !!door && door.family === "doors" && door.tier === "plus");
const pageSrc = readFileSync(join(webapp, "app/lab/[activity]/page.tsx"), "utf8");
check("activity page dispatches the door kind through the server gate",
  pageSrc.includes('found.kind === "door"') && pageSrc.includes("ReadTheDoor") && pageSrc.includes("labAllowed"));

/* ---------------- 2 · Key derivation + read scoring --------------- */
section("Read key derivation + the three coverage classes");
check("key derivation: readable security keys its value; withheld security keys can't-tell",
  fx.every((s) => {
    const k = doorReadKey(s.config);
    return k.swing === s.config.swing && k.material === s.config.material && k.lock === s.config.lock &&
      k.security === (s.config.securityReadable ? s.config.security : "cant-tell");
  }));
check("every fixture's keyed read scores clean (4/4 hits)",
  fx.every((s) => { const r = doorReadScore(s, keyedRead(s)); return r.clean && r.hits === 4 && r.total === 4; }));
const d3 = byId("door-fx-d3");
check("can't-tell on the HIDDEN drop bar scores HIT (the honest answer)",
  doorReadScore(d3, { ...keyedRead(d3), security: "cant-tell" }).rows.find((r) => r.attribute === "security").cls === "hit");
check("naming the hidden bar anyway scores READ WRONG (a claim the render never gave)",
  doorReadScore(d3, { ...keyedRead(d3), security: "drop-bar" }).rows.find((r) => r.attribute === "security").cls === "read-wrong");
const d2 = byId("door-fx-d2");
check("can't-tell on the READABLE carriage bolts scores MISSED (the cue stood unread)",
  doorReadScore(d2, { ...keyedRead(d2), security: "cant-tell" }).rows.find((r) => r.attribute === "security").cls === "missed");
const d1 = byId("door-fx-d1");
check("a wrong swing scores READ WRONG; a clean read on the plain door is 4/4",
  doorReadScore(d1, { ...keyedRead(d1), swing: "outward" }).rows.find((r) => r.attribute === "swing").cls === "read-wrong" &&
  doorReadScore(d1, keyedRead(d1)).clean === true);
check("classifyRead truth table (hit · missed · read-wrong)",
  classifyRead("wood", "wood") === "hit" && classifyRead("wood", "cant-tell") === "missed" && classifyRead("wood", "metal") === "read-wrong");

/* ---------------- 3 · Call scoring -------------------------------- */
section("Call scoring — verdicts from the scene's own table");
check("call tables complete: all three methods carry a verdict + note on every fixture",
  fx.every((s) => ["conventional", "through-the-lock", "other-named"].every((m) => s.callReads[m] && s.callReads[m].verdict && s.callReads[m].note)));
check("exactly one method reads WORKS per fixture, and it is the keyed method",
  fx.every((s) => {
    const works = Object.entries(s.callReads).filter(([, r]) => r.verdict === "works").map(([m]) => m);
    return works.length === 1 && works[0] === s.keyedCall.method;
  }));
check("every fixture's keyed call scores on-key with verdict works",
  fx.every((s) => { const r = doorCallScore(s, s.keyedCall); return r.onKey && r.verdict === "works"; }));
check("the storefront trap bites: through-the-lock on the barred door scores FAILS",
  doorCallScore(d3, { method: "through-the-lock", toolSet: d3.keyedCall.toolSet, firstMove: 1 }).verdict === "fails");
check("off-key tool set / first move flip onKey without touching the method verdict",
  (() => { const r = doorCallScore(d1, { method: "conventional", toolSet: "Rotary saw", firstMove: 4 }); return r.verdict === "works" && r.onKey === false && r.toolSetOnKey === false && r.firstMoveOnKey === false; })());
check("the call surface is decisions, not techniques (6 named first moves · 5 tool sets)",
  DOOR_FIRST_MOVES.length === 6 && DOOR_TOOL_SETS.length === 5);

/* ---------------- 4 · Trap provenance ----------------------------- */
section("Trap provenance — the trap exists in the record (QA §4 check 2)");
check("exactly one named trap + note per fixture",
  fx.every((s) => typeof s.trap === "string" && s.trap.length > 0 && typeof s.trapNote === "string" && s.trapNote.length > 0));
check("each fixture's trap feature stands in its configuration record",
  d1.config.swing === "inward" && d1.config.security === "none" &&
  d2.config.security === "carriage-bolts" && d2.config.securityReadable === true &&
  d3.config.security === "drop-bar" && d3.config.securityReadable === false &&
  byId("door-fx-d4").config.security === "security-screen" && byId("door-fx-d4").config.securityReadable === true);

/* ---------------- 5 · Anatomy ------------------------------------- */
section("Name the Irons — Eric's anatomy of record (ruled Oct 31, 2026, 13:49 PDT)");
const aScenes = DOOR_SET.fixtures.anatomyScenes;
const aItems = DOOR_SET.fixtures.anatomyItems;
const halligan = aScenes.find((s) => s.tool === "halligan");
const member = (id) => halligan.members.find((m) => m.id === id);
/* THE LABEL SET OF RECORD, verbatim from the ruling: Shaft · Pick ·
 * Adz · Crotch of the Forks · Set Line · Fork shoulder · Gap Line ·
 * Gap in the Forks ("The pictures I sent is what we use"). */
const ERIC_LABELS = ["Shaft", "Pick", "Adz", "Crotch of the Forks", "Set Line", "Fork shoulder", "Gap Line", "Gap in the Forks"];
check("the diagram seats exactly Eric's eight labels, verbatim",
  halligan.members.length === 8 && ERIC_LABELS.every((n) => halligan.members.some((m) => m.name === n)),
  halligan.members.map((m) => m.name).join(" · "));
check("the Pick and the Adz stand under Eric's names (no H-2a residue in the seats)",
  !!member("pick") && !!member("adz") && !member("horn") && !member("adze") && !member("collar"));
check("CENSUS: the retired word as an anatomy label reads ZERO across the build's scope",
  ["lib/door-data.ts", "lib/door-core.ts", "components/DoorScene.tsx", "components/ReadTheDoor.tsx"]
    .every((f) => !/\bhorn\b/i.test(readFileSync(join(webapp, f), "utf8"))));
check("the renderer's furniture prints the label set of record",
  readFileSync(join(webapp, "components/DoorScene.tsx"), "utf8").includes("Crotch of the Forks"));
check("every anatomy item's key resolves (member exists · choice in range)",
  aItems.every((i) => {
    const sc = aScenes.find((s) => s.id === i.sceneId);
    if (!sc) return false;
    if (i.key.memberId) return sc.members.some((m) => m.id === i.key.memberId);
    return i.key.choiceIndex !== undefined && i.options && i.key.choiceIndex < i.options.length;
  }));
check("every anatomy key re-proves against the scorer (keyed pick right, a wrong pick wrong)",
  aItems.every((i) => {
    if (i.key.memberId) {
      return doorAnatomyScore(i, { memberId: i.key.memberId }).correct === true &&
        doorAnatomyScore(i, { memberId: "__wrong__" }).correct === false;
    }
    return doorAnatomyScore(i, { choiceIndex: i.key.choiceIndex }).correct === true &&
      doorAnatomyScore(i, { choiceIndex: (i.key.choiceIndex + 1) % i.options.length }).correct === false;
  }));

/* ---------------- 6 · Gate + fence posture ------------------------ */
section("The accuracy gate + the fence, as data and as face");
check("GATE: gate carried as data, OPEN at Step 1 (the (a)+(c) packet pass)",
  DOOR_SET.gate.state === "open" && DOOR_SET.gate.step === 1 && DOOR_SET.gate.note.length > 40);
check("GATE: the authored set stands EMPTY behind the gate (nothing authored serves)",
  DOOR_SET.scenes.length === 0);
check("fixtures are the verification set (4 doors · 1 diagram · 5 items), labeled test data",
  fx.length === 4 && aScenes.length === 1 && aItems.length === 5 &&
  fx.every((s) => /Fixture/.test(s.sourceLine)) && aItems.every((i) => /Fixture|Test data/.test(i.feedback)));
check("THE FENCE stands verbatim in the data",
  DOOR_FENCE === "this teaches you to read the door and make the call; it does not teach your hands, and it never certifies the skill.");
const playerSrc = readFileSync(join(webapp, "components/ReadTheDoor.tsx"), "utf8");
check("the fence prints on the player face AND the call screen (the decision screen)",
  (playerSrc.match(/DOOR_FENCE/g) || []).length >= 2 && playerSrc.includes("Make the call"));
check("FE-2 stands FILLED as a SLOT — the component renders the sentence from the slot's data (printed Oct 31, 2026, on Eric's adoption, Option 3 (Firmest))",
  playerSrc.includes("FE2_SLOT") && playerSrc.includes("data-fe2-slot") && playerSrc.includes("{FE2_SLOT.line}"));
check("FE-2 SLOT is carried as data — id · label · state FILLED · the line character-exact as adopted, every word, comma, and the semicolon",
  !!FE2_SLOT && FE2_SLOT.id === "fe2-sog-line" && FE2_SLOT.state === "filled" &&
  FE2_SLOT.label === "FE-2 — the SOG line" && Object.keys(FE2_SLOT).length === 4 &&
  FE2_SLOT.line === "Members shall follow their department's SOGs when selecting forcible-entry methods on actual incidents; this training is intended to develop door assessment and tactical decision-making skills and shall not replace, modify, or supersede department SOGs.");
check("FE-2 SLOT stands at exactly TWO seats, each directly beside the fence (fence → slot, fence → slot)",
  (() => {
    const fences = [...playerSrc.matchAll(/<em>\{DOOR_FENCE\}<\/em>/g)].map((m) => m.index);
    const slots = [...playerSrc.matchAll(/<Fe2Slot \/>/g)].map((m) => m.index);
    return fences.length === 2 && slots.length === 2 &&
      fences[0] < slots[0] && slots[0] < fences[1] && fences[1] < slots[1];
  })());
check("FE-2 SLOT no longer renders the still-completing state; the old placeholder prose and the Panel's proposal sentence print NOWHERE in the build",
  (() => { const m = /function Fe2Slot\(\) \{[\s\S]*?\n\}/.exec(playerSrc); return !!m && m[0].includes("{FE2_SLOT.line}") && !m[0].includes("still completing"); })() &&
  !playerSrc.includes("it will print on this screen") &&
  ["lib/door-data.ts", "lib/door-core.ts", "components/DoorScene.tsx", "components/ReadTheDoor.tsx"]
    .every((f) => { const s = readFileSync(join(webapp, f), "utf8"); return !s.includes("decide on the fireground") && !s.includes("the considerations are taught here"); }));
check("Eric's SOG sentence stands as a literal in exactly ONE build-scope file (the slot's data) — the player prints it from data, never a second copy",
  ["lib/door-core.ts", "components/DoorScene.tsx", "components/ReadTheDoor.tsx"]
    .every((f) => !readFileSync(join(webapp, f), "utf8").includes("Members shall follow")) &&
  (readFileSync(join(webapp, "lib/door-data.ts"), "utf8").match(/Members shall follow/g) || []).length === 1);
check("FE-3 BOUND on the face: a miss is framed as the unread cue, never a strength failure (the conformed thesis, printed in the readout)",
  playerSrc.includes("A miss is a cue that stood unread, not a strength failure"));
check("the player serves fixtures while the gate stands open, authored when it passes",
  playerSrc.includes('verifying ? set.fixtures.scenes : set.scenes'));
check("player face carries the honest state (Still completing + gate note as data)",
  playerSrc.includes("Still completing") && playerSrc.includes("set.gate.note"));
check("player writes pd_door_v1 + the shared pd_lab_queue_v1 miss queue + telemetry",
  playerSrc.includes('"pd_door_v1"') && playerSrc.includes('"pd_lab_queue_v1"') &&
  playerSrc.includes("queueAdd") && playerSrc.includes("queueClear") && playerSrc.includes("useScenarioTelemetry(set.id)"));
check("pd_door_v1 stat shape (roundsDone · streak · cleared · bestStreak · lastAccuracy)",
  ["roundsDone", "streak", "cleared", "bestStreak", "lastAccuracy"].every((k) => k in DOOR_EMPTY_STAT));
const sceneSrc = readFileSync(join(webapp, "components/DoorScene.tsx"), "utf8");
check("renderer draws from the configuration record and labels itself an illustration",
  sceneSrc.includes("scene.config") && sceneSrc.includes("Illustration") && sceneSrc.includes("not a photograph"));
check("renderer carries the cutaway layer (drop bar + swing arc, reveal only)",
  sceneSrc.includes('data-reveal="drop-bar"') && sceneSrc.includes('data-reveal="swing-arc"'));
check("provenance pins the standard + the Essentials loci (Ch. 10: tools 391–405 · doors 406 · TTL 419 · walls 428)",
  /NFPA 1010 \(2024\) §6\.3\.4/.test(DOOR_SET.provenance.authority) &&
  /391–405/.test(DOOR_SET.provenance.source) && /p\. 406/.test(DOOR_SET.provenance.source) &&
  /p\. 419/.test(DOOR_SET.provenance.source) && /p\. 428/.test(DOOR_SET.provenance.source));

console.log(lines.join("\n"));
console.log(`\nDOOR AUDIT: ${pass} pass / ${fail} fail`);
process.exit(fail ? 1 : 0);
