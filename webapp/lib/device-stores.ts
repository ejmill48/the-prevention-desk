/**
 * Device-store hygiene — the sign-out sweep (Games Panel P2-1 cure,
 * Oct 22, 2026).
 *
 * THE DEFECT: the estate's device limits are OFF by ruling because
 * firehouses share computers — yet every game/progress store was
 * keyed by device + browser profile, never by account, and webapp
 * sign-out removed the session and NOTHING else. On a station
 * computer, the next firefighter inherited the previous one's Lab
 * records, flashcard piles, Daily Board mistakes, miss deck, run
 * mirrors, and streak — the Daily Board most sharply, where the
 * inherited state changes the game itself.
 *
 * THE CURE: sign-out (lib/auth.tsx, both backends) calls
 * clearDeviceProgressStores() — every game/progress store on this
 * device is removed, so the next person who boots this browser
 * starts from their own account and nothing else. The stores are
 * device-local BY DESIGN while a member studies (offline, no
 * round-trips); sign-out is the moment the device stops being
 * "theirs", so that is where the sweep lives.
 *
 * WHAT IS CLEARED (the enumeration — keep in sync when a new device
 * store is added; scripts/device-store-drift.mjs re-derives the
 * device-store keys from the codebase — storage call sites,
 * STORAGE_KEY constants, storageKey fields, and dynamic key
 * templates — and FAILS on any key neither swept here nor named in
 * DEVICE_STORE_KEPT below. Run it after adding a store:
 * `node scripts/device-store-drift.mjs`; `--selftest` proves the
 * teeth. Claim and mechanism reconciled Oct 23, 2026, Strand C
 * Findings C-1/C-2.)
 *
 * Exact keys:
 *   pd_missdeck_v1          miss deck pile (lib/missdeck.ts)
 *   pd_qotd_streak_v1       QOTD streak (lib/retention.ts)
 *   pd_qotd_streak          the streak's legacy key (lib/retention.ts)
 *   pd_lab_queue_v1         Lab review queue (Lab components)
 *   pd_lab_rec_v1           Lab records / mastery days
 *   pd_lab_run_v1           Lab in-progress runs
 *   pd_lab_rookie_ladder_v1 Ladder rookie-run records (First-Year Mark)
 *   pd_lab_occupancy_v1     Occupancy, Worked visit records (C-2 Level 1)
 *   pd_flashcards_v1        flashcard piles + RD-2 schedules
 *   pd_due_cleared_v1       flashcard due-cleared day marker
 *   pd_marks_v1             Desk Marks record
 *   pd_plan_fi2             FI-II study-plan checks
 *   pd_plan_fi1             FI-I study-plan checks (lib/study-plan-drafts.ts)
 *   pd_plan_cfi1            NFPA CFI study-plan checks (lib/study-plan-drafts.ts)
 *   pd_stress_reflection_v1 Mental Health Briefing stress-reflection
 *                           entries (components/StressReflectionTool.tsx)
 *   pd_support_plan_v1      Mental Health Briefing support-plan entries
 *                           (components/SupportPlanTool.tsx)
 *   pd_shift_recovery_v1    Mental Health Briefing shift-recovery
 *                           entries (components/ShiftRecoveryTool.tsx)
 *   pd_sleep_routine_v1     Mental Health Briefing sleep-routine
 *                           entries (components/SleepRoutineTool.tsx)
 *   pd_gold_w1_db_marks     Daily Board marks
 *   tg_casebook_v1          the Casebook book (lib/tg-casebook-data.ts)
 *   pd_instructor_last      instructor-line rotation index
 *   pd-collections-seen-v1  collections seen map (lib/collections.ts)
 *   pd_dev_reset            a pending dev-mode reset token
 *   pd_autopsy_seed         tutor seed from a miss autopsy
 *                           (localStorage AND sessionStorage)
 *   pd_field_training_pass_v1  the member's self-reported exam-pass
 *                           declaration (Field Training unlock,
 *                           lib/field-training-unlock.ts, CURE-09) —
 *                           the declaration is the member's own, so
 *                           sign-out sweeps it: the next member on a
 *                           shared station computer must declare
 *                           their own pass, never inherit this one
 *   pd_token_reloaded       token-refresh reload guard (sessionStorage)
 *
 * Prefix families:
 *   pd_diag_                saved Tool Roll diagnostics, per cert
 *   pd_lib_                 "library opened" markers, per cert
 *   pd_webrun_              exam-run device mirrors, per cert + mode
 *   pd_examscores_          per-exam score records (latest + best +
 *                           attempts), per cert (lib/exam-scores.ts)
 *   pd_autopsy_             Run Autopsy snapshots, per cert
 *   pd_wmf_                 Watch Me First progress, per family
 *   pd_wtp_                 Walk the Path runs + orientation flag
 *   pd_gold_w1_db_state_    Daily Board state, per cert + board
 *   pd_erg_                 ERG drill records + Timed-unlock flag
 *   pd_calc_                calculator tool inputs, per tool
 *   pd_edition_             Exam-Edition picks — the pick is mirrored
 *                           into the account at signup/profile, so the
 *                           account keeps it; the device copy is the
 *                           previous member's and goes with sign-out
 *   pd_notebook_            the Notebook (lib/notebook.ts), one
 *                           record per member on the device
 *                           (pd_notebook_v1:<member id>) — device-first
 *                           by Eric's ruling (Nov 4, 2026): the Desk
 *                           holds NO Notebook store, so the device
 *                           copy is the ONLY copy, and it is the
 *                           member's own notes — on a shared station
 *                           computer the next member must never
 *                           inherit them, so sign-out sweeps them
 *                           like every other member store here
 *   pd_pass_moments_        the Pass Moment fired-milestone ledger
 *                           (lib/pass-moments-store.ts), one record
 *                           per member on the device
 *                           (pd_pass_moments_v1:<member id>) —
 *                           milestone ids only; the member's own
 *                           encouragement history is theirs, and the
 *                           next member on a shared station computer
 *                           starts with a clean ledger of their own
 *   pd_teachback_grades_    teach-back grade records
 *                           (lib/teachback-grades.ts), one record
 *                           per member on the device
 *                           (pd_teachback_grades_v1:<member id>) —
 *                           counts and verdicts only, never the
 *                           entry's text; member-namespaced by the
 *                           conform cure (Nov 4, 2026) so the next
 *                           member on a shared station never reads
 *                           the prior member's grade outcomes
 *
 * Exact keys, legacy:
 *   pd.teachback.grades.v1  the teach-back grades' PRE-CURE key —
 *                           one un-namespaced blob for the whole
 *                           device. Its owner is unknowable, so
 *                           the namespaced store never reads or
 *                           migrates it (an explicit orphan —
 *                           inheriting it would recreate the
 *                           shared-station leak with the owner
 *                           guessed); it is swept here so no
 *                           residue outlives a sign-out
 *
 * WHAT IS DELIBERATELY KEPT (named, with reasons — the storage keys
 * are also exported as DEVICE_STORE_KEPT so the drift harness checks
 * against data, not prose):
 *   pd_users / pd_profiles / pd_entitlements / pd_orders — the
 *     DEV-MODE account database itself. Sign-out must not delete the
 *     account (or anyone else's); account deletion is the path that
 *     purges an account, and it already calls signOut afterwards.
 *   pd_film_popup_v1 — the sign-in film popup's memory, ACCOUNT-keyed
 *     by lowercased email (lib/film.ts): the next member's entry is a
 *     different key in the same object, so nothing of the previous
 *     member's state is visible to them, and clearing it would break
 *     the ruled once-per-member-per-device promise for the member who
 *     signs back in.
 *   pd_session / pd_ent / pd_sb_token (cookies) and pd_session_user —
 *     the session itself; signOut's existing teardown removes them.
 *   The site-gate cookie (pd_gate) — site access, not an account.
 *   The nine Kids Corner keys (kids-spot-hazard-v1,
 *     kids-escape-challenge-v1, kids-gear-match-v1, kids-drive-truck-v1,
 *     kids-junior-inspector-v1, kids-lessons-v1, kids-tour-v1,
 *     kids-escape-plan-v1, kids-coloring-v1 — lib/kids-progress.ts) —
 *     Kids Corner is a NO-ACCOUNT surface: these keys hold a child's
 *     activity completion facts and their own on-screen coloring,
 *     never a name, never an identifier, never anything about a
 *     member, and nothing is ever sent to a server (fence-asserted in
 *     scripts/kids-fences.mjs). Sign-out is an account event and no
 *     account owns this data; the Passport is device-local BY DESIGN
 *     and clearing the browser's site data is its erase path. Named
 *     here so the accounting is complete (checker residual, Oct 23,
 *     2026) — a keep, with the reasoning, not an oversight.
 */

