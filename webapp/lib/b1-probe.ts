import { seededShuffle } from "./diagnostic";

/**
 * The B1 probe — a BONUS taste on the inspector side (Eric's posture,
 * Oct 29, 2026: "a little bonus item, not a main thing — to test the
 * need"; keying RULED at the seat as G-23, Oct 29, 2026: BOTH IRC
 * editions, 2021 and 2024, with the pick at the door — the
 * Diagnostic's code-year pattern).
 *
 * Fifteen code-fact items from the IRC, spanning the seven B1 outline
 * domains of record (files/B1 Sprint - ICC Exam Facts - Primary
 * Source Record - 2026-10-26.md). A taste, not a weighted form: the
 * full 60-question bank does not exist (R&I census, Oct 29, 2026:
 * BANKED 0 · GAP-9 whole) and this probe does not pretend to be it.
 * There is no price, no SKU, and no product line attached to this
 * module — the catalog never hears its name.
 *
 * EDITION KEYING (the set's accuracy state, stated exactly): every
 * item's FACT was verified identical in the 2021 and 2024 IRC. What
 * the 2024 edition changed in Chapter 3 was the NUMBERING (ICC's
 * Chapter 3 overhaul): five items carry a different pinpoint in the
 * 2024 book and are tagged "renumbered" — at the door pick, the run
 * prints the picked edition's pinpoint in every explanation, so the
 * instrument a candidate holds is keyed to their own book exactly
 * where their book differs. The other ten are tagged "stable": same
 * section, same fact, both editions. Fact-different items: none —
 * none verified, so none are claimed.
 *
 * This module is the pure half (the set + the per-edition public
 * shape). Sessions, grading, and the uptake counters live in
 * lib/b1-probe.server.ts: no answer key ever reaches the browser
 * before grading.
 */

export type B1Edition = 2021 | 2024;

export const B1_EDITIONS: readonly B1Edition[] = [2021, 2024];

export const B1_PROBE_SIZE = 15;

/** The B1 exam's own pace: 60 questions in 2 hours (facts record). */
export const B1_BUDGET_SEC = 120;

export type B1Keying = "stable" | "renumbered";

export interface B1ProbeItem {
  id: string;
  /** One of the seven B1 outline domains (facts record §0). */
  domain: string;
  stem: string;
  options: string[];
  answerIndex: number;
  /** The rule restated in one or two sentences — source-shaped,
   *  printed at the result beside the picked edition's pinpoint. */
  fact: string;
  /** The pinpoint as it prints in each edition's book. */
  pinpoint: Record<B1Edition, string>;
  keying: B1Keying;
}

