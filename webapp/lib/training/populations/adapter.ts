/**
 * Training Library — P-4 POPULATION (E): Assemble the Adapter
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The fifth Hose Appliance Assembly population, built in the overnight
 * consecutive-work act (Nov 10, 2026) on the pattern A–D set. Its part
 * rows are KEYED at PLI from §3-C (PLI's P-4 verification, Nov 10,
 * 2026):
 *   Inlet connection — "Connects one coupling type"
 *   Outlet connection — "Connects another compatible coupling type"
 * (the table's words at PURPOSE grain). PLI's keying carries the
 * standing caution with it, and this population carries it whole:
 * **no size or thread-interchangeability claim is made or implied** —
 * the adapter joins coupling TYPES as the table states their purpose;
 * nothing here states or implies that any two couplings connect, fit,
 * or interchange. The identity-only gate stays shut.
 *
 * The function question asks for the appliance's function as the two
 * keyed rows state it together — one end connects one coupling type,
 * the other end another compatible type — and its key is built from
 * the rows' own words. Its distractors are §3-C sibling rows verbatim
 * (the manifold's inlet · the hose clamp's mechanism · the reducer's
 * smaller connection). No appliance-level proposition for the adapter
 * was quoted at this desk; if PLI's whole-entry verification supplies
 * one that differs, the key conforms on PLI's word.
 *
 * ART: a drawn SCHEMATIC in the deck's ink at the commission's
 * 1400×800 box — two coupling blocks of the same size at left and
 * right (the adapter changes the TYPE of the joint, not its size —
 * the drawing holds the sizes equal on purpose), joined by a short
 * body, the joint faces drawn in different registers (thread lines on
 * the inlet face, a smooth swivel ring on the outlet face) to carry
 * the type difference a diagram can honestly show. A diagram, not a
 * depiction. CD's exploded views swap in at the seating act; QA's
 * G-1 cold read covers this schematic at the same gate as B–D's.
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

/** The adapter SCHEMATIC, drawn for this population at the
 * commission's 1400×800 box, in the deck's ink — two coupling blocks
 * of EQUAL size (the adapter changes the joint's type, not its
 * size), the inlet face carrying thread lines, the outlet face a
 * smooth swivel ring, a short body between them, one flow arrow
 * running through. */
const ADAPTER_SCHEMATIC = `<rect x="0" y="0" width="1400" height="800" fill="#F7F4EE"/>
<rect x="240" y="280" width="200" height="240" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<g stroke="#27282A" stroke-width="3">
<line x1="262" y1="280" x2="252" y2="520"/>
<line x1="292" y1="280" x2="282" y2="520"/>
<line x1="322" y1="280" x2="312" y2="520"/>
<line x1="352" y1="280" x2="342" y2="520"/>
<line x1="382" y1="280" x2="372" y2="520"/>
<line x1="412" y1="280" x2="402" y2="520"/>
</g>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="222" y="268" width="24" height="30" rx="6"/>
<rect x="434" y="268" width="24" height="30" rx="6"/>
<rect x="222" y="502" width="24" height="30" rx="6"/>
<rect x="434" y="502" width="24" height="30" rx="6"/>
</g>
<rect x="440" y="340" width="520" height="120" fill="#D9E0E7" stroke="#27282A" stroke-width="4"/>
<rect x="960" y="280" width="200" height="240" fill="#B9C2CC" stroke="#27282A" stroke-width="4"/>
<rect x="960" y="330" width="200" height="26" fill="#8E9AA6" stroke="#27282A" stroke-width="3"/>
<rect x="960" y="444" width="200" height="26" fill="#8E9AA6" stroke="#27282A" stroke-width="3"/>
<g fill="#8E9AA6" stroke="#27282A" stroke-width="3">
<rect x="942" y="268" width="24" height="30" rx="6"/>
<rect x="1154" y="268" width="24" height="30" rx="6"/>
<rect x="942" y="502" width="24" height="30" rx="6"/>
<rect x="1154" y="502" width="24" height="30" rx="6"/>
</g>
<g stroke="#3A3F45" stroke-width="7" fill="none" opacity="0.65">
<path d="M520 400 L880 400"/>
</g>
<g fill="#3A3F45">
<polygon points="846,386 878,400 846,414"/>
</g>`;

export const ADAPTER_POPULATION: LabelingPopulation = {
  id: "adapter-assembly",
  title: "Assemble the Adapter",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the adapter's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled adapter does.",
  ],
  art: {
    kind: "svg",
    ref: ADAPTER_SCHEMATIC,
    vb: "0 0 1400 800",
    sizing: "1400:800",
    alt: "Schematic of an adapter — two couplings of different types joined by one body",
  },
  components: [
    comp({ id: "inlet-connection", name: "Inlet connection", fn: "Connects one coupling type.", hotspot: { x: 0.243, y: 0.5 } }),
    comp({ id: "outlet-connection", name: "Outlet connection", fn: "Connects another compatible coupling type.", hotspot: { x: 0.757, y: 0.5 } }),
  ],
  feedback: {
    "inlet-connection": fb("Inlet connection", "The adapter's receiving end — made for one coupling type.", "Connects one coupling type: the joint starts here, with the end built for the coupling that arrives."),
    "outlet-connection": fb("Outlet connection", "The adapter's delivering end — made for another coupling type.", "Connects another compatible coupling type: the water leaves through a different kind of joint than it entered."),
  },
  connections: [
    { id: "conn-inlet-type", label: "The inlet connection takes its coupling type", componentId: "inlet-connection", feedback: fb("The inlet connection", "The adapter's receiving end — made for one coupling type.", "Each end of an adapter is built for its own type; the inlet is where the arriving coupling makes its joint.") },
    { id: "conn-outlet-type", label: "The outlet connection delivers to its coupling type", componentId: "outlet-connection", feedback: fb("The outlet connection", "The adapter's delivering end — made for another coupling type.", "The water leaves through a different type of joint than it entered — that translation is the appliance's whole reason to exist.") },
  ],
  functionQuestions: [
    {
      id: "fq-adapter-function",
      prompt: "What does the adapter do?",
      options: [
        { id: "fq-key", label: "Connects one coupling type to another compatible type", keyed: true, feedback: fb("Connects one coupling type to another compatible type", "The two keyed rows read together: one end connects one coupling type, the other end another compatible type — the appliance is the translation between them.", "That translation is what lets two different kinds of joint meet in one fitted appliance instead of an improvised connection.") },
        { id: "fq-manifold", label: "Receives water", feedback: fb("Receives water", "That is the manifold's inlet row — receiving is one end's job there, not the adapter's function.", "Receiving water is what every inlet does; the adapter's function is the change of type across its body.") },
        { id: "fq-clamp", label: "Restricts flow through a hose as designed", feedback: fb("Restricts flow through a hose as designed", "That is the hose clamp's mechanism — it works on a charged line from outside the stream.", "The clamp restricts a line without joining anything; the adapter is a joint — it connects, across a change of type.") },
        { id: "fq-reducer", label: "Connects to the smaller compatible size", feedback: fb("Connects to the smaller compatible size", "That is the reducer's smaller connection — a step in SIZE, not a change of type.", "The reducer steps the size down; the adapter translates the type across. Same family, different change.") },
      ],
    },
  ],
};
