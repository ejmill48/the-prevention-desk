/**
 * The Violation Scenes — the plate rounds of the Occupancy
 * line (Eric's scene game, Nov 7, 2026: spot the violation on
 * the plate, then look up the code that goes with it). A plate
 * round is a distinct form beside the Occupancy, Worked's
 * source-budget visit: the learner works the photograph
 * itself — taps the condition, names it, and PRODUCES the
 * citation (the fit note's identify-then-cite: produce first,
 * the key reveals as the debrief). Eric's mechanic is the
 * round's law.
 *
 * A finding carries its REGION (percentage geometry,
 * CENTER-origin: cx/cy is the box's center, w/h its size) and
 * its KEYS — one citation object per keyed form (FI-2021 ·
 * FI-2024 · CFI-NFPA), each key verified against its own
 * edition's books before it seats; no key crosses editions
 * by inference. A scene renders its round only when its
 * plate AND its regions stand; until then the face carries
 * the scene's staging state honestly (the Presence Law).
 *
 * This module's first scene is the INSPECTION ROOM — Eric's
 * Lovable prototype scene, integrated on PLI's verified pool
 * (9 of 10 sustained, Finding 1 CORRECTED to IFC §1032.2;
 * PLI Verification — Lovable Scene Game, Nov 7, 2026). Its
 * PLATE SEATED Nov 7, 2026 on the seat's word (the project's
 * plate, byte-true, sha256 05189025): the regions below are
 * the prototype's geometry the plate was drawn to, carried
 * with two conforms — Finding 6's box widened to the cord's
 * visible run (QA's functional pass), Finding 10's box
 * inside the frame under the center-origin form (89–99%).
 * Finding 4's observation CONFORMS TO THE PLATE under PLI's
 * condition (ii): as drawn, the carton stack screens the
 * signed alarm position (the device itself does not read at
 * plate grain — PLI's legibility note), so the observation
 * names the screening the plate shows; the conform is filed
 * to PLI for their grade.
 */

export interface ViolationKey {
  /** The pinpoint as printed: "IFC §1032.2". */
  citation: string;
  /** The requirement, at the strength its section prints. */
  requirement: string;
  /** The correction the condition calls for. */
  correction: string;
  /** The assumption the image cannot settle, where one stands. */
  caveat?: string;
  /** Section strings the citation step accepts (the keyed
   *  section, plus a printed sub-limb where the key names one). */
  accept: string[];
  /** The public code source the key cites. */
  source: string;
}

/** The edition line each keyed form prints, with its source. */
export const VIOLATION_FORM_EDITIONS: Record<
  "FI-2021" | "FI-2024" | "CFI-NFPA",
  { label: string; source: string }
> = {
  "FI-2021": { label: "2021 IFC", source: "https://codes.iccsafe.org/content/IFC2021P1" },
  "FI-2024": { label: "2024 IFC", source: "https://codes.iccsafe.org/content/IFC2024" },
  "CFI-NFPA": { label: "NFPA 1030", source: "https://www.nfpa.org/codes-and-standards/nfpa/1030" },
};

export interface ViolationFinding {
  id: string;
  name: string;
  category: string;
  /** What the learner sees when the condition is spotted. */
  observation: string;
  /** Percentage geometry, CENTER-origin. Absent until the
   *  scene's regions author against its seated plate. */
  region?: { cx: number; cy: number; w: number; h: number };
  keys: Partial<Record<"FI-2021" | "FI-2024" | "CFI-NFPA", ViolationKey>>;
  /** Form-scoped holds: a form's named refusal for this
   *  condition (the form keys the scene's other findings
   *  and serves with this one held, its closing read
   *  named). A held condition carries no key in that
   *  form; its region stays live on the plate and
   *  surfaces this notice instead of scoring. */
  held?: Partial<Record<"FI-2021" | "FI-2024" | "CFI-NFPA", string>>;
}

export interface ViolationScene {
  id: string;
  room: string;
  /** The visit brief: what the learner is told on entry. */
  brief: string;
  /** The round's action budget under commit-pricing
   *  (Eric's §2.4 ruling, Nov 10, 2026): looking and
   *  zooming are free; every commit — a tap carried
   *  through to its citation — spends one, on a finding
   *  or on empty room alike. Absent, the budget is the
   *  findings count. */
  budget?: number;
  /** The production plate (Eric's photograph, staged to the
   *  pool). Absent while the plate is in staging. */
  plate?: { src: string; alt: string };
  findings: ViolationFinding[];
}

/**
 * SCENE 2 of the library (Nov 7, 2026): the CHILD CARE
 * CLASSROOM, on the Division's PLI-VERIFIED pool (the
 * conform rider included: Finding 04 keys 907.4.2.6 for the
 * planted condition, 907.4.2.2 standing as its placement
 * limb) and the plate of record 7d24fc3e.. (the v1.1 cure,
 * seat-ruled Nov 9, 2026 on Eric's sight pass of the delta
 * Nov 8, 2026, superseding v1 2ee9c2b7.., passed Nov 7, 2026
 * with its window-glass artifact; CD's re-seat call withdrawn
 * Nov 9, 2026; VC-3 residue conformed Nov 10, 2026). Regions
 * are CD's staging map
 * (2851edb3) converted to center-origin; the chair's calls
 * (hardware seat for F01, touch widening on F04/F05/F10,
 * the pattern-zone seat for F07 against the F09 overlap)
 * are named in the build script of record and grade at
 * PLI. Findings 06 and 10 are RECORD findings (the pool's
 * kind), carried in their keys' caveats; F06 shares F05's
 * region exactly. The FI-2024 key SEATS on PLI's
 * verification (KEY VERIFIED, TWIN COUNTS — PLI's filing of
 * Nov 7, 2026, verification completed Nov 9, 2026): every
 * finding below carries its FI-2024 key, transcribed from the
 * Division's key filing (3e76c467) — carries ×7 · split ×1
 * (04: condition §907.4.2.6, placement re-keyed §907.4.2.1)
 * · re-keyed ×2 (09 → §304.1 · 10 → §907.10.1). The four
 * census-standard limbs (02 · 04-condition · 05 · 08) carry
 * PLI's re-hold term: a limb whose verbatim line fails at the
 * $0 chapter reads re-holds on PLI's word, and the form serves
 * without it until settled. PLI grades this seating's
 * transcription on landing.
 * The CFI form SEATS on PLI's verification (BOTH GATES
 * VERIFIED, FORM KEYS EIGHT — PLI's filing of Nov 7,
 * 2026, verification completed Nov 9, 2026): eight
 * findings carry their CFI-NFPA key, transcribed from
 * the Division's CFI form filing (c93927db) as PLI
 * verified it — pinpoint/section ×5 (02 · 03 · 05's
 * §13.6 limb · 06's §13.6 limb · 07) · chapter ×3
 * (01 · 04 · 09) — with the Batch 7 conform applied BY
 * RIDER per PLI's verification §3: Entry 06's NFPA 10
 * limb keys the interval at NFPA 10 (2026) §7.2.1.2.1
 * (pinpoint, KEY-VERIFIED) and Entry 05's placement
 * seat rides §6.2.1 + Table 6.2.1.1 (VERIFIED) while
 * its conspicuous-access proposition stays at subject
 * grain. Findings 08 and 10 are HELD in this form
 * (X-C1 · X-C2, sustained refusals; their closing reads
 * R-C1 · R-C2 are named in their held notices) — the
 * form serves 8 of 10, printed on its face. PLI grades
 * this seating's transcription and the rider on
 * landing.
 */
