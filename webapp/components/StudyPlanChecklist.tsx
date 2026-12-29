"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PlanWeek } from "@/lib/study-plan-fi2";

/**
 * The 8-Week Tour checklist — the webapp port of the baked study
 * plan's inline engine (files/site/study-plan.html), folded by the
 * Site-Tree Migration build pass (Oct 21, 2026; inventory §4).
 * Checkboxes persist on this device under the SAME key and shape the
 * composed page wrote (pd_plan_fi2: task key -> true), and the
 * progress bar counts against the plan's full 33 tasks. Weeks 2–8
 * are member content: the server passes those weeks' data only to a
 * signed-in member (enforcement on the server, per the house access
 * seam) — signed-out, this component receives Week 1 alone and
 * renders the locknote where the full plan sits.
 *
 * Generalized 2026-10-22 (draft-content build, Worker A): storage
 * key, week-count badge, and full-plan labels became optional props
 * whose defaults are exactly the FI-II values above, so the live
 * FI-II caller renders unchanged. The staged FI-I/CFI-I drafts
 * (lib/study-plan-drafts.ts) will pass their own values only after
 * Eric's accuracy pass flips their draft gate.
 */

export default function StudyPlanChecklist({
  weeks,
  allKeys,
  total,
  member,
  storageKey = "pd_plan_fi2",
  totalWeeks = 8,
  fullPlanHeading = "Weeks 2–8 — the full plan",
  fullPlanWeeksPhrase = "Weeks 2–8",
}: {
  /** The weeks the caller is entitled to see (Week 1 always; 2–8 members). */
  weeks: PlanWeek[];
  /** Every task key in the plan (keys are structure, not content). */
  allKeys: string[];
  /** The plan's full task count (33). */
  total: number;
  member: boolean;
  /** On-device progress key. Default is FI-II's live key (pd_plan_fi2);
   *  generalized 2026-10-22 for the staged FI-I/CFI-I drafts — every
   *  default below reproduces the FI-II rendering byte-for-byte, so
   *  existing FI-II callers pass nothing new. */
  storageKey?: string;
  /** Denominator for the "Week N of …" badge (FI-II: 8). */
  totalWeeks?: number;
  /** Heading over the member weeks and the locknote (FI-II wording). */
  fullPlanHeading?: string;
  /** Short phrase for the locknote body (FI-II: "Weeks 2–8"). */
  fullPlanWeeksPhrase?: string;
}) {
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  // "unsaved": pending record shown but not verified on device.
  // "corrupt": stored value unreadable — held, never overwritten
  // until the learner explicitly starts fresh (Inc401).
  const [saveState, setSaveState] = useState<"saved" | "unsaved" | "corrupt">("saved");
  // Cross-tab cure: baseRef is the record last verified persisted
  // (mount read, own verified write, adopted external value).
  // Pending intent = known keys where the shown record differs
  // from base. Refs mirror state so the storage listener and the
  // re-read-before-write merge always see the latest values.
  const baseRef = useRef<Record<string, boolean>>({});
  const savedRef = useRef<Record<string, boolean>>({});
  const saveStateRef = useRef<"saved" | "unsaved" | "corrupt">("saved");

  const parseRecord = (raw: string | null): Record<string, boolean> | null => {
    if (raw === null) return {};
    try {
      const value: unknown = JSON.parse(raw);
      if (!value || typeof value !== "object" || Array.isArray(value)) return null;
      const entries = Object.entries(value as Record<string, unknown>);
      if (!entries.every(([, v]) => typeof v === "boolean")) return null;
      return Object.fromEntries(entries) as Record<string, boolean>;
    } catch {
      return null;
    }
  };

  const boundedRecord = (record: Record<string, boolean>): Record<string, boolean> =>
    Object.fromEntries(
      Object.entries(record).filter(([k]) => allKeys.includes(k)),
    ) as Record<string, boolean>;

  const updateSaved = (record: Record<string, boolean>) => {
    savedRef.current = record;
    setSaved(record);
  };

  const updateSaveState = (state: "saved" | "unsaved" | "corrupt") => {
    saveStateRef.current = state;
    setSaveState(state);
  };

  // Three-way merge: keys changed locally vs base (pending intent)
  // win; every other key adopts the external record. Same-key
  // conflict therefore resolves to the last verified writer, and
  // adoption converges the other tab to that value.
  const mergeExternal = (
    external: Record<string, boolean>,
    intent: Record<string, boolean>,
  ): { merged: Record<string, boolean>; pending: string[] } => {
    const pending = allKeys.filter((k) => !!intent[k] !== !!baseRef.current[k]);
    const merged = { ...boundedRecord(external) };
    for (const k of pending) merged[k] = !!intent[k];
    return { merged, pending };
  };

  // Write + read-back exact-compare (silent-drop class). Known keys
  // only on write. Returns true only when the full record is
  // verified persisted on this device.
  const persist = (record: Record<string, boolean>): boolean => {
    const bounded = boundedRecord(record);
    try {
      localStorage.setItem(storageKey, JSON.stringify(bounded));
      const readBack = parseRecord(localStorage.getItem(storageKey));
      if (readBack === null) return false;
      const keys = Object.keys(bounded);
      return (
        keys.length === Object.keys(readBack).length &&
        keys.every((k) => readBack[k] === bounded[k])
      );
    } catch {
      return false;
    }
  };

  // Adopt a valid external record (another tab's verified write, an
  // external clear as {}, or the re-read before an own write).
  // No pending intent: adopt as shown + base. Pending intent:
  // merge, external becomes base, then verified persist — success
  // is "saved", failure stays honestly "unsaved" for retry.
  const adoptExternal = (external: Record<string, boolean>, intent: Record<string, boolean>) => {
    const { merged, pending } = mergeExternal(external, intent);
    if (pending.length === 0) {
      baseRef.current = boundedRecord(external);
      updateSaved(boundedRecord(external));
      updateSaveState("saved");
      return;
    }
    baseRef.current = boundedRecord(external);
    updateSaved(merged);
    if (persist(merged)) {
      baseRef.current = boundedRecord(merged);
      updateSaveState("saved");
    } else {
      updateSaveState("unsaved");
    }
  };

  // Re-read the stored value before every write (closes the
  // same-tab second-instance and missed-event holes a listener
  // alone cannot). A corrupt re-read fences to "corrupt" with the
  // intent retained in display — never overwritten. A throwing
  // re-read is unknown state, never evidence the write will
  // refuse (asymmetric fault: read denied, write allowed) — no
  // write on unknown state. Intent retained, base unchanged,
  // honest "unsaved" words + retry; healed retry re-reads,
  // merges, and verified-persists.
  const reconcileAndPersist = (intent: Record<string, boolean>) => {
    let raw: string | null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      updateSaved(intent);
      updateSaveState("unsaved");
      return;
    }
    const external = parseRecord(raw);
    if (external === null) {
      updateSaved(intent);
      updateSaveState("corrupt");
      return;
    }
    adoptExternal(external, intent);
  };

  useEffect(() => {
    let record: Record<string, boolean> | null;
    try {
      record = parseRecord(localStorage.getItem(storageKey));
    } catch {
      record = null;
    }
    baseRef.current = record === null ? {} : boundedRecord(record);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage checklist marks is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
    updateSaved(record ?? {});
    updateSaveState(record === null ? "corrupt" : "saved");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount/key-change read only; helpers read refs + props of this render, re-running on their identity would re-read storage mid-session and clobber pending intent
  }, [storageKey]);

  // Adopt other tabs' writes live. Filtered to this key (or a
  // whole-storage clear, key === null); cleanup on unmount and
  // key-change. While "corrupt" the held value is never adopted
  // over or overwritten from here — Start fresh re-checks first.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== storageKey) return;
      if (saveStateRef.current === "corrupt") return;
      const external = parseRecord(e.key === null ? null : e.newValue);
      if (external === null) {
        // External corrupt write: enter the held state, pending
        // intent retained in display, value never overwritten.
        updateSaveState("corrupt");
        return;
      }
      adoptExternal(external, savedRef.current);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- listener reads refs for latest saved/base/state; storageKey is the only reactive input that changes its meaning
  }, [storageKey]);

  const toggle = (k: string, checked: boolean) => {
    if (saveState === "corrupt") return;
    reconcileAndPersist({ ...saved, [k]: checked });
  };

  const retrySave = () => {
    if (saveState === "corrupt") return;
    reconcileAndPersist(saved);
  };

  const startFresh = () => {
    // Re-check first: if another tab healed/replaced the held
    // value with a valid record, adopt it (pending intent merged
    // on top) instead of erasing live checks. Only a still-
    // corrupt or absent value is cleared.
    let raw: string | null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch {
      // Unknown state (asymmetric read fault): do not clear, do
      // not reset base/display, do not write — a valid healed
      // record may sit unread behind the denial. Stay held with
      // the Start fresh button retained for retry; only a
      // successful re-read may adopt or clear.
      updateSaveState("corrupt");
      return;
    }
    const external = parseRecord(raw);
    if (external !== null && raw !== null) {
      adoptExternal(external, savedRef.current);
      return;
    }
    baseRef.current = {};
    updateSaved({});
    if (persist({})) {
      baseRef.current = {};
      updateSaveState("saved");
    } else {
      updateSaveState("unsaved");
    }
  };

  const done = allKeys.filter((k) => saved[k]).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <>
      <div className="plan-progress">
        <div
          className="plan-bar"
          role="progressbar"
          aria-label="Study plan progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${done} of ${total} tasks done`}
        >
          <div className="plan-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="plan-text" role="status" aria-live="polite">
          {done} of {total} tasks done
        </p>
        <p className="plan-text" role="status" aria-live="polite">
          {saveState === "unsaved"
            ? "Couldn't save on this device — checks shown aren't saved yet."
            : saveState === "corrupt"
              ? "Your saved checks on this device couldn't be read, so they haven't been changed. Start fresh to clear them and begin again."
              : ""}
        </p>
        {saveState === "unsaved" && (
          <button type="button" className="btn alt" onClick={retrySave}>
            Try saving again
          </button>
        )}
        {saveState === "corrupt" && (
          <button type="button" className="btn alt" onClick={startFresh}>
            Start fresh
          </button>
        )}
      </div>

      {weeks.map((week, wi) => (
        <section key={week.n} style={wi === 0 ? undefined : { paddingTop: 0 }}>
          {week.n === 1 && <h2>Week 1 — open to everyone</h2>}
          {week.n === 2 && <h2>{fullPlanHeading}</h2>}
          <div className="card plan-week">
            <span className="status">Week {week.n} of {totalWeeks}</span>
            <h3>{week.title}</h3>
            <ul role="list" className="planlist">
              {week.tasks.map((task) => (
                <li key={task.k}>
                  <label>
                    <input
                      type="checkbox"
                      checked={!!saved[task.k]}
                      disabled={saveState === "corrupt"}
                      onChange={(e) => toggle(task.k, e.target.checked)}
                    />{" "}
                    {task.parts.map((part, j) =>
                      part.t === "link" ? (
                        <Link key={j} href={part.href}>
                          {part.s}
                        </Link>
                      ) : (
                        <span key={j}>{part.s}</span>
                      ),
                    )}
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {!member && (
        <section style={{ paddingTop: 0 }}>
          <h2>{fullPlanHeading}</h2>
          <div className="locknote">
            🔒 The full plan is member content — Week 1 is open to everyone. Join free (the Desk
            List is a free account) or log in, and {fullPlanWeeksPhrase} open right here, with your Week 1
            checks already saved on this device.
            <br />
            <Link className="btn" href="/signup">
              Join free
            </Link>{" "}
            <Link className="btn alt" href="/login">
              Log in
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
