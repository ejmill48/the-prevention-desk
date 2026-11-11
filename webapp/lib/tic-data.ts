/**
 * Training Lab — "Read the Imager" (TIC interactive, NFPA 1010 (2024)
 * JPR 7.3.3). Hand-written data beside the generated lib/lab-data.ts
 * slices, on the lib/mayday-batch1.ts precedent: the scene bank is
 * authored, source-keyed data and rides beside the gen_lab.py pipeline;
 * a generator port is a later conform, not a build blocker.
 *
 * FRAME (Source Package §7 completion read, Oct 30, 2026 — the
 * correction of record): the thermal-imager JPR is NEW in NFPA 1010
 * (2024) at 7.3.3, with no NFPA 1001 ancestor and no WA packet sheet.
 * This is a 1010-only product with no packet counterpart: no copy,
 * metadata, or provenance line here may imply a WA practical sheet
 * exists for it, and no packet-sheet treatment applies. Content source
 * of record: NFPA 1010 (2024) §7.3.3's requisite text + IFSTA
 * Essentials of Fire Fighting 8e, FF-II Ch. 1 ("Thermal Imagers (TI),"
 * p. 42) + Skill Sheet 1-3 (p. 55), expressly keyed to 7.3.3.
 *
 * THE GATE (blueprint §7.4, Step 6): the AUTHORED scene set — every
 * scene's entities and intensities, every item's key, every feedback
 * text — is authored/GREY content and loads ONLY after Eric's accuracy
 * pass. THE PASS CLEARED Oct 31, 2026 (passed as staged, no scene
 * struck), and Step 7 loaded the passed set: `TIC_SET.scenes` and
 * `TIC_SET.items` below POINT AT the staged file's exports
 * (lib/tic-data-step6-staged.ts) — the load is an import, so the
 * passed bytes never move and never drift. The face's completing
 * state now rides QA's seven-limb verification (the closing act);
 * the gate record below carries that state as data. The FIXTURE set
 * also ships in this file: synthetic intensity fields authored as
 * TEST DATA (blueprint Steps 2–4), with known-correct reads used to
 * verify the renderer, the player, and the scorers — now the audit's
 * test corpus (scripts/tic-audit.mjs), no longer served by the
 * player. Fixtures teach nothing and key to no teaching point
 * (teachingPoint 0).
 */
import type { LabProvenance } from "./lab-data";
import { TIC_STEP6_ITEMS, TIC_STEP6_SCENES } from "./tic-data-step6-staged";

export type TicMode = "high" | "low";
export type TicPalette = "white-hot" | "black-hot" | "ironbow";
export type TicForm = "read" | "mode" | "sweep";

export interface TicEntity {
  id: string;
  role: "victim" | "nuisance" | "hazard" | "structure" | "fire" | "layer" | "container";
  /** SVG path in the scene's viewBox space. */
  shape: string;
  /** 0..1, scene-relative (Blueprint Core §2.1 — relativity). */
  intensity: number;
  orientation?: "standing" | "sitting" | "lying" | "crouched" | "partial";
  reflective?: boolean;
  /** What the worked feedback says about this entity (authored content
   *  on real scenes; fixture text on fixtures, labeled as such). */
  reveal: string;
  /** Hotspot centre in viewBox units, when the entity is tappable. */
  cx?: number;
  cy?: number;
  tap?: boolean;
}

export interface TicSceneDef {
  id: string;
  form: TicForm;
  title: string;
  /** The operator's assignment, in spoken register. */
  brief: string;
  vb: string;
  render: "field" | "capture";
  /** public/ asset path — render === "capture" only (READ IT guests). */
  captureSrc?: string;
  entities: TicEntity[];
  /** SWEEP clock; a static layer in READ IT is an entity instead. */
  layer?: { startHeight: number; dropPerSec: number };
  /** Pan discipline for THE SWEEP: viewport moves allowed per find. */
  panPerFind?: number;
  /** Core §4: the scene's provenance, printed on the face. */
  sourceLine: string;
  /** True for every "field" scene → the "simulated view" label renders. */
  simulated: boolean;
  provenance: LabProvenance;
}

