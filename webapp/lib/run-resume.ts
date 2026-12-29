/**
 * INTERRUPTION SURVIVAL — the client run-state seam (Annex #11,
 * Limb 2, Nov 1, 2026). A timed attempt whose answers live only in
 * component state dies with the tab: answers lost, clock silently
 * restarted. This module is the persistence the two timed runners
 * (the Gauge, the 66 Sprint forms) keep their in-progress state in:
 * the attempt's answers, position, and — load-bearing — its
 * ORIGINAL start instant, written to device storage as the attempt
 * progresses and read back on return.
 *
 * THE CLOCK POSTURE, stated once for both instruments: the clock is
 * WALL-CLOCK from the attempt's start instant. Time away counts —
 * nothing pauses it, nothing extends it, and a resumed attempt's
 * elapsed is recomputed from the stored start, never restarted.
 * That is the Exam Sim's standing deadline law applied to the two
 * measurement instruments: the pace the candidate is measured
 * against does not move because the world interrupted.
 *
 * THE PRIORITY-1 DEFECT REGISTER: when a returning attempt finds
 * its run-state gone or unreadable while the instrument's own
 * trace says a run was begun (the Gauge: a stored session token
 * whose run-state is missing; the Sprint: a run-state record that
 * fails its shape check), the attempt has DIED on interruption.
 * The runner registers it here — a named, dated entry carrying the
 * attempt's identity — and tells the candidate on the face; the
 * register is the perfection queue's in-tree intake on this device
 * (see the Annex #11 build record for the protocol and the named
 * residual: a server-side defect intake is a Sitting act).
 *
 * Pure over a StorageLike so the harness (scripts/
 * annex11-resume-harness.mjs) drives the exact code the runners
 * run, against an in-memory store. No framework imports.
 */

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/* ── Gauge run state ─────────────────────────────────────────────── */

export interface GaugeRunState {
  v: 1;
  token: string;
  answers: (number | null)[];
  idx: number;
  /** Epoch ms of the run's start — the clock's anchor. */
  startedAt: number;
  savedAt: number;
}

export function gaugeRunKey(cert: string): string {
  return `pd_gauge_run_${cert}`;
}

export function isGaugeRunState(x: unknown): x is GaugeRunState {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    s.v === 1 &&
    typeof s.token === "string" &&
    Array.isArray(s.answers) &&
    s.answers.every((a) => a === null || (typeof a === "number" && Number.isInteger(a) && a >= 0)) &&
    typeof s.idx === "number" &&
    Number.isInteger(s.idx) &&
    s.idx >= 0 &&
    typeof s.startedAt === "number" &&
    Number.isFinite(s.startedAt) &&
    s.startedAt > 0
  );
}

export function saveGaugeRunState(store: StorageLike, cert: string, state: GaugeRunState): void {
  try {
    store.setItem(gaugeRunKey(cert), JSON.stringify(state));
  } catch {
    /* storage full/blocked: the run continues in memory; the
       interruption posture degrades to today's, never to a crash. */
  }
}

/** Read a stored Gauge run state: {state} when it parses and
 *  shape-checks, {corrupt:true} when bytes exist but do not, and
 *  {state:null} when nothing is stored. */
export function readGaugeRunState(
  store: StorageLike,
  cert: string,
): { state: GaugeRunState | null; corrupt: boolean } {
  let raw: string | null = null;
  try {
    raw = store.getItem(gaugeRunKey(cert));
  } catch {
    return { state: null, corrupt: false };
  }
  if (!raw) return { state: null, corrupt: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isGaugeRunState(parsed)) return { state: parsed, corrupt: false };
  } catch {
    /* fall through to corrupt */
  }
  return { state: null, corrupt: true };
}

export function clearGaugeRunState(store: StorageLike, cert: string): void {
  try {
    store.removeItem(gaugeRunKey(cert));
  } catch {
    /* nothing to clear against */
  }
}

/* ── 66 Sprint form run state ────────────────────────────────────── */

export interface DiagnosticRunState {
  v: 1;
  sessionId: string;
  formId: "A" | "B";
  /** The per-item attempt state, in the runner's own ItemState
   *  shape — opaque to this module beyond being a record. */
  items: Record<string, unknown>;
  idx: number;
  /** Epoch ms of the form's start — the clock's anchor. */
  startedAt: number;
  savedAt: number;
}

