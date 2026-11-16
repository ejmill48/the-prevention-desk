/**
 * lib/package-types.ts — THE TRAINING LIBRARY PACKAGE TYPE
 * (Package Machinery — Form 1 build, Nov 11, 2026).
 *
 * The Training Library Program's fixed unit of production is
 * the nine-part topic package (the SEQUENCE of record, adopted
 * Nov 10, 2026: "Training Library Program - SEQUENCE (Eleven
 * Tracks, Nine-Part Packages)"): (1) plain-language lesson
 * overview · (2) professional vocabulary + definitions ·
 * (3) 15 interactive flashcards · (4) 15 practice questions ·
 * (5) correct answers, explanations, source citations — the
 * draw accounting · (6) a realistic job scenario with decision
 * points · (7) instructor feedback + teaching points · (8)
 * common student mistakes · (9) source verification + edition
 * tracking. Until this build NO package of any wave (A–E) had
 * ever been seated and no package-shaped type existed in the
 * tree (the seating record's §4 census); this module is that
 * type, fitted to the species across waves — not to one
 * specimen — from a structural census of Wave A FI-I Package 1
 * · Wave B FF-I Package 1 · Wave C EMT Package 1 · Wave D
 * HazMat Operations Package 1 beside the first conversion
 * (Wave D HazMat Awareness Package 1). The census and the
 * variance the type does not carry are inscribed in the build
 * record (files/Package Machinery - FORM 1 BUILD RECORD
 * (App) - 2026-11-11.md).
 *
 * INVARIANT ACROSS THE SPECIES (every censused package):
 * the nine parts, in this order, under these names; 15
 * flashcards; 15 practice questions, each four options with
 * its key riding in place; a scenario of a titled narrative
 * plus decision points (five in every censused package);
 * Parts 7–9 in pointed lines. VARIABLE, and carried as
 * variable here: the vocabulary count (12 · 11 · 17 · 15 in
 * the census); whether entries/cards/questions carry bank
 * loci (HazMat print them across Parts 2–4 · EMT on its
 * cards · FF-I and FI-I on their questions only — FI-I's
 * locus notes carry prose tails, "(fi1-010's proposition)",
 * of which the type carries the ids); Part 5's
 * internal shape (a single prose account · prose + item-grain
 * bullets — carried as ordered blocks, never flattened into
 * one string); Part 7's and Part 8's counts; Part 8's keying
 * (the SEQUENCE keys it to the miss-journal cause list below;
 * the censused packages key their families to the bank's own
 * explanations — the cause key is therefore OPTIONAL per
 * family, and a seating prints the family's own title either
 * way).
 *
 * SERVER DISCIPLINE: a converted package's data module
 * (lib/package-<id>.ts) carries the practice keys in place —
 * SERVER USE ONLY, exactly like the banks. What crosses to a
 * client is only what the face's server shell projects:
 * the static parts (which carry no practice key) whole, and
 * the practice set in PackagePublicQuestion shape.
 */

/** The miss-journal cause list of record (the SEQUENCE's
 *  Part 8 keying): a package MAY key each mistake family to
 *  one of these; the censused packages instead key families
 *  to their bank explanations, so the key is optional and the
 *  family's authored title always stands. */
export const PACKAGE_MISS_CAUSES = [
  "Misread the question",
  "Mixed up a pair",
  "Missing fact",
  "Wrong order / skipped step",
  "Rushed / time",
  "Guessed",
] as const;

export type PackageMissCause = (typeof PACKAGE_MISS_CAUSES)[number];

/** The fixed part counts of the standard (the SEQUENCE):
 *  fifteen flashcards, fifteen practice questions. A data
 *  module that seats fewer is not a package of the programme. */
export const PACKAGE_FLASHCARD_COUNT = 15;
export const PACKAGE_QUESTION_COUNT = 15;

/** Part 2 — one keyed vocabulary entry. `loci` are the bank
 *  item ids the entry keys to, where the package prints them
 *  (the HazMat packages print them; the censused FI-I and
 *  FF-I vocabularies do not — absent, never invented). */
export interface PackageVocabEntry {
  term: string;
  definition: string;
  loci?: string[];
}

