/**
 * Training Library — P-2 POPULATION: SCBA Identification
 * (Spec Game 06 · Template A).
 *
 * ONE STOCK (the C-1/C-2 conformance grain): this population
 * re-expresses the standing Label the Gear SCBA deck (lib/lab-data.ts,
 * the "scba" pack) on the P-0 engine — same ids, names, why/fn text,
 * same pins on the same plate. The Gate Circuits SCBA Air Path stands
 * beside this build as a sibling form (Collision C-2): the assembly
 * teaches the object, the path teaches the flow; neither stocks the
 * other.
 *
 * Plate: the photographic SCBA plate (sha256 2bf60fd3…), CD-built
 * Nov 9, 2026, QA G-1 PASS 12/12, seated at /lab/scenes/gear-scba.png.
 * The plate is a teaching schematic: components grouped for teaching
 * (the deck's own blurb says so — on the rig, the regulator mounts to
 * the facepiece and the low-air display lives in it).
 *
 * Custody disposition (Lovable salvage SCBA deck, 5 items): the three
 * VERIFIED items dispose as — regulator and pressure gauge map onto
 * this stock's own parts; FACEPIECE is verified in the register
 * ("Seals to the wearer's face and delivers breathing air when
 * properly fitted"). The two HELD propositions (cylinder-contents
 * · harness/backframe) stay OUT — this stock's audited
 * cylinder/backframe/harness text governs, and PLI's census confirms
 * their names occur nowhere in this population but this exclusion.
 *
 * THE KEYING SET (PLI, Nov 10, 2026 — keyed as authoring input at
 * the deck's grain, name · what · why): FACEPIECE seats by amendment
 * (this act): the plate DOES draw the facepiece whole — the mask at
 * the plate's right, regulator mounted at its chin, its head harness
 * and side straps visible — so it seats pinned on the mask body at
 * (0.765, 0.44), read off the plate at the audit grain by App; the
 * build record's earlier statement that no pin on this plate can
 * point at it does not survive this read and is corrected there.
 * The §8.3 close-up photograph remains the seat's named gap for
 * finer seats (a dedicated facepiece close-up would carry the HUD
 * and amplifier as their own pins). HEAD HARNESS · VOICE AMPLIFIER
 * · HEADS-UP DISPLAY · CHEST STRAP were keyed but unseated at the
 * amendment, each with its ground (the pack plate draws none of
 * them as its own subject). CD's successor DETAIL PLATE has since
 * landed (85ab3e66, drawn detail studies, QA PLATE PASS pins 4/4,
 * PLI whole-entry verification Nov 10, 2026) and the seating act
 * (Nov 10, 2026) seats the four on it as this population's companion
 * detail plate (detailArt below; pins per CD's map: harness
 * .135/.305 - amplifier .745/.262 - HUD .270/.793 - chest strap
 * .745/.762). The population now computes SEVENTEEN of §3-F's
 * seventeen — Game 06's full form, no remainder carried. Make-and-model discipline: the build stays at the
 * generic architecture §3-F teaches — no universal SCBA architecture
 * is claimed (NOT VERIFIED queue).
 */
import type { EquipmentComponent, FeedbackObject, LabelingPopulation } from "../types";

const SRC = { label: "IFSTA Essentials of Fire Fighting, 8th edition" };
const QUAL = { label: "NFPA 1010 (2024)", chapter: "Chapter 6 — Firefighter I" };
const RETRY = "Label the Gear — SCBA, in the Lab (the same stock in Learn, Drill, and Recall)";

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

