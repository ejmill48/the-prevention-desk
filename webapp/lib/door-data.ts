/**
 * Training Lab — "Read the Door" (forcible-entry cognitive layer,
 * NFPA 1010 (2024) §6.3.4). Hand-written data beside the generated
 * lib/lab-data.ts slices, on the lib/tic-data.ts precedent: the door
 * bank is authored, source-keyed data and rides beside the gen_lab.py
 * pipeline.
 *
 * THE STANDARD'S OWN SPLIT governs this file. §6.3.4's requisite
 * KNOWLEDGE is cognitive (door/window/wall construction · operation
 * of doors, windows, locks · dangers of forcing entry); its requisite
 * SKILLS are the psychomotor half this Desk never teaches on a
 * screen. Every scored act here is a read or a call — never the
 * force. The fence prints on the product, in the student's path:
 *
 *   this teaches you to read the door and make the call; it does
 *   not teach your hands, and it never certifies the skill.
 *
 * THE GATE (feasibility limb §4.1, the TIC Step 6 form): the AUTHORED
 * configuration set — every door's configuration truth, every keyed
 * call, every failure-mode note, the anatomy leg's job descriptions —
 * is authored/GREY SME content and loads ONLY after Eric's accuracy
 * pass. THE PASS CLEARED Nov 12, 2026 (passed as staged, no scene
 * struck — the authored 31 starter questions, the Plate 1 key read
 * (Q7) included), and the load seats the passed set: DOOR_SET.scenes
 * POINTS AT the staged file's exports (lib/door-data-staged.ts) —
 * the load is an import, so the passed bytes never move and never
 * drift. The pointing is assembled in the serving assembler
 * (lib/lab-lookup.ts), not in this file, for one mechanical reason:
 * the staged scenes key their tool sets from this file's
 * DOOR_TOOL_SETS at their own module init, so this file cannot
 * import the staged file without a module cycle (the TIC load
 * could point inside lib/tic-data.ts itself — its staged file
 * imports types only). The gate record below carries the passed
 * state as data. The FIXTURE set ships in this file: synthetic door
 * configurations authored as TEST DATA, whose reads and call verdicts
 * are known by construction (each fixture carries its own truth
 * table), used to verify the renderer, the player, and the scorers —
 * the audit's test corpus (scripts/door-audit.mjs). Fixtures teach
 * nothing and key to no teaching point.
 *
 * THE GATE LIST (Eric's, three live items — none settled by the
 * build): (1) GREY authored door doctrine (the authored set above —
 * DISCHARGED by the accuracy pass, Nov 12, 2026; the set stands
 * loaded);
 * (2) FE-2's line — the SOG-governs sentence; its wording was the
 * founder's to draw, and he drew it: adopted Oct 31, 2026 (Option 3
 * (Firmest), verbatim), it stands in the slot's data below
 * (FE2_SLOT) and prints word for word at the ruled seats;
 * (3) FE-3's thesis bound — the packet's scope sentence against its
 * own failure census, a claims-accuracy call at the same pass.
 */
import type { LabProvenance } from "./lab-data";

export type DoorSwing = "inward" | "outward";
export type DoorMaterial = "wood" | "metal" | "glass-storefront";
export type DoorLock = "key-in-knob" | "deadbolt" | "rim-mortise" | "padlock";
export type DoorSecurity = "none" | "drop-bar" | "carriage-bolts" | "security-screen";
export type DoorSecurityRead = DoorSecurity | "cant-tell";
export type DoorMethod = "conventional" | "through-the-lock" | "other-named";
export type CallVerdict = "works" | "works-at-cost" | "fails";

/** A door's documented configuration — the ground truth record
 *  (QA §4 door-truth: hidden from the student, never from the
 *  record). The renderer draws ONLY from this record, and the read
 *  key derives from it by pure function (lib/door-core.ts), so a key
 *  can never contradict its own door. */
export interface DoorConfig {
  swing: DoorSwing;
  material: DoorMaterial;
  lock: DoorLock;
  /** The prop variation law varies lock position deliberately. */
  lockHeight: "knob" | "mid" | "high";
  hinges: "exposed" | "concealed";
  security: DoorSecurity;
  /** True when the approach-side render honestly shows the security
   *  (bolt heads, a screen frame). False when the render genuinely
   *  withholds it — the case where "can't tell" is the scored honest
   *  read. */
  securityReadable: boolean;
}

