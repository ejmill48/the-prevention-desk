/**
 * Training Library — P-0 ENGINE: the content contract (types only).
 *
 * Governing documents: the Training Library Content Design Specification
 * v1.0 (spec of record, Eric, Nov 9, 2026) and Division's Builder Build
 * List REBUILD §1.1 (the nine-clause content contract). Content authors
 * TO this contract, never to one-off games. The engine carries no content
 * claims of its own: every population's labels, functions, keys, and
 * feedback objects are PLI-verified content before the population seats —
 * the spec's NOT VERIFIED list publishes nothing, and a feedback object
 * with no governing source carries the NOT VERIFIED marker instead of an
 * invented citation (contract §1.1(4)).
 *
 * The standing Lab engine (lib/lab-data + lib/lab-core + LabLabeling) is
 * untouched by this module; the Training Library is a separate surface
 * whose populations seat through it.
 */

export type VerificationStatus = "verified" | "not-verified";

export interface SourceRef {
  /** e.g. "IFSTA Essentials of Fire Fighting, 8th edition" or "NFPA 1010 (2024)". */
  label: string;
  /** Exact chapter/section ONLY when verified (spec §7 publishing rule). */
  chapter?: string;
  section?: string;
}

/**
 * The §6 teaching payload — mandatory on every scored interaction
 * (contract §1.1(4)). A feedback object is renderable only when it
 * carries the full payload: correct answer, short explanation, why the
 * answer matters, and either a source or the NOT VERIFIED marker.
 * `validateFeedback` in lib/training/scoring.ts is the guard; the
 * FeedbackCard component refuses an incomplete payload, so the engine
 * cannot render a bare verdict.
 */
export interface FeedbackObject {
  correctAnswer: string;
  explanation: string;
  whyItMatters: string;
  /** null ONLY when `notVerified` is true — never an invented citation. */
  source: SourceRef | null;
  notVerified?: boolean;
  terminology?: string;
  /** The named activity/unit the learner is routed to on a miss. */
  retryPath?: string;
  /** Wrong-answer limb: explains the learner's misunderstanding. */
  misunderstanding?: string;
}

export type Difficulty = "rookie" | "candidate" | "advanced" | "professional";

export type ThemeId =
  | "training-bay"
  | "incident-command"
  | "technical-reference"
  | "fireground-simulation"
  | "examination-room"
  | "field-manual";

export type TemplateKind = "A" | "B" | "C";

export type InteractionMode =
  | "identify"
  | "label"
  | "assembly"
  | "spot-error"
  | "decision"
  | "timed"
  | "inspection";

/** Stage coordinates are fractions of the stage box (0..1), so a
 * population survives any plate seated under it. */
export interface Hotspot {
  x: number;
  y: number;
}

/** One component of an equipment item — the spec §3 data standard,
 * one record per component. The equipment reference (source) and the
 * qualification reference stay separate fields by design (spec §3:
 * "a component's function and its qualification reference are not
 * necessarily the same thing"). */
export interface EquipmentComponent {
  id: string;
  name: string;
  /** One-line function (the spec §3 "Function" field). */
  fn: string;
  source: SourceRef;
  /** Qualification reference (e.g. an NFPA 1010 JPR), kept apart from
   * the equipment source; omitted while it stands NOT VERIFIED. */
  qualificationRef?: SourceRef;
  model?: string;
  verification: VerificationStatus;
  difficulty: Difficulty;
  hotspot?: Hotspot;
  /** The component pins on the population's DETAIL plate, not its
   * main art (see LabelingPopulation.detailArt). Absent = main plate. */
  plate?: "detail";
  /** A TEXT-DEFINED component (the ladder plate's fly stops are the
   * standing instance): taught from its text on the face and carried
   * in the stock whole, but never a placement target, because the
   * plate draws nothing a pin could honestly point at. */
  textDefined?: boolean;
  terminology?: string;
}

/** The spec §3 equipment record. */
export interface EquipmentRecord {
  id: string;
  name: string;
  imageRef?: string;
  model?: string;
  components: EquipmentComponent[];
}

/**
 * Points are population-supplied from the spec's per-game scoring
 * tables; the engine only applies them. `cleanBonus` is awarded only
 * on a run with zero incorrect events (e.g. Game 02 "complete without
 * mistakes"); `completionBonus` on completion itself (e.g. Game 03
 * "all errors found"). No negative totals: hint deductions floor the
 * game score at 0 (the spec's "no negative points" grain).
 */
export interface ScoreSpec {
  perCorrect: number;
  perExplanation?: number;
  perConnection?: number;
  perObservation?: number;
  cleanBonus?: number;
  completionBonus?: number;
  hintDeduction?: number;
}

export interface StageArt {
  kind: "image" | "svg";
  /** Image URL, or inline SVG markup for drawn artifacts. */
  ref: string;
  alt: string;
  /** viewBox for svg art, "minX minY w h". */
  vb?: string;
  /** svg only: the stage box's native aspect as "w:h" (e.g. "1400:800").
   * Declared ONLY when the asset's declared view box differs from its
   * geometric box (a drawn artifact drawn at a different scale than its
   * population's declared coordinate box): the stage then letterboxes
   * the art inside a box of the viewBox's aspect (contain), and the
   * population's fraction hotspots map onto the VIEW BOX, not onto the
   * stage box. Without it, svg art fills the stage (preserveAspectRatio
   * default) exactly as before. */
  sizing?: string;
}