/**
 * Storage keys that deliberately SURVIVE sign-out (the header above
 * gives each one's reason). Exported as data so
 * scripts/device-store-drift.mjs can hold the codebase to the full
 * accounting: every device-store key is swept, kept here by name, or
 * drift.
 */
export const DEVICE_STORE_KEPT: readonly string[] = [
  "pd_users",
  "pd_profiles",
  "pd_entitlements",
  "pd_orders",
  "pd_film_popup_v1",
  "pd_session_user",
  // Kids Corner (no-account surface; the header above gives the
  // reasoning — device-local child activity facts + coloring only).
  "kids-spot-hazard-v1",
  "kids-escape-challenge-v1",
  "kids-gear-match-v1",
  "kids-drive-truck-v1",
  "kids-junior-inspector-v1",
  "kids-lessons-v1",
  "kids-tour-v1",
  "kids-escape-plan-v1",
  "kids-coloring-v1",
];

export const DEVICE_STORE_EXACT: readonly string[] = [
  "pd_missdeck_v1",
  "pd_qotd_streak_v1",
  "pd_qotd_streak",
  "pd_lab_queue_v1",
  "pd_lab_rec_v1",
  "pd_lab_run_v1",
  "pd_lab_rookie_ladder_v1",
  "pd_lab_occupancy_v1",
  "pd_flashcards_v1",
  "pd_due_cleared_v1",
  "pd_marks_v1",
  "pd_plan_fi2",
  "pd_plan_fi1",
  "pd_plan_cfi1",
  "pd_stress_reflection_v1",
  "pd_support_plan_v1",
  "pd_shift_recovery_v1",
  "pd_sleep_routine_v1",
  "pd_gold_w1_db_marks",
  "tg_casebook_v1",
  "pd_instructor_last",
  "pd-collections-seen-v1",
  "pd_dev_reset",
  "pd_autopsy_seed",
  "pd_token_reloaded",
  "pd_field_training_pass_v1",
  "pd.teachback.grades.v1",
];

