/**
 * Training Library — P-4 POPULATION (B): Assemble the Gated Wye
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The second Hose Appliance Assembly population. Its data is PLI-KEYED
 * (App's Arrangement B filing, Nov 10, 2026; PLI's keying same day):
 * the appliance proposition stands verified in the custody register
 * ("Divides one inlet into two separately controlled outlets") and the
 * three part rows key from the spec's §3-C table with PLI's definitions
 * at the grain the proposition entails:
 *   Inlet — What "the single intake the supply line connects to" ·
 *           Function "Receives the water supply."
 *   Outlets — What "the two discharges the inlet's flow divides into"
 *           · Function "Divide flow into separate lines."
 *   Gate controls — What "the control on each outlet that opens,
 *           closes, or throttles that outlet alone" · Function
 *           "Control individual outlet flow."
 * GRAIN, settled at PLI: "Outlets" keys as ONE component spanning
 * both lobes (one §3-C row, one drawn piece, the estate's standing
 * form for repeated identical parts); the gate controls likewise.
 *
 * ART: this population first carried a drawn schematic in the deck's
 * ink (QA cold-read: the diagram passed; two of its pins did not, and
 * were cured onto the drawing's own geometry). CD's exploded view has
 * since landed and QA-passed (drawing 9c961ccb, G-1 closed whole), and
 * the seating act (Nov 10, 2026, on PLI's arming) seats the population
 * on it: art = the exploded drawing at /lab/scenes/gated-wye-exploded.png
 * (1400x800), pins re-mapped per CD's pin map of record (outlets
 * .495/.151 - gate controls .496/.500 - inlet .495/.861). The schematic
 * is retired by this act; QA's cold read closes the served view.
 *
 * The function question's key is the custody line verbatim; its
 * distractors are §3-C sibling rows verbatim (siamese · reducer ·
 * hose clamp) — PLI-verified. Scoring is Game 04's, verbatim
 * (placement 10 · connection 10 · function 10 · perfect +20). The
 * identity-only gate holds: connections are identity statements; no
 * size, thread, or interchangeability claim anywhere.
 *
 * Source/qualification grain as the family's standing form (the
 * coupling population's header carries the full statement):
 * IFSTA Essentials 8e at topic grain · NFPA 1010 (2024) Ch. 6.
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

/** The wye SCHEMATIC, drawn for this population at the commission's
 * 1400×800 box — a diagram of the appliance's flow topology in the
 * deck's ink (ground #F7F4EE · ink #27282A · steel #8E9AA6 · red
 * #B3271E). Inlet low-center · body mid · two outlets top-left and
 * top-right · a gate control on each outlet's neck · flow arrows
 * rising from the inlet and dividing into both outlets. */
export const GATED_WYE_POPULATION: LabelingPopulation = {
  id: "gated-wye-assembly",
  title: "Assemble the Gated Wye",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the gated wye's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled wye does.",
  ],
  art: {
    kind: "image",
    ref: "/lab/scenes/gated-wye-exploded.png",
    vb: "0 0 1400 800",
    alt: "Exploded drawing of a gated wye — two gated outlets above, the body, and the single inlet below",
  },
  components: [
    comp({ id: "inlet", name: "Inlet", fn: "Receives the water supply.", hotspot: { x: 0.495, y: 0.861 } }),
    comp({ id: "outlets", name: "Outlets", fn: "Divide flow into separate lines.", hotspot: { x: 0.495, y: 0.151 } }),
    comp({ id: "gate-controls", name: "Gate controls", fn: "Control individual outlet flow.", hotspot: { x: 0.496, y: 0.5 } }),
  ],
  feedback: {
    inlet: fb("Inlet", "The single intake the supply line connects to.", "Receives the water supply — everything the wye divides starts at this one connection."),
    outlets: fb("Outlets", "The two discharges the inlet's flow divides into.", "Divide flow into separate lines — one supply becomes two working lines at this appliance."),
    "gate-controls": fb("Gate controls", "The control on each outlet that opens, closes, or throttles that outlet alone.", "Control individual outlet flow — each line can be run, throttled, or shut down without touching the other."),
  },
  connections: [
    { id: "conn-supply-inlet", label: "The supply line connects to the inlet", componentId: "inlet", feedback: fb("The inlet", "The single intake the supply line connects to.", "The wye's one way in: the supply line makes its connection here, and every line the wye feeds draws from it.") },
    { id: "conn-inlet-outlets", label: "The inlet's flow divides into the outlets", componentId: "outlets", feedback: fb("The outlets", "The two discharges the inlet's flow divides into.", "Inside the body the single stream splits — that division is the appliance's whole reason to exist.") },
    { id: "conn-gates-outlets", label: "The gate controls govern each outlet", componentId: "gate-controls", feedback: fb("The gate controls", "The control on each outlet that opens, closes, or throttles that outlet alone.", "A gate on each outlet is what makes the division useful: two lines, each under its own control.") },
  ],
  functionQuestions: [
    {
      id: "fq-wye-function",
      prompt: "What does the gated wye do?",
      options: [
        { id: "fq-key", label: "Divides one inlet into two separately controlled outlets", keyed: true, feedback: fb("Divides one inlet into two separately controlled outlets", "One supply in, two lines out, each under its own gate — the wye's whole design in one sentence.", "That division, with control on each side of it, is what turns one supply line into a two-line operation.") },
        { id: "fq-siamese", label: "Combines the incoming supply", feedback: fb("Combines the incoming supply", "That is the siamese's job — the wye's mirror image: many lines in, one line out.", "The wye divides and the siamese combines; reading the flow direction is how you never confuse the two at the tailboard.") },
        { id: "fq-reducer", label: "Connects to the larger compatible size", feedback: fb("Connects to the larger compatible size", "That is the reducer's inlet connection — a size change, not a flow division.", "A reducer changes the size of the path; the wye splits the path itself. Different appliances, different jobs.") },
        { id: "fq-clamp", label: "Restricts flow through a hose as designed", feedback: fb("Restricts flow through a hose as designed", "That is the hose clamp's mechanism — it works on a charged line from outside the stream.", "The clamp restricts a line; the wye divides one. The clamp's gates are its jaws, not valves on outlets.") },
      ],
    },
  ],
};
