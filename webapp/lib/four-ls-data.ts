/**
 * THE 4 Ls — the determination layer over the Reading Smoke
 * evidence layer (Blueprint — The 4 Ls — ASSEMBLY, 2026-10-31;
 * placement (c) BOTH, topic-first, graded PASS at QA and PASSED AS
 * ASSEMBLED by Eric, Oct 31, 2026, 13:33 PDT — "Lets pass them").
 *
 * The framework is ERIC'S OWN COINAGE — no fire-service framework
 * in the searched literature carries these four terms (R&I's
 * doctrine grounding, assembly §1). No face of this build may
 * present the 4 Ls as an established industry framework, borrow a
 * namesake's authority, or print trademark / proprietary /
 * exclusive language: the framework presents as what it is — the
 * Desk's own framework, set by its author. Ownability is a brand
 * fact, not a legal state.
 *
 * SINGLE SOURCE (QA's one-home ruling, condition (i)): the
 * determinations' truth shape, option sets, and the adopted LIFT
 * definition live HERE, in this one data source. The Field
 * Training topic (the teaching surface) is authored from the same
 * packet and the same definitions and cites the pass — never a
 * parallel draft. This file is the interactive's copy of record.
 *
 * THE ORDER NEVER REARRANGES: LIFE → LIFT → LAYOUT → LOCATION.
 * The determinations file by COMMITMENT, not correctness (order
 * law, assembly §3.1): a student answers LIFE before LIFT is
 * offered, right or wrong; a skipped determination files as
 * missed, never blocked.
 *
 * THE GATE: the packet's authored determination doctrine stood
 * GREY at Eric's accuracy pass (the eight-item list of the
 * Panel's filed read). SIX items stand DISPOSED: the call-out
 * wording · the option-set design · the reveal format · the
 * teaching notes + the seam · the worked rep (PASSED AS WRITTEN,
 * ballot tap, Oct 31, 2026, 16:17 PDT — loaded as the model rep,
 * lib/four-ls-rep.ts, re-exported below) · the wind-flag dissent
 * (adopted as a STANDING READOUT RULE, Oct 31, 2026, 16:19 PDT).
 * TWO remain GREY: the Field Training topic's claims · the
 * visual device. The instrument below builds and verifies whole
 * on FIXTURE determinations: truths derived from the smoke
 * fixtures' own truth records by the pure functions in
 * lib/four-ls-core.ts, true by construction, teaching nothing.
 * What remains unpassed stages in lib/four-ls-data-staged.ts,
 * imported by the audit only. Three texts stand of record
 * beside the gate: the LIFT definition (adopted verbatim by
 * Eric, Oct 30, 2026, 22:06 PDT), THE CALL-OUT (adopted verbatim
 * by Eric, Oct 31, 2026, 16:05 PDT — Option 2, the Standard
 * Teaching Form), and THE SEAM (adopted verbatim by Eric,
 * Oct 31, 2026, 16:15 PDT). Each lives in exactly one place —
 * the constants below.
 *
 * DOCTRINE CONSUMPTION (assembly §2/§5.5): Topic 8's certified
 * claims are consumed BY REFERENCE ONLY — FOUR_LS_CLAIM_REFS
 * carries claim IDs and the lines they feed, never claim text.
 * A Dodson claim restated inside this product is a duplication
 * finding under the overlap census, not a style choice.
 *
 * NOTHING IS PRICED anywhere in this build: the framework's
 * commercial number is Eric's gate and this packet proposes none.
 */
import type { SmokeArchetype } from "./smoke-data";
import { FOUR_LS_WORKED_REP } from "./four-ls-rep";

/** The worked rep, PASSED AS WRITTEN and loaded (see
 *  lib/four-ls-rep.ts for its record) — re-exported here so this
 *  file remains the layer's single data source: surfaces read
 *  the rep from the source, never from a parallel copy. */
export { FOUR_LS_WORKED_REP };

export type DeterminationId = "life" | "lift" | "layout" | "location";

/** Eric's fixed order. Never rearranges — the framework is a
 *  spoken call-out; sequence is the mnemonic. */
export const DETERMINATION_ORDER: DeterminationId[] = ["life", "lift", "layout", "location"];

