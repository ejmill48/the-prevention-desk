/**
 * THE 4 Ls — the pure machinery (Blueprint — The 4 Ls — ASSEMBLY,
 * 2026-10-31, §3; App feasibility limb §1–§2). The determination
 * layer over the Reading Smoke spine: the scenario IS the smoke
 * generator's composition (no second scenario model is authored
 * here), and every determination's truth is either a field that
 * composition already records (LIFE's condition · LAYOUT's
 * archetype · LOCATION's placement) or a PURE DERIVATION over the
 * recorded smoke-truth record (LIFT — the one piece of new logic
 * with real content, machine-verified in scripts/four-ls-audit.mjs
 * against the generator's recorded values).
 *
 * ORDER LAW (§3.1): determinations file in Eric's set order and
 * unlock by COMMITMENT, not correctness. fourLsCommit is the law
 * as a function: a filing for any determination other than the
 * next uncommitted one is REFUSED (returns null) — a filing out
 * of order cannot land, in the player or anywhere else the filing
 * is built. Committing with no answers files the determination as
 * missed, never blocked.
 *
 * SCORING (§3.2): per-determination coverage — hit · missed ·
 * reported but read wrong — four readouts, not one score. Never
 * pass/fail, never an evaluation. A missed or read-wrong
 * determination queues by DETERMINATION in the shared
 * pd_lab_queue_v1 (the player wires it); the re-test composes a
 * different archetype from the same generator.
 *
 * CUE LAW (inherited): a determination whose decisive cue the
 * screen cannot render may not be scored. LIFT's cue is the
 * plume's MOTION, which the smoke render animates by design.
 * WIND is not rendered by the smoke stage and is not a generator
 * condition today, so deriveLift takes the wind flag as a
 * parameter that is FALSE for every generator composition — no
 * served rep keys on an unrendered cue. The flag mechanism exists
 * whole (assembly §5.2 + the Panel read's item 6): when a scenario
 * carries wind, the derivation bends the keyed behavior and the
 * readout prints the flag beside LIFT, every time.
 */
import type { LabRadioField } from "./lab-data";
import { scoreTransmission } from "./lab-core";
import type { SmokeScenario } from "./smoke-core";
import type { SmokePreset, SmokeTruth } from "./smoke-data";
import {
  DETERMINATION_FIELDS, DETERMINATION_ORDER, FOUR_LS_ARCH_LAYOUT,
  FOUR_LS_LAYOUT_AREA_OPTIONS, FOUR_LS_LAYOUT_CONSTRUCTION_OPTIONS,
  FOUR_LS_LAYOUT_HEIGHT_OPTIONS, FOUR_LS_LAYOUT_OCCUPANCY_OPTIONS,
  FOUR_LS_LIFE_OPTIONS, FOUR_LS_LIFT_BEHAVIOR_OPTIONS, FOUR_LS_LIFT_INDICATION_OPTIONS,
  FOUR_LS_MISREAD_DISPLAY,
  type DeterminationId, type FourLsAuthoredDetermination, type FourLsMisreadClass,
  type FourLsRevealRecord,
} from "./four-ls-data";

/* --------------------------- LIFE truth --------------------------- */

/** LIFE keys on the scenario's occupancy truth — the composition's
 *  condition string, the same fact the fixture briefs state and
 *  the smoke size-up's life-hazard field keys on. */
export function lifeTruthIndex(condition: string): number {
  if (condition.includes("reported inside")) return 2; // Reported — unaccounted
  if (condition.includes("reported out")) return 1; //    Reported — accounted for
  return 0; //                                            None reported (occupancy unknown)
}

/* --------------------------- LIFT truth --------------------------- */

export type LiftBase = "hard" | "steady" | "lazy";

export interface LiftTruth {
  /** Index into FOUR_LS_LIFT_BEHAVIOR_OPTIONS — the keyed filing. */
  behavior: number;
  /** Index into FOUR_LS_LIFT_INDICATION_OPTIONS. */
  indication: number;
  base: LiftBase;
  /** The wind flag stands on this readout (dissent mechanism,
   *  accuracy-pass item 6): true when the scenario carries wind
   *  and the column's behavior is wind-shaped. */
  windBent: boolean;
}

/**
 * THE DERIVATION — a pure function over the recorded smoke-truth
 * record + the preset's banking flag + the wind flag. It derives
 * no content claim: it reads the generator's recorded velocity /
 * turbulence values and keys the determination the adopted
 * definition names (the column's rise — buoyancy, speed, shape —
 * as evidence of heat). Banking smoke has lost its lift whatever
 * its recorded band says; a still column (band 0) is lazy by
 * construction.
 */
