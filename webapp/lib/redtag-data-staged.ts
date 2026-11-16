/**
 * "The Red Tag" — the AUTHORED scene set, STAGED behind the accuracy
 * gate (the tic-data-step6-staged.ts pattern). This file is imported
 * by the redtag audit (which proves every find findable and every key
 * re-derived) and by NOTHING the player serves: the set loads into
 * lib/redtag-data.ts only when Eric's accuracy pass lands, in the
 * pass's own landing act, and struck scenes are removed at the pass —
 * never edited around.
 *
 * THE GREY SET (named whole on the build record): all six scenes —
 * their compositions, element placements, reveal texts, feedback,
 * and tree-branch compositions are authored application, Eric's pass
 * class. The CITATIONS ride the estate's pinpoint-verified corpus
 * where a corpus line exists (named per scene below); subsection
 * depth beyond the corpus line is flagged where it occurs.
 *
 * SCOPE: six scenes — five worked scenes (one planted violation
 * each) + one worked-answer autopsy. Chase window 45 s throughout
 * (the Code Chase spec of record).
 */
import type { RtSceneDef } from "./redtag-data";
import type { LabProvenance } from "./lab-data";

const AUTHORED_PROVENANCE: LabProvenance = {
  authority: "2021 IFC / IBC — the FI banks' citation spine (IFC + IBC first, per the FI citation basis of record).",
  source: "Pinpoints seeded from the estate's pinpoint-verified corpus — the Lab plan packs' cite lines (plan1/plan2) and the tier-split pinpoint set; scene composition is authored application behind the accuracy gate.",
  closers: "Staged, not served: this set renders nothing until the founder's accuracy pass loads it.",
};

const TREES_NOTE = "Tree furniture: chapter/section nodes are navigation; only leaves carry citations.";