export function diagnosticRunKey(sessionId: string, formId: "A" | "B"): string {
  return `pd_diag_run_${sessionId}_${formId}`;
}

export function isDiagnosticRunState(x: unknown): x is DiagnosticRunState {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    s.v === 1 &&
    typeof s.sessionId === "string" &&
    (s.formId === "A" || s.formId === "B") &&
    typeof s.items === "object" &&
    s.items !== null &&
    !Array.isArray(s.items) &&
    typeof s.idx === "number" &&
    Number.isInteger(s.idx) &&
    s.idx >= 0 &&
    typeof s.startedAt === "number" &&
    Number.isFinite(s.startedAt) &&
    s.startedAt > 0
  );
}

export function saveDiagnosticRunState(
  store: StorageLike,
  state: DiagnosticRunState,
): void {
  try {
    store.setItem(diagnosticRunKey(state.sessionId, state.formId), JSON.stringify(state));
  } catch {
    /* as the Gauge: degrade, never crash */
  }
}

export function readDiagnosticRunState(
  store: StorageLike,
  sessionId: string,
  formId: "A" | "B",
): { state: DiagnosticRunState | null; corrupt: boolean } {
  let raw: string | null = null;
  try {
    raw = store.getItem(diagnosticRunKey(sessionId, formId));
  } catch {
    return { state: null, corrupt: false };
  }
  if (!raw) return { state: null, corrupt: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isDiagnosticRunState(parsed)) return { state: parsed, corrupt: false };
  } catch {
    /* fall through to corrupt */
  }
  return { state: null, corrupt: true };
}

export function clearDiagnosticRunState(
  store: StorageLike,
  sessionId: string,
  formId: "A" | "B",
): void {
  try {
    store.removeItem(diagnosticRunKey(sessionId, formId));
  } catch {
    /* nothing to clear against */
  }
}

/* ── The priority-1 defect register ──────────────────────────────── */

export const P1_DEFECTS_KEY = "pd_p1_defects_v1";
export const P1_DEFECT_CAP = 50;

export interface P1Defect {
  /** The named defect id — the perfection queue carries it by this
   *  name: P1-INTERRUPTION-<instrument>-<yyyymmdd>-<seq>. */
  id: string;
  kind: "attempt-died-on-interruption";
  instrument: "gauge" | "66-sprint";
  /** The attempt's identity: track + session token for the Gauge;
   *  session id + form for the Sprint. */
  cert?: string;
  sessionRef: string;
  /** How the death was detected, in the detector's own terms. */
  detected: string;
  /** Answers known to be lost, when the dying state said; null when
   *  the state died before any count could be read. */
  answersLost: number | null;
  diedAt: string;
}

export function readP1Defects(store: StorageLike): P1Defect[] {
  try {
    const raw = store.getItem(P1_DEFECTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (d): d is P1Defect =>
        typeof d === "object" &&
        d !== null &&
        typeof (d as P1Defect).id === "string" &&
        (d as P1Defect).kind === "attempt-died-on-interruption",
    );
  } catch {
    return [];
  }
}

/** Register a died attempt. Returns the named entry (or the
 *  existing one when this attempt's death was already registered —
 *  a death is one defect, however many times the candidate returns
 *  to find it). */
export function registerP1Defect(
  store: StorageLike,
  defect: Omit<P1Defect, "id" | "kind">,
): P1Defect {
  const existing = readP1Defects(store);
  const dupe = existing.find(
    (d) => d.instrument === defect.instrument && d.sessionRef === defect.sessionRef,
  );
  if (dupe) return dupe;
  const day = defect.diedAt.slice(0, 10).replaceAll("-", "");
  const entry: P1Defect = {
    ...defect,
    kind: "attempt-died-on-interruption",
    id: `P1-INTERRUPTION-${defect.instrument.toUpperCase()}-${day}-${existing.length + 1}`,
  };
  try {
    store.setItem(P1_DEFECTS_KEY, JSON.stringify([...existing, entry].slice(-P1_DEFECT_CAP)));
  } catch {
    /* the register is best-effort like every write here; the face
       notice (the runner's other duty) still lands */
  }
  return entry;
}
