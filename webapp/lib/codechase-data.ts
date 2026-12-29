/**
 * Training Lab — "Code Chase" (the pure chase, format of record §2,
 * New Training Formats, App Invention Lane, Oct 29, 2026): a field
 * situation states in two lines — and BEFORE answering anything,
 * the learner must FIND the governing section in a simulated
 * code-book index: a chapter tree navigated by taps, clock running
 * (45 seconds). Found it: the item unlocks and they answer it, now
 * with the section open beside the stem. Missed the window: the
 * chase walks the tree to the section and shows the turns missed.
 *
 * Hand-written data beside the generated lib/lab-data.ts slices, on
 * the lib/tic-data.ts + lib/redtag-data.ts precedent: the item bank
 * is authored, source-keyed data. This game is the fused Red Tag's
 * chase half standing alone (the conform of record: "Code Chase
 * stands alone only where a track wants the pure chase" — the
 * inspector desks want it; its HazMat standalone form is ERG Chase).
 *
 * THE ACCURACY GATE (the Red Tag / TIC Steps 6–7 discipline, applied
 * whole): THE PASS CLEARED Oct 31, 2026 (all six chases passed as
 * staged, no item struck), and this landing act loads the passed
 * set (the TIC Step 6 → Step 7 pattern): `CC_SET.items` below
 * POINTS AT the staged file's export (lib/codechase-data-staged.ts)
 * — the load is an import, so the passed bytes never move and never
 * drift. The format filing classes the mechanic as pass-free (it
 * teaches from pinpointed record) and the stems as rewordings of
 * banked stems — the staged situations + tree compositions are
 * nevertheless authored application, so the gate stood as data
 * below exactly as the Red Tag's does, and the grey set is named
 * on the build record. The gate state rides as data below, so the
 * face prints its true state from the same source the records
 * cite. The FIXTURE set — synthetic items whose finds and sections
 * are true BY CONSTRUCTION under a plainly-labeled fixture code —
 * retires to the audit corpus: test data for the instrument, no
 * longer served by the player.
 *
 * Citation spine for the authored set: the FI-I bank's own pinpoint
 * citations (the tier-split pinpoint set) on the 2021 IFC/IBC line —
 * every staged item carries its bank item's id, and its question,
 * options, key, and citation ride the bank item VERBATIM (the audit
 * re-derives them from data/questions/fi1.json); only the two-line
 * situation and the chase tree are composed at this desk.
 */
import type { LabProvenance } from "./lab-data";
import { CC_STAGED_ITEMS } from "./codechase-data-staged";

export type CcCode = "IFC" | "IBC";

/** One node of an item's code-book index tree. A node either
 *  navigates (children) or lands (a section) — never both. Mid
 *  nodes are navigation furniture; only leaves carry citations. */
export interface CcTreeNode {
  id: string;
  label: string;
  children?: CcTreeNode[];
  section?: { code: CcCode; cite: string; title: string };
}

export interface CcItemDef {
  id: string;
  title: string;
  /** The field situation, in two lines — the chase opens on it,
   *  before anything is answered. */
  situation: string;
  /** The locked item's stem: it unlocks only when the chase lands,
   *  and is then answered with the section open beside it. */
  question: string;
  options: string[];
  /** Index into options — the banked key. */
  answerKey: number;
  /** This item's code-book index (chapter roots). Exactly one leaf
   *  is the governing section; near-section and sibling-book leaves
   *  are the chase's discrimination. */
  tree: CcTreeNode[];
  /** The tree leaf id of the governing section. */
  keySectionId: string;
  /** Chase window in seconds — the format's 45 on authored items,
   *  30 on the calibration fixtures. */
  chaseSec: number;
  /** Worked explanation shown when the item resolves (either way). */
  feedback: string;
  /** The pinpoint cite of record for the keyed section — must equal
   *  the keyed leaf's own cite (the audit asserts it). */
  cite: string;
  /** The bank item this chase rides ("" on fixtures, which are
   *  bank-free by construction). */
  bankId: string;
  sourceLine: string;
  provenance: LabProvenance;
}

export interface CcSet {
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
  /** AUTHORED items — the accuracy-passed set, loaded by import
   *  from lib/codechase-data-staged.ts (the TIC Step 7 pattern);
   *  the player serves these while the gate stands "passed". */
  items: CcItemDef[];
  /** Fixture (test-data) items — construction-true, teaching
   *  nothing; the audit's test corpus, no longer served. */
  fixtures: CcItemDef[];
}

