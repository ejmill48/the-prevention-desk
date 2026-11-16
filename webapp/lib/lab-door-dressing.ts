/**
 * Lab door dressing — the hub door cure (CD face-cure package +
 * Addenda 1/2/3, Nov 14, 2026; App build, same day).
 *
 * The studio section's two families present as ONE DOOR each on the
 * hub's first screen (CD Addendum 3, the Page Standard form): the
 * family door carries its whole count + one line and opens to a
 * family face whose scenario doors each carry their OWN tile + hook.
 * Nothing stacks five-high on the hub; nothing hides without a sign.
 *
 * This module is the beside-file seat of that dressing, on the
 * estate's standing pattern (hand-written data riding beside the
 * generated lib/lab-data.ts slices, assembled in lib/lab-lookup):
 * the generated slices and lib/mayday-batch1.ts keep their standing
 * briefs whole — the faces behind the doors are untouched — and the
 * HOOKS below dress the scenario DOORS only. Hooks are CD's words,
 * verbatim (Addenda 1 + 2 and the face-cure package).
 *
 * Tiles: the five MAYDAY plates seat byte-identical from CD's
 * custody (files/brand/sizeup-remake-2026-11-14/) under
 * /lab/scenes/ — S1 at its v2 BEACON LIFT plate, S4 at its v2
 * BEAT 1 plate (the v1s do not seat). The two Size-Up tiles are
 * CUTS from the scenarios' own seated Side A plates (the hub-card
 * cure of record: cards cut from the passed front plates — never
 * the QA-failed pre-set cards in tmp-build/sizeup-cards/).
 *
 * Door names are the activities' own titles minus the family
 * prefix (mechanical derivation, no new naming).
 */
export type LabDoorDressing = {
  /** Activity id in LAB_CARDS / the route registry. */
  id: string;
  /** The door's name: the scenario's own name, family prefix off. */
  doorName: string;
  /** Tile key in components/LabTileArt's TILES record. */
  tile: string;
  /** The door's one line — CD's hook, verbatim. */
  hook: string;
};

export const MAYDAY_DOORS: LabDoorDressing[] = [
  {
    id: "mayday1",
    doorName: "Lost in the Ranch",
    tile: "mayday-ranch",
    hook: "Interior attack in a single-story ranch — conditions about to change faster than your air. Declare early.",
  },
  {
    id: "mayday-s1",
    doorName: "Low Air, Mid-Task",
    tile: "mayday-low-air",
    hook: "Second-floor search, victim reported — and your air is already talking. The call goes out before the alarm does.",
  },
  {
    id: "mayday-s2",
    doorName: "Lost Orientation, Large-Area Search",
    tile: "mayday-lost-orientation",
    hook: "Zero visibility over a wide-open commercial floor — the left-hand wall pattern has run longer than the plan said.",
  },
  {
    id: "mayday-s3",
    doorName: "Entanglement",
    tile: "mayday-entanglement",
    hook: "Basement utility room — wires and duct straps down around you, fire on the floor above.",
  },
  {
    id: "mayday-s4",
    doorName: "Conditions Deteriorate (TI Limits)",
    tile: "mayday-conditions",
    hook: "The imager's picture reads fine — the heat on your knees says otherwise, and your calls drive the officer.",
  },
];

export const SIZEUP_DOORS: LabDoorDressing[] = [
  {
    id: "sizeup1",
    doorName: "Ranch, Kitchen Fire",
    tile: "sizeup-kitchen",
    hook: "Fire in the kitchen — smoke at the eaves, heaviest over the kitchen end. Walk all four sides before you report.",
  },
  {
    id: "sizeup2",
    doorName: "Ranch, Garage Fire",
    tile: "sizeup-garage",
    hook: "Fire in the garage — flames at the front window, smoke forcing its way around the closed door. Walk all four sides before you report.",
  },
];

/** The family doors as the hub's first screen carries them.
 *  Lines, derivation of record: MAYDAY's is the founding
 *  scenario's own standing brief line (mayday1: "The literature's
 *  first lesson: declare early — …"), the framing clause off;
 *  Size-Up's is the line both scenarios' standing briefs share
 *  ("Walk all four sides before you report") — each family's own
 *  words, no new claim. Counts are the sets' sizes, on the face
 *  per Addendum 3. */
export const LAB_FAMILY_DOORS = {
  mayday: {
    href: "/lab/mayday-transmitter",
    title: "🆘 MAYDAY Transmitter",
    count: "Five scenarios",
    line: "Declare early — the call you make at 80% is worth ten of the call you make at 8%.",
    openLabel: "Open the Transmitter →",
    doors: MAYDAY_DOORS,
  },
  sizeup: {
    href: "/lab/size-up-studio",
    title: "🏠 Command & Size-Up",
    count: "Two scenarios",
    line: "Walk all four sides before you report.",
    openLabel: "Open the Studio →",
    doors: SIZEUP_DOORS,
  },
} as const;
