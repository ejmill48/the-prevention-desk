/**
 * Fix the Work (NGR-02) — webapp client core. A TS port of the static/app
 * engine core (files/site/tg-fixwork.js), identical in behavior.
 *
 * THIS FILE CONTAINS NO CHAIN CONTENT AND NO KEYS. A chain exists only
 * in the response of GET /api/lab/fixwork, released by the server only
 * after the worked-correct + mastery gate (migration 0016) clears. The
 * shapes below mirror lib/fixwork.server.ts's ClientChainPayload — the
 * payload type is redeclared here (not imported) so no client module
 * ever imports the server module that holds the keys.
 */

export const FIXWORK_PROCEDURE = "test-only-arithmetic";

export interface ChainStep {
  label: string;
  text: string;
  value: number;
}

export interface ChainPayload {
  procedure: string;
  testOnly: true;
  round: number;
  roundsTotal: number;
  title: string;
  given: string;
  steps: ChainStep[];
  flagsError: boolean;
  planted: { stepIndex: number; errorType: string; correctValue: number } | null;
  correctValues: number[];
  repairOptions: number[];
  completion: { label: string; text: string; options: number[]; correctValue: number } | null;
}

export interface GateState {
  open: boolean;
  viewed: boolean;
  mastery: boolean;
  remaining: ("view-worked-correct" | "pass-mastery")[];
}

export interface MasteryCheckPublic {
  items: { id: string; prompt: string; options: number[] }[];
  passMark: string;
}

export const ERROR_TYPES = [
  { id: "arithmetic-slip", label: "Arithmetic slip", hint: "the operation was right, the number came out wrong" },
  { id: "wrong-operation", label: "Wrong operation", hint: "added where the job said multiply, or the like" },
  { id: "copied-number", label: "Copied number", hint: "a number from an earlier step reused where it does not belong" },
  { id: "dropped-step", label: "Dropped step", hint: "a step the job required never happened" },
] as const;

export function errorTypeLabel(id: string): string {
  return ERROR_TYPES.find((t) => t.id === id)?.label ?? id;
}

export interface FixWorkPlay {
  payload: ChainPayload;
  phase: "locate" | "name" | "repair" | "complete" | "autopsy";
  pickedStep: number | null;
  pickedType: string | null;
  pickedRepair: number | null;
  pickedCompletion: number | null;
  located: boolean;
  named: boolean;
  repaired: boolean;
  completed: boolean;
  locateAttempts: number;
  nameAttempts: number;
  repairAttempts: number;
  completionAttempts: number;
  msg: string;
}

export function createPlay(payload: ChainPayload): FixWorkPlay {
  return {
    payload,
    phase: payload.completion ? "complete" : "locate",
    pickedStep: null, pickedType: null, pickedRepair: null, pickedCompletion: null,
    located: false, named: false, repaired: false, completed: false,
    locateAttempts: 0, nameAttempts: 0, repairAttempts: 0, completionAttempts: 0,
    msg: "",
  };
}

export function pickStep(st: FixWorkPlay, idx: number): FixWorkPlay {
  if (st.phase !== "locate" || !st.payload.planted) return st;
  const next = { ...st, locateAttempts: st.locateAttempts + 1 };
  if (idx === st.payload.planted.stepIndex) {
    next.pickedStep = idx; next.located = true; next.phase = "name";
    next.msg = "That is the step. Now name what kind of error it is.";
  } else {
    next.msg = "Not that step — that line checks out. Keep looking.";
  }
  return next;
}

export function pickType(st: FixWorkPlay, typeId: string): FixWorkPlay {
  if (st.phase !== "name" || !st.payload.planted) return st;
  const next = { ...st, nameAttempts: st.nameAttempts + 1, pickedType: typeId };
  if (typeId === st.payload.planted.errorType) {
    next.named = true; next.phase = "repair";
    next.msg = "Named. Now repair it: choose the value this step should have produced.";
  } else {
    next.msg = "That is not the kind of error planted here — look at the step again.";
  }
  return next;
}

export function pickRepair(st: FixWorkPlay, value: number): FixWorkPlay {
  if (st.phase !== "repair" || !st.payload.planted) return st;
  const next = { ...st, repairAttempts: st.repairAttempts + 1, pickedRepair: value };
  if (value === st.payload.planted.correctValue) {
    next.repaired = true; next.phase = "autopsy";
    next.msg = "Repaired — the chain re-resolves clean from that step. Autopsy below.";
  } else {
    next.msg = "That repair does not re-resolve the chain — the steps after it still would not land. Try again.";
  }
  return next;
}

export function pickCompletion(st: FixWorkPlay, value: number): FixWorkPlay {
  if (st.phase !== "complete" || !st.payload.completion) return st;
  const next = { ...st, completionAttempts: st.completionAttempts + 1, pickedCompletion: value };
  if (value === st.payload.completion.correctValue) {
    next.completed = true; next.phase = "autopsy";
    next.msg = "Chain completed — it lands where the job says it should. Autopsy below.";
  } else {
    next.msg = "That completion does not land the chain where the job says. Try again.";
  }
  return next;
}

export function resolvedValues(st: FixWorkPlay): number[] {
  const done = st.payload.completion ? st.completed : st.repaired;
  return done ? [...st.payload.correctValues] : st.payload.steps.map((s) => s.value);
}

export interface AutopsyRow {
  label: string;
  danaText: string;
  danaValue: number | null;
  correctValue: number;
  planted: boolean;
  plantedLabel: string;
}

export function autopsyRows(st: FixWorkPlay): AutopsyRow[] {
  const p = st.payload;
  const rows: AutopsyRow[] = p.steps.map((s, i) => {
    const planted = Boolean(p.planted) && p.planted!.stepIndex === i;
    return {
      label: s.label, danaText: s.text, danaValue: s.value,
      correctValue: p.correctValues[i],
      planted,
      plantedLabel: planted
        ? `PLANTED ERROR — ${errorTypeLabel(p.planted!.errorType)} (planted by the Desk for this exercise; Dana is a fictional classmate)`
        : "",
    };
  });
  if (p.completion) {
    rows.push({
      label: p.completion.label,
      danaText: `${p.completion.text} (Dana stopped here — unfinished)`,
      danaValue: st.pickedCompletion,
      correctValue: p.completion.correctValue,
      planted: false, plantedLabel: "",
    });
  }
  return rows;
}

export function verdict(st: FixWorkPlay): string {
  if (st.phase !== "autopsy") return "";
  const tries = (n: number) => (n > 1 ? `in ${n} tries` : "first try");
  if (st.payload.completion) {
    return `You completed the unfinished chain ${st.completionAttempts > 1 ? `in ${st.completionAttempts} tries` : "on the first try"}. No score is kept and nothing here predicts an exam result — the autopsy is the lesson.`;
  }
  return `Located ${tries(st.locateAttempts)} · named ${tries(st.nameAttempts)} · repaired ${tries(st.repairAttempts)}. No score is kept and nothing here predicts an exam result — the autopsy is the lesson.`;
}
