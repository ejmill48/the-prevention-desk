/**
 * THE TEACH-BACK GRADER — the tutor grades in-session, ON
 * CONCEPTS, never style (Eric's ruling, Nov 4, 2026, via the
 * seat — Hour 129's parked "the Desk never grades" line stands
 * expressly superseded for teach-back by that ruling; it never
 * had ruling force).
 *
 * THE CONCEPT LIST THIS BINDS TO (sources of record):
 *  - The teach-back prompt itself: INTRO1_NOTE_PROMPTS, key
 *    "teach-back-door" (lib/intro1.ts) — "explain the Stage 4
 *    door decision (Scene 1, pause point 1) as if to a new
 *    recruit. Feedback comes back on the concept — what the
 *    layer was, what the opening risked — never on your style.
 *    A teach-back that gets the doctrine right in rough words
 *    passes; one that sounds polished and gets the compartment
 *    wrong does not."
 *  - The doctrine the list names, in the Stage 4 graph's own
 *    printed cards (lib/intro1-scenario.ts): the B narration
 *    (the stratified layer; a ventilation-limited compartment),
 *    the A branch card (the backdraft setup; "the opening is a
 *    tactical act"), the C branch card (the signs; absence of
 *    visible fire is not absence of a working compartment).
 *
 * THE MECHANIC: a bounded, deterministic, in-session call —
 * this pure function, executed where the member sits. It is
 * deliberately NOT a tutor-lineage call: it reads no corpus,
 * carries no prompt of the tutor's, and touches nothing in
 * lib/tutor/ — the tutor's config fingerprint (PROMPT_VERSION
 * · models · corpusHash) does not move for this build. Its
 * known limit is printed here, not hidden: matching is literal
 * over the printed doctrine's own words and their plain
 * variants, so a true idea in wholly other words can read as
 * a gap — the feedback names concepts, and the member can
 * answer the named concept; it never invents a judgment the
 * list does not carry.
 *
 * PERSISTENCE: this module persists nothing. The grade it
 * returns lives in the session; the device-side record (the
 * entry carrying its outcome, counts as counts) is the
 * adapter's business (lib/teachback-grades.ts). Nothing here
 * writes anywhere server-side — there is no server path from
 * this module at all.
 */

export type TeachBackConceptStatus = "covered" | "missing" | "contradicted";

export interface TeachBackConcept {
  id: string;
  /** The concept's name — the only terms feedback ever uses. */
  name: string;
  /** Core concepts gate the outcome; a supporting concept is
   *  reported but never gates (the prompt's own terms name
   *  the layer and the opening risk as the feedback's core). */
  core: boolean;
  /** Plain-word signals of the concept, drawn from the
   *  printed doctrine's own vocabulary. */
  signals: string[];
  /** Claims that run against this concept — the wrong
   *  branches' doctrines, in their own words. */
  contradictions: string[];
}

export const TEACH_BACK_UNIT = "intro-1";
export const TEACH_BACK_PROMPT_KEY = "teach-back-door";

export const TEACH_BACK_CONCEPTS: TeachBackConcept[] = [
  {
    id: "layer",
    name: "The layer — heat and gases banked high (hot at the top of the door, cool at the bottom)",
    core: true,
    signals: [
      "layer",
      "stratified",
      "banked",
      "banks high",
      "hot at the top",
      "warm at the top",
      "heat at the top",
      "top of the door",
      "cool at the bottom",
      "gradient",
      "smoke layer",
      "upper layer",
      "heat rises",
      "hot up high",
    ],
    contradictions: [
      "heat is spread evenly",
      "same temperature all through",
      "no layer",
    ],
  },
  {
    id: "vent-limited",
    name: "A ventilation-limited compartment — hot unburned gases, waiting on air",
    core: true,
    signals: [
      "ventilation-limited",
      "ventilation limited",
      "vent limited",
      "unburned gas",
      "unburned gases",
      "hot gases",
      "full of gases",
      "full of gas",
      "waiting on air",
      "starved of air",
      "starved for air",
      "needs oxygen",
      "needs air",
      "oxygen-limited",
      "oxygen limited",
      "fuel-rich",
      "fuel rich",
    ],
    contradictions: [
      "the fire is out",
      "fire is out",
      "fire's out",
      "it is out",
      "nothing is burning",
      "the fire is done",
    ],
  },
  {
    id: "opening-risk",
    name: "What the opening risked — air admitted all at once feeds the gases (the backdraft setup); the opening is a tactical act",
    core: true,
    signals: [
      "backdraft",
      "door control",
      "control the door",
      "admits air",
      "admitting air",
      "air all at once",
      "rush of air",
      "feeds the gases",
      "feeds the accumulated gases",
      "opening is a tactical",
      "opening feeds",
      "crack the door",
      "door discipline",
    ],
    contradictions: [
      "knock and enter",
      "open the door wide",
      "open it wide",
      "swing the door wide",
      "just walk in",
      "walk right in",
    ],
  },
  {
    id: "signs",
    name: "Reading the signs — smoke pushing from the eaves, stains at the frame, the door's heat read",
    core: false,
    signals: [
      "eaves",
      "stains",
      "smoke pushing",
      "smoke stains",
      "read the door",
      "reading the door",
      "the door told",
      "signs",
      "no visible flame",
      "no visible fire",
    ],
    contradictions: [],
  },
];

