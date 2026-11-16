/**
 * lib/fi1-egress-lesson.ts — MEASURING THE MEANS OF EGRESS, the
 * FI-I desk lesson (THE LIST item 19 CREATE, built Nov 14, 2026).
 *
 * Governing record: Division's spec (files/FI-I LESSON SPEC -
 * MEASURING THE MEANS OF EGRESS, THE CREATE THE MEASURE PLATE
 * WAITS ON (Division) - 2026-11-14.md) — identity, the six teach
 * steps in field order, the worked example's form, the
 * measure-the-plan practice, the check keyed to the bank's
 * egress cluster. Every quantity printed here is PLI's pin,
 * transcribed from files/FI-I Lesson - Quantity Pins for
 * Measuring the Means of Egress (PLI) - 2026-11-14.md (2021 IFC
 * Ch. 10, pinpoint) — never derived, never rounded into a
 * different figure. NFPA 101 Ch. 7 is named as the parallel
 * reference only: PLI carried it unpinned (LiNK-gated), so no
 * 101-specific figure prints anywhere in this lesson.
 *
 * The check's draw machinery (the cluster population + the
 * seeded draw + the grading fence) lives in lib/questions.ts /
 * lib/grading.ts beside the Class C-1 pre-test's, its pattern of
 * record. This file is client-safe: no bank import, no keys.
 */

export const EGRESS_LESSON_PATH = "/cert/fi1/means-of-egress";

/** The head plate (CD's Lesson Head Plate form): the g12-05
 *  measure plate, already standing in the brand custody at
 *  public/brand/gen12/g12-05-the-measure-{640,1024,1600}.webp. */
export const EGRESS_PLATE = {
  src: "/brand/gen12/g12-05-the-measure-1600.webp",
  srcSet:
    "/brand/gen12/g12-05-the-measure-640.webp 640w, /brand/gen12/g12-05-the-measure-1024.webp 1024w, /brand/gen12/g12-05-the-measure-1600.webp 1600w",
  alt: "A tape measure at work on a building's egress — the measure, taken in the field",
  /** Division's caption, authored in the spec §1 — verbatim,
   *  never overlaid, one line under the plate. */
  caption:
    "The tape tells the truth: corridor, door, and stair widths are measured in the field — never taken from the plan's word.",
};

/* ---------------------------------------------------------------- */
/* The limits table — PLI's pins, transcribed whole                  */
/* ---------------------------------------------------------------- */

export interface LimitRow {
  quantity: string;
  pin: string;
  locus: string;
}

export const LIMIT_ROWS: LimitRow[] = [
  {
    quantity: "Occupant load factor — business areas",
    pin: "150 gross square feet per occupant",
    locus: "Table 1004.5",
  },
  {
    quantity: "Egress capacity factor — stairways",
    pin: "0.3 inch per occupant (0.2 where sprinklered with an emergency voice/alarm communication system)",
    locus: "§1005.3.1",
  },
  {
    quantity: "Egress capacity factor — other components",
    pin: "0.2 inch per occupant (0.15 where sprinklered with an emergency voice/alarm communication system)",
    locus: "§1005.3.2",
  },
  {
    quantity: "Corridor minimum width",
    pin: "44 inches where the occupant load served is 50 or more · 36 inches below 50",
    locus: "Table 1020.3",
  },
  {
    quantity: "Door minimum clear width",
    pin: "32 inches, measured from the face of the door to the stop with the door open 90° — the opening, not the slab",
    locus: "§1010.1.1",
  },
  {
    quantity: "Stairway minimum width",
    pin: "44 inches · 36 inches where serving fewer than 50 occupants",
    locus: "§1011.2",
  },
  {
    quantity: "Exit access travel distance — Group B",
    pin: "200 feet unsprinklered · 300 feet sprinklered",
    locus: "Table 1017.2",
  },
  {
    quantity: "Common path of egress travel — Group B",
    pin: "75 feet unsprinklered (more than 30 occupants) · 100 feet unsprinklered (30 or fewer) · 100 feet sprinklered",
    locus: "Table 1006.2.1",
  },
  {
    quantity: "Dead-end corridors",
    pin: "20 feet general limit · 50 feet where sprinklered throughout in Groups B, E, F, I-1, M, R-1, R-2, S and U · no limit where the dead end is shorter than 2.5 times its least width",
    locus: "§1020.5",
  },
  {
    quantity: "Exit separation",
    pin: "Not less than one-half the maximum overall diagonal of the building or area served · one-third where sprinklered throughout",
    locus: "§1007.1.1",
  },
];

/* ---------------------------------------------------------------- */
/* The six teach steps — Division's §2, in field order               */
/* ---------------------------------------------------------------- */

export interface TeachStep {
  n: number;
  name: string;
  body: string[];
}

