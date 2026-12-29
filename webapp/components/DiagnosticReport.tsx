"use client";

/**
 * The candidate's full diagnostic report (Stage 1, Build 4) — renders
 * the stored pace profiles from /api/diagnostic/state: the actual
 * domain mix served (never the target dressed as the fact), the
 * per-domain breakdown, the failure-mode counts in plain language,
 * the lookup leaks, and the prescribed fix. Descriptive throughout;
 * nothing here predicts an exam outcome.
 */
import { useEffect, useState } from "react";
import {
  basisLine,
  type DrawBasis,
  type FixPacket,
  type PaceProfile,
  type ProfileDelta,
  type SprintEndState,
} from "@/lib/diagnostic";
import ContinuationPitch from "@/components/ContinuationPitch";

interface FormReport {
  profile: PaceProfile;
  fix: FixPacket;
  submittedAt: string;
  mix: Record<string, number>;
  /** Annex #11 (Nov 1, 2026): the form's counted draw basis. */
  basis: DrawBasis | null;
}
interface SessionState {
  id: string;
  createdAt: string;
  budgetSecPerQ: number;
  deliveryRoute: "pronto" | "paper";
  forms: { A: FormReport | null; B: FormReport | null };
  sprint: SprintEndState;
  delta: ProfileDelta | null;
}

const FAILURE_LINES: Record<string, string> = {
  "wrong-book": "Opened the wrong book first",
  "table-footnote": "Table answered without its footnotes",
  "polarity-misread": "Polarity stem (NOT / minimum / maximum) read too fast",
  "ran-out-of-time": "Left blank",
};

function signed(n: number, unit: string): string {
  return `${n > 0 ? "+" : ""}${n}${unit}`;
}