export const SCBA_POPULATION: LabelingPopulation = {
  id: "scba-identification",
  title: "SCBA Identification",
  template: "A",
  theme: "technical-reference",
  modes: ["label"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, completionBonus: 25 },
  objectives: [
    "Major SCBA components.",
    "The air-supply pathway.",
    "Pressure regulation.",
    "Alarm systems.",
    "Safety devices.",
    "Inspection points.",
  ],
  art: {
    kind: "image",
    ref: "/lab/scenes/gear-scba.png",
    alt: "SCBA pack — cylinder, backframe, harness, and regulator, grouped for teaching",
    vb: "0 0 1920 1280",
  },
  detailArt: {
    kind: "image",
    ref: "/lab/scenes/gear-scba-detail.png",
    alt: "SCBA detail studies — head harness, voice amplifier, heads-up display, and chest strap, each drawn as its own subject",
    vb: "0 0 1920 1280",
  },
  detailTitle: "Detail studies — the facepiece's own parts",
  components: [
    comp({ id: "cylinder", name: "Air cylinder", fn: "Stores the breathing air — roughly 30–60 minutes of rated service, less under hard work.", hotspot: { x: 0.375, y: 0.4602 } }),
    comp({ id: "cvalve", name: "Cylinder valve", fn: "Opens and closes the air supply; opened fully (and backed a quarter-turn by some department habits — your SOP governs) before entry.", hotspot: { x: 0.375, y: 0.1352 } }),
    comp({ id: "gauge", name: "Cylinder pressure gauge", fn: "Tells you how much air you actually have — checked against the remote gauge at every check and every exit decision.", hotspot: { x: 0.1, y: 0.6602 } }),
    comp({ id: "hose", name: "High-pressure hose", fn: "Carries full cylinder pressure — the one hose on the pack you never kink, crush, or ignore damage on.", hotspot: { x: 0.125, y: 0.8547 } }),
    comp({ id: "reducer", name: "Pressure reducer", fn: "Drops cylinder pressure to a working pressure (about 50–100 psi) the rest of the system can use.", hotspot: { x: 0.375, y: 0.8547 } }),
    comp({ id: "regulator", name: "Regulator (second-stage)", fn: "Delivers air when you inhale and keeps the facepiece at positive pressure so smoke stays out.", hotspot: { x: 0.7828, y: 0.625 } }),
    comp({ id: "bypass", name: "Bypass (purge) valve", fn: "Opens a free-flow of air by hand — your emergency air when the demand valve fails, and a way to clear the facepiece.", hotspot: { x: 0.8281, y: 0.6 } }),
    comp({ id: "pass", name: "PASS device", fn: "Sounds a loud alarm when you stop moving — and can be triggered manually when you're in trouble and can't reach a radio.", hotspot: { x: 0.575, y: 0.2953 } }),
    comp({ id: "backframe", name: "Backframe", fn: "Carries the pack's weight on your hips and protects the cylinder — the pack's skeleton.", hotspot: { x: 0.2948, y: 0.45 } }),
    comp({ id: "straps", name: "Shoulder harness", fn: "Snugged in order (waist first on most packs) so the pack moves with you instead of shifting in a crawl.", hotspot: { x: 0.2151, y: 0.225 } }),
    comp({ id: "belt", name: "Waist belt", fn: "Transfers the load to your hips — the strongest carrying structure you have.", hotspot: { x: 0.2599, y: 0.7148 } }),
    comp({ id: "lowair", name: "Low-air warning", fn: "Fires at roughly a third of the bottle — the signal to wrap up and leave, with air to spare for the trip out.", hotspot: { x: 0.1849, y: 0.3 } }),
    comp({ id: "facepiece", name: "Facepiece", fn: "Everything the pack stores and delivers ends at this seal. If the seal leaks, contaminants come in and breathing air goes out — the reason for fit testing and a seal check at every donning.", hotspot: { x: 0.765, y: 0.44 } }),
    comp({ id: "headharness", name: "Head harness", fn: "Straps tightened unevenly or left loose break the seal the facepiece depends on — the harness is adjusted at every donning, not set once and forgotten.", hotspot: { x: 0.135, y: 0.305 }, plate: "detail" }),
    comp({ id: "voiceamp", name: "Voice amplifier", fn: "Speech through a facepiece is muffled by design; the amplifier is what makes orders, reports, and mayday traffic intelligible without breaking the seal to talk.", hotspot: { x: 0.745, y: 0.262 }, plate: "detail" }),
    comp({ id: "hud", name: "Heads-up display (HUD)", fn: "It puts your air state where your eyes already are — part of every air check, without stopping to find the gauge in the dark or the smoke.", hotspot: { x: 0.27, y: 0.793 }, plate: "detail" }),
    comp({ id: "cheststrap", name: "Chest strap", fn: "It keeps the shoulder straps seated and the pack stable when you crawl, climb, or drag — a pack that shifts changes your profile in a doorway and can snag.", hotspot: { x: 0.745, y: 0.762 }, plate: "detail" }),
  ],
  feedback: {
    cylinder: fb("Air cylinder", "The aluminum/composite bottle on your back, filled to 4,500 psi on a modern pack.", "Stores the breathing air — roughly 30–60 minutes of rated service, less under hard work."),
    cvalve: fb("Cylinder valve", "The handwheel on top of the cylinder.", "Opens and closes the air supply; opened fully (and backed a quarter-turn by some department habits — your SOP governs) before entry."),
    gauge: fb("Cylinder pressure gauge", "The gauge on the shoulder strap line that reads cylinder pressure directly.", "Tells you how much air you actually have — checked against the remote gauge at every check and every exit decision."),
    hose: fb("High-pressure hose", "The armored line from the cylinder valve to the pressure reducer and gauge.", "Carries full cylinder pressure — the one hose on the pack you never kink, crush, or ignore damage on."),
    reducer: fb("Pressure reducer", "The first-stage regulator at the base of the cylinder.", "Drops cylinder pressure to a working pressure (about 50–100 psi) the rest of the system can use."),
    regulator: fb("Regulator (second-stage)", "The demand valve shown clipped at the waist — on the rig it mounts to your facepiece.", "Delivers air when you inhale and keeps the facepiece at positive pressure so smoke stays out."),
    bypass: fb("Bypass (purge) valve", "The red manual valve on the regulator.", "Opens a free-flow of air by hand — your emergency air when the demand valve fails, and a way to clear the facepiece."),
    pass: fb("PASS device", "The motion-sensing alarm box on the harness (Personal Alert Safety System).", "Sounds a loud alarm when you stop moving — and can be triggered manually when you're in trouble and can't reach a radio."),
    backframe: fb("Backframe", "The rigid frame the cylinder and harness mount to.", "Carries the pack's weight on your hips and protects the cylinder — the pack's skeleton."),
    straps: fb("Shoulder harness", "The padded straps that hold the pack to your torso.", "Snugged in order (waist first on most packs) so the pack moves with you instead of shifting in a crawl."),
    belt: fb("Waist belt", "The belt that closes at your front and carries the pack's weight.", "Transfers the load to your hips — the strongest carrying structure you have."),
    lowair: fb("Low-air warning", "The warning system (heads-up display lights / vibrating alarm on the real rig; shown at the frame here for teaching).", "Fires at roughly a third of the bottle — the signal to wrap up and leave, with air to spare for the trip out."),
    facepiece: fb("Facepiece", "Seals to the wearer's face and delivers breathing air when properly fitted.", "Everything the pack stores and delivers ends at this seal. If the seal leaks, contaminants come in and breathing air goes out — the reason for fit testing and a seal check at every donning."),
    headharness: fb("Head harness", "The webbing straps over the head that pull the facepiece in and hold it sealed.", "Straps tightened unevenly or left loose break the seal the facepiece depends on — the harness is adjusted at every donning, not set once and forgotten."),
    voiceamp: fb("Voice amplifier", "The amplifier mounted on the facepiece that projects the wearer's voice so it can be understood through the mask.", "Speech through a facepiece is muffled by design; the amplifier is what makes orders, reports, and mayday traffic intelligible without breaking the seal to talk."),
    hud: fb("Heads-up display (HUD)", "The lights inside the facepiece's field of view that show cylinder pressure status at a glance.", "It puts your air state where your eyes already are — part of every air check, without stopping to find the gauge in the dark or the smoke."),
    cheststrap: fb("Chest strap", "The strap that closes across the chest and ties the two shoulder straps together.", "It keeps the shoulder straps seated and the pack stable when you crawl, climb, or drag — a pack that shifts changes your profile in a doorway and can snag."),
  },
};