export const DEVICE_STORE_PREFIXES: readonly string[] = [
  "pd_diag_",
  "pd_lib_",
  "pd_webrun_",
  "pd_examscores_",
  "pd_autopsy_",
  "pd_wmf_",
  "pd_wtp_",
  "pd_gold_w1_db_state_",
  "pd_erg_",
  "pd_calc_",
  "pd_edition_",
  "pd_notebook_",
  "pd_pass_moments_",
  "pd_teachback_grades_",
];

function isDeviceStoreKey(key: string): boolean {
  return (
    DEVICE_STORE_EXACT.includes(key) ||
    DEVICE_STORE_PREFIXES.some((p) => key.startsWith(p)) ||
    /* Inc376 fence keys ride their base store's sweep */
    (key.endsWith(":unresolved-prev") &&
      isDeviceStoreKey(key.slice(0, -":unresolved-prev".length)))
  );
}

function sweep(storage: Storage | undefined): string[] {
  if (!storage) return [];
  const removed: string[] = [];
  try {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k) keys.push(k);
    }
    for (const k of keys) {
      if (isDeviceStoreKey(k)) {
        storage.removeItem(k);
        removed.push(k);
      }
    }
  } catch {
    // storage blocked (private mode, policy) — sign-out still proceeds;
    // a store we cannot touch is a store we cannot clear, never a
    // reason to keep the member signed in.
  }
  return removed;
}

/**
 * Remove every game/progress store on this device (localStorage and
 * sessionStorage). Returns the removed keys, for harnesses and
 * diagnostics. Client-only; a no-op on the server.
 */
