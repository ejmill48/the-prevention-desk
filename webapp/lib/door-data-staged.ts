/**
 * "Read the Door" — STAGED CONTENT (LOADED Nov 12, 2026).
 *
 * LOADED (Nov 12, 2026): Eric's accuracy pass landed whole ("All
 * passed" — the 31 starter questions incl. Q7, no strikes); the
 * load executed as this header prescribes — the pointing assembled
 * in lib/lab-lookup.ts (the module-cycle form: this file's staged
 * body indexes DOOR_TOOL_SETS at init, so the import lives in the
 * assembler, not in door-data.ts), the gate record flipped in
 * door-data.ts, and the "read-the-door" entry deleted from
 * lib/launch-state.ts. The STAGED constant below now prints its
 * loaded form in every scene's sourceLine. The staging narrative
 * above stands as the record of the pre-load state.
 *
 * The authored plate set for Eric's accuracy pass (the door gate of
 * record: lib/door-data.ts's gate list item 1 — the feasibility-limb
 * §4.1 gate, in the TIC Step 6 form), staged in the exact shapes of
 * lib/door-data.ts, extended only by the plate seats below. This
 * file is imported by NOTHING: not by lib/door-data.ts, not by
 * lib/lab-lookup.ts, not by the player. DOOR_SET.scenes in
 * lib/door-data.ts stays EMPTY and the served face keeps its honest
 * gate state (gate.state "open", fixtures serving) until the pass
 * clears; the load then points DOOR_SET.scenes at this file's
 * exports — the load is an import, so the staged bytes never move
 * and never drift. Any scene Eric strikes at the pass is DELETED
 * from this file, not edited around (the gate rule, TIC precedent).
 *
 * INPUTS OF RECORD (pins asserted at integration, Nov 11, 2026):
 *  - PLATES: CD's gate-passed set (CD Gate Read, PASS — CD reads ·
 *    QA G-1 cold read PASS WHOLE · PLI truths sustained +
 *    provenance closed), custody files/brand/scene-rebuilds-2026-11-11/,
 *    PNG sha256: P1 0eaa4abd… · P2 b2fb02b8… · P3 11c5b441… ·
 *    P4 d9fe0947… · P5 270fbdcf…. Seated as WebP at native size in
 *    public/lab/scenes/door-plate-{1..5}.webp (serving weight, each
 *    far under the ~600 KB plate budget).
 *  - PIN SEATS: the QA-MEASURED table in the build note's
 *    measurement addendum (Door Plates - Build Note and Pin Map
 *    (CD) - 2026-11-11.md) — CD's display-size estimates are
 *    superseded whole; the seats below are the measured ones,
 *    in thousandths of frame width/height from the plate's
 *    top-left. Each scene's vb is the normalized plate frame
 *    (0 0 1000 1000), so a pin's x/y ARE its viewBox coordinates.
 *  - CONTENT: Division's keyed Door set, three tranches, at the
 *    pins of record — Tranche 1 sha256 157f44f8… (9,375 B;
 *    SUPERSESSION of record: re-pinned from 7c58b2b7… on PLI's
 *    re-read — the change is the accounting line only, "twelve"
 *    conformed to thirteen with Q7's provenance printed; diffed
 *    at integration, all verified content byte-stable) ·
 *    Tranche 2 sha256 860debc9… (5,752 B) · Tranche 3 sha256
 *    97008250… (6,002 B). Superseded pins 380e6ea3… · a9626652… ·
 *    5d74e13c… · 6dd36fd5… · 7c58b2b7… seat NOTHING.
 *
 * THE MODEL BOUNDARY, named once: DoorConfig carries the four
 * scored read attributes (swing · material · lock · security) of
 * the leaf the call addresses, and doorReadKey derives the read
 * key from it by pure function — no staged key below is authored
 * twice. Plate elements the single-leaf config has no field for —
 * the closer, the panic device's rim class detail, the inactive
 * leaf's flush bolts, the vision lite, the second locking point —
 * stand in the record as the scene's pins + trap + call notes,
 * exactly where the tranches key them; the integration record's
 * mapping table names every question's resolving surface.
 */
