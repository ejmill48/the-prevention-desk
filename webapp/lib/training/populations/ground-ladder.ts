/**
 * Training Library — P-1 POPULATION: Label the Ground Ladder
 * (Spec Game 02 · Template A).
 *
 * ONE STOCK OF RECORD (Collision C-1, executed as a conformance):
 * this population re-expresses the standing Label the Gear ladder
 * deck (lib/lab-data.ts, the "ladder" pack) on the P-0 engine — same
 * component ids, same names, same why/fn text, same pins on the same
 * plate. The Lovable custody ladder deck's six verified items map
 * onto this stock one-for-one (see the build record's census table)
 * and import nothing the audited stock lacks. The spec's ten-label
 * bank is covered 9 of 10 from the stock; TIP is the one bank label
 * no stock keys — it keys at PLI from the spec's §3-E table as
 * authoring input and joins by amendment when keyed (build record).
 *
 * Plate: the photographic ladder plate v3 (sha256 7b6c1afe…), PLI
 * re-audited whole and Eric sight-passed Nov 7, 2026, 23:57 PST,
 * seated at /lab/scenes/ladder-plate-v3.png. The build keys THIS
 * ladder (spec §3-E tail: use the actual ladder model for each
 * labeling exercise; cross-manufacturer differences stand on the
 * NOT VERIFIED queue).
 *
 * Content basis: part names/functions from the audited deck (the
 * Nov 6, 2026 ladder audit — Essentials 8e + WA SFMO skill sheets
 * govern; bed/fly stand, with the Reeder Top/Bottom Section synonyms
 * carried in the bed/fly terminology). The member-facing source line
 * prints at topic grain — "IFSTA Essentials of Fire Fighting, 8th
 * edition · Ground Ladders" — under PLI's directed conform (Nov 10,
 * 2026): the Chapter 9 figure is the spec's coverage claim, carried
 * in this provenance only, and returns to the printed line only on
 * PLI's Essentials contents verification. TIP joined by amendment
 * on PLI's keying (Nov 10, 2026): label + definition + function from
 * the spec's §3-E table, its hotspot read off plate v3 at the audit
 * grain by App (the fly section's upper terminal end, centered
 * between the beam tops) — the bank stands complete at 10 of 10.
 */
import type { EquipmentComponent, FeedbackObject, LabelingPopulation } from "../types";

const SRC = { label: "IFSTA Essentials of Fire Fighting, 8th edition", chapter: "Ground Ladders" };
const QUAL = { label: "NFPA 1010 (2024)", chapter: "Chapter 6 — Firefighter I" };
const RETRY = "Label the Gear — 24-ft Extension Ladder, in the Lab (the same stock in Learn, Drill, and Recall)";

function comp(part: Partial<EquipmentComponent> & Pick<EquipmentComponent, "id" | "name" | "fn">): EquipmentComponent {
  return {
    source: SRC,
    qualificationRef: QUAL,
    verification: "verified",
    difficulty: "candidate",
    ...part,
  };
}
function fb(name: string, explanation: string, whyItMatters: string, terminology?: string): FeedbackObject {
  return { correctAnswer: name, explanation, whyItMatters, source: SRC, terminology, retryPath: RETRY };
}