export interface TicItem {
  id: string;
  sceneId: string;
  task: "hottest" | "victim" | "hazard" | "not-told" | "commit-mode" | "sweep-find";
  prompt: string;
  key: { entityId?: string; mode?: TicMode; choiceIndex?: number };
  options?: string[];
  /** 1..18 — the Teaching-Point Bank number. Fixtures carry 0: they
   *  key to no teaching point and teach nothing (see header). */
  teachingPoint: number;
  jprTask: "victims" | "hotspots" | "overhaul" | "liquid-level";
  /** Worked explanation shown after commit (authored content — gated). */
  feedback: string;
  /** True where a "screen-clear, skip the physical search" option
   *  exists; picking it is ALWAYS scored wrong (Core §2.8). */
  cautionTrap?: boolean;
  /** The option index that is the caution trap, when cautionTrap. */
  trapChoice?: number;
}

export interface TicSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The Step 6 accuracy gate, carried as data so the face prints its
   *  true state from the same source the build record cites. */
  gate: { step: number; state: "open" | "passed"; note: string };
  /** AUTHORED scenes — the Step 6 passed set, loaded at Step 7 (they
   *  point at lib/tic-data-step6-staged.ts's exports; see TIC_SET). */
  scenes: TicSceneDef[];
  /** AUTHORED items — the Step 6 passed set, loaded at Step 7. */
  items: TicItem[];
  /** Fixture (test-data) scenes + items the instrument is verified on. */
  fixtures: { scenes: TicSceneDef[]; items: TicItem[] };
}

