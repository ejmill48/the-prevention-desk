import type { FirstYearMarkThresholds } from "./first-year-mark";

/**
 * A2-08 (Audit Wave, Batch 1) — ROOKIE LINE: SCBA DRILL AND
 * RECALL PACK. The pack seats in the Lab at /lab/rookie-scba.
 *
 * CONTENT OF RECORD: the Division's staged artifact (files/
 * Audit Wave - A2-08 ROOKIE LINE SCBA PACK (Staged) -
 * 2026-11-10.json · 18,358 B · sha256 7376aff4…) is copied
 * BYTE-IDENTICAL at data/audit-activities/a2-08-rookie-scba.json
 * — ingested, never re-authored — and transcribed below from
 * those seated bytes by generator (the A2-12 seating's data
 * pattern; no hand transcription). The artifact's id field is
 * its source id in the staged JSON (SB-R11 +ALT — the "+ALT"
 * rides inside the artifact's id, kept verbatim). Authoring
 * record: Division, Nov 10, 2026 (joint record afed1c67…,
 * riders included).
 *
 * THE VERIFICATION CHAIN, whole before seating:
 *  - PLI's CHECK sustained the census (Area 4, ff1-039…052,
 *    read whole), the anatomy (study card + recall 12 = 10 +
 *    2 banked alternates + application 6 + geometry 6 +
 *    safety beat 6 = 30 scored items), and every key ∈ its
 *    options (60 of 60 across both packs) — and charged ONE
 *    presentation conform: the key stood at options[0] in 59
 *    of 60 items across the two packs.
 *  - THE KEY-POSITION CONFORM (Division, on PLI's check):
 *    option order only redistributed to a balanced seating —
 *    A ×9 · B ×9 · C ×6 · D ×6 in this pack — every content
 *    byte unmoved (stems, option texts, keys-as-text, sources,
 *    safety scoring). The artifact seated here is the LANDED
 *    post-conform file (7376aff4…), never the pre-conform
 *    94052f08….
 *  - PLI's RE-VERIFICATION landed clean: positions recomputed,
 *    content-identity against the custodied pre-images on all
 *    60 items across both packs.
 *  - SB-S5's joint sourcing (ff1-045 + the Radio Reports
 *    stock's keyed PAR items) is printed on the item, exactly
 *    as disclosed and sustained.
 *  - NOT HELD (NH-SB-1…4) stands on the pack's face below:
 *    cylinder durations/pressures in figures · the low-air
 *    activation point · fit-test numbers · transfill steps.
 *
 * GROUND: the ff1 bank (sha256 c16402ad… at authoring), read
 * only, unmoved by this seating.
 *
 * THE FIRST-YEAR MARK for this pack rides the shared mechanic
 * (lib/first-year-mark.ts) with the thresholds at the foot of
 * this module, from the seated specification
 * (data/audit-activities/a2-08-first-year-mark.json ·
 * ce4a9a40…): recall 8 of 10 with zero-miss keys SB-R01 ·
 * SB-R02 · SB-R08; drill application + geometry 10 of 12;
 * safety 6 of 6 zero-miss; pace 15 of 18 inside 15 seconds.
 * The numbers are Division design parameters — never corpus
 * facts, never presented as such.
 *
 * SERVING STATE: the pack stands BUILT in the Lab, HIDDEN
 * behind LAUNCH_HIDDEN_LAB (lib/launch-state.ts) inside the
 * Lab batch gate as the line stands — its route renders the
 * honest withheld face until the review chain's unhide act
 * (deleting that entry) restores it. Unhide is not this
 * build's act.
 */

export interface RookiePackItem {
  id: string;
  stem: string;
  options: string[];
  /** The keyed option's TEXT, as the artifact names it
   *  (the ladder pack's form carries the key as an index;
   *  these artifacts name the text — the presentation
   *  conform re-seated positions against it). */
  key: string;
  source: string;
  /** The safety beat's items carry the staged flag: their
   *  subtotal scores separately, and the Mark's safety
   *  clause reads it as a zero-miss element. */
  scoredSeparately?: boolean;
}

export const PACK = {
  id: "rookie-scba",
  name: "Rookie Line — SCBA Drill and Recall Pack",
  family: "Area 4 — PPE & SCBA (ff1-039…052)",
  form: "study card + recall run + drill layer (application · placement geometry · safety beat), the ladder pack's shape",
} as const;

