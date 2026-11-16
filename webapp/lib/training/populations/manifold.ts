/**
 * Training Library — P-4 POPULATION (F): Assemble the Manifold
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The sixth Hose Appliance Assembly population, built in the overnight
 * consecutive-work act (Nov 10, 2026) on the pattern A–E set. Its part
 * rows are KEYED at PLI from §3-C (PLI's P-4 verification, Nov 10,
 * 2026):
 *   Inlet — "Receives water"
 *   Outlets — "Distributes water" (Outlets again ONE component —
 *   PLI's keying states the grain expressly)
 * The function question asks for the appliance's function as the two
 * keyed rows state it together — the manifold receives water at one
 * inlet and distributes it through its outlets — and its key is built
 * from the rows' own words. Its distractors are §3-C sibling rows
 * verbatim (the gated wye's gate controls · the siamese's inlets ·
 * the hose clamp's mechanism). No appliance-level proposition for the
 * manifold was quoted at this desk; if PLI's whole-entry verification
 * supplies one that differs, the key conforms on PLI's word.
 *
 * THE MANIFOLD / GATED-WYE BOUNDARY, carried honestly: the two
 * appliances share a silhouette — one inlet, several outlets — and
 * the Desk's keyed rows are what separate them in this family: the
 * manifold's rows carry NO gate controls (its outlets distribute;
 * the wye's outlets are separately gated — that control is the wye's
 * defining row, and it is absent here by the keying, not by
 * oversight). This population's schematic therefore draws plain
 * outlets with NO gate wheels — the drawing holds the same boundary
 * the rows hold. If PLI's verification rules the boundary differently
 * (a gated manifold form), the population conforms on its word.
 *
 * ART: a drawn SCHEMATIC in the deck's ink at the commission's
 * 1400×800 box — one inlet below, the body rising, three plain
 * outlets across the top, flow arrows rising and fanning. A diagram,
 * not a depiction. CD's exploded views swap in at the seating act;
 * QA's G-1 cold read covers this schematic at the same gate as B–E's.
 *
 * Connections are identity-grain; no size, thread, or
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

/** The manifold SCHEMATIC, drawn for this population at the
 * commission's 1400×800 box, in the deck's ink — one inlet
 * low-center, the body rising and widening, THREE plain outlets
 * across the top (no gate controls — the keyed boundary against the
 * gated wye), flow arrows rising from the inlet and fanning to the
 * outlets. */
const MANIFOLD_SCHEMATIC = `<rect x="0" y="0" width="1400" height="800" fill="#F7F4EE"/>
<rect x="640" y="600" width="120" height="120" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="664" y="706" width="72" height="26" fill="#8E9AA6" stroke="#27282A" stroke-width="3"/>
<path d="M640 600 L700 470 L1060 330 L1060 300 L340 300 L340 330 L700 470 Z" fill="#D9E0E7" stroke="#27282A" stroke-width="4"/>
<rect x="250" y="150" width="180" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="610" y="150" width="180" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="970" y="150" width="180" height="150" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="232" y="140" width="24" height="30" rx="6"/>
<rect x="424" y="140" width="24" height="30" rx="6"/>
<rect x="232" y="280" width="24" height="30" rx="6"/>
<rect x="424" y="280" width="24" height="30" rx="6"/>
<rect x="592" y="140" width="24" height="30" rx="6"/>
<rect x="784" y="140" width="24" height="30" rx="6"/>
<rect x="592" y="280" width="24" height="30" rx="6"/>
<rect x="784" y="280" width="24" height="30" rx="6"/>
<rect x="952" y="140" width="24" height="30" rx="6"/>
<rect x="1144" y="140" width="24" height="30" rx="6"/>
<rect x="952" y="280" width="24" height="30" rx="6"/>
<rect x="1144" y="280" width="24" height="30" rx="6"/>
</g>
<g stroke="#3A3F45" stroke-width="7" fill="none" opacity="0.65">
<path d="M700 690 L700 500"/>
<path d="M700 500 L420 340"/>
<path d="M700 500 L700 340"/>
<path d="M700 500 L980 340"/>
</g>
<g fill="#3A3F45">
<polygon points="700,468 686,496 714,496"/>
<polygon points="396,314 402,346 428,330"/>
<polygon points="700,308 686,336 714,336"/>
<polygon points="1004,314 972,330 998,346"/>
</g>`;

export const MANIFOLD_POPULATION: LabelingPopulation = {
  id: "manifold-assembly",
  title: "Assemble the Manifold",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the manifold's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled manifold does.",
  ],
  art: {
    kind: "svg",
    ref: MANIFOLD_SCHEMATIC,
    vb: "0 0 1400 800",
    sizing: "1400:800",
    alt: "Schematic of a manifold — one inlet below distributing through three outlets above",
  },
  components: [
    comp({ id: "inlet", name: "Inlet", fn: "Receives water.", hotspot: { x: 0.5, y: 0.84 } }),
    comp({ id: "outlets", name: "Outlets", fn: "Distributes water.", hotspot: { x: 0.5, y: 0.28 } }),
  ],
  feedback: {
    inlet: fb("Inlet", "The manifold's single intake — the one way in.", "Receives water: everything the manifold distributes arrives through this one connection."),
    outlets: fb("Outlets", "The manifold's discharges, riding as one component across the top.", "Distributes water — one supply, spread across every outlet the evolution needs."),
  },
  connections: [
    { id: "conn-supply-inlet", label: "The supply line connects to the inlet", componentId: "inlet", feedback: fb("The inlet", "The manifold's single intake — the one way in.", "One supply line feeds the whole distribution; the inlet is where that supply makes its connection.") },
    { id: "conn-inlet-outlets", label: "The inlet's water distributes through the outlets", componentId: "outlets", feedback: fb("The outlets", "The manifold's discharges, riding as one component across the top.", "Inside the body the single stream spreads to every outlet — that distribution is the appliance's whole reason to exist.") },
  ],
  functionQuestions: [
    {
      id: "fq-manifold-function",
      prompt: "What does the manifold do?",
      options: [
        { id: "fq-key", label: "Receives water and distributes it through its outlets", keyed: true, feedback: fb("Receives water and distributes it through its outlets", "The two keyed rows read together: the inlet receives water, the outlets distribute it — the appliance is the spread between them.", "That spread is what turns one supply into a distribution point for a whole evolution.") },
        { id: "fq-wye", label: "Control individual outlet flow", feedback: fb("Control individual outlet flow", "That is the gated wye's gate-controls row — control on each outlet is the wye's defining feature, and the manifold's keyed rows carry no gates.", "The wye's outlets are separately controlled; the manifold's distribute. The gates are the difference the rows draw.") },
        { id: "fq-siamese", label: "Receive multiple supply lines", feedback: fb("Receive multiple supply lines", "That is the siamese's inlets — many lines arriving, the opposite direction of flow.", "The siamese gathers lines in; the manifold spreads one line out. Reading the flow direction tells them apart.") },
        { id: "fq-clamp", label: "Restricts flow through a hose as designed", feedback: fb("Restricts flow through a hose as designed", "That is the hose clamp's mechanism — it works on a charged line from outside the stream.", "The clamp restricts a line; the manifold distributes one. The clamp joins nothing; the manifold is all junction.") },
      ],
    },
  ],
};