import type { LabProvenance } from "./lab-data";
import type { DoorSceneDef } from "./door-data";
import { DOOR_TOOL_SETS } from "./door-data";

/** One read target pinned on a plate's own pixels — the seat of
 *  record from the QA-measured table (thousandths of frame
 *  width/height from the plate's top-left). */
export interface DoorPlatePin {
  id: string;
  label: string;
  x: number;
  y: number;
}

/** A staged authored scene: the door instrument's own scene shape
 *  plus its photographic plate seat. At the load, lib/door-data.ts
 *  adopts these fields onto DoorSceneDef; until then they live
 *  only here, and the player — which serves fixtures while the
 *  gate stands open — is untouched. */
export interface DoorStagedSceneDef extends DoorSceneDef {
  /** public/ asset path of the seated WebP plate. */
  plateSrc: string;
  /** The custody PNG's sha256 — the plate of record the WebP
   *  re-encodes (CD provenance register). */
  platePin: string;
  pins: DoorPlatePin[];
}

/** The set's provenance of record, restated from DOOR_SET so the
 *  staged file stands alone until the load merges it — closers in
 *  the staged form. */
const DOOR_PROVENANCE: LabProvenance = {
  authority: "NFPA 1010 (2024) §6.3.4 — force entry into a structure (requisite knowledge: door, window, and wall construction · operation of doors, windows, and locks · dangers of forcing entry). The requisite skills are hands-on and are not taught or scored here.",
  source: "IFSTA Essentials of Fire Fighting 8e, Ch. 10, Forcible Entry (p. 387) — tools pp. 391–405 · doors p. 406 · through-the-lock p. 419 · walls p. 428.",
  closers: "Authored plate scenes, their keyed calls, and their pin seats stand staged behind the founder's accuracy pass; they load only after the pass, and fixture doors are test data and teach nothing.",
};

const STAGED = "Loaded Nov 12, 2026, on Eric's accuracy pass.";

/* ------------------------------------------------------------------ */
/* PLATE 1 — steel door, hinge side, closer and lever lockset.        */
/* Tranche 1 (157f44f8…) §3 + Tranche 2 (860debc9…) §1 conform.       */
/* The security read is the plate's honest core: the leaf's back is   */
/* not shown, so securityReadable stands false and the derived key    */
/* is "cant-tell" — with security "none" DOCUMENTED (no device is     */
/* keyed for this door) and both lock-side verdicts keyed true on      */
/* the lock, the trapNote carrying the drop-bar conditional exactly   */
/* as the tranche teaches it.                                         */
/* ------------------------------------------------------------------ */

