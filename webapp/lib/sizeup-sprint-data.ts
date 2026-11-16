/**
 * Training Lab — "Size-Up Sprint" (New Training Formats §3, Oct 29,
 * 2026, approved as filed at the CEO seat the same day): a scene
 * drops, sixty seconds, four structured calls IN ORDER —
 * construction · occupancy · the hazard that matters most · first
 * action — each a fast pick from four. The clock is the game: it
 * starts when the scene drops (this format's distinction from the
 * fused Red Tag, whose scene phase is untimed). The reveal walks
 * the SAME scene cue by cue and scores the calls against the read
 * the scene actually supports — coverage language, never a grade.
 * A sprint is five scenes; the streak is the retention hook.
 *
 * Hand-written data beside the generated lib/lab-data.ts slices, on
 * the lib/tic-data.ts / lib/redtag-data.ts precedent. The route is
 * the static sibling /lab/size-up (route-validity STATIC_SIBLINGS
 * carried it from the presence build); the set is deliberately NOT
 * a LAB_CARDS/[activity] member — the [activity] ids sizeup1/
 * sizeup2 are the Size-Up STUDIO (the untimed full-length form on
 * the generated `sizeup` kind), and Reading Smoke rides the `smoke`
 * kind beside them. Three forms, three registrations, one family:
 * the Studio works the read at length, Reading Smoke trains the
 * plume read, the Sprint prices the first minute. Nothing here
 * touches the generated slices or the smoke build's files.
 *
 * THE ACCURACY GATE (the format filing's own pass class — "each
 * scene's verified read is an accuracy item — scenes land in
 * verified batches for his pass, exactly as Field Training topics
 * did"): THE PASS CLEARED Oct 31, 2026 (all five scenes passed
 * as staged, reads as keyed, no scene struck), and this landing
 * act loads the passed set (the TIC Step 6 → Step 7 pattern):
 * `SU_SET.scenes` below POINTS AT the staged file's export
 * (lib/sizeup-sprint-data-staged.ts) — the load is an import, so
 * the passed bytes never move and never drift. The gate state
 * rides as data below, so the face prints its true state from the
 * same source the records cite. The staged batch takes the
 * worked-scene form the Red Tag conform admits ("a scene
 * (photograph or worked scene)"): the estate's verified
 * photographic well holds no five building scenes whose reads
 * could be verified cue by cue in-tree, and DVIDS sourcing stands
 * dropped by Eric's word (Oct 31, 2026) — the reads are what his
 * pass judged, scene by scene. The FIXTURE set — synthetic drawn
 * scenes whose calls are true BY CONSTRUCTION under a
 * plainly-labeled fixture building set — retires to the audit
 * corpus: test data for the instrument, no longer served by the
 * player.
 */
import type { LabProvenance } from "./lab-data";
import { SU_STAGED_SCENES } from "./sizeup-sprint-data-staged";

/** The four calls, in the format's order. The call set is data so
 *  the FI variant (occupancy · egress state · protection state ·
 *  first write-up, the filing's words) rides the same engine as a
 *  later set without a second player. */
export type SuCallId = "construction" | "occupancy" | "hazard" | "action";

export const SU_CALL_ORDER: SuCallId[] = ["construction", "occupancy", "hazard", "action"];

export const SU_CALL_LABELS: Record<SuCallId, string> = {
  construction: "Construction",
  occupancy: "Occupancy",
  hazard: "The hazard that matters most",
  action: "First action",
};

export interface SuCallDef {
  id: SuCallId;
  /** Exactly four options; `key` indexes the read the scene supports. */
  options: string[];
  key: number;
}

/** One stop on the reveal walk: a cue ON the scene (x/y in the
 *  scene's viewBox) that speaks for exactly one call. The reveal
 *  walks cues in SU_CALL_ORDER, scene order inside a call. */
export interface SuCue {
  id: string;
  callId: SuCallId;
  x: number;
  y: number;
  text: string;
}