export const STUDY_CARD = {
  id: "SB-C1",
  title: "THE SET CARD",
  instruction: "Write first: from memory, write each part of the set and what it does. Then check the card. The written miss is the one the run fixes.",
  rows: [
    {
      part: "Cylinder",
      knowItBy: "The air supply itself — a finite store the wearer spends",
      designatedBy: "Its remaining pressure, read on the gauges and the HUD — air is managed by what is left, never by time in",
    },
    {
      part: "Regulator + bypass (purge) valve",
      knowItBy: "Delivers air on demand; the bypass is the emergency path found by feel",
      designatedBy: "The bypass delivers air manually if the regulator fails — a get-out function, never a comfort adjustment",
    },
    {
      part: "Facepiece + HUD",
      knowItBy: "The seal is the system; the HUD shows air status in peripheral vision",
      designatedBy: "A clean seal on clean skin — hair in the sealing area breaks it; the HUD exists so checking air never interrupts work",
    },
    {
      part: "PASS device",
      knowItBy: "Senses the absence of motion and escalates to a loud audible alarm",
      designatedBy: "Armed — turned on with the SCBA, every entry; a sounding PASS is treated as a mayday until proven otherwise",
    },
    {
      part: "Harness + straps",
      knowItBy: "Carries the set's weight (roughly 25–35 lb) and keeps it seated",
      designatedBy: "Sound and adjusted at the pre-use check — a failed strap is a failed set",
    },
    {
      part: "Low-air warning",
      knowItBy: "The emergency reserve signal",
      designatedBy: "The exit is planned to finish BEFORE it sounds — the reserve is for the escape, not the work",
    },
  ],
  sources: "ff1-040 · ff1-041 · ff1-042 · ff1-044 · ff1-046 · ff1-048 · ff1-049",
} as const;

export const RECALL: RookiePackItem[] = [
  {
    id: "SB-R01",
    stem: "It senses the absence of motion — typically after roughly 30 seconds — and escalates to a loud audible alarm that search teams follow by ear.",
    options: [
      "The heads-up display (HUD)",
      "The PASS device",
      "The bypass valve",
      "The low-air warning",
    ],
    key: "The PASS device",
    source: "ff1-040",
  },
  {
    id: "SB-R02",
    stem: "It is an emergency reserve signal, not an exit cue. Sound practice plans the exit to finish before it ever sounds.",
    options: [
      "The PASS alarm",
      "The cylinder gauge",
      "The low-air warning",
      "The HUD",
    ],
    key: "The low-air warning",
    source: "ff1-041",
  },
  {
    id: "SB-R03",
    stem: "Found by feel, in gloves, in zero visibility, it opens a direct path from the cylinder to the facepiece when the demand regulator fails.",
    options: [
      "The bypass (purge) valve",
      "The HUD",
      "The PASS device",
      "The cylinder valve",
    ],
    key: "The bypass (purge) valve",
    source: "ff1-046",
  },
  {
    id: "SB-R04",
    stem: "It puts the cylinder's air status in the wearer's peripheral vision, so checking air becomes a glance that never interrupts the work.",
    options: [
      "The PASS device",
      "The bypass valve",
      "The heads-up display (HUD)",
      "The facepiece skirt",
    ],
    key: "The heads-up display (HUD)",
    source: "ff1-049",
  },
  {
    id: "SB-R05",
    stem: "Everything the set does assumes it: hair in its area props it open and lets contaminated air leak inward with every breath, whatever the strap tension.",
    options: [
      "The harness adjustment",
      "The regulator demand",
      "The cylinder pressure",
      "The facepiece-to-skin seal",
    ],
    key: "The facepiece-to-skin seal",
    source: "ff1-048",
  },
  {
    id: "SB-R06",
    stem: "An independent air supply — cylinder, regulator, and facepiece, often with a transfill hose — carried to a downed firefighter whose own set has failed or emptied.",
    options: [
      "A rapid intervention (RIT) pack",
      "A spare cylinder cache",
      "The PASS device",
      "A second facepiece",
    ],
    key: "A rapid intervention (RIT) pack",
    source: "ff1-051",
  },
  {
    id: "SB-R07",
    stem: "A deployable handle and harness loop at the back of the coat's neck, so the first rescuer starts the drag in seconds without rigging webbing.",
    options: [
      "The PASS device",
      "The RIT pack",
      "The halyard",
      "The drag rescue device (DRD)",
    ],
    key: "The drag rescue device (DRD)",
    source: "ff1-050",
  },
  {
    id: "SB-R08",
    stem: "Which statement about the set is TRUE?",
    options: [
      "It protects the skin against absorbed chemicals as well as the airway",
      "It supplies air for a limited duration, adds roughly 25–35 lb of weight, and restricts vision and communication — protection with stated limits",
      "It supplies air indefinitely while the cylinder valve is open",
      "Its weight and vision limits are training inconveniences, not planning facts",
    ],
    key: "It supplies air for a limited duration, adds roughly 25–35 lb of weight, and restricts vision and communication — protection with stated limits",
    source: "ff1-042",
  },
  {
    id: "SB-R09",
    stem: "Before entry, partners check each other at the hood-to-facepiece interface, the collar, the wrists, and the coat-to-pant overlap, because:",
    options: [
      "The check is a courtesy that speeds donning",
      "Gaps matter only in flashover conditions",
      "Burn injuries concentrate where the ensemble's layers gap or overlap incorrectly — and a wearer cannot see all of their own gaps",
      "The ensemble protects equally wherever its layers sit",
    ],
    key: "Burn injuries concentrate where the ensemble's layers gap or overlap incorrectly — and a wearer cannot see all of their own gaps",
    source: "ff1-052",
  },
  {
    id: "SB-R10",
    stem: "In the turnout coat, the layer that provides most of the thermal insulation — the batt that slows heat transfer — is:",
    options: [
      "The thermal liner",
      "The outer shell",
      "The moisture barrier",
      "The trim",
    ],
    key: "The thermal liner",
    source: "ff1-047",
  },
  {
    id: "SB-R11 +ALT",
    stem: "Respiratory protection at Firefighter I, whenever the atmosphere is or may be hazardous, means:",
    options: [
      "A dust mask for light smoke",
      "A dust mask doubled for heavy smoke",
      "Any filter the firefighter prefers",
      "The SCBA — a dust mask provides zero protection against the gases and oxygen deficiency of a structure fire",
    ],
    key: "The SCBA — a dust mask provides zero protection against the gases and oxygen deficiency of a structure fire",
    source: "ff1-039",
  },
  {
    id: "SB-R12 +ALT",
    stem: "Two-in/two-out, stated exactly:",
    options: [
      "Two firefighters inside, and any two personnel outside on any task",
      "At least two firefighters enter and work together in communication, and at least two equipped firefighters remain outside, dedicated and ready to perform rescue",
      "One firefighter inside with a partner watching from the doorway",
      "Two crews enter together whenever staffing allows",
    ],
    key: "At least two firefighters enter and work together in communication, and at least two equipped firefighters remain outside, dedicated and ready to perform rescue",
    source: "ff1-045",
  },
];

