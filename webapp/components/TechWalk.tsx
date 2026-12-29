"use client";
/**
 * The Technician Walk (A2-16) — the Gate Circuits path at list
 * grain. Walk mode traverses Chapter 11's ten gates in the
 * chapter's own order: at each gate the student names it from
 * the full name bank, from memory; locking the name reveals the
 * gate's teaching line (fn — the job the station does, and the
 * one consequence that makes it matter). Recall mode is the
 * exit test: the same ten gates presented by their teaching
 * lines alone, in a rotated order, named from the bank with
 * nothing revealed until the run is scored. Both modes close
 * with the five verbatim bank items. Every scored pick returns
 * a complete feedback object from the module's scorer — the key
 * and the teaching line — never a bare verdict.
 */
import { useMemo, useState } from "react";
import {
  TECH_WALK,
  TECH_WALK_CLOSER,
  TECH_WALK_GATES,
  TECH_WALK_NAME_BANK,
  TECH_WALK_NOT_HELD,
  scoreTechWalk,
  type TechWalkScore,
} from "@/lib/a2-16-technician-walk";
import { displayPermutation } from "@/lib/option-permutation";

type Mode = "walk" | "recall";
type Phase = "gates" | "closer" | "done";

const LS_KEY = "pd_lab_technician_walk_v1";

function lsGet<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function lsSet(k: string, v: unknown) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* private mode */
  }
}

/* Deterministic rotation — the bank and the recall order never
 * stand in traversal order at the start of a run. */
function rotated<T>(arr: T[], by: number): T[] {
  if (arr.length < 2) return arr.slice();
  const r = ((by % arr.length) + arr.length) % arr.length || 1;
  return [...arr.slice(r), ...arr.slice(0, r)];
}

