import deckJson from "@/data/class-decks/c-3.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c3.ts — CLASS C-3 (Decks Layer, fourth deck):
 * Ventilation Tactics, the class face's content module,
 * built on the C-1 pattern (lib/class-c1.ts is the form of
 * record; the shared shapes live in lib/class-types.ts).
 *
 * CONTENT OF RECORD: the class's lesson set stands SME-PASSED
 * WHOLE (Nov 5, 2026 — authored by the Division as Tranche 2's
 * fourth set on the Lane E proof-bar worksheet of record,
 * census-COMPLETE, PLI-discharged), and its 32-card deck
 * stands SME-PASSED WHOLE (Nov 6, 2026 — PLI-discharged
 * whole, 0 defects): data/class-decks/c-3.json is a
 * BYTE-IDENTICAL copy of the passed deck file (sha256
 * 237027c6... — the build record carries both hashes),
 * ingested, never re-authored.
 *
 * THE FENCE REFINEMENT this set carries, printed where it
 * governs: the door-control 70% figure stands at article
 * level PERMANENTLY — its report-level upgrade was traced
 * whole and closed as not obtainable in kind (the chain ends
 * at a May 2013 presentation; no standalone report exists).
 * C-2's module records the figure as "article level, upgrade
 * owed" (its set's framing at its pass); this set's record
 * refines that framing to the final disposition, and the two
 * records are reconciled in this fence — the C-2 module's
 * wording stands as its set printed it (a dated record), and
 * any conform of it rides a charged act, not this build.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine.
 */

export const C3_DECK: ClassCard[] = deckJson as ClassCard[];

export const C3_CLASS = {
  id: "c-3",
  band: "Training Division · Class C-3",
  title: "Ventilation Tactics",
  serves:
    "The Firefighter I line — ventilation as the research shows it, at FF-I level: the tactics-translation class whose bank floor already exists (the ff1 bank's Area 7 — Ventilation, 12 items, ff1-080–091 contiguous). It stands between its neighbors without absorbing them: C-2 owns the flow path (this class presumes it and spends it), and C-6 owns the synthesis (TCs 11–12 appear in both classes — here as the FF-I tactics themselves, there as command decisions; the boundary is printed in Lessons 6–7, not left to inference).",
  basis:
    "IFSTA Essentials 8e, Chapter 12, \"Tactical Ventilation\" (pp. 507–558) as the textbook spine — section loci held — over the Chapter 5 dynamics thread. The JPR frame is NFPA 1010 (2024) §6.3.11 (horizontal ventilation) · §6.3.12 (vertical ventilation), with §6.3.10 (interior attack) as the coordination counterpart the Academy's own mapping prints. Desk-authored teaching throughout — findings taught in the Desk's words; no Academy or report expression lifted.",
  length:
    "A full pass runs about three hours, in sittings — a Division estimate, labeled as one.",
  fences:
    "Wind-driven doctrine is EXCLUDED whole (the February 2008 seven-story series is identified at series level only, its pins owed wholesale if a wind module is ever scoped; Essentials Ch. 5's own wind pages are taught at textbook grain in Lesson 8, importing no series finding) · the stairwell-as-intake-leg phrasing is panel synthesis, never doctrine · no §6.3 JPR title contains the phrase \"flow path\" — this class's flow-path service rests on the Essentials pin and the §6.3.11/12 requisite-knowledge lines, never on an invented JPR title · §6.3.9's identity is NOT KNOWN in this estate and is named nowhere beyond this fence · NFPA 1700 (§10.6, Air) is a GUIDE, guidance beside the evidence, never requirements · the door-control 70% figure stands at article level PERMANENTLY, by final disposition (its report-level upgrade traced whole and closed as not obtainable in kind).",
} as const;

export const C3_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "Why Ventilate at All — The Double Edge",
    point:
      "Ventilation is a trade, never a good in itself — the same opening that exhausts the fire's products feeds it its missing ingredient; the working question is what the opening does for the people, what it does for the fire, and which effect arrives first.",
  },
  {
    n: 2,
    title: "The Clock — Timing Is the Tactic",
    point:
      "Fire growth is possible inside a 30–60-second separation, so ventilation is called, not done — the opening's maker reports ready and waits for the word, and the word comes when water can answer.",
  },
  {
    n: 3,
    title: "Horizontal Ventilation — The FF-I JPR and Its Dynamics",
    point:
      "§6.3.11's requisite knowledge is the dynamics themselves: the horizontal vent is chosen by the path it creates — exhaust on the fire's side, inlet managed behind the attack.",
  },
  {
    n: 4,
    title: "Vertical Ventilation — Opening the Roof",
    point:
      "The hole goes over or near the fire, the kerf cut reads the roof before the commitment, and the opening and the water arrive together under the clock — over a compartment whose state can change on the interval of the cut.",
  },
  {
    n: 5,
    title: "Positive Pressure — The Fan as a Ventilation System",
    point:
      "A flow path with a motor: its quality is the quality of the path chosen for it, and its preconditions — exhaust sized, fire located, attack coordinated — are recited before the fan starts, every time.",
  },
  {
    n: 6,
    title: "Ventilating the Remote Compartment — The Tactic Itself",
    point:
      "TC 11 as a firefighter's work, in strict order: isolate the fire first, then open the remote compartment — remote-first redraws the path through the fire room and feeds it on the way.",
  },
  {
    n: 7,
    title: "After the Fire — Post-Knockdown Ventilation",
    point:
      "TC 12's hydraulic ventilation, chosen, sized, sequenced, and watched — the same double-edged instrument at mop-up tempo, which is exactly when discipline relaxes and rekindles are born.",
  },
  {
    n: 8,
    title: "The Modern Clock and the Honest Grain",
    point:
      "The modern room reached flashover at 3:30 against the legacy room's 29:30 — and the class's wind sentence is spoken at its honest grain: textbook doctrine taught as such, the wind research line excluded whole and unborrowed.",
  },
];
