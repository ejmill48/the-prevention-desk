/**
 * Training Library — P-4 POPULATION (A): Assemble the Straight Coupling
 * (Spec Game 04 · Template A, assembly variant with the function round).
 *
 * The first Hose Appliance Assembly population. Its data is PLI-verified
 * whole (App's Arrangement A filing, Nov 10, 2026; PLI verification
 * same day): the five components are the tree hose deck's coupling
 * segment (lib/lab-data.ts, the "hose" pack) — names and function text
 * verbatim. ART: the population first seated on the deck's own drawn
 * art; CD's exploded coupling drawing has since landed and QA-passed
 * (v2 b345b683 - ONE Higbee notch, QA's cure), and the seating act
 * (Nov 10, 2026, on PLI's arming) seats the population on it: art =
 * the exploded drawing at /lab/scenes/hose-coupling-exploded.png
 * (1400x800), pins re-mapped per CD's pin map of record (male
 * .163/.516 - higbee .393/.505 - gasket .573/.479 - female .815/.452
 * - lugs .826/.766). The v5 photographic plate (PIN PROOF v5 ELEVEN,
 * sha256 ab2b4ab7) stands UNPASSED by Eric (his seat word, Nov 10,
 * 2026: redesign or his photograph); on his pass of a photographic
 * plate, the art seats it and the pins re-map again — that act stands
 * as framed. The population serves only with the Lab batch behind the
 * launch gate.
 *
 * Game 04 scoring verbatim (spec): placement 10 · connection 10 ·
 * function 10 · perfect assembly +20. Perfect = a clean run across
 * all three limbs (the engine's clean rule, extended to the function
 * limb in the same act that built it).
 *
 * The function question's key and distractors are §3-C's own rows
 * verbatim (spec §3-C table, PLI-verified): the key is the Hose /
 * Coupling row; the distractors are the Gasket, Swivel, and Lug rows —
 * the question discriminates inside the table's vocabulary. Feedback
 * payloads carry the deck's own verified text (fn / why / apply note);
 * no sentence was invented for this population.
 *
 * Source line: the spec §3-C source mapping (IFSTA Essentials 8e,
 * Ch. 13 — Fire Hose, Hose Operations, and Hose Streams) carried at
 * topic grain per the standing source-line discipline (the P-1/P-2
 * form); the chapter figure lives in this provenance, not the printed
 * line. Qualification reference: NFPA 1010 (2024) Ch. 6 at chapter
 * grain. The identity-only gate holds throughout: no size, thread-
 * compatibility, or interchangeability claim anywhere (the spec's own
 * caution: do not assume all couplings are interchangeable).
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

export const HOSE_COUPLING_POPULATION: LabelingPopulation = {
  id: "hose-coupling-assembly",
  title: "Assemble the Straight Coupling",
  template: "A",
  theme: "technical-reference",
  modes: ["assembly"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, perConnection: 10, perExplanation: 10, cleanBonus: 20 },
  objectives: [
    "Appliance recognition — the straight coupling's parts.",
    "Connection terminology — how the parts engage.",
    "Water-flow concepts — what the assembled coupling does.",
  ],
  art: {
    kind: "image",
    ref: "/lab/scenes/hose-coupling-exploded.png",
    vb: "0 0 1400 800",
    alt: "Exploded drawing of a straight coupling — male end, Higbee indicator, gasket, female swivel, and rocker lugs drawn apart",
  },
  components: [
    comp({ id: "male", name: "Male coupling", fn: "Threads into the female coupling; its exposed threads are why it's stored and handled with care.", hotspot: { x: 0.163, y: 0.516 } }),
    comp({ id: "higbee", name: "Higbee indicator", fn: "Line up two Higbee indicators and the threads start true instead of cross-threading — the fastest tell in hose work.", hotspot: { x: 0.393, y: 0.505 } }),
    comp({ id: "gasket", name: "Coupling gasket", fn: "Seals the connection under pressure; a missing or cracked gasket is a leak with a schedule.", hotspot: { x: 0.573, y: 0.479 } }),
    comp({ id: "female", name: "Female coupling (swivel)", fn: "The swivel lets you make a connection without twisting the hose; its threads take the male end.", hotspot: { x: 0.815, y: 0.452 } }),
    comp({ id: "lugs", name: "Rocker lugs", fn: "Give spanner wrenches (and gloved hands) something to grip when making or breaking a connection.", hotspot: { x: 0.826, y: 0.766 } }),
  ],
  feedback: {
    male: fb("Male coupling", "The externally-threaded end of the coupling pair.", "Threads into the female coupling; its exposed threads are why it's stored and handled with care."),
    higbee: fb("Higbee indicator", "The notch cut into the coupling that marks where the thread starts.", "Line up two Higbee indicators and the threads start true instead of cross-threading — the fastest tell in hose work."),
    gasket: fb("Coupling gasket", "The rubber ring seated inside the female coupling.", "Seals the connection under pressure; a missing or cracked gasket is a leak with a schedule."),
    female: fb("Female coupling (swivel)", "The internally-threaded, free-spinning end of the coupling pair.", "The swivel lets you make a connection without twisting the hose; its threads take the male end."),
    lugs: fb("Rocker lugs", "The raised bumps around the coupling's outside.", "Give spanner wrenches (and gloved hands) something to grip when making or breaking a connection."),
  },
  connections: [
    { id: "conn-male-female", label: "The male threads engage the female swivel", componentId: "female", feedback: fb("The female swivel", "The female coupling's swivel — it spins so the hose doesn't have to.", "The male's exposed threads engage the female's internal threads; the swivel is what lets the connection be made without twisting the hose.") },
    { id: "conn-gasket-female", label: "The gasket seats inside the female coupling", componentId: "female", feedback: fb("The female coupling", "The rubber ring seated inside the female coupling.", "The gasket is the seal; seated inside the female, it is what the made connection presses against under pressure.") },
  ],
  functionQuestions: [
    {
      id: "fq-coupling-function",
      prompt: "What does the coupling do?",
      options: [
        { id: "fq-key", label: "Connects hose sections or appliances", keyed: true, feedback: fb("Connects hose sections or appliances", "The coupling is the joint: it is what lets lengths of hose and appliances become one working line.", "Every connection on the fireground starts here — a coupling that is not made true leaks, and a leak is water the fire never sees.") },
        { id: "fq-gasket", label: "Seals compatible connections", feedback: fb("Seals compatible connections", "That is the gasket's job, not the coupling's — the gasket is one part inside this assembly.", "Naming a part's job as the whole assembly's job is how a missed gasket check starts: the seal is a part, the coupling is the joint.") },
        { id: "fq-swivel", label: "Allows the coupling to rotate where designed", feedback: fb("Allows the coupling to rotate where designed", "That is the swivel's job — the female end's free-spinning half, one feature of this assembly.", "The swivel exists so the connection can be made without twisting the hose; the coupling's own job is the connection itself.") },
        { id: "fq-lug", label: "Provides a gripping or engagement surface", feedback: fb("Provides a gripping or engagement surface", "That is the lug's job — the raised bumps the spanner bites, one part of this assembly.", "Lugs are how you grip the coupling, not what the coupling does; the assembly's function is the connection.") },
      ],
    },
  ],
};