export const DRILL_APPLICATION: RookiePackItem[] = [
  {
    id: "SB-A1",
    stem: "Mid-entry, your regulator fails — free-flow stops, the mask pulls hard. First move:",
    options: [
      "Work the bypass valve — air by hand while you exit on it",
      "Remove the facepiece and breathe the room through your hood",
      "Finish the search pattern, then report it at the door",
      "Switch to your partner's regulator",
    ],
    key: "Work the bypass valve — air by hand while you exit on it",
    source: "ff1-046",
  },
  {
    id: "SB-A2",
    stem: "Your crew is deep in a commercial occupancy and your gauge shows the reserve shrinking toward the low-air point. Sound practice:",
    options: [
      "You are already late — the exit was planned to finish before the low-air warning; move out now, reserve intact for the escape",
      "Work until the warning sounds, then exit on the reserve",
      "Hand your remaining air to the junior member and share on the way out",
      "Ignore the gauge; the HUD is only advisory",
    ],
    key: "You are already late — the exit was planned to finish before the low-air warning; move out now, reserve intact for the escape",
    source: "ff1-041",
  },
  {
    id: "SB-A3",
    stem: "A PASS alarm is sounding somewhere in the smoke ahead of your crew. The standing read:",
    options: [
      "A nuisance alarm; PASS devices false-trip constantly",
      "A mayday until proven otherwise — locate it; search teams follow the alarm by ear",
      "The downed firefighter's partner will handle it",
      "A signal to withdraw all crews immediately",
    ],
    key: "A mayday until proven otherwise — locate it; search teams follow the alarm by ear",
    source: "ff1-040",
  },
  {
    id: "SB-A4",
    stem: "At the RIT position, word comes that the downed firefighter's set has failed. The pack you carry in delivers first:",
    options: [
      "Extrication tools — air waits until the victim is free",
      "Air — the independent supply goes on the victim before extraction, buying the time the disentanglement takes",
      "A thermal imaging camera to find the victim",
      "A second PASS device for the victim",
    ],
    key: "Air — the independent supply goes on the victim before extraction, buying the time the disentanglement takes",
    source: "ff1-051",
  },
  {
    id: "SB-A5",
    stem: "You find the downed firefighter. Before any rigging, the grab that starts the move is:",
    options: [
      "A coat sleeve, pulled hard",
      "The SCBA shoulder strap, searched for by hand",
      "Webbing you rig on the spot",
      "The DRD tab at the back of the coat's neck — the purpose-built drag handle",
    ],
    key: "The DRD tab at the back of the coat's neck — the purpose-built drag handle",
    source: "ff1-050",
  },
  {
    id: "SB-A6",
    stem: "Your partner' hood has pulled off one ear and a glove cuff sits short of the coat sleeve at the door. The act:",
    options: [
      "Note it and enter; the ensemble protects through gaps",
      "Enter and fix it inside where it is warmer",
      "Fix both before entry — the partner check exists because the wearer cannot see their own gaps, and those gaps burn first",
      "Swap partners",
    ],
    key: "Fix both before entry — the partner check exists because the wearer cannot see their own gaps, and those gaps burn first",
    source: "ff1-052",
  },
];