export const RT_STAGED_SCENES: RtSceneDef[] = [
  /* ---------------- S1 — the missing exit sign ------------------ */
  {
    id: "rt-s1",
    kind: "scene",
    title: "Mercantile sales floor — the rear exit",
    brief: "Walk the floor like it's your inspection. One thing here breaks the code. Click it — the clock starts on your find.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M20 210 H380\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><rect x=\"30\" y=\"30\" width=\"70\" height=\"40\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"300\" y=\"30\" width=\"70\" height=\"40\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"186\" y=\"232\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"52\" y=\"238\" width=\"14\" height=\"24\" fill=\"#B3271E\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"340\" y=\"96\" width=\"26\" height=\"40\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    elements: [
      { id: "s1-exit-door", name: "Rear exit door — no exit sign shown over it", x: 200, y: 240, violation: true, why: "The rear exit is a way out of a public mercantile floor, and nothing over the door says so — no exit sign is shown." },
      { id: "s1-ext", name: "Portable extinguisher mounted by the rear door", x: 59, y: 250, violation: false, why: "Mounted, visible, at its spot by the door — the extinguisher is doing its job. Not a finding." },
      { id: "s1-aisle", name: "Sales aisle, drawn clear at its width", x: 200, y: 140, violation: false, why: "The aisle stands clear at the width the layout draws. A clear aisle is not a finding — discrimination is half the skill." },
      { id: "s1-panel", name: "Electrical panel, working space clear", x: 353, y: 116, violation: false, why: "The panel's working space stands open in front of it. Nothing is stored against it — not a finding." },
    ],
    tree: [
      { id: "s1-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s1-sec907", label: "Section 907 — Fire Alarm and Detection Systems", children: [
          { id: "s1-9072", label: "§907.2 Where required", section: { code: "IFC", cite: "2021 IFC §907.2", title: "Fire alarm and detection — where required" } },
        ] },
        { id: "s1-sec903", label: "Section 903 — Automatic Sprinkler Systems", children: [
          { id: "s1-9032", label: "§903.2 Where required", section: { code: "IFC", cite: "2021 IFC §903.2", title: "Automatic sprinklers — where required" } },
        ] },
      ] },
      { id: "s1-ch10", label: "Chapter 10 — Means of Egress", children: [
        { id: "s1-sec1010", label: "Section 1010 — Doors, Gates and Turnstiles", children: [
          { id: "s1-10102", label: "§1010.2.4 Locks and latches", section: { code: "IFC", cite: "2021 IFC §1010.2.4", title: "Locks and latches" } },
        ] },
        { id: "s1-sec1013", label: "Section 1013 — Exit Signs", children: [
          { id: "s1-10131", label: "§1013.1 Where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
          { id: "s1-10133", label: "§1013.3 Illumination", section: { code: "IFC", cite: "2021 IFC §1013.3", title: "Exit sign illumination" } },
        ] },
        { id: "s1-sec1004", label: "Section 1004 — Occupant Load", children: [
          { id: "s1-10041", label: "§1004.1 Design occupant load", section: { code: "IFC", cite: "2021 IFC §1004.1", title: "Design occupant load" } },
        ] },
      ] },
      { id: "s1-ibc10", label: "IBC Chapter 10 — Means of Egress (sibling book)", children: [
        { id: "s1-ibc10131", label: "IBC §1013.1 Where required", section: { code: "IBC", cite: "2021 IBC §1013.1", title: "Exit signs — where required (IBC)" } },
      ] },
    ],
    keySectionId: "s1-10131",
    chaseSec: 45,
    feedback: "The find: an exit the public uses, with no exit sign over it. The cite: 2021 IFC §1013.1 is the section that REQUIRES the sign — §1013.3 only governs how a required sign is illuminated, and the IBC twin is the sibling book: for an existing building under inspection, the IFC carries the requirement. Corpus line: the plan packs cite IFC §1013 for exactly this absence.",
    cite: "2021 IFC §1013.1",
    sourceLine: "Worked scene — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
  /* ---------------- S2 — the key-locked exit -------------------- */
  {
    id: "rt-s2",
    kind: "scene",
    title: "Assembly dining room — the front exit door",
    brief: "Dinner service is over; you're walking the room before you sign. One thing here breaks the code. Click it — the clock starts on your find.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M20 90 H380\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><rect x=\"176\" y=\"22\" width=\"48\" height=\"14\" fill=\"#fff\" stroke=\"#B3271E\" stroke-width=\"2\"/><rect x=\"186\" y=\"232\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"320\" y=\"232\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"90\" cy=\"160\" r=\"20\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"310\" cy=\"160\" r=\"20\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    elements: [
      { id: "s2-deadbolt", name: "Front exit door fitted with a key-operated deadbolt", x: 200, y: 240, violation: true, why: "The door out of an occupied assembly room is fitted with a lock that takes a key from the inside — an occupant in a hurry cannot open it with the one motion egress requires." },
      { id: "s2-panic", name: "Side exit fitted with panic hardware", x: 334, y: 240, violation: false, why: "Panic hardware, present and mounted across the door — the compliant form. Not a finding." },
      { id: "s2-sign", name: "Illuminated exit sign over the front door", x: 200, y: 29, violation: false, why: "The sign is there and lit. The door's problem is at hand height, not over it — not a finding." },
      { id: "s2-tables", name: "Tables and chairs clear of the exit path", x: 200, y: 160, violation: false, why: "The floor is set and the path to both doors stands open. Not a finding." },
    ],
    tree: [
      { id: "s2-ch10", label: "Chapter 10 — Means of Egress", children: [
        { id: "s2-sec1010", label: "Section 1010 — Doors, Gates and Turnstiles", children: [
          { id: "s2-101024", label: "§1010.2.4 Locks and latches", section: { code: "IFC", cite: "2021 IFC §1010.2.4", title: "Locks and latches" } },
          { id: "s2-101029", label: "§1010.2.9 Panic and fire exit hardware", section: { code: "IFC", cite: "2021 IFC §1010.2.9", title: "Panic and fire exit hardware" } },
        ] },
        { id: "s2-sec1008", label: "Section 1008 — Means of Egress Illumination", children: [
          { id: "s2-10081", label: "§1008.1 Where required", section: { code: "IFC", cite: "2021 IFC §1008.1", title: "Means of egress illumination — where required" } },
        ] },
      ] },
      { id: "s2-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s2-sec906", label: "Section 906 — Portable Fire Extinguishers", children: [
          { id: "s2-9061", label: "§906.1 Where required", section: { code: "IFC", cite: "2021 IFC §906.1", title: "Portable extinguishers — where required" } },
        ] },
      ] },
      { id: "s2-ibc10", label: "IBC Chapter 10 — Means of Egress (sibling book)", children: [
        { id: "s2-ibc101024", label: "IBC §1010.2.4 Locks and latches", section: { code: "IBC", cite: "2021 IBC §1010.2.4", title: "Locks and latches (IBC)" } },
      ] },
    ],
    keySectionId: "s2-101024",
    chaseSec: 45,
    feedback: "The find: a key between the occupant and the outside. The cite: 2021 IFC §1010.2.4 is the locks-and-latches line — egress doors must be openable from the egress side without a key. Panic hardware (§1010.2.9) is the side door's compliant form, not this door's problem; the IBC twin is the sibling book. Corpus line: the plan packs cite IFC §1010.2.4 for exactly this lock type.",
    cite: "2021 IFC §1010.2.4",
    sourceLine: "Worked scene — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
  /* ---------------- S3 — the dead-end corridor ------------------ */
  {
    id: "rt-s3",
    kind: "scene",
    title: "Office suite — the corridor past the stair",
    brief: "A tenant-improvement walk in a sprinklered office floor. One thing here breaks the code. Click it — the clock starts on your find.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M20 130 H300 M300 130 V270 M120 130 V60\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><rect x=\"282\" y=\"240\" width=\"36\" height=\"14\" fill=\"#fff\" stroke=\"#B3271E\" stroke-width=\"2\"/><rect x=\"60\" y=\"180\" width=\"28\" height=\"40\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"330\" y=\"60\" width=\"40\" height=\"30\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    elements: [
      { id: "s3-deadend", name: "Corridor leg running well past the stair door — a long dead end", x: 345, y: 75, violation: true, why: "Past the last exit the corridor keeps going — a dead-end leg drawn far beyond the length the corridor rules allow for this occupancy, with offices opening off its far end." },
      { id: "s3-stair-sign", name: "Exit sign over the stair door", x: 300, y: 247, violation: false, why: "The stair door is signed. The problem is how much corridor runs past it — not a finding at the door itself." },
      { id: "s3-door", name: "Office door standing shut on its closer", x: 74, y: 200, violation: false, why: "Shut, latched, on its closer — the compliant state. Not a finding." },
      { id: "s3-width", name: "Corridor at its drawn width at the office pinch", x: 200, y: 130, violation: false, why: "The corridor holds its width where the offices pinch it. Width is not this corridor's problem — its length past the exit is." },
    ],
    tree: [
      { id: "s3-ch10", label: "Chapter 10 — Means of Egress", children: [
        { id: "s3-sec1020", label: "Section 1020 — Corridors", children: [
          { id: "s3-10201", label: "§1020.1 Construction", section: { code: "IFC", cite: "2021 IFC §1020.1", title: "Corridor construction" } },
          { id: "s3-t10203", label: "Table 1020.3 — Corridor width", section: { code: "IFC", cite: "2021 IFC Table 1020.3", title: "Corridor width table" } },
          { id: "s3-10204", label: "§1020.4 Dead ends", section: { code: "IFC", cite: "2021 IFC §1020.4", title: "Dead ends" } },
        ] },
        { id: "s3-sec1006", label: "Section 1006 — Number of Exits and Exit Access", children: [
          { id: "s3-t100621", label: "Table 1006.2.1 — Common path of egress travel", section: { code: "IFC", cite: "2021 IFC Table 1006.2.1", title: "Common path of egress travel" } },
        ] },
      ] },
      { id: "s3-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s3-sec903", label: "Section 903 — Automatic Sprinkler Systems", children: [
          { id: "s3-9032", label: "§903.2 Where required", section: { code: "IFC", cite: "2021 IFC §903.2", title: "Automatic sprinklers — where required" } },
        ] },
      ] },
      { id: "s3-ibc10", label: "IBC Chapter 10 — Means of Egress (sibling book)", children: [
        { id: "s3-ibc10204", label: "IBC §1020.4 Dead ends", section: { code: "IBC", cite: "2021 IBC §1020.4", title: "Dead ends (IBC)" } },
      ] },
    ],
    keySectionId: "s3-10204",
    chaseSec: 45,
    feedback: "The find: corridor that outlives its exit. The cite: 2021 IFC §1020.4 is the dead-ends line — the limit is read with the occupancy and sprinkler state, and this leg runs well past any reading of it. The width table (Table 1020.3) and the common-path table (Table 1006.2.1) measure different things; neither is a dead-end limit. Corpus line: the plan packs cite IFC §1020.4 for exactly this geometry.",
    cite: "2021 IFC §1020.4",
    sourceLine: "Worked scene — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
  /* ---------------- S4 — storage over the panel ----------------- */
  {
    id: "rt-s4",
    kind: "scene",
    title: "Stockroom — the panel behind the cartons",
    brief: "A retail stockroom, mid-delivery. One thing here breaks the code. Click it — the clock starts on your find.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><rect x=\"330\" y=\"60\" width=\"36\" height=\"56\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"312\" y=\"104\" width=\"30\" height=\"22\" fill=\"#D9DEE4\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"342\" y=\"104\" width=\"30\" height=\"22\" fill=\"#D9DEE4\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"312\" y=\"126\" width=\"60\" height=\"22\" fill=\"#D9DEE4\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"52\" y=\"232\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><circle cx=\"200\" cy=\"52\" r=\"7\" fill=\"#B3271E\"/>",
    elements: [
      { id: "s4-panel", name: "Cartons stacked against the electrical panel, inside its working space", x: 348, y: 118, violation: true, why: "The delivery landed where it fit — directly in front of the electrical panel, filling the working space that has to stay clear for ready access to the equipment." },
      { id: "s4-sprinkler", name: "Sprinkler coverage shown through the stockroom", x: 200, y: 52, violation: false, why: "Coverage runs the room, stockroom included. Not a finding." },
      { id: "s4-exit", name: "Rear exit door standing unlocked, swing clear", x: 66, y: 240, violation: false, why: "Unlocked from the inside, nothing in its swing. Not a finding." },
      { id: "s4-aisle", name: "Stockroom aisle kept open to the rear door", x: 180, y: 220, violation: false, why: "The aisle to the rear door stands open — the one path the delivery did NOT fill. Not a finding." },
    ],
    tree: [
      { id: "s4-ch6", label: "Chapter 6 — Building Services and Systems", children: [
        { id: "s4-nav-elec", label: "Electrical equipment", children: [
          { id: "s4-603", label: "§603 — Working space about electrical equipment", section: { code: "IFC", cite: "2021 IFC §603", title: "Working space about electrical equipment" } },
          { id: "s4-604", label: "§604 — Electrical equipment, wiring and hazards", section: { code: "IFC", cite: "2021 IFC §604", title: "Electrical equipment, wiring and hazards" } },
        ] },
      ] },
      { id: "s4-ch3", label: "Chapter 3 — General Requirements", children: [
        { id: "s4-sec315", label: "Section 315 — General Storage", children: [
          { id: "s4-3153", label: "§315.3 Storage in buildings", section: { code: "IFC", cite: "2021 IFC §315.3", title: "Storage in buildings" } },
        ] },
      ] },
      { id: "s4-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s4-sec903", label: "Section 903 — Automatic Sprinkler Systems", children: [
          { id: "s4-9032", label: "§903.2 Where required", section: { code: "IFC", cite: "2021 IFC §903.2", title: "Automatic sprinklers — where required" } },
        ] },
      ] },
    ],
    keySectionId: "s4-603",
    chaseSec: 45,
    feedback: "The find: storage where a working space has to live. The cite: the plan packs' working-space line — 2021 IFC §603 — covers the clear space about electrical equipment; §315.3 governs storage arrangement generally, and the general rule is not the panel's specific one. (Subsection depth past the corpus line is flagged for the accuracy pass on the build record.)",
    cite: "2021 IFC §603",
    sourceLine: "Worked scene — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
  /* ---------------- S5 — the empty bracket ---------------------- */
  {
    id: "rt-s5",
    kind: "scene",
    title: "School corridor — the bracket by the exit",
    brief: "A corridor walk between classes. One thing here breaks the code. Click it — the clock starts on your find.",
    vb: "0 0 400 300",
    art: "<rect x=\"20\" y=\"20\" width=\"360\" height=\"260\" fill=\"#F7F4EE\" stroke=\"#0D0E11\" stroke-width=\"3\"/><path d=\"M20 200 H380\" stroke=\"#0D0E11\" stroke-width=\"2.5\"/><rect x=\"186\" y=\"26\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/><rect x=\"330\" y=\"90\" width=\"22\" height=\"30\" fill=\"none\" stroke=\"#B3271E\" stroke-width=\"2.5\" stroke-dasharray=\"5 4\"/><rect x=\"52\" y=\"96\" width=\"18\" height=\"26\" fill=\"#fff\" stroke=\"#B3271E\" stroke-width=\"2\"/><rect x=\"110\" y=\"232\" width=\"28\" height=\"48\" fill=\"#fff\" stroke=\"#5A6570\" stroke-width=\"2\"/>",
    elements: [
      { id: "s5-bracket", name: "Designated extinguisher bracket by the exit — standing empty", x: 341, y: 105, violation: true, why: "The bracket marks the extinguisher's designated spot by the exit — and the extinguisher is gone. The spot is conspicuous; the unit it exists to hold is absent." },
      { id: "s5-sign", name: "Exit sign in place over the corridor exit", x: 200, y: 36, violation: false, why: "Signed and in place. Not a finding." },
      { id: "s5-pull", name: "Manual pull station at the exit, glass intact", x: 61, y: 109, violation: false, why: "Present, intact, reachable. Not a finding." },
      { id: "s5-door", name: "Corridor door standing shut on its closer", x: 124, y: 240, violation: false, why: "Shut on its closer — the compliant state. Not a finding." },
    ],
    tree: [
      { id: "s5-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s5-sec906", label: "Section 906 — Portable Fire Extinguishers", children: [
          { id: "s5-9061", label: "§906.1 Where required", section: { code: "IFC", cite: "2021 IFC §906.1", title: "Portable extinguishers — where required" } },
          { id: "s5-9063", label: "§906.3 Size and distribution", section: { code: "IFC", cite: "2021 IFC §906.3", title: "Size and distribution" } },
          { id: "s5-9065", label: "§906.5 Conspicuous location", section: { code: "IFC", cite: "2021 IFC §906.5", title: "Conspicuous location" } },
        ] },
        { id: "s5-sec907", label: "Section 907 — Fire Alarm and Detection Systems", children: [
          { id: "s5-9072", label: "§907.2 Where required", section: { code: "IFC", cite: "2021 IFC §907.2", title: "Fire alarm and detection — where required" } },
        ] },
      ] },
      { id: "s5-ch10", label: "Chapter 10 — Means of Egress", children: [
        { id: "s5-sec1013", label: "Section 1013 — Exit Signs", children: [
          { id: "s5-10131", label: "§1013.1 Where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
        ] },
      ] },
    ],
    keySectionId: "s5-9061",
    chaseSec: 45,
    feedback: "The find: a required extinguisher that isn't there. The cite: 2021 IFC §906.1 is the where-required line for portable extinguishers — this corridor's occupancy requires them, and the designated spot stands empty. §906.5 (conspicuous location) describes the bracket's job, which it is doing; the absence is the §906.1 failure. Corpus line: the plan packs cite IFC §906 for the extinguisher's presence.",
    cite: "2021 IFC §906.1",
    sourceLine: "Worked scene — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
  /* ---------------- S6 — the autopsy ---------------------------- */
  {
    id: "rt-s6",
    kind: "autopsy",
    title: "The worked answer — read it like a submittal",
    brief: "A candidate's worked answer, from a practice set on exit signs. Read it the way an inspector reads a submittal: tag the flaw, then chase the section that proves the tag.",
    vb: "0 0 400 300",
    art: "",
    elements: [],
    autopsy: {
      stem: "The question asked which section requires exit signs over the exits of a sprinklered mercantile occupancy.",
      worked: [
        "Exit signs are required over exit doors, and the sign must be illuminated while the building is occupied.",
        "The requirement lives in the means of egress chapter, with the sign provisions grouped at Section 1013.",
        "So the governing cite is IFC §1013.3 — Illumination — because an illuminated sign is what the question is really asking about.",
        "Tag the answer on that section and the item is closed.",
      ],
      flawTags: ["Wrong section", "Wrong edition", "Right answer, wrong reason", "Arithmetic", "Missed exception"],
      flawTagKey: 0,
      flawLine: 2,
    },
    tree: [
      { id: "s6-ch10", label: "Chapter 10 — Means of Egress", children: [
        { id: "s6-sec1013", label: "Section 1013 — Exit Signs", children: [
          { id: "s6-10131", label: "§1013.1 Where required", section: { code: "IFC", cite: "2021 IFC §1013.1", title: "Exit signs — where required" } },
          { id: "s6-10132", label: "§1013.2 Low-level exit signs", section: { code: "IFC", cite: "2021 IFC §1013.2", title: "Low-level exit signs" } },
          { id: "s6-10133", label: "§1013.3 Illumination", section: { code: "IFC", cite: "2021 IFC §1013.3", title: "Exit sign illumination" } },
        ] },
        { id: "s6-sec1010", label: "Section 1010 — Doors, Gates and Turnstiles", children: [
          { id: "s6-101024", label: "§1010.2.4 Locks and latches", section: { code: "IFC", cite: "2021 IFC §1010.2.4", title: "Locks and latches" } },
        ] },
      ] },
      { id: "s6-ch9", label: "Chapter 9 — Fire Protection and Life Safety Systems", children: [
        { id: "s6-sec907", label: "Section 907 — Fire Alarm and Detection Systems", children: [
          { id: "s6-9072", label: "§907.2 Where required", section: { code: "IFC", cite: "2021 IFC §907.2", title: "Fire alarm and detection — where required" } },
        ] },
      ] },
      { id: "s6-ibc10", label: "IBC Chapter 10 — Means of Egress (sibling book)", children: [
        { id: "s6-ibc10131", label: "IBC §1013.1 Where required", section: { code: "IBC", cite: "2021 IBC §1013.1", title: "Exit signs — where required (IBC)" } },
      ] },
    ],
    keySectionId: "s6-10131",
    chaseSec: 45,
    feedback: "The autopsy: the answer reasons cleanly to the right chapter and lands one section deep. §1013.3 governs the illumination OF a sign — it presumes the sign exists. The section that requires the sign is §1013.1. The flaw tag is Wrong section: right book, right chapter, wrong pinpoint — the most common flaw in the pile, and the one this format exists to catch.",
    cite: "2021 IFC §1013.1",
    sourceLine: "Worked-answer autopsy — authored application, staged behind the accuracy gate. " + TREES_NOTE,
    provenance: AUTHORED_PROVENANCE,
  },
];