export const GROUND_LADDER_POPULATION: LabelingPopulation = {
  id: "ground-ladder-labeling",
  title: "Label the Ground Ladder",
  template: "A",
  theme: "technical-reference",
  modes: ["label"],
  difficulties: ["candidate"],
  scoring: { perCorrect: 10, cleanBonus: 25, hintDeduction: 2 },
  objectives: [
    "Ladder construction.",
    "Component identification.",
    "Mechanical relationships between ladder sections.",
    "Vocabulary used during ladder training.",
  ],
  art: {
    kind: "image",
    ref: "/lab/scenes/ladder-plate-v3.png",
    alt: "Side view of a 24-ft two-section extension ladder",
  },
  components: [
    comp({ id: "bed", name: "Bed section", fn: "Holds the fly section and carries the climber's weight down into the ground.", hotspot: { x: 0.3196, y: 0.6612 }, terminology: "Also called the bottom section." }),
    comp({ id: "fly", name: "Fly section", fn: "Rides up in the bed section's guides and locks at the working height.", hotspot: { x: 0.4277, y: 0.1121 }, terminology: "Also called the top section." }),
    comp({ id: "beam", name: "Beam", fn: "Carries the climber's load from the rungs down into the ground. A cracked or bent beam takes the ladder out of service.", hotspot: { x: 0.6723, y: 0.4701 } }),
    comp({ id: "rung", name: "Rung", fn: "Gives the climber a step at each climbing interval. A rung of the bed section is also what the pawls drop onto to lock the fly in place.", hotspot: { x: 0.55, y: 0.1848 } }),
    comp({ id: "halyard", name: "Halyard", fn: "Runs from the fly section, over the pulley, and down to the firefighter's hands. One rope over one pulley changes the direction of the pull — it does not multiply the force.", hotspot: { x: 0.5054, y: 0.4 } }),
    comp({ id: "pulley", name: "Halyard pulley", fn: "Turns the rope's direction so a downward pull raises the fly section.", hotspot: { x: 0.5, y: 0.0348 } }),
    comp({ id: "pawls", name: "Pawls (locking dogs)", fn: "Drop onto a rung and hold the fly section at its raised height. If the pawls do not engage, the fly settles instead of locking.", hotspot: { x: 0.4054, y: 0.5451 } }),
    comp({ id: "spurs", name: "Butt spurs", fn: "Dig into the ground so the ladder's base stays where it was set. Without their bite, the base can slide away under load.", hotspot: { x: 0.6946, y: 0.9781 } }),
    comp({ id: "heel", name: "Heel", fn: "The end that meets the ground and takes the load there. Wear and bends show up at the heel first.", hotspot: { x: 0.2723, y: 0.9348 } }),
    comp({ id: "heat", name: "Heat sensor label", fn: "Shows heat exposure the eye cannot see in the metal. A changed label takes the ladder out of service for testing.", hotspot: { x: 0.6652, y: 0.7848 } }),
    comp({ id: "guides", name: "Section guides", fn: "Keep the fly section moving straight as it rises and lowers. Bent guides make the fly bind and twist as it moves.", hotspot: { x: 0.6482, y: 0.2848 } }),
    comp({ id: "tip", name: "Tip", fn: "The end opposite the heel — the end that goes up when the ladder is raised, placed at the roof edge or the wall.", hotspot: { x: 0.5, y: 0.0525 } }),
    comp({ id: "stops", name: "Fly stops", fn: "Stop the fly section at its full extension. Without them, the fly could be pulled clear out of the bed section.", textDefined: true }),
  ],
  feedback: {
    bed: fb("Bed section", "The lower section of the ladder, the one that does not slide. Also called the bottom section.", "Holds the fly section and carries the climber's weight down into the ground.", "Also called the bottom section; the Reeder drill's synonym pair prints Top Section / Bottom Section."),
    fly: fb("Fly section", "The upper section, the one that slides to extend the ladder. Also called the top section.", "Rides up in the bed section's guides and locks at the working height.", "Also called the top section."),
    beam: fb("Beam", "The side rail of a ladder section.", "Carries the climber's load from the rungs down into the ground. A cracked or bent beam takes the ladder out of service."),
    rung: fb("Rung", "The horizontal bar the climber's feet and hands hold.", "Gives the climber a step at each climbing interval. A rung of the bed section is also what the pawls drop onto to lock the fly in place."),
    halyard: fb("Halyard", "The rope used to raise and lower the fly section.", "Runs from the fly section, over the pulley, and down to the firefighter's hands. One rope over one pulley changes the direction of the pull — it does not multiply the force."),
    pulley: fb("Halyard pulley", "The wheel at the top of the bed section that the halyard runs over.", "Turns the rope's direction so a downward pull raises the fly section."),
    pawls: fb("Pawls (locking dogs)", "The locking hooks at the base of the fly section.", "Drop onto a rung and hold the fly section at its raised height. If the pawls do not engage, the fly settles instead of locking."),
    spurs: fb("Butt spurs", "The pointed ends at the bottom of the bed section's beams.", "Dig into the ground so the ladder's base stays where it was set. Without their bite, the base can slide away under load."),
    heel: fb("Heel", "The very bottom end of the bed section's beams.", "The end that meets the ground and takes the load there. Wear and bends show up at the heel first."),
    heat: fb("Heat sensor label", "The label on the beam that changes color when the ladder has been exposed to heat.", "Shows heat exposure the eye cannot see in the metal. A changed label takes the ladder out of service for testing."),
    guides: fb("Section guides", "The brackets on the bed section that the fly section slides between.", "Keep the fly section moving straight as it rises and lowers. Bent guides make the fly bind and twist as it moves."),
    tip: fb("Tip", "The upper end of the ladder.", "The end opposite the heel — the end that goes up when the ladder is raised, placed at the roof edge or the wall."),
    stops: fb("Fly stops", "The blocks at the top of the bed section that limit how far the fly section can travel.", "Stop the fly section at its full extension. Without them, the fly could be pulled clear out of the bed section."),
  },
};
