import deckJson from "@/data/class-decks/c-6.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c6.ts — CLASS C-6 (Decks Layer, third deck):
 * Evidence-Based Structural Firefighting, the synthesis
 * class — built on the C-1 pattern (lib/class-c1.ts is the
 * form of record; the shared shapes live in
 * lib/class-types.ts).
 *
 * CONTENT OF RECORD: the class's lesson set stands SME-PASSED
 * WHOLE (Nov 5, 2026 — authored by the Division as Tranche 2's
 * third set, PLI-discharged; its figure conform settled
 * pre-pass at PLI's placement — 30 inside 42, Division
 * Correction Log CL-19 — the printed 21/49 surviving only as
 * dated history), and its 32-card deck stands SME-PASSED
 * WHOLE (Nov 6, 2026 — PLI-discharged whole, 0 defects):
 * data/class-decks/c-6.json is a BYTE-IDENTICAL copy of the
 * passed deck file (sha256 cb2eb250... — the build record
 * carries both hashes), ingested, never re-authored. The
 * Paper Incident anchors here as a simulation tenant and
 * Reading Smoke stands native — both under their own
 * charges; this class is the doctrine they rehearse against.
 *
 * The TC discipline the set carries binds this module: the TC
 * 1–9 numbers are a labeled ORDER-MAPPING wherever they print,
 * TCs 10–12 are named by their pinned titles only, and no TC
 * table is fabricated — the document-level TC 1–9 index
 * stands owed at the Division.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine.
 */

export const C6_DECK: ClassCard[] = deckJson as ClassCard[];

export const C6_CLASS = {
  id: "c-6",
  band: "Training Division · Class C-6",
  title: "Evidence-Based Structural Firefighting",
  serves:
    "The Firefighter II line — the spine's synthesis class: C-1 taught the fire's physics and C-2 its paths; this class teaches how the findings combine into size-up and tactical choice. The bank truth stands printed as the source-pin pack printed it: no concentrated tactics area exists in the FF-II bank — this class creates the tactics concentration, and the §7.3-cited population (30 items) is its floor; the testing layer beside the training, never the teaching.",
  basis:
    "The FSRI Search & Rescue report series, Parts I–IV (the CFA single-family program — Tactical Considerations 1–12, Parts I–III carrying TCs 1–9, Part IV adding TCs 10–12 at their section pins §8.1–§8.3) as the evidence core; NFPA 1700 (2026) as the guidance spine; the Academy's flagship course (built on NFPA 1700) as the parallel of record — a provenance, never this class's text. The frame is NFPA 1010 (2024) §7.3, §7.3.2 the tactics JPR.",
  length:
    "A full pass runs about three hours, in sittings — a Division estimate, labeled as one.",
  fences:
    "NFPA 1700 is a GUIDE — taught here as guidance beside the evidence, never as requirements, and its text is never quoted as standard language · FSRI findings are restated in the Desk's words — report expression is never lifted · the TC 1–9 document-level index stands OWED, so this class teaches TCs 1–9 at the family level, prints no fabricated TC table, and names TCs 10–12 by their pinned titles only.",
} as const;

export const C6_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "What \"Evidence-Based\" Claims",
    point:
      "A tactic earns the label when a measured finding supports it, at the strength the study actually reached — the habit is one question: what measured thing supports this, in what structure, at what strength?",
  },
  {
    n: 2,
    title: "Size-Up as Evidence Intake",
    point:
      "Not a ritual list at the curb — evidence intake against decisions waiting to be made, every answer a hypothesis held at evidence strength and updated as the building reports back.",
  },
  {
    n: 3,
    title: "The Door Decisions — Control and Isolation as Strategy",
    point:
      "C-2 taught the door as physics; here it is commanded as strategy — doors are the officer's distributed valves on the flow path, and every door is either being used or being wasted.",
  },
  {
    n: 4,
    title: "Water and Air as One Decision",
    point:
      "One decision, one commander, one clock: the opening happens when the water is ready to answer it — and TC 10 measured exterior and interior suppression as partners, not rivals.",
  },
  {
    n: 5,
    title: "Ventilating the Remote Compartment",
    point:
      "TC 11's pairing: isolate the fire's compartment and vent a remote one — either half alone can redraw the path through the fire or leave the uninvolved spaces to fill.",
  },
  {
    n: 6,
    title: "After Knockdown — The Evidence Posture of Overhaul",
    point:
      "TC 12's hydraulic ventilation, run as tested, then voids opened systematically with eyes open — evidence-based overhaul is a sequence, not a phase change.",
  },
  {
    n: 7,
    title: "Search Inside the Synthesis",
    point:
      "The protection stack the evidence builds around an occupant — isolation first, the path managed, speed with information — and every crew sent is a hypothesis with a protection plan.",
  },
  {
    n: 8,
    title: "The Debrief — Evidence-Based Includes Ourselves",
    point:
      "No scenario without a planned debrief: an unexamined win teaches confidence and an unexamined loss teaches superstition — the debrief habit is the class's real product.",
  },
];