export default function TechWalk() {
  const [mode, setMode] = useState<Mode>("walk");
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>("gates");
  const [gateIdx, setGateIdx] = useState(0);
  const [gatePicks, setGatePicks] = useState<(string | null)[]>(
    TECH_WALK_GATES.map(() => null),
  );
  const [locked, setLocked] = useState<boolean[]>(
    TECH_WALK_GATES.map(() => false),
  );
  const [closerPicks, setCloserPicks] = useState<(number | null)[]>(
    TECH_WALK_CLOSER.map(() => null),
  );
  const [closerIdx, setCloserIdx] = useState(0);
  const [score, setScore] = useState<TechWalkScore | null>(null);
  const [best, setBest] = useState<number>(() =>
    lsGet<{ best?: number }>(LS_KEY, {}).best ?? 0,
  );

  const bank = useMemo(
    () => rotated(TECH_WALK_NAME_BANK, attempt * 3 + 1),
    [attempt],
  );
  /* Recall presents the gates by teaching line, rotated out of
   * traversal order; walk presents them in the chapter's order. */
  const gateOrder = useMemo(() => {
    const idx = TECH_WALK_GATES.map((_, i) => i);
    return mode === "recall" ? rotated(idx, attempt * 2 + 1) : idx;
  }, [mode, attempt]);

  function startRun(m: Mode) {
    setMode(m);
    setAttempt((a) => a + 1);
    setPhase("gates");
    setGateIdx(0);
    setGatePicks(TECH_WALK_GATES.map(() => null));
    setLocked(TECH_WALK_GATES.map(() => false));
    setCloserPicks(TECH_WALK_CLOSER.map(() => null));
    setCloserIdx(0);
    setScore(null);
  }

  function pickName(name: string) {
    if (locked[gateIdx]) return;
    const gi = gateOrder[gateIdx];
    const next = gatePicks.slice();
    next[gi] = name;
    setGatePicks(next);
  }

  function lockGate() {
    const next = locked.slice();
    next[gateIdx] = true;
    setLocked(next);
  }

  function nextGate() {
    if (gateIdx + 1 < TECH_WALK_GATES.length) {
      setGateIdx(gateIdx + 1);
    } else {
      setPhase("closer");
      setCloserIdx(0);
    }
  }

  function finish() {
    const s = scoreTechWalk(gatePicks, closerPicks);
    setScore(s);
    setPhase("done");
    if (s.pct > best) {
      setBest(s.pct);
      lsSet(LS_KEY, { best: s.pct });
    }
  }

  const gi = gateOrder[gateIdx];
  const gate = TECH_WALK_GATES[gi];
  const gateLocked = locked[gateIdx];
  const gatePick = gatePicks[gi];

  return (
    <div data-game="technician-walk">
      <p className="pairline" style={{ maxWidth: 720 }}>
        {TECH_WALK.basis}
      </p>

      {/* Mode bar */}
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          margin: "10px 0 16px",
        }}
      >
        {(["walk", "recall"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            className={mode === m ? "btn" : "btn alt"} aria-pressed={mode === m}
            onClick={() => startRun(m)}
          >
            {m === "walk" ? "Walk the gates" : "Recall — name them cold"}
          </button>
        ))}
        {best > 0 && (
          <span style={{ alignSelf: "center", color: "var(--slate)" }}>
            Best run: {best}%
          </span>
        )}
      </div>

      {phase === "gates" && (
        <section>
          <p className="qotd-domain">
            Gate {gateIdx + 1} of {TECH_WALK_GATES.length}
            {mode === "walk" ? ` — traversal gate ${gate.gate}` : " — recall"}
          </p>
          {mode === "walk" ? (
            <p style={{ maxWidth: 720 }}>
              Name this gate from the bank. The traversal stands at the
              station after{" "}
              {gateIdx === 0
                ? "the chapter's opening"
                : `Gate ${TECH_WALK_GATES[gateOrder[gateIdx - 1]].gate}`}{" "}
              — name the station the chapter walks to next.
            </p>
          ) : (
            <>
              <p style={{ maxWidth: 720 }}>
                Name the gate this teaching line belongs to:
              </p>
              <blockquote style={{ maxWidth: 720, margin: "10px 0" }}>
                {gate.fn}
              </blockquote>
            </>
          )}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxWidth: 560,
              margin: "12px 0",
            }}
          >
            {bank.map((name) => (
              <button
                key={name}
                type="button"
                className={gatePick === name ? "btn" : "btn alt"} aria-pressed={gatePick === name}
                disabled={gateLocked}
                onClick={() => pickName(name)}
                style={{ minHeight: 44, textAlign: "left" }}
              >
                {name}
              </button>
            ))}
          </div>
          {!gateLocked ? (
            <button
              type="button"
              className="btn"
              disabled={gatePick === null}
              onClick={lockGate}
            >
              Lock the name
            </button>
          ) : (
            <div style={{ maxWidth: 720 }}>
              {mode === "walk" && (
                <>
                  <p>
                    <strong>
                      {gatePick === gate.name
                        ? `Gate ${gate.gate} — ${gate.name}.`
                        : `Gate ${gate.gate} is ${gate.name}.`}
                    </strong>
                  </p>
                  <p style={{ color: "var(--slate)" }}>{gate.fn}</p>
                </>
              )}
              {mode === "recall" && (
                <p>
                  Locked. The read-back names every gate at the end of the
                  run.
                </p>
              )}
              <button type="button" className="btn" onClick={nextGate}>
                {gateIdx + 1 < TECH_WALK_GATES.length
                  ? "Next gate →"
                  : "To the closer →"}
              </button>
            </div>
          )}
        </section>
      )}

      {phase === "closer" && (
        <section>
          <p className="qotd-domain">
            The closer — item {closerIdx + 1} of {TECH_WALK_CLOSER.length},
            verbatim from the bank
          </p>
          <p style={{ maxWidth: 720, fontWeight: 600 }}>
            {TECH_WALK_CLOSER[closerIdx].q}
          </p>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxWidth: 640,
              margin: "12px 0",
            }}
          >
            {displayPermutation(`techwalk-closer:${TECH_WALK_CLOSER[closerIdx].id}`, TECH_WALK_CLOSER[closerIdx].o.length).map((oi) => { const opt = TECH_WALK_CLOSER[closerIdx].o[oi]; return (
              <button
                key={oi}
                type="button"
                className={closerPicks[closerIdx] === oi ? "btn" : "btn alt"} aria-pressed={closerPicks[closerIdx] === oi}
                onClick={() => {
                  const next = closerPicks.slice();
                  next[closerIdx] = oi;
                  setCloserPicks(next);
                }}
                style={{ minHeight: 44, textAlign: "left" }}
              >
                {opt}
              </button>
            ); })}
          </div>
          <button
            type="button"
            className="btn"
            disabled={closerPicks[closerIdx] === null}
            onClick={() => {
              if (closerIdx + 1 < TECH_WALK_CLOSER.length) {
                setCloserIdx(closerIdx + 1);
              } else {
                finish();
              }
            }}
          >
            {closerIdx + 1 < TECH_WALK_CLOSER.length
              ? "Next item →"
              : "Score the walk →"}
          </button>
        </section>
      )}

      {phase === "done" && score && (
        <section>
          <h2 style={{ margin: "6px 0" }}>
            {score.right} of {score.total} — {score.pct}% · {score.band}
          </h2>
          <div style={{ maxWidth: 760 }}>
            {score.elements.map((el) => (
              <div
                key={el.ref}
                style={{
                  borderTop: "1px solid var(--line, #ddd)",
                  padding: "10px 0",
                }}
              >
                <p style={{ margin: "0 0 4px" }}>
                  <strong>
                    {el.kind === "gate"
                      ? `Gate — ${el.feedback.key}`
                      : `Closer ${el.ref}`}
                  </strong>{" "}
                  — {el.feedback.correct ? "named right" : "missed"}
                  {!el.feedback.correct && el.pick
                    ? ` (you picked: ${el.pick})`
                    : ""}
                  {!el.feedback.correct && !el.pick ? " (no pick)" : ""}
                </p>
                <p style={{ margin: 0, color: "var(--slate)" }}>
                  {el.feedback.why}
                </p>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => startRun(mode)}
            style={{ marginTop: 12 }}
          >
            Walk it again
          </button>
        </section>
      )}

      {/* The NOT HELD register — named on the face, never gated. */}
      <section style={{ marginTop: 28, maxWidth: 760 }}>
        <h3 style={{ margin: "0 0 8px" }}>Not held — and not gated</h3>
        {TECH_WALK_NOT_HELD.map((nh) => (
          <p key={nh.id} style={{ color: "var(--slate)" }}>
            <strong>{nh.name}.</strong> {nh.reason}
          </p>
        ))}
      </section>
    </div>
  );
}
