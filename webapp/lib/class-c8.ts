import deckJson from "@/data/class-decks/c-8.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c8.ts — CLASS C-8 (Decks Layer, sixth and final
 * deck): Search & Rescue (the FF-II half of the S&R
 * campaign) + Live-Fire Training Safety — the class face's
 * content module, built on the C-1 pattern (lib/class-c1.ts
 * is the form of record; the shared shapes live in
 * lib/class-types.ts). With this build the deck build queue
 * stands complete at six.
 *
 * CONTENT OF RECORD: the class's lesson set was authored by
 * the Division as Tranche 2's sixth and final set (PLI-
 * discharged; Lane J's discharge of the campaign's owed
 * register completing its worksheet supply), and the deck
 * stands PASSED AT THE SEAT on Eric's standing word (Nov 6,
 * 2026 — PLI-discharged whole, 32 verified, 0 defects, no
 * variance or judgment call): data/class-decks/c-8.json is
 * a BYTE-IDENTICAL copy of the passed deck file (sha256
 * 2ffc812e... — the build record carries both hashes),
 * ingested, never re-authored.
 *
 * THE CLASS'S TWO PARTS stand visibly separated on the
 * face, as the set prints them: Part A — the search as an
 * operation (Lessons 1–5), the coordination considerations
 * taught as construction at their operational home (C-6
 * cites and combines them in its synthesis; C-8 owns them
 * as construction — Lane G seam G-S1); Part B — live-fire
 * training safety (Lessons 6–8), a knowledge class under
 * NFPA 1400 (2026), the live-fire standard's discipline
 * taught at the training officer's altitude.
 *
 * THE HONEST CENTER the set prints rides on the face whole:
 * no S&R or live-fire area exists in the FF-II bank, and the
 * §7.3.2-grain population reads ZERO — this class creates
 * the coordination concentration rather than standing on a
 * shelf (the keyed bank-growth set is the named companion
 * act, GAP-10 family, not this build's work), and Part B
 * claims no exam tie at all.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine.
 */

export const C8_DECK: ClassCard[] = deckJson as ClassCard[];

export const C8_CLASS = {
  id: "c-8",
  band: "Training Division · Class C-8",
  title: "Search & Rescue (FF-II Half) + Live-Fire Training Safety",
  serves:
    "The Firefighter II line — the FF-II half of the Search & Rescue campaign, in two visibly separated parts. Part A (Lessons 1–5) is the search as an operation: the coordination altitude C-5's hands altitude presumes — assigning, timing, and sequencing searches as construction, taught at the officer's board. Part B (Lessons 6–8) is live-fire training safety: the NFPA 1400 frame, participant prerequisites, and the training officer's safety system, taught at the training officer's altitude. The bank truth prints plainly: no Search & Rescue or live-fire area exists in the FF-II bank, and the §7.3.2-grain population reads zero — this class creates the coordination concentration rather than standing on a shelf, and Part B claims no exam tie at all. The class presumes C-5's techniques and C-6's synthesis without re-teaching either.",
  basis:
    "Part A: the FSRI Search & Rescue series, Parts I–IV whole (TCs 1 · 4 · 6 at Part III §§5.1 · 5.4 · 5.6, order-mapping; TCs 10–12 at Part IV §§8.1–8.3, section-pinned) · NFPA 1700 (2026) Ch. 13's pre/during/post structure + Ch. 9's strategic frame (§9.11, the Incident Action Plan) as guidance · NFPA 1010 (2024) §7.3 (§7.3.2 the tactics JPR the coordination mappings cite). Part B: NFPA 1400 (2026), its live-fire block at Chapters 16–21, with the 1403 lineage carried bilingually as the frame's transition requires. Desk-authored teaching throughout — standards' requirements stated as facts in the Desk's words, their text never reproduced.",
  length:
    "A full pass runs about three hours, in sittings — a Division estimate, labeled as one.",
  fences:
    "NFPA 1700 is a guide throughout Part A · NFPA 1400's requirements are stated as facts in the Desk's words, its text never reproduced, and no requirement-level specific prints beyond the held pins — Part B teaches frame, gate logic, and system; finer requirement grain is Eric's pass to confirm, named here rather than papered · Fairfax claimed nowhere (H-4 PARTIAL stands — not read at report level) · the FF-II honest center prints on the face (§7.3.2 population zero; no bank tie for Part B) · C-5's techniques presumed, not re-taught; C-6's synthesis cited, not absorbed · the TD department-seat observation for Part B stands as the worksheet left it — a pattern note under the TD READINESS HOLD, seated nowhere in this set.",
} as const;

export const C8_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "TC 1 — The Timing of Suppression and Search",
    point:
      "Every search happens inside a suppression timeline: the board owns the priced middle between launching into the worst of the map and holding for knockdown — sequenced against suppression's milestones, communicated both ways, and re-owned the moment a victim is located.",
  },
  {
    n: 2,
    title: "Assigning VEIS and Allocating Search Methods — The Board's Half of Eric's Additions",
    point:
      "The board's VEIS is an assignment, not a technique — this crew, that window, that reported occupant, the isolation standard named, the abort conditions stated — and the whole method menu is allocated, never self-deployed, so the coverage picture exists in one head and is maintained aloud.",
  },
  {
    n: 3,
    title: "TC 4 — Isolating the Fire Compartment as an Operation",
    point:
      "A firefighter closes a door; an officer isolates a compartment — chosen, assigned, verified through the command structure, and integrated, with the board able at any moment to state the building's isolation picture compartment by compartment.",
  },
  {
    n: 4,
    title: "The Post-Suppression Phase — TC 6 and TC 12 as Phase Ownership",
    point:
      "Knockdown feels like an ending, and unowned operations drift: the post-suppression phase is a phase — declared, owned, and ordered, its clearing sequenced against overhaul, its evidentiary handoff unbroken, planned in the IAP before the fire is out.",
  },
  {
    n: 5,
    title: "Part IV at the Board — TC 10 and TC 11 as Construction",
    point:
      "Part IV taught as construction: TC 10's two waters built on a single ordering voice and a preconditions checklist, TC 11's remote ventilation sequenced on reported-closed isolations — both entering the IAP named, triggered, resourced.",
  },
  {
    n: 6,
    title: "The Frame — NFPA 1400 and Why Training Fire Is Regulated Fire",
    point:
      "A fire set deliberately, with firefighters inside it, is the most controlled fire in the service — and 'controlled' is an achievement, not a default: NFPA 1400 (2026) carries the whole training enterprise, its live-fire block at Chapters 16–21, with the 1403 lineage carried bilingually through the changeover.",
  },
  {
    n: 7,
    title: "Participant Prerequisites — Before Anyone Burns",
    point:
      "The live-fire standard's first safety device is a roster: every participant verified before the fire is lit — knowledge, tactics readiness, health and safety — documented with the burn's records, because the investigation after any training injury reads the gate first.",
  },
  {
    n: 8,
    title: "The Training Officer's Safety System — The Burn as an Operation",
    point:
      "A live-fire evolution is an incident run on purpose, staffed like one — instructor-in-charge, an independent safety officer whose stop authority is announced before ignition, a separated ignition role, accountability that never lapses, phases with gates between them, and the day closed with its records filed.",
  },
];