export interface DoorCallRead {
  verdict: CallVerdict;
  /** What the call would have cost — damage, time, and the
   *  fire-behavior stake (QA §5: stakes are fire-behavior costs,
   *  not merely property damage). Fixture text on fixtures. */
  note: string;
}

/** One read target pinned on a photographic plate's own pixels —
 *  the seat of record from the QA-measured table (thousandths of
 *  frame width/height from the plate's top-left). Adopted onto
 *  this file at the load (Nov 12, 2026) from the staged file's
 *  extension (lib/door-data-staged.ts), in the TIC Step 6 form. */
export interface DoorPlatePin {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface DoorSceneDef {
  id: string;
  title: string;
  /** The assignment, in spoken register. */
  brief: string;
  vb: string;
  config: DoorConfig;
  /** Exactly one named failure seed per scenario (the drill teaches
   *  the failed first attempt). The trap MUST exist in `config` —
   *  a trap that exists only in the reveal is a rigged drill
   *  (QA §4 check 2), and the audit proves it. */
  trap: string;
  trapNote: string;
  /** The keyed call: method + tool set + first move, judged against
   *  the configuration. Fixture truth on fixtures. */
  keyedCall: { method: DoorMethod; toolSet: string; firstMove: number };
  /** Per-method verdicts — the call read against the truth. Exactly
   *  one method reads "works" per scene (the keyed one). */
  callReads: Record<DoorMethod, DoorCallRead>;
  sourceLine: string;
  provenance: LabProvenance;
  /** The photographic plate seat — adopted onto the def at the
   *  load (Nov 12, 2026) from the staged extension
   *  (lib/door-data-staged.ts's DoorStagedSceneDef, where the
   *  three fields are required): the seated WebP's public path,
   *  the custody PNG's sha256, and the QA-measured pin seats in
   *  the plate's own frame. Optional on the def because the
   *  fixture scenes carry no plate; every authored (staged)
   *  scene carries all three. The plate elements the single-leaf
   *  config has no field for stand in the record exactly where
   *  the tranches key them — as these pins + the scene's trap +
   *  its call notes — and no config field was invented for them
   *  at the load: the closer (Plates 1, 3, 4 pins) · the vision
   *  lite (Plate 4's pin) · the second locking point (Plate 4's
   *  lever + thumbturn pin · Plate 5's deadbolt pin) · the
   *  inactive leaf's flush bolts (Plate 3's head + foot pins;
   *  no DoorSecurity member names them — "carriage-bolts" would
   *  teach a wrong name) · the panic device's rim class (Plate
   *  2: the config's lock keys "rim-mortise" as authored, its
   *  bar + latch housing stand as pins). */
  plateSrc?: string;
  platePin?: string;
  pins?: DoorPlatePin[];
}

/** The fixed tool-set list the CALL commits from (fixture form). */
export const DOOR_TOOL_SETS: string[] = [
  "The irons — flat-head axe + halligan",
  "Halligan + sledge maul",
  "K-tool / Rex tool — the lock-pull set",
  "Bolt cutters",
  "Rotary saw",
];

/** The fixed first-move list — each is a CALL (a named first act of
 *  the decision), never a technique: no grip, stance, swing, or
 *  force instruction exists anywhere in this design (the fence,
 *  enforced as a content rule). */
export const DOOR_FIRST_MOVES: string[] = [
  "Try the knob first and read what answers",
  "Pull the lock cylinder and work through the lock (through-the-lock)",
  "Work the door at the lock side with the halligan (conventional)",
  "Cut the padlock at the shackle",
  "Take the glass beside the lock",
  "Stop — name this door the wrong opening and move to the next one",
];

/* ------------------------- tool anatomy --------------------------- */

export interface DoorAnatomyMember {
  id: string;
  name: string;
  /** SVG path in the diagram's viewBox space. */
  shape: string;
  cx: number;
  cy: number;
  /** The member's job, one line (fixture text on the fixture set). */
  job: string;
}

export interface DoorAnatomyScene {
  id: string;
  title: string;
  brief: string;
  vb: string;
  tool: string;
  /** Unlabeled base geometry (the tool's structure the labeled
   *  seats sit on — structure is not a label). */
  base?: string[];
  members: DoorAnatomyMember[];
  sourceLine: string;
  provenance: LabProvenance;
}

export interface DoorAnatomyItem {
  id: string;
  sceneId: string;
  task: "tap-member" | "job";
  prompt: string;
  key: { memberId?: string; choiceIndex?: number };
  options?: string[];
  feedback: string;
}

/* ----------------------------- set -------------------------------- */

export interface DoorSet {
  id: string;
  pathway: string;
  tier: string;
  title: string;
  pair: string;
  pairline: string;
  brief: string;
  domain: string;
  provenance: LabProvenance;
  /** The accuracy gate, carried as data so the face prints its true
   *  state from the same source the build record cites. */
  gate: { step: number; state: "open" | "passed"; note: string };
  /** AUTHORED scenes — the passed plate set, loaded Nov 12, 2026.
   *  The serving assembler (lib/lab-lookup.ts) points this field
   *  at lib/door-data-staged.ts's DOOR_STAGED_SCENES at its module
   *  init — see this file's header for the module-cycle reason
   *  the pointing cannot be a literal here. The literal below is
   *  the pre-assembly state only; every serving consumer reads
   *  the set through the assembler. */
  scenes: DoorSceneDef[];
  /** Fixture (test-data) scenes + anatomy the instrument is
   *  verified on. */
  fixtures: {
    scenes: DoorSceneDef[];
    anatomyScenes: DoorAnatomyScene[];
    anatomyItems: DoorAnatomyItem[];
  };
}

const DOOR_PROVENANCE: LabProvenance = {
  authority: "NFPA 1010 (2024) §6.3.4 — force entry into a structure (requisite knowledge: door, window, and wall construction · operation of doors, windows, and locks · dangers of forcing entry). The requisite skills are hands-on and are not taught or scored here.",
  source: "IFSTA Essentials of Fire Fighting 8e, Ch. 10, Forcible Entry (p. 387) — tools pp. 391–405 · doors p. 406 · through-the-lock p. 419 · walls p. 428.",
  closers: "Authored door configurations, keyed calls, and anatomy job lines loaded after the founder's accuracy pass (Nov 12, 2026); fixture doors are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No standard is cited because no claim is taught.",
  source: "Fixture configurations and their call-verdict tables are chosen so the correct reads are known by construction.",
  closers: "Fixtures never score as teaching content; the authored set loads only behind the accuracy gate.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic doors with known-correct reads BY              */
/* CONSTRUCTION. The configuration record is the read key; the         */
/* callReads table is the call key. Between them they exercise every   */
/* scoring class the audit re-derives: hit · missed · read wrong ·     */
/* can't-tell-as-hit (hidden security) · can't-tell-as-miss (readable  */
/* security) · works · works-at-cost · fails.                          */
/* ------------------------------------------------------------------ */

const FIXTURE_SCENES: DoorSceneDef[] = [
  {
    id: "door-fx-d1",
    title: "Fixture Door 1 — the plain door (test data)",
    brief: "Fixture assignment: read the door, then make the call. Test data only.",
    vb: "0 0 400 300",
    config: {
      swing: "inward", material: "wood", lock: "key-in-knob", lockHeight: "knob",
      hinges: "concealed", security: "none", securityReadable: true,
    },
    trap: "the swing assumed, not read",
    trapNote: "Fixture: the stop strip and the hidden hinges were the read — the door swings away from you. Assuming the swing is the fixture's failure seed.",
    keyedCall: { method: "conventional", toolSet: DOOR_TOOL_SETS[0], firstMove: 0 },
    callReads: {
      "conventional": { verdict: "works", note: "Fixture: the plain case — the knob is tried first, the read stands, and the conventional call is the keyed one." },
      "through-the-lock": { verdict: "works-at-cost", note: "Fixture: pulling the knob's cylinder would open this door too — at a time cost the plain read never asked for." },
      "other-named": { verdict: "fails", note: "Fixture: the named other was taking the glass — this door carries no glass to take." },
    },
    sourceLine: "Fixture — synthetic door, test data. Not a scene; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "door-fx-d2",
    title: "Fixture Door 2 — the bolted face (test data)",
    brief: "Fixture assignment: read the whole face before you call anything. Test data only.",
    vb: "0 0 400 300",
    config: {
      swing: "outward", material: "metal", lock: "deadbolt", lockHeight: "high",
      hinges: "exposed", security: "carriage-bolts", securityReadable: true,
    },
    trap: "force spent on the strongest part",
    trapNote: "Fixture: the bolt heads in rows were the read — this door is reinforced, and its lock is the weak point, not its face.",
    keyedCall: { method: "through-the-lock", toolSet: DOOR_TOOL_SETS[2], firstMove: 1 },
    callReads: {
      "conventional": { verdict: "works-at-cost", note: "Fixture: the reinforced door would eventually yield to force — at heavy damage and time, against the part of the door built to resist it." },
      "through-the-lock": { verdict: "works", note: "Fixture: the deadbolt sits high and exposed to the pull — defeating the lock defeats the door, reinforcement and all." },
      "other-named": { verdict: "fails", note: "Fixture: the named other was sawing the exposed hinges — the through-bolted hinges the bolts announce do not cut as a first resort." },
    },
    sourceLine: "Fixture — synthetic door, test data. Not a scene; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "door-fx-d3",
    title: "Fixture Door 3 — the storefront (test data)",
    brief: "Fixture assignment: a glass front, a rim lock — and whatever the render isn't showing you. Test data only.",
    vb: "0 0 400 300",
    config: {
      swing: "inward", material: "glass-storefront", lock: "rim-mortise", lockHeight: "mid",
      hinges: "concealed", security: "drop-bar", securityReadable: false,
    },
    trap: "the drop bar behind the inward door",
    trapNote: "Fixture: the bar was in the configuration from the start — it exists in the record, and the reveal only shows what the record held. Both lock-side calls spend themselves against a bar they cannot reach.",
    keyedCall: { method: "other-named", toolSet: DOOR_TOOL_SETS[2], firstMove: 5 },
    callReads: {
      "conventional": { verdict: "fails", note: "Fixture: force against the leaf works against the bar, not the lock — the attempt spends itself and the door still holds." },
      "through-the-lock": { verdict: "fails", note: "Fixture: pulling the rim cylinder defeats the lock cleanly — and the bar still holds the door. A clean defeat of the wrong problem." },
      "other-named": { verdict: "works", note: "Fixture: the keyed call names this door the wrong opening and moves to the next one — the read, not the force, is what this door was testing." },
    },
    sourceLine: "Fixture — synthetic door, test data. Not a scene; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "door-fx-d4",
    title: "Fixture Door 4 — the screened gate door (test data)",
    brief: "Fixture assignment: there are two doors in this frame. Read both. Test data only.",
    vb: "0 0 400 300",
    config: {
      swing: "outward", material: "wood", lock: "padlock", lockHeight: "mid",
      hinges: "exposed", security: "security-screen", securityReadable: true,
    },
    trap: "the screen in front of the door",
    trapNote: "Fixture: the screen is a door in front of the door — a call filed on the inner door alone was filed on half the read.",
    keyedCall: { method: "conventional", toolSet: DOOR_TOOL_SETS[3], firstMove: 3 },
    callReads: {
      "conventional": { verdict: "works", note: "Fixture: the padlock is the lock, and cutting the shackle is the conventional defeat — after the screen is read as part of the same opening." },
      "through-the-lock": { verdict: "fails", note: "Fixture: there is no cylinder to pull — the padlock is the lock, and the lock-pull set has nothing to take hold of." },
      "other-named": { verdict: "fails", note: "Fixture: the named other was taking the glass — a wood gate door has none." },
    },
    sourceLine: "Fixture — synthetic door, test data. Not a scene; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

/* The anatomy fixture: ONE halligan diagram seating the ANATOMY OF
 * RECORD — Eric's own label set, ruled Oct 31, 2026, 13:49 PDT
 * (verbatim: "The pictures I sent is what we use"): Shaft · Pick ·
 * Adz · Crotch of the Forks · Set Line · Fork shoulder · Gap Line ·
 * Gap in the Forks. The set supersedes the H-2a settlement for
 * Desk material — the retired H-2a word names the Pick NOWHERE in
 * this build (the audit carries the census: zero). The diagram
 * seats each of the eight labels on the tool's structure (the prong
 * block itself is unlabeled base geometry); the members' authored
 * job descriptions stand GREY behind the accuracy pass like every
 * authored line in this file — fixture job text names the seat and
 * nothing more. */
const FIXTURE_ANATOMY_SCENES: DoorAnatomyScene[] = [
  {
    id: "door-fx-a1",
    title: "Fixture Diagram — the halligan (test data)",
    brief: "Fixture assignment: name the members, in the labels of record. Test data only.",
    vb: "0 0 400 160",
    tool: "halligan",
    base: ["M16 58 H110 V72 H58 V84 H110 V98 H16 Z"],
    members: [
      {
        id: "gap-in-the-forks", name: "Gap in the Forks",
        shape: "M16 72 H58 V84 H16 Z",
        cx: 30, cy: 78,
        job: "Fixture seat: the Gap in the Forks — the open slot between the prongs.",
      },
      {
        id: "gap-line", name: "Gap Line",
        shape: "M56 58 H61 V98 H56 Z",
        cx: 58, cy: 64,
        job: "Fixture seat: the Gap Line — the line at the root of the gap.",
      },
      {
        id: "crotch-of-the-forks", name: "Crotch of the Forks",
        shape: "M58 72 H76 V84 H58 Z",
        cx: 70, cy: 78,
        job: "Fixture seat: the Crotch of the Forks — where the prongs divide.",
      },
      {
        id: "set-line", name: "Set Line",
        shape: "M84 58 H88 V72 H84 Z M84 84 H88 V98 H84 Z",
        cx: 86, cy: 64,
        job: "Fixture seat: the Set Line — the line marked across the forks.",
      },
      {
        id: "fork-shoulder", name: "Fork shoulder",
        shape: "M110 52 H136 V104 H110 Z",
        cx: 123, cy: 78,
        job: "Fixture seat: the Fork shoulder — where the forks meet the Shaft.",
      },
      {
        id: "shaft", name: "Shaft",
        shape: "M136 68 H300 V88 H136 Z",
        cx: 218, cy: 78,
        job: "Fixture: the Shaft — the bar every end works from.",
      },
      {
        id: "adz", name: "Adz",
        shape: "M300 62 L356 70 V86 L300 94 Z",
        cx: 330, cy: 78,
        job: "Fixture: the Adz — the wedge end at the head; the end the flat-head axe strikes home in the irons.",
      },
      {
        id: "pick", name: "Pick",
        shape: "M312 62 q4 -30 26 -44 q10 18 2 44 Z",
        cx: 326, cy: 38,
        job: "Fixture: the Pick — the tapered spike at the head, in Eric's label of record.",
      },
    ],
    sourceLine: "Fixture — synthetic diagram, test data. Teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

const FIXTURE_ANATOMY_ITEMS: DoorAnatomyItem[] = [
  {
    id: "door-fx-a1-a", sceneId: "door-fx-a1", task: "tap-member",
    prompt: "Fixture task: tap the Pick.",
    key: { memberId: "pick" },
    feedback: "Fixture feedback: the Pick — the tapered spike at the head, in the label of record. Test data — no teaching point.",
  },
  {
    id: "door-fx-a1-b", sceneId: "door-fx-a1", task: "tap-member",
    prompt: "Fixture task: tap the Adz.",
    key: { memberId: "adz" },
    feedback: "Fixture feedback: the Adz — the wedge end at the head. Test data — no teaching point.",
  },
  {
    id: "door-fx-a1-c", sceneId: "door-fx-a1", task: "tap-member",
    prompt: "Fixture task: tap the Crotch of the Forks.",
    key: { memberId: "crotch-of-the-forks" },
    feedback: "Fixture feedback: the Crotch of the Forks — where the prongs divide. Test data — no teaching point.",
  },
  {
    id: "door-fx-a1-d", sceneId: "door-fx-a1", task: "tap-member",
    prompt: "Fixture task: tap the Gap in the Forks.",
    key: { memberId: "gap-in-the-forks" },
    feedback: "Fixture feedback: the Gap in the Forks — the open slot between the prongs. Test data — no teaching point.",
  },
  {
    id: "door-fx-a1-e", sceneId: "door-fx-a1", task: "job",
    prompt: "Fixture task: with the irons, which end is struck home by the flat-head axe to set it?",
    options: ["The Pick", "The Adz", "The Shaft", "The Fork shoulder"],
    key: { choiceIndex: 1 },
    feedback: "Fixture feedback: the axe strikes the Adz end — the irons work as a pair. Test data — no teaching point.",
  },
];

export const DOOR_SET: DoorSet = {
  id: "read-the-door",
  pathway: "ff1",
  tier: "plus",
  title: "Read the Door — Forcible-Entry Reading",
  pair: "NFPA 1010 §6.3.4",
  pairline: "Builds the reading the Firefighter I forcible-entry JPR tests hands-on — the read and the call here; the force itself is proven on props and acquired structures, not on a screen.",
  brief: "A door whose configuration is never stated: file the read (swing · material · locks · added security), commit the method call and first move, then take the cutaway reveal and the coverage readout against the door's documented truth. Plus the tool-anatomy leg — name the irons' members and their jobs. Keyed to the Firefighter I JPR, NFPA 1010 (2024) §6.3.4.",
  domain: "Firefighter I — Forcible Entry (NFPA 1010 §6.3.4, requisite knowledge)",
  provenance: DOOR_PROVENANCE,
  gate: {
    step: 1,
    state: "passed",
    note: "The authored door set — real configurations, their keyed calls, and the failure-mode notes — passed the founder's accuracy pass (Nov 12, 2026; the shared (a)+(c) packet: one pinpoint set, one pass, the set passed as presented with no scene struck, the Plate 1 key read included) and stands loaded: five plate scenes · 31 starter questions · 28 pin seats of record. FE-2's line was drawn by the founder ahead of the pass (adopted Oct 31, 2026, verbatim) and stands in its slot below; FE-3's thesis bound rode the same pass.",
  },
  /* The pre-assembly literal: the serving assembler
   * (lib/lab-lookup.ts) points this field at
   * lib/door-data-staged.ts's DOOR_STAGED_SCENES at its module
   * init — the load. See the header for the module-cycle reason
   * the pointing lives there and not here. */
  scenes: [],
  fixtures: {
    scenes: FIXTURE_SCENES,
    anatomyScenes: FIXTURE_ANATOMY_SCENES,
    anatomyItems: FIXTURE_ANATOMY_ITEMS,
  },
};

export const DOOR_SETS: DoorSet[] = [DOOR_SET];

/** THE FENCE — printed on the product, in the student's path (the
 *  packet's closing form, verbatim). QA counts it on the served
 *  face; it also stands at the head of this file. */
export const DOOR_FENCE =
  "this teaches you to read the door and make the call; it does not teach your hands, and it never certifies the skill.";

/** FE-2'S SLOT — ruled Oct 31, 2026 (Eric, the FE face ballot, taken
 *  as drawn): the SOG-governs line prints at Rule 4's affirmative
 *  half — the decision limb and the call screen, beside the fence.
 *  The slot was built empty; the sentence is ERIC'S, and he drew
 *  it: adopted Oct 31, 2026 (Option 3 (Firmest), verbatim —
 *  Operations inscribed it in the packet's §5 decision limb,
 *  character-for-character, exactly once). It stands in the data
 *  below and prints at both seats word for word as he drew it —
 *  no edits, no softening, no abbreviation. */
export const FE2_SLOT = {
  id: "fe2-sog-line",
  label: "FE-2 — the SOG line",
  state: "filled",
  line: "Members shall follow their department's SOGs when selecting forcible-entry methods on actual incidents; this training is intended to develop door assessment and tactical decision-making skills and shall not replace, modify, or supersede department SOGs.",
} as const;
