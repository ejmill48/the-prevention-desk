import deckJson from "@/data/class-decks/c-2.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c2.ts — CLASS C-2 (Decks Layer, second deck):
 * Understanding Flow Paths, the class face's content module,
 * built on the C-1 pattern (lib/class-c1.ts is the form of
 * record; the shared shapes live in lib/class-types.ts).
 *
 * CONTENT OF RECORD: the class's lesson set stands SME-PASSED
 * WHOLE (Nov 5, 2026 — authored by the Division as Tranche 2's
 * second set, PLI-discharged), and its 32-card deck stands
 * SME-PASSED WHOLE (Nov 6, 2026 — PLI-discharged whole, 0
 * defects): data/class-decks/c-2.json is a BYTE-IDENTICAL
 * copy of the passed deck file (sha256 87078839... — the
 * build record carries both hashes), ingested, never
 * re-authored. The set's native tenants — Reading Smoke
 * (simulation) and The Paper Incident (anchored here) —
 * stand under their own charges; this class teaches the
 * science both rehearse.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine. Kerber's sentence in Lesson 3's point
 * is carried the way the set carries it, in his words.
 */

export const C2_DECK: ClassCard[] = deckJson as ClassCard[];

export const C2_CLASS = {
  id: "c-2",
  band: "Training Division · Class C-2",
  title: "Understanding Flow Paths",
  serves:
    "The Firefighter I line — this class sits above Intro 1 and beside C-1 (whose Lessons 3 and 7 are its foundation: pressure moves the smoke; the ventilation-limited fire waits for its opening), and it stands under the ff1 bank's Area 7 shelf (Ventilation, 12 items), with Area 2 (14 items, shared with C-1) and Area 8 (12 items, adjacency) beside it — the testing layer beside the training, never the teaching.",
  basis:
    "IFSTA Essentials 8e, Chapter 5 (\"Flow Path,\" pp. 174–175) as the textbook spine; the research spine is the FSRI work of record (Search & Rescue Parts I–II · the CFA single-family report · Kerber 2014 · UL New Science), inside the frame of NFPA 1010 (2024) (§6.3's ventilation/flow-path cluster · §7.3 at topic level). Desk-authored teaching throughout — no source's expression reproduced.",
  length: "A full pass runs about three hours, in sittings.",
  fences:
    "The door-control figure (Lesson 5) stands at article level PERMANENTLY, by final disposition (its report-level upgrade traced whole and closed as not obtainable in kind), and is attributed as such · the two Governors Island series are distinct — the 2012 residential flow-path series owns this class's figures, the February 2008 seven-story series is the wind-driven work, and wind-driven doctrine is EXCLUDED from this class whole (Lesson 8 teaches the exclusion itself) · panel synthesis is never doctrine · and a temperature is a temperature — tenability is never inferred from a thermometer or a layer alone.",
} as const;

export const C2_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "What a Flow Path Is",
    point:
      "Inlet, fire compartment, exhaust — and at every opening the same three questions: where is air coming in, where is heat going out, and who is standing between them?",
  },
  {
    n: 2,
    title: "The Doorway Read — Bidirectional Flow",
    point:
      "Two currents cross at the doorway — hot gases out along the top, fresh air in along the bottom — and the neutral plane's height between them is the read.",
  },
  {
    n: 3,
    title: "Windows and New Openings — Every Opening Splits",
    point:
      "Openings split the same way at windows; in Kerber's sentence, \"every new ventilation opening provides a new flow path\" — planned or accidental, every opening redraws the map.",
  },
  {
    n: 4,
    title: "The Front Door — Forcing Entry Is Ventilation",
    point:
      "The forced front door is the fire's new inlet: forcing entry is ventilation, and the clock is ticking — the door opens when the attack is ready to move with it.",
  },
  {
    n: 5,
    title: "Door Control — The Throttle on the Path",
    point:
      "The only opening that comes with a throttle: a managed door rations the fire's air — and the closed-door contrast (over 1,000°F on the open path, near 100°F behind a closed door) is temperatures, never tenability verdicts.",
  },
  {
    n: 6,
    title: "Timing Is the Tactic — Ventilation Against the Clock",
    point:
      "Ventilation and water inside one tight window — the research's working figure is a 30–60-second separation; ventilation minutes early is a gift of growth.",
  },
  {
    n: 7,
    title: "Isolate as You Search — Doors Behind You",
    point:
      "Door control carried on the move: close doors as the search clears rooms, and the crew walls the fire into a smaller path as it goes.",
  },
  {
    n: 8,
    title: "The Honest Map — Two Series, One Exclusion, No Borrowed Doctrine",
    point:
      "The 2012 residential series owns this class's figures; the 2008 series is the wind-driven work, excluded here whole — and panel synthesis is never doctrine.",
  },
];
