/**
 * "Code Chase" — the AUTHORED item set, STAGED behind the accuracy
 * gate (the TIC Step 6 → Step 7 pattern, the Red Tag precedent).
 *
 * THIS FILE IS IMPORTED BY THE AUDIT ONLY. Nothing the player
 * serves imports it: lib/codechase-data.ts carries the fixture set
 * the player runs while CC_SET.gate.state stands "open", and the
 * face renders the still-completing gate card from that data. The
 * authored set loads only when Eric's accuracy pass lands, by a
 * later landing act that points the served set at these items and
 * sets the gate state to "passed"; the player forms do not change.
 *
 * WHAT IS AUTHORED HERE, AND WHAT IS NOT: each item's QUESTION,
 * OPTIONS, ANSWER KEY, and CITATION ride the FI-I bank item
 * VERBATIM (data/questions/fi1.json — the audit re-derives all four
 * from the bank of record, so this file cannot drift from it). The
 * composed parts are exactly two: the two-line SITUATION (a
 * rewording of the banked stem into a field situation, the format
 * filing's own stem class) and the CHASE TREE (a view over the
 * pinpoint corpus: the keyed leaf is the bank item's pinpoint
 * section; the decoy leaves are near sections drawn from the same
 * corpus — sibling sections in the same chapter family and the
 * sibling book's twin where one stands). The grey set is named
 * item by item on the build record for the pass.
 */
import type { CcItemDef } from "./codechase-data";
import type { LabProvenance } from "./lab-data";

const AUTHORED_PROVENANCE: LabProvenance = {
  authority: "Banked FI-I item, pinpoint-verified (the tier-split pinpoint set): the question, options, key, and citation ride the bank item verbatim; the situation is a rewording of its stem and the chase tree is a view over its pinpoint section.",
  source: "data/questions/fi1.json (the bank of record) — item id + citation named per item in its source line.",
  closers: "Staged behind the founder's accuracy pass: situations + tree compositions are authored application and serve as scored truth only after the pass.",
};