export function deriveLift(truth: SmokeTruth, preset: SmokePreset, wind: boolean): LiftTruth {
  const base: LiftBase =
    truth.velocityBand === 0 || preset.banking
      ? "lazy"
      : truth.velocityBand === 3 || (truth.velocityBand === 2 && truth.turbulence === "turbulent")
        ? "hard"
        : "steady";
  const windBent = wind && base !== "lazy";
  const behavior = base === "lazy" ? 3 : windBent ? 1 : base === "hard" ? 0 : 2;
  const indication = base === "hard" ? 0 : base === "steady" ? 1 : 2;
  return { behavior, indication, base, windBent };
}

/* ------------------------- the filing form ------------------------ */

/** The determination fields for a composition, in Eric's order,
 *  keyed from the same recorded truth the renderer derives from.
 *  LOCATION's options are the archetype's own placements — the
 *  seat is one of the rooms the generator can place a fire in. */
export function fourLsFields(sc: SmokeScenario): LabRadioField[] {
  const lift = deriveLift(sc.truth, sc.preset, false);
  const layout = FOUR_LS_ARCH_LAYOUT[sc.archetype.id];
  return [
    { id: "life-status", element: "LIFE — occupants at risk", label: "Occupants at risk — as reported", options: FOUR_LS_LIFE_OPTIONS, truth: lifeTruthIndex(sc.condition) },
    { id: "lift-behavior", element: "LIFT — the column's behavior", label: "The column's behavior — as rendered (watch the motion)", options: FOUR_LS_LIFT_BEHAVIOR_OPTIONS, truth: lift.behavior },
    { id: "lift-indication", element: "LIFT — what it indicates", label: "What the lift indicates", options: FOUR_LS_LIFT_INDICATION_OPTIONS, truth: lift.indication },
    { id: "layout-construction", element: "LAYOUT — construction", label: "Construction", options: FOUR_LS_LAYOUT_CONSTRUCTION_OPTIONS, truth: layout.construction },
    { id: "layout-occupancy", element: "LAYOUT — occupancy", label: "Occupancy", options: FOUR_LS_LAYOUT_OCCUPANCY_OPTIONS, truth: layout.occupancy },
    { id: "layout-height", element: "LAYOUT — height", label: "Height", options: FOUR_LS_LAYOUT_HEIGHT_OPTIONS, truth: layout.height },
    { id: "layout-area", element: "LAYOUT — area", label: "Area — the footprint the walk showed", options: FOUR_LS_LAYOUT_AREA_OPTIONS, truth: layout.area },
    {
      id: "location-seat", element: "LOCATION — the fire's seat", label: "The seat of the fire — room and side",
      options: sc.archetype.placements.map((p) => `${p.room} — Side ${p.side}${p.floor ? ", upper floor" : ""}`),
      truth: sc.archetype.placements.findIndex((p) => p.roomId === sc.placement.roomId),
    },
  ];
}

export function fieldsForDetermination(fields: LabRadioField[], det: DeterminationId): LabRadioField[] {
  const ids = DETERMINATION_FIELDS[det];
  return fields.filter((f) => ids.includes(f.id));
}

/* ------------- the authoring form in the machinery (G-1) -------- */

/** Per-option authoring metadata, aligned with a field's options:
 *  the filed wrong option's named misread class + its feedback.
 *  The instrument's own fields carry none (their option sets are
 *  the filing form, bare strings); an AUTHORED set carries it on
 *  every option, and fourLsScore carries the filed option's pair
 *  through to the readout — the law's central mechanism, in the
 *  machinery (build-record gap G-1). */
export interface FourLsOptionMeta {
  misreadClass: FourLsMisreadClass | null;
  feedback: string | null;
}

export interface FourLsField extends LabRadioField {
  optionMeta?: (FourLsOptionMeta | null)[];
}

/** An authored determination (the GATE 2 form) as a filing field:
 *  options become the field's options, the keyed option becomes
 *  its truth, and every option's class + feedback ride as meta. */
export function fourLsAuthoredField(det: FourLsAuthoredDetermination): FourLsField {
  const name = det.det.toUpperCase();
  return {
    id: `authored-${det.det}`,
    element: `${name} — authored determination`,
    label: det.question,
    options: det.options.map((o) => o.text),
    truth: det.options.findIndex((o) => o.keyed),
    optionMeta: det.options.map((o) => ({ misreadClass: o.misreadClass, feedback: o.feedback })),
  };
}

/* ---------------------------- order law --------------------------- */

