/**
 * Training Lab — "The Red Tag" (the fused format: SPOT the violation,
 * then THE CHASE — find the governing code section in the tree against
 * the clock the find started). Hand-written data beside the generated
 * lib/lab-data.ts slices, on the lib/tic-data.ts precedent: the scene
 * bank is authored, source-keyed data and rides beside the gen_lab.py
 * pipeline.
 *
 * THE FORMAT OF RECORD (New Training Formats, App Invention Lane,
 * Oct 29, 2026, as conformed at the CEO seat the same day): the loop
 * is TWO finds and both are the win state — the violation in the
 * scene AND the pinpoint section that governs it. The timer triggers
 * on the FIND, not on scene load: the scene phase is untimed
 * observation (the inspection skill); the clock prices only the chase
 * (violation → governing section → citation). The wrong-answer
 * AUTOPSY survives inside as a scene type: a worked answer carrying
 * ONE planted flaw, tagged from the flaw palette (wrong section ·
 * wrong edition · right answer, wrong reason · arithmetic · missed
 * exception), then chased to its governing section the same way.
 *
 * THE ACCURACY GATE (the format filing's own pass class — "scenes +
 * planted flaws remain Eric's accuracy class, in batches" — and the
 * presence face's standing words: the authored packages take the
 * accuracy pass before the format renders as playable): THE PASS
 * CLEARED Oct 31, 2026 (all six scenes passed as staged, no scene
 * struck, rt-s4's subsection-depth flag carried as written), and
 * this landing act loads the passed set (the TIC Step 6 → Step 7
 * pattern): `RT_SET.scenes` below POINTS AT the staged file's export
 * (lib/redtag-data-staged.ts) — the load is an import, so the passed
 * bytes never move and never drift. The gate state rides as data
 * below, so the face prints its true state from the same source the
 * records cite. The FIXTURE set — synthetic scenes whose finds and
 * sections are true BY CONSTRUCTION under a plainly-labeled fixture
 * code — retires to the audit corpus: test data for the instrument,
 * no longer served by the player.
 *
 * Citation spine for the authored set: the 2021 IFC/IBC line the FI
 * banks cite, seeded from the estate's own pinpoint-verified corpus
 * (the Lab plan packs' cite lines + the tier-split pinpoint set) —
 * the composed scenes remain authored application and are named as
 * the grey set on the build record.
 */
import type { LabProvenance } from "./lab-data";
import { RT_STAGED_SCENES } from "./redtag-data-staged";

export type RtSceneKind = "scene" | "autopsy";
export type RtCode = "IFC" | "IBC";

/** One tappable thing in a worked scene. In SPOT, tapping the one
 *  element carrying `violation` starts the chase clock; compliant
 *  elements teach discrimination and are never scored against the
 *  student (the PlanFind chassis rule). */
export interface RtElement {
  id: string;
  /** What the element is — named on the reveal. */
  name: string;
  x: number;
  y: number;
  violation: boolean;
  /** The reveal text: what the element shows and why it resolves so. */
  why: string;
}

/** One node of a scene's code tree. A node either navigates (children)
 *  or lands (a section) — never both. Mid nodes are navigation
 *  furniture; only leaves carry citations. */
export interface RtTreeNode {
  id: string;
  label: string;
  children?: RtTreeNode[];
  section?: { code: RtCode; cite: string; title: string };
}

export interface RtSceneDef {
  id: string;
  kind: RtSceneKind;
  title: string;
  /** The assignment, in spoken register. */
  brief: string;
  vb: string;
  /** Worked-scene SVG inner markup (kind "scene"). */
  art: string;
  /** Tappable elements (kind "scene"). */
  elements: RtElement[];
  /** The autopsy block (kind "autopsy"): a worked answer with ONE
   *  planted flaw, tagged from the palette, then chased. */
  autopsy?: {
    stem: string;
    /** The worked answer, line by line. */
    worked: string[];
    /** The flaw-tag palette, intact from the format filing. */
    flawTags: string[];
    /** Index into flawTags — the tag that names the planted flaw. */
    flawTagKey: number;
    /** Index into worked — the line carrying the flaw (the reveal). */
    flawLine: number;
  };
  /** This scene's code tree (chapter roots). Exactly one leaf is the
   *  governing section; sibling-book and near-section leaves are the
   *  chase's discrimination. */
  tree: RtTreeNode[];
  /** The tree leaf id of the governing section. */
  keySectionId: string;
  /** Chase window in seconds — the clock the find starts. */
  chaseSec: number;
  /** Worked explanation shown when the tag resolves (either way). */
  feedback: string;
  /** The pinpoint cite of record for the keyed section — must equal
   *  the keyed leaf's own cite (the audit asserts it). */
  cite: string;
  sourceLine: string;
  provenance: LabProvenance;
}