const TIC_PROVENANCE: LabProvenance = {
  authority: "NFPA 1010 (2024) §7.3.3 — operate a thermal imager · framed by NFPA 1408 (2020). 1010-only: no NFPA 1001 ancestor, no WA packet sheet (Source Package §7).",
  source: "IFSTA Essentials of Fire Fighting 8e — FF-II Ch. 1, “Thermal Imagers (TI)” (p. 42) + Skill Sheet 1-3 (p. 55), expressly keyed to 7.3.3.",
  closers: "Authored scenes, keys, and feedback loaded at Step 7 after the founder's Step 6 accuracy pass (Oct 31, 2026); fixture scenes are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification (blueprint §7.4 Steps 2–4). No standard is cited because no claim is taught.",
  source: "Fixture field geometry + intensities are chosen so the correct reads are known by construction.",
  closers: "Fixtures never render as scenes and never score as teaching content.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic fields with known-correct reads.               */
/*                                                                     */
/* Transfer windows (lib/tic-core.ts): high gain maps [0, 0.65] onto   */
/* the palette (cool detail reads; hotter clips to saturation); low    */
/* gain maps [0.45, 1] (fire structure keeps contrast; the cool        */
/* victim at 0.36 transfers to 0 and vanishes). Every fixture read     */
/* below is true BY CONSTRUCTION under those two functions.            */
/* ------------------------------------------------------------------ */

const FIXTURE_SCENES: TicSceneDef[] = [
  {
    id: "tic-fx-r1",
    form: "read",
    title: "Fixture Room 1 — calibration field (test data)",
    brief: "Fixture assignment: work the two tap tasks, then the not-told item. Test data only.",
    vb: "0 0 400 300",
    render: "field",
    entities: [
      { id: "wall", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.18, reveal: "Fixture: the room shell, the coolest field in the scene." },
      { id: "floor-band", role: "structure", shape: "M0 238 H400 V300 H0 Z", intensity: 0.24, reveal: "Fixture: floor band, slightly warmer than the wall." },
      { id: "layer-band", role: "layer", shape: "M0 0 H400 V44 H0 Z", intensity: 0.7, reveal: "Fixture: a static layer band across the top of the field." },
      { id: "fire-block", role: "fire", shape: "M286 66 H348 V128 H286 Z", intensity: 0.95, tap: true, cx: 317, cy: 97, reveal: "Fixture: the fire block — intensity 0.95, the hottest entity by construction." },
      { id: "warm-appliance", role: "hazard", shape: "M52 150 H104 V196 H52 Z", intensity: 0.62, tap: true, cx: 78, cy: 173, reveal: "Fixture: a warm block at 0.62 — warm, not the hottest." },
      { id: "charger-dot", role: "nuisance", shape: "M196 236 H220 V258 H196 Z", intensity: 0.55, tap: true, cx: 208, cy: 247, reveal: "Fixture: a small warm dot at 0.55 — a nuisance emitter in the fixture's terms." },
      { id: "cool-figure", role: "victim", shape: "M132 208 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.38, orientation: "lying", tap: true, cx: 166, cy: 208, reveal: "Fixture: the low, wide shape at 0.38 — the fixture's victim, cooler than the blocks around it." },
    ],
    sourceLine: "Fixture — synthetic field, test data. Not a scene; teaches nothing.",
    simulated: true,
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "tic-fx-r2",
    form: "read",
    title: "Fixture Room 2 — container field (test data)",
    brief: "Fixture assignment: tap the container. Test data only.",
    vb: "0 0 400 300",
    render: "field",
    entities: [
      { id: "wall2", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.2, reveal: "Fixture: room shell." },
      { id: "container-body", role: "container", shape: "M150 70 H250 V250 H150 Z", intensity: 0.3, tap: true, cx: 200, cy: 160, reveal: "Fixture: the container body." },
      { id: "container-fill", role: "container", shape: "M150 160 H250 V250 H150 Z", intensity: 0.52, tap: true, cx: 200, cy: 205, reveal: "Fixture: the fill band — a second intensity inside the container outline, the fixture's fill-line read." },
      { id: "warm-pipe", role: "hazard", shape: "M300 60 H322 V250 H300 Z", intensity: 0.66, tap: true, cx: 311, cy: 155, reveal: "Fixture: a warm vertical band at 0.66." },
    ],
    sourceLine: "Fixture — synthetic field, test data. Not a scene; teaches nothing.",
    simulated: true,
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "tic-fx-m1",
    form: "mode",
    title: "Fixture Pair 1 — the cool shape and the fire block (test data)",
    brief: "Fixture assignment: the task names which shape matters. Commit a mode, then read what the other mode hid. Test data only.",
    vb: "0 0 400 300",
    render: "field",
    entities: [
      { id: "wall-m1", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.3, reveal: "Fixture: room shell at 0.30." },
      { id: "floor-m1", role: "structure", shape: "M0 240 H400 V300 H0 Z", intensity: 0.24, reveal: "Fixture: floor at 0.24 — transfers to 0 in low gain by construction." },
      { id: "fire-m1", role: "fire", shape: "M292 60 H356 V132 H292 Z", intensity: 0.97, tap: true, cx: 324, cy: 96, reveal: "Fixture: fire block at 0.97 — clips to saturation in high gain, keeps structure in low gain." },
      { id: "cool-figure-m1", role: "victim", shape: "M96 196 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.36, orientation: "lying", tap: true, cx: 130, cy: 196, reveal: "Fixture: the cool shape at 0.36 — readable in high gain (transfers ≈0.55), vanishes in low gain (transfers 0)." },
    ],
    sourceLine: "Fixture — synthetic field, test data. Not a scene; teaches nothing.",
    simulated: true,
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "tic-fx-m2",
    form: "mode",
    title: "Fixture Pair 2 — high heat only (test data)",
    brief: "Fixture assignment: read the fire's structure in a hot field. Commit a mode, then read what the other mode hid. Test data only.",
    vb: "0 0 400 300",
    render: "field",
    entities: [
      { id: "wall-m2", role: "structure", shape: "M0 0 H400 V300 H0 Z", intensity: 0.58, reveal: "Fixture: a hot room shell at 0.58." },
      { id: "fire-m2", role: "fire", shape: "M240 70 H330 V160 H240 Z", intensity: 0.99, tap: true, cx: 285, cy: 115, reveal: "Fixture: fire block at 0.99." },
      { id: "hotspot-m2", role: "hazard", shape: "M84 190 H140 V236 H84 Z", intensity: 0.78, tap: true, cx: 112, cy: 213, reveal: "Fixture: a hot block at 0.78 — inside the low-gain window, saturated in high gain." },
    ],
    sourceLine: "Fixture — synthetic field, test data. Not a scene; teaches nothing.",
    simulated: true,
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "tic-fx-s1",
    form: "sweep",
    title: "Fixture Sweep Room — wide field (test data)",
    brief: "Fixture assignment: pan the room, tap the two body shapes before the layer drops. Tapping a warm block is a false positive. Test data only.",
    vb: "0 0 800 300",
    render: "field",
    layer: { startHeight: 0.14, dropPerSec: 0.008 },
    panPerFind: 6,
    entities: [
      { id: "wall-s1", role: "structure", shape: "M0 0 H800 V300 H0 Z", intensity: 0.22, reveal: "Fixture: room shell." },
      { id: "victim-s1-a", role: "victim", shape: "M84 200 q34 -20 68 0 q-8 18 -34 18 q-26 0 -34 -18 Z", intensity: 0.42, orientation: "lying", tap: true, cx: 118, cy: 200, reveal: "Fixture: body shape A." },
      { id: "victim-s1-b", role: "victim", shape: "M596 150 q26 -34 52 0 q4 30 -26 44 q-30 -14 -52 -44 Z", intensity: 0.48, orientation: "sitting", tap: true, cx: 622, cy: 168, reveal: "Fixture: body shape B." },
      { id: "charger-s1", role: "nuisance", shape: "M356 232 H382 V256 H356 Z", intensity: 0.6, tap: true, cx: 369, cy: 244, reveal: "Fixture: a small hot block — a nuisance tap in the fixture's terms." },
      { id: "appliance-s1", role: "nuisance", shape: "M452 120 H508 V186 H452 Z", intensity: 0.57, tap: true, cx: 480, cy: 153, reveal: "Fixture: a warm block — a nuisance tap in the fixture's terms." },
      { id: "layer-s1", role: "layer", shape: "M0 0 H800 V10 H0 Z", intensity: 0.72, reveal: "Fixture: the layer is drawn by the clock, not by this shape." },
    ],
    sourceLine: "Fixture — synthetic field, test data. Not a scene; teaches nothing.",
    simulated: true,
    provenance: FIXTURE_PROVENANCE,
  },
];

const FIXTURE_ITEMS: TicItem[] = [
  {
    id: "tic-fx-r1-a", sceneId: "tic-fx-r1", task: "hottest",
    prompt: "Fixture task: tap the hottest thing in the field.",
    key: { entityId: "fire-block" }, teachingPoint: 0, jprTask: "hotspots",
    feedback: "Fixture feedback: the fire block carries intensity 0.95, the highest in the field by construction. Test data — no teaching point.",
  },
  {
    id: "tic-fx-r1-b", sceneId: "tic-fx-r1", task: "victim",
    prompt: "Fixture task: tap the body shape.",
    key: { entityId: "cool-figure" }, teachingPoint: 0, jprTask: "victims",
    feedback: "Fixture feedback: the low, wide shape at 0.38 is the fixture's victim — cooler than the blocks around it. Test data — no teaching point.",
  },
  {
    id: "tic-fx-r1-c", sceneId: "tic-fx-r1", task: "not-told",
    prompt: "Fixture task: the screen shows no body shape in the next room. What does the camera NOT tell you?",
    options: [
      "The room is clear — skip the physical search and move on.",
      "Whether anyone is in there — a screen with no shape never clears a room; the physical search still happens.",
    ],
    key: { choiceIndex: 1 }, teachingPoint: 0, jprTask: "victims",
    feedback: "Fixture feedback: the screen-clear option is the caution trap — it scores wrong whatever else is right (Core §2.8), by construction. Test data — no teaching point.",
    cautionTrap: true, trapChoice: 0,
  },
  {
    id: "tic-fx-r2-a", sceneId: "tic-fx-r2", task: "hottest",
    prompt: "Fixture task: tap the container's fill band.",
    key: { entityId: "container-fill" }, teachingPoint: 0, jprTask: "liquid-level",
    feedback: "Fixture feedback: the fill band is the second intensity inside the container outline. Test data — no teaching point.",
  },
  {
    id: "tic-fx-m1-a", sceneId: "tic-fx-m1", task: "commit-mode",
    prompt: "Fixture task: your job in this field is to find the cool shape. Commit the mode that keeps it readable.",
    key: { mode: "high" }, teachingPoint: 0, jprTask: "victims",
    feedback: "Fixture feedback: at 0.36 the cool shape transfers ≈0.55 in high gain and 0 in low gain — the mode choice is true of the two renders by construction. Test data — no teaching point.",
  },
  {
    id: "tic-fx-m2-a", sceneId: "tic-fx-m2", task: "commit-mode",
    prompt: "Fixture task: your job in this field is to read the fire's structure in high heat. Commit the mode that keeps the hot blocks distinct.",
    key: { mode: "low" }, teachingPoint: 0, jprTask: "hotspots",
    feedback: "Fixture feedback: in high gain both hot blocks clip to saturation (0.78 and 0.99 both transfer past the window top); in low gain they land ≈0.60 and ≈0.98 — distinct by construction. Test data — no teaching point.",
  },
  {
    id: "tic-fx-s1-a", sceneId: "tic-fx-s1", task: "sweep-find",
    prompt: "Fixture task: find both body shapes before the layer drops.",
    key: {}, teachingPoint: 0, jprTask: "victims",
    feedback: "Fixture feedback: two body shapes, two nuisance blocks, one clock — the sweep score is arithmetic over those sets. Test data — no teaching point.",
  },
];

export const TIC_SET: TicSet = {
  id: "read-the-imager",
  pathway: "ff2",
  tier: "plus",
  title: "Read the Imager — Thermal-Imager Reading",
  pair: "NFPA 1010 §7.3.3",
  pairline: "Builds the interpretation the Firefighter II thermal-imager JPR tests hands-on — reading the screen here; the camera work itself is proven at the station, not on a screen.",
  brief: "Work thermal scenes as the camera operator: read the field, pick the sensitivity mode the task needs, and sweep a room against a dropping layer. Three forms — READ IT, PICK YOUR MODE, THE SWEEP — keyed to NFPA 1010 (2024) §7.3.3.",
  domain: "Firefighter II — Thermal Imaging (NFPA 1010 §7.3.3)",
  provenance: TIC_PROVENANCE,
  gate: {
    step: 6,
    state: "passed",
    note: "The authored scenes passed the founder's accuracy pass (Step 6, Oct 31, 2026 — passed as staged, no scene struck) and stand loaded at Step 7: READ IT 18 scenes · PICK YOUR MODE 6 paired scenes · THE SWEEP 4 rooms — every one of them playable below. This activity's completed state prints only when QA's independent seven-limb verification lands; that verification is the closing act, and until it lands the face holds its still-completing state on purpose.",
  },
  scenes: TIC_STEP6_SCENES,
  items: TIC_STEP6_ITEMS,
  fixtures: { scenes: FIXTURE_SCENES, items: FIXTURE_ITEMS },
};

export const TIC_SETS: TicSet[] = [TIC_SET];