export interface BasePopulation {
  id: string;
  title: string;
  template: TemplateKind;
  theme: ThemeId;
  modes: InteractionMode[];
  /** Declared ONLY when the seated asset supports rotation
   * (contract §1.1(7)); a single photograph declares tap/zoom only. */
  rotate?: boolean;
  /** Levels actually populated. A level not supplied is ABSENT from
   * the face, never greyed out as a promise (Launch Completeness). */
  difficulties: Difficulty[];
  scoring: ScoreSpec;
  /** The Understand limb (spec §1): what the learner is learning. */
  objectives: string[];
}

/** Template A — Equipment Labeling (spec §5). Also carries Game 04's
 * assembly variant: when `connections` is present, a connection round
 * follows placement, and when `functionQuestions` is present, a
 * function round follows the connection round. */
export interface FunctionQuestion {
  id: string;
  prompt: string;
  /** The options, each carrying its own teaching payload. */
  options: { id: string; label: string; keyed?: boolean; feedback: FeedbackObject }[];
}

export interface LabelingPopulation extends BasePopulation {
  template: "A";
  art: StageArt;
  /** A companion detail plate (P-2's SCBA detail studies are the first
   * seat): components whose `plate` is "detail" pin on THIS art,
   * rendered as a second stage under the main one. The population
   * stays one population — one bank, one run, one score. */
  detailArt?: StageArt;
  /** Heading printed over the detail stage. */
  detailTitle?: string;
  components: EquipmentComponent[];
  /** Teaching payload per component id — required for every component. */
  feedback: Record<string, FeedbackObject>;
  connections?: {
    id: string;
    label: string;
    /** The component this connection belongs to (the key). */
    componentId: string;
    feedback: FeedbackObject;
  }[];
  /** Game 04's function round (spec Game 04: placement + connection +
   * function). Each question carries exactly one keyed option; the
   * key's text comes from the source — the engine keys nothing. */
  functionQuestions?: FunctionQuestion[];
}

/** One Template B error record (spec Game 03): a documented answer key —
 * an item is called an error only when its context and supporting
 * source establish that conclusion. */
export interface ErrorRecord {
  id: string;
  hotspot: Hotspot;
  title: string;
  reasons: { id: string; label: string }[];
  keyedReasonId: string;
  /** Carries the source citation for the error (spec Game 03). */
  feedback: FeedbackObject;
}

/** Template B — Spot the Hazard / Find the Errors (spec §5). */
export interface SpotPopulation extends BasePopulation {
  template: "B";
  art: StageArt;
  brief: string;
  errors: ErrorRecord[];
}

/** One named scene state (contract §1.1(1)). Scenario forms declare
 * at least two; a static single-state scene is lawful only for
 * identification and labeling forms. */
export interface SceneState {
  id: string;
  name: string;
  art?: StageArt;
  narrative: string;
  known: string[];
  unknown: string[];
  /** Tappable observations; ones never tapped are the after-action
   * report's missed observations. */
  hotspots?: { id: string; x: number; y: number; label: string; observation: string }[];
}

export interface DecisionOption {
  id: string;
  label: string;
  /** The keyed option. No option keys a tactic as universally correct
   * where the scenario does not establish it (spec Game 07 discipline,
   * engine law per contract §1.1(2)). */
  keyed?: boolean;
  feedback: FeedbackObject;
  nextStateId?: string;
}

export interface DecisionPoint {
  id: string;
  stateId: string;
  prompt: string;
  /** The scoring limb this point serves (spec Game 07 prints five:
   * hazard identification · decision · communication · reassessment ·
   * final review), named in the after-action report. */
  scoredAs: string;
  options: DecisionOption[];
}

/** A changing condition, declared as data (contract §1.1(3)). */
export interface ChangingCondition {
  id: string;
  afterDecisionId: string;
  description: string;
  nextStateId: string;
}

/** Template C — Decision Scenario (spec §5). */
export interface DecisionPopulation extends BasePopulation {
  template: "C";
  dispatch: string;
  objective: string;
  states: SceneState[];
  initialStateId: string;
  decisions: DecisionPoint[];
  conditions: ChangingCondition[];
  /** After-action knowledge gaps map to recommended lessons by the
   * gap's source label (contract §1.1(5)). */
  recommendedLessons: Record<string, string>;
}

export type Population = LabelingPopulation | SpotPopulation | DecisionPopulation;

export type MasteryBand = "needs-review" | "developing" | "proficient" | "mastered";

/** The prompt §9 tracking fields, emitted through the runner's
 * onEvent hook (contract §1.1(8)). The engine emits; it does not
 * persist — seating of tracking is the analytics disposition, and
 * instructor visibility is bounded by that law (contract §1.1(5)). */
export interface TrackingEvent {
  populationId: string;
  kind: "answer" | "completion" | "hint" | "reveal";
  itemId?: string;
  correct?: boolean;
  timeMs?: number;
  componentId?: string;
  /** Source section the miss maps to (the weak-area field). */
  weakArea?: string;
  repeatMistake?: boolean;
  masteryBand?: MasteryBand;
  retake?: boolean;
}

/** The after-action record (contract §1.1(5)), rendered in a fixed
 * professional form at scenario completion: decisions taken · missed
 * observations · knowledge gaps · recommended lessons. */
export interface AfterAction {
  decisions: { decisionId: string; scoredAs: string; prompt: string; chosenLabel: string; keyed: boolean }[];
  missedObservations: string[];
  knowledgeGaps: { section: string; count: number }[];
  recommendedLessons: string[];
  gameScore: number;
  accuracy: number;
  masteryBand: MasteryBand;
}