export interface SuSceneDef {
  id: string;
  title: string;
  /** The assignment, in spoken register. */
  brief: string;
  vb: string;
  /** Worked-scene SVG inner markup — a scene is DATA first,
   *  picture second (the TicScene/RedTagScene discipline). */
  art: string;
  /** The four calls, in SU_CALL_ORDER. */
  calls: SuCallDef[];
  /** The reveal walk. Every call carries at least one cue; every
   *  cue's point stands on the feature its text names (the audit
   *  asserts bounds; the pass judges the reads). */
  cues: SuCue[];
  /** The scene window in seconds — the clock that starts when the
   *  scene drops. 60 on authored scenes (the format's number);
   *  fixtures calibrate shorter and say so. */
  sprintSec: number;
  /** The one-line read the scene supports — the reveal's close. */
  readLine: string;
  /** Worked explanation shown at the reveal (either way). */
  feedback: string;
  sourceLine: string;
  provenance: LabProvenance;
}

export interface SuSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The accuracy gate, carried as data (the tic-data.ts pattern). */
  gate: { step: string; state: "open" | "passed"; note: string };
  /** Scenes in one sprint (the format's unit: five). */
  sprintSize: number;
  /** AUTHORED scenes — the accuracy-passed set, loaded by import
   *  from lib/sizeup-sprint-data-staged.ts (the TIC Step 7
   *  pattern); the player serves these while the gate stands
   *  "passed". */
  scenes: SuSceneDef[];
  /** Fixture (test-data) scenes — construction-true, teaching
   *  nothing; the audit's test corpus, no longer served. */
  fixtures: SuSceneDef[];
}

