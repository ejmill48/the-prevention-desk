"use client";

import { useMemo, useState } from "react";
import {
  ERG_WALK,
  ERG_WALK_BRANCHES,
  ERG_WALK_EXEMPLAR,
  ERG_WALK_FACT,
  ERG_WALK_STEPS,
  isErgWalkExemplar,
  isErgWalkFact,
  scoreErgWalk,
  type ErgWalkScore,
} from "@/lib/a2-12-erg-walk";
import { displayPermutation } from "@/lib/option-permutation";

/**
 * The ERG Walk, Performed (A2-12) — the Lab's sequence mechanic
 * at Operations grain. One presented identification; the learner
 * produces the walk in order (tap-to-place — the mobile law:
 * tap-to-place stands beside every drag, and here it is the
 * control itself), performs the worked exemplar, walks the two
 * branch routes as reference, and answers the two closers.
 * Every scored interaction returns a complete feedback object
 * built from the artifact's own fields (lib/a2-12-erg-walk.ts).
 * Scoring is local and deterministic — a training aid, never an
 * evaluation.
 *
 * THE FENCE, ON THIS FACE: no distance prints anywhere — Step 5
 * teaches the read and prints no value; the only guide number on
 * the face rides inside the worked exemplar's verbatim carriage
 * of hazops-002, exactly as PLI's check sustained it.
 */

type Mode = "learn" | "drill" | "recall";
type Phase = "order" | "exemplar" | "closers" | "done";

const MODE_LABEL: Record<Mode, string> = {
  learn: "Learn",
  drill: "Drill",
  recall: "Recall",
};

function locusLine(locus: string) {
  return (
    <p style={{ fontSize: ".85rem", color: "var(--slate)", margin: "6px 0 0" }}>
      {locus}
    </p>
  );
}