export interface DeterminationSpec {
  id: DeterminationId;
  name: string;
  /** The line's question — its sentence of THE CALL-OUT of
   *  record (FOUR_LS_CALL_OUT below). The adopted script is one
   *  text: a line prints its own sentence of it, and no other
   *  call-out form stands anywhere in the build. */
  question: string;
}

/**
 * THE LIFT DEFINITION — OF RECORD. Adopted verbatim by Eric
 * (Oct 30, 2026, 22:06 PDT) from R&I's proposed text. This is the
 * ONLY place the definition prints in the estate's code: every
 * surface that carries it imports this constant. Do not copy the
 * sentence into another file — the audit censuses its occurrences.
 */
export const LIFT_DEFINITION =
  "Lift — the smoke column's rise: its buoyancy, speed, and shape, read as evidence of the fire's heat and location.";

export const LIFT_DEFINITION_STATUS = {
  status: "of-record",
  adopted: "Eric, Oct 30, 2026, 22:06 PDT — adopted verbatim as proposed (R&I doctrine grounding, assembly §2)",
} as const;

/**
 * THE CALL-OUT — OF RECORD. Adopted verbatim by Eric (Oct 31,
 * 2026, 16:05 PDT) — Option 2, the Standard Teaching Form —
 * inscribed character-for-character in the assembly's §1. THE
 * SINGLE CALL-OUT: one script, universal; no separate radio
 * form exists or is built. This constant is the ONLY place the
 * script stands whole in the code: the player prints it from
 * here in the drill's framing, and each determination line
 * prints its own sentence of it (DETERMINATIONS below — the
 * audit proves the four sentences, labeled and joined,
 * reproduce this text exactly). The pre-adoption short forms
 * stand nowhere on the served surfaces. The adoption DISPOSES
 * the accuracy list's call-out-wording item (the Panel read's
 * item 1); the remaining items stay GREY, untouched.
 */
export const FOUR_LS_CALL_OUT =
  "Life: What are the life hazards and survivability conditions? Lift: How is the smoke rising—what do its buoyancy, speed, and shape tell us about heat and fire location? Layout: How is the building arranged, and where is the fire inside? Location: Where is the fire now, and where is it going?";

export const FOUR_LS_CALL_OUT_STATUS = {
  status: "of-record",
  adopted: "Eric, Oct 31, 2026, 16:05 PDT — Option 2 (Standard Teaching Form), adopted verbatim; the single call-out (one universal script, no separate radio form adopted)",
} as const;

/**
 * THE SEAM — OF RECORD. The LIFT↔LOCATION distinction, adopted
 * verbatim by Eric (Oct 31, 2026, 16:15 PDT) with the teaching
 * notes (accuracy-pass item 4 DISPOSED on the adoption; the seam
 * verified character-for-character at the assembly, GATE 2,
 * occurring exactly once there — straight apostrophes, as
 * inscribed). PLACEMENT, AS RULED: the seam prints with the
 * framework — the two-sentence distinction directly under the
 * four teaching notes. In this build the worked rep's panel is
 * where the framework's per-L teaching notes print (the rep's
 * four readout notes), and the seam prints directly under them
 * there, from this constant — its ONLY occurrence in the build's
 * code (the audit censuses it). Do not copy the sentence into
 * another file.
 */
export const FOUR_LS_SEAM =
  "Lift interprets the smoke column's evidence; Location states the fire's location and movement — Lift contributes evidence to Location and never replaces it; neither claims certainty beyond the observations.";

export const FOUR_LS_SEAM_STATUS = {
  status: "of-record",
  adopted: "Eric, Oct 31, 2026, 16:15 PDT — adopted verbatim with the teaching notes (accuracy-pass item 4 disposed); placement: prints with the framework, directly under the four teaching notes",
} as const;

export const DETERMINATIONS: DeterminationSpec[] = [
  { id: "life", name: "LIFE", question: "What are the life hazards and survivability conditions?" },
  { id: "lift", name: "LIFT", question: "How is the smoke rising—what do its buoyancy, speed, and shape tell us about heat and fire location?" },
  { id: "layout", name: "LAYOUT", question: "How is the building arranged, and where is the fire inside?" },
  { id: "location", name: "LOCATION", question: "Where is the fire now, and where is it going?" },
];