export interface FourLsFiling {
  /** Determinations committed so far, always a prefix of
   *  DETERMINATION_ORDER — the invariant fourLsCommit maintains. */
  committed: DeterminationId[];
  answers: Record<string, number | number[] | null>;
}

export const FOUR_LS_EMPTY_FILING: FourLsFiling = { committed: [], answers: {} };

/** The next determination the order law offers, or null when the
 *  report is fully filed. */
export function fourLsNext(filing: FourLsFiling): DeterminationId | null {
  return DETERMINATION_ORDER[filing.committed.length] ?? null;
}

/**
 * Commit a determination. Returns the new filing, or NULL when
 * the commit is refused: anything other than the next
 * determination in Eric's order cannot land — not a later line
 * filed early, not a committed line re-filed. Answers may be
 * empty (the skip): the determination then files as missed.
 */
export function fourLsCommit(
  filing: FourLsFiling,
  det: DeterminationId,
  answers: Record<string, number | number[] | null>,
): FourLsFiling | null {
  if (fourLsNext(filing) !== det) return null;
  const ids = DETERMINATION_FIELDS[det];
  const picked: Record<string, number | number[] | null> = {};
  for (const id of ids) picked[id] = answers[id] ?? null;
  return { committed: [...filing.committed, det], answers: { ...filing.answers, ...picked } };
}

export function fourLsComplete(filing: FourLsFiling): boolean {
  return filing.committed.length === DETERMINATION_ORDER.length;
}

/* ----------------------------- scoring ---------------------------- */

export interface DetElementScore {
  fieldId: string;
  name: string;
  state: "hit" | "wrong" | "missed";
  /** G-1 carry-through: on a wrong element whose field carries
   *  authoring metadata, the FILED option's named misread class
   *  + feedback — the readout can name the misread because the
   *  machinery carried it here. Null where the field carries no
   *  meta (the instrument's own filing form) or the element did
   *  not file wrong. */
  misreadClass: FourLsMisreadClass | null;
  feedback: string | null;
}

export interface DetScore {
  id: DeterminationId;
  name: string;
  /** Per-determination coverage class: hit (every field filed
   *  right) · missed (nothing filed) · wrong (filed, read wrong —
   *  the rep's "reported but read wrong"). */
  state: "hit" | "wrong" | "missed";
  elements: DetElementScore[];
  /** LIFT only: the scenario carried wind and the column's
   *  behavior is wind-shaped — the readout prints this flag
   *  beside the determination, every time (item 6's mechanism). */
  windFlag: boolean;
}

export function fourLsScore(
  fields: LabRadioField[],
  filing: FourLsFiling,
  liftWindBent = false,
  groups: Record<DeterminationId, string[]> = DETERMINATION_FIELDS,
): { dets: DetScore[]; hit: number; total: number; missedDets: DeterminationId[] } {
  const res = scoreTransmission(fields, filing.answers);
  const byField = new Map(res.elements.map((e, i) => {
    const f = fields[i] as FourLsField;
    const filed = filing.answers[f.id];
    const meta = e.state === "wrong" && typeof filed === "number" ? f.optionMeta?.[filed] ?? null : null;
    return [f.id, {
      name: e.name, state: e.state,
      misreadClass: meta?.misreadClass ?? null, feedback: meta?.feedback ?? null,
    }] as const;
  }));
  const dets: DetScore[] = DETERMINATION_ORDER.map((det) => {
    const elements: DetElementScore[] = groups[det].map((fid) => {
      const e = byField.get(fid);
      return {
        fieldId: fid, name: e?.name ?? fid, state: e?.state ?? "missed",
        misreadClass: e?.misreadClass ?? null, feedback: e?.feedback ?? null,
      };
    });
    const filed = elements.some((e) => e.state !== "missed");
    const state: DetScore["state"] =
      elements.every((e) => e.state === "hit") ? "hit" : filed ? "wrong" : "missed";
    return {
      id: det,
      name: det.toUpperCase(),
      state,
      elements,
      windFlag: det === "lift" ? liftWindBent : false,
    };
  });
  const hit = dets.filter((d) => d.state === "hit").length;
  return {
    dets,
    hit,
    total: dets.length,
    missedDets: dets.filter((d) => d.state !== "hit").map((d) => d.id),
  };
}

/* --------------------------- model reveal ------------------------- */

/** The reveal's determination lines — the recorded truth restated
 *  per L, generated from the same composition the student read
 *  (never authored prose). These lines are the readout's closing
 *  model — a distinct element from the per-L REVEALS the commit
 *  fires (fourLsRevealForDet below, in the adopted format); the
 *  passed worked rep's own reveal lines stand in
 *  lib/four-ls-rep.ts, as passed. */
