/**
 * The Lifetime Arc — the five named pieces on /profile's Lifetime Arc
 * shelf (Lifetime Arc Doors Cure, Oct 30, 2026).
 *
 * The shelf cards ARE clickable doors (seat adoption, Secretary
 * Entry 1429 item (22): the Presence Law + the whole-card rule).
 * Entry 1438 filed the prior state as the defect: the five cards
 * rendered as shelf presences with no link or button. This module is
 * the one source both sides of the cure read — /profile renders its
 * cards from it, and each card doors to the piece's own face under
 * /profile/lifetime-arc/, which renders from the same row — so a
 * card's name, code, copy, and honest state can never drift from the
 * face behind its door.
 *
 * The copy below is the cards' copy of record. CONFORMED Nov 7,
 * 2026 (Eric's screenshot ruling; CD's draft, PLI's fact-retention
 * PASS): the cards carry what each piece IS in one line, and their
 * doors — no build codes, no card state lines, no placement or
 * state narration. A piece's state is stated exactly once, in
 * plain form, on the piece's own face (components/LifetimeArcFace)
 * — the duplicates cure of record. No Arc content lives here
 * beyond the shelf's own words.
 */

export type LifetimeArcSlug =
  | "career-map"
  | "stage-transition-kits"
  | "communication-line"
  | "translation-studio"
  | "mentor-loop";

export interface LifetimeArcPiece {
  slug: LifetimeArcSlug;
  /** The design-record code (ARC-10 / ARC-5 / ARC-9 / ARC-7 / ARC-8). */
  code: string;
  name: string;
  /** The card's one line: what the piece is (conformed Nov 7,
   *  2026 — no codes, no state narration). */
  description: string;
  /**
   * RETIRED Nov 7, 2026: the card's closing state line. The field
   * stands emptied on every piece — the shelf renders description
   * + door only, and a piece's state lives on its own face alone.
   */
  cardState: string | null;
  /** Mentor Loop only: the piece is held, not merely completing. */
  held: boolean;
}

export const LIFETIME_ARC_PIECES: LifetimeArcPiece[] = [
  {
    slug: "career-map",
    code: "ARC-10",
    name: "Career Map",
    description:
      "The progression view: where you stand on the arc, and what the next stage asks.",
    cardState: null,
    held: false,
  },
  {
    slug: "stage-transition-kits",
    code: "ARC-5",
    name: "Stage-Transition Kits",
    description:
      "A kit for each milestone crossing — hired, promoted, retired.",
    cardState: null,
    held: false,
  },
  {
    slug: "communication-line",
    code: "ARC-9",
    name: "Communication Line",
    description:
      "The career-long communication thread.",
    cardState: null,
    held: false,
  },
  {
    slug: "translation-studio",
    code: "ARC-7",
    name: "Translation Studio",
    description:
      "The experience-translation bench.",
    cardState: null,
    held: false,
  },
  {
    slug: "mentor-loop",
    code: "ARC-8",
    name: "Mentor Loop",
    description:
      "The mentor pairing loop.",
    cardState: null,
    held: true,
  },
];

export function lifetimeArcHref(piece: LifetimeArcPiece): string {
  return `/profile/lifetime-arc/${piece.slug}`;
}

export function getLifetimeArcPiece(slug: LifetimeArcSlug): LifetimeArcPiece {
  const piece = LIFETIME_ARC_PIECES.find((p) => p.slug === slug);
  if (!piece) throw new Error(`unknown Lifetime Arc piece: ${slug}`);
  return piece;
}