export const TEACH_STEPS: TeachStep[] = [
  {
    n: 1,
    name: "The three parts",
    body: [
      "Every way out of a building is three parts in a row, and the code measures each part on its own terms. The exit access is where the occupant starts — the aisles, corridors and rooms they cross to reach an exit. The exit is the protected part — the enclosed stair, the exit passageway, the door that separates them from the fire floor. The exit discharge is the last stretch, from the exit's door to the public way.",
      "Know where each part begins and ends before the tape comes out, because the limits change at the boundaries: travel distance is an exit-access measure, separation is measured between exits, and the discharge has one job — it must lead directly to a public way, not to a courtyard that traps the crowd it just saved. The tape's work lives mostly in the exit access. That is where this lesson spends its time.",
    ],
  },
  {
    n: 2,
    name: "People first",
    body: [
      "Occupant load drives everything downstream, so it is settled before any width is judged. The load is calculated — floor area divided by the occupant load factor for the use; for business areas the factor is 150 gross square feet per occupant (Table 1004.5) — or it is taken from the posted load where the code requires the load to be posted, as it does in assembly occupancies. Either way, you leave this step holding a number of people.",
      "That number is what every width is judged against. A corridor is not wide or narrow in the abstract — it is wide enough, or not, for the people it serves. The capacity factors turn people into inches where a component's width is calculated: 0.3 inch per occupant for stairways (§1005.3.1) and 0.2 inch per occupant for the other components (§1005.3.2), with the sprinklered reductions the pins print. At small loads the code's minimum widths govern long before the capacity math does — the worked example below shows exactly that — but the order never changes: people first, then widths.",
    ],
  },
  {
    n: 3,
    name: "Widths, measured",
    body: [
      "Corridor clear width is measured wall to wall, minus projections — the clear space a person actually walks, not the dimension on the plan. The minimum is 44 inches where the occupant load served is 50 or more, and 36 inches below 50 (Table 1020.3). Measure at the corridor's narrowest point; a corridor is as wide as its tightest inch.",
      "Door clear width is the opening, not the slab. Open the door to 90 degrees and measure from the face of the door to the stop: that measurement — not the number stamped on the door schedule — is the clear width, and its minimum is 32 inches (§1010.1.1). A 36-inch door that measures 31 inches at the stop is a 31-inch door, and it fails.",
      "Stair width is measured the way the code measures it — between handrails and walls, at the stair's clear run. The minimum is 44 inches, and 36 inches where the stair serves fewer than 50 occupants (§1011.2). Where the occupancy uses aisle accessways to reach its aisles and corridors, they are measured the same way: the clear width a person walks, at its narrowest point.",
    ],
  },
  {
    n: 4,
    name: "Distances, measured",
    body: [
      "Exit access travel distance is measured along the walking path — the route a person actually walks, around the furniture and through the doorways — never as a straight line across the plan. For a business occupancy the limit is 200 feet unsprinklered and 300 feet sprinklered (Table 1017.2). Pace it or wheel it along the path; the tape follows the person, not the ruler.",
      "The common path of egress travel is the portion of the exit access where occupants have only one way to go — before the point where two separate exits become available. For a business occupancy: 75 feet unsprinklered where the load is more than 30 occupants, 100 feet unsprinklered at 30 or fewer, and 100 feet sprinklered (Table 1006.2.1). Dead-end corridors — where the path offers a choice of two directions and one of them goes nowhere — are limited to 20 feet, and to 50 feet where the building is sprinklered throughout in the groups the pin names (§1020.5).",
      "Exit separation is the diagonal rule: required exits are separated by not less than one-half the maximum overall diagonal of the building or area served — one-third where the building is sprinklered throughout (§1007.1.1). Measure the building's diagonal first, then the distance between the exits; the second number is judged against the fraction of the first.",
    ],
  },
  {
    n: 5,
    name: "The maintained egress",
    body: [
      "A compliant measurement fails in the field when the path is stored in, dark, or locked. So after the tape work, look. Storage in the exit access — boxes, carts, spare furniture stacked in the corridor — is a violation of the means of egress itself, however wide the corridor measured. The bank examines exactly this case, and the field finds it every week.",
      "Then the rest of the maintained half: the means of egress illuminated at all times the building is occupied, with the emergency lighting able to carry its duration; exit signs placed and lit so the path reads ahead of the walker; door hardware that opens readily — no key, no special knowledge, no tool from the inside; doors serving an occupant load of 50 or more swinging in the direction of egress travel; panic hardware where the occupancy and load require it. Measure, then look. The tape gives you the building as drawn; the look gives you the building as kept.",
    ],
  },
  {
    n: 6,
    name: "The field method",
    body: [
      "The lesson's closing discipline is four moves, in order, every time: measure — record the number — compare it against the limit — cite the section. A finding is a number against a limit with a citation, never an impression. “The corridor felt narrow” is not a finding. “Corridor clear width measured 34 inches; the minimum for the 40 occupants it serves is 36 inches — Table 1020.3” is a finding, and it is the whole job in one sentence.",
      "Work the six steps in field order and the inspection writes itself: the parts named, the people counted, the widths and distances measured, the maintained half looked at, and every number carried to its limit and its section. That is what the bank's egress questions are examining — and now it is what your hands do.",
    ],
  },
];

/* ---------------------------------------------------------------- */
/* The worked example — one business occupancy, walked end to end    */
/* ---------------------------------------------------------------- */

export interface WalkStep {
  name: string;
  read: string;
  verdict: "PASS" | "WRITE UP";
}

