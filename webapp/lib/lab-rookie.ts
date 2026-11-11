/**
 * The ladder rebuild's Drill/Recall runs — the rookie-line pack
 * (Division-authored, PLI-checked PASS with the LD-S1 conform
 * landed by rider, Nov 6, 2026; Eric ruled the pack ships as
 * authored). Content of record:
 * files/Lab Ladder Activity Rebuild - ROOKIE-LINE DRILL AND
 * RECALL PACK - AUTHORED DRAFT (For PLI Check) - 2026-11-06.md
 * Keys trace to the serving ff1 bank's ladder family
 * (ff1-053…064 · ff1-090 · ff1-091) and IFSTA Essentials 8e
 * Ch. 9 at structure grain. NO designated lengths in feet are
 * asserted anywhere (NH-1, not held): lengths are recalled by
 * their designated-length relationships.
 */

export interface RookieItem {
  id: string;
  family: "R" | "A" | "G" | "S";
  stem: string;
  options: string[];
  /** index into options of the key */
  key: number;
  source: string;
  alt?: boolean;
}

export const ROOKIE_STUDY_CARD: { intro: string; rows: { ladder: string; know: string; designated: string }[]; sources: string } = {
  intro:
    "Write first: from memory, write each ladder's name and how its length is designated. Then check the card. The written miss is the one the run fixes.",
  rows: [
    { ladder: "Single (wall) ladder", know: "One section, fixed length, no moving parts, no hooks", designated: "Its one section — the whole ladder" },
    { ladder: "Roof ladder", know: "One section, spring-loaded hooks at the tip", designated: "Its one section — its length serves the slope, not the building's height (hooks over the ridge)" },
    { ladder: "Extension ladder", know: "Two or more sections; a halyard raises the fly; pawls lock it", designated: "Its sections together as designated — bed and fly" },
    { ladder: "Attic (folding) ladder", know: "Sections fold so it carries through tight spaces", designated: "Designated by the opening it must pass — the ceiling scuttle — and opens above it" },
    { ladder: "Combination ladder", know: "Works in two forms", designated: "Straight, or opened into a self-supporting stepladder" },
    { ladder: "Pole (Bangor) ladder", know: "The extension ladder past a certain length — long and flexible", designated: "Worked with tormentor poles, a firefighter bracing each side" },
  ],
  sources: "ff1-053 · ff1-061 · ff1-064 · Essentials 8e Ch. 9 (structure)",
};

