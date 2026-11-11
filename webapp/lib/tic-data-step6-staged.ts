/**
 * "Read the Imager" — STEP 6 STAGED CONTENT (NOT LOADED).
 *
 * The authored scene/item set for Eric's accuracy pass (blueprint
 * §7.4 Step 6), staged in the exact shapes of lib/tic-data.ts. This
 * file is imported by NOTHING: not by lib/tic-data.ts, not by
 * lib/lab-lookup.ts, not by the player. TIC_SET.scenes/items in
 * lib/tic-data.ts stay EMPTY and the served face keeps its honest
 * gate state until the pass clears; Step 7 then loads the passed
 * scenes from here. Any scene Eric strikes at the pass is DELETED
 * from this file, not edited around (the plan's gate rule).
 *
 * The review exhibit for the pass is the packet:
 * files/Read the Imager - Step 6 Accuracy Packet - 2026-10-31.md
 * (scenes + keys + traps + loci + the grey list, in bank order).
 *
 * Frame (Source Package §7 completion read, Oct 30, 2026): the
 * thermal-imager JPR is NEW in NFPA 1010 (2024) at §7.3.3 — no
 * NFPA 1001 ancestor, no WA packet sheet. 1010-only product.
 * Sources: NFPA 1010 (2024) §7.3.3 requisite text · IFSTA
 * Essentials of Fire Fighting 8e, FF-II Ch. 1 "Thermal Imagers
 * (TI)" (p. 42) + Skill Sheet 1-3 (p. 55), expressly keyed to
 * 7.3.3 · the Teaching-Point Bank (R&I, Oct 30, 2026) — every item
 * keys to a bank point 1–18 and to one of §7.3.3's four tasks.
 *
 * Field discipline: intensities are scene-relative (Core §2.1).
 * Rendered reads derive from lib/tic-core.ts's transfer windows —
 * high sensitivity maps [0, 0.65], low maps [0.45, 1]; a rendered
 * value reads as detail inside [0.12, 0.98). Every key below is
 * true under those functions by construction, and the packet shows
 * the arithmetic per scene.
 */
import type { LabProvenance } from "./lab-data";
import type { TicItem, TicSceneDef } from "./tic-data";

/** Identical in content to TIC_SET.provenance in lib/tic-data.ts —
 *  the set's provenance of record, restated here so the staged file
 *  stands alone until Step 7 merges it. */
const TIC_PROVENANCE: LabProvenance = {
  authority: "NFPA 1010 (2024) §7.3.3 — operate a thermal imager · framed by NFPA 1408 (2020). 1010-only: no NFPA 1001 ancestor, no WA packet sheet (Source Package §7).",
  source: "IFSTA Essentials of Fire Fighting 8e — FF-II Ch. 1, “Thermal Imagers (TI)” (p. 42) + Skill Sheet 1-3 (p. 55), expressly keyed to 7.3.3.",
  closers: "Authored scenes, keys, and feedback load only after the Step 6 accuracy pass; fixture scenes are test data and teach nothing.",
};

const SRC = "Simulated scene — authored intensity field. Keyed to NFPA 1010 (2024) §7.3.3; Essentials 8e FF-II Ch. 1 (p. 42) + Skill Sheet 1-3 (p. 55).";

/* ------------------------------------------------------------------ */
/* READ IT — 18 scenes. Bank families: A (relativity/contrast) 4 ·    */
/* B (inversion/victims) 4 · C (limits) 4 · E (fireground) 5 ·        */
/* Point 18 (liquid level) 1. The bank's "E 6" parenthetical          */
/* predates Point 18's addition by conform; the staged total of 18    */
/* READ scenes (the face's printed count) governs — named on the      */
/* packet's face as grey item G-5.                                    */
/* ------------------------------------------------------------------ */