export function clearDeviceProgressStores(): string[] {
  if (typeof window === "undefined") return [];
  let ls: Storage | undefined;
  let ss: Storage | undefined;
  try { ls = window.localStorage; } catch { /* blocked */ }
  try { ss = window.sessionStorage; } catch { /* blocked */ }
  return [...sweep(ls), ...sweep(ss)];
}

/**
 * Verified device-store persistence (Inc355, Inc17/18 cure —
 * generalizing the Inc242 Drill54 / Inc244 INC242-QA-01 cure
 * that previously lived key-bound inside lib/practice-state.ts).
 *
 * A verified recovery intent (prior + next bytes) is durably
 * fenced beside the store BEFORE the main setItem, which is then
 * verified by exact-string readback; the fence clear is verified
 * too (Inc389). The verdict is
 * three-way and fail-closed:
 *  - VERIFIED_SAVED: getItem returned the exact payload string.
 *  - VERIFIED_ROLLBACK: the write faulted (silent drop, torn
 *    write, throw, commit-then-throw, readback throw) and the
 *    prior durable bytes were restored and independently
 *    verified — the new state is provably NOT recorded.
 *  - UNKNOWN: the prior bytes could not be restored/verified
 *    (or could not even be read before writing). Durable state
 *    is genuinely uncertain; the key is fenced — every later
 *    persist first restores + verifies the prior bytes before
 *    writing anything new, so no duplicate or further mutation
 *    lands on unreconciled storage. Callers must surface this
 *    as uncertainty, never as "saved" or "not recorded".
 */
export type PersistVerdict =
  | "VERIFIED_SAVED"
  | "VERIFIED_ROLLBACK"
  | "UNKNOWN";

const persistUnresolvedPrev = new Map<string, string | null>();

/* Inc376 (INC244-QA-02): the unresolved fence is PERSISTENT, not
 * memory-only — a restart must not heal storage into accepting the
 * refused mutation as durable truth. The prior bytes ride a fence
 * key beside the store; every later persist (any session) first
 * restores + verifies them before writing anything new.
 *
 * Inc389 (Inc381 durability cure, Slappy2 32/40): the fence is now
 * a verified recovery INTENT written BEFORE the main key changes,
 * and its state is tri-state-plus — absent / valid (prev string or
 * valid-null) / invalid / unavailable are never collapsed. A fence
 * that cannot be read or parsed never infers a null prior (that
 * inference erased a healthy baseline); a fence clear is verified
 * by readback (a silently dropped clear left a stale prior that a
 * later write restored over a verified transaction); and reads
 * reconcile first, showing the known prior — never the refused
 * record — while a fence stands unreconciled. */
const fenceKey = (key: string) => `${key}:unresolved-prev`;

type FenceState =
  | { kind: "absent" }
  | { kind: "valid"; prev: string | null }
  | { kind: "invalid" }
  | { kind: "unavailable" };

function readFence(storage: Storage, key: string): FenceState {
  let raw: string | null;
  try {
    raw = storage.getItem(fenceKey(key));
  } catch {
    /* Unavailable is not absent: fall back to this session's memory
     * fence when one stands, else fail closed. */
    return persistUnresolvedPrev.has(key)
      ? { kind: "valid", prev: persistUnresolvedPrev.get(key) ?? null }
      : { kind: "unavailable" };
  }
  if (raw === null) {
    persistUnresolvedPrev.delete(key);
    return { kind: "absent" };
  }
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed) ||
      !Object.prototype.hasOwnProperty.call(parsed, "prev") ||
      (parsed.prev !== null && typeof parsed.prev !== "string") ||
      (Object.prototype.hasOwnProperty.call(parsed, "next") &&
        parsed.next !== null &&
        typeof parsed.next !== "string")
    ) {
      return { kind: "invalid" };
    }
    return { kind: "valid", prev: parsed.prev as string | null };
  } catch {
    return { kind: "invalid" };
  }
}

/** Clear the fence and VERIFY it is gone. A silently dropped
 *  removeItem leaves the stale prior standing, so an unverified
 *  clear is a failed clear. */
function clearFenceVerified(storage: Storage, key: string): boolean {
  try {
    storage.removeItem(fenceKey(key));
  } catch {
    /* fall through to the readback verdict */
  }
  let raw: string | null;
  try {
    raw = storage.getItem(fenceKey(key));
  } catch {
    return false;
  }
  if (raw !== null) return false;
  persistUnresolvedPrev.delete(key);
  return true;
}