/* --------------------- option sets (as data) ---------------------- */
/* The option sets are the instrument's filing form. Their final
 * wording is accuracy-pass item 2; while the gate stands open the
 * sets below are what fixture determinations file against, and a
 * passed set replaces them as a data edit (the feasibility limb's
 * Gate 1/2 design — Eric's word slots in as data, not a rebuild). */

export const FOUR_LS_LIFE_OPTIONS = [
  "None reported",
  "Reported — accounted for",
  "Reported — unaccounted",
];

export const FOUR_LS_LIFT_BEHAVIOR_OPTIONS = [
  "Lifting hard and straight",
  "Lifting, bent by wind",
  "Lifting steadily — a working push",
  "Lazy — barely rising",
];

export const FOUR_LS_LIFT_INDICATION_OPTIONS = [
  "A hot, well-involved fire — a large heat release pushing the column",
  "A working fire — heat release holding or building",
  "Little heat showing — incipient, remote, or losing its push",
];

export const FOUR_LS_LAYOUT_CONSTRUCTION_OPTIONS = [
  "Wood-frame",
  "Wood-frame over a concrete podium",
  "Noncombustible",
  "Ordinary — masonry walls, wood joists",
];

export const FOUR_LS_LAYOUT_OCCUPANCY_OPTIONS = [
  "Single-family dwelling",
  "Multi-family / apartment",
  "Mercantile",
  "Assembly",
];

export const FOUR_LS_LAYOUT_HEIGHT_OPTIONS = ["One story", "Two stories"];

export const FOUR_LS_LAYOUT_AREA_OPTIONS = [
  "Compact footprint",
  "Mid-size footprint",
  "Wide footprint",
];

/** Field ids per determination — the filing form's grouping. The
 *  readout decomposes by these groups (four readouts, not one
 *  score). */
export const DETERMINATION_FIELDS: Record<DeterminationId, string[]> = {
  life: ["life-status"],
  lift: ["lift-behavior", "lift-indication"],
  layout: ["layout-construction", "layout-occupancy", "layout-height", "layout-area"],
  location: ["location-seat"],
};

/* ----------------- THE AUTHORING FORM (GATE 2) ------------------ */
/**
 * The adopted option-set design (Eric, Oct 31, 2026, 16:09 PDT —
 * accuracy-pass item 2 DISPOSED) as a DATA FORM: every authored
 * determination set carries four options · exactly one keyed ·
 * three wrong answers, each a NAMED MISREAD of one of the three
 * adopted classes · per-option feedback (on a wrong option:
 * names the misread and the scene evidence against it) · the
 * key letter, carried as data so rotation across reps is
 * assertable, not prose. The classes below are the adopted
 * values, verbatim as data.
 */
export type FourLsMisreadClass =
  | "contradicts-the-scene"
  | "overstates-the-evidence"
  | "omits-or-misinterprets-an-essential-part";

export const FOUR_LS_MISREAD_CLASSES: FourLsMisreadClass[] = [
  "contradicts-the-scene",
  "overstates-the-evidence",
  "omits-or-misinterprets-an-essential-part",
];

/** The classes' print forms (the reveal format names a misread
 *  in these words). */
export const FOUR_LS_MISREAD_DISPLAY: Record<FourLsMisreadClass, string> = {
  "contradicts-the-scene": "contradicts the scene",
  "overstates-the-evidence": "overstates the evidence",
  "omits-or-misinterprets-an-essential-part": "omits or misinterprets an essential part",
};

export interface FourLsAuthoredOption {
  text: string;
  keyed: boolean;
  /** The named misread class — present on every wrong option,
   *  null on the keyed one. */
  misreadClass: FourLsMisreadClass | null;
  /** On a wrong option: names the misread and the scene
   *  evidence against it. Null on the keyed option. */
  feedback: string | null;
}

/**
 * A REVEAL RECORD (the adopted reveal format, Eric, Oct 31,
 * 2026, 16:12 PDT — item 3 DISPOSED): correct = head "Evidence
 * recognized" + the scene observation that supports the key,
 * 1–2 short sentences · incorrect = the named misread + the
 * exact observation that disproves it, exactly one sentence ·
 * a reveal explains only its own L — never leaks a later one.
 */
export interface FourLsRevealRecord {
  outcome: "correct" | "incorrect";
  head: string;
  /** Incorrect only: the filed option's misread class. */
  misreadClass: FourLsMisreadClass | null;
  body: string;
}

