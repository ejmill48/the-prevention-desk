/**
 * Training Library — P-0 ENGINE: the pure scoring / mastery /
 * validation core. Every rule the runners apply lives here as a pure
 * function, so the engine's behavior is executable-verifiable without
 * a browser (the runners are thin state holders over these rules).
 *
 * Scoring grain (spec §6): GAME SCORE measures performance in a
 * particular attempt; MASTERY SCORE measures repeated accuracy across
 * attempts. The two never merge into one number.
 */
import type {
  DecisionPopulation,
  FeedbackObject,
  LabelingPopulation,
  MasteryBand,
  Population,
  ScoreSpec,
  SpotPopulation,
} from "./types";

/** Spec §6 mastery bands — proposed platform thresholds, printed as
 * platform measures, never as NFPA qualification standards. */
export function masteryBandFor(accuracy: number): MasteryBand {
  if (accuracy >= 0.9) return "mastered";
  if (accuracy >= 0.8) return "proficient";
  if (accuracy >= 0.7) return "developing";
  return "needs-review";
}

export const MASTERY_BAND_LABEL: Record<MasteryBand, string> = {
  "needs-review": "Needs review",
  developing: "Developing",
  proficient: "Proficient",
  mastered: "Mastered",
};

/** One scored answer event inside a run. */
export interface AnswerEvent {
  itemId: string;
  correct: boolean;
  explanationCorrect?: boolean;
  connectionCorrect?: boolean;
  /** Game 04's function limb: the learner answered the function
   * question correctly. Scores spec.perExplanation (Game 04 pays
   * function at its middle grain, 10). */
  functionCorrect?: boolean;
  hintUsed?: boolean;
  /** The item took a wrong attempt before its correct answer — the
   * run is not clean (the spec's no-mistakes bonus does not award),
   * though the item still scores its points when it lands. */
  spoiled?: boolean;
}

export interface RunScore {
  gameScore: number;
  correctCount: number;
  totalCount: number;
  /** First-attempt accuracy across the run's items (0..1). */
  accuracy: number;
  hintsUsed: number;
  clean: boolean;
}

/**
 * Applies a population's ScoreSpec to a run's events. Points come from
 * the spec's per-game tables via the population; the engine adds
 * nothing and invents nothing. Bonuses: cleanBonus only when the run
 * has zero incorrect events; completionBonus only when `completed`.
 * The total floors at 0 (no negative points).
 */
export function scoreRun(events: AnswerEvent[], spec: ScoreSpec, completed: boolean): RunScore {
  let pts = 0;
  let correct = 0;
  let hints = 0;
  for (const e of events) {
    // PLI ruling (a) on the P-4 scoring question (Nov 10, 2026): a Game 04
    // rung event (connectionCorrect / functionCorrect) scores its limb
    // price ONLY — the three limbs are independent 10s; perCorrect does
    // not stack on top. Decision-room explanation events are untouched.
    // PLI's miss-figure ruling (Nov 10, 2026): rung detection is by flag
    // PRESENCE — a missed rung (flag false) is still a rung event, and
    // its unearned limb price means the event pays 0, never perCorrect.
    const rung = e.connectionCorrect !== undefined || e.functionCorrect !== undefined;
    if (e.correct) {
      if (!rung) pts += spec.perCorrect;
      correct++;
    }
    if (e.explanationCorrect) pts += spec.perExplanation ?? 0;
    if (e.connectionCorrect) pts += spec.perConnection ?? spec.perCorrect;
    if (e.functionCorrect) pts += spec.perExplanation ?? spec.perCorrect;
    if (e.hintUsed) {
      pts -= spec.hintDeduction ?? 0;
      hints++;
    }
  }
  const clean = events.length > 0 && events.every((e) => e.correct && !e.spoiled && e.explanationCorrect !== false && e.connectionCorrect !== false && e.functionCorrect !== false);
  if (completed && clean && spec.cleanBonus) pts += spec.cleanBonus;
  if (completed && spec.completionBonus) pts += spec.completionBonus;
  return {
    gameScore: Math.max(0, pts),
    correctCount: correct,
    totalCount: events.length,
    accuracy: events.length ? correct / events.length : 0,
    hintsUsed: hints,
    clean,
  };
}

