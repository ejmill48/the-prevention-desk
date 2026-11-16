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
 *   pd_plan_ff1             FF-I study-plan checks (lib/study-plan-tours.ts)
 *   pd_plan_ff2             FF-II study-plan checks (lib/study-plan-tours.ts)
 *   pd_plan_emt             EMT study-plan checks (lib/study-plan-tours.ts)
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
  "pd_plan_ff1",
  "pd_plan_ff2",
  "pd_plan_emt",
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
    DEVICE_STORE_PREFIXES.some((p) => key.startsWith(p))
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