export interface RtSet {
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
  /** AUTHORED scenes — the accuracy-passed set, loaded by import
   *  from lib/redtag-data-staged.ts (the TIC Step 7 pattern); the
   *  player serves these while the gate stands "passed". */
  scenes: RtSceneDef[];
  /** Fixture (test-data) scenes — construction-true, teaching
   *  nothing; the audit's test corpus, no longer served. */
  fixtures: RtSceneDef[];
}

const RT_PROVENANCE: LabProvenance = {
  authority: "The fused Red Tag format of record (New Training Formats, Oct 29, 2026, conformed at the CEO seat): spot the violation, then cite its governing section against the clock the find starts.",
  source: "Citation spine: the 2021 IFC/IBC line the FI banks cite — seeded from the estate's pinpoint-verified corpus (the Lab plan packs' cite lines and the tier-split pinpoint set).",
  closers: "Authored scenes + planted flaws are Eric's accuracy class, in batches: the authored set passed the accuracy gate (Oct 31, 2026, as staged) and stands loaded from lib/redtag-data-staged.ts. Fixture scenes are test data and teach nothing.",
};

const FIXTURE_PROVENANCE: LabProvenance = {
  authority: "Fixture — synthetic test data authored for instrument verification. No standard is cited because no claim is taught: the fixture code is invented and labeled as such on its face.",
  source: "Fixture geometry + tree shape are chosen so the correct find and the correct section are known by construction.",
  closers: "Fixtures key to no real section and score as mechanics practice only.",
};

/* ------------------------------------------------------------------ */
/* FIXTURES — synthetic scenes with construction-true reads.           */
/* The fixture code is a small invented tree (Parts F1/F2); every key  */
/* below is true BY CONSTRUCTION: the violating element is defined as  */
/* the violation, and the keyed leaf is defined as its match.          */
/* ------------------------------------------------------------------ */