export function fourLsModelLines(sc: SmokeScenario): string[] {
  const lift = deriveLift(sc.truth, sc.preset, false);
  const layout = FOUR_LS_ARCH_LAYOUT[sc.archetype.id];
  const name = (id: string) => {
    const o = sc.openings.find((x) => x.id === id);
    return o ? `Side ${o.side} — ${o.label}` : id;
  };
  return [
    `LIFE — ${FOUR_LS_LIFE_OPTIONS[lifeTruthIndex(sc.condition)]} (conditions of record: ${sc.condition}).`,
    `LIFT — ${FOUR_LS_LIFT_BEHAVIOR_OPTIONS[lift.behavior]}: ${FOUR_LS_LIFT_INDICATION_OPTIONS[lift.indication]}.`,
    `LAYOUT — ${sc.archetype.name}: ${FOUR_LS_LAYOUT_CONSTRUCTION_OPTIONS[layout.construction]} · ${FOUR_LS_LAYOUT_OCCUPANCY_OPTIONS[layout.occupancy]} · ${FOUR_LS_LAYOUT_HEIGHT_OPTIONS[layout.height]} · ${FOUR_LS_LAYOUT_AREA_OPTIONS[layout.area]}. Rooms this archetype carries: ${sc.archetype.placements.map((p) => `${p.room} (Side ${p.side}${p.floor ? ", upper floor" : ""})`).join(" · ")}.`,
    `LOCATION — the fire's seat is the ${sc.placement.room}, Side ${sc.placement.side}${sc.placement.floor ? ", upper floor" : ""}. Exhaust: ${sc.truth.exhaust.length ? sc.truth.exhaust.map(name).join(" · ") : "nothing showing"} · Intake: ${sc.truth.intake.length ? sc.truth.intake.map(name).join(" · ") : "none identified"}.`,
  ];
}

/** The wind-flag line the readout prints beside LIFT whenever a
 *  scenario carries wind (accuracy-pass item 6 — the mechanism
 *  ships with the instrument; the wording is the dissent's own
 *  point, carried as a generated flag, not authored doctrine). */
export const FOUR_LS_WIND_FLAG_LINE =
  "Wind flag on this scenario: the column's bend aloft is the wind's signature, not the fire's — the lift read stands with its confound attached.";

/* -------------------- the reveal machinery ---------------------- */
/**
 * THE REVEAL (the adopted format, Eric, Oct 31, 2026, 16:12 PDT —
 * accuracy-pass item 3 DISPOSED): a reveal fires IMMEDIATELY on a
 * determination's commit (the player renders it in the line's own
 * slot, not once at the readout), in the format's two forms:
 * correct = head "Evidence recognized" + the scene observation
 * that supports the key (1–2 short sentences) · incorrect = the
 * NAMED MISREAD + the exact observation that disproves it
 * (exactly one sentence) · a reveal explains only its own L —
 * never leaks a later one. A determination filed as missed fires
 * no reveal: the format's two forms both presuppose a filing,
 * and a skip's readout stays "not reported."
 *
 * For the instrument's own fields (no authoring metadata), the
 * misread class is DERIVED: a filed option that contradicts the
 * recorded truth is a contradicts-the-scene misread, and the
 * disproving observation is generated from the record itself.
 * For an authored field (meta present), the class + the body are
 * the filed option's own — its feedback IS the disproving
 * observation, authored in the format.
 */
export interface FourLsReveal {
  det: DeterminationId;
  outcome: "correct" | "incorrect";
  head: string;
  misreadClass: FourLsMisreadClass | null;
  body: string;
}

function revealCorrectBody(sc: SmokeScenario, det: DeterminationId): string {
  const lift = deriveLift(sc.truth, sc.preset, false);
  const layout = FOUR_LS_ARCH_LAYOUT[sc.archetype.id];
  switch (det) {
    case "life":
      return `The conditions of record state it: ${sc.condition}.`;
    case "lift":
      return `${FOUR_LS_LIFT_BEHAVIOR_OPTIONS[lift.behavior]}: ${FOUR_LS_LIFT_INDICATION_OPTIONS[lift.indication]}.`;
    case "layout":
      return `${sc.archetype.name}: ${FOUR_LS_LAYOUT_CONSTRUCTION_OPTIONS[layout.construction]} · ${FOUR_LS_LAYOUT_OCCUPANCY_OPTIONS[layout.occupancy]} · ${FOUR_LS_LAYOUT_HEIGHT_OPTIONS[layout.height]} · ${FOUR_LS_LAYOUT_AREA_OPTIONS[layout.area]}. Rooms this archetype carries: ${sc.archetype.placements.map((p) => `${p.room} (Side ${p.side}${p.floor ? ", upper floor" : ""})`).join(" · ")}.`;
    case "location":
      return `The fire's seat is the ${sc.placement.room}, Side ${sc.placement.side}${sc.placement.floor ? ", upper floor" : ""}.`;
  }
}