export interface FourLsAuthoredDetermination {
  det: DeterminationId;
  /** The line's sentence of THE CALL-OUT of record. */
  question: string;
  options: FourLsAuthoredOption[];
  /** "A"–"D" — the keyed option's letter, carried as data. */
  keyLetter: string;
  revealCorrect: FourLsRevealRecord;
  /** Per wrong-option index: the reveal that filing fires. */
  revealIncorrect: Record<number, FourLsRevealRecord>;
}

/**
 * THE FORM-PROOF FIXTURE REP — one rep authored whole in the
 * authoring form, on an invented cottage whose stated facts its
 * keys rest on (construction-true, teaching the FORM only — no
 * doctrine asserted). Every determination exercises all three
 * misread classes and both reveal forms; the key letters run
 * B · C · A · D, the pattern example's rotation. The machinery
 * (lib/four-ls-core.ts) and the audit prove the form on this
 * rep; the staged authored set is NOT re-authored in this form
 * here — its conversion is the authoring act under the law.
 */
export const FOUR_LS_FIXTURE_REP = {
  id: "four-ls-fx-rep",
  status:
    "FIXTURE — a synthetic rep authored in the adopted form to prove the machinery; its building, report, and reads are invented and true only against its own stated facts. It teaches the form, never doctrine.",
  scenario:
    "Fixture — a one-story cottage behind the drill-yard classroom, dressed for the form proof. A neighbor reports the occupant, an adult, seen at the door an hour ago and not seen coming out since. Smoke shows at one rear window only, slow and thin. Above the roof the column barely rises and lays over flat; no wind is moving. The cottage is wood-frame, one story, compact, with two bedrooms at the rear.",
  determinations: [
    {
      det: "life",
      question: "What are the life hazards and survivability conditions?",
      options: [
        { text: "None reported — no one is associated with this cottage.", keyed: false, misreadClass: "contradicts-the-scene", feedback: "The report names an occupant — a neighbor saw him at the door an hour ago. 'No one associated with the cottage' contradicts the scene's first fact." },
        { text: "Reported — unaccounted: the occupant was seen at the door an hour ago and has not come out.", keyed: true, misreadClass: null, feedback: null },
        { text: "Confirmed inside and trapped — the occupant cannot get himself out.", keyed: false, misreadClass: "overstates-the-evidence", feedback: "The report carries an unaccounted hour, not a confirmed entrapment. Nothing observed says where the occupant is now or that he cannot get out — the option prints certainty the scene does not carry." },
        { text: "Reported — accounted for: everyone is out of the cottage.", keyed: false, misreadClass: "omits-or-misinterprets-an-essential-part", feedback: "The report's essential fact is the hour unaccounted for. 'Everyone is out' drops exactly the fact the first question exists to hold open." },
      ],
      keyLetter: "B",
      revealCorrect: { outcome: "correct", head: "Evidence recognized", misreadClass: null, body: "A named report stands on this cottage: the occupant was seen at the door an hour ago and has not come out." },
      revealIncorrect: {
        0: { outcome: "incorrect", head: "Misread — contradicts the scene", misreadClass: "contradicts-the-scene", body: "The neighbor's report associates the occupant with this cottage from the first fact — a filing of no one reported is not a reading this scene offers." },
        2: { outcome: "incorrect", head: "Misread — overstates the evidence", misreadClass: "overstates-the-evidence", body: "Nothing observed confirms where the occupant is or that he cannot get out; the report carries an unaccounted hour, not a confirmed entrapment." },
        3: { outcome: "incorrect", head: "Misread — omits or misinterprets an essential part", misreadClass: "omits-or-misinterprets-an-essential-part", body: "The hour unaccounted for is the report's essential fact — a filing that closes the life question has dropped the very fact it exists to hold open." },
      },
    },
    {
      det: "lift",
      question: "How is the smoke rising—what do its buoyancy, speed, and shape tell us about heat and fire location?",
      options: [
        { text: "Lifting hard and straight — a large heat release driving the column hard.", keyed: false, misreadClass: "contradicts-the-scene", feedback: "The column barely rises and lays over flat. A hard, straight drive is the opposite of what the scene shows." },
        { text: "Lifting steadily and building — the heat release is clearly increasing.", keyed: false, misreadClass: "overstates-the-evidence", feedback: "No trend is observable in a single read — nothing shows the heat release increasing. The option builds a direction the evidence does not carry." },
        { text: "Lazy — barely rising: the column lays over flat, with little heat pushing it.", keyed: true, misreadClass: null, feedback: null },
        { text: "Bent sharply by wind — the column's flat shape is the wind's work.", keyed: false, misreadClass: "omits-or-misinterprets-an-essential-part", feedback: "No wind stands in this scene. The flat lay is a column with little push behind it; reading it as wind's work omits the absent push — the very thing this question asks." },
      ],
      keyLetter: "C",
      revealCorrect: { outcome: "correct", head: "Evidence recognized", misreadClass: null, body: "The column barely rises above the roof and lays over flat — little heat is pushing it." },
      revealIncorrect: {
        0: { outcome: "incorrect", head: "Misread — contradicts the scene", misreadClass: "contradicts-the-scene", body: "The column in this scene barely rises and lays flat; a hard, straight drive is the opposite of the read in front of you." },
        1: { outcome: "incorrect", head: "Misread — overstates the evidence", misreadClass: "overstates-the-evidence", body: "A single read shows no trend at all — the claim that the heat release is increasing reads a direction into a column that is barely moving." },
        3: { outcome: "incorrect", head: "Misread — omits or misinterprets an essential part", misreadClass: "omits-or-misinterprets-an-essential-part", body: "No wind stands anywhere in this scene; the flat lay is a weak column's shape, and the absent push is the fact the read turns on." },
      },
    },
    {
      det: "layout",
      question: "How is the building arranged, and where is the fire inside?",
      options: [
        { text: "Wood-frame, one story, compact footprint, bedrooms at the rear.", keyed: true, misreadClass: null, feedback: null },
        { text: "Two stories over a concrete podium, wide footprint.", keyed: false, misreadClass: "contradicts-the-scene", feedback: "The cottage is one story of wood-frame on a compact footprint. Podium, second story, and wide footprint each contradict the walk." },
        { text: "A wide multi-unit apartment building with a shared corridor.", keyed: false, misreadClass: "overstates-the-evidence", feedback: "One cottage, one household — nothing in the scene carries multiple units or a shared corridor. The option enlarges the building beyond anything observed." },
        { text: "Wood-frame, two stories, wide footprint, bedrooms at the front.", keyed: false, misreadClass: "omits-or-misinterprets-an-essential-part", feedback: "The height and the footprint are read wrong, and the bedrooms stand at the rear, not the front. The option misstates three of the layout's essential parts at once." },
      ],
      keyLetter: "A",
      revealCorrect: { outcome: "correct", head: "Evidence recognized", misreadClass: null, body: "Wood-frame, one story, compact footprint, bedrooms at the rear — the walk shows the same cottage from every side." },
      revealIncorrect: {
        1: { outcome: "incorrect", head: "Misread — contradicts the scene", misreadClass: "contradicts-the-scene", body: "One story of wood-frame is what every side shows; podium, second story, and wide footprint are not in this building." },
        2: { outcome: "incorrect", head: "Misread — overstates the evidence", misreadClass: "overstates-the-evidence", body: "A single cottage with one household is the whole building — multi-unit size is claimed beyond anything the walk observed." },
        3: { outcome: "incorrect", head: "Misread — omits or misinterprets an essential part", misreadClass: "omits-or-misinterprets-an-essential-part", body: "Height, footprint, and the bedrooms' end of the house are each read wrong — three essential parts of the layout misstated at once." },
      },
    },
    {
      det: "location",
      question: "Where is the fire now, and where is it going?",
      options: [
        { text: "The front room by the door — the first smoke showing on approach.", keyed: false, misreadClass: "contradicts-the-scene", feedback: "Smoke shows at one window only — the rear one. No smoke shows at the front on approach; the seat follows the showing, and the showing is at the rear." },
        { text: "The whole rear of the cottage — every rear room is involved.", keyed: false, misreadClass: "overstates-the-evidence", feedback: "One window carries smoke. Extending the seat to every rear room claims more building than the evidence shows." },
        { text: "The kitchen — the smoke has traveled the house and shows there first.", keyed: false, misreadClass: "omits-or-misinterprets-an-essential-part", feedback: "The scene shows no travel order and no kitchen showing. The option builds a path the observations never stated and drops the one showing that exists." },
        { text: "The rear bedroom — the room whose window carries the smoke.", keyed: true, misreadClass: null, feedback: null },
      ],
      keyLetter: "D",
      revealCorrect: { outcome: "correct", head: "Evidence recognized", misreadClass: null, body: "One window carries the smoke — the rear bedroom's — and the seat follows the showing." },
      revealIncorrect: {
        0: { outcome: "incorrect", head: "Misread — contradicts the scene", misreadClass: "contradicts-the-scene", body: "No smoke shows at the front in this scene; the only showing is the rear window, and the seat follows it." },
        1: { outcome: "incorrect", head: "Misread — overstates the evidence", misreadClass: "overstates-the-evidence", body: "One window's smoke seats one room; the whole rear of the cottage is more fire than the evidence shows." },
        2: { outcome: "incorrect", head: "Misread — omits or misinterprets an essential part", misreadClass: "omits-or-misinterprets-an-essential-part", body: "No travel order is observed anywhere in this scene — the kitchen reading drops the single showing that exists and builds a path from nothing." },
      },
    },
  ] as FourLsAuthoredDetermination[],
};