const PLATE_1: DoorStagedSceneDef = {
  id: "door-p1",
  title: "Plate 1 — Steel Door, Hinge Side, Closer and Lever Lockset",
  brief: "First door. A steel leaf in a block wall, shot from the side you're standing on. Read the whole door before you call anything — swing, material, locks, and whatever this face isn't showing you.",
  vb: "0 0 1000 1000",
  config: {
    swing: "outward", material: "metal", lock: "key-in-knob", lockHeight: "knob",
    hinges: "exposed", security: "none", securityReadable: false,
  },
  trap: "the security read filed as 'none' on a can't-tell door",
  trapNote: "The face withholds what stands behind this leaf, so the honest security read was can't tell — and any call filed as if it were 'none' was filed on a guess. If a drop bar stands behind this leaf, both lock-side methods fail against it and the lock work was spent on the wrong problem (Essentials 8e Ch. 10, through-the-lock, p. 419). The same caution rides every call on this door: an opening made during forcible entry admits air and builds a flow path that can accelerate fire growth toward the opening and the crews beyond it — the danger read (ff1-fe-008).",
  keyedCall: { method: "through-the-lock", toolSet: DOOR_TOOL_SETS[2], firstMove: 0 },
  callReads: {
    "conventional": { verdict: "works-at-cost", note: "The irons would take a steel leaf in a steel frame eventually — the gap work is harder, the damage real, and the time spent is the cost. The lock in front of you answered cheaper." },
    "through-the-lock": { verdict: "works", note: "A key stands in the cylinder, hanging above the lever — the first check is the key itself, and it costs nothing to try (R1, in its strongest plate form). Still locked, the cylinder-in-lever set answers through-the-lock work: defeat the lock, damage low — and the method never pretends to answer what stands behind the leaf." },
    "other-named": { verdict: "fails", note: "Nothing on this face names it the wrong opening: its lock answers, and the can't-tell security read is a caution carried on the call, not a verdict on the door." },
  },
  sourceLine: `Authored scene — photographic plate (CD custody pin 0eaa4abd…). Keyed to NFPA 1010 (2024) §6.3.4 · IFSTA Essentials 8e Ch. 10 (try first p. 390 · doors p. 406 · swinging doors p. 415 · through-the-lock p. 419), via the verified forcible-entry bank family ff1-fe-003–008. ${STAGED}`,
  provenance: DOOR_PROVENANCE,
  plateSrc: "/lab/scenes/door-plate-1.webp",
  platePin: "0eaa4abd232b184f0012c58ba1ba26487ba398c9135985ac3b8ac264961e426b",
  pins: [
    { id: "top-hinge", label: "top hinge", x: 233, y: 173 },
    { id: "middle-hinge", label: "middle hinge", x: 234, y: 516 },
    { id: "bottom-hinge", label: "bottom hinge", x: 235, y: 853 },
    { id: "closer-body", label: "closer body", x: 388, y: 82 },
    { id: "lever-lockset", label: "lever lockset + cylinder", x: 688, y: 526 },
    { id: "kick-plate", label: "kick plate", x: 488, y: 930 },
  ],
};

/* ------------------------------------------------------------------ */
/* PLATE 2 — steel door, push side, panic bar. Tranche 1 §4 +         */
/* Tranche 2 §2 conform. No forcing call is keyed from the push       */
/* side: the keyed call is the recognition itself (other-named —      */
/* the named other call — with R1's try-first as its first move;      */
/* the tool-set seat records the irons, the set the misread reaches   */
/* for, which the keyed call declines to use). The swing keys AWAY    */
/* from the approach face (inward): no hinges on this face is the     */
/* evidence, by R2's own rule.                                        */
/* ------------------------------------------------------------------ */

const PLATE_2: DoorStagedSceneDef = {
  id: "door-p2",
  title: "Plate 2 — Steel Door, Push Side, Panic Bar",
  brief: "Second door. You're standing on the inside face of this one. Read what's in front of you — and notice what isn't.",
  vb: "0 0 1000 1000",
  config: {
    swing: "inward", material: "metal", lock: "rim-mortise", lockHeight: "mid",
    hinges: "concealed", security: "none", securityReadable: true,
  },
  trap: "the irons reached for on the push side",
  trapNote: "This face is the egress face: the bar releases by pushing, and the door opens by design. The entry problem lives on the pull side — panic hardware on this face tells you the far face carries the lock problem — and this leaf is the occupants' exit path, which is a size-up fact, not an entry fact. No closer shows on this face; that is a can't-tell on the closer, not a finding of none.",
  keyedCall: { method: "other-named", toolSet: DOOR_TOOL_SETS[0], firstMove: 0 },
  callReads: {
    "conventional": { verdict: "fails", note: "The irons answer nothing here: a crew that reaches for them on the push side of a panic-bar door has misread the door in front of it." },
    "through-the-lock": { verdict: "fails", note: "There is no cylinder on this face to pull. The lock problem stands on the pull side; nothing through-the-lock engages from the egress face." },
    "other-named": { verdict: "works", note: "The recognition is the call: push the bar and open it. The first check — try the door — is the whole lesson on this face (R1 in its strongest form), and no tool leaves the shoulder." },
  },
  sourceLine: `Authored scene — photographic plate (CD custody pin b2fb02b8…). Keyed to NFPA 1010 (2024) §6.3.4 · IFSTA Essentials 8e Ch. 10 (try first p. 390 · doors p. 406 · swinging doors p. 415), via ff1-fe-003–005. ${STAGED}`,
  provenance: DOOR_PROVENANCE,
  plateSrc: "/lab/scenes/door-plate-2.webp",
  platePin: "b2fb02b8e5e9b8a471795bf435093eb70af2f62e15746be85c4a07303bd7ec5f",
  pins: [
    { id: "panic-bar", label: "panic bar", x: 490, y: 530 },
    { id: "latch-housing", label: "latch housing", x: 783, y: 527 },
    { id: "kick-plate", label: "kick plate", x: 500, y: 884 },
  ],
};