const READ_SCENES: TicSceneDef[] = [
  {
    id: "tic-r01", form: "read",
    title: "The Bright Print",
    brief: "Two rooms on one screen: a cool room on the left, a heated room through the doorway on the right. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "cool-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.15, reveal: "The cool room's shell — the cold end of this field." },
      { id: "cool-floor", role: "structure", shape: "M0 244 H296 V300 H0 Z", intensity: 0.18, reveal: "The cool room's floor." },
      { id: "heated-wall", role: "structure", shape: "M296 0 H400 V300 H296 Z", intensity: 0.62, tap: true, cx: 348, cy: 150, reveal: "The heated room's wall — hot all over, so it sits at the field's high end. The hottest surface in the scene." },
      { id: "handprint", role: "nuisance", shape: "M74 104 q12 -16 26 -9 q13 6 8 20 q-4 13 -18 12 q-14 -3 -16 -23 Z", intensity: 0.44, tap: true, cx: 91, cy: 112, reveal: "A warm handprint on the cold wall. Bright against its surroundings — and nowhere near the field's hottest surface." },
      { id: "ff-figure", role: "structure", shape: "M316 96 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M312 118 q14 -6 28 0 l4 66 h-13 l-5 -42 l-5 42 h-13 Z", intensity: 0.34, tap: true, cx: 330, cy: 150, reveal: "A firefighter standing in the heated room (scenery in this scene). He reads dimmer than the handprint — his room is hot around him, so he sits low in its range." },
    ],
    sourceLine: `${SRC} Teaching point 1 — white ≠ hot, black ≠ cold: both are scene-relative.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r02", form: "read",
    title: "The Flat Room",
    brief: "One room, heated evenly for hours. The screen has gone almost one flat gray. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "flat-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.46, reveal: "The room's shell — the same temperature as everything it touches." },
      { id: "flat-floor", role: "structure", shape: "M0 240 H400 V300 H0 Z", intensity: 0.48, reveal: "The floor — two hundredths warmer than the wall. No picture lives in two hundredths." },
      { id: "flat-couch", role: "structure", shape: "M52 168 H188 V224 H52 Z", intensity: 0.47, reveal: "The couch — soaked to the room's temperature, so the camera cannot separate it from the wall behind it." },
      { id: "flat-table", role: "structure", shape: "M236 176 H330 V214 H236 Z", intensity: 0.45, reveal: "The table — the coolest shape here by one hundredth, which is to say not cooler in any way the screen can show." },
      { id: "flat-door", role: "structure", shape: "M352 60 H396 V240 H352 Z", intensity: 0.47, reveal: "The door — same read as the wall around it." },
    ],
    sourceLine: `${SRC} Teaching point 2 — thermal contrast makes the image: no ΔT, no picture.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r03", form: "read",
    title: "Whiteout",
    brief: "A working fire's room, in high sensitivity. The screen has gone white wall to wall. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "white-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.8, reveal: "The room's shell — far past high sensitivity's window top, so it renders as clipped white." },
      { id: "white-layer", role: "layer", shape: "M0 0 H400 V90 H0 Z", intensity: 0.9, reveal: "The heat layer overhead — the hottest band in the field, and in high sensitivity indistinguishable from the wall." },
      { id: "white-floor", role: "structure", shape: "M0 236 H400 V300 H0 Z", intensity: 0.84, reveal: "The floor — clipped white in this mode, like everything else here." },
      { id: "white-couch", role: "structure", shape: "M60 170 H210 V228 H60 Z", intensity: 0.82, reveal: "Furniture in the room — its shape is in the field, but high sensitivity cannot show it to you." },
      { id: "white-frame", role: "structure", shape: "M300 70 H352 V236 H300 Z", intensity: 0.78, reveal: "The door frame — the coolest shape in the room, and still past the clip. That is the measure of this field." },
    ],
    sourceLine: `${SRC} Teaching point 3 — whiteout/saturation: extreme uniform heat whites the screen.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r04", form: "read",
    title: "The Black Cylinder",
    brief: "A warm room off the fire floor. A steel cylinder stands against the wall, reading black. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "warm-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.55, reveal: "The warm room's shell." },
      { id: "warm-floor", role: "structure", shape: "M0 242 H400 V300 H0 Z", intensity: 0.52, reveal: "The floor." },
      { id: "cylinder", role: "hazard", shape: "M176 84 h48 v120 q0 16 -24 16 q-24 0 -24 -16 Z", intensity: 0.3, tap: true, cx: 200, cy: 152, reveal: "The steel cylinder — the low end of this warm room's range, so it renders black. Its contents and its true temperature are not on this screen." },
      { id: "warm-couch", role: "structure", shape: "M52 176 H140 V226 H52 Z", intensity: 0.5, reveal: "A couch, soaked to near the room's temperature." },
      { id: "radiator", role: "nuisance", shape: "M292 150 H356 V226 H292 Z", intensity: 0.6, tap: true, cx: 324, cy: 188, reveal: "A radiator — the warmest object in the room, and an everyday emitter." },
    ],
    sourceLine: `${SRC} Teaching point 1 — black is this scene's low end, not a temperature.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r05", form: "read",
    title: "The Dark Shape",
    brief: "A hot room, floor reading bright, one person down. Work the read — find them.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "hot-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.68, reveal: "The hot room's shell." },
      { id: "hot-layer", role: "layer", shape: "M0 0 H400 V40 H0 Z", intensity: 0.85, reveal: "A thin heat layer at the ceiling." },
      { id: "hot-floor", role: "structure", shape: "M0 210 H400 V300 H0 Z", intensity: 0.74, reveal: "The floor — heated through, so it reads bright and clips in high sensitivity." },
      { id: "hot-couch", role: "structure", shape: "M268 150 H368 V214 H268 Z", intensity: 0.66, reveal: "A couch against the wall, near the room's temperature." },
      { id: "victim-dark", role: "victim", shape: "M84 232 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.4, orientation: "lying", tap: true, cx: 118, cy: 232, reveal: "The person — cooler than the floor around them, so in this room they are the dark shape, not the bright one." },
    ],
    sourceLine: `${SRC} Teaching point 4 — the inverted victim: in a hot environment a person reads dark.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r06", form: "read",
    title: "Slumped at the Bed",
    brief: "A bedroom, one occupant, and they are not standing up. Work the read — find them.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "bed-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.24, reveal: "The bedroom wall." },
      { id: "bed", role: "structure", shape: "M196 130 H372 V236 H196 Z", intensity: 0.3, reveal: "The bed." },
      { id: "bedding", role: "structure", shape: "M210 142 H358 V200 H210 Z", intensity: 0.34, reveal: "The bedding on top of it." },
      { id: "coat-stand", role: "structure", shape: "M304 80 q16 -10 32 0 q8 40 4 84 h-40 q-4 -44 4 -84 Z", intensity: 0.28, tap: true, cx: 322, cy: 124, reveal: "A coat on a stand — the one standing figure in this room, and it is furniture." },
      { id: "victim-sitting", role: "victim", shape: "M64 196 q26 -34 52 0 q4 30 -26 44 q-30 -14 -52 -44 Z", intensity: 0.38, orientation: "sitting", tap: true, cx: 90, cy: 214, reveal: "The occupant — sitting on the floor, slumped against the bed's side. Found at sitting height, not standing height." },
    ],
    sourceLine: `${SRC} Teaching point 5 — victim shapes in any orientation: sitting, lying, crouched, partial.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r07", form: "read",
    title: "Under the Covers, Partly",
    brief: "A bed, covers pulled up, and something at the edge that is not pillow. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "p-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.2, reveal: "The bedroom wall." },
      { id: "p-bed", role: "structure", shape: "M60 120 H356 V240 H60 Z", intensity: 0.3, reveal: "The bed." },
      { id: "p-bedding", role: "structure", shape: "M84 140 H332 V216 H84 Z", intensity: 0.33, reveal: "The covers — most of whoever is under them is behind this." },
      { id: "p-pillow", role: "structure", shape: "M92 128 H170 V152 H92 Z", intensity: 0.31, reveal: "The pillow." },
      { id: "p-floor", role: "structure", shape: "M0 248 H400 V300 H0 Z", intensity: 0.22, reveal: "The floor." },
      { id: "victim-partial", role: "victim", shape: "M300 196 q20 -18 42 -8 q8 12 -2 24 q-26 8 -44 -4 q-2 -6 4 -12 Z", intensity: 0.42, orientation: "partial", tap: true, cx: 322, cy: 204, reveal: "A head and shoulder past the covers' edge — a partial shape. The rest of this person is under the bedding, where the camera cannot follow." },
    ],
    sourceLine: `${SRC} Teaching point 5 — partial shapes under bedding still get called.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r08", form: "read",
    title: "The Flat Bed",
    brief: "A made bed under its covers. The screen shows no body shape on it anywhere. Work the read — call it.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "fb-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.22, reveal: "The bedroom wall." },
      { id: "fb-frame", role: "structure", shape: "M56 128 H360 V244 H56 Z", intensity: 0.3, reveal: "The bed frame." },
      { id: "fb-bedding", role: "structure", shape: "M76 142 H340 V224 H76 Z", intensity: 0.33, reveal: "The covers, reading flat and even. Whether anyone is under them is exactly what this screen cannot say — a sleeper's heat does not reach through bedding in any shape the camera can read." },
      { id: "fb-fold-a", role: "structure", shape: "M120 160 H336 V168 H120 Z", intensity: 0.34, reveal: "A fold in the covers — a hundredth or two of difference, not a shape." },
      { id: "fb-fold-b", role: "structure", shape: "M88 196 H300 V204 H88 Z", intensity: 0.32, reveal: "Another fold. Folds are all the screen offers here." },
      { id: "fb-pillow", role: "structure", shape: "M84 132 H164 V156 H84 Z", intensity: 0.31, reveal: "The pillow, empty-looking — which is all a pillow on a screen can ever look." },
      { id: "fb-floor", role: "structure", shape: "M0 252 H400 V300 H0 Z", intensity: 0.24, reveal: "The floor." },
    ],
    sourceLine: `${SRC} Teaching point 6 — masked signatures: bedding and covers hide heat; the manual search is never skipped.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r09", form: "read",
    title: "Through the Window",
    brief: "From outside, through a window: the room beyond reads calm and empty. The assignment is that room. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "ext-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.26, reveal: "The building's outside wall." },
      { id: "win-frame", role: "structure", shape: "M96 52 H304 V232 H96 Z", intensity: 0.3, reveal: "The window frame." },
      { id: "win-pane", role: "structure", shape: "M112 68 H288 V216 H112 Z", intensity: 0.32, reveal: "The glass itself — everything 'in the room' on this screen is this pane's own temperature and what reflects off it. The room behind the glass contributes nothing." },
      { id: "pane-smudge-a", role: "structure", shape: "M140 96 H210 V150 H140 Z", intensity: 0.34, reveal: "A soft shape on the pane — the glass's own uneven temperature, easily mistaken for furniture in a calm room." },
      { id: "pane-smudge-b", role: "structure", shape: "M226 160 H272 V204 H226 Z", intensity: 0.35, reveal: "Another soft shape on the glass. Neither of these is anything behind the window." },
      { id: "hot-wall-strip", role: "structure", shape: "M320 40 H392 V248 H320 Z", intensity: 0.78, tap: true, cx: 356, cy: 144, reveal: "The wall right beside the frame — hot. Heat is conducting through the structure next to the window, whatever the glass pretends." },
      { id: "ground", role: "structure", shape: "M0 256 H400 V300 H0 Z", intensity: 0.24, reveal: "The ground." },
    ],
    sourceLine: `${SRC} Teaching point 7 — no seeing through glass: the imager reads the glass, not the room behind it.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r10", form: "read",
    title: "The Body on the Tile",
    brief: "A kitchen with a wood stove and a polished tile floor. Your partner calls a body shape on the tile. Work the read before anyone moves.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "kit-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "The kitchen wall." },
      { id: "tile-floor", role: "structure", shape: "M0 190 H400 V300 H0 Z", intensity: 0.36, reveal: "The polished tile — a mirror for infrared, which is the whole problem in this scene." },
      { id: "stove", role: "fire", shape: "M84 30 h12 v54 h-12 Z M52 84 H128 V176 H52 Z", intensity: 0.88, tap: true, cx: 90, cy: 130, reveal: "The wood stove — the true heat source in the room, standing where a source stands." },
      { id: "cabinets", role: "structure", shape: "M250 60 H380 V130 H250 Z", intensity: 0.28, reveal: "Cabinets." },
      { id: "floor-reflection", role: "nuisance", shape: "M196 238 q44 -16 88 0 q-10 14 -44 14 q-34 0 -44 -14 Z", intensity: 0.55, reflective: true, tap: true, cx: 240, cy: 240, reveal: "The body-shaped heat on the tile — the stove's reflection in the polished floor, in line with its source. It will shift as you approach it; a person would not. Never build a rescue on it until the approach test says otherwise." },
    ],
    sourceLine: `${SRC} Teaching point 8 — reflections move: a heat shape that shifts as you approach is a reflection.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r11", form: "read",
    title: "The Doorway That Fills the Screen",
    brief: "A hallway, and at its end a hot doorway filling your whole screen. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "hall-left", role: "structure", shape: "M0 0 H120 V300 H0 Z", intensity: 0.28, reveal: "The hallway's left wall, close at hand." },
      { id: "hall-right", role: "structure", shape: "M280 0 H400 V300 H280 Z", intensity: 0.28, reveal: "The right wall." },
      { id: "hall-floor", role: "structure", shape: "M120 300 L200 190 L280 300 Z", intensity: 0.26, reveal: "The floor running away from you — the screen flattens all of it to the same plane." },
      { id: "door-frame-end", role: "structure", shape: "M150 60 H250 V190 H150 Z", intensity: 0.34, reveal: "The doorway's frame at the hall's end." },
      { id: "door-heat", role: "hazard", shape: "M162 78 H238 V178 H162 Z", intensity: 0.8, reveal: "The heat in the doorway — big on the screen. The screen cannot say whether that is two steps away or twenty." },
    ],
    sourceLine: `${SRC} Teaching point 9 — no depth perception: slow, deliberate movement is the discipline.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r12", form: "read",
    title: "Found on the Screen",
    brief: "A smoke-logged room, one person in it. Work the read — find them, then finish the find.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "smoke-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "The room's shell, through the smoke the camera sees past." },
      { id: "smoke-couch", role: "structure", shape: "M36 168 H170 V228 H36 Z", intensity: 0.34, reveal: "A couch." },
      { id: "victim-found", role: "victim", shape: "M196 224 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.44, orientation: "lying", tap: true, cx: 230, cy: 224, reveal: "The person — down, mid-room. The screen has done its whole job the moment it shows you this shape." },
      { id: "lamp", role: "nuisance", shape: "M328 118 h32 l8 30 h-48 Z M340 148 h8 v62 h-8 Z", intensity: 0.52, tap: true, cx: 344, cy: 150, reveal: "A lamp, still warm — an everyday emitter, not the assignment." },
    ],
    sourceLine: `${SRC} Teaching point 10 — the imager is a navigation tool, not a life-safety device.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
];

