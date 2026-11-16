/**
 * lib/class-types.ts — the Decks Layer's shared shapes: the
 * passed deck file's card form (id · class · lesson · type ·
 * front · back · citation) and the class face's lesson step
 * (n · title · one-line point). Every class module
 * (lib/class-c<n>.ts) types its exports against these; the
 * shared modality (components/ClassDeck.tsx) consumes them.
 * One definition for the layer, seated with the second class
 * build (C-2, Nov 6, 2026) so no class's module is another
 * class's type home.
 */

export type ClassCard = {
  id: string;
  class: string;
  lesson: number;
  type: "Recall" | "Recognition" | "Comparison" | "Application";
  front: string;
  back: string;
  citation: string;
};

export type ClassLesson = {
  n: number;
  title: string;
  point: string;
};
