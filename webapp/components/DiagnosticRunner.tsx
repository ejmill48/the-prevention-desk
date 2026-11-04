"use client";

/**
 * SUBSTRATE NOTE (audit F-03, recorded in the cure pass): §12 named
 * the QuizEngine graded substrate for the diagnostic run. The build
 * uses this dedicated runner instead — the diagnostic's capture
 * model (per-item confidence + route/book self-report, flag dwell
 * accrual, second-pass review) does not fit QuizEngine's modes.
 * The grading posture is equivalent and stricter: server-side
 * grading in lib/diagnostic.server.ts over a sanitized wire, no
 * answer key in the browser (attack-verified 28/28 at Stage 1
 * verify). The substitution is recorded here and in the build
 * record so no future reader has to re-derive it.
 *
 * The Fire Inspector I Readiness Check — 66 Sprint runner (Stage 1,
 * Oct 25, 2026; name of record adopted Oct 26, 2026). Intake → timed
 * 60-question form → second-pass review →
 * submit → the immediate pace-profile readout.
 *
 * Mirrors Exam 66 conditions: one question on screen, a running
 * clock against the candidate's OWN budget (their accommodation
 * budget mode, never a comparison to anyone else's), flag-and-return,
 * and no correctness shown until the form is submitted. Confidence
 * and the lookup route are captured per item BEFORE any reveal —
 * the profile's honesty depends on that order.
 *
 * Answers never exist in this browser: the run serves PublicQuestions
 * and the server grades the submitted telemetry.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import type {
  Confidence,
  FixPacket,
  PaceProfile,
  RouteKind,
} from "@/lib/diagnostic";

interface StartPayload {
  sessionId: string;
  formId: "A" | "B";
  budgetSecPerQ: number;
  deliveryRoute: "pronto" | "paper";
  settingsLocked: boolean;
  totalSec: number;
  questions: PublicQuestion[];
}

interface ItemState {
  answerIndex: number | null;
  timeSec: number;
  firstActionSec: number | null;
  route: RouteKind | null;
  bookChosen: "IFC" | "IBC" | null;
  footnoteChecked: boolean | null;
  exceptionChecked: boolean | null;
  flagged: boolean;
  revisited: boolean;
  confidence: Confidence | null;
}

const ROUTE_OPTIONS: { key: RouteKind; label: string }[] = [
  { key: "recall", label: "From memory" },
  { key: "index", label: "Index" },
  { key: "chapter-map", label: "Chapter map" },
  { key: "table", label: "Went to the table" },
  { key: "dc-find", label: "On-screen find" },
  { key: "guess", label: "Guessed" },
];

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return `${h}:${m.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
}

const blankItem = (): ItemState => ({
  answerIndex: null,
  timeSec: 0,
  firstActionSec: null,
  route: null,
  bookChosen: null,
  footnoteChecked: null,
  exceptionChecked: null,
  flagged: false,
  revisited: false,
  confidence: null,
});

export default function DiagnosticRunner() {
  const [phase, setPhase] = useState<"intake" | "run" | "review" | "done">("intake");
  const [budget, setBudget] = useState(120);
  const [routeChoice, setRouteChoice] = useState<"pronto" | "paper">("pronto");
  const [start, setStart] = useState<StartPayload | null>(null);
  const [items, setItems] = useState<Record<string, ItemState>>({});
  const [idx, setIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<{ profile: PaceProfile; fix: FixPacket } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Panel cure P-02: when a submitted Form A exists on the operative
  // enrolment, the intake renders LOCKED from the first paint —
  // stored budget/route shown, selects disabled, the reason up
  // front — instead of presenting live choices the server would
  // silently override for Form B.
  const [lock, setLock] = useState<{ budgetSecPerQ: number; deliveryRoute: "pronto" | "paper" } | null>(null);
  // Sprint route edition (Run #9): chosen at enrolment, a property
  // of the session. The 2024 route is selectable; until FORM
  // ASSEMBLY clears, the start answers with its assembly blockers
  // (audit SF-1: assembly is not route clearance — the two lists
  // are separate, in the code and in the copy below).
  const [edition, setEdition] = useState<2021 | 2024>(2021);
  const [assemblyBlockers, setAssemblyBlockers] = useState<string[] | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/diagnostic/state")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then(
        (j: {
          sessions?: {
            budgetSecPerQ: number;
            deliveryRoute: "pronto" | "paper";
            routeEdition?: 2021 | 2024;
            forms: { A: unknown; B: unknown };
          }[];
        }) => {
          if (!live) return;
          const sessions = j.sessions ?? [];
          const operative = sessions.find((s) => !s.forms.A || !s.forms.B);
          if (operative && operative.forms.A) {
            setLock({
              budgetSecPerQ: operative.budgetSecPerQ,
              deliveryRoute: operative.deliveryRoute,
            });
            setBudget(operative.budgetSecPerQ);
            setRouteChoice(operative.deliveryRoute);
            if (operative.routeEdition) setEdition(operative.routeEdition);
          }
        },
      )
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  // The mount stamp is captured in a state initializer — the pure-render
  // home for a clock read — and handed to the ref the handlers re-stamp.
  const [mountMs] = useState(() => Date.now());
  const visibleSince = useRef<number>(mountMs);
  const interactedAt = useRef<number | null>(null);

  const questions = start?.questions ?? [];
  const current = questions[idx];
  const item = current ? items[current.id] ?? blankItem() : blankItem();

  const patch = useCallback(
    (p: Partial<ItemState>) => {
      if (!current) return;
      if (interactedAt.current === null) {
        interactedAt.current = Date.now();
      }
      setItems((prev) => ({
        ...prev,
        [current.id]: { ...(prev[current.id] ?? blankItem()), ...p },
      }));
    },
    [current],
  );

  /** Bank the visible item's dwell into its time, then move. */
  const move = useCallback(
    (nextIdx: number) => {
      if (!current) return;
      const dwell = (Date.now() - visibleSince.current) / 1000;
      const firstAction =
        interactedAt.current !== null
          ? (interactedAt.current - visibleSince.current) / 1000
          : null;
      setItems((prev) => {
        const cur = prev[current.id] ?? blankItem();
        return {
          ...prev,
          [current.id]: {
            ...cur,
            timeSec: cur.timeSec + dwell,
            firstActionSec: cur.firstActionSec ?? (firstAction !== null ? Math.max(0, firstAction) : null),
            revisited: cur.revisited || (cur.flagged && dwell > 0 && nextIdx !== idx),
          },
        };
      });
      visibleSince.current = Date.now();
      interactedAt.current = null;
      setIdx(Math.max(0, Math.min(questions.length - 1, nextIdx)));
    },
    [current, idx, questions.length],
  );

  // Overall clock.
  useEffect(() => {
    if (phase !== "run" && phase !== "review") return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  // Deadline: at zero the form moves to review (submit from there). The
  // flip is derived during render — the run face never commits at or
  // past the deadline, and re-entering "run" at/past it flips back in
  // the same commit, as the effect form did one commit later.
  const totalSec = start?.totalSec ?? 7200;
  if (phase === "run" && elapsed >= totalSec) setPhase("review");

  async function begin() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/diagnostic/start", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ budgetSecPerQ: budget, deliveryRoute: routeChoice, routeEdition: edition }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string; assemblyBlockers?: string[] };
        if (j.assemblyBlockers?.length) setAssemblyBlockers(j.assemblyBlockers);
        throw new Error(j.error ?? "Could not start the diagnostic.");
      }
      const payload = (await res.json()) as StartPayload;
      setStart(payload);
      setItems({});
      setIdx(0);
      setElapsed(0);
      visibleSince.current = Date.now();
      interactedAt.current = null;
      setPhase("run");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the diagnostic.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!start) return;
    setBusy(true);
    setError(null);
    // Bank the current item's dwell before serializing.
    const dwell = (Date.now() - visibleSince.current) / 1000;
    const finalItems = { ...items };
    if (current) {
      const cur = finalItems[current.id] ?? blankItem();
      finalItems[current.id] = { ...cur, timeSec: cur.timeSec + dwell };
    }
    try {
      const telemetry = questions.map((q) => {
        const it = finalItems[q.id] ?? blankItem();
        return {
          itemId: q.id,
          answerIndex: it.answerIndex,
          timeSec: Math.round(it.timeSec),
          firstActionSec: it.firstActionSec !== null ? Math.round(it.firstActionSec) : null,
          route: it.route,
          bookChosen: it.bookChosen,
          footnoteChecked: it.footnoteChecked,
          exceptionChecked: it.exceptionChecked,
          flagged: it.flagged,
          revisited: it.revisited,
          confidence: it.confidence,
        };
      });
      const res = await fetch("/api/diagnostic/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: start.sessionId, formId: start.formId, telemetry }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? "Could not submit the form.");
      }
      const j = (await res.json()) as { profile: PaceProfile; fix: FixPacket };
      setResult(j);
      setPhase("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit the form.");
    } finally {
      setBusy(false);
    }
  }

  const answered = useMemo(
    () => questions.filter((q) => (items[q.id]?.answerIndex ?? null) !== null).length,
    [items, questions],
  );
  const flaggedIds = useMemo(
    () => questions.filter((q) => items[q.id]?.flagged).map((q) => q.id),
    [items, questions],
  );
  const blankIds = useMemo(
    () => questions.filter((q) => (items[q.id]?.answerIndex ?? null) === null).map((q) => q.id),
    [items, questions],
  );

  if (phase === "intake") {
    return (
      <div className="card">
        <h2>Before you start</h2>
        <p>
          Sixty questions, one at a time, against the clock — the shape of Exam 66 itself.
          Nothing is graded until you submit the whole form, and no answer is revealed along
          the way: this measures how you find answers, not just whether you find them.
        </p>
        <p>
          <strong>Your exam edition:</strong> Fire Inspector I, {edition} codes ({edition}{" "}
          IFC / {edition} IBC, IFSTA Fire Inspection and Code Enforcement 9th ed. as your
          study text). Pick the route that matches YOUR exam entry below — the routes are
          edition-locked end to end, and a form built on the wrong edition measures the
          wrong exam. Wrong-year buyers move routes; the routes never mix.
        </p>
        <label className="route-picker">
          Your sprint route — the code year your exam entry tests on
          <select value={edition} disabled={lock !== null} onChange={(e) => { setEdition(Number(e.target.value) as 2021 | 2024); setAssemblyBlockers(null); }}>
            <option value={2021}>2021 codes — Fire Inspector I Readiness Check — 66 Sprint (2021 route)</option>
            <option value={2024}>2024 codes — Fire Inspector I Readiness Check — 66 Sprint (2024 route)</option>
          </select>
        </label>
        {assemblyBlockers ? (
          <p role="alert">
            <strong>The 2024 route is not cleared to run yet.</strong> It opens only when
            it clears the same verification bar as the 2021 route. Form-assembly blockers:{" "}
            {assemblyBlockers.join(" · ")} — and assembly is not the whole bar: route
            clearance also stands on the Early Training anchors, the Rep Loop tips, the
            verify → audit → panel pipeline, and a separate selling gate, none of which
            this list speaks for.
          </p>
        ) : null}
        {lock ? (
          <p>
            <strong>Your Form A is submitted — these settings are locked from it.</strong>{" "}
            Form B measures under the same conditions, so your budget and delivery route
            are shown as stored and cannot change here: measurement conditions do not
            change mid-sprint.
          </p>
        ) : null}
        <label>
          How will you sit the real exam?
          <select value={routeChoice} disabled={lock !== null} onChange={(e) => setRouteChoice(e.target.value as "pronto" | "paper")}>
            <option value="pronto">On screen, at home (PRONTO)</option>
            <option value="paper">Printed books, at a test centre</option>
          </select>
        </label>
        <label>
          Your time budget — if you hold an approved testing accommodation, choose YOUR
          budget. Your pace is only ever measured against your own budget.
          <select value={budget} disabled={lock !== null} onChange={(e) => setBudget(Number(e.target.value))}>
            <option value={120}>Standard — 2:00 per question (2 hours)</option>
            <option value={150}>Extended — 2:30 per question</option>
            <option value={180}>Extended — 3:00 per question</option>
            <option value={240}>Extended — 4:00 per question</option>
          </select>
        </label>
        <p>
          Have your {edition} IFC and IBC the way you will have them on exam day — tabbed the way
          you study. Work the way you will work there; the diagnostic reads the working, not
          just the answers.
        </p>
        <p>
          One caution: <strong>this run lives on this page.</strong> Leaving or reloading
          ends it and the form restarts from the top — the way the real exam offers no
          pause. Settle in before you start.
        </p>
        {error ? <p role="alert">{error}</p> : null}
        <button type="button" onClick={begin} disabled={busy}>
          {busy ? "Setting up your form…" : lock ? "Start Form B" : "Start the diagnostic"}
        </button>
      </div>
    );
  }

  if (phase === "done" && result) {
    const p = result.profile;
    return (
      <div className="card">
        <h2>Your pace profile — Form {start?.formId}</h2>
        <p>
          <strong>
            {p.correct} of {p.total} correct ({p.pct}%).
          </strong>{" "}
          {p.quadrantLine}
        </p>
        <ul>
          <li>
            Median time on the questions you got right:{" "}
            {p.medianTimeCorrectSec !== null ? `${Math.round(p.medianTimeCorrectSec)}s` : "—"}{" "}
            (your budget: {start?.budgetSecPerQ ?? 120}s per question)
          </li>
          <li>Answered correctly inside your budget: {p.withinBudgetPct}%</li>
          <li>Left blank: {p.unfinished}</li>
          {start?.settingsLocked ? (
            <li>
              Your budget and delivery route are locked from Form A — measurement
              conditions do not change mid-sprint.
            </li>
          ) : null}
        </ul>
        {p.lookupLeaks.length ? (
          <>
            <h3>Where the time went</h3>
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
          </>
        ) : null}
        <h3>{result.fix.headline}</h3>
        {result.fix.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p>
          Your full report, with the domain breakdown, is below. One honesty note that
          travels with it: the times are measured by the runner, but the route, book,
          footnote, and exception figures are <em>your own per-item reports</em> — recorded
          as you worked, and labeled as self-reports wherever they are used.
        </p>
      </div>
    );
  }

  if (phase === "review" && start) {
    return (
      <div className="card">
        <h2>Second pass — Form {start.formId}</h2>
        <p>
          {answered} of {questions.length} answered · {flaggedIds.length} flagged ·{" "}
          {blankIds.length} blank. Return to any of them; your time on each question keeps
          counting, the way it would on exam day.
        </p>
        <ul>
          {questions.map((q, i) => {
            const it = items[q.id];
            const state = it?.flagged
              ? "Flagged"
              : (it?.answerIndex ?? null) === null
                ? "Blank"
                : "Answered";
            return (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => {
                    visibleSince.current = Date.now();
                    interactedAt.current = null;
                    setIdx(i);
                    setPhase("run");
                  }}
                >
                  Question {i + 1} — {state}
                </button>
              </li>
            );
          })}
        </ul>
        {error ? <p role="alert">{error}</p> : null}
        <button type="button" onClick={submit} disabled={busy}>
          {busy ? "Grading…" : "Submit the form"}
        </button>
      </div>
    );
  }

  if (!start || !current) return null;
  const remaining = totalSec - elapsed;
  return (
    <div className="card">
      <p>
        Form {start.formId} · Question {idx + 1} of {questions.length} · {answered} answered
        {" · "}
        <strong>{fmtClock(remaining)} left</strong>
        {item.flagged ? " · Flagged" : ""}
      </p>
      <h2>{current.stem}</h2>
      <div className="opts">
        {current.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className="optbtn"
            aria-pressed={item.answerIndex === i}
            onClick={() => patch({ answerIndex: i })}
          >
            {String.fromCharCode(65 + i)}. {opt}
          </button>
        ))}
      </div>
      <div>
        <span>How sure are you — before anything is graded? </span>
        {(["sure", "unsure", "guess"] as Confidence[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={item.confidence === c}
            onClick={() => patch({ confidence: c })}
          >
            {c === "sure" ? "Sure" : c === "unsure" ? "Unsure" : "A guess"}
          </button>
        ))}
      </div>
      {item.answerIndex !== null ? (
        <div>
          <span>How did you get there? </span>
          {ROUTE_OPTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              aria-pressed={item.route === r.key}
              onClick={() => patch({ route: r.key })}
            >
              {r.label}
            </button>
          ))}
          {item.route !== null && item.route !== "recall" && item.route !== "guess" ? (
            <div>
              <span>First book I opened: </span>
              {(["IFC", "IBC"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={item.bookChosen === b}
                  onClick={() => patch({ bookChosen: b })}
                >
                  {b}
                </button>
              ))}
              {item.route === "table" ? (
                <div>
                  <span>Did you read the table&apos;s footnotes before answering? </span>
                  {([true, false] as const).map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      aria-pressed={item.footnoteChecked === v}
                      onClick={() => patch({ footnoteChecked: v })}
                    >
                      {v ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
              ) : null}
              <div>
                <span>Did you check for an exception before answering? </span>
                {([true, false] as const).map((v) => (
                  <button
                    key={String(v)}
                    type="button"
                    aria-pressed={item.exceptionChecked === v}
                    onClick={() => patch({ exceptionChecked: v })}
                  >
                    {v ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <div>
        <button type="button" onClick={() => patch({ flagged: !item.flagged })}>
          {item.flagged ? "Clear the flag" : "Flag for the second pass"}
        </button>
        <button type="button" disabled={idx === 0} onClick={() => move(idx - 1)}>
          Back
        </button>
        {idx < questions.length - 1 ? (
          <button type="button" onClick={() => move(idx + 1)}>
            Next question
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              move(idx); // bank dwell
              setPhase("review");
            }}
          >
            Finish — second pass
          </button>
        )}
      </div>
    </div>
  );
}