export const DRILL_GEOMETRY: RookiePackItem[] = [
  {
    id: "SB-G1",
    stem: "The wearer's own air picture, kept current without stopping work, is read:",
    options: [
      "On the HUD, in peripheral vision, as a habit across the entry",
      "Only at the door, before entry",
      "Only when the low-air warning sounds",
      "On the partner's cylinder, by asking",
    ],
    key: "On the HUD, in peripheral vision, as a habit across the entry",
    source: "ff1-049",
  },
  {
    id: "SB-G2",
    stem: "The bypass is located and worked:",
    options: [
      "By feel — located blind, in gloves, as drilled at donning",
      "By sight, with a flashlight, when needed",
      "By the partner, from behind",
      "From the gauge cluster",
    ],
    key: "By feel — located blind, in gloves, as drilled at donning",
    source: "ff1-046",
  },
  {
    id: "SB-G3",
    stem: "The seal the whole set depends on sits:",
    options: [
      "Anywhere the straps pull tightest",
      "Over the hood, for speed",
      "On the beard, if the fit test passed once",
      "Facepiece skirt to clean skin — no hair in the sealing area, however tight the straps",
    ],
    key: "Facepiece skirt to clean skin — no hair in the sealing area, however tight the straps",
    source: "ff1-048",
  },
  {
    id: "SB-G4",
    stem: "The standby pair under two-in/two-out stands:",
    options: [
      "Inside, working the adjacent room",
      "Outside, equipped and dedicated to rescue — not committed to tasks that would delay it",
      "At the apparatus, on the pump panel",
      "Wherever the officer needs hands",
    ],
    key: "Outside, equipped and dedicated to rescue — not committed to tasks that would delay it",
    source: "ff1-045",
  },
  {
    id: "SB-G5",
    stem: "The DRD handle deploys from:",
    options: [
      "The SCBA waist belt",
      "The coat's front closure",
      "The back of the coat's neck",
      "The helmet's rear brim",
    ],
    key: "The back of the coat's neck",
    source: "ff1-050",
  },
  {
    id: "SB-G6",
    stem: "The pre-use check reads the set as a go/no-go: the gauges that must agree are:",
    options: [
      "Any two gauges on the apparatus",
      "The cylinder gauge and the remote/HUD reading — disagreement is a no-go until resolved",
      "The last crew's readings",
      "Gauges never need to agree",
    ],
    key: "The cylinder gauge and the remote/HUD reading — disagreement is a no-go until resolved",
    source: "ff1-044",
  },
];