export interface TeachBackConceptVerdict {
  conceptId: string;
  name: string;
  core: boolean;
  status: TeachBackConceptStatus;
}

export type TeachBackOutcome = "covered" | "gap" | "contradicted";

export interface TeachBackGrade {
  outcome: TeachBackOutcome;
  verdicts: TeachBackConceptVerdict[];
  /** The core concepts the outcome turns on, by name — a gap
   *  is always named as the concept it is. */
  gapNames: string[];
  contradictedNames: string[];
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    /* Apostrophes dropped in rough writing are a style
       fact, never a concept fact — fold them back so the
       negation read cannot turn on punctuation. */
    .replace(/\bdont\b/g, "don't")
    .replace(/\bcant\b/g, "can't")
    .replace(/\bwont\b/g, "won't")
    .replace(/\bisnt\b/g, "isn't")
    .replace(/\bdidnt\b/g, "didn't")
    .replace(/\s+/g, " ")
    .trim();
}

function hitsAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n));
}

const NEGATIONS = ["don't", "do not", "never", "not ", "won't", "no, "];

/**
 * A contradiction claim counts only when the member ASSERTS
 * it. A claim under a negation is the member teaching the
 * doctrine correctly ("don't open it wide" is the right
 * call, not the A branch) — the mechanic reads the ~24
 * characters before each occurrence for a negation before
 * it scores the claim against the member.
 */
function assertsClaim(haystack: string, needle: string): boolean {
  let from = 0;
  for (;;) {
    const at = haystack.indexOf(needle, from);
    if (at === -1) return false;
    const before = haystack.slice(Math.max(0, at - 24), at);
    if (!NEGATIONS.some((n) => before.includes(n))) return true;
    from = at + needle.length;
  }
}

function assertsAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => assertsClaim(haystack, n));
}

/**
 * Grade one teach-back text against the concept list. Pure:
 * same text, same grade, no clock, no store, no network.
 * A contradiction claim outranks a signal hit on the same
 * concept — the polished-but-wrong rule, executed.
 */
export function gradeTeachBack(
  text: string,
  concepts: TeachBackConcept[] = TEACH_BACK_CONCEPTS,
): TeachBackGrade {
  const body = normalize(text);
  const verdicts: TeachBackConceptVerdict[] = concepts.map((c) => {
    const contradicted = assertsAny(body, c.contradictions);
    const covered = hitsAny(body, c.signals);
    const status: TeachBackConceptStatus = contradicted
      ? "contradicted"
      : covered
        ? "covered"
        : "missing";
    return { conceptId: c.id, name: c.name, core: c.core, status };
  });
  const gapNames = verdicts
    .filter((v) => v.core && v.status === "missing")
    .map((v) => v.name);
  const contradictedNames = verdicts
    .filter((v) => v.status === "contradicted")
    .map((v) => v.name);
  const coreContradicted = verdicts.some(
    (v) => v.core && v.status === "contradicted",
  );
  const outcome: TeachBackOutcome = coreContradicted
    ? "contradicted"
    : gapNames.length > 0
      ? "gap"
      : "covered";
  return { outcome, verdicts, gapNames, contradictedNames };
}

/** The feedback's head lines — concept terms only. */
export const TEACH_BACK_OUTCOME_LINES: Record<TeachBackOutcome, string> = {
  covered: "The concept list is covered — the doctrine is right.",
  gap: "Not yet — the gap is a concept, named below.",
  contradicted:
    "One claim runs against the doctrine — the concept is named below.",
};

export const TEACH_BACK_STATUS_WORDS: Record<TeachBackConceptStatus, string> = {
  covered: "Covered",
  missing: "Missing — this is a gap",
  contradicted: "Runs against the doctrine",
};

export const TEACH_BACK_SESSION_LINE =
  "Graded here, in this session, on the concepts only — never on style. The outcome stays on this device, with your Notebook entry; the Desk keeps no record of it.";