export const VIOLATION_SCENES: ViolationScene[] = [
  {
    id: "inspection-room",
    room: "Inspection Room — back-of-house, general occupancy",
    brief:
      "A working back room, photographed as found. Ten conditions in this room violate the 2021 IFC. Spot each one on the photograph, name it, then produce the section that goes with it — the code look-up is the exercise. Ten actions: looking and zooming are free, but every commit — a tap carried through to its citation — spends one, whether the spot holds a finding or not.",
    budget: 10,
    plate: {
      src: "/lab/scenes/inspection-room.jpg",
      alt: "A back-of-house storage room as found: a wedged fire door in the foreground, a green exit door, loaded shelving, an electrical panel, and a heater among cartons.",
    },
    findings: [
      {
        id: "ir-01",
        name: "Blocked exit",
        category: "Means of egress",
        observation: "Cartons block the approach to the rear exit door.",
        region: { cx: 31, cy: 52, w: 13, h: 23 },
        keys: {
          "FI-2021": {
            citation: "IFC §1032.2",
            requirement:
              "Means of egress must remain free of obstructions that prevent their use.",
            correction: "Remove cartons and keep the entire required exit path clear.",
            accept: ["1032.2"],
            source: "https://www.seattle.gov/documents/departments/sdci/codes/seattlefirecode/2021sfcchapter10.pdf",
          },
        },
      },
      {
        id: "ir-02",
        name: "Fire door wedged open",
        category: "Fire protection features",
        observation: "A wooden wedge prevents the labeled fire door from closing.",
        region: { cx: 26, cy: 85, w: 8, h: 10 },
        keys: {
          "FI-2021": {
            citation: "IFC §705.2",
            requirement:
              "Fire doors must not be blocked, obstructed or made inoperable. Swinging fire doors must close and latch automatically (§705.2.4).",
            correction:
              "Remove the wedge and verify the door closes and latches. Use only an approved hold-open system where permitted.",
            caveat: "Scenario assumption: this is a required rated fire door, not an ordinary door.",
            accept: ["705.2", "705.2.4"],
            source: "https://up.codes/s/door-and-window-openings",
          },
        },
      },
      {
        id: "ir-03",
        name: "Extinguisher obstructed",
        category: "Fire protection systems",
        observation: "Cartons obscure the extinguisher and obstruct access to it.",
        region: { cx: 4, cy: 38, w: 8, h: 17 },
        keys: {
          "FI-2021": {
            citation: "IFC §906.6",
            requirement: "Portable fire extinguishers must not be obstructed or obscured from view.",
            correction: "Move cartons away and restore visible, unobstructed access.",
            accept: ["906.6"],
            source: "https://up.codes/s/unobstructed-and-unobscured",
          },
        },
      },
      {
        id: "ir-04",
        name: "Pull station concealed",
        category: "Fire alarm access",
        observation: "A stack of cartons is piled against the wall under the FIRE sign, screening the manual fire alarm box from view.",
        region: { cx: 40.5, cy: 34, w: 7, h: 11 },
        keys: {
          "FI-2021": {
            citation: "IFC §907.4.2.6",
            requirement:
              "Manual fire alarm boxes must be readily accessible, unobstructed, unobscured and visible.",
            correction: "Relocate the boxes so the station is fully visible and can be operated immediately.",
            accept: ["907.4.2.6"],
            source: "https://codes.iccsafe.org/s/IFC2021P2/chapter-9-fire-protection-and-life-safety-systems/IFC2021P2-Pt03-Ch09-Sec907.4.2",
          },
        },
      },
      {
        id: "ir-05",
        name: "Electrical working space blocked",
        category: "Electrical safety",
        observation: "A loaded cart occupies the working space directly in front of the electrical panel.",
        region: { cx: 55, cy: 46, w: 17, h: 31 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.4",
            requirement:
              "Storage is prohibited in designated electrical working space. Minimum space in front of service equipment is 30 inches wide, 36 inches deep and 78 inches high; NFPA 70 may require more.",
            correction: "Remove the cart and storage; measure and maintain the required working clearances.",
            caveat: "The image indicates an obstruction; actual clearances must be measured on site.",
            accept: ["603.4"],
            source: "https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter6.pdf",
          },
        },
      },
      {
        id: "ir-06",
        name: "Cord under the door",
        category: "Electrical safety",
        observation: "An orange extension cord passes under the open fire door at the threshold.",
        region: { cx: 26, cy: 88, w: 42, h: 9 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.6",
            requirement:
              "Extension cords must not run under doors or be exposed to physical damage; they cannot substitute for permanent wiring.",
            correction: "Remove the cord from the doorway and provide a compliant power arrangement.",
            accept: ["603.6"],
            source: "https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter6.pdf",
          },
        },
      },
      {
        id: "ir-07",
        name: "Daisy-chained power strips",
        category: "Electrical safety",
        observation:
          "Two floor-level power strips are connected to one another rather than each directly to a wall receptacle.",
        region: { cx: 56, cy: 87, w: 18, h: 14 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.5.2",
            requirement:
              "Relocatable power taps and current taps must connect directly to a permanently installed receptacle.",
            correction: "Disconnect the chained strips and provide properly located permanent receptacles.",
            caveat:
              "Assume ordinary ongoing stockroom use, not an approved temporary-use exception or a device-performance test.",
            accept: ["603.5.2"],
            source: "https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter6.pdf",
          },
        },
      },
      {
        id: "ir-08",
        name: "Heater beside combustible storage",
        category: "Ignition sources",
        observation: "An operating portable electric heater is immediately beside cardboard cartons.",
        region: { cx: 75, cy: 71, w: 13, h: 23 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.9.4",
            requirement:
              "Portable electric space heaters must not operate within 3 feet (914 mm) of combustible materials.",
            correction: "Turn off or remove the heater and establish at least 3 feet of clearance from combustibles.",
            accept: ["603.9.4"],
            source: "https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter6.pdf",
          },
        },
      },
      {
        id: "ir-09",
        name: "Storage too close to sprinkler",
        category: "Sprinkler clearance",
        observation: "The top carton sits only a few inches below the sprinkler deflector.",
        region: { cx: 73, cy: 8, w: 11, h: 16 },
        keys: {
          "FI-2021": {
            citation: "IFC §315.3.1",
            requirement:
              "In sprinklered areas, storage must generally remain at least 18 inches (457 mm) below sprinkler deflectors, subject to the section's exceptions and applicable sprinkler design.",
            correction: "Lower the storage and verify required clearance for the actual sprinkler system.",
            caveat:
              "Assume a standard-spray sprinkler and storage beneath it, not an applicable wall-storage or other clearance exception. Confirm by measurement.",
            accept: ["315.3.1"],
            source: "https://codes.iccsafe.org/s/IFC2021P1/part-ii-general-safety-provisions/IFC2021P1-Pt02-Ch03-Sec315.3.1",
          },
        },
      },
      {
        id: "ir-10",
        name: "Open electrical junction box",
        category: "Electrical safety",
        observation: "The right-wall junction box has no cover, leaving wiring and terminations exposed.",
        region: { cx: 94, cy: 29, w: 10, h: 19 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.2.2",
            requirement:
              "Open junction boxes and open-wiring splices are prohibited; approved covers are required for switch and electrical outlet boxes.",
            correction:
              "Have a qualified electrician install an approved cover and inspect the wiring; do not touch exposed conductors.",
            accept: ["603.2.2"],
            source: "https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleFireCode/2021SFCChapter6.pdf",
          },
        },
      },
    ],
  },
  {
    id: "child-care-classroom",
    room: "Child Care Classroom — Group E, day care (ages 3–5)",
    brief:
      "A child care classroom (Group E — day care for children older than 2½; the cubby name strip reads AGES 3–5), photographed as found: the exit door at the left with its sign above, the cubbies wall, art-and-snack tables mid-frame, the reading corner, the nap-mat stack in the near right corner, a portable heater beside the art shelving, and a ceiling sprinkler head top-center. Ten conditions in this room violate the IFC — eight stand on the plate; two live in the room's records, reached through the objects they hang on. Spot each one, name it, then produce the section that goes with it. Ten actions: looking and zooming are free, but every commit — a tap carried through to its citation — spends one, whether the spot holds a finding or not.",
    budget: 10,
    plate: {
      src: "/lab/scenes/child-care-classroom.png",
      alt: "Photographic plate of a child care classroom: the exit door at the left with its EXIT sign above and the pull station beside it, the cubbies wall, art-and-snack tables, stacked chairs beneath the windows, the reading corner, the nap-mat stack, a portable heater by the art shelving, and a ceiling sprinkler head.",
    },
    findings: [
      {
        id: "cc-01",
        name: "Exit door fitted with a keyed deadbolt",
        category: "Egress hardware",
        observation: "The classroom's only door to the corridor carries a keyed deadbolt above its lever — and the key hangs on a hook beside the frame, where staff can reach it and a roomful of three-to-five-year-olds cannot open the door at all. The teacher calls it their security lock: it keeps strangers out and the children in.",
        region: { cx: 11, cy: 56, w: 9, h: 16 },
        keys: {
          "FI-2021": {
            citation: "IFC §1010.2",
            requirement:
              "An egress door opens readily from the inside — one motion, no key, no special knowledge, no special effort — and the rule does not bend for a sympathetic reason.",
            correction:
              "A lock whose key lives on a hook is a lock a child, a substitute teacher, or a panicked adult in smoke may never get open; the bank's gloss on this section names keyed deadbolts on an occupied exit imminent-hazard violations. Security is a real need in this room; it is met with hardware that locks against entry and never against exit.",
            accept: ["1010.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
          "FI-2024": {
            citation: "IFC §1010.2",
            requirement:
              "An egress door opens readily from the inside — one motion, no key, no special knowledge, no special effort — and the rule does not bend for a sympathetic reason.",
            correction:
              "A lock whose key lives on a hook is a lock a child, a substitute teacher, or a panicked adult in smoke may never get open; the bank's gloss on this section names keyed deadbolts on an occupied exit imminent-hazard violations. Security is a real need in this room; it is met with hardware that locks against entry and never against exit.",
            accept: ["1010.2"],
            source: "https://up.codes/viewer/2024_ifc/chapter-10",
          },
          "CFI-NFPA": {
            citation: "NFPA 101 Ch. 7",
            requirement:
              "An exit door must be openable from the egress side without a key, special knowledge, or special effort — a keyed deadbolt whose key hangs on a hook defeats the exit for every occupant who cannot work it, and in this room (ages three to five) that is every child in it.",
            correction:
              "The NFPA home of this duty is the Life Safety Code's means-of-egress chapter: NFPA 101 (2024) Ch. 7 governs how exit doors operate — its door-operation family (§7.2.1.4, swing and force to open) is where the book puts the rule that an egress door opens readily, in one motion, with no key. A lock that needs a key from a hook is not an exit for a roomful of preschoolers, whatever it does for security — security hardware locks against entry, never against exit.",
            accept: ["7", "7.2.1.4"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-02",
        name: "Cubbies and a loaded cart crowd the exit door's swing and approach",
        category: "Means of egress",
        observation: "The cubbies have migrated. The low unit stands pulled out in front of the exit door, a supply cart wedged beside it, and the door's swing and the floor a teacher would cross to reach it are a thicket of coats, backpacks, and lunch boxes. The door opens — into the cubbies.",
        region: { cx: 34, cy: 84, w: 36, h: 33 },
        keys: {
          "FI-2021": {
            citation: "IFC §1032.2",
            requirement:
              "Required exits are maintained free from obstructions and impediments to their full instant use — continuously, not at inspection time.",
            correction:
              "This is §1032.2's rule, Reliability, and it is keyed here at §1032.2 deliberately: the neighboring §1032.3 is the construction limb (egress not to be reduced by alteration), and the obstruction prohibition lives at .2 — the correction PLI entered on Eric's own scene (its Finding 1, keyed §1032.3, corrected to §1032.2) is this pool's standing caution, applied before it could be repeated. A door that opens onto a barricade of cubbies does not give this room its exit.",
            accept: ["1032.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
          "FI-2024": {
            citation: "IFC §1032.2",
            requirement:
              "Required exits are maintained free from obstructions and impediments to their full instant use — continuously, not at inspection time.",
            correction:
              "This is §1032.2's rule, Reliability, and it is keyed here at §1032.2 deliberately: the neighboring §1032.3 is the construction limb (egress not to be reduced by alteration), and the obstruction prohibition lives at .2 — the correction PLI entered on Eric's own scene (its Finding 1, keyed §1032.3, corrected to §1032.2) is this pool's standing caution, applied before it could be repeated. A door that opens onto a barricade of cubbies does not give this room its exit.",
            accept: ["1032.2"],
            source: "https://up.codes/viewer/2024_ifc/chapter-10",
          },
          "CFI-NFPA": {
            citation: "NFPA 101 §7.1.10",
            requirement:
              "The means of egress is maintained continuously free of obstructions and impediments to its full instant use — reliability is the principle's own name in NFPA 101, and a door that opens onto a barricade of cubbies does not give this room its exit.",
            correction:
              "NFPA 101 (2024) §7.1.10 — Means of Egress Reliability — is this condition's NFPA home, and the bank keys the same principle to the same condition in a store's dress (storage narrowing an exit access, a door partially blocked). Reliability means the exit works at the moment it is needed, not after furniture is moved: the cubbies do not move themselves, so as the room stands, its one exit is defeated unconditionally.",
            accept: ["7.1.10"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-03",
        name: "Exit sign over the classroom door is dark",
        category: "Exit signage",
        observation: "The exit sign over the classroom door never lights. The room is bright, the corridor beyond is a stranger to every child in it, and the one sign that marks the way out is a dark box on the wall.",
        region: { cx: 17, cy: 6, w: 7, h: 11 },
        keys: {
          "FI-2021": {
            citation: "IFC §1013.6.1",
            requirement:
              "Exit sign letters stand not less than six inches with a three-quarter-inch stroke — the minimum that stays legible at distance, in smoke, to a person who does not know the building — and the bank's exit-sign items carry unlit and burned-out signs among the most frequently cited deficiencies in the field, precisely because they verify at a glance: it lights, or it doesn't.",
            correction:
              "In a room whose occupants cannot read a floor plan, the sign is not furniture; it is the instruction.",
            accept: ["1013.6.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
          "FI-2024": {
            citation: "IFC §1013.6.1",
            requirement:
              "Exit sign letters stand not less than six inches with a three-quarter-inch stroke — the minimum that stays legible at distance, in smoke, to a person who does not know the building — and the bank's exit-sign items carry unlit and burned-out signs among the most frequently cited deficiencies in the field, precisely because they verify at a glance: it lights, or it doesn't.",
            correction:
              "In a room whose occupants cannot read a floor plan, the sign is not furniture; it is the instruction.",
            accept: ["1013.6.1"],
            source: "https://up.codes/viewer/2024_ifc/chapter-10",
          },
          "CFI-NFPA": {
            citation: "NFPA 101 §7.10",
            requirement:
              "Exit signs mark the means of egress so a person who does not know the building can find the way out — a dark sign over the only door fails the marking duty outright; in a room whose occupants cannot read a floor plan, the sign is the instruction.",
            correction:
              "NFPA 101 (2024) §7.10 — Marking of Means of Egress — carries this duty: the §7.10 family (§7.10.1–§7.10.9) is where the Life Safety Code keeps exit marking, its lettering and its illumination. The sign over this door is present and dark, which the marking rule grades the same as absent: it does not mark anything. 'The staff know the way out' is not the standard — the sign is for the child, the substitute, and the visitor.",
            accept: ["7.10"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-04",
        name: "Manual pull station screened by the coat-hook row and hanging coats",
        category: "Fire alarm",
        observation: "The pull station beside the door wears the class's coats. It hangs in the middle of the coat-hook row, and a morning's worth of small jackets screens it — you find it by knowing where it ought to be, not by seeing it.",
        region: { cx: 33, cy: 47, w: 7, h: 12 },
        keys: {
          "FI-2021": {
            citation: "IFC §907.4.2.6",
            requirement:
              "Manual fire alarm boxes are conspicuous and unobstructed, within five feet of each exit doorway — the placement rule and the condition rule in the same breath, because a person who finds a fire activates the alarm on the way out, by sight, without a search.",
            correction:
              "A station an adult has to excavate from under coats is a station this room effectively does not have at the moment it is needed. (The keying grain of this section is stated in the pool's register: the bank carries this finding's placement limb at §907.4.2.2; the 2024 register's D-09 re-pin is the FI-2024 form's business, recorded there.)",
            accept: ["907.4.2.6"],
            caveat: "Placement limb: the station beside the exit doorway, within five feet — 2021 IFC §907.4.2.2, as the bank carries it (the conform rider's split; §907.4.2.6 grades the planted condition).",
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
          "FI-2024": {
            citation: "IFC §907.4.2.6",
            requirement:
              "Manual fire alarm boxes are conspicuous and unobstructed, within five feet of each exit doorway — the placement rule and the condition rule in the same breath, because a person who finds a fire activates the alarm on the way out, by sight, without a search.",
            correction:
              "A station an adult has to excavate from under coats is a station this room effectively does not have at the moment it is needed. (The keying of this family in the 2024 books: the conspicuous/unobstructed condition keys at §907.4.2.6, sustained on this pinpoint in both editions' arrangement; the placement limb — the station beside the exit, within five feet — sits at §907.4.2.1 in the 2024 text (the register's D-09 re-pin); §907.4.2.2 is the mounting-height rule in both editions and keys neither limb of this finding.)",
            accept: ["907.4.2.6", "907.4.2.1"],
            caveat: "Placement limb: the station beside the exit doorway, within five feet — 2024 IFC §907.4.2.1 (the register's D-09 re-pin; §907.4.2.2 is the mounting-height rule in both editions and keys neither limb of this finding; §907.4.2.6 grades the planted condition).",
            source: "https://up.codes/viewer/2024_ifc/chapter-9",
          },
          "CFI-NFPA": {
            citation: "NFPA 72 Ch. 14",
            requirement:
              "A manual fire alarm box does its work only if the person who finds the fire can see it and reach it on the way out — a station screened by the class's coats is a station this room effectively does not have at the moment it is needed; alarm devices' placement and condition are the alarm code's business, kept under its inspection, testing, and maintenance chapter.",
            correction:
              "The CFI book for this condition is the alarm code: NFPA 72 (2022), whose Ch. 14 — Inspection, Testing, and Maintenance — is the chapter the bank itself keys the alarm system's upkeep to (the same chapter that carries its records). Manual boxes live under that code's initiation rules: provided with ready access, unobstructed, unobscured, visible. A pull station wearing the class's coats fails that standard where it stands — you find it by knowing where it ought to be, not by seeing it, and the alarm act cannot wait on a search.",
            caveat: "Chapter grain in this form: the condition keys at pinpoint in both FI forms (§907.4.2.6); the CFI basis carries the alarm family's upkeep at NFPA 72 Ch. 14, chapter-verified — the bank's one verified NFPA 72 pinpoint (§14.4.4.3, sensitivity testing) is a different subject and is expressly not imported. The named read that would fine this entry to pinpoint: NFPA 72 (2022) initiation-device placement provisions (R-C3).",
            accept: ["14"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-05",
        name: "Extinguisher screened behind the nap-mat rack",
        category: "Fire extinguisher",
        observation: "The classroom's extinguisher stands in the corner where it was mounted — behind the nap-mat rack, which has been rolled in front of it and loaded. You can see the top of it over the mats. You cannot get to it without moving the rack.",
        region: { cx: 75, cy: 31, w: 10, h: 12 },
        keys: {
          "FI-2021": {
            citation: "IFC §906.6",
            requirement:
              "Portable extinguishers are kept unobstructed and unobscured — §906.6's own heading — visible and reachable at the moment of need, not after furniture is moved.",
            correction:
              "The prototype's extinguisher finding keyed this section and PLI sustained it at pinpoint grain; this room's version is the same duty in a different posture: not blocked by stock, but screened by the room's own equipment, which is how the condition actually happens in classrooms.",
            accept: ["906.6"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
          "FI-2024": {
            citation: "IFC §906.6",
            requirement:
              "Portable extinguishers are kept unobstructed and unobscured — §906.6's own heading — visible and reachable at the moment of need, not after furniture is moved.",
            correction:
              "The prototype's extinguisher finding keyed this section and PLI sustained it at pinpoint grain; this room's version is the same duty in a different posture: not blocked by stock, but screened by the room's own equipment, which is how the condition actually happens in classrooms.",
            accept: ["906.6"],
            source: "https://up.codes/viewer/2024_ifc/chapter-9",
          },
          "CFI-NFPA": {
            citation: "NFPA 1 §13.6",
            requirement:
              "Portable extinguishers are kept where they can be seen and reached at the moment of need — an extinguisher behind a loaded rack is present on the inventory and absent in the emergency; moving furniture is not an access plan.",
            correction:
              "In the CFI books this condition keys through the Fire Code's extinguisher door: NFPA 1 (2024) §13.6 — Portable Fire Extinguishers — the section the bank's own extinguisher items cite, which carries the subject into NFPA 10 (2026), the incorporated extinguisher standard, whose placement rules are the operative text: extinguishers conspicuously located and immediately accessible, never obstructed or obscured. The top of this unit shows over the mats; its use requires moving a loaded rack first — that is the violation, in the standard's own terms.",
            caveat: "Split by limb (Batch 7 conform, per PLI's verification): the NFPA 1 §13.6 limb keys at pinpoint; the NFPA 10 placement seat rides §6.2.1 + Table 6.2.1.1, verified for placement and travel distance, and a produced §6.2.1 grades exact on that seat — but this finding's own proposition (conspicuously located, unobstructed) stands at subject grain, its read narrowed to NFPA 10 (2026)'s general placement provisions (Ch. 6's opening sections). A produced NFPA 10 pinpoint in 2018 dress offered as a 2026 pinpoint grades a navigation-miss.",
            accept: ["13.6", "6.2.1"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-06",
        name: "Extinguisher monthly inspection tag blank since spring",
        category: "Fire extinguisher",
        observation: "When you take the extinguisher down — in the record the commit opens — its tag tells on the room: the monthly inspection grid was initialed faithfully through spring, and then the initials stop. Seven blank months. The unit is charged, in place, and unverified since May.",
        region: { cx: 75, cy: 31, w: 10, h: 12 },
        keys: {
          "FI-2021": {
            citation: "IFC §906.2",
            requirement:
              "Two service rhythms apply, and merging them is the classic miss: a quick visual inspection — in place, accessible, gauge in the green, no damage — at intervals of not more than thirty-one days, recorded on the tag; and a thorough annual maintenance by the service company.",
            correction:
              "Seven blank months is a maintenance-program deficiency that belongs to the owner, and it is how charged, ready extinguishers quietly become decorations. This finding is a RECORD finding by nature: a tag's blank grid is a document's state, established by reading the record — the plate does not draw it, and no learner is scored on seeing handwriting.",
            accept: ["906.2"],
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
          "FI-2024": {
            citation: "IFC §906.2",
            requirement:
              "Two service rhythms apply, and merging them is the classic miss: a quick visual inspection — in place, accessible, gauge in the green, no damage — at intervals of not more than thirty-one days, recorded on the tag; and a thorough annual maintenance by the service company.",
            correction:
              "Seven blank months is a maintenance-program deficiency that belongs to the owner, and it is how charged, ready extinguishers quietly become decorations. This finding is a RECORD finding by nature: a tag's blank grid is a document's state, established by reading the record — the plate does not draw it, and no learner is scored on seeing handwriting.",
            accept: ["906.2"],
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            source: "https://up.codes/viewer/2024_ifc/chapter-9",
          },
          "CFI-NFPA": {
            citation: "NFPA 1 §13.6",
            requirement:
              "Two service rhythms, never merged — a quick visual inspection (in place, accessible, gauge in range, no damage) at intervals of not more than 31 days, recorded on the tag; and a thorough annual maintenance. Seven blank months is the owner's maintenance program failing in writing.",
            correction:
              "The CFI key for the tag is the bank's own item: portable extinguishers are visually inspected at least monthly — the duty the Fire Code carries at NFPA 1 (2024) §13.6, Portable Fire Extinguishers, with the operative inspection text in NFPA 10, the incorporated extinguisher standard — and on the Batch 7 return (PLI-verified) the interval now keys at pinpoint in the 2026 text: NFPA 10 (2026) §7.2.1.2.1. The tag is the record of that rhythm: initialed through spring, then seven blank months — the unit is charged, in place, and unverified since May.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["13.6", "7.2.1.2.1"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-07",
        name: "Stacked chairs and stored stock rise into the sprinkler pattern",
        category: "Sprinkler clearance",
        observation: "The morning's chair stack climbs. Stacked chairs and boxes of stored stock rise against the far wall until their tops sit close under the sprinkler head — well inside the space the spray needs to open into.",
        region: { cx: 58, cy: 30, w: 17, h: 29 },
        keys: {
          "FI-2021": {
            citation: "IFC §315.3.1",
            requirement:
              "Eighteen inches below the deflector is the clearance that lets the sprinkler's spray pattern develop and throw water over the area it protects; storage pushed up into the pattern shadows everything under it.",
            correction:
              "The key states the condition at the strength a plate can carry — storage risen into the pattern, its top close under the head — and prices the measure the way Eric's scene's key priced it: the rule is taught against a drawn condition that plausibly violates it, with the measurement itself confirmed on site, never asserted as seen in a still (the prototype's Finding 9 caveat, PLI-sustained at that strength).",
            accept: ["315.3.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-3",
          },
          "FI-2024": {
            citation: "IFC §315.3.1",
            requirement:
              "Eighteen inches below the deflector is the clearance that lets the sprinkler's spray pattern develop and throw water over the area it protects; storage pushed up into the pattern shadows everything under it.",
            correction:
              "The key states the condition at the strength a plate can carry — storage risen into the pattern, its top close under the head — and prices the measure the way Eric's scene's key priced it: the rule is taught against a drawn condition that plausibly violates it, with the measurement itself confirmed on site, never asserted as seen in a still (the prototype's Finding 9 caveat, PLI-sustained at that strength).",
            accept: ["315.3.1"],
            source: "https://up.codes/viewer/2024_ifc/chapter-3",
          },
          "CFI-NFPA": {
            citation: "NFPA 13 §10.2.8.1",
            requirement:
              "Storage is kept clear below sprinkler deflectors — the bank's figure is 18 inches — so the spray pattern can develop and throw water over the area the head protects; storage risen into the pattern shadows everything beneath it.",
            correction:
              "This is the one condition in the room whose CFI citation is a sprinkler-standard pinpoint: NFPA 13 (2022) §10.2.8.1 — clearance between deflector and top of storage — the same pinpoint the bank's own storage item keys (its warehouse stack at six inches), with NFPA 1 (2024) Ch. 13 carrying the systems frame. The chairs and stock have climbed into the space the spray opens into; what sits under them is, for suppression purposes, unprotected floor in the room whose occupants can least afford it.",
            accept: ["10.2.8.1"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-08",
        name: "Portable heater operating beside the art-supply stock",
        category: "Heating equipment",
        observation: "The classroom heater is on, its elements glowing — and it stands at the shoulder of the art-supply shelves, paper and paint stock within arm's reach of the heat. It is warming the room and its most combustible corner at once.",
        region: { cx: 93, cy: 88, w: 14, h: 24 },
        held: {
          "CFI-NFPA": "Held in the CFI form (X-C1): the CFI basis as held carries no portable-heater duty — NFPA 1's hazardous-materials chapters do not stretch to a heater beside ordinary combustibles. This condition keys in the FI forms; its CFI entry authors when the named read lands (NFPA 1 (2024) heating-appliance provisions, read R-C1).",
        },
        keys: {
          "FI-2021": {
            citation: "IFC §603.9.4",
            requirement:
              "Portable electric space heaters shall not be operated within three feet of combustible materials — the section's figure and rule, sustained at pinpoint grain on Eric's scene (its Finding 8).",
            correction:
              "The trigger is operation: a cold heater stored against paper is a housekeeping conversation; a glowing one beside the art stock is the citation, and the plate draws it operating so the condition is the section's condition, not its neighbor.",
            accept: ["603.9.4"],
            source: "https://up.codes/viewer/2021_ifc/chapter-6",
          },
          "FI-2024": {
            citation: "IFC §603.9.4",
            requirement:
              "Portable electric space heaters shall not be operated within three feet of combustible materials — the section's figure and rule, sustained at pinpoint grain on Eric's scene (its Finding 8).",
            correction:
              "The trigger is operation: a cold heater stored against paper is a housekeeping conversation; a glowing one beside the art stock is the citation, and the plate draws it operating so the condition is the section's condition, not its neighbor.",
            accept: ["603.9.4"],
            source: "https://up.codes/viewer/2024_ifc/chapter-6",
          },
        },
      },
      {
        id: "cc-09",
        name: "Combustible waste accumulated at the room's rear corner",
        category: "Housekeeping",
        observation: "The art corner keeps its own history: an overflowing bin, and around it a settled pile of paper waste, cardboard, and dried scraps against the wall — not a day's leavings, an accumulation, in the room where the heater also stands.",
        region: { cx: 50, cy: 54, w: 19, h: 13 },
        keys: {
          "FI-2021": {
            citation: "IFC §304.1.1",
            requirement:
              "Combustible waste that creates a dangerous or unsafe condition shall not be accumulated in or on the premises — housekeeping is a code condition, not a tidiness preference: the pile is a fuel package in a room whose occupants are the building's slowest evacuees, and its place beside the room's ignition stock is what makes it a finding rather than a chore.",
            correction:
              "(The build record's D-03: in the 2024 text this provision sits at §304.1 itself — an FI-2024-form re-pin, recorded in the pool's register; the FI-2021 key stands at §304.1.1 as the bank carries it.)",
            accept: ["304.1.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-3",
          },
          "FI-2024": {
            citation: "IFC §304.1",
            requirement:
              "Combustible waste that creates a dangerous or unsafe condition shall not be accumulated in or on the premises — housekeeping is a code condition, not a tidiness preference: the pile is a fuel package in a room whose occupants are the building's slowest evacuees, and its place beside the room's ignition stock is what makes it a finding rather than a chore.",
            correction:
              "(In the 2021 books this provision sits at §304.1.1, the FI-2021 form's key; in the 2024 text the prohibition is §304.1 itself, and §304.1.1 is the new valet-trash provision — the forms diverge at this number, and each form's key grades its own.)",
            accept: ["304.1"],
            source: "https://up.codes/viewer/2024_ifc/chapter-3",
          },
          "CFI-NFPA": {
            citation: "NFPA 1 Ch. 60",
            requirement:
              "Combustible waste that creates a dangerous or unsafe condition is not accumulated in or on the premises — housekeeping is a code condition, not a tidiness preference: the pile is a fuel package in a room whose occupants are the building's slowest evacuees, beside the room's art stock.",
            correction:
              "The CFI form keys this one at the width the evidence sustains: NFPA 1 (2024)'s storage chapters — Ch. 60, Hazardous Materials, the chapter the bank's storage items cite — carry the Fire Code's housekeeping frame, and the inspector's field duty (NFPA 1030 (2024) §7.4) is to read a settled accumulation of paper waste and cardboard against it. Not a day's leavings: an accumulation, in the room where twenty-four small children would have to leave past it. The pinpoint for waste housekeeping awaits its named read (§5); the duty does not.",
            accept: ["60"],
            source: "https://www.nfpa.org/codes-and-standards/nfpa/1030",
          },
        },
      },
      {
        id: "cc-10",
        name: "Smoke alarm past its service life, date stamp eleven years old",
        category: "Detection",
        observation: "The record on the classroom's ceiling alarm is short and final: manufactured eleven years ago, still in service, still passing its button test at the term's check. The date stamp is the finding — the unit aged out a year ago and nobody's log retired it.",
        region: { cx: 57, cy: 10, w: 7, h: 8 },
        held: {
          "CFI-NFPA": "Held in the CFI form (X-C2): no basis the Desk holds carries an alarm-replacement provision at any grain, so the CFI form prints no citation for this condition. This condition keys in the FI forms; its CFI entry authors when the named read lands (NFPA 72 (2022) alarm-replacement provisions or NFPA 101 (2024) day-care detection sections, read R-C2).",
        },
        keys: {
          "FI-2021": {
            citation: "IFC §907.10",
            requirement:
              "Smoke alarms are retired per the manufacturer's instructions — commonly ten years from manufacture — because sensing chambers degrade with age; an aged alarm can pass a button test, which checks the sounder and not the sensor, and still fail in a real fire.",
            correction:
              "This finding is keyed at the grain the bank itself keys it: the serving bank's item carries the replacement rule at §907.10 with its edition language expressly left at family level for the accuracy pass, and the 2024 text settles the pinpoint at §907.10.1 (the register's D-10) — so this pool keys the FI-2021 form at the family grain the bank sustains and prints that grain in its register rather than claiming a pinpoint the held sources do not state for 2021. A RECORD finding: the condition is a date in a log, and the plate draws nothing of it.",
            accept: ["907.10"],
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
          "FI-2024": {
            citation: "IFC §907.10.1",
            requirement:
              "Smoke alarms are retired per the manufacturer's instructions — commonly ten years from manufacture — because sensing chambers degrade with age; an aged alarm can pass a button test, which checks the sounder and not the sensor, and still fail in a real fire. The 2024 provision also reaches an alarm showing its end-of-life signal and an alarm whose manufacture date cannot be determined.",
            correction:
              "This finding keys at §907.10.1 outright: in the 2024 text the replacement rule sits at that pinpoint in the restructured §907.10 (the register's D-10), where the FI-2021 form's bank item leaves its key at the §907.10 family grain. A RECORD finding: the condition is a date in a log, and the plate draws nothing of it.",
            accept: ["907.10.1"],
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            source: "https://up.codes/viewer/2024_ifc/chapter-9",
          },
        },
      },
    ],
  },
  /**
   * SCENE 3 of the library (Nov 10, 2026): the HARDWARE
   * FLOOR — Occupancy Level 1 Scene 2 in plate form, on
   * its pool of record (PLI DISCHARGED CLEAN · passed
   * whole by Eric): twelve findings, twelve distinct
   * pinpoints. Keys are the Division's form-calls §3
   * derivation at ViolationKey grain, FI-2021 only (the
   * FI-2024 and CFI-NFPA forms stand NOT HELD, NH-1 ·
   * NH-2), VERIFIED at PLI (Call 1 sustained whole;
   * twelve keys at grain). Regions are CD's extent
   * completion on plate v1.1 7152a8e1 (REGION PROOF
   * d065b35a) converted extent -> center-origin box,
   * the three refined centers (03 · 06 · 10) as CD's
   * completion prints them. Pairings per Call 1:
   * Finding 05 shares Finding 06's region exactly and
   * Finding 11 shares Finding 07's (record layers, their
   * caveats riding their keys); Finding 12 seats on its
   * own trace box, approximate as the derivations hold
   * it ((0.344, 0.200)-(0.357, 0.260) over the visible
   * scorch streaks). Finding 04's box keys the dark
   * rear-wall field — no fixture resolves at plate
   * grain; the darkness is the condition. Finding 08's
   * box covers the cabinet and both open leaves (the
   * propped condition reads in the leaves; no wedge is
   * pinned as seen). Budget 10 against twelve under
   * commit-pricing (the §2.4 ruling). Names and
   * observations transcribe from the pool verbatim
   * (name · reveal); PLI grades the transcription and
   * the seated pairings on landing.
   */
  {
    id: "scene-2-hardware-floor",
    room: "The Sales Floor — Hardware Store (Group M)",
    brief:
      "A neighborhood hardware store, mid-morning on a delivery day. One open sales floor: paint and solvents along the rear wall, a propane exchange cage inside the front corner, garden supplies at the far end, a main entrance at the front and a second exit at the rear past the stock aisle. The building is sprinklered. Twelve conditions on this floor violate the 2021 IFC — nine stand on the plate; three live in the store's records, reached through the objects and evidence they hang on. Spot each one, name it, then produce the section that goes with it. Twelve findings against ten actions: looking and zooming are free, but every commit — a tap carried through to its citation — spends one action, whether the spot holds a finding or not.",
    budget: 10,
    plate: {
      src: "/lab/scenes/scene-2-hardware-floor.png",
      alt: "The hardware store sales floor from the front: the daylit main entrance at the front, the propane exchange cage in the front corner, paint and solvents along the rear wall running dark, garden supplies at the far end.",
    },
    findings: [
      {
        id: "hw-01",
        name: "Rear exit door swings against egress travel",
        category: "Means of egress",
        observation: "The rear exit door swings into the store. It serves the whole sales floor — well over fifty people on a Saturday — and it opens against the direction anyone leaving would travel, into a stock aisle that narrows the swing. During the delivery rush you watch two customers push out through it, one at a time, working against the door.",
        region: { cx: 41.25, cy: 45.65, w: 10.5, h: 31.7 },
        keys: {
          "FI-2021": {
            citation: "IFC §1010.1.2.1",
            requirement: "At an occupant load of fifty or more, an egress door swings in the direction of egress travel — crowd pressure has to push the door open, not pin it shut against the people behind it.",
            correction: "Rehang or reverse the door so it swings in the direction of egress travel.",
            accept: ["1010.1.2.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "hw-02",
        name: "Main entrance clear opening is 30 inches",
        category: "Means of egress",
        observation: "The main entrance is a single door, and measured the way the code measures — door open at ninety degrees, face of the door to the stop — its clear opening is thirty inches. The approved plan in the file shows the entrance as built; the tape in your hand is the finding.",
        region: { cx: 13.6, cy: 43.15, w: 10.8, h: 80.7 },
        keys: {
          "FI-2021": {
            citation: "IFC §1010.1.1",
            requirement: "Thirty-two inches of clear width is the floor for an egress door, measured on the opening the door actually leaves — door open at ninety degrees, face of the door to the stop; a nominal door size is not a clear opening.",
            correction: "Restore the entrance's clear opening to not less than 32 inches, measured as the code measures it; the key credits the restored measured opening and grades no method of achieving it.",
            accept: ["1010.1.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "hw-03",
        name: "Exit sign letters undersized over the rear exit",
        category: "Exit signage",
        observation: "The exit sign over the rear door is lit, and it is wrong: the letters stand about four inches tall, a hardware-store sign on a commercial door. From the paint aisle — the far end of the room, in the flat light of a working morning — the word is a red smudge you can find only because you already know it is there.",
        region: { cx: 36.95, cy: 27.7, w: 1.9, h: 4.2 },
        keys: {
          "FI-2021": {
            citation: "IFC §1013.6.1",
            requirement: "Exit sign letters are not less than 6 inches with a ¾-inch stroke — the minimum that keeps an exit legible down an aisle, in smoke, to a person who does not know the building; a sign can be present, powered, and illuminated and still fail on legibility.",
            correction: "Replace the sign with one whose letters meet the standard — not less than 6 inches, ¾-inch stroke.",
            accept: ["1013.6.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "hw-04",
        name: "Egress illumination switched off during open hours",
        category: "Means of egress",
        observation: "The rear half of the floor runs dark in the daytime: the aisle lighting over the paint and stock aisles is off, and stays off while customers shop by the spill from the front windows. The owner is frank about it — the back lights are on a switch by the register, and the switch is an economy.",
        region: { cx: 56, cy: 33, w: 14, h: 12 },
        keys: {
          "FI-2021": {
            citation: "IFC §1008.2",
            requirement: "Means of egress illumination is maintained at all times the space is occupied — it is not a nighttime feature, and it is not switched as an economy.",
            correction: "Restore and maintain the means of egress illumination whenever the space is occupied — the rear aisles lit during open hours.",
            accept: ["1008.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "hw-05",
        name: "Emergency lighting failed its duration test — died at twenty minutes",
        category: "Means of egress",
        observation: "The emergency lighting test record in the file tells a plain story: at the last annual test the units lit on cue — and were dark again in about twenty minutes. The owner remembers the night the power went out in a storm last winter, how the back of the store went black while customers were still in it. Nothing since has been re-tested.",
        region: { cx: 68.15, cy: 18.45, w: 2.9, h: 5.7 },
        keys: {
          "FI-2021": {
            citation: "IFC §1008.3.4",
            requirement: "Ninety minutes is the required endurance for emergency egress illumination; a system that dies at twenty minutes fails its test even if every fixture lights — the test is duration, not ignition.",
            correction: "Restore the system's endurance and prove it by re-test at 90 minutes; the cure credited is a passed duration test, not a specified repair.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["1008.3.4"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "hw-06",
        name: "Manual pull station mounted above the reach band",
        category: "Fire alarm",
        observation: "The pull station by the rear exit is mounted with its operable part up around fifty-eight inches — chest height on a tall man, installed over a stock shelf that has since moved. It is the room's rear station, and reaching it means reaching up, over the shelf edge, in whatever conditions made you need it.",
        region: { cx: 68.15, cy: 18.45, w: 2.9, h: 5.7 },
        keys: {
          "FI-2021": {
            citation: "IFC §907.4.2.2",
            requirement: "The operable part of a manual alarm box sits between 42 and 48 inches above the finished floor — within reach of standing adults and wheelchair users alike, at a height people can find by expectation in smoke.",
            correction: "Remount the station with its operable part between 42 and 48 inches above the finished floor.",
            accept: ["907.4.2.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "hw-07",
        name: "Pool oxidizer stored against flammable solvents",
        category: "Hazardous materials",
        observation: "In the rear aisle, cases of pool chlorinating oxidizer are stacked directly against the solvent and paint-thinner stock — one shared pile, organized by what arrived on the same pallet. The owner stocks by delivery, not by chemistry. Two summers ago a leaking thinner can in this aisle flashed when it was knocked open; nobody was hurt, and the pile was rebuilt the same way.",
        region: { cx: 29.05, cy: 64.3, w: 17.5, h: 23 },
        keys: {
          "FI-2021": {
            citation: "IFC §5003.9.8",
            requirement: "Incompatible materials are segregated or separated as the code requires — quantities govern how much regulation applies, but compatibility governs whether materials may sit together at all.",
            correction: "Segregate or separate the incompatible materials as the code requires — the oxidizer stock and the flammable-solvent stock no longer stored together; the key carries no separation distance and credits none.",
            accept: ["5003.9.8"],
            source: "https://up.codes/viewer/2021_ifc/chapter-50",
          },
        },
      },
      {
        id: "hw-08",
        name: "Flammable-liquids cabinet doors propped open",
        category: "Hazardous materials",
        observation: "The flammable-liquids cabinet is a good listed cabinet with its doors wedged open on a paint stick, cans staged in the opening for a busy morning. The file agrees it is a habit, not an accident: the cabinet's doors were cited, in nearly these words, at the last inspection.",
        region: { cx: 70.25, cy: 53.75, w: 12.5, h: 27.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §5704.3.2",
            requirement: "The cabinet's protection is its listed construction, its closed self-latching doors, and its quantity ceiling together; propped doors convert the cabinet into an open shelf — the protection exists on the label and nowhere else.",
            correction: "Restore the cabinet's protection whole: doors closed and self-latching, the wedges out, nothing staged in the opening.",
            accept: ["5704.3.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-57",
          },
        },
      },
      {
        id: "hw-09",
        name: "Propane exchange cylinders standing unsecured",
        category: "Hazardous materials",
        observation: "Inside the exchange cage, returned propane cylinders stand in a loose group — upright, full and empty together, nothing restraining any of them. You watch an employee set a returned cylinder down among them and steady it with a hand until it settles, the way you steady something you know wants to fall.",
        region: { cx: 85.05, cy: 74.8, w: 29.5, h: 48 },
        keys: {
          "FI-2021": {
            citation: "IFC §5303.5.3",
            requirement: "Cylinders are secured against falling — nested, chained, strapped, or otherwise restrained — whenever stored or in use and not connected to a system; a falling cylinder breaks at the valve and becomes a rocket.",
            correction: "Secure the cylinders against falling, by any of the key's named means, whenever stored or in use and not connected.",
            accept: ["5303.5.3"],
            source: "https://up.codes/viewer/2021_ifc/chapter-53",
          },
        },
      },
      {
        id: "hw-10",
        name: "Farthest corner beyond extinguisher travel distance",
        category: "Fire extinguisher",
        observation: "The garden aisle's far corner is a long walk from any extinguisher. Paced along the aisles — the path a person would actually travel — it is about a hundred and ten feet to the nearest Class A unit, by the front register. The floor plan in the file shows a second unit once stood at the rear; its bracket is still on the post, empty.",
        region: { cx: 92.9, cy: 38.65, w: 2, h: 7.3 },
        keys: {
          "FI-2021": {
            citation: "IFC Table 906.3(1)",
            requirement: "Seventy-five feet, measured along the actual path of travel — never a straight line through shelving — is the Class A ceiling in a light-hazard occupancy; distribution is the requirement, and an extinguisher restored to the rear position is what restores it.",
            correction: "Restore the distribution: an extinguisher restored to the rear position (its bracket stands on the post) so no point on the floor lies beyond 75 feet along the actual path of travel from a Class A unit.",
            accept: ["906.3(1)"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "hw-11",
        name: "Safety data sheets not readily available on the premises",
        category: "Hazardous materials",
        observation: "Ask for the safety data sheets for the solvents, oxidizers, and aerosols on the floor and the answer is a geography lesson: the binder lives at the owner's other store, across town, and 'everything's in there.' Nothing in this building answers for the materials this building sells.",
        region: { cx: 29.05, cy: 64.3, w: 17.5, h: 23 },
        keys: {
          "FI-2021": {
            citation: "IFC §407.2",
            requirement: "Safety data sheets are readily available on the premises for the regulated materials present — the inspector's and the first responder's source for what a material is and how it behaves; sheets at another address are useless at 2 a.m.",
            correction: "Make the safety data sheets for the regulated materials present readily available on these premises — where the materials are.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["407.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-4",
          },
        },
      },
      {
        id: "hw-12",
        name: "Hot work done in the rear aisle without the 35-foot clearance or a permit record",
        category: "Ignition sources",
        observation: "The owner tells it as a favor done quickly: last week a welder repaired the stock-aisle racking in place, mid-morning, with the paint stock where it always stands — well inside thirty-five feet, nothing moved, nothing shielded. There is no hot work permit in the file, and no fire watch record. The scorch-bright patch on the racking's upright is still visible behind the thinner cans.",
        region: { cx: 35.05, cy: 23, w: 1.3, h: 6 },
        keys: {
          "FI-2021": {
            citation: "IFC §3504.1.1",
            requirement: "Before hot work, combustible materials within 35 feet are moved, or protected with approved covers or shields where moving is not possible — under the hot-work permit process, whose elements (the clearance, the permit, the fire watch) are the provision's own.",
            correction: "Bring the practice under the provision before any further hot work — the 35-foot clearance or shielding, under the permit process; no retroactive cure is credited, because the act already ran.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["3504.1.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-35",
          },
        },
      },
    ],
  },
  /**
   * SCENE 1 of the plate library (Nov 10, 2026): the
   * DINING ROOM (Group A-2), on the Division's pool of
   * record (PLI-verified — passed whole by Eric):
   * twelve findings, eleven distinct pinpoints
   * (section 901.6 serving two findings, as keyed).
   * Seated in Tranche 2 of the plate round build,
   * FI-2021 only — the FI-2024 and CFI-NFPA forms
   * stand authored and PLI-verified in their own
   * filings (Nov 8-9, 2026) and seat by a later form
   * act; they do not offer here. Keys derive from the
   * pool's explains at ViolationKey grain (the
   * Division's Scene 2 derivation discipline:
   * requirement from the explain at its strength,
   * correction from the corrective content the ground
   * carries); PLI grades the derivation on landing.
   * Regions are CD's Scene 1 staging map (REGION
   * PROOF 244f7ed8) on the seated v5 plate 10363798,
   * converted extent -> center-origin box. Pairings
   * per the conformed Call 1 (form-calls filing
   * 749dcf10, its section 6 rider) and PLI's
   * correction: Finding 09
   * (extinguisher-inspection-lapsed) takes its OWN
   * object's region — CD's seat 11, the kitchen-pass
   * extinguisher - the cc-10 form; mounted-high keeps
   * its own region unpaired. Finding 07
   * (sprinkler-records-unavailable) layers on the
   * painted sprinkler's region (CD's matte-wedge
   * seat; PLI graded the pool's head is the matte
   * wedge, not the chrome pendant at QA's grounding
   * point); both record keys carry the family's
   * caveat verbatim. Finding 12
   * (occupant-load-not-posted) seats on the entrance
   * wall's posting field — the keyed absence takes
   * the region where the sign belongs. Nesting, as
   * CD named it: Finding 03's courtyard box sits
   * inside Finding 01's chained-door box (the gate
   * seen through the chained doors), and the seated
   * data preserves the nesting exactly as staged.
   * Resolution at the shared area runs in the
   * engine's standing pool order — the container's
   * commit first, the nested finding on the next
   * commit at the point; CD's smaller-box preference
   * stands named for PLI's grade, and no engine byte
   * moves in this tranche.
   * Budget 10 against twelve under commit-pricing
   * (the section 2.4 ruling). Names and observations
   * transcribe from the pool verbatim (name ·
   * reveal); PLI grades the transcription, the
   * derived keys, and the seated pairings on landing.
   */
  {
    id: "scene-1-dining-room",
    room: "The Dining Room — Restaurant (Group A-2)",
    brief:
      "A neighborhood restaurant, forty minutes before the dinner rush. One dining room: 1,500 square feet, tables set for a hundred, a main entrance at the front and a second exit at the rear, through a short corridor past the dry-storage alcove. The building is sprinklered. Twelve conditions in this room violate the 2021 IFC — ten stand on the plate; two live in the room's records, reached through the objects and systems they hang on. Spot each one, name it, then produce the section that goes with it. Twelve findings against ten actions: looking and zooming are free, but every commit — a tap carried through to its citation — spends one action, whether the spot holds a finding or not.",
    budget: 10,
    plate: {
      src: "/lab/scenes/scene-1-dining-room.png",
      alt: "The dining room before service: tables set for the rush, the rear exit doors chained through their panic bar, storage crowding the walls and the corridor side, the fenced courtyard beyond the glass.",
    },
    findings: [
      {
        id: "dr-01",
        name: "Rear exit chained and padlocked",
        category: "Means of egress",
        observation: "The rear exit door is chained through its panic bar and padlocked, mid-service. The manager doesn't hide it: they chain it when the kitchen gets busy so nobody walks out on a check — and a break-in last spring is why the chain never came off.",
        region: { cx: 54, cy: 50, w: 9.6, h: 28 },
        keys: {
          "FI-2021": {
            citation: "IFC §1010.2",
            requirement: "The rule is absolute in an occupied building: the exit door opens readily from the inside, in one motion, with nothing in the occupant's pocket or memory — an exit a person inside cannot open without a key, a tool, or insider knowledge is not an exit; it is a wall with a sign on it. The bank's own gloss on this section calls chains and keyed deadbolts on an occupied exit imminent-hazard violations.",
            correction: "Remove the chain and padlock; the exit stands openable from the inside, in one motion, at all times the building is occupied.",
            accept: ["1010.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "dr-02",
        name: "Storage in the exit access corridor",
        category: "Means of egress",
        observation: "The short corridor to the rear exit is doing double duty as storage: cases of napkins and glassware, a spare high chair, bus tubs stacked along one wall. What's left of the corridor is a single-file squeeze — and the last inspection report in the file cited this same corridor for the same thing.",
        region: { cx: 67.75, cy: 60.5, w: 17.5, h: 38 },
        keys: {
          "FI-2021": {
            citation: "IFC §1003.6",
            requirement: "Egress is a maintained condition, not a feature checked once at construction: exit access corridors stay clear for their full required width at all times the building is occupied, and they are never storage — not for an hour, not for a shift.",
            correction: "Clear the corridor of storage and keep its full required width open at all times the building is occupied.",
            accept: ["1003.6"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "dr-03",
        name: "Exit discharge trapped in a locked courtyard",
        category: "Means of egress",
        observation: "Through the rear door's window you can see where the exit actually ends: a fenced courtyard, its only gate padlocked, opening onto an alley that dead-ends short of the street. The manager confirms the gate stays locked. Last winter's alarm activation put a dining room full of people in that courtyard, in the cold, until staff worked the locks.",
        region: { cx: 52.65, cy: 44.75, w: 3.7, h: 10.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §1028",
            requirement: "Egress is not complete at the exit door: the discharge is part of the system, and it must deliver people all the way to a public way — a fenced yard with a locked gate is a trap wearing an exit sign. Even if the rear door itself opened freely, this exit fails at its last ten feet.",
            correction: "Restore the discharge so it delivers people all the way to a public way — the exit's path no longer ends at a locked gate in a fenced yard.",
            accept: ["1028"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "dr-04",
        name: "Exit sign over the rear exit is dark",
        category: "Exit signage",
        observation: "The exit sign over the rear door never lights. In the walkthrough it's a dead box over the door; when the house lights drop for service it's worse — the front of the room glows with its sign and the rear exit simply isn't marked in the dark.",
        region: { cx: 53.5, cy: 34.15, w: 4.4, h: 6.1 },
        keys: {
          "FI-2021": {
            citation: "IFC §1013.1",
            requirement: "Exit signs are placed and illuminated so they are visible along the exit access — a sign that doesn't light isn't a sign, it's a fixture.",
            correction: "Restore the sign's illumination so it is visible along the exit access — it lights, or it doesn't.",
            accept: ["1013.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
      {
        id: "dr-05",
        name: "Sprinkler head painted over",
        category: "Fire protection systems",
        observation: "One sprinkler head over the dining room wears the room's new paint — a clean, even coat of the same warm gray as the ceiling, bulb and frame alike. The repaint is recent; the whole room was done after a small kitchen fire last year put smoke damage on the ceiling.",
        region: { cx: 48.35, cy: 28.9, w: 3.1, h: 3 },
        keys: {
          "FI-2021": {
            citation: "IFC §901.6",
            requirement: "Paint insulates the heat-responsive element and changes how — and whether — the sprinkler operates; a painted head is no longer the listed sprinkler its system was built with.",
            correction: "Replace the head with a new listed sprinkler of the correct type and temperature rating — the correction is never 'scrape it': there is no field cleaning that restores a listed sprinkler.",
            accept: ["901.6"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "dr-06",
        name: "Manual pull station blocked by the host stand",
        category: "Fire alarm access",
        observation: "The manual pull station by the main entrance is behind the host stand's menu tower and a potted olive tree — during service, with the host working the stand, you'd have to move furniture and explain yourself to reach it. It is the only pull station in the room.",
        region: { cx: 92.75, cy: 48.6, w: 3.7, h: 5.8 },
        keys: {
          "FI-2021": {
            citation: "IFC §907.4.2.2",
            requirement: "Pull stations live at the exits because that is the path people take: a person who finds a fire activates the alarm on the way out. The placement rule carries the condition in the same breath — conspicuous and unobstructed, within 5 feet of the exit doorway.",
            correction: "Clear the screening and keep the station conspicuous and unobstructed at the exit doorway — a station you have to excavate is a station the room effectively doesn't have.",
            accept: ["907.4.2.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "dr-07",
        name: "Sprinkler inspection and test records cannot be produced",
        category: "Fire protection systems",
        observation: "The file request comes back empty. No sprinkler inspection, testing, or maintenance records for this building — the manager waves it off: the contractor 'handles all that,' and nothing the contractor produces ever lands in the building's hands.",
        region: { cx: 48.35, cy: 28.9, w: 3.1, h: 3 },
        keys: {
          "FI-2021": {
            citation: "IFC §901.6",
            requirement: "Maintenance is the owner's obligation, and the records are the proof: an inspector who cannot see current inspection and test records cannot verify the system is being maintained — and that is itself a citable deficiency, not a paperwork technicality.",
            correction: "Produce the system's current inspection, testing, and maintenance records and keep them in the building's hands — 'the contractor has it' is the sentence this finding is written about.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["901.6"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "dr-08",
        name: "Storage stacked into the sprinkler pattern",
        category: "Sprinkler clearance",
        observation: "In the dry-storage alcove off the corridor, cases of oil, napkins, and take-out containers climb the shelving to within a hand's width of the sprinkler head. The manager's explanation is a schedule: deliveries come Tuesdays, and by Monday the stack is at the ceiling.",
        region: { cx: 13, cy: 35.25, w: 17, h: 15.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §315.3.1",
            requirement: "Eighteen inches below the deflector is the clearance that lets the sprinkler's spray pattern develop and throw water over the area it protects; storage pushed up into the pattern shadows everything under it — the system is present, charged, and unable to perform over the very stack most likely to be burning.",
            correction: "Bring the storage down to at least 18 inches below the deflector and keep it there.",
            accept: ["315.3.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-3",
          },
        },
      },
      {
        id: "dr-09",
        name: "Extinguisher monthly inspections lapsed",
        category: "Fire extinguisher",
        observation: "The extinguisher by the kitchen pass wears its tag like a formality: the monthly inspection grid is blank for the past eight months. The file agrees — no service invoices, no inspection log, nothing since last year's annual visit.",
        region: { cx: 31.6, cy: 54.75, w: 2.8, h: 9.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §906.2",
            requirement: "Two different service rhythms apply, and merging them is the classic miss: a quick visual inspection — in place, accessible, gauge in the green, no damage — at least monthly, recorded on the tag; and a thorough annual maintenance by the service company.",
            correction: "Restore the monthly inspection rhythm, recorded on the tag: eight blank months is a maintenance-program deficiency that belongs to the owner, and it is how charged, ready extinguishers quietly become decorations.",
            caveat: "Record finding — this condition was in the object's record, not on the plate; the debrief states it so no learner reads a record miss as a seeing failure.",
            accept: ["906.2"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "dr-10",
        name: "Extinguisher mounted above the reach limit",
        category: "Fire extinguisher",
        observation: "The extinguisher by the front door is mounted high over the host stand's shelf — its top is up around six feet, handle above most people's shoulder. It reads as décor. Getting it down in a hurry means stretching, on tiptoe, over a shelf of menus.",
        region: { cx: 92.95, cy: 16.75, w: 5.3, h: 19.1 },
        keys: {
          "FI-2021": {
            citation: "IFC §906.9.1",
            requirement: "Extinguishers of 40 pounds or less mount with the top no higher than 5 feet — heavier units drop to 3½ — so the person who needs one can lift it off the bracket safely, in a hurry, without climbing the furniture.",
            correction: "Remount the unit with its top no higher than 5 feet, where it can be lifted off the bracket safely in a hurry — the unit is present, charged, and correctly tagged; only its height fails.",
            accept: ["906.9.1"],
            source: "https://up.codes/viewer/2021_ifc/chapter-9",
          },
        },
      },
      {
        id: "dr-11",
        name: "Extension cord under the carpet runner",
        category: "Electrical safety",
        observation: "A carpet runner at the host stand lies suspiciously flat over a suspiciously straight line. Under it: an extension cord feeding the point-of-sale display, with an unapproved multiplug adapter splitting it to the menu board and a phone charger. When the display wakes for service, the whole arrangement goes live under foot traffic.",
        region: { cx: 78, cy: 94.75, w: 13, h: 8.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §603.6",
            requirement: "Flexible cords are for temporary, portable use — plugged straight into a permanent receptacle, visible, and protected from damage. The moment a cord becomes the wiring method — run under a covering, daisy-chained through adapters — it is an electrical hazard the inspector cites.",
            correction: "Take the cord out from under the runner and the unapproved multiplug adapter out with it — a runner over a cord is how the damage stays invisible until it isn't.",
            accept: ["603.6"],
            source: "https://up.codes/viewer/2021_ifc/chapter-6",
          },
        },
      },
      {
        id: "dr-12",
        name: "Occupant load not posted",
        category: "Means of egress",
        observation: "Nowhere near the main entrance is the room's occupant load posted. The determination is in the file — 1,500 net square feet at 15 per occupant: 100 — but the wall by the door carries a framed review, a specials board, and a certificate of occupancy for the building's original tenant. Nothing in the room tells staff or patrons what this room is allowed to hold.",
        region: { cx: 15.75, cy: 18.25, w: 28.5, h: 35.5 },
        keys: {
          "FI-2021": {
            citation: "IFC §1004.9",
            requirement: "In an assembly occupancy the occupant load is posted in a conspicuous place near the main exit, so staff, patrons, and inspectors can check the room against its limit at a glance — the posting is what turns a calculation into a limit people can act on.",
            correction: "Post the room's occupant load — 100, the determination in the file — in a conspicuous place near the main exit; the number existing in a drawer does the room no good.",
            accept: ["1004.9"],
            source: "https://up.codes/viewer/2021_ifc/chapter-10",
          },
        },
      },
    ],
  },
];