export default function ErgWalk() {
  const [mode, setMode] = useState<Mode>("learn");
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>("order");
  const [placed, setPlaced] = useState<string[]>([]);
  const [orderChecked, setOrderChecked] = useState(false);
  const [exemplarPick, setExemplarPick] = useState<number | null>(null);
  const [closerPicks, setCloserPicks] = useState<(number | null)[]>(
    ERG_WALK.closers.map(() => null),
  );
  const [closerIdx, setCloserIdx] = useState(0);
  const [score, setScore] = useState<ErgWalkScore | null>(null);
  /* Learn mode's closers answer independently of any run. */
  const [learnPicks, setLearnPicks] = useState<(number | null)[]>(
    ERG_WALK.closers.map(() => null),
  );

  /* Deterministic rotation per attempt — the chips never stand in
   * performed order at the start of a run. */
  const chips = useMemo(() => {
    const ids = ERG_WALK_STEPS.map((s) => s.id);
    const rot = (attempt % (ids.length - 1)) + 1;
    return [...ids.slice(rot), ...ids.slice(0, rot)];
  }, [attempt]);

  function startRun(m: Mode) {
    setMode(m);
    setAttempt((a) => a + 1);
    setPhase("order");
    setPlaced([]);
    setOrderChecked(false);
    setExemplarPick(null);
    setCloserPicks(ERG_WALK.closers.map(() => null));
    setCloserIdx(0);
    setScore(null);
  }

  function toggleChip(id: string) {
    if (orderChecked) return;
    setPlaced((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id],
    );
  }

  function finish() {
    setScore(
      scoreErgWalk({ order: placed, exemplarPick, closerPicks }),
    );
    setPhase("done");
  }

  const stepById = useMemo(() => {
    const m: Record<string, (typeof ERG_WALK_STEPS)[number]> = {};
    ERG_WALK_STEPS.forEach((s) => (m[s.id] = s));
    return m;
  }, []);

  const recall = mode === "recall";

  return (
    <div data-game="erg-walk">
      <p className="pairline" style={{ maxWidth: 720 }}>
        {ERG_WALK.pack.domain}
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

      {/* The presented identification — the walk's ground, every mode. */}
      <div
        style={{
          border: "1px solid var(--line, #c9d1d9)",
          borderRadius: 10,
          padding: "12px 14px",
          maxWidth: 720,
          marginBottom: 18,
        }}
      >
        <p style={{ margin: 0 }}>
          <b>Presented identification:</b> {ERG_WALK_FACT.fact}
        </p>
        {locusLine(ERG_WALK_FACT.locus)}
      </div>

      {mode === "learn" && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>The walk, in order</h2>
          {ERG_WALK.steps.map((entry) => {
            if (isErgWalkFact(entry)) return null;
            if (isErgWalkExemplar(entry)) {
              return (
                <div key={entry.id} style={{ maxWidth: 720, marginBottom: 16 }}>
                  <p style={{ margin: "0 0 6px" }}>
                    <b>Worked exemplar.</b> {entry.ask}
                  </p>
                  <div className="opts">
                    {entry.options.map((o) => (
                      <button
                        key={o}
                        type="button"
                        className={"optbtn" + (o === entry.key ? " right" : "")}
                        disabled
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                  <p style={{ margin: "6px 0 0" }}>
                    Performed: <b>{entry.key}</b> — carried verbatim from the
                    bank item.
                  </p>
                  {locusLine(entry.locus)}
                </div>
              );
            }
            return (
              <div key={entry.id} style={{ maxWidth: 720, marginBottom: 14 }}>
                <p style={{ margin: "0 0 4px" }}>
                  <b>
                    {"n" in entry ? `Step ${entry.n} — ` : ""}
                    {entry.name}
                  </b>
                </p>
                <p style={{ margin: 0 }}>{entry.step}</p>
                {locusLine(entry.locus)}
              </div>
            );
          })}

          <h2 style={{ fontSize: "1.25rem", marginTop: 24 }}>Close the walk</h2>
          {ERG_WALK.closers.map((closer, ci) => {
            const picked = learnPicks[ci];
            return (
              <fieldset key={closer.id} style={{ maxWidth: 720, marginBottom: 16 }}>
                <legend>{closer.q}</legend>
                <div className="opts">
                  {displayPermutation(`ergwalk:${closer.id}`, closer.o.length).map((oi, di) => { const o = closer.o[oi]; return (
                    <button
                      key={oi}
                      type="button"
                      className={
                        "optbtn" +
                        (picked === oi ? " picked" : "") +
                        (picked !== null && oi === closer.a ? " right" : "") +
                        (picked !== null && picked === oi && oi !== closer.a ? " wrong" : "")
                      }
                      disabled={picked !== null}
                      aria-pressed={picked === oi}
                      onClick={() =>
                        setLearnPicks((p) => {
                          const next = p.slice();
                          next[ci] = oi;
                          return next;
                        })
                      }
                    >
                      {"ABCD"[di]}. {o}
                    </button>
                  ); })}
                </div>
                {picked !== null && (
                  <div role="status" aria-live="polite">
                    <p>
                      {picked === closer.a ? "✓ " : "✗ Not that one. "}
                      <b>{closer.o[closer.a]}</b>
                    </p>
                    <p>{closer.n}</p>
                    <p>{closer.app}</p>
                    {locusLine(closer.locus)}
                  </div>
                )}
              </fieldset>
            );
          })}
        </>
      )}

      {mode !== "learn" && phase === "order" && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>Produce the walk in order</h2>
          <p style={{ maxWidth: 720 }}>
            Tap a step to place it next in the walk; tap a placed step to take
            it back. {recall ? "Recall: the steps stand by name — the read comes back at the check." : "The step text rides with each name."}
          </p>
          <div style={{ maxWidth: 720, marginBottom: 12 }}>
            {placed.map((id, i) => (
              <p key={id} style={{ margin: "4px 0" }}>
                <button
                  type="button"
                  className="btn alt"
                  style={{ minHeight: 44 }}
                  disabled={orderChecked}
                  onClick={() => toggleChip(id)}
                >
                  {i + 1}. {stepById[id].name} ✕
                </button>
              </p>
            ))}
          </div>
          <div className="opts" style={{ maxWidth: 720 }}>
            {chips
              .filter((id) => !placed.includes(id))
              .map((id) => (
                <button
                  key={id}
                  type="button"
                  className="optbtn"
                  disabled={orderChecked}
                  onClick={() => toggleChip(id)}
                >
                  {stepById[id].name}
                  {!recall && (
                    <span style={{ display: "block", fontSize: ".85rem" }}>
                      {stepById[id].step}
                    </span>
                  )}
                </button>
              ))}
          </div>
          {!orderChecked && placed.length === ERG_WALK_STEPS.length && (
            <p>
              <button
                type="button"
                className="btn"
                style={{ minHeight: 44 }}
                onClick={() => setOrderChecked(true)}
              >
                Check the walk →
              </button>
            </p>
          )}
          {orderChecked && (
            <>
              <div role="status" aria-live="polite" style={{ maxWidth: 720 }}>
                {ERG_WALK_STEPS.map((step, i) => (
                  <p key={step.id}>
                    {placed[i] === step.id ? "✓ " : "✗ "}
                    <b>
                      Step {step.n} — {step.name}:
                    </b>{" "}
                    {step.step}{" "}
                    <span style={{ fontSize: ".85rem", color: "var(--slate)" }}>
                      {step.locus}
                    </span>
                  </p>
                ))}
              </div>
              <p>
                <button
                  type="button"
                  className="btn"
                  style={{ minHeight: 44 }}
                  onClick={() => setPhase("exemplar")}
                >
                  To the worked exemplar →
                </button>
              </p>
            </>
          )}
        </>
      )}

      {mode !== "learn" && phase === "exemplar" && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>The worked exemplar</h2>
          <fieldset style={{ maxWidth: 720 }}>
            <legend>{ERG_WALK_EXEMPLAR.ask}</legend>
            <div className="opts">
              {displayPermutation("ergwalk:exemplar", ERG_WALK_EXEMPLAR.options.length).map((oi, di) => { const o = ERG_WALK_EXEMPLAR.options[oi]; return (
                <button
                  key={oi}
                  type="button"
                  className={
                    "optbtn" +
                    (exemplarPick === oi ? " picked" : "") +
                    (exemplarPick !== null && o === ERG_WALK_EXEMPLAR.key ? " right" : "") +
                    (exemplarPick !== null && exemplarPick === oi && o !== ERG_WALK_EXEMPLAR.key ? " wrong" : "")
                  }
                  disabled={exemplarPick !== null}
                  aria-pressed={exemplarPick === oi}
                  onClick={() => setExemplarPick(oi)}
                >
                  {"ABCD"[di]}. {o}
                </button>
              ); })}
            </div>
            {exemplarPick !== null && (
              <>
                <div role="status" aria-live="polite">
                  <p>
                    {ERG_WALK_EXEMPLAR.options[exemplarPick] === ERG_WALK_EXEMPLAR.key
                      ? "✓ "
                      : "✗ Not that one. "}
                    <b>{ERG_WALK_EXEMPLAR.key}</b>
                  </p>
                  {locusLine(ERG_WALK_EXEMPLAR.locus)}
                </div>
                <p>
                  <button
                    type="button"
                    className="btn"
                    style={{ minHeight: 44 }}
                    onClick={() => setPhase("closers")}
                  >
                    To the closers →
                  </button>
                </p>
              </>
            )}
          </fieldset>
          <h3 style={{ fontSize: "1.05rem", marginTop: 20 }}>The routes the main line does not take</h3>
          {ERG_WALK_BRANCHES.map((b) => (
            <div key={b.id} style={{ maxWidth: 720, marginBottom: 12 }}>
              <p style={{ margin: "0 0 4px" }}>
                <b>{b.name}</b>
              </p>
              <p style={{ margin: 0 }}>{b.step}</p>
              {locusLine(b.locus)}
            </div>
          ))}
        </>
      )}

      {mode !== "learn" && phase === "closers" && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>Close the walk</h2>
          {ERG_WALK.closers.map((closer, ci) => {
            if (ci > closerIdx) return null;
            const picked = closerPicks[ci];
            return (
              <fieldset key={closer.id} style={{ maxWidth: 720, marginBottom: 16 }}>
                <legend>{closer.q}</legend>
                <div className="opts">
                  {displayPermutation(`ergwalk:${closer.id}`, closer.o.length).map((oi, di) => { const o = closer.o[oi]; return (
                    <button
                      key={oi}
                      type="button"
                      className={
                        "optbtn" +
                        (picked === oi ? " picked" : "") +
                        (picked !== null && oi === closer.a ? " right" : "") +
                        (picked !== null && picked === oi && oi !== closer.a ? " wrong" : "")
                      }
                      disabled={picked !== null}
                      aria-pressed={picked === oi}
                      onClick={() =>
                        setCloserPicks((p) => {
                          const next = p.slice();
                          next[ci] = oi;
                          return next;
                        })
                      }
                    >
                      {"ABCD"[di]}. {o}
                    </button>
                  ); })}
                </div>
                {picked !== null && (
                  <>
                    <div role="status" aria-live="polite">
                      <p>
                        {picked === closer.a ? "✓ " : "✗ Not that one. "}
                        <b>{closer.o[closer.a]}</b>
                      </p>
                      <p>{closer.n}</p>
                      <p>{closer.app}</p>
                      {locusLine(closer.locus)}
                    </div>
                    <p>
                      {ci + 1 < ERG_WALK.closers.length ? (
                        <button
                          type="button"
                          className="btn"
                          style={{ minHeight: 44 }}
                          onClick={() => setCloserIdx(ci + 1)}
                        >
                          Next closer →
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn"
                          style={{ minHeight: 44 }}
                          onClick={finish}
                        >
                          Finish the walk →
                        </button>
                      )}
                    </p>
                  </>
                )}
              </fieldset>
            );
          })}
        </>
      )}

      {mode !== "learn" && phase === "done" && score && (
        <>
          <h2 style={{ fontSize: "1.25rem" }}>The walk, read back</h2>
          <p role="status" style={{ maxWidth: 720 }}>
            <b>
              {score.right} of {score.total} — {score.pct}% · {score.band}.
            </b>{" "}
            The walk is complete only when its last step is a read, not a
            recall.
          </p>
          <div style={{ maxWidth: 720 }}>
            {score.results.map((r) => (
              <p key={r.id}>
                {r.right ? "✓ " : "✗ "}
                <b>{r.feedback.answer}</b> — {r.feedback.explanation}{" "}
                <span style={{ fontSize: ".85rem", color: "var(--slate)" }}>
                  {r.feedback.source}
                </span>
              </p>
            ))}
          </div>
          <p>
            <button
              type="button"
              className="btn"
              style={{ minHeight: 44 }}
              onClick={() => startRun(mode)}
            >
              Walk it again →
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