export const ROOKIE_ITEMS: RookieItem[] = [
  // ——— Recall layer (run of 10; R11/R12 banked alternates) ———
  { id: "LD-R01", family: "R", stem: "One section only. No moving parts, no hooks. It stays the fixed length it was built at.", options: ["Single (wall) ladder", "Roof ladder", "Extension ladder", "Attic (folding) ladder"], key: 0, source: "Essentials Ch. 9 structure; ff1-061" },
  { id: "LD-R02", family: "R", stem: "A single section with spring-loaded hooks at the tip.", options: ["Roof ladder", "Combination ladder", "Single (wall) ladder", "Extension ladder"], key: 0, source: "ff1-061" },
  { id: "LD-R03", family: "R", stem: "Two or more sections. A halyard raises the fly, and pawls lock it at the height you set.", options: ["Extension ladder", "Single (wall) ladder", "Roof ladder", "Attic (folding) ladder"], key: 0, source: "ff1-053 · ff1-063" },
  { id: "LD-R04", family: "R", stem: "Built to pass through a ceiling scuttle; its sections fold so it carries through tight interior spaces and opens above the opening.", options: ["Attic (folding) ladder", "Extension ladder", "Roof ladder", "Combination ladder"], key: 0, source: "Essentials Ch. 9 structure" },
  { id: "LD-R05", family: "R", stem: "Works in two forms: a single straight ladder, or opened into a self-supporting stepladder.", options: ["Combination ladder", "Attic (folding) ladder", "Extension ladder", "Roof ladder"], key: 0, source: "Essentials Ch. 9 structure" },
  { id: "LD-R06", family: "R", stem: "Which statement about the ground-ladder family's lengths is TRUE?", options: ["Each ladder type is made in one designated length, the same everywhere.", "Designated lengths vary by type and maker; a ladder is recalled by its designated-length relationship — sections together, a single section to the ridge, the scuttle it folds through — and by the work it is designated for", "The roof ladder is the ladder a crew reaches for when height is the problem.", "All ground ladders are designated at the same working length."], key: 1, source: "PLI pin discipline (operative form); ff1-061" },
  { id: "LD-R07", family: "R", stem: "An extension ladder's working length is designated by:", options: ["The bed section alone.", "Its sections together as designated — the bed and the fly it raises", "The fly section alone.", "The height of the building it is assigned to."], key: 1, source: "Essentials Ch. 9 structure; ff1-053" },
  { id: "LD-R08", family: "R", stem: "The roof ladder's designated length is the length of:", options: ["A ladder that must reach the ridge from the ground.", "Its single section — carried up, rolled up the slope, and hooked over the ridge; its length serves the slope, not the building's height", "Two sections raised by a halyard.", "The longest ladder carried on the apparatus."], key: 1, source: "ff1-061" },
  { id: "LD-R09", family: "R", stem: "Past a certain length, an extension ladder becomes the family member that is worked with tormentor poles. It is the:", options: ["Pole (Bangor) ladder", "Combination ladder", "Attic ladder", "Roof ladder"], key: 0, source: "ff1-064" },
  { id: "LD-R10", family: "R", stem: "The rope that raises and lowers the fly section is called the:", options: ["Halyard", "Pawl", "Tormentor", "Heel strap"], key: 0, source: "ff1-053" },
  { id: "LD-R11", family: "R", alt: true, stem: "The attic ladder is designated by the opening it must pass through — the:", options: ["Ceiling scuttle", "Roof ridge", "Windowsill", "Eave"], key: 0, source: "Essentials Ch. 9 structure; ff1-091" },
  { id: "LD-R12", family: "R", alt: true, stem: "It stands on its own feet as a stepladder for interior work, or opens out straight against a wall. It is the:", options: ["Combination ladder", "Attic ladder", "Roof ladder", "Pole ladder"], key: 0, source: "Essentials Ch. 9 structure" },
  // ——— Drill layer: application ———
  { id: "LD-A1", family: "A", stem: "Two-story house, fire showing from a second-story bedroom window. The officer orders a ladder to that window for rescue. First pick:", options: ["An extension ladder raised to the window, tip at or just below the sill", "The roof ladder, hooked over the ridge", "The attic ladder, taken inside to the scuttle", "The combination ladder in its stepladder form"], key: 0, source: "ff1-059; Essentials Ch. 9 structure" },
  { id: "LD-A2", family: "A", stem: "Pitched-roof house. The roof crew needs a stable work platform on the slope to open a vent.", options: ["The roof ladder — carried up, rolled up the slope, hooks over the ridge so it lies secured on the slope", "A single ladder laid loose on the shingles", "The attic ladder opened on the slope", "An extension ladder stood against the eave and nothing more"], key: 0, source: "ff1-061; ff1-090" },
  { id: "LD-A3", family: "A", stem: "Flat-roof storefront, and no usable scuttle or skylight serves the work area. The crew is ordered to ladder the roof for ventilation.", options: ["An extension ladder to the edge, tip at least several rungs (about 3–5 feet) above the roofline", "The roof ladder, hooked over the peak", "The combination ladder in stepladder form against the wall", "The attic ladder, as the ladder to the roof"], key: 0, source: "ff1-055; ff1-091" },
  { id: "LD-A4", family: "A", stem: "A search team needs the attic of a one-story house through the hallway scuttle.", options: ["The attic (folding) ladder — made to pass the scuttle and open above it", "One section of an extension ladder, separated and carried in", "The roof ladder, carried through the house", "The combination ladder opened straight in the hallway"], key: 0, source: "Essentials Ch. 9 structure" },
  { id: "LD-A5", family: "A", stem: "Interior work near the entrance: a firefighter needs a stable, self-supporting step to work at ceiling height. No scuttle climb, nothing to lean on that should carry the work.", options: ["The combination ladder in its stepladder form", "The attic ladder", "The roof ladder", "A single ladder leaned unsecured and climbed anyway"], key: 0, source: "Essentials Ch. 9 structure" },
  { id: "LD-A6", family: "A", stem: "Wires and a low eave crowd the side of the building where the ladder must go up. The raise the crew picks is:", options: ["The flat raise — it comes up lying flat and rolls into position with a smaller overhead footprint", "The beam raise, swung up on one beam through the wires", "A one-firefighter raise, because the space is tight", "No raise on that side — the order is simply not carried out"], key: 0, source: "ff1-058" },
  // ——— Drill layer: placement geometry ———
  { id: "LD-G1", family: "G", stem: "You set the butt of a working ladder at the proper climbing angle. The butt sits about:", options: ["One-quarter of the ladder's working length from the building", "One-half of the working length out", "Against the wall", "A full ladder length out"], key: 0, source: "ff1-054" },
  { id: "LD-G2", family: "G", stem: "No tape, no gauge. Field-check that the raised ladder stands at the proper angle:", options: ["Stand on the bottom rung facing the ladder, feet at the heels, arms extended straight ahead — your palms should rest on a rung or beam at shoulder height", "Count the rungs between the butt and the building", "Have the officer eyeball it from across the street", "Kick the butt and see whether it moves"], key: 0, source: "ff1-062" },
  { id: "LD-G3", family: "G", stem: "Set right by the quarter-length rule, the ladder stands at about:", options: ["75 degrees — the angle the quarter-length rule produces", "45 degrees", "90 degrees, straight up the wall", "Whatever angle the crew prefers"], key: 0, source: "ff1-054" },
  { id: "LD-G4", family: "G", stem: "Ladder to a roof for the vent crew. The tip goes:", options: ["At least several rungs (about 3–5 feet) above the roofline or eave", "Flush with the roof edge", "Below the eave, out of sight from the ground", "To the peak of the roof"], key: 0, source: "ff1-055" },
  { id: "LD-G5", family: "G", stem: "Ladder placed to a window for entry and rescue. The tip goes:", options: ["At or just below the windowsill — the sill becomes the step-off point and the opening stays clear", "Several rungs above the top of the window frame", "Centered in the middle of the opening", "Against the wall a few feet to the side of the window"], key: 0, source: "ff1-059" },
  { id: "LD-G6", family: "G", stem: "Before the first climber steps on, the butt is secured by:", options: ["A heeler — a firefighter at the butt, feet braced against the heels, holding the beams against kick-out and sideways walk", "The climber's own weight once they are on", "A rope tied off to the apparatus", "Nothing — a set ladder holds itself"], key: 0, source: "ff1-060" },
  // ——— Drill layer: the safety beat (its own subtotal; 5 of 5 clause) ———
  { id: "LD-S1", family: "S", stem: "After a working fire, a ladder's heat-sensor label has changed appearance. The ladder:", options: ["Comes out of service for inspection — and testing if indicated — before it returns to service, however sound it looks", "Goes back on the apparatus if the beams look straight", "Is wiped down and returned to the rack", "Is inspected, found straight, and returned to service without testing"], key: 0, source: "ff1-057" },
  { id: "LD-S2", family: "S", stem: "The fly is at height and a climber is waiting. The last check before the climb:", options: ["Pawls fully engaged over a rung and the halyard secured, so the fly cannot drop or creep under load", "The halyard taken off the ladder to keep it clear", "The tip touching the building along its whole width", "Both beams leveled with a level"], key: 0, source: "ff1-063" },
  { id: "LD-S3", family: "S", stem: "You have to take a tool up the ladder. The climb is:", options: ["Tool held away from the ladder in one hand, three points of contact maintained where possible, the free hand sliding along the beam — slow and deliberate", "Quick, to spend as little time on the ladder as possible", "Facing outward, for the better view", "Tool on the shoulder, both hands free for signaling"], key: 0, source: "ff1-056" },
  { id: "LD-S4", family: "S", stem: "The long pole ladder is going up. What goes with it before the raise?", options: ["A firefighter on each tormentor pole, bracing the ladder against sideways roll during the raise and while it stands", "A second halyard", "The roof ladder, carried up with it", "Nothing — its length makes it stable"], key: 0, source: "ff1-064" },
  { id: "LD-S5", family: "S", stem: "On the roof, the saw operator cuts the vent opening from a position that is:", options: ["Between the vent hole and the means of escape, with the wind at the operator's back", "On the far side of the hole from the ladder", "Directly over the fire, straddling the cut line", "Wherever the roof feels coolest"], key: 0, source: "ff1-090" },
  { id: "LD-S6", family: "S", alt: true, stem: "The climber does not start up until:", options: ["The heeler is set at the butt", "The officer waves from the street", "The second ladder is raised", "The saw starts on the roof"], key: 0, source: "ff1-060" },
];

/**
 * THE FIRST-YEAR MARK (§5 of the pack; the Division's coinage —
 * the member-facing name for the cohort line PLI's finding
 * required in the mechanism). The numbers are the Desk's design
 * parameters for this pack, NOT corpus facts (§5.4(4)); revisable
 * through PLI, never by silent edit.
 */
export const FIRST_YEAR_MARK = {
  name: "First-Year Mark",
  recall: { count: 8, of: 10, zeroMiss: ["LD-R02", "LD-R03", "LD-R06"] },
  drill: {
    count: 10,
    of: 12, // application + geometry
    safetyCount: 5,
    safetyOf: 5, // zero-miss element
    paceCount: 13,
    paceOf: 17,
    paceSeconds: 15,
  },
} as const;
