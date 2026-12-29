import {
  PACE_STANDARD_LINE,
  PLAN_HOW_LINE,
  buildCountdownPlan,
  weakestDomainForCert,
} from "@/lib/countdownPlan";
import { CERTS } from "@/lib/certs";
import type { AttemptRecord, CertSlug } from "@/lib/types";

/**
 * COMP2-1 finish — the member's study plan as a dated, day-by-day
 * countdown, rendered on the profile (the join landing and the page
 * every run starts from) with today's step first. All math and copy
 * come from lib/countdownPlan.ts — the published-pace builder: the
 * plan states what the standard pace covers by when, each day with
 * its date, and never what the student will score. Hook-free: the
 * profile passes `today` from its mount-captured clock, the same
 * pattern as its countdown line. Panel Gate F7 (Oct 18, 2026):
 * with no exam date set, a prompt card renders in the plan's place
 * — the signup date is optional, so the profile itself asks for
 * it (pace language only, linking down to the details form).
 */

const FIRST_WEEK = 7;

export default function CountdownPlan({
  cert,
  examDate,
  attempts,
  today,
}: {
  cert: CertSlug | null;
  examDate: string | null;
  attempts: AttemptRecord[] | null;
  today: string | null;
}) {
  if (!examDate) {
    return (
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Countdown plan</span>
        <h3>🗓️ Set your exam date — we&apos;ll build your day-by-day countdown</h3>
        <p>
          The plan builds from the day you set: the blueprint domains in rotation at the
          published Tool Roll pace, measured runs across the last three study days, exam
          eve kept light — every study day dated and counted down to the exam. No date
          yet, no plan — the countdown starts when the day is real.
        </p>
        <p style={{ marginTop: 8 }}>
          <a href="#examDate">Set your exam date in your details →</a>
        </p>
      </div>
    );
  }

  if (today === null) return null;

  if (!cert) {
    return (
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Countdown plan</span>
        <h3>🗓️ Your countdown plan</h3>
        <p>
          You&apos;ve set an exam date — now pick the exam you&apos;re working toward in your
          details above, and your day-by-day plan builds itself around it: the blueprint
          domains in rotation, measured runs in the final days, counted down to the day.
        </p>
      </div>
    );
  }

  const plan = buildCountdownPlan({
    cert,
    examDate,
    today,
    weakestDomain: weakestDomainForCert(attempts, cert),
  });
  if (!plan) return null;

  if (plan.daysOut < 0) {
    return (
      <div className="card" style={{ marginTop: 24 }}>
        <span className="status">Countdown plan</span>
        <h3>🗓️ Your countdown plan — {CERTS[cert].short}</h3>
        <p>
          That exam date has passed. Set the next one in your details above and the plan
          rebuilds itself around it — the rotation, the measured runs, and the countdown,
          all re-dated.
        </p>
      </div>
    );
  }

  const todayRow = plan.days.find((d) => d.today);
  const firstWeek = plan.days.slice(0, FIRST_WEEK);
  const rest = plan.days.slice(FIRST_WEEK);

  return (
    <div className="card" style={{ marginTop: 24 }}>
      <span className="status">Countdown plan</span>
      <h3>
        🗓️ Your countdown plan — {CERTS[cert].short} · exam {plan.examLabel} · {plan.daysOut}{" "}
        {plan.daysOut === 1 ? "day" : "days"} out
      </h3>
      <p className="cite">{PACE_STANDARD_LINE}</p>
      <p style={{ marginTop: 8 }}>{PLAN_HOW_LINE}</p>
      <p style={{ marginTop: 8 }}>
        {plan.startDomain
          ? `The rotation starts at ${plan.startDomain} — your weakest measured domain — and cycles the blueprint from there.`
          : "The rotation takes the blueprint domains in order."}{" "}
        The last three study days before exam eve are measured runs — the runs the Tool Roll
        reads.
      </p>
      {plan.shortRunway && plan.studyDays > 0 && (
        <p style={{ marginTop: 8 }}>
          <b>Short runway:</b> one full rotation doesn&apos;t fit — this plan covers{" "}
          {plan.coveredDomains} of {plan.totalDomains} domains before the measure window
          {plan.startDomain ? `, starting at ${plan.startDomain}` : ", in blueprint order"}.
          The dates below say exactly what gets covered by when.
        </p>
      )}
      {todayRow && (
        <p className="mission-count" style={{ marginTop: 12 }}>
          Today — {todayRow.label}: <b>{todayRow.text}</b>
        </p>
      )}
      <ul role="list" className="plan-days">
        {firstWeek.map((d) => (
          <li key={d.date} className={d.today ? "plan-day today" : "plan-day"}>
            <b>{d.label}</b> — {d.text}
            {d.today ? " · today" : ""}
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <details>
          <summary>
            Every day to {plan.examLabel} — the full countdown ({plan.days.length} days)
          </summary>
          <ul role="list" className="plan-days">
            {rest.map((d) => (
              <li key={d.date} className="plan-day">
                <b>{d.label}</b> — {d.text}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