const FIXTURE_SCENES: RtSceneDef[] = [
  {
    id: "rt-fx-1",
    kind: "scene",
    title: "Fixture Scene 1 — the dark sign block (test data)",
    brief: "Fixture assignment: look as long as looking takes. Tap the one block that breaks the fixture code — the clock starts on your find. Test data only.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M20 210 H380\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><rect x=\"186\" y=\"24\" width=\"28\" height=\"14\" fill=\"#0D0E11\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"86\" y=\"196\" width=\"28\" height=\"46\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"318\" y=\"238\" width=\"16\" height=\"26\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    elements: [
      { id: "fx-sign", name: "Fixture exit-sign block — drawn dark", x: 200, y: 31, violation: true, why: "Fixture: the sign block is drawn dark, and the fixture code's sign section (Part F2.2) is defined as its match. Test data — no teaching point." },
      { id: "fx-door", name: "Fixture door block — swings clear", x: 100, y: 219, violation: false, why: "Fixture: the door block is drawn clear of its swing. A compliant tap — discrimination practice, not a penalty." },
      { id: "fx-ext", name: "Fixture extinguisher block — mounted", x: 326, y: 251, violation: false, why: "Fixture: the extinguisher block stands mounted at its spot. A compliant tap — discrimination practice, not a penalty." },
    ],
    tree: [
      { id: "fx-f1", label: "Fixture Code — Part F1: Fixture Basics", children: [
        { id: "fx-sec-basics", label: "§F1.1 Fixture basics", section: { code: "IFC", cite: "Fixture §F1.1", title: "Fixture basics — the whole part" } },
      ] },
      { id: "fx-f2", label: "Fixture Code — Part F2: Fixture Egress", children: [
        { id: "fx-f21", label: "Part F2.1 — Fixture Doors", children: [
          { id: "fx-sec-doors", label: "§F2.1.4 Fixture door swing", section: { code: "IFC", cite: "Fixture §F2.1.4", title: "Fixture door swing" } },
        ] },
        { id: "fx-f22", label: "Part F2.2 — Fixture Signs & Lighting", children: [
          { id: "fx-sec-signs", label: "§F2.2.1 Fixture exit signs", section: { code: "IFC", cite: "Fixture §F2.2.1", title: "Fixture exit signs" } },
        ] },
        { id: "fx-f23", label: "Part F2.3 — Fixture Detection", children: [
          { id: "fx-sec-detect", label: "§F2.3.2 Fixture detection", section: { code: "IFC", cite: "Fixture §F2.3.2", title: "Fixture detection" } },
        ] },
      ] },
    ],
    keySectionId: "fx-sec-signs",
    chaseSec: 30,
    feedback: "Fixture feedback: the dark sign block is the defined violation, and Part F2.2's sign section is its defined match — two turns down the tree (Part F2 → Signs & Lighting → §F2.2.1). Test data — no teaching point.",
    cite: "Fixture §F2.2.1",
    sourceLine: "Fixture — synthetic scene + invented fixture code, test data. Not a scene; teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
  {
    id: "rt-fx-2",
    kind: "autopsy",
    title: "Fixture Autopsy — the worked answer (test data)",
    brief: "Fixture assignment: read the worked answer like a submittal. Tag the planted flaw from the palette — the clock starts on your tag — then chase the section that proves it. Test data only.",
    vb: "0 0 400 300",
    art: "",
    elements: [],
    autopsy: {
      stem: "Fixture stem: the question asked which fixture section governs a door-swing flaw.",
      worked: [
        "The fixture answer begins by naming the occupancy from the stem.",
        "It then works the fixture tree from the part to the chapter.",
        "It lands the tag on Part F1, Fixture Basics, for a door-swing flaw.",
        "It closes by re-checking the tag against the stem.",
      ],
      flawTags: ["Wrong section", "Wrong edition", "Right answer, wrong reason", "Arithmetic", "Missed exception"],
      flawTagKey: 0,
      flawLine: 2,
    },
    tree: [
      { id: "fx2-f1", label: "Fixture Code — Part F1: Fixture Basics", children: [
        { id: "fx2-sec-basics", label: "§F1.1 Fixture basics", section: { code: "IFC", cite: "Fixture §F1.1", title: "Fixture basics — the whole part" } },
      ] },
      { id: "fx2-f2", label: "Fixture Code — Part F2: Fixture Egress", children: [
        { id: "fx2-f21", label: "Part F2.1 — Fixture Doors", children: [
          { id: "fx2-sec-doors", label: "§F2.1.4 Fixture door swing", section: { code: "IFC", cite: "Fixture §F2.1.4", title: "Fixture door swing" } },
        ] },
      ] },
    ],
    keySectionId: "fx2-sec-doors",
    chaseSec: 30,
    feedback: "Fixture feedback: the answer's reasoning is clean until line 3, where it lands a door-swing flaw on Fixture Basics — the tag is Wrong section, and the proving section is §F2.1.4 by construction. Test data — no teaching point.",
    cite: "Fixture §F2.1.4",
    sourceLine: "Fixture — synthetic worked answer + invented fixture code, test data. Teaches nothing.",
    provenance: FIXTURE_PROVENANCE,
  },
];

export const RT_SET: RtSet = {
  id: "red-tag",
  pathway: "fi1",
  tier: "plus",
  title: "The Red Tag — Spot It, Then Cite It",
  pair: "The fused format — violation find + pinpoint chase",
  pairline: "The Desk's signature skill, played as one loop: read the scene like an inspector, then prove the find in the code tree against the clock.",
  brief: "A scene stands in front of you, untimed — look as long as looking takes. One thing in it breaks the code. Click it, and the clock starts: find the governing section in the code tree and cite it before the window closes. The tag lands only when both finds land.",
  domain: "Fire Inspector — violation finds + code citation (2021 IFC/IBC spine)",
  provenance: RT_PROVENANCE,
  gate: {
    step: "accuracy pass",
    state: "passed",
    note: "The authored scenes passed the founder's accuracy pass (Oct 31, 2026 — passed as staged, no scene struck; rt-s4's subsection-depth flag carried as written in its feedback) and stand loaded: five worked scenes + one worked-answer autopsy on the 2021 IFC/IBC spine, playable below. The calibration fixtures retire to the audit corpus — test data under an invented fixture code, no longer served.",
  },
  scenes: RT_STAGED_SCENES,
  fixtures: FIXTURE_SCENES,
};

export const RT_SETS: RtSet[] = [RT_SET];