export const CC_STAGED_ITEMS: CcItemDef[] = [
  {
    id: "cc-s1",
    title: "Strip mall — the road that stops at the line",
    situation: "New strip mall, rear service court. The approved access road ends at the property line, and the far exterior wall stands well beyond hose reach of anywhere an engine can park.",
    question: "Unless an exception applies, an approved fire apparatus access road must extend to within ______ of all portions of the building and its exterior walls.",
    options: ["150 feet", "50 feet", "100 feet", "300 feet"],
    answerKey: 0,
    tree: [
      { id: "s1-ch5", label: "2021 IFC — Chapter 5: Fire Service Features", children: [
        { id: "s1-g503", label: "Fire apparatus access roads", children: [
          { id: "s1-sec-50311", label: "§503.1.1 Fire apparatus access roads — extent", section: { code: "IFC", cite: "2021 IFC §503.1.1", title: "Fire apparatus access roads — extent (the 150-foot rule)" } },
          { id: "s1-sec-50321", label: "§503.2.1 Fire apparatus access roads — dimensions", section: { code: "IFC", cite: "2021 IFC §503.2.1", title: "Fire apparatus access roads — dimensions" } },
          { id: "s1-sec-5033", label: "§503.3 Fire lane marking", section: { code: "IFC", cite: "2021 IFC §503.3", title: "Fire lane marking" } },
        ] },
      ] },
      { id: "s1-ch10", label: "2021 IFC — Chapter 10: Means of Egress", children: [
        { id: "s1-sec-101029", label: "§1010.2.9 Panic and fire exit hardware", section: { code: "IFC", cite: "2021 IFC §1010.2.9", title: "Panic and fire exit hardware" } },
        { id: "s1-sec-10131", label: "§1013.1 Exit signs — where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
      ] },
      { id: "s1-ibc10", label: "2021 IBC — Chapter 10: Means of Egress", children: [
        { id: "s1-sec-ibc10131", label: "§1013.1 Exit signs — where required (IBC)", section: { code: "IBC", cite: "2021 IBC §1013.1", title: "Exit signs — where required" } },
      ] },
    ],
    keySectionId: "s1-sec-50311",
    chaseSec: 45,
    feedback: "The 150-foot rule ties the road to the building: hose and crews must be able to reach every exterior wall from where the apparatus can stand. Measuring it is a routine plan-review and field check on new construction and site changes. The chase: Chapter 5 → Fire apparatus access roads → §503.1.1 — the extent section, not its dimensions sibling (§503.2.1) and not the marking section (§503.3).",
    cite: "2021 IFC §503.1.1",
    bankId: "fi1-062",
    sourceLine: "Bank item fi1-062 · citation of record: 2021 IFC §503.1.1 (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cc-s2",
    title: "Apartment rear buildings — the unsigned fire lane",
    situation: "Apartment complex, Saturday. The fire lane along the rear buildings stands full of parked cars, and there is not a sign or marking anywhere that says it is one.",
    question: "Where required by the fire code official, fire apparatus access roads that must be kept clear are identified for the public by:",
    options: [
      "Yellow curb paint alone, applied along the access road, with no signage of any kind",
      "Approved signs or other approved notices reading substantially \"No Parking — Fire Lane\"",
      "A note in the property's lease documents — initialed by each tenant when the lease is signed — telling tenants where they may not park",
      "Traffic cones placed by the property manager at the ends of the access road each morning",
    ],
    answerKey: 1,
    tree: [
      { id: "s2-ch5", label: "2021 IFC — Chapter 5: Fire Service Features", children: [
        { id: "s2-g503", label: "Fire apparatus access roads", children: [
          { id: "s2-sec-50311", label: "§503.1.1 Fire apparatus access roads — extent", section: { code: "IFC", cite: "2021 IFC §503.1.1", title: "Fire apparatus access roads — extent (the 150-foot rule)" } },
          { id: "s2-sec-50321", label: "§503.2.1 Fire apparatus access roads — dimensions", section: { code: "IFC", cite: "2021 IFC §503.2.1", title: "Fire apparatus access roads — dimensions" } },
          { id: "s2-sec-5033", label: "§503.3 Fire lane marking", section: { code: "IFC", cite: "2021 IFC §503.3", title: "Fire lane marking" } },
        ] },
      ] },
      { id: "s2-ch9", label: "2021 IFC — Chapter 9: Fire Protection and Life Safety Systems", children: [
        { id: "s2-sec-9061", label: "§906.1 Portable fire extinguishers — where required", section: { code: "IFC", cite: "2021 IFC §906.1", title: "Portable fire extinguishers — where required" } },
        { id: "s2-sec-9072", label: "§907.2 Fire alarm systems — where required", section: { code: "IFC", cite: "2021 IFC §907.2", title: "Fire alarm systems — where required" } },
      ] },
    ],
    keySectionId: "s2-sec-5033",
    chaseSec: 45,
    feedback: "A fire lane only works if drivers know it is one. The code requires approved marking — signs or notices carrying the fire-lane message — so the prohibition is enforceable and visible. Paint without the approved notice, or movable cones, does not meet the requirement. The chase stays inside the access-road group: §503.3 (marking), not §503.1.1 (extent) or §503.2.1 (dimensions).",
    cite: "2021 IFC §503.3",
    bankId: "fi1-011",
    sourceLine: "Bank item fi1-011 · citation of record: 2021 IFC §503.3 (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cc-s3",
    title: "Retail display — the cord under the runner",
    situation: "Retail store, seasonal display going up. An extension cord runs under the carpet runner to power the display, and a multiplug adapter at the end of it feeds three more cords.",
    question: "Extension cords in a retail store are run under a carpet runner to power a display, and a multiplug adapter feeds three additional cords. The deficiency is that:",
    options: [
      "Extension cords are prohibited outright in all commercial occupancies, whatever their use, their rating, or their condition, and any cord found in service is cited on sight",
      "Only orange extension cords may be used in commercial occupancies, since the orange jacket identifies a cord as rated and listed for commercial use rather than household use",
      "Extension cords shall not be used as a substitute for permanent wiring, shall not run through walls, ceilings, or under floors and coverings, and unapproved multiplug adapters are prohibited",
      "The cords are acceptable as installed provided the display they power is temporary for more than 90 days, which makes the installation a long-term display",
    ],
    answerKey: 2,
    tree: [
      { id: "s3-ch6", label: "2021 IFC — Chapter 6: Building Services and Systems", children: [
        { id: "s3-g603", label: "Electrical equipment and systems", children: [
          { id: "s3-sec-603", label: "§603 Electrical equipment — working space", section: { code: "IFC", cite: "2021 IFC §603", title: "Electrical equipment — working space and clearance" } },
          { id: "s3-sec-6036", label: "§603.6 Extension cords and flexible cords", section: { code: "IFC", cite: "2021 IFC §603.6", title: "Extension cords and flexible cords" } },
          { id: "s3-sec-604", label: "§604 Electrical equipment — maintenance", section: { code: "IFC", cite: "2021 IFC §604", title: "Electrical equipment — maintenance" } },
        ] },
      ] },
      { id: "s3-ch3", label: "2021 IFC — Chapter 3: Deficiencies and General Precautions", children: [
        { id: "s3-sec-30411", label: "§304.1.1 Waste material — prohibited accumulation", section: { code: "IFC", cite: "2021 IFC §304.1.1", title: "Waste material — prohibited accumulation" } },
        { id: "s3-sec-30433", label: "§304.3.3 Combustible waste — containers", section: { code: "IFC", cite: "2021 IFC §304.3.3", title: "Combustible waste — containers" } },
      ] },
      { id: "s3-ch9", label: "2021 IFC — Chapter 9: Fire Protection and Life Safety Systems", children: [
        { id: "s3-sec-9061", label: "§906.1 Portable fire extinguishers — where required", section: { code: "IFC", cite: "2021 IFC §906.1", title: "Portable fire extinguishers — where required" } },
      ] },
    ],
    keySectionId: "s3-sec-6036",
    chaseSec: 45,
    feedback: "Flexible cords are for temporary, portable use — plugged directly into a permanent receptacle, visible, and protected from damage. The moment a cord becomes the wiring method (under carpet, through walls, daisy-chained through adapters), it is an electrical hazard the inspector cites. The chase: Chapter 6 → Electrical → §603.6 — the cord section itself, not the working-space head (§603) or the maintenance section (§604) standing beside it.",
    cite: "2021 IFC §603.6",
    bankId: "fi1-032",
    sourceLine: "Bank item fi1-032 · citation of record: 2021 IFC §603.6 (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cc-s4",
    title: "Diner line — the fryer and the wrong can",
    situation: "Diner kitchen, lunch rush. Two vegetable-oil fryers work the line, and the only extinguisher within reach is the ABC unit hanging by the back door.",
    question: "Vegetable-oil fryers in a commercial kitchen must be protected by an extinguisher of which class, listed for cooking-media fires?",
    options: ["Class A", "Class B", "Class K", "Class C"],
    answerKey: 2,
    tree: [
      { id: "s4-ch9", label: "2021 IFC — Chapter 9: Fire Protection and Life Safety Systems", children: [
        { id: "s4-g906", label: "Portable fire extinguishers", children: [
          { id: "s4-sec-9061", label: "§906.1 Portable fire extinguishers — where required", section: { code: "IFC", cite: "2021 IFC §906.1", title: "Portable fire extinguishers — where required" } },
          { id: "s4-sec-9063", label: "§906.3 Portable fire extinguishers — size and distribution", section: { code: "IFC", cite: "2021 IFC §906.3", title: "Portable fire extinguishers — size and distribution" } },
          { id: "s4-sec-90642", label: "§906.4.2 Class K extinguishers — cooking media", section: { code: "IFC", cite: "2021 IFC §906.4.2", title: "Class K extinguishers — cooking media" } },
          { id: "s4-sec-90691", label: "§906.9.1 Portable fire extinguishers — inspection", section: { code: "IFC", cite: "2021 IFC §906.9.1", title: "Portable fire extinguishers — inspection" } },
        ] },
        { id: "s4-g907", label: "Fire alarm and detection systems", children: [
          { id: "s4-sec-9072", label: "§907.2 Fire alarm systems — where required", section: { code: "IFC", cite: "2021 IFC §907.2", title: "Fire alarm systems — where required" } },
          { id: "s4-sec-907422", label: "§907.4.2.2 Smoke alarms — power sources", section: { code: "IFC", cite: "2021 IFC §907.4.2.2", title: "Smoke alarms — power sources" } },
        ] },
      ] },
      { id: "s4-ch10", label: "2021 IFC — Chapter 10: Means of Egress", children: [
        { id: "s4-sec-10131", label: "§1013.1 Exit signs — where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
      ] },
    ],
    keySectionId: "s4-sec-90642",
    chaseSec: 45,
    feedback: "Class K extinguishers are formulated for the high-temperature cooking oils in commercial kitchens, cooling and sealing the fuel in a way ABC dry chemical cannot sustain. Fryer fires are exactly the hazard this class was created for, and finding only an ABC unit at the cook line is a standard citation. The chase stays in the extinguisher group: §906.4.2 — the class section, not §906.1 (where required) or §906.3 (distribution).",
    cite: "2021 IFC §906.4.2",
    bankId: "fi1-065",
    sourceLine: "Bank item fi1-065 · citation of record: 2021 IFC §906.4.2 (Class K for deep fat fryers) (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cc-s5",
    title: "School auditorium — doors for a crowd",
    situation: "School auditorium, evening concert. The exit doors out of the hall serve a crowd well past fifty, and the question on the walk is what hardware those doors owe the crowd behind them.",
    question: "Panic hardware (or fire exit hardware, where the door is fire rated) is required on egress doors serving which of the following?",
    options: [
      "A Group A or Group E occupancy with an occupant load of 50 or more",
      "Every door in every occupancy, regardless of the occupant load the door serves",
      "Only doors in high-rise buildings, where crowd pressure at exits is most severe",
      "Only storage rooms containing hazardous materials, where a panic release is needed",
    ],
    answerKey: 0,
    tree: [
      { id: "s5-ch10", label: "2021 IFC — Chapter 10: Means of Egress", children: [
        { id: "s5-g1010", label: "Doors, gates and turnstiles", children: [
          { id: "s5-sec-101011", label: "§1010.1.1 Doors — size", section: { code: "IFC", cite: "2021 IFC §1010.1.1", title: "Doors — size of doors" } },
          { id: "s5-sec-10102", label: "§1010.2 Door hardware release of egress doors", section: { code: "IFC", cite: "2021 IFC §1010.2", title: "Door hardware release of egress doors" } },
          { id: "s5-sec-101024", label: "§1010.2.4 Locks and latches — key-operated locks", section: { code: "IFC", cite: "2021 IFC §1010.2.4", title: "Locks and latches — key-operated locks" } },
          { id: "s5-sec-101029", label: "§1010.2.9 Panic and fire exit hardware", section: { code: "IFC", cite: "2021 IFC §1010.2.9", title: "Panic and fire exit hardware" } },
        ] },
        { id: "s5-g1013", label: "Exit signs", children: [
          { id: "s5-sec-10131", label: "§1013.1 Exit signs — where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
        ] },
      ] },
      { id: "s5-ibc10", label: "2021 IBC — Chapter 10: Means of Egress", children: [
        { id: "s5-sec-ibc101024", label: "§1010.2.4 Locks and latches (IBC)", section: { code: "IBC", cite: "2021 IBC §1010.2.4", title: "Locks and latches — key-operated locks" } },
      ] },
    ],
    keySectionId: "s5-sec-101029",
    chaseSec: 45,
    feedback: "Panic hardware exists for crowd conditions: in assembly and educational occupancies with 50 or more occupants, a door that needs a key, a knob turn, or knowledge of a latch will fail under crowd pressure. The requirement follows the occupancy and occupant load, not the building's height. The chase climbs the doors group to its last leaf: §1010.2.9 — past the hardware-release head (§1010.2) and the key-lock section (§1010.2.4) that traps a hurried tap.",
    cite: "2021 IFC §1010.2.9",
    bankId: "fi1-022",
    sourceLine: "Bank item fi1-022 · citation of record: 2021 IFC §1010.2.9 (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
  {
    id: "cc-s6",
    title: "Office remodel — the corridor on the plans",
    situation: "Office remodel, drawings on the table. The corridor on the plan serves more than fifty people on the floor, and the reviewer checks its dimensioned width against the floor the code sets.",
    question: "A corridor serving an occupant load of more than 50 in a business occupancy must have a minimum clear width of:",
    options: ["36 inches", "32 inches", "60 inches", "44 inches"],
    answerKey: 3,
    tree: [
      { id: "s6-ch10", label: "2021 IFC — Chapter 10: Means of Egress", children: [
        { id: "s6-g1020", label: "Corridors", children: [
          { id: "s6-sec-10201", label: "§1020.1 Corridors — construction", section: { code: "IFC", cite: "2021 IFC §1020.1", title: "Corridors — construction" } },
          { id: "s6-sec-10203", label: "§1020.3 Corridor width (Table 1020.3)", section: { code: "IFC", cite: "2021 IFC §1020.3", title: "Corridor width — minimum clear width (Table 1020.3)" } },
          { id: "s6-sec-10204", label: "§1020.4 Dead ends in corridors", section: { code: "IFC", cite: "2021 IFC §1020.4", title: "Dead ends in corridors" } },
        ] },
        { id: "s6-g10gen", label: "Means of egress — general", children: [
          { id: "s6-sec-10036", label: "§1003.6 Means of egress continuity", section: { code: "IFC", cite: "2021 IFC §1003.6", title: "Means of egress continuity" } },
          { id: "s6-sec-10049", label: "§1004.9 Occupant load — posted", section: { code: "IFC", cite: "2021 IFC §1004.9", title: "Occupant load — posted" } },
        ] },
      ] },
      { id: "s6-ibc10", label: "2021 IBC — Chapter 10: Means of Egress", children: [
        { id: "s6-sec-ibc10204", label: "§1020.4 Dead ends in corridors (IBC)", section: { code: "IBC", cite: "2021 IBC §1020.4", title: "Dead ends in corridors" } },
      ] },
    ],
    keySectionId: "s6-sec-10203",
    chaseSec: 45,
    feedback: "Forty-four inches is the standard corridor floor once the served load passes 50 — wide enough for two streams of people and a firefighter moving against them. The 36-inch figure applies to smaller loads and residential corridors, which is the confusion this item is built on. The chase: Chapter 10 → Corridors → §1020.3 — the width section and its table, between its construction (§1020.1) and dead-end (§1020.4) neighbors.",
    cite: "2021 IFC §1020.3",
    bankId: "fi1-074",
    sourceLine: "Bank item fi1-074 · citation of record: 2021 IFC §1020.3, Table 1020.3 (minimum corridor width) (pinpoint set). Situation reworded for the chase; the item rides the bank verbatim.",
    provenance: AUTHORED_PROVENANCE,
  },
];
