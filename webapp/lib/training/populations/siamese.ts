/**
 * Training Library — P-4 POPULATION (C): Assemble the Siamese
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The third Hose Appliance Assembly population, built in the overnight
 * consecutive-work act (Nov 10, 2026) on the pattern A and B set. Its
 * part rows are the spec's §3-C table rows, which PLI read first-hand
 * and sustained as the authoring basis for this family (PLI's P-4
 * verification, Nov 10, 2026: "Siamese and reducer arrangements author
 * on the same basis (their appliance propositions verified; their
 * §3-C rows read first-hand in this verification)"):
 *   Inlets — "Receive multiple supply lines" (§3-C, verbatim)
 *   Common outlet — "Combines the incoming supply" (§3-C, verbatim)
 * GRAIN: "Inlets" keys as ONE component spanning both inlet lobes —
 * PLI's settled form for repeated identical parts (the gated wye's
 * Outlets ruling, same verification). The component NAMES carry the
 * §3-C part names; the What grain of each feedback explanation is the
 * row's own statement read plainly — no fact beyond the table.
 *
 * The function question's key: §3-C names the siamese by its common
 * outlet's function — "Combines the incoming supply" — and the
 * population's question asks for the appliance's function in that
 * row's words. Its distractors are §3-C sibling rows verbatim (the
 * gated wye's inlet function · the reducer's larger connection · the
 * hose clamp's mechanism), PLI's verified distractor form for this
 * family. NO appliance-level proposition for the siamese was quoted
 * from the custody register at this desk (PLI's verification states
 * the propositions verified without quoting this one's line); if
 * PLI's whole-entry verification of this population supplies a
 * register line that differs from the §3-C row, the key conforms to
 * it on PLI's word — the question is built so that conform is one
 * string.
 *
 * ART: a drawn SCHEMATIC in the deck's ink at the commission's
 * 1400×800 box — the wye's mirror: two inlets above, the body
 * uniting, one common outlet below, flow arrows converging. A
 * diagram, not a depiction (the mwsseq register; population B's
 * schematic is its sibling). When CD's exploded views land, the art
 * swaps and the pins re-map at the seating act; QA's G-1 cold read
 * covers this schematic at the same gate as B's.
 *
 * Connections are identity-grain (each inlet receives its supply
 * line · the inlets unite at the common outlet); no size, thread, or
 * interchangeability claim anywhere. Scoring is Game 04's, verbatim.
 * Source/qualification grain as the family's standing form.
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

/** The siamese SCHEMATIC, drawn for this population at the
 * commission's 1400×800 box, in the deck's ink — the gated wye's
 * mirror image: two inlet couplings top-left and top-right with lug
 * sets, the body uniting below them, one common outlet low-center,
 * flow arrows converging from both inlets into the outlet. */
const SIAMESE_SCHEMATIC = `<rect x="0" y="0" width="1400" height="800" fill="#F7F4EE"/>
<rect x="470" y="150" width="180" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="750" y="150" width="180" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="452" y="140" width="24" height="30" rx="6"/>
<rect x="644" y="140" width="24" height="30" rx="6"/>
<rect x="452" y="280" width="24" height="30" rx="6"/>
<rect x="644" y="280" width="24" height="30" rx="6"/>
<rect x="732" y="140" width="24" height="30" rx="6"/>
<rect x="924" y="140" width="24" height="30" rx="6"/>
<rect x="732" y="280" width="24" height="30" rx="6"/>
<rect x="924" y="280" width="24" height="30" rx="6"/>
</g>
<path d="M520 300 L640 470 L640 560 L760 560 L760 470 L880 300 L840 300 L700 440 L560 300 Z" fill="#D9E0E7" stroke="#27282A" stroke-width="4"/>
<rect x="640" y="560" width="120" height="120" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="664" y="666" width="72" height="26" fill="#8E9AA6" stroke="#27282A" stroke-width="3"/>
<g stroke="#3A3F45" stroke-width="7" fill="none" opacity="0.65">
<path d="M585 330 L672 452"/>
<path d="M815 330 L728 452"/>
<path d="M700 452 L700 540"/>
</g>
<g fill="#3A3F45">
<polygon points="656,428 682,446 654,458"/>
<polygon points="744,428 746,458 718,446"/>
<polygon points="700,508 686,536 714,536"/>
</g>`;

export const SIAMESE_POPULATION: LabelingPopulation = {
  id: "siamese-assembly",
  title: "Assemble the Siamese",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the siamese's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled siamese does.",
  ],
  art: {
    kind: "svg",
    ref: SIAMESE_SCHEMATIC,
    vb: "0 0 1400 800",
    sizing: "1400:800",
    alt: "Schematic of a siamese — two inlets above uniting into one common outlet below",
  },
  components: [
    comp({ id: "inlets", name: "Inlets", fn: "Receive multiple supply lines.", hotspot: { x: 0.5, y: 0.28 } }),
    comp({ id: "common-outlet", name: "Common outlet", fn: "Combines the incoming supply.", hotspot: { x: 0.5, y: 0.78 } }),
  ],
  feedback: {
    inlets: fb("Inlets", "The siamese's two intakes — each one takes a supply line.", "Receive multiple supply lines: two lines arrive at this appliance because one line's supply was not enough."),
    "common-outlet": fb("Common outlet", "The siamese's single discharge, where the incoming lines unite.", "Combines the incoming supply — everything both lines brought leaves through this one connection."),
  },
  connections: [
    { id: "conn-supply-inlets", label: "Each inlet receives a supply line", componentId: "inlets", feedback: fb("The inlets", "The siamese's two intakes — each one takes a supply line.", "Two supply lines, two intakes: the siamese exists for the evolution where one line cannot bring enough water alone.") },
    { id: "conn-inlets-outlet", label: "The inlets unite at the common outlet", componentId: "common-outlet", feedback: fb("The common outlet", "The siamese's single discharge, where the incoming lines unite.", "Inside the body the two streams become one — that union is the appliance's whole reason to exist, the gated wye's mirror.") },
  ],
  functionQuestions: [
    {
      id: "fq-siamese-function",
      prompt: "What does the siamese do?",
      options: [
        { id: "fq-key", label: "Combines the incoming supply", keyed: true, feedback: fb("Combines the incoming supply", "Two lines in, one line out, the streams united — the siamese's whole design in one sentence.", "That union is what turns two supply lines into one stronger stream at the appliance that needs it.") },
        { id: "fq-wye", label: "Receives the water supply", feedback: fb("Receives the water supply", "That is the gated wye's inlet — one intake feeding an appliance that divides.", "The wye divides one stream into two; the siamese combines two into one. Reading the flow direction tells them apart.") },
        { id: "fq-reducer", label: "Connects to the larger compatible size", feedback: fb("Connects to the larger compatible size", "That is the reducer's larger connection — a size change, not a union of streams.", "A reducer changes the size of the path; the siamese merges two paths into one. Different appliances, different jobs.") },
        { id: "fq-clamp", label: "Restricts flow through a hose as designed", feedback: fb("Restricts flow through a hose as designed", "That is the hose clamp's mechanism — it works on a charged line from outside the stream.", "The clamp restricts a line; the siamese combines lines. The clamp's work is on the hose, not at a junction.") },
      ],
    },
  ],
};