/* ------------------------------------------------------------------ */
/* PLATE 3 — double doors, active leaf and flush bolts. Tranche 2     */
/* (860debc9…) §3. The config records the ACTIVE leaf — the leaf      */
/* the reads score and the calls address (the tranche's own frame:    */
/* read and call the active leaf). No hinge knuckles stand on this    */
/* face (sight-read at integration), so hinges key concealed; the     */
/* swing keys off the closer at the active leaf's head, as the        */
/* tranche directs. The flush-bolt hold — the scene's trap — has      */
/* no field in the single-leaf config: it stands in the record as     */
/* the bolt pins below + this trap + the call notes.                  */
/* ------------------------------------------------------------------ */

const PLATE_3: DoorStagedSceneDef = {
  id: "door-p3",
  title: "Plate 3 — Double Doors, Active Leaf and Flush Bolts",
  brief: "Third door — a pair, and a pair is not one door. Find the leaf that works, find what holds the other one, then make the call on the leaf that matters.",
  vb: "0 0 1000 1000",
  config: {
    swing: "outward", material: "metal", lock: "key-in-knob", lockHeight: "knob",
    hinges: "concealed", security: "none", securityReadable: true,
  },
  trap: "the pair treated as a single leaf",
  trapNote: "The inactive leaf is held by flush bolts at its head and foot — bolts set flush into its edge, thrown by hand into the frame head and the sill; their tells stand at the top and bottom of the meeting edge, and catching them is the read this plate scores. The active leaf locks against that bolted leaf's edge, so its keeper is only as fixed as the bolts behind it — force spent at the meeting stile fights the bolted leaf as well as the lock, and the inactive leaf is not an entry leaf until its bolts are withdrawn by hand from inside. For egress a crew opens the active leaf first: it is the leaf that swings in ordinary use.",
  keyedCall: { method: "through-the-lock", toolSet: DOOR_TOOL_SETS[2], firstMove: 1 },
  callReads: {
    "conventional": { verdict: "works-at-cost", note: "The irons at the meeting stile would work against the lock and the bolted leaf behind it at once — heavier going and more damage than this door asked for. Read the active leaf; spend the force where the lock is." },
    "through-the-lock": { verdict: "works", note: "The active leaf's cylinder stands at the meeting stile and answers through-the-lock work. The call is read and made on the working leaf — the pair was never one door." },
    "other-named": { verdict: "fails", note: "The working leaf's lock answers; naming the pair the wrong opening abandons an entry that was there — and the egress leaf besides." },
  },
  sourceLine: `Authored scene — photographic plate (CD custody pin 11c5b441…). Keyed to NFPA 1010 (2024) §6.3.4 · IFSTA Essentials 8e Ch. 10 (doors) — flush-bolt doctrine keys to the text directly; ground: PLI's book read (no bank item keys it). ${STAGED}`,
  provenance: DOOR_PROVENANCE,
  plateSrc: "/lab/scenes/door-plate-3.webp",
  platePin: "11c5b441e5b7db636f5fa8770a4cc56b4200fa45e06e3da21887590b4fb1eae0",
  pins: [
    { id: "closer-active-leaf", label: "closer, active leaf", x: 301, y: 87 },
    { id: "lever-lockset-meeting-stile", label: "lever lockset at meeting stile", x: 457, y: 551 },
    { id: "flush-bolt-top", label: "top flush bolt, inactive leaf", x: 526, y: 77 },
    { id: "flush-bolt-bottom", label: "bottom flush bolt, inactive leaf", x: 525, y: 990 },
    { id: "meeting-gap", label: "meeting gap", x: 499, y: 534 },
    { id: "kick-plate-active", label: "kick plate, active leaf", x: 335, y: 927 },
    { id: "kick-plate-inactive", label: "kick plate, inactive leaf", x: 663, y: 928 },
  ],
};

