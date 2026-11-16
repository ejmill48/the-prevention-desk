import deckJson from "@/data/class-decks/c-5.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c5.ts — CLASS C-5 (Decks Layer, fifth deck):
 * Search & Rescue in Single-Family Structures (the FF-I
 * half of the S&R campaign), the class face's content
 * module, built on the C-1 pattern (lib/class-c1.ts is the
 * form of record; the shared shapes live in
 * lib/class-types.ts).
 *
 * CONTENT OF RECORD: the class's lesson set stands SME-PASSED
 * WHOLE (Nov 5, 2026 — authored by the Division as Tranche 2's
 * fifth set on the Lane H S&R Campaign worksheets of record,
 * PLI-discharged; Eric's Additions 5 + 6 — VEIS (Lesson 3)
 * and Search Methods (Lesson 6) — live inside it at PRIMARY
 * strength, as ruled), and its 32-card deck stands SME-PASSED
 * WHOLE (Nov 6, 2026 — PLI-discharged whole, 0 defects):
 * data/class-decks/c-5.json is a BYTE-IDENTICAL copy of the
 * passed deck file (sha256 e2b48ae3... — the build record
 * carries both hashes), ingested, never re-authored.
 *
 * THE RECONCILIATION the set prints on its face, carried
 * here whole: the Lane H worksheet left the FF-I search
 * JPR's number OWED (its act H-1); the estate's later
 * settlements discharge the identity — the §6.3 settlement
 * of record (21 JPRs; §6.3.9 = search and rescue) and the
 * Core Expansion supplement's seating of this class on the
 * §6.3.9 spine (Nov 5, 2026). This class therefore cites
 * §6.3.9 as its JPR spine. (C-3's fence stands untouched:
 * §6.3.9 was named nowhere in C-3 because C-3's own worksheet
 * bound it; C-5 is the JPR's home class, and the later
 * settlement is this set's authority.)
 *
 * The TC discipline the set carries binds this module: the
 * TC 1–9 numbers are a labeled ORDER-MAPPING (Part III
 * §§5.1–5.9 by document order) wherever they print.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine.
 */

export const C5_DECK: ClassCard[] = deckJson as ClassCard[];

export const C5_CLASS = {
  id: "c-5",
  band: "Training Division · Class C-5",
  title: "Search & Rescue in Single-Family Structures",
  serves:
    "The Firefighter I line — the FF-I half of the Search & Rescue campaign: hands-level technique and the tenability science beneath it, for the firefighter who performs the search. It is the campaign's bank-anchored class, standing on the ff1 bank's Area 8 shelf (Search & Rescue, 12 items, ff1-092–103) — the testing layer beside the training, never the teaching. It presumes C-1 (fire behavior), C-2 (flow paths, isolation), and C-3 (ventilation as enabling act) and spends them without re-teaching them. The campaign's level-split governs whole: execution at FF-I, coordination at FF-II — the coordination altitude (assigning, timing, sequencing searches as an operation) is C-8's, taught here only at the dual-seat awareness the split requires; the live-fire half is likewise C-8's, absent here whole.",
  basis:
    "The FSRI Search & Rescue series, Parts I–III (the single-family experiment body) as the campaign's ground, the Tactical Considerations at their Lane F pins — the TC 1–9 index an ORDER-MAPPING (Part III §§5.1–5.9 by document order, labeled as such wherever cited) · NFPA 1700 (2026) Ch. 13 at its held section pins (§13.5 Search · §13.6 Rescue) · IFSTA Essentials 8e Ch. 11 (Search & Rescue) at chapter level. The JPR spine is NFPA 1010 (2024) §6.3.9 (search and rescue), on the §6.3 settlement of record and the Core Expansion supplement's seating (Nov 5, 2026). Desk-authored teaching throughout — findings restated as technique in the Desk's words; no report, course, or drill-sheet expression lifted.",
  length:
    "A full pass runs about three hours, in sittings — a Division estimate, labeled as one.",
  fences:
    "NFPA 1700 is a GUIDE — guidance, never requirements · the Resource Library's S&R drills are a credited internal author reference only (instructional-use license, never for profit) — this class authors its own drill companions and adapts none of FSRI's sheets · occupant-tenability findings print at the strengths the reports carry, with PLI's F-1 discipline binding (a survivable-space finding is a measured result in studied structures, never a promise about the next room) · the level-split holds — coordination altitude and the live-fire half are C-8's, absent here whole.",
} as const;

export const C5_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "The Search Problem — Tenability Translated to Technique",
    point:
      "The search is not a race across a floor plan; it is a race inside a tenability map that is changing while you move — every technique in this class is that finding wearing gloves.",
  },
  {
    n: 2,
    title: "Oriented Search — The Door-Initiated Method",
    point:
      "Orientation is the method's spine: a reference never surrendered, a room swept by pattern rather than wandered, benchmarks reported — and disorientation treated as an emergency with its own drills, not an embarrassment.",
  },
  {
    n: 3,
    title: "VEIS — Vent, Enter, Isolate, Search",
    point:
      "Eric's Addition 5, at primary strength: vent the target room's window, enter through it, close the room's door before anything else — the isolation is the technique's reason for existing — then search from the protected space.",
  },
  {
    n: 4,
    title: "Isolation of Spaces — The Door in the Searcher's Hand",
    point:
      "Isolation as a craft standard with a specification: a door closed deliberately, its closure verified — latched or held, not swung at — and its state reported when it matters; an isolation that exists only in intention does not appear on the tenability map.",
  },
  {
    n: 5,
    title: "Entry Proximity — Choosing Where to Go In",
    point:
      "TC 5's priced choice: entry points weighed by proximity to the fire compartment — no doctrine of always-near or always-far, and the entry report never optional.",
  },
  {
    n: 6,
    title: "Search Methods — The Menu and Its Indications",
    point:
      "Eric's Addition 6, at primary strength: the menu around the anchored methods — targeted, oriented room-by-room, wide-area/team, secondary — with victim behavior as a first-class input and a chooser's discipline: method named, indication stated, benchmarks set, before the entry.",
  },
  {
    n: 7,
    title: "Removal — Elevation, Speed, and the Pathway Out",
    point:
      "Finding the victim is the midpoint: TC 7 prices elevation and speed on the way out (a victim carried high rides in the layer), and TC 8 makes the pathway a chosen, prepared thing — the way in is not automatically the way out.",
  },
  {
    n: 8,
    title: "Delayed Removal and the Protected Space — When Staying Is the Rescue",
    point:
      "TC 9's hardest judgment: sometimes the fastest rescue is not moving — isolate the victim in a protected space, report the position with precision, and own the door until the pathway prices better than the room.",
  },
];
