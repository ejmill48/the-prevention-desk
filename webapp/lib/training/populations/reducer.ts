/**
 * Training Library — P-4 POPULATION (D): Assemble the Reducer
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The fourth Hose Appliance Assembly population, built in the
 * overnight consecutive-work act (Nov 10, 2026) on the pattern A–C
 * set. Its part rows are the spec's §3-C table rows, sustained by PLI
 * as this family's authoring basis (PLI's P-4 verification, Nov 10,
 * 2026 — siamese and reducer arrangements author on the same basis,
 * their §3-C rows read first-hand there):
 *   Larger connection — "Connects to the larger compatible size"
 *   Smaller connection — "Connects to the smaller compatible size"
 * (§3-C, verbatim). The function question asks for the appliance's
 * function as the pair of rows states it — the reducer joins a larger
 * connection to a smaller one — and its key is built from the two
 * rows' own words; its distractors are §3-C sibling rows verbatim
 * (the gated wye's outlets · the siamese's common outlet · the hose
 * clamp's mechanism). No appliance-level proposition for the reducer
 * was quoted at this desk; if PLI's whole-entry verification supplies
 * one that differs, the key conforms on PLI's word.
 *
 * THE IDENTITY-ONLY GATE, at its sharpest on this appliance: the
 * reducer's whole subject is size, and the gate (the spec's own
 * caution — do not assume all couplings are interchangeable) bars
 * every size figure, thread claim, and interchangeability claim.
 * This population carries NONE: its rows speak at the table's
 * purpose grain ("the larger compatible size" — the table's word
 * "compatible" included, no size named), and nothing in it states
 * or implies that any two couplings connect.
 *
 * ART: a drawn SCHEMATIC in the deck's ink at the commission's
 * 1400×800 box — the larger coupling left, the body stepping down,
 * the smaller coupling right, one flow arrow running larger →
 * smaller. A diagram, not a depiction. CD's exploded views swap in
 * at the seating act when they land; QA's G-1 cold read covers this
 * schematic at the same gate as B's and C's.
 *
 * Scoring is Game 04's, verbatim. Source/qualification grain as the
 * family's standing form.
 */
import type { EquipmentComponent, FeedbackObject, LabelingPopulation, SourceRef } from "../types";

const SRC: SourceRef = { label: "IFSTA Essentials of Fire Fighting, 8th edition", chapter: "Fire Hose, Hose Operations, and Hose Streams" };
const QUAL: SourceRef = { label: "NFPA 1010 (2024)", chapter: "Chapter 6 — Firefighter I" };
const RETRY = "Label the Gear — Hose & Nozzles, in the Lab (the same stock in Learn, Drill, and Recall)";

function comp(part: Partial<EquipmentComponent> & Pick<EquipmentComponent, "id" | "name" | "fn" | "hotspot">): EquipmentComponent {
  return {
    source: SRC,
    qualificationRef: QUAL,
    verification: "verified",
    difficulty: "candidate",
    ...part,
  };
}
function fb(name: string, explanation: string, whyItMatters: string): FeedbackObject {
  return { correctAnswer: name, explanation, whyItMatters, source: SRC, retryPath: RETRY };
}

/** The reducer SCHEMATIC, drawn for this population at the
 * commission's 1400×800 box, in the deck's ink — the larger coupling
 * at left (tall block, lug sets), the body stepping down across the
 * middle, the smaller coupling at right (short block, lug sets), a
 * single flow arrow running left to right through the step. */
