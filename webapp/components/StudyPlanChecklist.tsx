"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage checklist marks is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
      setSaved(JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Record<string, boolean>);
    } catch {
      setSaved({});
    }
  }, [storageKey]);

  const toggle = (k: string, checked: boolean) => {
    const next = { ...saved, [k]: checked };
    setSaved(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* the plan still reads; checks just don't persist */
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