function restorePriorBytes(
  storage: Storage,
  key: string,
  prev: string | null,
): boolean {
  try {
    if (prev == null) storage.removeItem(key);
    else storage.setItem(key, prev);
    return storage.getItem(key) === prev;
  } catch {
    return false;
  }
}

/** Reconcile a fenced key: restore + verify prior bytes, then clear
 *  the fence verified. True only when no fence stands or
 *  reconciliation fully verified; an invalid/unavailable fence
 *  fails closed and touches nothing. */
export function reconcileUnresolved(
  key: string,
  storage: Storage = window.localStorage,
): boolean {
  const fence = readFence(storage, key);
  if (fence.kind === "absent") return true;
  if (fence.kind !== "valid") return false;
  if (!restorePriorBytes(storage, key, fence.prev)) return false;
  return clearFenceVerified(storage, key);
}

/**
 * Read-side reconciliation (Inc389): reconcile before reading, so a
 * refused-but-landed record is never shown as accepted. When the
 * fence cannot yet reconcile, the KNOWN prior bytes are the truthful
 * read; when the fence itself is invalid/unavailable the prior is
 * unknown and the caller must fail closed rather than trust the
 * main key.
 */
export type ReconciledRead =
  | { kind: "clean" }
  | { kind: "prior"; raw: string | null }
  | { kind: "unknown" };

export function reconcileForRead(
  key: string,
  storage: Storage = window.localStorage,
): ReconciledRead {
  if (reconcileUnresolved(key, storage)) return { kind: "clean" };
  const fence = readFence(storage, key);
  return fence.kind === "valid"
    ? { kind: "prior", raw: fence.prev }
    : { kind: "unknown" };
}

export function persistVerified(
  key: string,
  payload: string,
  storage: Storage = window.localStorage,
): PersistVerdict {
  if (!reconcileUnresolved(key, storage)) return "UNKNOWN";
  let prev: string | null;
  try {
    prev = storage.getItem(key);
  } catch {
    return "UNKNOWN";
  }
  if (payload === prev) return "VERIFIED_SAVED";
  /* Durable verified recovery intent BEFORE the main change: if the
   * intent cannot be verified, the main key is never touched, so a
   * dropped fence write can no longer strand a landed-but-unverified
   * mutation with no recovery record across a restart. */
  const intent = JSON.stringify({ v: 2, prev, next: payload });
  persistUnresolvedPrev.set(key, prev);
  try {
    storage.setItem(fenceKey(key), intent);
  } catch {
    /* the readback below is the verdict */
  }
  let fenceRaw: string | null;
  try {
    fenceRaw = storage.getItem(fenceKey(key));
  } catch {
    return "UNKNOWN";
  }
  if (fenceRaw !== intent) {
    /* Abort before any main change. Rollback is claimed only when
     * the fence is provably absent and the main bytes provably
     * still stand at the prior. */
    const fenceGone =
      fenceRaw === null || clearFenceVerified(storage, key);
    let mainNow: string | null;
    try {
      mainNow = storage.getItem(key);
    } catch {
      return "UNKNOWN";
    }
    if (fenceGone && mainNow === prev) {
      persistUnresolvedPrev.delete(key);
      return "VERIFIED_ROLLBACK";
    }
    return "UNKNOWN";
  }
  try {
    storage.setItem(key, payload);
    if (storage.getItem(key) !== payload)
      throw new Error("readback mismatch");
  } catch {
    if (restorePriorBytes(storage, key, prev)) {
      /* Prior restored; the intent fence must also clear verified
       * before rollback is claimed — a surviving fence would
       * re-restore the same prior harmlessly, but its state is
       * unproven, so the verdict stays UNKNOWN. */
      return clearFenceVerified(storage, key)
        ? "VERIFIED_ROLLBACK"
        : "UNKNOWN";
    }
    return "UNKNOWN";
  }
  /* Main verified. Saved is claimed only once the intent fence is
   * verified gone — otherwise a later reconcile would restore the
   * prior over this verified transaction. */
  return clearFenceVerified(storage, key) ? "VERIFIED_SAVED" : "UNKNOWN";
}