const REDUCER_SCHEMATIC = `<rect x="0" y="0" width="1400" height="800" fill="#F7F4EE"/>
<rect x="180" y="250" width="220" height="300" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="162" y="240" width="26" height="34" rx="6"/>
<rect x="394" y="240" width="26" height="34" rx="6"/>
<rect x="162" y="526" width="26" height="34" rx="6"/>
<rect x="394" y="526" width="26" height="34" rx="6"/>
</g>
<path d="M400 250 L620 325 L620 475 L400 550 Z" fill="#D9E0E7" stroke="#27282A" stroke-width="4"/>
<rect x="620" y="325" width="150" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="606" y="316" width="22" height="28" rx="6"/>
<rect x="762" y="316" width="22" height="28" rx="6"/>
<rect x="606" y="456" width="22" height="28" rx="6"/>
<rect x="762" y="456" width="22" height="28" rx="6"/>
</g>
<g stroke="#3A3F45" stroke-width="7" fill="none" opacity="0.65">
<path d="M450 400 L580 400"/>
</g>
<g fill="#3A3F45">
<polygon points="556,386 588,400 556,414"/>
</g>
<rect x="900" y="330" width="320" height="140" fill="none" stroke="#27282A" stroke-width="3" stroke-dasharray="12 10" opacity="0.55"/>`;

export const REDUCER_POPULATION: LabelingPopulation = {
  id: "reducer-assembly",
  title: "Assemble the Reducer",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the reducer's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled reducer does.",
  ],
  art: {
    kind: "svg",
    ref: REDUCER_SCHEMATIC,
    vb: "0 0 1400 800",
    sizing: "1400:800",
    alt: "Schematic of a reducer — a larger coupling stepping down to a smaller coupling",
  },
  components: [
    comp({ id: "larger-connection", name: "Larger connection", fn: "Connects to the larger compatible size.", hotspot: { x: 0.207, y: 0.5 } }),
    comp({ id: "smaller-connection", name: "Smaller connection", fn: "Connects to the smaller compatible size.", hotspot: { x: 0.496, y: 0.5 } }),
  ],
  feedback: {
    "larger-connection": fb("Larger connection", "The reducer's big end — the side that takes the larger coupling.", "Connects to the larger compatible size: this is where the bigger line hands its water to the reducer."),
    "smaller-connection": fb("Smaller connection", "The reducer's small end — the side that delivers to the smaller coupling.", "Connects to the smaller compatible size: the water leaves through a smaller path than it arrived by."),
  },
  connections: [
    { id: "conn-larger-path", label: "The larger connection takes the larger line's water", componentId: "larger-connection", feedback: fb("The larger connection", "The reducer's big end — the side that takes the larger coupling.", "Every reducer run starts at the big end: the larger line connects here, and the step down happens inside the body.") },
    { id: "conn-smaller-path", label: "The smaller connection delivers the water onward", componentId: "smaller-connection", feedback: fb("The smaller connection", "The reducer's small end — the side that delivers to the smaller coupling.", "The water leaves smaller than it came — that step down is the appliance's whole reason to exist.") },
  ],
  functionQuestions: [
    {
      id: "fq-reducer-function",
      prompt: "What does the reducer do?",
      options: [
        { id: "fq-key", label: "Connects a larger size to a smaller size", keyed: true, feedback: fb("Connects a larger size to a smaller size", "The two §3-C rows read together: one end connects to the larger compatible size, the other to the smaller — the appliance is the step between them.", "That step is what lets a larger supply feed a smaller working line through one fitted appliance instead of an improvised joint.") },
        { id: "fq-wye", label: "Divide flow into separate lines", feedback: fb("Divide flow into separate lines", "That is the gated wye's outlets — one stream becoming two, at the same size path.", "The wye divides the stream; the reducer steps the stream down. Counting the paths tells them apart: the reducer has one way through.") },
        { id: "fq-siamese", label: "Combines the incoming supply", feedback: fb("Combines the incoming supply", "That is the siamese's common outlet — two streams uniting into one.", "The siamese merges paths; the reducer narrows one path. Both change the stream, in opposite directions.") },
        { id: "fq-clamp", label: "Restricts flow through a hose as designed", feedback: fb("Restricts flow through a hose as designed", "That is the hose clamp's mechanism — it works on a charged line from outside the stream.", "The clamp restricts a line without joining anything; the reducer is a joint — it connects, at a step in size.") },
      ],
    },
  ],
};