const SU_PROVENANCE: LabProvenance = {
  authority: "The Size-Up Sprint format of record (New Training Formats, App Invention Lane, Oct 29, 2026, §3 — approved as filed at the CEO seat): sixty-second scene calls, four in order, the reveal walking the same scene cue by cue.",
  source: "Authored scenes are worked scenes composed at the App desk on FF-I/FF-II size-up doctrine (construction · occupancy · hazard · first action); their reads are authored application, staged for the accuracy pass — no scene serves as scored truth before it.",
  closers: "Each scene's verified read is Eric's accuracy class, in verified batches, exactly as Field Training topics were: the authored set passed the accuracy gate (Oct 31, 2026, as staged) and stands loaded from lib/sizeup-sprint-data-staged.ts. Fixture scenes are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No doctrine is taught: the fixture building set is invented and labeled as such on its face.",
  source: "Fixture geometry + call keys are chosen so the supported read is known by construction.",
  closers: "Fixtures key to no real building, no real read, and score as mechanics practice only.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic drawn scenes with construction-true reads.     */
/* The fixture building set is invented (Fixture Blocks A/B); every    */
/* key below is true BY CONSTRUCTION: the drawing shows exactly the    */
/* features the keyed options name, and no real doctrine is asserted.  */
/* Fixture window: 45 s (calibration — the format's 60 s is the        */
/* authored window; the fixtures say so on their faces).               */
/* ------------------------------------------------------------------ */

const FIXTURE_SCENES: SuSceneDef[] = [
  {
    id: "su-fx-1",
    title: "Fixture Scene 1 — the fixture block with the pitched cap (test data)",
    brief: "Fixture assignment: the scene is live and the clock is running. Four calls, in order. Test data only.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><path d=\"M60 120 L200 55 L340 120\" fill=\"none\" stroke=\"#0D0E11\" stroke-width=\"3.5\"/><path d=\"M60 120 H340\" stroke=\"#0D0E11\" stroke-width=\"2\"/><rect x=\"60\" y=\"120\" width=\"280\" height=\"130\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"150\" y=\"136\" width=\"100\" height=\"20\" fill=\"#0D0E11\"/><text x=\"200\" y=\"151\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"11\" fill=\"#F7F4EE\">FIXTURE STORAGE</text><rect x=\"86\" y=\"196\" width=\"28\" height=\"54\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"250\" y=\"180\" width=\"34\" height=\"26\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"312\" cy=\"238\" r=\"9\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"330\" cy=\"238\" r=\"9\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"321\" cy=\"222\" r=\"9\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 0, options: [
        "Fixture pitched cap — straight rafters over block walls",
        "Fixture flat cap — a slab over block walls",
        "Fixture curved cap — bent sheets over block walls",
        "Fixture open shed — posts, no walls",
      ] },
      { id: "occupancy", key: 2, options: [
        "Fixture lodging — guests sleeping here",
        "Fixture assembly — crowds gathering here",
        "Fixture storage — goods kept; nobody living or gathering",
        "Fixture hazard plant — fixture chemicals made here",
      ] },
      { id: "hazard", key: 1, options: [
        "The fixture sign band fading in the sun",
        "The fixture drums parked tight against the wall, under the eave",
        "The fixture door standing shut",
        "The fixture window with its curtain drawn",
      ] },
      { id: "action", key: 3, options: [
        "Read the fixture sign band aloud to the crew",
        "Count the fixture windows and file the count",
        "Walk the fixture block once more, slower",
        "Name the drums in the size-up and keep crews clear of that wall until they are moved",
      ] },
    ],
    cues: [
      { id: "fx1-c1", callId: "construction", x: 130, y: 82, text: "The cue was the pitched cap — two straight rafter slopes meeting at one ridge, drawn plain. Nothing curved, nothing flat." },
      { id: "fx1-c2", callId: "occupancy", x: 200, y: 146, text: "The cue was the sign band: FIXTURE STORAGE — goods are kept here; nobody sleeps here, nobody gathers here." },
      { id: "fx1-c3", callId: "hazard", x: 321, y: 230, text: "The cue was the drum cluster — three drums parked tight against the wall, under the eave line." },
      { id: "fx1-c4", callId: "action", x: 200, y: 266, text: "The cue for the call was the same drum cluster: the first action names it in the size-up and holds crews off that wall until the drums move." },
    ],
    sprintSec: 45,
    readLine: "Fixture read: pitched cap over block walls · storage · the drums at the wall · name them and hold that wall. Test data — the read is true by construction.",
    feedback: "Fixture feedback: every key is the feature the drawing actually shows — the pitched cap, the storage sign, the drums at the wall. The sprint prices the first look, not the doctrine. Test data — no teaching point.",
    sourceLine: "Fixture — synthetic drawn scene + invented fixture building set, test data. Not a building; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "su-fx-2",
    title: "Fixture Scene 2 — the fixture block with the flat cap (test data)",
    brief: "Fixture assignment: the scene is live and the clock is running. Four calls, in order. Test data only.",
    vb: "0 0 400 300",
    art: "<rect x=\"30\" y=\"20\" width=\"340\" height=\"260\" fill=\"#F7F4EE\" stroke=\"none\"/><rect x=\"70\" y=\"118\" width=\"260\" height=\"12\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"182\" y=\"100\" width=\"36\" height=\"18\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><path d=\"M188 115 L212 103\" stroke=\"#B3271E\" stroke-width=\"2\"/><rect x=\"70\" y=\"130\" width=\"260\" height=\"120\" fill=\"#fff\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"160\" y=\"140\" width=\"80\" height=\"18\" fill=\"#0D0E11\"/><text x=\"200\" y=\"154\" text-anchor=\"middle\" font-family=\"sans-serif\" font-size=\"11\" fill=\"#F7F4EE\">FIXTURE SHOPS</text><rect x=\"86\" y=\"196\" width=\"40\" height=\"54\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"140\" y=\"196\" width=\"40\" height=\"54\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"220\" y=\"196\" width=\"40\" height=\"54\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><path d=\"M322 168 V250 M314 176 L322 168 L330 176 M314 200 L330 200 M314 224 L330 224\" stroke=\"#5A6570\" stroke-width=\"2.5\" fill=\"none\"/><path d=\"M30 250 H370\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/>",
    calls: [
      { id: "construction", key: 2, options: [
        "Fixture pitched cap — straight rafters over block walls",
        "Fixture curved cap — bent sheets over block walls",
        "Fixture flat cap — a slab over block walls, parapet at the edge",
        "Fixture open shed — posts, no walls",
      ] },
      { id: "occupancy", key: 0, options: [
        "Fixture shops — goods sold across counters",
        "Fixture storage — goods kept; nobody gathering",
        "Fixture lodging — guests sleeping here",
        "Fixture school — classes in rows",
      ] },
      { id: "hazard", key: 3, options: [
        "The fixture ladder hooked on the right wall",
        "The fixture storefront glass standing in a row",
        "The fixture sign band over the shops",
        "The fixture skylight on the flat cap — its pane drawn cracked",
      ] },
      { id: "action", key: 1, options: [
        "Raise the fixture ladder and send a crew straight onto the cap",
        "Name the cracked skylight in the size-up — no crew on the cap until it is checked",
        "Open every fixture storefront door at once",
        "Read the fixture sign band aloud to the crew",
      ] },
    ],
    cues: [
      { id: "fx2-c1", callId: "construction", x: 200, y: 124, text: "The cue was the flat cap — one slab carried straight across the block, parapet ticking up at the edge. No pitch, no curve." },
      { id: "fx2-c2", callId: "occupancy", x: 200, y: 149, text: "The cue was the sign band over a row of storefront glass: FIXTURE SHOPS — goods sold across counters, one shop after another." },
      { id: "fx2-c3", callId: "hazard", x: 200, y: 109, text: "The cue was the skylight sitting on the flat cap — and the crack drawn across its pane." },
      { id: "fx2-c4", callId: "action", x: 322, y: 210, text: "The cue for the call was the ladder already hooked at the right wall — the fast way up is the trap. The call holds crews off the cap until the cracked skylight is checked." },
    ],
    sprintSec: 45,
    readLine: "Fixture read: flat cap over block walls · shops · the cracked skylight · hold the roof until it is checked. Test data — the read is true by construction.",
    feedback: "Fixture feedback: the slab, the shops sign, the cracked skylight — the keys are the drawn features, nothing else. Test data — no teaching point.",
    sourceLine: "Fixture — synthetic drawn scene + invented fixture building set, test data. Not a building; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