/**
 * LAYOUT truth per archetype — indices into the LAYOUT option
 * sets, keyed from the archetype record of lib/smoke-data.ts (its
 * construction string · floors · width). The audit re-derives
 * every entry from that record: construction by its string,
 * height = floors − 1, area by width band (< 280 compact ·
 * < 330 mid · else wide). Occupancy is the archetype's own class:
 * the dwelling archetypes are single-family, the garden archetype
 * is multi-family, the strip mall is mercantile.
 */
export const FOUR_LS_ARCH_LAYOUT: Record<string, { construction: number; occupancy: number; height: number; area: number }> = {
  ranch: { construction: 0, occupancy: 0, height: 0, area: 1 },
  colonial: { construction: 0, occupancy: 0, height: 1, area: 0 },
  splitlevel: { construction: 0, occupancy: 0, height: 1, area: 1 },
  garden: { construction: 1, occupancy: 1, height: 1, area: 2 },
  stripmall: { construction: 2, occupancy: 2, height: 0, area: 2 },
};

export function layoutTruthFor(arch: SmokeArchetype) {
  return FOUR_LS_ARCH_LAYOUT[arch.id];
}

/* ------------- Topic 8 consumption — BY REFERENCE ONLY ------------ */
/**
 * The certified Topic 8 claims this layer keys on — claim IDs and
 * the determination lines they feed, and nothing else. The claims'
 * content lives in Field Training Topic 8 (lib/field-training.ts,
 * topic "reading-smoke") and is never restated here. The set is
 * the worked rep's consumption list (its §5): the same six claims,
 * keyed where this build keys on them.
 */