/**
 * The Retain mechanic (spec §1, element 5; contract §1.1): missed
 * items repeat until the student demonstrates mastery. The ledger is
 * per-item across rounds: an item's mastery accuracy is its
 * FIRST-attempt record in the first round that presented it (mastery
 * measures repeated accuracy across attempts, so a repeat-round cure
 * completes the run but does not rewrite the first-attempt record).
 */
export interface MasteryLedger {
  /** itemId -> answered correctly on its first-ever presentation. */
  firstAttempt: Record<string, boolean>;
  /** itemIds missed in the latest round, owed a repeat. */
  owedRepeat: string[];
}

export function emptyLedger(): MasteryLedger {
  return { firstAttempt: {}, owedRepeat: [] };
}

/** Records one round's first presentations + which items were missed
 * in that round (and so repeat). Returns a new ledger. */
export function recordRound(
  ledger: MasteryLedger,
  presented: { itemId: string; firstTryCorrect: boolean }[],
  missedItemIds: string[],
): MasteryLedger {
  const firstAttempt = { ...ledger.firstAttempt };
  for (const p of presented) {
    if (!(p.itemId in firstAttempt)) firstAttempt[p.itemId] = p.firstTryCorrect;
  }
  return { firstAttempt, owedRepeat: [...missedItemIds] };
}

/** Mastery accuracy across everything the ledger has ever presented. */
export function masteryAccuracy(ledger: MasteryLedger): number {
  const vals = Object.values(ledger.firstAttempt);
  if (!vals.length) return 0;
  return vals.filter(Boolean).length / vals.length;
}

export function masteryBand(ledger: MasteryLedger): MasteryBand {
  return masteryBandFor(masteryAccuracy(ledger));
}

/* ---------- Answer rules (the runners call these; nothing is
   re-derived inside a component) ---------- */

/** Template A placement rule: a placement is correct iff the label
 * placed is the hotspot's own component. An incorrect placement
 * returns to the label bank (spec Game 02) — the runner applies that
 * state change; the rule is decided here. */
export function placementCorrect(pop: LabelingPopulation, hotspotComponentId: string, labelComponentId: string): boolean {
  return (
    hotspotComponentId === labelComponentId &&
    pop.components.some((c) => c.id === hotspotComponentId)
  );
}

/** Template B rules: finding the error and explaining it score as
 * separate limbs (spec Game 03: identified 10 · explanation 10). */
export function spotFound(pop: SpotPopulation, errorId: string): boolean {
  return pop.errors.some((e) => e.id === errorId);
}
export function spotReasonCorrect(pop: SpotPopulation, errorId: string, reasonId: string): boolean {
  const rec = pop.errors.find((e) => e.id === errorId);
  return !!rec && rec.keyedReasonId === reasonId;
}

/** Template C rule: the keyed option is the population's identified
 * key; an option with no keyed sibling in its decision point is a
 * contract defect (see validatePopulation), never a silent pass. */
export function decisionKeyed(pop: DecisionPopulation, decisionId: string, optionId: string): boolean {
  const d = pop.decisions.find((x) => x.id === decisionId);
  if (!d) return false;
  const opt = d.options.find((o) => o.id === optionId);
  return !!opt && opt.keyed === true;
}

/* ---------- Contract guards ---------- */

/**
 * The §6 payload guard (contract §1.1(4)). Returns the list of
 * contract violations; an empty list means the object may render.
 * A bare verdict is unrenderable BY CONSTRUCTION: FeedbackCard takes
 * only a FeedbackObject and refuses one that fails this guard.
 */
export function validateFeedback(fb: FeedbackObject): string[] {
  const errs: string[] = [];
  if (!fb || typeof fb !== "object") return ["feedback object missing"];
  if (!fb.correctAnswer || !fb.correctAnswer.trim()) errs.push("correctAnswer missing");
  if (!fb.explanation || !fb.explanation.trim()) errs.push("explanation missing");
  if (!fb.whyItMatters || !fb.whyItMatters.trim()) errs.push("whyItMatters missing");
  if (fb.source && fb.notVerified) errs.push("source and NOT VERIFIED marker both present");
  if (!fb.source && !fb.notVerified) errs.push("no source and no NOT VERIFIED marker — an invented citation is barred; mark it NOT VERIFIED");
  if (fb.source && !fb.source.label.trim()) errs.push("source label empty");
  return errs;
}