export const WALK_INTRO =
  "Harbor Point Insurance — a one-story Group B office, 6,000 square feet gross, no sprinkler system. Walked end to end in field order; every number judged against its limit on the spot.";

export const WALK_STEPS: WalkStep[] = [
  {
    name: "The load",
    read: "6,000 square feet gross ÷ 150 gross per occupant (Table 1004.5) = 40 occupants. Every judgment below is made against 40 people.",
    verdict: "PASS",
  },
  {
    name: "The capacity check",
    read: "40 occupants × 0.2 inch per occupant (§1005.3.2) = 8 inches of required width for the level components. At this size the code's minimum widths govern, not the capacity math — which is why the tape, not the calculator, decides the rest of this walk.",
    verdict: "PASS",
  },
  {
    name: "The corridor",
    read: "The corridor serves all 40 occupants — below 50, so its minimum is 36 inches (Table 1020.3). It measures 44 inches wall to wall; a wall-mounted shelf projects into it and leaves 39 inches clear. 39 ≥ 36.",
    verdict: "PASS",
  },
  {
    name: "The exit door",
    read: "A 36-inch slab — but the slab is not the measure. Opened to 90 degrees, face of door to stop measures 33 inches against the 32-inch minimum (§1010.1.1). 33 ≥ 32.",
    verdict: "PASS",
  },
  {
    name: "The travel distance",
    read: "From the farthest desk, paced along the walking path — around the workstation rows and through the corridor door, not across them: 132 feet against the 200-foot unsprinklered limit for Group B (Table 1017.2). 132 ≤ 200.",
    verdict: "PASS",
  },
  {
    name: "The common path",
    read: "From the break-room door, the path offers one way to go for 68 feet before two separate exits become available. The load is more than 30 and the building is unsprinklered, so the limit is 75 feet (Table 1006.2.1). 68 ≤ 75.",
    verdict: "PASS",
  },
  {
    name: "The exit separation",
    read: "The building's maximum overall diagonal measures 120 feet, so the two exits must stand at least half of that — 60 feet — apart (§1007.1.1). Measured between the exit doors: 74 feet. 74 ≥ 60.",
    verdict: "PASS",
  },
  {
    name: "The dead end — the planted deficiency",
    read: "Past the second exit door, the corridor runs on for 26 feet to a storage alcove. That is a dead-end corridor, and its limit in an unsprinklered building is 20 feet (§1020.5). 26 > 20. Written up in the field method's form: “Dead-end corridor measured 26 feet at the east corridor, beyond the second exit door. Limit 20 feet — 2021 IFC §1020.5.” A number, a limit, a section.",
    verdict: "WRITE UP",
  },
];

/* ---------------------------------------------------------------- */
/* The practice — measure the plan, judge it item by item            */
/* ---------------------------------------------------------------- */

export interface PlanItem {
  id: string;
  marker: string;
  subject: string;
  dimension: string;
  key: "pass" | "writeup";
  why: string;
}

export const PLAN_INTRO =
  "Suite 200 — a Group B office, unsprinklered, 4,500 square feet gross: an occupant load of 30. The plan below is dimensioned the way a real plan is. Read each dimension off the plan and judge it against its limit — pass it, or write it up.";

export const PLAN_ITEMS: PlanItem[] = [
  {
    id: "corridor",
    marker: "D1",
    subject: "Corridor clear width",
    dimension: "34 inches clear, serving the suite's 30 occupants",
    key: "writeup",
    why: "Below 50 occupants the minimum is 36 inches (Table 1020.3). 34 < 36 — write it up.",
  },
  {
    id: "door",
    marker: "D2",
    subject: "Exit door clear width",
    dimension: "32 inches, face of door to stop at 90°",
    key: "pass",
    why: "The minimum clear width is 32 inches (§1010.1.1). The opening measures exactly at the limit — it passes.",
  },
  {
    id: "travel",
    marker: "D3",
    subject: "Exit access travel distance",
    dimension: "212 feet along the walking path, unsprinklered Group B",
    key: "writeup",
    why: "The unsprinklered Group B limit is 200 feet (Table 1017.2). 212 > 200 — write it up.",
  },
  {
    id: "common",
    marker: "D4",
    subject: "Common path of egress travel",
    dimension: "88 feet, at an occupant load of 30",
    key: "pass",
    why: "At 30 occupants or fewer, unsprinklered, the limit is 100 feet (Table 1006.2.1). 88 ≤ 100 — it passes. The load decides which row of the table you are on; count the people first.",
  },
  {
    id: "deadend",
    marker: "D5",
    subject: "Dead-end corridor",
    dimension: "18 feet, unsprinklered",
    key: "pass",
    why: "The general dead-end limit is 20 feet (§1020.5). 18 ≤ 20 — it passes.",
  },
  {
    id: "stair",
    marker: "D6",
    subject: "Exit stair width",
    dimension: "40 inches between handrails, serving 65 occupants",
    key: "writeup",
    why: "Serving 50 or more, the minimum stair width is 44 inches (§1011.2). 40 < 44 — write it up.",
  },
];