/** Part 3 — one flashcard, front/back as authored. `loci`
 *  are the bank items the card keys to, where printed (one
 *  in the census, save the Awareness package's closing card,
 *  which keys its notification pair). */
export interface PackageFlashcard {
  front: string;
  back: string;
  loci?: string[];
}

/** Part 4 — one practice question, the package's own printed
 *  form: stem and options AS THE PACKAGE PRINTS THEM (the
 *  packages condense and rotate against their banks — the
 *  package's printed key governs its printed options, never
 *  the bank's index). SERVER ONLY: `answerIndex` is the key.
 *
 *  `reviewNote` / `citation` are the post-attempt review's
 *  apparatus, and they are PACKAGE stock, not bank stock: the
 *  review teaches from the package's own Parts 2–3 (the keyed
 *  definition, or the flashcard back where no definition keys
 *  the item) and cites at Part 5's own scoped grain. Bank
 *  explanations/citations are never joined into a package —
 *  at the Awareness grain they carry ERG lookup outputs the
 *  package's own fence strikes from its face (the conversion
 *  rule is inscribed in the first data module's header). */
export interface PackageQuestion {
  /** Package-local id ("hazaw-p1-q01"). Never a bank id: the
   *  package's items are transformed stock, graded against
   *  the package's own set, fenced by the grade route. */
  id: string;
  stem: string;
  options: string[];
  answerIndex: number;
  /** The bank items this question derives from, as printed. */
  loci: string[];
  /** The bank family/domain the item rides, as the bank
   *  prints it — the grade result's section read. */
  family: string;
  reviewNote: string;
  citation: string;
  /** True where the item keys a level boundary (the package's
   *  level discipline as DATA: at Awareness, the item whose
   *  keyed answer rejects the Operations act). */
  levelMark?: boolean;
}

/** Part 4 in the only shape that crosses to a client: no key,
 *  no review apparatus — the pre-test/practice discipline
 *  (PublicQuestion's package sibling). */
export interface PackagePublicQuestion {
  id: string;
  stem: string;
  options: string[];
}

/** Part 5 — the draw accounting, as ordered blocks: the
 *  account's prose paragraphs and its item-grain bullet lines
 *  in authored order. Block text carries the estate's
 *  markdown-lite inline form (**bold** · *italic*), rendered
 *  by the face through the shared inline renderer. */
export type PackageAccountingBlock =
  | { kind: "p"; text: string }
  | { kind: "bullets"; items: string[] };

/** Part 6 — one decision point: a bold lead (the moment), the
 *  keyed action and its teaching, and the bank loci it rides.
 *  `levelMark` rides where a point carries a level or method
 *  mark as the package prints it (at Awareness: the performed
 *  lookup's method locus rides in `loci`). */
export interface PackageDecisionPoint {
  lead: string;
  text: string;
  loci: string[];
  levelMark?: boolean;
}

/** Part 7 — one instructor point: a bold lead plus its text,
 *  carried as one markdown-lite string (the packages print
 *  them so). `levelMark` where the point teaches the level
 *  boundary itself. */
export interface PackageTeachingPoint {
  text: string;
  levelMark?: boolean;
}

/** Part 8 — one common-mistake family: its authored title,
 *  its text, its bank loci where printed, and its
 *  miss-journal cause key where the package prints one. */
export interface PackageMistakeFamily {
  title: string;
  text: string;
  loci?: string[];
  cause?: PackageMissCause;
  levelMark?: boolean;
}

/** THE PACKAGE. Identity + the nine parts, in the standard's
 *  order. `parts` is a fixed-shape record (not an array) so a
 *  data module cannot seat the parts out of order or drop one
 *  silently — the type refuses both at compile time. */