export const SAFETY_BEAT: RookiePackItem[] = [
  {
    id: "SB-S1",
    stem: "The facepiece comes off the last shift with visible contamination on the skirt. The rule:",
    options: [
      "It is cleaned and inspected after use — facepieces are personal-issue hygiene items, never handed over dirty",
      "It passes to the next crew as-is, to protect the seal compound",
      "It is wiped on a sleeve and stored",
      "It is cleaned only at annual inspection",
    ],
    key: "It is cleaned and inspected after use — facepieces are personal-issue hygiene items, never handed over dirty",
    source: "ff1-044",
    scoredSeparately: true,
  },
  {
    id: "SB-S2",
    stem: "After the fire, a coat shows charring and a failed closure. The rule:",
    options: [
      "Hang it for the next call; char is cosmetic",
      "Inspect, clean per the manufacturer, and remove from service anything damaged or contaminated beyond field cleaning",
      "Loan it to the probationary member",
      "Clean it at the next station day",
    ],
    key: "Inspect, clean per the manufacturer, and remove from service anything damaged or contaminated beyond field cleaning",
    source: "ff1-043",
    scoredSeparately: true,
  },
  {
    id: "SB-S3",
    stem: "A firefighter with a full beard is assigned interior work. The rule:",
    options: [
      "Assign with extra strap tension",
      "No interior assignment on the set — the beard breaks the seal and no strap tension seals over it",
      "Assign with a doubled hood",
      "Assign only to the nozzle position",
    ],
    key: "No interior assignment on the set — the beard breaks the seal and no strap tension seals over it",
    source: "ff1-048",
    scoredSeparately: true,
  },
  {
    id: "SB-S4",
    stem: "The PASS on the set you are handed was never armed during the last entry. The rule for yours:",
    options: [
      "PASS arms itself at the first alarm",
      "PASS is optional on short entries",
      "PASS is armed — turned on with the SCBA, every entry — or it protects no one",
      "PASS is armed only for basement work",
    ],
    key: "PASS is armed — turned on with the SCBA, every entry — or it protects no one",
    source: "ff1-040",
    scoredSeparately: true,
  },
  {
    id: "SB-S5",
    stem: "Crews are exiting after a strategy change to defensive. The accountability act that closes the entry is:",
    options: [
      "The crew leader's report — every member accounted for — the PAR discipline the set's work is framed by",
      "Each firefighter radioing out individually when they feel like it",
      "A headcount at the apparatus whenever crews drift out",
      "Nothing — exit is its own accountability",
    ],
    key: "The crew leader's report — every member accounted for — the PAR discipline the set's work is framed by",
    source: "ff1-045 + the Radio Reports stock (PAR keyed ff2-053 · ff1-004)",
    scoredSeparately: true,
  },
  {
    id: "SB-S6",
    stem: "A crew member's set is running noticeably hotter and heavier than drilled — the wearer is winded early and disoriented. The crew's read:",
    options: [
      "Push through; the set makes the firefighter stronger",
      "Remove the set and continue in the hood",
      "Swap cylinders mid-room and continue",
      "The set's limits are real — finite air, 25–35 lb, restricted vision — and a struggling wearer is an exit signal, not a motivation problem",
    ],
    key: "The set's limits are real — finite air, 25–35 lb, restricted vision — and a struggling wearer is an exit signal, not a motivation problem",
    source: "ff1-042",
    scoredSeparately: true,
  },
];

/** Every scored item in the pack, in staged order. */
export const ALL_ITEMS: RookiePackItem[] = [
  ...RECALL,
  ...DRILL_APPLICATION,
  ...DRILL_GEOMETRY,
  ...SAFETY_BEAT,
];

export const NOT_HELD: { id: string; what: string; why: string }[] = [
  {
    id: "NH-SB-1",
    what: "Cylinder rated durations and service pressures in figures",
    why: "The bank keys duration as a limit (finite), never a rating; no duration or pressure figure may key a recall.",
  },
  {
    id: "NH-SB-2",
    what: "The low-air activation point as a percentage or pressure",
    why: "Keyed nowhere in the family; the pack keys the warning's office (reserve signal), not its set point.",
  },
  {
    id: "NH-SB-3",
    what: "Fit-test numbers (fit factors, test intervals)",
    why: "The seal discipline is keyed (ff1-048); fit-test figures are keyed nowhere.",
  },
  {
    id: "NH-SB-4",
    what: "Cylinder change / transfill procedure steps",
    why: "The RIT pack's capability is keyed (ff1-051); its connection procedure is keyed at no grain this pack may cite.",
  },
];

/**
 * THE FIRST-YEAR MARK for this pack — thresholds from the
 * seated specification (data/audit-activities/
 * a2-08-first-year-mark.json, appliesTo.rookie-scba), in the
 * shared mechanic's shape (lib/first-year-mark.ts). The
 * numbers are the Desk's design parameters for this pack,
 * NOT corpus facts; revisable through PLI, never by
 * silent edit.
 */
export const FIRST_YEAR_MARK: FirstYearMarkThresholds = {
  name: "First-Year Mark",
  recall: { count: 8, of: 10, zeroMiss: ["SB-R01", "SB-R02", "SB-R08"] },
  drill: {
    count: 10,
    of: 12, // application + geometry
    safetyCount: 6,
    safetyOf: 6, // zero-miss element
    paceCount: 15,
    paceOf: 18,
    paceSeconds: 15,
  },
};