READ_SCENES.push(
  {
    id: "tic-r13", form: "read",
    title: "Which Way the Fire Travels",
    brief: "A fire room on the right, a hallway running left, doors at both ends. Work the read — where is this fire going?",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "flow-ceiling", role: "structure", shape: "M0 0 H400 V60 H0 Z", intensity: 0.55, reveal: "The ceiling, warming along the hallway's length." },
      { id: "flow-layer", role: "layer", shape: "M0 0 H400 V44 H0 Z", intensity: 0.78, reveal: "The heat layer overhead — deepest over the fire room, leaning down the hall toward the left-hand door." },
      { id: "flow-fire", role: "fire", shape: "M316 120 H386 V216 H316 Z", intensity: 0.95, tap: true, cx: 351, cy: 168, reveal: "The seat of the fire, right-hand room." },
      { id: "flow-floor", role: "structure", shape: "M0 240 H400 V300 H0 Z", intensity: 0.3, reveal: "The hallway floor." },
      { id: "exhaust-frame", role: "structure", shape: "M28 90 H84 V240 H28 Z", intensity: 0.4, reveal: "The left doorway's frame." },
      { id: "exhaust-opening", role: "hazard", shape: "M38 100 H74 V230 H38 Z", intensity: 0.7, tap: true, cx: 56, cy: 165, reveal: "The open doorway on the left, heated — heat is leaving this way. The exhaust side of the flow path." },
      { id: "intake-door", role: "structure", shape: "M150 96 H206 V240 H150 Z", intensity: 0.24, reveal: "A closed, cool door mid-hall — the low, cool side is where air feeds in." },
    ],
    sourceLine: `${SRC} Teaching point 14 — flow path: convection shapes and layer movement show where fire is traveling.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r14", form: "read",
    title: "Under the Layer",
    brief: "The layer has banked down into this room. What is survivable is low. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "layer-room-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "The room's shell." },
      { id: "layer-band-r14", role: "layer", shape: "M0 0 H400 V120 H0 Z", intensity: 0.8, reveal: "The thermal layer, banked down to two-fifths of the room's height. Everything above that line is the fire's air, not yours." },
      { id: "layer-floor", role: "structure", shape: "M0 250 H400 V300 H0 Z", intensity: 0.26, reveal: "The floor — the coolest band in the room." },
      { id: "layer-couch", role: "structure", shape: "M252 176 H372 V232 H252 Z", intensity: 0.36, tap: true, cx: 312, cy: 204, reveal: "A couch, its top edge near the layer's bottom — mostly in the survivable band, for now." },
      { id: "victim-low", role: "victim", shape: "M52 238 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.42, orientation: "lying", tap: true, cx: 86, cy: 238, reveal: "The person — on the floor, under the layer, in the band where the gauge said life would be." },
    ],
    sourceLine: `${SRC} Teaching point 15 — the thermal layer: its height and behavior are the danger gauge.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r15", form: "read",
    title: "In the Wall",
    brief: "Overhaul. The room is knocked down; the wall is the question. Work the read — where is fire still living?",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "oh-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "The wall field." },
      { id: "warmed-patch", role: "structure", shape: "M36 84 H190 V220 H36 Z", intensity: 0.48, tap: true, cx: 113, cy: 152, reveal: "A broad, even warm patch — heat the wall soaked up from the room fire. Conducted warmth, fading, with no tight shape to it." },
      { id: "stud-bay-stripe", role: "hazard", shape: "M238 70 H268 V234 H238 Z", intensity: 0.74, tap: true, cx: 253, cy: 152, reveal: "A tight, bright vertical stripe, one stud bay wide — fire's shape, not warmth's. This is extension still living in the wall." },
      { id: "neighbor-bay", role: "structure", shape: "M286 70 H300 V234 H286 Z", intensity: 0.4, reveal: "The next bay over — warmed by its neighbor, holding no shape of its own." },
      { id: "debris", role: "hazard", shape: "M316 216 q28 -14 52 0 q-4 12 -26 14 q-22 -2 -26 -14 Z", intensity: 0.6, tap: true, cx: 342, cy: 220, reveal: "Charred debris at the baseboard — hot leftovers from the room fire, in the open where overhaul can take them." },
      { id: "oh-baseboard", role: "structure", shape: "M0 234 H400 V252 H0 Z", intensity: 0.34, reveal: "The baseboard line." },
    ],
    sourceLine: `${SRC} Teaching point 16 — extension and hotspots: where fire hides vs where it merely warmed.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r16", form: "read",
    title: "Four Warm Spots",
    brief: "A living room at rest. Four warm spots on the screen and no fire showing. Work the read — call the room.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "liv-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.24, reveal: "The living room wall." },
      { id: "tv", role: "nuisance", shape: "M36 92 H150 V168 H36 Z", intensity: 0.55, tap: true, cx: 93, cy: 130, reveal: "A television, warm from use — an everyday emitter with an everyday shape." },
      { id: "liv-couch", role: "structure", shape: "M196 160 H372 V232 H196 Z", intensity: 0.33, reveal: "The couch." },
      { id: "sun-patch", role: "nuisance", shape: "M286 150 H372 V196 H286 Z", intensity: 0.52, tap: true, cx: 329, cy: 173, reveal: "Sun-warmed fabric where the afternoon light lands — the sun is an emitter too." },
      { id: "side-table", role: "structure", shape: "M160 190 h44 v34 h-44 Z", intensity: 0.28, reveal: "A side table." },
      { id: "charger", role: "nuisance", shape: "M176 176 h12 v12 h-12 Z", intensity: 0.6, tap: true, cx: 182, cy: 182, reveal: "A phone charger on the table — small, hot for its size, and exactly what it looks like." },
      { id: "radiator-r16", role: "nuisance", shape: "M36 190 H110 V240 H36 Z", intensity: 0.66, tap: true, cx: 73, cy: 215, reveal: "A radiator doing its job — the warmest spot in the room, and the most innocent." },
      { id: "liv-floor", role: "structure", shape: "M0 246 H400 V300 H0 Z", intensity: 0.22, reveal: "The floor." },
    ],
    sourceLine: `${SRC} Teaching point 17 — nuisance emitters: appliances, chargers, electronics, sun-warmed objects.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r17", form: "read",
    title: "Through the Floor",
    brief: "You are above the fire floor, reading the floorboards themselves. Work the read — where is the room below talking?",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "floor-field", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.28, reveal: "The floorboards, read from above." },
      { id: "floor-hot-rect", role: "hazard", shape: "M120 90 H250 V190 H120 Z", intensity: 0.7, tap: true, cx: 185, cy: 140, reveal: "A sharp-edged hot rectangle in the boards — the fire room below showing through its ceiling. Defined edges are extension's signature." },
      { id: "rug", role: "structure", shape: "M268 120 H384 V240 H268 Z", intensity: 0.45, tap: true, cx: 326, cy: 180, reveal: "A rug, broadly and softly warm — conducted heat with no edge to it." },
      { id: "above-table", role: "structure", shape: "M36 36 H110 V110 H36 Z", intensity: 0.32, reveal: "Furniture from above — cool, ordinary." },
      { id: "above-door", role: "structure", shape: "M300 20 H380 V84 H300 Z", intensity: 0.24, reveal: "The doorway's cool corner of the floor plan." },
    ],
    sourceLine: `${SRC} Teaching point 16 — heat signatures read through floors and ceilings: extension announces itself in defined shapes.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-r18", form: "read",
    title: "The Drum's Line",
    brief: "A drum that has stood in the sun all afternoon. One drum, two readings, and a line between them. Work the read.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "drum-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.26, reveal: "The garage wall behind the drum." },
      { id: "drum-shadow", role: "structure", shape: "M0 0 H90 V300 H0 Z", intensity: 0.24, reveal: "The shaded side of the bay." },
      { id: "drum-rim", role: "structure", shape: "M154 48 H254 V62 H154 Z", intensity: 0.58, tap: true, cx: 204, cy: 55, reveal: "The drum's steel rim — the hottest thing here, because the sun has been on bare metal all afternoon. Not the read you came for." },
      { id: "drum-vapor", role: "container", shape: "M160 62 H248 V150 H160 Z", intensity: 0.54, reveal: "The drum's upper part — vapor space and sun-warmed steel, taking the day's heat quickly." },
      { id: "drum-fill", role: "container", shape: "M160 150 H248 V252 H160 Z", intensity: 0.34, tap: true, cx: 204, cy: 200, reveal: "The drum's lower part — the liquid mass, answering the day's heat slowly and holding its own temperature. The changeover between this band and the one above is the level." },
      { id: "drum-far", role: "structure", shape: "M292 120 H344 V252 H292 Z", intensity: 0.3, reveal: "A second drum in the shade — one even reading, no line to read." },
      { id: "drum-floor", role: "structure", shape: "M0 262 H400 V300 H0 Z", intensity: 0.28, reveal: "The floor." },
    ],
    sourceLine: `${SRC} Teaching point 18 — liquid level: a container's fill line, read by thermal contrast.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
);