export const SU_SET: SuSet = {
  id: "size-up",
  pathway: "ff1",
  tier: "plus",
  title: "Size-Up Sprint — Sixty Seconds, Four Calls",
  pair: "The sprint form of the size-up",
  pairline: "The same first-minute discipline the Lab's Size-Up Studio works at full length, run against the clock — a scene, sixty seconds, four calls, then the cue-by-cue reveal.",
  brief: "A scene drops in front of you and the clock is already running: sixty seconds, four calls in order — construction · occupancy · the hazard that matters most · first action — each a fast pick from four. When the clock closes, the reveal walks the same scene cue by cue and scores your calls against the read the scene actually supports. A sprint is five scenes; the streak is the habit.",
  domain: "Firefighter — the first-minute size-up (FF-I/FF-II doctrine)",
  provenance: SU_PROVENANCE,
  gate: {
    step: "accuracy pass",
    state: "passed",
    note: "The authored scenes passed the founder's accuracy pass (Oct 31, 2026 — passed as staged, reads as keyed, no scene struck) and stand loaded: five worked scenes, one full sprint, on FF size-up doctrine, playable below. The calibration fixtures retire to the audit corpus — test data under an invented fixture building set, no longer served.",
  },
  sprintSize: 5,
  scenes: SU_STAGED_SCENES,
  fixtures: FIXTURE_SCENES,
};

export const SU_SETS: SuSet[] = [SU_SET];