export interface TrainingPackage {
  /** Package id — wave letter, track, number
   *  ("wave-d-hazmat-awareness-1"). */
  id: string;
  wave: string;
  /** The desk/track the package belongs to, in the estate's
   *  desk vocabulary ("hazmat-awareness"). */
  desk: string;
  /** The cert door the package's Learn step seats on. */
  deskHref: string;
  /** Package number within its track's tranche. */
  number: number;
  /** The package's title as authored ("Recognize, Isolate,
   *  Notify: The Awareness Job"). */
  title: string;
  /** The track line as authored ("HazMat — Awareness level"). */
  trackLine: string;
  /** The package's source pin of record: the authored file's
   *  sha256 prefix + byte count, as landed and verified. The
   *  face prints no pin; the registry and the record carry it. */
  sourcePin: string;
  sourceBytes: number;
  parts: {
    /** Part 1 — the lesson overview, one movement of
     *  markdown-lite prose. */
    overview: string;
    /** Part 2 — keyed vocabulary. */
    vocabulary: PackageVocabEntry[];
    /** Part 3 — exactly PACKAGE_FLASHCARD_COUNT cards. */
    flashcards: PackageFlashcard[];
    /** Part 4 — exactly PACKAGE_QUESTION_COUNT questions. */
    questions: PackageQuestion[];
    /** Part 5 — the draw accounting, ordered blocks. */
    accounting: PackageAccountingBlock[];
    /** Part 6 — the job scenario. */
    scenario: {
      title: string;
      narrative: string;
      decisionPoints: PackageDecisionPoint[];
    };
    /** Part 7 — instructor feedback + teaching points. */
    teachingPoints: PackageTeachingPoint[];
    /** Part 8 — common student mistakes. */
    mistakes: PackageMistakeFamily[];
    /** Part 8's authored preface line, where the package
     *  prints one (every censused package keys its families
     *  with a one-line statement of the keying — carried so
     *  no authored line drops at conversion). */
    mistakesNote?: string;
    /** Part 9 — source verification + edition tracking, as
     *  pointed lines of record (markdown-lite). The data
     *  carries the part whole, apparatus included — PLI's
     *  retention reads stand on the seated data as authored.
     *  The member face renders only the source list, through
     *  packageMemberSourceLines below (Division's Part 9
     *  face-form ruling, Nov 12, 2026). */
    sourceLines: string[];
  };
}

/** The public projection of Part 4 — the only part with keys,
 *  and the only projection the face performs. */
export function packagePublicQuestions(
  pkg: TrainingPackage,
): PackagePublicQuestion[] {
  return pkg.parts.questions.map((q) => ({
    id: q.id,
    stem: q.stem,
    options: [...q.options],
  }));
}

/** PART 9'S MEMBER-FACING FORM — THE SPECIES RULE (Division's
 *  face-form ruling, Nov 12, 2026, exercising the load-time
 *  hand CD's gate on the Form 1 face named): Part 9 renders
 *  its SOURCE LIST ONLY — governing sources · editions · QC
 *  basis in plain words. The authoring apparatus stays in
 *  the seated data (the retention reads stand on it exactly
 *  as retained) and renders on NO face:
 *
 *   (i)   a machine hex identifier — the filing / check /
 *         pin forms, carried in backticks in the authored
 *         lines;
 *   (ii)  a tell disclosure, or a key distribution — no
 *         assessment face carries its own key distribution;
 *   (iii) the package state line — it would print false on
 *         the served face the moment a composition fires.
 *
 *  Grounds of record: the Copy Standard strikes meta-copy
 *  as a class. The partition is by these content marks, not
 *  by package: every seating through the machinery takes
 *  this form at this one locus. A line that carries none of
 *  the three marks is a source-list line and renders as
 *  authored, unaltered. */
const PART9_APPARATUS: RegExp[] = [
  /`[0-9a-f]{6,}/, // (i) a backticked machine hex identifier
  /^\*\*The tell\b/, // (ii) a tell disclosure, by its authored lead
  /\b[A-D]\d+\s*·\s*[A-D]\d+\b/, // (ii) a key distribution run (A2 · B10 …)
  /^\*\*State:\*\*/, // (iii) the state line, by its authored lead
  /NOT BUILT · NOT SERVED/, // (iii) the state line, by its state vocabulary
];

/** The member-facing projection of Part 9: the source list,
 *  in authored order, each line verbatim. */
export function packageMemberSourceLines(lines: string[]): string[] {
  return lines.filter(
    (s) => !PART9_APPARATUS.some((re) => re.test(s.trim())),
  );
}