const CC_PROVENANCE: LabProvenance = {
  authority: "The Code Chase format of record (New Training Formats, Oct 29, 2026, §2, conformed at the CEO seat): find the governing section in the code book against the clock — then answer the item with the section open beside the stem.",
  source: "Citation spine: the FI-I bank's pinpoint citations (the tier-split pinpoint set) on the 2021 IFC/IBC line — every authored item rides a banked item verbatim and names it.",
  closers: "Authored situations + chase trees are Eric's accuracy class: the authored set passed the accuracy gate (Oct 31, 2026, as staged) and stands loaded from lib/codechase-data-staged.ts. Fixture items are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No standard is cited because no claim is taught: the fixture code is invented and labeled as such on its face.",
  source: "Fixture situations + tree shape are chosen so the governing section and the keyed answer are known by construction.",
  closers: "Fixtures key to no real section and score as mechanics practice only.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic items with construction-true reads.            */
/* The fixture code is a small invented tree (Parts F1/F2/F3); every   */
/* key below is true BY CONSTRUCTION: the keyed leaf is defined as     */
/* the situation's match, and the keyed option is defined as the       */
/* answer.                                                             */
/* ------------------------------------------------------------------ */

const FIXTURE_ITEMS: CcItemDef[] = [
  {
    id: "cc-fx-1",
    title: "Fixture Item 1 — the unsigned fixture lane (test data)",
    situation: "Fixture yard, drill morning. The fixture lane behind the hall stands full of parked fixture carts, and nothing on a post or the pavement says it had to stay clear.",
    question: "Under the fixture code, a fixture lane that must be kept clear is identified to the public by:",
    options: [
      "Yellow paint alone along the lane, with no words anywhere",
      "Approved fixture notices reading substantially “Keep Clear — Fixture Lane”",
      "A note in the fixture log book, initialed at the drill briefing",
      "Cones set out at the ends of the lane each morning",
    ],
    answerKey: 1,
    tree: [
      { id: "fx-f1", label: "Fixture Code — Part F1: Fixture Basics", children: [
        { id: "fx-sec-basics", label: "§F1.1 Fixture basics", section: { code: "IFC", cite: "Fixture §F1.1", title: "Fixture basics — the whole part" } },
      ] },
      { id: "fx-f2", label: "Fixture Code — Part F2: Fixture Access & Marking", children: [
        { id: "fx-f21", label: "Part F2.1 — Fixture Access Ways", children: [
          { id: "fx-sec-reach", label: "§F2.1.3 Fixture lane reach", section: { code: "IFC", cite: "Fixture §F2.1.3", title: "Fixture lane reach — how close a lane must come" } },
        ] },
        { id: "fx-f22", label: "Part F2.2 — Fixture Marking", children: [
          { id: "fx-sec-marking", label: "§F2.2.1 Fixture lane marking", section: { code: "IFC", cite: "Fixture §F2.2.1", title: "Fixture lane marking — the notices that identify a lane" } },
        ] },
      ] },
      { id: "fx-f3", label: "Fixture Code — Part F3: Fixture Systems", children: [
        { id: "fx-sec-alarm", label: "§F3.1.2 Fixture alarm checks", section: { code: "IFC", cite: "Fixture §F3.1.2", title: "Fixture alarm checks" } },
      ] },
    ],
    keySectionId: "fx-sec-marking",
    chaseSec: 30,
    feedback: "Fixture feedback: the situation asks how a lane is identified, and Part F2.2's marking section is its defined match — the reach section (§F2.1.3) governs how close a lane comes, not how it is marked. The answer then holds by construction: paint without the approved notice does not identify anything. Test data — no teaching point.",
    cite: "Fixture §F2.2.1",
    bankId: "",
    sourceLine: "Fixture — synthetic situation + invented fixture code, test data. Not an item; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "cc-fx-2",
    title: "Fixture Item 2 — the fixture fryer (test data)",
    situation: "Fixture kitchen, drill service. The fixture fryer on the line cooks in deep oil, and the only extinguisher within reach is the fixture all-purpose unit hanging by the door.",
    question: "Under the fixture code, a fixture fryer cooking in deep oil is protected by an extinguisher of which fixture class?",
    options: [
      "Class F-A — the fixture ordinary-hazards class",
      "Class F-B — the fixture flammable-liquids class",
      "Class F-K — the fixture cooking-media class",
      "Class F-C — the fixture electrical class",
    ],
    answerKey: 2,
    tree: [
      { id: "fx2-f1", label: "Fixture Code — Part F1: Fixture Basics", children: [
        { id: "fx2-sec-basics", label: "§F1.1 Fixture basics", section: { code: "IFC", cite: "Fixture §F1.1", title: "Fixture basics — the whole part" } },
      ] },
      { id: "fx2-f2", label: "Fixture Code — Part F2: Fixture Access & Marking", children: [
        { id: "fx2-sec-marking", label: "§F2.2.1 Fixture lane marking", section: { code: "IFC", cite: "Fixture §F2.2.1", title: "Fixture lane marking" } },
      ] },
      { id: "fx2-f3", label: "Fixture Code — Part F3: Fixture Systems", children: [
        { id: "fx2-f32", label: "Part F3.2 — Fixture Suppression", children: [
          { id: "fx2-f324", label: "Part F3.2.4 — Fixture Portable Equipment", children: [
            { id: "fx2-sec-fryer", label: "§F3.2.4.1 Fixture cooking-media extinguishers", section: { code: "IFC", cite: "Fixture §F3.2.4.1", title: "Fixture cooking-media extinguishers" } },
            { id: "fx2-sec-general", label: "§F3.2.4.2 Fixture general extinguishers", section: { code: "IFC", cite: "Fixture §F3.2.4.2", title: "Fixture general extinguishers" } },
          ] },
        ] },
        { id: "fx2-sec-alarm", label: "§F3.1.2 Fixture alarm checks", section: { code: "IFC", cite: "Fixture §F3.1.2", title: "Fixture alarm checks" } },
      ] },
    ],
    keySectionId: "fx2-sec-fryer",
    chaseSec: 30,
    feedback: "Fixture feedback: the chase runs three turns deep (Part F3 → Suppression → Portable Equipment → §F3.2.4.1), and the cooking-media class is the defined match for a deep-oil fryer — the general unit by the door is the situation's trap, not its answer. Test data — no teaching point.",
    cite: "Fixture §F3.2.4.1",
    bankId: "",
    sourceLine: "Fixture — synthetic situation + invented fixture code, test data. Teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

export const CC_SET: CcSet = {
  id: "code-chase",
  pathway: "fi1",
  tier: "plus",
  title: "Code Chase — Find It in the Book",
  pair: "The pure chase — situation → section → answer",
  pairline: "The citation scavenger, standing alone for the inspector desks: the situation is short, the clock is not patient, and the item stays locked until the section is in your hand.",
  brief: "A field situation states in two lines — and the clock is already running. Before you may answer anything, find the governing section in the code-book index: descend the chapters by taps and commit your citation inside 45 seconds. Land it, and the item unlocks — you answer it with the section open beside the stem. Miss the window, and the chase walks the tree to the section and shows you the turns you missed.",
  domain: "Fire Inspector — pinpoint citation (2021 IFC/IBC spine)",
  provenance: CC_PROVENANCE,
  gate: {
    step: "accuracy pass",
    state: "passed",
    note: "The authored items passed the founder's accuracy pass (Oct 31, 2026 — passed as staged, no item struck) and stand loaded: six chases on the 2021 IFC/IBC spine, each a two-line situation reworded from a pinpoint-verified FI-I bank item, the item itself riding the bank verbatim, playable below. The calibration fixtures retire to the audit corpus — test data under an invented fixture code, no longer served.",
  },
  items: CC_STAGED_ITEMS,
  fixtures: FIXTURE_ITEMS,
};

export const CC_SETS: CcSet[] = [CC_SET];

/* ------------------------------------------------------------------ */
/* A2-09 — THE FI-II PRESCRIPTION FRAME, 2021 FORM (seated Nov 10,    */
/* 2026, behind PLI's sustained check). The frame authored by the     */
/* Division (the draw rule · the eligibility census at the timed      */
/* bank's pin · the per-form separation · the shallow register's      */
/* rule) seats on this player's data home as PRESCRIPTION STOCK —     */
/* it is not a CcSet, carries no items, and is never scored: FI-II    */
/* has no passed chase set, and no situation is composed ahead of     */
/* the accuracy pass gate situations stand behind. The 2024 form      */
/* does not seat (its seating waits on the 2024 serving layer,        */
/* WG-01) and no 2024 stock stands in this tree. The stock, its       */
/* build-composed chapter trees, and the draw live in                 */
/* lib/codechase-fi2-frame.ts, re-exported here so the player's       */
/* data surface carries both inspector forms in one place.            */
/* ------------------------------------------------------------------ */
export {
  CC_FI2_FRAME_LAW,
  CC_FI2_FRAME_2021,
  CC_FI2_POOL_2021,
  ccFi2Trees2021,
  ccFi2Prescription2021,
} from "./codechase-fi2-frame";
export type { CcFi2PoolEntry, CcFi2Frame2021, CcFi2Prescription } from "./codechase-fi2-frame";
