import deckJson from "@/data/class-decks/c-1.json";
import type { ClassCard, ClassLesson } from "@/lib/class-types";

export type { ClassCard, ClassLesson } from "@/lib/class-types";

/**
 * lib/class-c1.ts — CLASS C-1 (Decks Layer, first deck):
 * Fire Behavior and Dynamics Foundations, the class face's
 * content module — the pattern for the layer (Eric's ruling,
 * Nov 6, 2026: the deck rides as a modality on each class's
 * own face, member-gated with the class, fed by the passed
 * deck files; /flashcards is NOT extended — it keeps the cert
 * desks' starter-deck family).
 *
 * CONTENT OF RECORD: the class's lesson set stands SME-PASSED
 * WHOLE (Nov 5, 2026 — authored by the Division as Tranche 2's
 * calibration build, PLI-discharged with no corrections, all
 * four SME decision points at their printed forms), and its
 * 32-card deck stands passed whole on the same pass (Entry
 * 4569): data/class-decks/c-1.json is a BYTE-IDENTICAL copy of
 * the passed deck file (sha256 bccb3e4e... — the build record
 * carries both hashes), ingested, never re-authored. Card 30's
 * MED labeling stands AS AUTHORED (Eric's ruling, Nov 6): the
 * figure prints labeled, never conformed in build.
 *
 * THE FACE'S ANATOMY (the class form of record — Expansion
 * Program, Line 1 Classes §2, Door Standard §8): band + title
 * as its door carried them · the class frame (what the class
 * teaches, the bank shelves it serves, its state line in
 * Desk-known verbs) · lessons in order as steps (title ·
 * one-line point · its runner — here, the lesson's deck
 * section) · the weave hooks named. The lesson RUNNERS
 * (N-3) and the registry treatment (N-2) are machinery the
 * program sizes separately; this build seats the pattern's
 * deck-bearing form — the deck is the live modality, the
 * lessons' other forms (the layer explorer, the audio, the
 * games the set hooks) stand named, not built.
 *
 * The lesson points below are the set's own teaching
 * sentences, compressed to one line each — the set's words,
 * never new doctrine.
 */

export const C1_DECK: ClassCard[] = deckJson as ClassCard[];

export const C1_CLASS = {
  id: "c-1",
  band: "Training Division · Class C-1",
  title: "Fire Behavior and Dynamics Foundations",
  serves:
    "The Firefighter I line — this class is the WHY layer under the ff1 bank's fire-behavior topics: the bank's Area 2 · Area 13 shelves are its proving ground, the testing layer beside the training, never the teaching.",
  basis:
    "IFSTA Essentials 8e, Chapter 5 (the set's pins: pp. 139–140 · pp. 169–170 · the chapter at large), with the research reads the set carries — Kerber 2010 (the tested legacy-vs-contemporary comparison) and Kerber 2014, \"Bringing Science to the Street.\" No FSRI expression is reproduced: the Academy's courses are parallels, never sources.",
  length:
    "A full pass through the eight lessons runs about three hours — the Division's estimate, labeled as one.",
  fences:
    "Two claims in this class carry their labels on their faces: Lesson 8's order-of-magnitude smoke figure stands at MED confidence — it travels from a secondary mapping with its canonical pin still open, and prints labeled, not as a settled constant — and the tested comparison (legacy vs contemporary) prints as the tested direction, never a guarantee for any single room.",
} as const;

export const C1_LESSONS: ClassLesson[] = [
  {
    n: 1,
    title: "What Smoke Is — Products of Combustion",
    point:
      "Heat, light, smoke, and fire gases — and smoke is unburned fuel in transit, not what the fire leaves behind.",
  },
  {
    n: 2,
    title: "How Heat Moves — Conduction, Radiation, Convection",
    point:
      "Heat travels three ways at once — through solids, across space, on moving gases; the craft is in the weighting.",
  },
  {
    n: 3,
    title: "Why Smoke Moves — Pressure and the Neutral Plane",
    point:
      "Pressure differences move smoke; the neutral plane's height is a live instrument, readable from the doorway.",
  },
  {
    n: 4,
    title: "How a Compartment Fire Grows — The Stages",
    point:
      "Ignition, growth, flashover, fully developed, decay — and the regime flips from fuel-controlled to ventilation-controlled.",
  },
  {
    n: 5,
    title: "Flashover — The Room Ignites",
    point:
      "Not the fire getting bigger — a room changing state, in seconds; it is beaten on the clock, not in the moment.",
  },
  {
    n: 6,
    title: "Backdraft — The Room That Breathes In",
    point:
      "A hot, fuel-rich, oxygen-starved room waiting only for air — the pattern is the read, and the defense is position.",
  },
  {
    n: 7,
    title: "The Ventilation-Limited Fire — Reading What the Smoke Confesses",
    point:
      "When air sets the fire's size, every opening is an intervention — and no smoke showing does not mean no fire.",
  },
  {
    n: 8,
    title: "Modern Fuels and the Shorter Clock",
    point:
      "Contemporary fuels compress Lesson 4's clock — the tested direction, never a guarantee for any single room.",
  },
];