function FormBlock({ label, form, budget }: { label: string; form: FormReport; budget: number }) {
  const p = form.profile;
  const domains = Object.entries(p.byDomain);
  return (
    <div className="card">
      <h3>
        {label} — {p.correct} of {p.total} correct ({p.pct}%)
      </h3>
      <p>{p.quadrantLine}</p>
      <ul>
        <li>
          Median time on correct answers:{" "}
          {p.medianTimeCorrectSec !== null ? `${Math.round(p.medianTimeCorrectSec)}s` : "—"}{" "}
          against your {budget}s per-question budget
        </li>
        <li>Correct inside budget: {p.withinBudgetPct}% · Left blank: {p.unfinished}</li>
      </ul>
      <h4>By domain — the mix this form actually served</h4>
      <ul>
        {domains.map(([d, s]) => (
          <li key={d}>
            {d}: {s.correct}/{s.n} correct · median on correct{" "}
            {s.medianTimeCorrectSec !== null ? `${Math.round(s.medianTimeCorrectSec)}s` : "—"} ·{" "}
            {s.withinBudgetPct}% inside budget
          </li>
        ))}
      </ul>
      <p>
        Served mix:{" "}
        {Object.entries(form.mix)
          .map(([d, n]) => `${d} ${n}`)
          .join(" · ")}
      </p>
      {basisLine(form.basis) ? <p>{basisLine(form.basis)}</p> : null}
      {Object.values(p.failureModes).some((n) => n > 0) ? (
        <>
          <h4>How the misses happened</h4>
          <p>
            The navigation patterns below rest on your own per-item reports — the route
            you took, the book you opened first, whether you checked the footnotes —
            recorded as you worked and labeled here as self-reports. Times and scores are
            measured by the runner itself.
          </p>
          <ul>
            {Object.entries(p.failureModes)
              .filter(([, n]) => n > 0)
              .map(([mode, n]) => (
                <li key={mode}>
                  {FAILURE_LINES[mode] ?? mode}: {n}
                </li>
              ))}
          </ul>
        </>
      ) : null}
      {p.lookupLeaks.length ? (
        <>
          <h4>Where the time went</h4>
          <ul>
            {p.lookupLeaks.map((l) => (
              <li key={l.sectionKey}>
                {l.citation} — {l.correct}/{l.n} correct
                {l.medianTimeCorrectSec !== null
                  ? `, median ${Math.round(l.medianTimeCorrectSec)}s on the ones answered right`
                  : ""}
                , median {Math.round(l.medianTimeSec)}s across all attempts
              </li>
            ))}
          </ul>
          <p>Ranked by misses, then by median time on correct answers.</p>
        </>
      ) : null}
      <h4>{form.fix.headline}</h4>
      {form.fix.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {form.fix.weakDomains.length ? (
        <p>Weakest domains on this form: {form.fix.weakDomains.join(" · ")}</p>
      ) : null}
    </div>
  );
}

export default function DiagnosticReport() {
  const [sessions, setSessions] = useState<SessionState[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/diagnostic/state")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then((j: { sessions?: SessionState[] }) => {
        if (live) setSessions(j.sessions ?? []);
      })
      .catch(() => {
        if (live) setSessions([]);
      });
    return () => {
      live = false;
    };
  }, []);
  if (!sessions || sessions.length === 0) return null;
  const withReports = sessions.filter((s) => s.forms.A || s.forms.B);
  if (!withReports.length) return null;
  const s = withReports[0];
  const windowClosedDate = s.sprint.windowClosesAt
    ? new Date(s.sprint.windowClosesAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;
  return (
    <section>
      <h2>Your diagnostic report</h2>
      {s.forms.A ? <FormBlock label="Form A — Day 0" form={s.forms.A} budget={s.budgetSecPerQ} /> : null}
      {/* FIX-3 ended state: an A-only sprint whose window closed
          (or a stored Form B outside it) reads ENDED-INCOMPLETE —
          the Form A results stand as the standing measurement, no
          delta is fabricated, and the pitch below stays gated on
          a real delta, so no offer attaches to an incomplete
          sprint. */}
      {s.sprint.status === "ended-incomplete" ? (
        <div className="card">
          <h3>Sprint ended — incomplete</h3>
          <p>
            No Form B submitted inside the 14-day window stands for this sprint
            {windowClosedDate ? <> — the window closed <time dateTime={s.sprint.windowClosesAt ?? undefined}>{windowClosedDate}</time></> : null}. Your
            Form A results remain the standing measurement; no growth delta follows, and
            no continuation offer attaches to an incomplete sprint.
          </p>
        </div>
      ) : null}
      {/* FIX-3 copy pass (seat, Oct 27, 2026): the Form B label
          prints the sprint's TRUE interval day, read from the
          machinery (sprint.actualIntervalDays) at render time. A
          stored Form B outside the window completes nothing and
          carries no interval — it prints no day at all rather
          than a false "Day 14". */}
      {s.forms.B ? (
        <FormBlock
          label={
            s.sprint.actualIntervalDays !== null
              ? `Form B — Day ${Math.round(s.sprint.actualIntervalDays)}`
              : "Form B"
          }
          form={s.forms.B}
          budget={s.budgetSecPerQ}
        />
      ) : null}
      {s.delta ? (
        <div className="card">
          <h3>Your growth, measured — Day 0 → final form</h3>
          <ul>
            <li>Score: {signed(s.delta.pct, " points")}</li>
            <li>
              Median time on correct answers:{" "}
              {s.delta.medianTimeCorrectSec !== null
                ? `${signed(Math.round(s.delta.medianTimeCorrectSec), "s")} (negative is faster)`
                : "—"}
            </li>
            <li>Correct inside budget: {signed(s.delta.withinBudgetPct, " points")}</li>
          </ul>
          <ul>
            {Object.entries(s.delta.byDomain).map(([d, dd]) => (
              <li key={d}>
                {d}: score {signed(dd.pct, " points")} · median{" "}
                {dd.medianTimeCorrectSec !== null
                  ? signed(Math.round(dd.medianTimeCorrectSec), "s")
                  : "—"}
              </li>
            ))}
          </ul>
          <p>
            Deltas compare your two forms of this diagnostic — the same construction, a
            disjoint set of questions. They describe your practice behaviour on these
            forms; they are not a prediction of any exam result.
          </p>
        </div>
      ) : null}
      {/* The In-Track Continuation Pitch closes the Day 14 delta
          report — appended after the complete results, never woven
          into them; it renders only when a delta report exists and
          the Form B diagnosis keys a variant (lib/continuation-pitch). */}
      {s.delta && s.forms.B ? <ContinuationPitch formB={s.forms.B} /> : null}
    </section>
  );
}