export const B1_PROBE_ITEMS: readonly B1ProbeItem[] = [
  {
    id: "b1-scope",
    domain: "Code Administration",
    stem: "Under the IRC's scope section, which buildings does the code cover?",
    options: [
      "Detached one- and two-family dwellings and townhouses not more than three stories above grade plane, and their accessory structures",
      "All residential buildings, regardless of height",
      "One- and two-family dwellings only — townhouses fall under the IBC",
      "Dwellings and townhouses not more than five stories above grade plane",
    ],
    answerIndex: 0,
    fact: "The IRC applies to detached one- and two-family dwellings and townhouses not more than three stories above grade plane, including accessory structures.",
    pinpoint: { 2021: "IRC §R101.2", 2024: "IRC §R101.2" },
    keying: "stable",
  },
  {
    id: "b1-permit",
    domain: "Code Administration",
    stem: "What must an owner (or the owner's authorized agent) obtain before constructing, enlarging, altering, repairing, moving, demolishing, or changing the occupancy of a building?",
    options: [
      "A certificate of occupancy",
      "A permit — applied for with, and obtained from, the building official",
      "A zoning variance",
      "Nothing in advance — a permit is required only for new construction",
    ],
    answerIndex: 1,
    fact: "A permit is required first: application is made to the building official and the required permit obtained before that work begins.",
    pinpoint: { 2021: "IRC §R105.1", 2024: "IRC §R105.1" },
    keying: "stable",
  },
  {
    id: "b1-room-area",
    domain: "Building Planning",
    stem: "Except for kitchens, habitable rooms must have a floor area of not less than:",
    options: ["120 square feet", "100 square feet", "70 square feet", "50 square feet"],
    answerIndex: 2,
    fact: "Habitable rooms shall have a floor area of not less than 70 square feet. Kitchens are the exception.",
    pinpoint: { 2021: "IRC §R304.1", 2024: "IRC §R312" },
    keying: "renumbered",
  },
  {
    id: "b1-ceiling",
    domain: "Building Planning",
    stem: "Habitable space, hallways, and the portions of basements containing those spaces must have a ceiling height of not less than:",
    options: ["6 feet 8 inches", "7 feet", "7 feet 6 inches", "8 feet"],
    answerIndex: 1,
    fact: "The minimum ceiling height is 7 feet. Bathrooms, toilet rooms and laundry rooms are permitted a ceiling height of 6 feet 8 inches.",
    pinpoint: { 2021: "IRC §R305.1", 2024: "IRC §R313" },
    keying: "renumbered",
  },
  {
    id: "b1-footing-depth",
    domain: "Footings and Foundations",
    stem: "Exterior footings must be placed not less than how far below the undisturbed ground surface?",
    options: ["6 inches", "18 inches", "24 inches", "12 inches"],
    answerIndex: 3,
    fact: "Exterior footings shall be placed not less than 12 inches (305 mm) below the undisturbed ground surface — and deeper where the frost-protection rules apply.",
    pinpoint: { 2021: "IRC §R403.1.4", 2024: "IRC §R403.1.4" },
    keying: "stable",
  },
  {
    id: "b1-drainage",
    domain: "Footings and Foundations",
    stem: "Lots must be graded to drain surface water away from foundation walls. The grade must fall a minimum of:",
    options: [
      "6 inches within the first 10 feet",
      "2 inches within the first 10 feet",
      "12 inches within the first 5 feet",
      "1 inch within the first 10 feet",
    ],
    answerIndex: 0,
    fact: "The grade shall fall a minimum of 6 inches within the first 10 feet. Where lot lines, walls or slopes prohibit that fall, drains or swales are built to carry the water away instead.",
    pinpoint: { 2021: "IRC §R401.3", 2024: "IRC §R401.3" },
    keying: "stable",
  },
  {
    id: "b1-joist-bearing",
    domain: "Floor Construction",
    stem: "The ends of each floor joist, beam or girder must have not less than how much bearing on wood or metal?",
    options: ["1 inch", "3 inches", "1-1/2 inches", "2 inches"],
    answerIndex: 2,
    fact: "Joist, beam and girder ends need not less than 1-1/2 inches of bearing on wood or metal — not less than 3 inches on masonry or concrete — or support by an approved joist hanger.",
    pinpoint: { 2021: "IRC §R502.6", 2024: "IRC §R502.6" },
    keying: "stable",
  },
  {
    id: "b1-crawl-vent",
    domain: "Floor Construction",
    stem: "The minimum net area of ventilation openings for under-floor (crawl) space is:",
    options: [
      "1 square foot for each 300 square feet of under-floor area",
      "1 square foot for each 150 square feet of under-floor area",
      "1 square foot for each 100 square feet of under-floor area",
      "1 square foot for each 1,500 square feet of under-floor area",
    ],
    answerIndex: 1,
    fact: "Under-floor ventilation openings must total not less than 1 square foot for each 150 square feet of under-floor area, with one such opening within 3 feet of each corner of the building.",
    pinpoint: { 2021: "IRC §R408.1", 2024: "IRC §R408.1" },
    keying: "stable",
  },
  {
    id: "b1-stud-notch",
    domain: "Wall Construction and Coverings",
    stem: "In an exterior wall or bearing partition, a wood stud may be cut or notched to a depth not exceeding what share of its width?",
    options: ["40 percent", "50 percent", "60 percent", "25 percent"],
    answerIndex: 3,
    fact: "In exterior walls and bearing partitions, a stud may be cut or notched to a depth not exceeding 25 percent of its width. A nonbearing partition allows 40 percent.",
    pinpoint: { 2021: "IRC §R602.6", 2024: "IRC §R602.6" },
    keying: "stable",
  },
  {
    id: "b1-stud-bore",
    domain: "Wall Construction and Coverings",
    stem: "The diameter of a bored hole in an exterior-wall or bearing-partition stud must not exceed what share of the stud's depth?",
    options: ["25 percent", "40 percent", "60 percent", "33 percent"],
    answerIndex: 1,
    fact: "A bored hole in an exterior-wall or bearing-partition stud is limited to 40 percent of the stud depth. The 60 percent figure applies only where studs are doubled, and not more than two adjacent doubled studs may be bored.",
    pinpoint: { 2021: "IRC §R602.6", 2024: "IRC §R602.6" },
    keying: "stable",
  },
  {
    id: "b1-attic-vent",
    domain: "Roof-Ceiling Construction",
    stem: "The minimum net free ventilating area for enclosed attics and enclosed rafter spaces is:",
    options: [
      "1/300 of the area of the vented space",
      "1/100 of the area of the vented space",
      "1/50 of the area of the vented space",
      "1/150 of the area of the vented space",
    ],
    answerIndex: 3,
    fact: "The total net free ventilating area shall be not less than 1/150 of the area of the vented space. A reduction to 1/300 is permitted only where the section's placement and vapor-retarder conditions are met.",
    pinpoint: { 2021: "IRC §R806.2", 2024: "IRC §R806.2" },
    keying: "stable",
  },
  {
    id: "b1-eero-area",
    domain: "Public Safety and Special Construction",
    stem: "An emergency escape and rescue opening must have a minimum net clear opening of:",
    options: [
      "5.0 square feet in all cases",
      "5.7 square feet — 5.0 square feet for grade-floor openings",
      "4.5 square feet",
      "6.0 square feet",
    ],
    answerIndex: 1,
    fact: "Emergency escape and rescue openings need a minimum net clear opening of 5.7 square feet — 5.0 square feet for grade-floor openings — with a minimum clear height of 24 inches, a minimum clear width of 20 inches, and the bottom of the clear opening not more than 44 inches above the floor.",
    pinpoint: { 2021: "IRC §R310.2.1", 2024: "IRC §R319.2.1" },
    keying: "renumbered",
  },
  {
    id: "b1-smoke-locations",
    domain: "Public Safety and Special Construction",
    stem: "Smoke alarms are required in which locations?",
    options: [
      "Inside each bedroom only",
      "In hallways serving bedrooms only",
      "Inside each bedroom, outside each separate sleeping area, and on each additional story of the dwelling",
      "On the main level and in the basement only",
    ],
    answerIndex: 2,
    fact: "Smoke alarms are required inside each bedroom, outside each separate sleeping area in the immediate vicinity of the bedrooms, and on each additional story of the dwelling, including basements.",
    pinpoint: { 2021: "IRC §R314.3", 2024: "IRC §R310" },
    keying: "renumbered",
  },
  {
    id: "b1-guard-height",
    domain: "Public Safety and Special Construction",
    stem: "Guards at open-sided walking surfaces — porches, decks, landings, stairs — must be not less than how high?",
    options: ["30 inches", "34 inches", "36 inches", "42 inches"],
    answerIndex: 2,
    fact: "Guards shall be not less than 36 inches in height, measured vertically above the adjacent walking surface or the line connecting the leading edges of the treads. Guards are required where the walking surface is located more than 30 inches above the floor or grade below.",
    pinpoint: { 2021: "IRC §R312.1.2", 2024: "IRC §R321" },
    keying: "renumbered",
  },
  {
    id: "b1-garage-separation",
    domain: "Public Safety and Special Construction",
    stem: "A private garage must be separated from the residence and its attic by not less than:",
    options: [
      "1/2-inch gypsum board (or equivalent) applied to the garage side",
      "5/8-inch gypsum board applied to the house side",
      "A 1-hour fire-resistance-rated assembly in all cases",
      "Two layers of 1/2-inch gypsum board on both sides",
    ],
    answerIndex: 0,
    fact: "The dwelling–garage separation is not less than 1/2-inch gypsum board or equivalent applied to the garage side of the separation.",
    pinpoint: { 2021: "IRC Table R302.6", 2024: "IRC Table R302.6" },
    keying: "stable",
  },
];

/** A question as it may cross the wire before grading: the public
 *  shape carries no key and no pinpoint — the pinpoint is part of the
 *  teaching payoff and prints only with the graded result. */
export interface B1PublicItem {
  id: string;
  domain: string;
  stem: string;
  options: string[];
}

export function isB1Edition(value: unknown): value is B1Edition {
  return value === 2021 || value === 2024;
}

/** The probe's set for a run: the whole taste set, ordered by a
 *  per-session seeded shuffle so two runs do not read identically.
 *  The set itself never varies by edition — the edition keys the
 *  pinpoints the result prints, which is where the candidate's own
 *  book differs (see the header). */
export function probeRunItems(seed: string): B1ProbeItem[] {
  return seededShuffle(B1_PROBE_ITEMS, `b1-probe:${seed}`);
}

export function toB1Public(item: B1ProbeItem): B1PublicItem {
  return { id: item.id, domain: item.domain, stem: item.stem, options: item.options };
}

export function probeItemById(): Map<string, B1ProbeItem> {
  return new Map(B1_PROBE_ITEMS.map((i) => [i.id, i]));
}
