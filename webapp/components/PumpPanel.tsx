"use client";

import { useMemo, useState } from "react";
import {
  PUMP_PANEL,
  PUMP_PANEL_KINDS,
  PUMP_PANEL_PROBLEMS,
  gradePumpPanelPick,
  pumpPanelOptions,
  scorePumpPanel,
  type PumpPanelProblem,
  type PumpPanelScore,
} from "@/lib/a2-15-pump-panel";

/**
 * Pump Panel, Worked (A2-15) — the Driver/Operator hydraulics
 * worked set at the Lab. Twelve problems computed on the
 * panel: the panel statement, the printed inputs, the four
 * computed values. The worked form's discipline is the face's
 * law: on the check, the worked steps print whole — the steps
 * are the teaching content — and a wrong pick is read back as
 * the NAMED SLIP that produces it (its derivation, from the
 * set's own fields), never a bare "wrong". Every scored
 * interaction returns a complete feedback object built from
 * the artifact's fields (lib/a2-15-pump-panel.ts). Scoring
 * is local and deterministic — a training aid, never an
 * evaluation.
 *
 * Modes follow the seatings' house form: Learn works every
 * problem openly (steps on the face before the pick — the
 * set is a worked set); Drill and Recall run the twelve as
 * one run to the read-back, Recall withholding the steps
 * until the check. Presentation order rotates per attempt
 * (position is presentation; grading is against the value's
 * text).
 */

type Mode = "learn" | "drill" | "recall";

const MODE_LABEL: Record<Mode, string> = {
  learn: "Learn",
  drill: "Drill",
  recall: "Recall",
};

const KIND_LABEL: Record<string, string> = {
  "friction-loss": "Friction loss",
  "nozzle-flow": "Nozzle flow",
  "pump-discharge-pressure": "Pump discharge pressure",
  "net-pump-pressure": "Net pump pressure",
};

/** Presentation order for one problem on one attempt — a
 *  deterministic rotation of the staged seat order, so the
 *  key never stands in the same seat twice in a row. */
function presentedOptions(problem: PumpPanelProblem, attempt: number): string[] {
  const base = pumpPanelOptions(problem);
  const seed =
    problem.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) + attempt;
  const rot = seed % base.length;
  return [...base.slice(rot), ...base.slice(0, rot)];
}

/** The staged seat index of a presented value (grading is by
 *  text through the module's grader). */
function stagedIndex(problem: PumpPanelProblem, value: string): number {
  return pumpPanelOptions(problem).indexOf(value);
}

function inputsLine(problem: PumpPanelProblem) {
  const parts = Object.entries(problem.inputs).map(([k, v]) =>
    k === "formula" ? String(v) : `${k} = ${v}`,
  );
  return parts.join(" · ");
}

function ProblemWorked({
  problem,
  attempt,
  showSteps,
}: {
  problem: PumpPanelProblem;
  attempt: number;
  showSteps: boolean;
}) {
  const [pick, setPick] = useState<string | null>(null);
  const options = useMemo(
    () => presentedOptions(problem, attempt),
    [problem, attempt],
  );
  const graded =
    pick === null
      ? null
      : gradePumpPanelPick(problem, stagedIndex(problem, pick));

  return (
    <fieldset style={{ maxWidth: 720, marginBottom: 20 }}>
      <legend>
        {problem.id.toUpperCase()} · {KIND_LABEL[problem.kind] ?? problem.kind} —{" "}
        {problem.panel}
      </legend>
      <p style={{ margin: "4px 0 8px", color: "var(--slate)" }}>
        {inputsLine(problem)}
      </p>
      {showSteps && (
        <div style={{ marginBottom: 10 }}>
          <p style={{ margin: "0 0 4px" }}>
            <b>The worked line:</b>
          </p>
          {problem.steps.map((s, i) => (
            <p key={i} style={{ margin: "2px 0 2px 14px" }}>
              {i + 1}. {s}
            </p>
          ))}
        </div>
      )}
      <div className="opts">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={
              "optbtn" +
              (pick === o ? " picked" : "") +
              (graded !== null && o === problem.key ? " right" : "") +
              (graded !== null && pick === o && o !== problem.key ? " wrong" : "")
            }
            disabled={graded !== null}
            aria-pressed={pick === o}
            onClick={() => setPick(o)}
          >
            {o}
          </button>
        ))}
      </div>
      {/* CX3c C3: verdict fills this pre-existing status; the visible
          worked line below is plain. */}
      <p role="status" className="sr-only">
        {graded !== null
          ? graded.outcome === "key"
            ? `✓ ${problem.key}`
            : `✗ Not that one. ${problem.key}${graded.outcome === "slip" ? ` Your value is a named slip: ${graded.derivation}` : ""}`
          : ""}
      </p>
      {graded !== null && (
        <div>
          <p>
            {graded.outcome === "key" ? "✓ " : "✗ Not that one. "}
            <b>{problem.key}</b>
          </p>
          {graded.outcome === "slip" && (
            <p>
              Your value is a named slip: <i>{graded.derivation}</i>
            </p>
          )}
          {!showSteps && (
            <div>
              <p style={{ margin: "0 0 4px" }}>
                <b>The worked line:</b>
              </p>
              {problem.steps.map((s, i) => (
                <p key={i} style={{ margin: "2px 0 2px 14px" }}>
                  {i + 1}. {s}
                </p>
              ))}
            </div>
          )}
          <p style={{ fontSize: ".85rem", color: "var(--slate)", margin: "6px 0 0" }}>
            Worked from the bank item {problem.sourceItem} — the
            computation family the bank files it under is the family
            this problem works.
          </p>
        </div>
      )}
    </fieldset>
  );
}

