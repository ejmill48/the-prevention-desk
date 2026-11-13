/**
 * "Read the Door" — pure core. Deterministic, side-effect-free
 * scoring in the lib/tic-core.ts idiom: components own DOM and
 * storage; everything here is a pure function of its inputs, so a
 * scripted set of choices always produces the same readout.
 *
 * THE READ KEY IS DERIVED, NEVER AUTHORED TWICE: the expected read
 * is a pure function of the scene's documented configuration
 * (QA §4 door-truth check 1 — a key contradicting its own door's
 * record is a drill defect; derivation makes that class impossible
 * by construction). The call key is the scene's truth table
 * (callReads + keyedCall), and the audit re-derives every entry.
 *
 * THE READOUT IS COVERAGE, in the chassis's three classes — hit ·
 * missed · reported but read wrong — never pass/fail, never an
 * "evaluation" (the size-up grading law, carried).
 */
import type {
  DoorConfig, DoorMethod, DoorSceneDef, DoorSecurityRead,
} from "./door-data";

export type ReadClass = "hit" | "missed" | "read-wrong";

export interface DoorRead {
  swing: string;
  material: string;
  lock: string;
  security: DoorSecurityRead;
}

export interface DoorReadKey {
  swing: string;
  material: string;
  lock: string;
  /** The expected security answer: the configuration's value when
   *  the render shows it, "cant-tell" when the render genuinely
   *  withholds it (the scored honest answer, feasibility §2.2). */
  security: DoorSecurityRead;
}

/** The expected read, derived from the documented configuration. */
export function doorReadKey(config: DoorConfig): DoorReadKey {
  return {
    swing: config.swing,
    material: config.material,
    lock: config.lock,
    security: config.securityReadable ? config.security : "cant-tell",
  };
}

/** One attribute's coverage class:
 *  - exact match → hit;
 *  - "can't tell" where the truth WAS readable → missed (the cue
 *    stood on the face and went unread);
 *  - "can't tell" where the truth was withheld → hit (the honest
 *    answer, scored — handled by the key derivation above: the key
 *    itself reads "cant-tell" there);
 *  - a definite answer that contradicts the truth → read wrong —
 *    including naming a security the door does not carry, and
 *    calling "none" over one it does. */
export function classifyRead(expected: string, given: string): ReadClass {
  if (given === expected) return "hit";
  if (given === "cant-tell") return "missed";
  return "read-wrong";
}

export interface DoorReadResult {
  rows: { attribute: "swing" | "material" | "lock" | "security"; expected: string; given: string; cls: ReadClass }[];
  hits: number;
  total: number;
  /** Every attribute hit — the round's clean-read test. */
  clean: boolean;
}

export function doorReadScore(scene: DoorSceneDef, read: DoorRead): DoorReadResult {
  const key = doorReadKey(scene.config);
  const rows = (["swing", "material", "lock", "security"] as const).map((attribute) => {
    const expected = key[attribute];
    const given = read[attribute];
    return { attribute, expected, given, cls: classifyRead(expected, given) };
  });
  const hits = rows.filter((r) => r.cls === "hit").length;
  return { rows, hits, total: rows.length, clean: hits === rows.length };
}

/* ------------------------------ call ------------------------------- */

export interface DoorCall {
  method: DoorMethod;
  toolSet: string;
  firstMove: number;
}

export interface DoorCallResult {
  method: DoorMethod;
  verdict: "works" | "works-at-cost" | "fails";
  note: string;
  /** The keyed call's parts, for the readout's comparison lines. */
  keyed: { method: DoorMethod; toolSet: string; firstMove: number };
  toolSetOnKey: boolean;
  firstMoveOnKey: boolean;
  /** The call AS FILED would have worked cleanly: the keyed method
   *  with its keyed tool set and first move. */
  onKey: boolean;
}

/** The call read against the truth: the method's verdict comes from
 *  the scene's own table; the tool set and first move score against
 *  the keyed call. */
export function doorCallScore(scene: DoorSceneDef, call: DoorCall): DoorCallResult {
  const read = scene.callReads[call.method];
  const toolSetOnKey = call.toolSet === scene.keyedCall.toolSet;
  const firstMoveOnKey = call.firstMove === scene.keyedCall.firstMove;
  return {
    method: call.method,
    verdict: read.verdict,
    note: read.note,
    keyed: scene.keyedCall,
    toolSetOnKey,
    firstMoveOnKey,
    onKey: call.method === scene.keyedCall.method && toolSetOnKey && firstMoveOnKey,
  };
}

/* ---------------------------- anatomy ------------------------------ */

export interface DoorAnatomyResult { correct: boolean; keyMiss: boolean }

/** NAME THE IRONS scoring — tap the member, or answer its job. */
export function doorAnatomyScore(
  item: { key: { memberId?: string; choiceIndex?: number } },
  pick: { memberId?: string; choiceIndex?: number },
): DoorAnatomyResult {
  if (item.key.memberId !== undefined) {
    const correct = pick.memberId === item.key.memberId;
    return { correct, keyMiss: !correct };
  }
  if (item.key.choiceIndex !== undefined) {
    const correct = pick.choiceIndex === item.key.choiceIndex;
    return { correct, keyMiss: !correct };
  }
  return { correct: false, keyMiss: true };
}

/* --------------- per-browser record (the decks' shape) ------------- */

export interface DoorRoundStat {
  date: string; roundsDone: number; streak: number; cleared: boolean; bestStreak: number;
  lastAccuracy: number | null;
}

export interface DoorStore { rounds: Record<string, DoorRoundStat>; drillClean: boolean }

export const DOOR_EMPTY_STAT: DoorRoundStat = {
  date: "", roundsDone: 0, streak: 0, cleared: false, bestStreak: 0, lastAccuracy: null,
};