/** The reveal a determination's COMMIT fires — or null when the
 *  determination filed as missed. Computed from the filing as
 *  committed, so the player renders it in the line's slot the
 *  moment the commit lands (R-1 immediacy). */
export function fourLsRevealForDet(
  sc: SmokeScenario,
  fields: LabRadioField[],
  det: DeterminationId,
  filing: FourLsFiling,
): FourLsReveal | null {
  const score = fourLsScore(fields, filing);
  const d = score.dets.find((x) => x.id === det);
  if (!d || d.state === "missed") return null;
  if (d.state === "hit") {
    return { det, outcome: "correct", head: "Evidence recognized", misreadClass: null, body: revealCorrectBody(sc, det) };
  }
  const wrongEl = d.elements.find((e) => e.state === "wrong");
  if (!wrongEl) {
    /* Filed in part: some elements hit, none wrong, one or more
     * left unreported — the reveal names the gap against the
     * record, in one sentence, on this line only. */
    const missedEl = d.elements.find((e) => e.state === "missed");
    const mField = fields.find((f) => f.id === missedEl?.fieldId);
    const mTruth = mField && typeof mField.truth === "number" ? mField.options[mField.truth] : "the record";
    return {
      det, outcome: "incorrect",
      head: `Misread — ${FOUR_LS_MISREAD_DISPLAY["omits-or-misinterprets-an-essential-part"]}`,
      misreadClass: "omits-or-misinterprets-an-essential-part",
      body: `The line stands partly unreported — for ${mField?.label ?? "one field"} the record shows "${mTruth}".`,
    };
  }
  const field = fields.find((f) => f.id === wrongEl?.fieldId) as FourLsField | undefined;
  const filed = wrongEl ? filing.answers[wrongEl.fieldId] : null;
  if (wrongEl?.feedback) {
    return {
      det, outcome: "incorrect",
      head: `Misread — ${FOUR_LS_MISREAD_DISPLAY[wrongEl.misreadClass ?? "contradicts-the-scene"]}`,
      misreadClass: wrongEl.misreadClass, body: wrongEl.feedback,
    };
  }
  const filedText = field && typeof filed === "number" ? field.options[filed] : "that filing";
  const truthText = field && typeof field.truth === "number" ? field.options[field.truth] : "the record";
  return {
    det, outcome: "incorrect",
    head: `Misread — ${FOUR_LS_MISREAD_DISPLAY["contradicts-the-scene"]}`,
    misreadClass: "contradicts-the-scene",
    body: `You filed "${filedText}" — the record shows "${truthText}".`,
  };
}

/** The reveal an AUTHORED determination's filing fires, from the
 *  set's own records: the keyed filing fires revealCorrect; a
 *  wrong filing fires that option's revealIncorrect — its head
 *  names the option's misread class, its body is the authored
 *  disproving observation. A missed filing fires none. */
export function fourLsAuthoredReveal(
  det: FourLsAuthoredDetermination,
  filedIndex: number | null,
): FourLsRevealRecord | null {
  if (filedIndex === null) return null;
  const keyed = det.options.findIndex((o) => o.keyed);
  return filedIndex === keyed ? det.revealCorrect : det.revealIncorrect[filedIndex] ?? null;
}

/* --------------------------- local records ------------------------ */

/** pd_fourls_v1 store (the chassis store idiom): per-scenario
 *  round stats + the cumulative per-determination miss counts.
 *  Local only — the server sees telemetry events and nothing else
 *  (no new score table, no records surface a buyer receives). */
export interface FourLsStat {
  date: string;
  roundsDone: number;
  cleanRounds: number;
  detMissed: Record<string, number>;
}

export const FOUR_LS_EMPTY_STAT: FourLsStat = {
  date: "", roundsDone: 0, cleanRounds: 0, detMissed: {},
};

export function fourLsRecordRound(prev: FourLsStat, missedDets: DeterminationId[]): FourLsStat {
  const detMissed = { ...prev.detMissed };
  for (const d of missedDets) detMissed[d] = (detMissed[d] ?? 0) + 1;
  return {
    date: new Date().toISOString().slice(0, 10),
    roundsDone: prev.roundsDone + 1,
    cleanRounds: prev.cleanRounds + (missedDets.length === 0 ? 1 : 0),
    detMissed,
  };
}