/**
 * Population validation against the contract (§1.1). Returns
 * violations; a population with violations does not seat. Checks are
 * structural (the content's truth is PLI's verification, not the
 * engine's): scenario forms declare ≥2 states · decision points carry
 * ≥2 options with a key · changing conditions reference real states
 * and decisions · every labeling component carries a hotspot and a
 * valid feedback object · every spot record carries ≥2 reasons, a key
 * among them, and a valid feedback object · declared difficulty levels
 * exist (a level not populated is absent, contract §1.1(6)).
 */
export function validatePopulation(pop: Population): string[] {
  const errs: string[] = [];
  if (!pop.id) errs.push("population id missing");
  if (!pop.difficulties.length) errs.push("no difficulty levels declared");
  if (pop.template === "A") {
    const p = pop as LabelingPopulation;
    if (!p.components.length) errs.push("labeling population has no components");
    for (const c of p.components) {
      if (!c.hotspot && !c.textDefined) errs.push(`component ${c.id} has no hotspot`);
      const fb = p.feedback[c.id];
      if (!fb) errs.push(`component ${c.id} has no feedback object`);
      else for (const e of validateFeedback(fb)) errs.push(`component ${c.id}: ${e}`);
      if (c.verification === "not-verified") errs.push(`component ${c.id} is NOT VERIFIED — it does not seat`);
    }
    for (const conn of p.connections ?? []) {
      if (!p.components.some((c) => c.id === conn.componentId)) errs.push(`connection ${conn.id} keys unknown component ${conn.componentId}`);
      for (const e of validateFeedback(conn.feedback)) errs.push(`connection ${conn.id}: ${e}`);
    for (const fq of p.functionQuestions ?? []) {
      if (!fq.options.length) errs.push(`function question ${fq.id} carries no options`);
      if (fq.options.filter((o) => o.keyed).length !== 1) errs.push(`function question ${fq.id} must carry exactly one keyed option`);
      for (const o of fq.options) {
        for (const e of validateFeedback(o.feedback)) errs.push(`function question ${fq.id} option ${o.id}: ${e}`);
      }
    }
    }
  }
  if (pop.template === "B") {
    const p = pop as SpotPopulation;
    if (!p.errors.length) errs.push("spot population has no error records");
    for (const rec of p.errors) {
      if (rec.reasons.length < 2) errs.push(`error ${rec.id} carries fewer than two reasons`);
      if (!rec.reasons.some((r) => r.id === rec.keyedReasonId)) errs.push(`error ${rec.id} keys a reason it does not offer`);
      for (const e of validateFeedback(rec.feedback)) errs.push(`error ${rec.id}: ${e}`);
    }
  }
  if (pop.template === "C") {
    const p = pop as DecisionPopulation;
    if (p.states.length < 2) errs.push("scenario form declares fewer than two scene states (contract §1.1(1))");
    if (!p.states.some((s) => s.id === p.initialStateId)) errs.push("initial state is not among the declared states");
    const stateIds = new Set(p.states.map((s) => s.id));
    for (const d of p.decisions) {
      if (!stateIds.has(d.stateId)) errs.push(`decision ${d.id} sits in undeclared state ${d.stateId}`);
      if (d.options.length < 2) errs.push(`decision ${d.id} carries fewer than two options`);
      if (!d.options.some((o) => o.keyed)) errs.push(`decision ${d.id} keys no option`);
      for (const o of d.options) {
        for (const e of validateFeedback(o.feedback)) errs.push(`decision ${d.id} option ${o.id}: ${e}`);
        if (o.nextStateId && !stateIds.has(o.nextStateId)) errs.push(`decision ${d.id} option ${o.id} leads to undeclared state ${o.nextStateId}`);
      }
    }
    for (const cond of p.conditions) {
      if (!p.decisions.some((d) => d.id === cond.afterDecisionId)) errs.push(`condition ${cond.id} triggers on undeclared decision ${cond.afterDecisionId}`);
      if (!stateIds.has(cond.nextStateId)) errs.push(`condition ${cond.id} leads to undeclared state ${cond.nextStateId}`);
    }
  }
  return errs;
}