export default function PumpPanel() {
  const [mode, setMode] = useState<Mode>("learn");
  const [attempt, setAttempt] = useState(0);
  const [runPicks, setRunPicks] = useState<(string | null)[]>(
    PUMP_PANEL_PROBLEMS.map(() => null),
  );
  const [runIdx, setRunIdx] = useState(0);
  const [score, setScore] = useState<PumpPanelScore | null>(null);

  function startRun(m: Mode) {
    setMode(m);
    setAttempt((a) => a + 1);
    setRunPicks(PUMP_PANEL_PROBLEMS.map(() => null));
    setRunIdx(0);
    setScore(null);
  }

  function finishRun() {
    const picks = PUMP_PANEL_PROBLEMS.map((p, i) =>
      runPicks[i] === null ? null : stagedIndex(p, runPicks[i]!),
    );
    setScore(scorePumpPanel({ picks }));
  }

  const recall = mode === "recall";

  return (
    <div data-game="pump-panel">
      {/* CX3c C3: read-back score fills this pre-existing status. */}
      <p role="status" className="sr-only">
        {mode !== "learn" && score !== null
          ? `The panel, read back: ${score.right} of ${score.total} — ${score.pct}% · ${score.band}.`
          : ""}
      </p>
      <p className="pairline" style={{ maxWidth: 720 }}>
        {PUMP_PANEL.form}
      </p>

      {/* Mode bar */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0 16px" }}>
        {(Object.keys(MODE_LABEL) as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={mode === m ? "btn" : "btn alt"}
            style={{ minHeight: 44 }}
            aria-pressed={mode === m}
            onClick={() => (m === "learn" ? setMode("learn") : startRun(m))}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
      </div>

      {mode === "learn" && (
        <>
          {PUMP_PANEL_KINDS.map((kind) => (
            <div key={kind}>
              <h2 style={{ fontSize: "1.25rem", marginTop: 22 }}>
                {KIND_LABEL[kind] ?? kind}
              </h2>
              {PUMP_PANEL_PROBLEMS.filter((p) => p.kind === kind).map((p) => (
                <ProblemWorked
                  key={`${p.id}-${attempt}`}
                  problem={p}
                  attempt={attempt}
                  showSteps
                />
              ))}
            </div>
          ))}
          <h2 style={{ fontSize: "1.25rem", marginTop: 26 }}>Not held</h2>
          <p style={{ maxWidth: 720 }}>
            The set works only what the bank keys as a computation. These
            stand outside it, each with its reason:
          </p>
          {PUMP_PANEL.notHeld.map((nh) => (
            <div key={nh.id} style={{ maxWidth: 720, marginBottom: 10 }}>
              <p style={{ margin: "0 0 2px" }}>
                <b>{nh.what}</b>
              </p>
              <p style={{ margin: 0 }}>{nh.why}</p>
            </div>
          ))}
        </>
      )}

      {mode !== "learn" && score === null && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>
            Problem {runIdx + 1} of {PUMP_PANEL_PROBLEMS.length} —{" "}
            {KIND_LABEL[PUMP_PANEL_PROBLEMS[runIdx].kind] ??
              PUMP_PANEL_PROBLEMS[runIdx].kind}
          </h2>
          {(() => {
            const problem = PUMP_PANEL_PROBLEMS[runIdx];
            const options = presentedOptions(problem, attempt);
            const picked = runPicks[runIdx];
            return (
              <fieldset style={{ maxWidth: 720 }}>
                <legend>{problem.panel}</legend>
                <p style={{ margin: "4px 0 8px", color: "var(--slate)" }}>
                  {inputsLine(problem)}
                </p>
                {recall ? (
                  <p style={{ maxWidth: 720 }}>
                    Recall: the worked line comes back at the read-back —
                    compute it on the panel.
                  </p>
                ) : (
                  <p style={{ maxWidth: 720 }}>
                    Work it on the panel: the inputs above are everything
                    the key is computed from.
                  </p>
                )}
                <div className="opts">
                  {options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      className={"optbtn" + (picked === o ? " picked" : "")}
                      aria-pressed={picked === o}
                      onClick={() =>
                        setRunPicks((prev) => {
                          const next = prev.slice();
                          next[runIdx] = o;
                          return next;
                        })
                      }
                    >
                      {o}
                    </button>
                  ))}
                </div>
                <p>
                  <button
                    type="button"
                    className="btn alt"
                    style={{ minHeight: 44 }}
                    disabled={runIdx === 0}
                    onClick={() => setRunIdx((i) => i - 1)}
                  >
                    ← Back
                  </button>{" "}
                  {runIdx + 1 < PUMP_PANEL_PROBLEMS.length ? (
                    <button
                      type="button"
                      className="btn"
                      style={{ minHeight: 44 }}
                      disabled={picked === null}
                      onClick={() => setRunIdx((i) => i + 1)}
                    >
                      Next problem →
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      style={{ minHeight: 44 }}
                      disabled={picked === null}
                      onClick={finishRun}
                    >
                      Read the panel back →
                    </button>
                  )}
                </p>
              </fieldset>
            );
          })()}
        </>
      )}

      {mode !== "learn" && score !== null && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>The panel, read back</h2>
          <p style={{ maxWidth: 720 }}>
            <b>
              {score.right} of {score.total} — {score.pct}% · {score.band}.
            </b>{" "}
            A miss is a slip with a name — the read-back shows the worked
            line and, where the pick was a slip, the computation that
            produced it.
          </p>
          <div style={{ maxWidth: 720 }}>
            {score.results.map((r, i) => {
              const problem = PUMP_PANEL_PROBLEMS[i];
              return (
                <div key={r.id} style={{ marginBottom: 14 }}>
                  <p style={{ margin: "0 0 2px" }}>
                    {r.right ? "✓ " : "✗ "}
                    <b>
                      {problem.id.toUpperCase()} — {problem.key}
                    </b>
                  </p>
                  {r.outcome === "slip" && (
                    <p style={{ margin: "2px 0" }}>
                      The pick was a named slip: <i>{r.feedback.slip}</i>
                    </p>
                  )}
                  {r.outcome === null && (
                    <p style={{ margin: "2px 0" }}>No pick stood for this one.</p>
                  )}
                  <p style={{ margin: "2px 0" }}>{r.feedback.explanation}</p>
                  <p
                    style={{
                      fontSize: ".85rem",
                      color: "var(--slate)",
                      margin: "2px 0 0",
                    }}
                  >
                    Worked from the bank item {r.feedback.source}.
                  </p>
                </div>
              );
            })}
          </div>
          <p>
            <button
              type="button"
              className="btn"
              style={{ minHeight: 44 }}
              onClick={() => startRun(mode)}
            >
              Work it again →
            </button>{" "}
            <button
              type="button"
              className="btn alt"
              style={{ minHeight: 44 }}
              onClick={() => setMode("learn")}
            >
              Back to Learn
            </button>
          </p>
        </>
      )}
    </div>
  );
}