export const FOUR_LS_CLAIM_REFS: { id: string; feeds: DeterminationId[] }[] = [
  { id: "T8-E1", feeds: ["lift"] },
  { id: "T8-E3", feeds: ["location"] },
  { id: "T8-F2", feeds: ["location"] },
  { id: "T8-F5", feeds: ["lift", "location"] },
  { id: "T8-F6", feeds: ["location"] },
  { id: "T8-F7", feeds: ["location"] },
];

/* --------------------------- the gate ----------------------------- */
/** The accuracy gate, carried as data (the smoke pattern): the
 *  face prints its true state from the same source the build
 *  record cites. The gate stands OPEN on the items that remain
 *  GREY — the topic's claims and the visual device; six of the
 *  eight items stand disposed (see the header) and their
 *  subjects are no longer the gate's. */
export const FOUR_LS_GATE = {
  state: "open" as "open" | "passed",
  pass: "Eric's accuracy pass — six of the eight items disposed (call-out · option-set design · reveal format · teaching notes + the seam · the worked rep, passed as written · the wind-flag rule); two remain: the topic's claims · the visual device",
  note:
    "The four determinations run here on fixture truths — derived from the smoke fixtures' own truth records, true by construction. Of the framework's authored doctrine, the topic's claims and the visual device still stand at the founder's accuracy gate; the worked rep has PASSED as written and loads above as the model rep, and three texts stand of record: the call-out (adopted verbatim, Oct 31, 2026), the LIFT definition (adopted verbatim, Oct 30, 2026), and the seam (adopted verbatim, Oct 31, 2026).",
};
