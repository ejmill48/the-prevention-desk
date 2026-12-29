/**
 * THE TEACH-BACK GRADE RECORD — DEVICE SIDE ONLY (the
 * device-first Notebook ruling, Nov 4, 2026: the grade
 * persists nowhere server-side; teach-back entries and
 * counts live on the member's device).
 *
 * THE ADAPTER'S SHAPE: this module is the typed carrier for
 * a graded teach-back. The device-first Notebook conform has
 * since landed, and its lane ruled this record STANDS as the
 * adapter rather than folding into the Notebook's store —
 * a fold would carry derived figures into a store whose
 * ruled schema refuses them, and would force a second
 * identity read beside the Notebook's. The shape stays
 * fold-ready regardless: unit + promptKey keying, the grade
 * outcome and its per-concept verdicts, and counts that stay
 * counts. The conform cure (Nov 4, 2026) namespaces its key
 * per member, below.
 *
 * WHAT IT NEVER CARRIES: the member's teach-back text (the
 * entry itself lives in the Notebook, never here), anything
 * derived beyond the verdicts and the two counts, and any
 * server copy — this module's only store is the device's
 * localStorage, and it makes no network call of any kind.
 */

import type {
  TeachBackConceptVerdict,
  TeachBackOutcome,
} from "@/lib/teachback";

export interface TeachBackGradeRecord {
  unit: string;
  promptKey: string;
  /** Grading attempts on this entry, as a count. */
  attempts: number;
  /** Attempts whose outcome covered the concept list, as a count. */
  covers: number;
  lastOutcome: TeachBackOutcome;
  lastVerdicts: TeachBackConceptVerdict[];
  lastGradedAt: string;
}

/**
 * THE KEY — member-namespaced, in the Notebook device
 * store's form (lib/notebook.ts: pd_notebook_v1:<member
 * id>): pd_teachback_grades_v1:<member id>. The family is
 * registered in lib/device-stores.ts, so the sign-out sweep
 * clears it like every other member store. The member key
 * arrives from the same chain the Notebook's editors use
 * (the memberKey prop through the notes surface); with no
 * member key there is no identity to hold a record under,
 * and nothing persists — the grade still stands in the
 * session.
 *
 * THE LEGACY KEY (pre-cure): LEGACY_STORE_KEY held every
 * grade on a device in one un-namespaced blob — on a shared
 * station, a prior member's grade outcome for a prompt was
 * readable by the next member's mount (the conform lane's
 * named adjacency). The blob's owner is unknowable, so it
 * is NEVER migrated into a member's store: inheriting it
 * would recreate the leak with the attribution guessed. It
 * stands as an explicit orphan — the namespaced store never
 * reads it — and it is registered in lib/device-stores.ts
 * so the sign-out sweep removes it like any member store.
 */
export const TEACH_BACK_GRADES_KEY_PREFIX = "pd_teachback_grades_v1:";

export const LEGACY_STORE_KEY = "pd.teachback.grades.v1";

export function teachBackGradesStorageKey(memberKey: string): string {
  return `${TEACH_BACK_GRADES_KEY_PREFIX}${memberKey}`;
}

type StoreShape = Record<string, TeachBackGradeRecord>;

function recordKey(unit: string, promptKey: string): string {
  return `${unit}:${promptKey}`;
}

function readStore(memberKey: string | null): StoreShape {
  if (!memberKey) return {};
  try {
    const raw = window.localStorage.getItem(
      teachBackGradesStorageKey(memberKey),
    );
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (typeof parsed !== "object" || parsed === null) return {};
    return parsed as StoreShape;
  } catch {
    return {};
  }
}

function writeStore(memberKey: string, store: StoreShape): void {
  try {
    window.localStorage.setItem(
      teachBackGradesStorageKey(memberKey),
      JSON.stringify(store),
    );
  } catch {
    /* Device storage closed or full: the grade still stands
       in the session; the record is the only thing lost. */
  }
}

/** The device record for one teach-back entry, or null. */
export function readTeachBackGrade(
  memberKey: string | null,
  unit: string,
  promptKey: string,
): TeachBackGradeRecord | null {
  if (typeof window === "undefined") return null;
  return readStore(memberKey)[recordKey(unit, promptKey)] ?? null;
}

/**
 * Record one grading outcome on the device. Takes only the
 * grade — never the entry's text — so the text cannot reach
 * this store by construction.
 */
export function recordTeachBackGrade(
  memberKey: string | null,
  unit: string,
  promptKey: string,
  outcome: TeachBackOutcome,
  verdicts: TeachBackConceptVerdict[],
  gradedAt: string,
): TeachBackGradeRecord {
  const store = readStore(memberKey);
  const key = recordKey(unit, promptKey);
  const prior = store[key];
  const record: TeachBackGradeRecord = {
    unit,
    promptKey,
    attempts: (prior?.attempts ?? 0) + 1,
    covers: (prior?.covers ?? 0) + (outcome === "covered" ? 1 : 0),
    lastOutcome: outcome,
    lastVerdicts: verdicts,
    lastGradedAt: gradedAt,
  };
  if (memberKey) {
    store[key] = record;
    writeStore(memberKey, store);
  }
  return record;
}
