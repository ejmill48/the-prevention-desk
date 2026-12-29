/**
 * lib/class-types.ts — TYPE-ONLY SHIM (Increment 251, Dec 27, 2026).
 *
 * The original module was not recovered: no Nov 16 source map
 * carries it (type-only, erased at build), and name/full-text
 * searches across Drive and the local workspace found no source
 * (Inc248 report; re-hunted Inc251). These two interfaces are
 * derived solely from the recovered usages — the lesson literals
 * in lib/class-c*.ts, the deck JSON in data/class-decks/, and
 * components/ClassDeck.tsx — and carry no content of their own.
 * If the original surfaces, it replaces this file whole.
 */

export interface ClassLesson {
  n: number;
  title: string;
  point: string;
}

export interface ClassCard {
  id: string;
  class: string;
  lesson: number;
  type: string;
  front: string;
  back: string;
  citation: string;
}