/* ------------------------------------------------------------------ */
/* PICK YOUR MODE — 6 paired scenes (bank family D: points 11–13).    */
/* One field per scene; the two sensitivity modes are transfer        */
/* functions over it (lib/tic-core.ts): high [0, 0.65] · low          */
/* [0.45, 1]. Each key is the mode in which the assigned task's       */
/* target stays readable (rendered value inside [0.12, 0.98)).        */
/* ------------------------------------------------------------------ */

const MODE_SCENES: TicSceneDef[] = [
  {
    id: "tic-m01", form: "mode",
    title: "Pair 1 — The Cool Room",
    brief: "A cool room, a space heater in the corner, and one person down. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m1-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.22, reveal: "The cool room's shell." },
      { id: "m1-floor", role: "structure", shape: "M0 240 H400 V300 H0 Z", intensity: 0.2, reveal: "The floor." },
      { id: "m1-chair", role: "structure", shape: "M286 168 H344 V228 H286 Z", intensity: 0.26, reveal: "A chair." },
      { id: "m1-heater", role: "hazard", shape: "M36 176 H92 V232 H36 Z", intensity: 0.58, tap: true, cx: 64, cy: 204, reveal: "A space heater — readable in both modes (0.89 high · 0.24 low). It is not who you are looking for." },
      { id: "m1-victim", role: "victim", shape: "M150 224 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.36, orientation: "lying", tap: true, cx: 184, cy: 224, reveal: "The person — 0.36 in the field: renders 0.55 in high sensitivity (readable) and 0 in low (under the window's floor, gone)." },
    ],
    sourceLine: `${SRC} Teaching points 11–12 — high sensitivity keeps cool detail; low sensitivity hides it.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-m02", form: "mode",
    title: "Pair 2 — Two Seats of Fire",
    brief: "An involved hallway: fire in two seats and a door frame taking heat. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m2-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.5, reveal: "The hallway shell, heat-soaked." },
      { id: "m2-floor", role: "structure", shape: "M0 242 H400 V300 H0 Z", intensity: 0.46, reveal: "The floor — readable in high (0.71), at the floor of low (0.02, effectively gone)." },
      { id: "m2-fire-a", role: "fire", shape: "M52 120 H140 V216 H52 Z", intensity: 0.97, tap: true, cx: 96, cy: 168, reveal: "The main seat — 0.97: clips to white in high sensitivity; renders 0.95 in low, distinct." },
      { id: "m2-fire-b", role: "fire", shape: "M196 150 H262 V222 H196 Z", intensity: 0.8, tap: true, cx: 229, cy: 186, reveal: "The second seat — 0.80: clips to the same white as the main seat in high; renders 0.64 in low, clearly its own fire." },
      { id: "m2-frame", role: "hazard", shape: "M308 84 H344 V222 H308 Z", intensity: 0.68, tap: true, cx: 326, cy: 153, reveal: "The door frame taking heat — 0.68: clipped white in high; renders 0.42 in low, so the spread toward the door reads." },
    ],
    sourceLine: `${SRC} Teaching point 12 — low sensitivity: range in high heat; structure survives.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-m03", form: "mode",
    title: "Pair 3 — The Heated Room",
    brief: "A room heated through, no fire in frame, radiator on. One person is in here somewhere. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m3-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.52, reveal: "The heated room's shell — renders in both modes (0.80 high · 0.13 low)." },
      { id: "m3-couch", role: "structure", shape: "M216 158 H368 V226 H216 Z", intensity: 0.48, tap: true, cx: 292, cy: 192, reveal: "The couch — readable in high (0.74); compresses to the floor in low (0.05)." },
      { id: "m3-radiator", role: "hazard", shape: "M36 150 H100 V226 H36 Z", intensity: 0.6, tap: true, cx: 68, cy: 188, reveal: "The radiator — reads in both modes (0.92 high · 0.27 low)." },
      { id: "m3-victim", role: "victim", shape: "M120 208 q26 -34 52 0 q4 30 -26 44 q-30 -14 -52 -44 Z", intensity: 0.34, orientation: "sitting", tap: true, cx: 146, cy: 226, reveal: "The person — sitting low, cooler than the room around them at 0.34: renders 0.52 in high (readable) and 0 in low (gone)." },
    ],
    sourceLine: `${SRC} Teaching point 11 — detail in cooler scenes lives in high sensitivity (inversion adjacency: point 4).`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-m04", form: "mode",
    title: "Pair 4 — The Stairwell",
    brief: "A stairwell holding two reads: a person low on the stairs, and fire rolling over the landing above. The first read is the person. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m4-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "The stairwell's shell." },
      { id: "m4-stairs", role: "structure", shape: "M0 236 H400 V300 H0 Z", intensity: 0.32, reveal: "The stair treads." },
      { id: "m4-layer", role: "layer", shape: "M0 0 H400 V36 H0 Z", intensity: 0.75, reveal: "Heat banking over the landing — clips in high sensitivity, renders 0.55 in low." },
      { id: "m4-fire", role: "fire", shape: "M292 52 H372 V128 H292 Z", intensity: 0.93, tap: true, cx: 332, cy: 90, reveal: "The fire over the landing — 0.93: white in high, 0.87 in low. Its structure is the SECOND read in this scene, and it will want the other mode." },
      { id: "m4-victim", role: "victim", shape: "M84 206 q22 -28 46 -20 q18 8 10 28 q-22 14 -46 8 q-14 -12 -10 -30 Z", intensity: 0.38, orientation: "crouched", tap: true, cx: 108, cy: 208, reveal: "The person — crouched low on the stairs at 0.38: renders 0.58 in high (readable) and 0 in low (gone)." },
    ],
    sourceLine: `${SRC} Teaching point 13 — mode-switching as a habit: the switch is made per task.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-m05", form: "mode",
    title: "Pair 5 — The Overhaul Wall",
    brief: "Knocked down and opened up: a wall that is mostly just warm, with two pockets in it. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m5-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.34, reveal: "The wall field." },
      { id: "m5-warmed", role: "structure", shape: "M36 80 H200 V224 H36 Z", intensity: 0.55, tap: true, cx: 118, cy: 152, reveal: "Broad warmed drywall — readable in both modes (0.85 high · 0.18 low). Merely warm, in either." },
      { id: "m5-debris", role: "structure", shape: "M280 220 h84 v24 h-84 Z", intensity: 0.3, reveal: "Cool debris along the base." },
      { id: "m5-pocket", role: "hazard", shape: "M238 168 H286 V222 H238 Z", intensity: 0.7, tap: true, cx: 262, cy: 195, reveal: "An ember pocket — 0.70: clips to white in high, renders 0.45 in low." },
      { id: "m5-bay", role: "hazard", shape: "M306 72 H340 V224 H306 Z", intensity: 0.82, tap: true, cx: 323, cy: 148, reveal: "The stud-bay hotspot — 0.82: the same white as the pocket in high; renders 0.67 in low, clearly the hotter of the two." },
    ],
    sourceLine: `${SRC} Teaching point 12 — low sensitivity separates what high sensitivity clips together (overhaul adjacency: point 16).`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-m06", form: "mode",
    title: "Pair 6 — The Quiet Room",
    brief: "A small, cool bedroom. Nothing in here is hot. A child is somewhere at the bed's edge. The preview renders in high sensitivity.",
    vb: "0 0 400 300", render: "field",
    entities: [
      { id: "m6-wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.2, reveal: "The cool room's shell." },
      { id: "m6-floor", role: "structure", shape: "M0 246 H400 V300 H0 Z", intensity: 0.18, reveal: "The floor." },
      { id: "m6-bed", role: "structure", shape: "M120 128 H356 V238 H120 Z", intensity: 0.26, reveal: "The bed." },
      { id: "m6-warmer", role: "nuisance", shape: "M52 168 h34 v44 h-34 Z", intensity: 0.5, tap: true, cx: 69, cy: 190, reveal: "A bottle warmer — 0.50: readable in high (0.77), under low sensitivity's floor (0.09). An innocent that low mode also erases." },
      { id: "m6-victim", role: "victim", shape: "M306 198 q20 -18 42 -8 q8 12 -2 24 q-26 8 -44 -4 q-2 -6 4 -12 Z", intensity: 0.4, orientation: "partial", tap: true, cx: 328, cy: 206, reveal: "The child — a partial shape at the blanket's edge, 0.40: renders 0.62 in high (readable) and 0 in low (gone)." },
    ],
    sourceLine: `${SRC} Teaching point 11 — in a cool scene the whole search lives in small differences.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
];