/* ------------------------------------------------------------------ */
/* PLATE 4 — vision panel door, right-hand hinges. Tranche 3          */
/* (97008250…). Hinges on the RIGHT still read swings-toward-         */
/* approach — the hand reverses, the rule does not. The config's      */
/* lock is the primary (the lever set); the second locking point      */
/* (the deadbolt its thumbturn throws) stands in the record as the    */
/* lever + thumbturn pin + this trap + the keyed call's note. The     */
/* closer is hardware, not a security device (Plate 1's doctrine).    */
/* ------------------------------------------------------------------ */

const PLATE_4: DoorStagedSceneDef = {
  id: "door-p4",
  title: "Plate 4 — Vision Panel Door, Right-Hand Hinges",
  brief: "Fourth door. The hinges stand on the other side this time — read the rule, not the memory of the last door. And look through the glass before you call.",
  vb: "0 0 1000 1000",
  config: {
    swing: "outward", material: "metal", lock: "key-in-knob", lockHeight: "knob",
    hinges: "exposed", security: "none", securityReadable: true,
  },
  trap: "one lock answered of two — the thumbturn above the lever",
  trapNote: "A thumbturn stands above the lever: it is the inside-face throw of a deadbolt-class lock, so this face is the leaf's interior side and the door carries two locking points — the lever's latch and the bolt the thumbturn throws. A call that answers the lever's cylinder and stops has answered one of two. The lite is a read, not a decoration: the mesh in the glass is wired glass, the traditional fire-door lite, and the space beyond the door — fire, smoke, occupants, a second door — reads through it before the leaf ever moves.",
  keyedCall: { method: "through-the-lock", toolSet: DOOR_TOOL_SETS[2], firstMove: 1 },
  callReads: {
    "conventional": { verdict: "works-at-cost", note: "The irons would work — from the hinge side this plate actually shows, the right, not the memorized left — against two locking points and a steel leaf. Heavier and slower than the lock work the door offers." },
    "through-the-lock": { verdict: "works", note: "The complete call names both locking points: the lever's cylinder answers the pull, and the bolt above it — thrown from this face by its thumbturn — is counted before the call, not discovered after it." },
    "other-named": { verdict: "fails", note: "Its locks answer, and its lite even reads the room beyond. Nothing here names it the wrong opening." },
  },
  sourceLine: `Authored scene — photographic plate (CD custody pin d9fe0947…). Keyed to NFPA 1010 (2024) §6.3.4 · IFSTA Essentials 8e Ch. 10 (doors and locks) — vision-lite and thumbturn doctrine keys to the text directly; ground: PLI's book read. ${STAGED}`,
  provenance: DOOR_PROVENANCE,
  plateSrc: "/lab/scenes/door-plate-4.webp",
  platePin: "d9fe0947d598382d4597a687bd35805f7c7aea3cf60366ba141e5068f26fde3e",
  pins: [
    { id: "vision-lite", label: "vision lite", x: 399, y: 325 },
    { id: "hinge-right-top", label: "hinges, right side", x: 764, y: 163 },
    { id: "hinge-right-middle", label: "hinges, right side", x: 764, y: 525 },
    { id: "hinge-right-bottom", label: "hinges, right side", x: 765, y: 886 },
    { id: "closer", label: "closer", x: 600, y: 84 },
    { id: "lever-thumbturn", label: "lever + thumbturn", x: 293, y: 538 },
  ],
};