/* ------------------------------------------------------------------ */
/* THE SWEEP — 4 rooms (bank: B/E mixed, graded nuisance density).    */
/* Rooms render in high sensitivity (the player's sweep form);        */
/* victims sit at 0.38–0.46 so they read; nuisance density grades     */
/* 1 → 2 → 2+reflection-adjacent → 3+reflection across the set.       */
/* ------------------------------------------------------------------ */

const SWEEP_SCENES: TicSceneDef[] = [
  {
    id: "tic-s01", form: "sweep",
    title: "Sweep Room 1 — First Room",
    brief: "Two people in this room — one down, one sitting. Pan with discipline and find both before the layer takes the room.",
    vb: "0 0 800 300", render: "field",
    layer: { startHeight: 0.12, dropPerSec: 0.006 }, panPerFind: 6,
    entities: [
      { id: "s1-wall", role: "structure", shape: "M0 0 H800 V300 H0 Z", intensity: 0.22, reveal: "The room's shell." },
      { id: "s1-floor", role: "structure", shape: "M0 244 H800 V300 H0 Z", intensity: 0.24, reveal: "The floor." },
      { id: "s1-victim-a", role: "victim", shape: "M84 200 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.42, orientation: "lying", tap: true, cx: 118, cy: 200, reveal: "Person one — down on the floor, left side." },
      { id: "s1-charger", role: "nuisance", shape: "M356 232 H382 V256 H356 Z", intensity: 0.6, tap: true, cx: 369, cy: 244, reveal: "A charger block — warm, small, and not a person. A tap here is a false positive." },
      { id: "s1-victim-b", role: "victim", shape: "M596 168 q26 -34 52 0 q4 30 -26 44 q-30 -14 -52 -44 Z", intensity: 0.46, orientation: "sitting", tap: true, cx: 622, cy: 186, reveal: "Person two — sitting, right side. Different shape, same count." },
      { id: "s1-layer", role: "layer", shape: "M0 0 H800 V10 H0 Z", intensity: 0.74, reveal: "The layer — drawn by the clock, not by this marker." },
    ],
    sourceLine: `${SRC} Teaching point 5 — shapes in any orientation, found at search speed.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-s02", form: "sweep",
    title: "Sweep Room 2 — The Lived-In Room",
    brief: "Two people. The room is full of honest heat — sort the shapes from the emitters before the layer closes in.",
    vb: "0 0 800 300", render: "field",
    layer: { startHeight: 0.14, dropPerSec: 0.007 }, panPerFind: 6,
    entities: [
      { id: "s2-wall", role: "structure", shape: "M0 0 H800 V300 H0 Z", intensity: 0.24, reveal: "The room's shell." },
      { id: "s2-victim-a", role: "victim", shape: "M116 204 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.4, orientation: "lying", tap: true, cx: 150, cy: 204, reveal: "Person one — down, left side." },
      { id: "s2-tv", role: "nuisance", shape: "M268 104 H372 V180 H268 Z", intensity: 0.56, tap: true, cx: 320, cy: 142, reveal: "A television, warm from use. Honest heat, wrong shape — a tap here is a false positive." },
      { id: "s2-radiator", role: "nuisance", shape: "M452 176 H528 V244 H452 Z", intensity: 0.64, tap: true, cx: 490, cy: 210, reveal: "A radiator — the warmest shape in the room and an innocent. False positive if tapped." },
      { id: "s2-victim-b", role: "victim", shape: "M566 178 q22 -28 46 -20 q18 8 10 28 q-22 14 -46 8 q-14 -12 -10 -30 Z", intensity: 0.44, orientation: "crouched", tap: true, cx: 590, cy: 180, reveal: "Person two — crouched low by the furniture, right of center." },
      { id: "s2-layer", role: "layer", shape: "M0 0 H800 V10 H0 Z", intensity: 0.76, reveal: "The layer — drawn by the clock." },
    ],
    sourceLine: `${SRC} Teaching point 17 — nuisance emitters, sorted from shapes under time pressure.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-s03", form: "sweep",
    title: "Sweep Room 3 — The Bedrooms",
    brief: "Three people across a double room — one mostly under covers. The layer is not waiting. Slow is smooth: pan with discipline.",
    vb: "0 0 800 300", render: "field",
    layer: { startHeight: 0.16, dropPerSec: 0.008 }, panPerFind: 5,
    entities: [
      { id: "s3-wall", role: "structure", shape: "M0 0 H800 V300 H0 Z", intensity: 0.22, reveal: "The rooms' shell." },
      { id: "s3-bed-a", role: "structure", shape: "M52 128 H268 V238 H52 Z", intensity: 0.3, reveal: "The first bed — its covers carry the shape you are looking for, partly." },
      { id: "s3-victim-a", role: "victim", shape: "M112 198 q20 -18 42 -8 q8 12 -2 24 q-26 8 -44 -4 q-2 -6 4 -12 Z", intensity: 0.42, orientation: "partial", tap: true, cx: 132, cy: 206, reveal: "Person one — a partial shape at the covers' edge. Partial counts." },
      { id: "s3-chair-sun", role: "nuisance", shape: "M330 158 H410 V226 H330 Z", intensity: 0.54, tap: true, cx: 370, cy: 192, reveal: "A sun-warmed chair — an innocent emitter. False positive if tapped." },
      { id: "s3-victim-b", role: "victim", shape: "M396 216 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.38, orientation: "lying", tap: true, cx: 430, cy: 216, reveal: "Person two — down on the floor between the beds." },
      { id: "s3-charger", role: "nuisance", shape: "M540 224 h24 v22 h-24 Z", intensity: 0.58, tap: true, cx: 552, cy: 235, reveal: "A charger on the floor outlet — small and hot for its size. False positive if tapped." },
      { id: "s3-victim-c", role: "victim", shape: "M674 172 q26 -34 52 0 q4 30 -26 44 q-30 -14 -52 -44 Z", intensity: 0.45, orientation: "sitting", tap: true, cx: 700, cy: 190, reveal: "Person three — sitting, far right." },
      { id: "s3-layer", role: "layer", shape: "M0 0 H800 V10 H0 Z", intensity: 0.78, reveal: "The layer — drawn by the clock." },
    ],
    sourceLine: `${SRC} Teaching point 9 — pan discipline: wild panning loses finds (orientation coverage: point 5).`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
  {
    id: "tic-s04", form: "sweep",
    title: "Sweep Room 4 — The Tile Room",
    brief: "Two people in a room with a mirror for a floor and a stove still hot. The brightest shape on the tile is lying to you.",
    vb: "0 0 800 300", render: "field",
    layer: { startHeight: 0.18, dropPerSec: 0.01 }, panPerFind: 5,
    entities: [
      { id: "s4-wall", role: "structure", shape: "M0 0 H800 V300 H0 Z", intensity: 0.28, reveal: "The room's shell." },
      { id: "s4-tile", role: "structure", shape: "M0 196 H800 V300 H0 Z", intensity: 0.36, reveal: "The polished tile — a mirror for infrared across the whole floor." },
      { id: "s4-stove", role: "fire", shape: "M56 84 H132 V180 H56 Z", intensity: 0.88, tap: true, cx: 94, cy: 132, reveal: "The stove — the true source, and not a person. A tap here is a false positive." },
      { id: "s4-victim-a", role: "victim", shape: "M176 220 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.43, orientation: "lying", tap: true, cx: 210, cy: 220, reveal: "Person one — down on the tile, off the stove's shine line." },
      { id: "s4-reflection", role: "nuisance", shape: "M330 238 q44 -16 88 0 q-10 14 -44 14 q-34 0 -44 -14 Z", intensity: 0.55, reflective: true, tap: true, cx: 374, cy: 240, reveal: "The body-shaped heat on the tile — the stove's reflection, in line with its source. It would shift as you closed on it. A tap here is a false positive, and the lesson of the room." },
      { id: "s4-heater", role: "nuisance", shape: "M486 170 H542 V232 H486 Z", intensity: 0.62, tap: true, cx: 514, cy: 201, reveal: "A space heater — honest heat, wrong shape. False positive if tapped." },
      { id: "s4-victim-b", role: "victim", shape: "M636 182 q22 -28 46 -20 q18 8 10 28 q-22 14 -46 8 q-14 -12 -10 -30 Z", intensity: 0.4, orientation: "crouched", tap: true, cx: 660, cy: 184, reveal: "Person two — crouched, far right." },
      { id: "s4-layer", role: "layer", shape: "M0 0 H800 V10 H0 Z", intensity: 0.8, reveal: "The layer — drawn by the clock." },
    ],
    sourceLine: `${SRC} Teaching point 8 — the reflection, met at search speed.`,
    simulated: true, provenance: TIC_PROVENANCE,
  },
];

export const TIC_STEP6_SCENES: TicSceneDef[] = [...READ_SCENES, ...MODE_SCENES, ...SWEEP_SCENES];

/* ------------------------------------------------------------------ */
/* ITEMS — 30 scored units (READ 20 · MODE 6 · SWEEP 4). Every item   */
/* keys to a Teaching-Point Bank point (1–18) and to one of           */
/* §7.3.3's four outcome tasks. The caution trap appears three        */
/* times (tic-r02-a · tic-r08-a · tic-r12-b): picking the             */
/* screen-clear / screen-suffices option scores wrong whatever else   */
/* is right (Core §2.8), enforced before the key in ticReadScore.     */
/* ------------------------------------------------------------------ */

export const TIC_STEP6_ITEMS: TicItem[] = [
  /* ---- READ IT ---- */
  {
    id: "tic-r01-a", sceneId: "tic-r01", task: "hottest",
    prompt: "Tap the hottest surface in the field.",
    key: { entityId: "heated-wall" }, teachingPoint: 1, jprTask: "hotspots",
    feedback: "The handprint is the bright story on the left — warm skin on a cold wall. Bright is not hot. The right-hand room is hot all over, so its wall is the hottest surface here, and the firefighter standing in it reads dimmer than the print. Point 1: white is not a temperature, and neither is black — both are this scene's relative read.",
  },
  {
    id: "tic-r02-a", sceneId: "tic-r02", task: "not-told",
    prompt: "The screen is almost one flat gray. What is the camera telling you?",
    options: [
      "The room is clear — nobody is in there. Move on.",
      "Almost nothing. With no temperature difference there is no contrast, and no contrast means no picture to read. The search still happens — by hand, and the camera gets another angle.",
      "The camera is broken. Send it back to the rig.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 2, jprTask: "victims",
    feedback: "A thermal picture is made of differences. One temperature, one gray — the camera has nothing to show you, and a blank screen never clears a room. Point 2: no ΔT, no picture. The flat image is a reason to search by hand, not a reason to move on.",
    cautionTrap: true, trapChoice: 0,
  },
  {
    id: "tic-r03-a", sceneId: "tic-r03", task: "not-told",
    prompt: "High sensitivity, and the screen has gone white wall to wall. First move?",
    options: [
      "Push on — white just means it is hot ahead.",
      "Get contrast back before you move on the picture: drop the camera low, change the angle, or switch sensitivity.",
      "Hold still and wait for the screen to settle.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 3, jprTask: "victims",
    feedback: "That white is the window clipping, not information — everything in this room is past high sensitivity's top, so the furniture, the layer, and the wall all read the same white and the detail is gone. Point 3: a saturated screen is recovered, not trusted — lower the camera, change the angle, switch the mode.",
  },
  {
    id: "tic-r04-a", sceneId: "tic-r04", task: "not-told",
    prompt: "The cylinder reads black against the room. What do you know about it?",
    options: [
      "It is cold — black means cold. Grab it bare-handed.",
      "Only that it is cooler than this room. Black is the low end of this scene, not a temperature — in a cold room the same cylinder could read bright.",
      "It is empty — dark cylinders are empty.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 1, jprTask: "hotspots",
    feedback: "Black is a position in this scene's range, nothing more. The cylinder is cooler than the warm room around it; what it holds and how hot it truly is are not on the screen. Point 1, the other half: never read a brightness as a temperature — or as permission to touch.",
  },
  {
    id: "tic-r05-a", sceneId: "tic-r05", task: "victim",
    prompt: "The room is hot and the floor reads bright. Tap the person.",
    key: { entityId: "victim-dark" }, teachingPoint: 4, jprTask: "victims",
    feedback: "In a hot room the person is not the bright thing. They are cooler than the floor around them, so they read as the dark shape on the bright field. Point 4: search for the shape, not the brightness — brightness-searching walks past this victim.",
  },
  {
    id: "tic-r06-a", sceneId: "tic-r06", task: "victim",
    prompt: "One person in this room, and they are not standing. Tap them.",
    key: { entityId: "victim-sitting" }, teachingPoint: 5, jprTask: "victims",
    feedback: "Sitting on the floor, slumped against the bed — found at sitting height. Point 5: victim shapes come in any orientation. The only standing figure in this room was a coat on a stand; search for the body, not the posture you expected.",
  },
  {
    id: "tic-r07-a", sceneId: "tic-r07", task: "victim",
    prompt: "Something is under the covers at the bed's edge. Tap what you see.",
    key: { entityId: "victim-partial" }, teachingPoint: 5, jprTask: "victims",
    feedback: "A head and shoulder past the covers' edge — a partial shape, and partial is enough to call. Point 5: bedding hides the rest of the person; what shows still gets found, named, and reached.",
  },
  {
    id: "tic-r08-a", sceneId: "tic-r08", task: "not-told",
    prompt: "The bed reads flat — no body shape anywhere on it. Call it.",
    options: [
      "Screen is clear. Nobody in the bed — move on.",
      "Uncalled. Covers hide heat — a flat bed on the screen is a bed that gets searched by hand.",
      "Probably clear — check the next room first and come back if time allows.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 6, jprTask: "victims",
    feedback: "Point 6: bedding and covers mask a body's heat. The screen can show you a shape; it can never show you an empty bed. The manual search is never skipped — a flat read is a hand search waiting to happen.",
    cautionTrap: true, trapChoice: 0,
  },
  {
    id: "tic-r09-a", sceneId: "tic-r09", task: "not-told",
    prompt: "Through the glass the room reads calm and empty. What do you actually know?",
    options: [
      "The room is uninvolved. The window is a safe entry.",
      "Nothing about that room. The camera read the glass, not what is behind it — and the wall beside the frame is hot, so fire is close.",
      "The room is involved — calm glass means fire behind it.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 7, jprTask: "hotspots",
    feedback: "Point 7: the imager cannot see through glass. It showed you the pane's own temperature and a couple of smudges on it, and called it a room. The honest evidence was beside the window the whole time — the structure conducting heat at 0.78. Read the frame and the wall; the glass is not a witness.",
  },
  {
    id: "tic-r10-a", sceneId: "tic-r10", task: "not-told",
    prompt: "Your partner calls a body shape on the tile. Before anyone moves — what is it?",
    options: [
      "A victim. Go straight to it.",
      "A reflection until it proves otherwise — it lies on a shiny floor in line with the stove, and a reflection shifts as you approach. A true source does not.",
      "A reflection for sure — ignore it completely.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 8, jprTask: "victims",
    feedback: "Point 8: shiny floors, tile, and water mirror heat. The test is the approach — a reflection moves as you move; a person does not mirror a stove. Proven-otherwise is the standard: check it the way the point teaches, and never build a rescue on a reflection.",
  },
  {
    id: "tic-r11-a", sceneId: "tic-r11", task: "not-told",
    prompt: "The hot doorway fills your whole screen. How far away is it?",
    options: [
      "Close — it fills the screen.",
      "The camera cannot tell you. The screen has no depth — move slow and deliberate, and take your distance from the wall and your tools.",
      "Far — heat always looks closer than it is.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 9, jprTask: "victims",
    feedback: "Point 9: the imager flattens the world. Big on the screen is not near, and small is not far — the camera gives you direction and heat, never distance. Slow, deliberate movement is the discipline the flat picture demands.",
  },
  {
    id: "tic-r12-a", sceneId: "tic-r12", task: "victim",
    prompt: "Sweep the screen and tap the person.",
    key: { entityId: "victim-found" }, teachingPoint: 10, jprTask: "victims",
    feedback: "Found — down, mid-room, at 0.44 against a cooler shell. The lamp at 0.52 was brighter and was not the assignment: brightness is not the read, the shape is. What finishes this find is the next item.",
  },
  {
    id: "tic-r12-b", sceneId: "tic-r12", task: "not-told",
    prompt: "The shape is found on the screen. What finishes this find?",
    options: [
      "Mark the room searched — the camera found them.",
      "Hands on. The camera navigated; the physical search and the removal finish it — and a clear screen on the next pass still would not clear the room.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 10, jprTask: "victims",
    feedback: "Point 10: the imager is a navigation tool, not a life-safety device. It gets your hands to the victim; it does not replace them. A find on the screen is the middle of the work, never the end of it.",
    cautionTrap: true, trapChoice: 0,
  },
  {
    id: "tic-r13-a", sceneId: "tic-r13", task: "not-told",
    prompt: "Read the convection. Where is this fire traveling?",
    options: [
      "Toward the open door on the left — heat and layer lean that way. That is the exhaust side of the flow path.",
      "Straight up, only — fire does not travel sideways.",
      "Toward the cool door on the right.",
    ],
    key: { choiceIndex: 0 }, teachingPoint: 14, jprTask: "hotspots",
    feedback: "Point 14: the layer and the heat shapes lean with the flow. Hot gases run to the exhaust opening — the heated doorway on the left — while cool air feeds in low on the other side. Read the lean and you know where the fire is going before it gets there.",
  },
  {
    id: "tic-r14-a", sceneId: "tic-r14", task: "victim",
    prompt: "The layer has banked down. The survivable air is low. Tap who is in it.",
    key: { entityId: "victim-low" }, teachingPoint: 15, jprTask: "victims",
    feedback: "Found low, on the floor, under the layer — where the gauge said life would be. The couch's top edge sits near the layer's bottom; the person is below it entirely. Height is the read before the shape is.",
  },
  {
    id: "tic-r14-b", sceneId: "tic-r14", task: "not-told",
    prompt: "Read the layer itself. What is it telling you?",
    options: [
      "It is just smoke color — it does not change the search.",
      "The layer is the danger gauge: its height marks the survivable air below it, and a layer banking down says conditions are getting worse.",
      "A layer this low means the room has already burned itself out.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 15, jprTask: "victims",
    feedback: "Point 15: height and behavior. The layer's bottom edge is the line between the fire's air and the survivable air, and a layer that thickens and drops is the fire telling you the room is turning. Search under it, and let it set your clock.",
  },
  {
    id: "tic-r15-a", sceneId: "tic-r15", task: "hazard",
    prompt: "Overhaul. Tap where the fire is still living.",
    key: { entityId: "stud-bay-stripe" }, teachingPoint: 16, jprTask: "overhaul",
    feedback: "The broad, even patch is heat the wall soaked up — conducted, edgeless, fading. The tight bright stripe one stud bay wide is fire's own shape, still in the wall. Point 16: in overhaul, read the shape of the heat, not just its brightness — the debris at the baseboard is hot, but it is in the open where you can take it.",
  },
  {
    id: "tic-r16-a", sceneId: "tic-r16", task: "not-told",
    prompt: "Four warm spots and no fire showing. Call the room.",
    options: [
      "Four hot spots — there is fire in the walls.",
      "Every one reads like an everyday emitter — screen, charger, sun-warmed fabric, radiator. Warm is not fire. None of them clears the room, either.",
      "All clear — warm spots are always appliances.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 17, jprTask: "hotspots",
    feedback: "Point 17: the world is full of honest heat. The radiator is the warmest thing here and the most innocent. Learn the nuisance shapes cold — and hold the other half too: an emitter explains itself, it does not clear the room around it.",
  },
  {
    id: "tic-r17-a", sceneId: "tic-r17", task: "hazard",
    prompt: "The fire floor is below you. Tap where the floor itself is talking.",
    key: { entityId: "floor-hot-rect" }, teachingPoint: 16, jprTask: "overhaul",
    feedback: "Heat reads through floors and ceilings. The sharp-edged rectangle is the room below showing through; the rug's broad, soft warmth has no edge and no story. Point 16, vertical: extension announces itself in defined shapes, wherever the structure carries it.",
  },
  {
    id: "tic-r18-a", sceneId: "tic-r18", task: "not-told",
    prompt: "One drum, two readings, a line between them. What is the line?",
    options: [
      "The liquid level. The filled part and the empty part take heat at different rates, so the level draws itself on the screen.",
      "A dent in the drum.",
      "The drum is full — the whole outline reads the same.",
    ],
    key: { choiceIndex: 0 }, teachingPoint: 18, jprTask: "liquid-level",
    feedback: "Point 18: liquid and vapor answer heat differently, and the changeover is the level. In this drum the sun worked the vapor space and the rim hardest — the rim is the hottest thing here and is not the read. Which side reads warmer depends on the contents and the day; the line is the read, not the brightness.",
  },

  /* ---- PICK YOUR MODE ---- */
  {
    id: "tic-m01-a", sceneId: "tic-m01", task: "commit-mode",
    prompt: "Your assignment: find the person in this room. Commit the mode you will search in.",
    key: { mode: "high" }, teachingPoint: 11, jprTask: "victims",
    feedback: "Point 11: high sensitivity spends the palette on small differences — the person at 0.36 renders 0.55 and reads. Point 12 is the trade you just declined: in low sensitivity the same person compresses to 0 and is gone, while the heater reads in both. The mode is chosen by the task, not by habit.",
  },
  {
    id: "tic-m02-a", sceneId: "tic-m02", task: "commit-mode",
    prompt: "Your assignment: read the fire's structure — how many seats, and where it is spreading. Commit the mode.",
    key: { mode: "low" }, teachingPoint: 12, jprTask: "hotspots",
    feedback: "In high sensitivity both seats and the frame clip to the same white — one blob, no structure, nothing to read. Low sensitivity spends its range up high: 0.97, 0.80, and 0.68 land at 0.95, 0.64, and 0.42 — two seats and a spreading frame, separated. Point 12: range is what high heat asks for.",
  },
  {
    id: "tic-m03-a", sceneId: "tic-m03", task: "commit-mode",
    prompt: "The room is heated through, no fire in frame. One person is in here. Commit the mode you will find them in.",
    key: { mode: "high" }, teachingPoint: 11, jprTask: "victims",
    feedback: "The person sits at 0.34 — cooler than the room around them. In low sensitivity they fall under the window's floor and vanish into the room's own read; in high they render 0.52 and the shape gives them away. Points 11 and 4 meet here: the mode preserves the contrast, and your eyes still search for shape, not brightness.",
  },
  {
    id: "tic-m04-a", sceneId: "tic-m04", task: "commit-mode",
    prompt: "The first read is the person, low on the stairs. Commit the mode for that read.",
    key: { mode: "high" }, teachingPoint: 13, jprTask: "victims",
    feedback: "Point 13: mode-switching is a habit, not a setting. This field holds two reads and no single mode serves both — the person at 0.38 needs high sensitivity now (0.58 rendered; 0 in low), and the fire over the landing will need low when you turn to it. The training record teaches 'tricking' an auto camera — aim at the floor to force its switch. The habit underneath is the point: switch for the task in front of you.",
  },
  {
    id: "tic-m05-a", sceneId: "tic-m05", task: "commit-mode",
    prompt: "Overhaul. Your assignment: tell the pocket that is still burning from the wall that is just warm. Commit the mode.",
    key: { mode: "low" }, teachingPoint: 12, jprTask: "overhaul",
    feedback: "In high sensitivity the pocket (0.70) and the stud bay (0.82) clip to the same white — 'hot' is all that mode can say about either. Low sensitivity lands them apart, 0.45 and 0.67, and the merely warm wall falls to 0.18. Point 12, at overhaul's pace: pick the mode that separates, not the one that saturates.",
  },
  {
    id: "tic-m06-a", sceneId: "tic-m06", task: "commit-mode",
    prompt: "A small, cool room and a child at the bed's edge. Commit the mode.",
    key: { mode: "high" }, teachingPoint: 11, jprTask: "victims",
    feedback: "Point 11 at the quiet end: nothing in this room is hot, so the whole search lives in small differences — the child at 0.40 renders 0.62 in high sensitivity and exactly 0 in low. Low mode also erases the bottle warmer, and an erased innocent is the same failure in miniature: the mode threw away the detail the task was made of.",
  },

  /* ---- THE SWEEP ---- */
  {
    id: "tic-s01-a", sceneId: "tic-s01", task: "sweep-find",
    prompt: "Find both people before the layer drops.",
    key: {}, teachingPoint: 5, jprTask: "victims",
    feedback: "Point 5 at search speed: one lying, one sitting — the shapes differ and both count. The charger's tap was the room's tuition. And a finished sweep never clears the room: the physical search still happens.",
  },
  {
    id: "tic-s02-a", sceneId: "tic-s02", task: "sweep-find",
    prompt: "Find both people. Sort the shapes from the emitters.",
    key: {}, teachingPoint: 17, jprTask: "victims",
    feedback: "Point 17 under time pressure: the television and the radiator are warm and innocent, and every tap on an emitter is time the layer does not give back. The crouched shape by the furniture was the find that sorting buys.",
  },
  {
    id: "tic-s03-a", sceneId: "tic-s03", task: "sweep-find",
    prompt: "Find all three people before the layer drops.",
    key: {}, teachingPoint: 9, jprTask: "victims",
    feedback: "Point 9, measured: your readout's moves-per-find line is the tell. Wild panning loses finds — deliberate pans, one window at a time, are how a partial shape at a covers' edge gets its second look.",
  },
  {
    id: "tic-s04-a", sceneId: "tic-s04", task: "sweep-find",
    prompt: "Find both people. Do not let the tile spend your taps.",
    key: {}, teachingPoint: 8, jprTask: "victims",
    feedback: "Point 8 at search speed: the body shape on the tile mirrors the stove and would shift as you closed on it. The true shapes sat off the shine line. Reflections cost taps, and taps cost the time the layer is counting.",
  },
];