/* ------------------------------------------------------------------ */
/* PLATE 5 — residential panel door, knob and deadbolt. Tranche 3.    */
/* The config's lock is the primary (the knob's key-in-knob set);     */
/* the separate deadbolt above it is the second lock — the trap,      */
/* standing in the record as its pin + the call notes. Tranche's      */
/* keyed verdicts: conventional WORKS on the wood leaf;               */
/* through-the-lock works-at-cost (both cylinders, at a time cost).   */
/* No closer stands on the plate — the absence is a scored read,      */
/* carried by the pin map's own silence + the trapNote.               */
/* ------------------------------------------------------------------ */

const PLATE_5: DoorStagedSceneDef = {
  id: "door-p5",
  title: "Plate 5 — Residential Panel Door, Knob and Deadbolt",
  brief: "Last door. A house door this time — wood, panelled, in interior trim. Count what's on it before you call, and notice what isn't on it at all.",
  vb: "0 0 1000 1000",
  config: {
    swing: "outward", material: "wood", lock: "key-in-knob", lockHeight: "knob",
    hinges: "exposed", security: "none", securityReadable: true,
  },
  trap: "one lock answered of two — the deadbolt above the knob",
  trapNote: "Two independent locks stand on this leaf: the knob's cylinder at hand height and a separate deadbolt directly above it, each with its own cylinder. A call that defeats the knob's lock and stops has defeated one of two, and the door stays locked — a failed call wearing a success's clothes. And no closer stands on this door: nothing returns the leaf to its frame, so unlatched it stands where it is left or follows the air. The absence is part of the read.",
  keyedCall: { method: "conventional", toolSet: DOOR_TOOL_SETS[0], firstMove: 0 },
  callReads: {
    "conventional": { verdict: "works", note: "A wood leaf in a residential frame answers the irons — at the cost a residential door and frame pay. The first check still comes first: try the knob (R1) — a door believed locked is sometimes only closed." },
    "through-the-lock": { verdict: "works-at-cost", note: "Through-the-lock must answer both cylinders — the knob's and the deadbolt's above it — and answering both costs the time the method was chosen to save. One answered of two is not an entry." },
    "other-named": { verdict: "fails", note: "A house door with two answering locks is nobody's wrong opening." },
  },
  sourceLine: `Authored scene — photographic plate (CD custody pin 270fbdcf…). Keyed to NFPA 1010 (2024) §6.3.4 · IFSTA Essentials 8e Ch. 10 (doors and locks) — deadbolt doctrine keys to the text directly; ground: PLI's book read. ${STAGED}`,
  provenance: DOOR_PROVENANCE,
  plateSrc: "/lab/scenes/door-plate-5.webp",
  platePin: "270fbdcf01a837af9d273ab50623ffe91ad9da09af1af1087dab05b258d627a8",
  pins: [
    { id: "hinge-left-top", label: "hinges, left", x: 170, y: 142 },
    { id: "hinge-left-middle", label: "hinges, left", x: 169, y: 484 },
    { id: "hinge-left-bottom", label: "hinges, left", x: 170, y: 829 },
    { id: "deadbolt", label: "deadbolt", x: 786, y: 465 },
    { id: "knob-cylinder", label: "knob + cylinder", x: 784, y: 551 },
    { id: "kick-plate", label: "kick plate", x: 500, y: 941 },
  ],
};

/** The staged authored set — five plate scenes, 31 starter
 *  questions across them (Tranche accounting of record: 13 on
 *  Plates 1–2 · 6 on Plate 3 · 12 on Plates 4–5), every question's
 *  key resolving through the shipped machinery or the scene's
 *  record text, per the integration record's mapping table. */
export const DOOR_STAGED_SCENES: DoorStagedSceneDef[] = [
  PLATE_1, PLATE_2, PLATE_3, PLATE_4, PLATE_5,
];
