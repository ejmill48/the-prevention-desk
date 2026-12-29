"use client";

import { useEffect, useState } from "react";
import {
  C1_INDICATOR_ROUNDS,
  C1_INDICATOR_SET_SIGNS,
  C1_MECHANISM_ROUNDS,
  C1_MODES,
  C1_QUIZ,
  C1_STARVING_ROUNDS,
  C1_STARVING_SECONDS,
  C1_VOCAB_NAMED_NOT_GATHERED,
  C1_VOCAB_NOT_HELD,
  C1_VOCABULARY,
  type C1Mode,
  type C1StarvingCall,
} from "@/lib/class-c1-flow";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * ClassC1Flow — the C-1 face's Lesson Flow instruments
 * (Template §8 build, Nov 9, 2026): Step 3's vocabulary
 * study (G-C1-2), Step 5's formative open-book quiz
 * (G-C1-4), and Step 6's four game hooks built (G-C1-5).
 * All content lives in lib/class-c1-flow.ts, transcribed
 * from the filings of record (the pilot charges, PLI-
 * sustained Nov 9, 2026; the passed lesson set for the
 * games). Every instrument is formative: commit in place,
 * the why opens where the call lands, scores device-local
 * and never reported — the intro family's discipline.
 */

/* ── STEP 3 — VOCABULARY STUDY (G-C1-2) ───────────────────
 * The gather's form: term as the word-and-plus heading (the
 * Certification Page Pattern's collapse form — the full
 * text stands whole behind the plus), the set's definition,
 * and the term at work. NOT HELD and named-not-gathered
 * print on the face, as the gather prints them. */
export function C1Vocabulary() {
  return (
    <div>
      <p style={{ maxWidth: 680 }}>
        The class&apos;s terms, gathered as one set from the lessons&apos; own
        definitions — {C1_VOCABULARY.length} entries in lesson order. Open a term
        for its definition and the term at work in the topic.
      </p>
      {C1_VOCABULARY.map((e, i) => (
        <details className="word-plus" key={e.term} style={{ marginTop: 10 }}>
          <summary>
            <strong>
              {i + 1} · {e.term}
            </strong>{" "}
            <span className="wp-mark" aria-hidden="true">
              +
            </span>{" "}
            <span className="pill-note">{e.lesson}</span>
          </summary>
          <p style={{ marginTop: 8 }}>{e.definition}</p>
          <p style={{ marginTop: 6 }}>
            <strong>At work:</strong> {e.atWork}
          </p>
          {e.term === "Pyrolysis" ? (
            <p className="pill-note" style={{ marginTop: 6 }}>
              Source note: the set uses the verb (Lesson 6) without defining the
              term; the corpus states the definition at held grain in the
              class&apos;s own bank strand — ff1-020 (Area 2), whose explanation
              prints it. The gather takes the corpus&apos;s definition under the
              vocabulary charge&apos;s own rule, and prints the seam rather than
              hiding it.
            </p>
          ) : null}
        </details>
      ))}
      <article className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>Named in the gather</h3>
        <p>
          <strong>{C1_VOCAB_NOT_HELD.term} — NOT HELD.</strong> {C1_VOCAB_NOT_HELD.note}
        </p>
        {C1_VOCAB_NAMED_NOT_GATHERED.map((g) => (
          <p key={g.term} style={{ marginTop: 8 }}>
            <strong>{g.term} — named, not gathered.</strong> {g.note}
          </p>
        ))}
      </article>
    </div>
  );
}

/* ── STEP 5 — FORMATIVE OPEN-BOOK QUIZ (G-C1-4) ───────────
 * Lookup form: every item prints its Where to look locus as
 * part of its form; the learner answers with the book open,
 * commits, and the key + why open at the item. Sixteen
 * items, two per lesson, in lesson order. */
export function C1FormativeQuiz() {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const doneCount = C1_QUIZ.filter((it) => revealed[it.n]).length;
  const rightCount = C1_QUIZ.filter(
    (it) => revealed[it.n] && picks[it.n] === it.keyIndex,
  ).length;

  return (
    <div>
      <p style={{ maxWidth: 680 }}>
        The flow&apos;s formative step: answer <strong>with the book open</strong> —
        the skill rehearsed is finding and applying, and every item prints where
        to look as part of its form. Sixteen items, two per lesson. This is not
        the lessons&apos; own checks, not the Step 2 pre-test, and not the timed
        exam — Firefighter I is a closed-book track, and this step is its only
        open-book assessment in the flow.
      </p>
      {/* CX3c C3: one pre-existing status container per region fills —
          verdicts never mount with their message. */}
      <p role="status" className="sr-only">
        {doneCount > 0 ? `${rightCount} of ${doneCount} committed items keyed right.` : ""}
      </p>
      {doneCount > 0 ? (
        <p>
          <strong>
            {rightCount} of {doneCount} committed items keyed right
          </strong>{" "}
          — the count lives on this device and is never reported.
        </p>
      ) : null}
      {C1_QUIZ.map((item) => {
        const open = !!revealed[item.n];
        const pick = picks[item.n];
        return (
          <fieldset className="card" key={item.n} style={{ marginTop: 14 }}>
            <legend className="status" style={{ padding: "0 6px" }}>
              Item {item.n} · Lesson {item.lesson} — {item.title}
            </legend>
            <p className="pill-note" style={{ marginTop: 6 }}>
              Where to look: {item.locus}
            </p>
            <p style={{ marginTop: 6 }}>
              <b>{item.stem}</b>
            </p>
            {displayPermutation(`class-c1-formative:${item.n}`, item.options.length).map(
              (oi, di) => (
                <label
                  key={oi}
                  style={{ display: "block", marginTop: 8, cursor: "pointer" }}
                >
                  <input
                    type="radio"
                    name={`c1q-${item.n}`}
                    value={oi}
                    disabled={open}
                    checked={pick === oi}
                    onChange={() => setPicks((p) => ({ ...p, [item.n]: oi }))}
                  />{" "}
                  {String.fromCharCode(65 + di)}. {item.options[oi]}
                  {open && oi === item.keyIndex ? " ✓ — the key" : ""}
                  {open && pick === oi && oi !== item.keyIndex ? " — your pick" : ""}
                </label>
              ),
            )}
            <p role="status" className="sr-only">
              {open ? (pick === item.keyIndex ? "✓ Keyed right." : "✗ Not the key.") : ""}
            </p>
            {!open ? (
              <p style={{ marginTop: 12 }}>
                <button
                  type="button"
                  className="btn"
                  disabled={pick === undefined}
                  onClick={() => setRevealed((r) => ({ ...r, [item.n]: true }))}
                >
                  Commit the lookup
                </button>
              </p>
            ) : (
              <div style={{ marginTop: 12 }}>
                <p>
                  <strong>{pick === item.keyIndex ? "✓ Keyed right." : "✗ Not the key."}</strong>{" "}
                  The key:{" "}
                  {String.fromCharCode(
                    65 +
                      displayIndexOf(
                        displayPermutation(`class-c1-formative:${item.n}`, item.options.length),
                        item.keyIndex,
                      ),
                  )}{" "}
                  —{" "}
                  {item.options[item.keyIndex]}
                </p>
                <p style={{ marginTop: 6 }}>
                  <strong>Why:</strong>{" "}
                  {remapOptionLetters(
                    item.why,
                    displayPermutation(`class-c1-formative:${item.n}`, item.options.length),
                  )}
                </p>
                <p className="pill-note" style={{ marginTop: 6 }}>
                  Provenance: {item.provenance}.
                </p>
              </div>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

/* ── STEP 6 — THE FOUR GAME HOOKS, BUILT (G-C1-5) ───────── */
export function C1Games() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <MatchTheMechanism />
      <FindTheIndicator />
      <TheIndicatorSet />
      <StarvingOrDying />
    </div>
  );
}

function MatchTheMechanism() {
  const [timed, setTimed] = useState(false);
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<C1Mode | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);
  const round = C1_MECHANISM_ROUNDS[idx];
  const done = idx >= C1_MECHANISM_ROUNDS.length;

  useEffect(() => {
    if (!timed || done || pick !== null) return;
    const t = setTimeout(() => {
      if (secondsLeft <= 1) {
        setMissed(true);
        setPick(round.key === "Conduction" ? "Radiation" : "Conduction");
      } else {
        setSecondsLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [timed, done, pick, secondsLeft, round]);

  function choose(mode: C1Mode) {
    if (pick !== null) return;
    setPick(mode);
    if (mode === round.key && !missed) setFirstTry((c) => c + 1);
  }

  function next() {
    setIdx((i) => i + 1);
    setPick(null);
    setMissed(false);
    setSecondsLeft(30);
  }

  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>Match the Mechanism — Lesson 2</h3>
      <p>
        The hook&apos;s form: signature frames to modes. The frames seat as written
        signatures — the lesson&apos;s own Check and Seed sentences — and the call
        is the weighting: which mode wrote this signature?
      </p>
      <p>
        <label style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={timed}
            onChange={(e) => {
              setTimed(e.target.checked);
              setSecondsLeft(30);
            }}
          />{" "}
          Timed — thirty seconds a signature (the hook&apos;s timed/untimed toggle)
        </label>
      </p>
      <p role="status" className="sr-only">
        {done
          ? `The signatures are matched: ${firstTry} of ${C1_MECHANISM_ROUNDS.length} named on the first call.`
          : pick !== null && round
            ? missed
              ? `Time ran out — the signature is ${round.key}'s.`
              : pick === round.key
                ? `✓ The mechanism. The signature is ${round.key}'s.`
                : `✗ Not this mode. The signature is ${round.key}'s.`
            : ""}
      </p>
      {done ? (
        <p>
          <strong>The signatures are matched:</strong> {firstTry} of{" "}
          {C1_MECHANISM_ROUNDS.length} named on the first call. Lesson 2&apos;s
          teaching — the three modes and their weighting — stands in the class
          deck&apos;s Lesson 2 section below.
        </p>
      ) : round ? (
        <>
          <p>
            <strong>
              Signature {idx + 1} of {C1_MECHANISM_ROUNDS.length}:
            </strong>{" "}
            {round.signature}
          </p>
          {timed && pick === null ? (
            <p className="pill-note">Clock: {secondsLeft}s</p>
          ) : null}
          <div className="actions">
            {C1_MODES.map((m) => (
              <button
                key={m}
                type="button"
                className={pick === m ? "btn" : "btn alt"}
                aria-pressed={pick === m}
                disabled={pick !== null}
                onClick={() => choose(m)}
              >
                {m}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <div style={{ marginTop: 10 }}>
              <p>
                <strong>
                  {missed
                    ? "Time ran out — "
                    : pick === round.key
                      ? "✓ The mechanism. "
                      : "✗ Not this mode. "}
                </strong>
                The signature is {round.key}&apos;s.
              </p>
              <p style={{ marginTop: 6 }}>{round.why}</p>
              <p style={{ marginTop: 10 }}>
                <button type="button" className="btn" onClick={next}>
                  Next signature →
                </button>
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </article>
  );
}

function FindTheIndicator() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const round = C1_INDICATOR_ROUNDS[idx];
  const done = idx >= C1_INDICATOR_ROUNDS.length;

  function choose(i: number) {
    if (pick !== null) return;
    setPick(i);
    if (i === round.keyIndex) setFirstTry((c) => c + 1);
  }

  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>Find the Indicator — Lesson 5</h3>
      <p>
        The hook names photograph sets — which frame is thirty seconds from
        flashover. No photography for this class stands supplied, so the frames
        seat as the lessons&apos; own written frames; the read is the same read:
        separate Lesson 5&apos;s approach set from Lesson 6&apos;s pattern and
        Lesson 7&apos;s starving signs.
      </p>
      <p role="status" className="sr-only">
        {done
          ? `The frames are read: ${firstTry} of ${C1_INDICATOR_ROUNDS.length} called on the first try.`
          : pick !== null && round
            ? pick === round.keyIndex
              ? `✓ That frame. Frame ${String.fromCharCode(65 + round.keyIndex)} is the one thirty seconds out.`
              : `✗ Not that frame. Frame ${String.fromCharCode(65 + round.keyIndex)} is the one thirty seconds out.`
            : ""}
      </p>
      {done ? (
        <p>
          <strong>The frames are read:</strong> {firstTry} of{" "}
          {C1_INDICATOR_ROUNDS.length} called on the first try. Flashover is
          beaten on the clock, not in the moment — Lesson 5&apos;s doctrine.
        </p>
      ) : round ? (
        <>
          <p>
            <strong>
              Set {idx + 1} of {C1_INDICATOR_ROUNDS.length}:
            </strong>{" "}
            which frame is thirty seconds from flashover?
          </p>
          <div style={{ display: "grid", gap: 10 }}>
            {round.frames.map((f, i) => (
              <button
                key={i}
                type="button"
                className={pick === i ? "btn" : "btn alt"}
                aria-pressed={pick === i}
                style={{ textAlign: "left", whiteSpace: "normal" }}
                disabled={pick !== null}
                onClick={() => choose(i)}
              >
                Frame {String.fromCharCode(65 + i)} — {f}
                {pick !== null && i === round.keyIndex ? " ✓" : ""}
                {pick === i && i !== round.keyIndex ? " — your call" : ""}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <div style={{ marginTop: 10 }}>
              <p>
                <strong>
                  {pick === round.keyIndex
                    ? "✓ That frame. "
                    : "✗ Not that frame. "}
                </strong>
                Frame {String.fromCharCode(65 + round.keyIndex)} is the one
                thirty seconds out.
              </p>
              <p style={{ marginTop: 6 }}>{round.why}</p>
              <p style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setIdx((v) => v + 1);
                    setPick(null);
                  }}
                >
                  Next set →
                </button>
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </article>
  );
}

function TheIndicatorSet() {
  const [chosen, setChosen] = useState<Record<number, boolean>>({});
  const [verdict, setVerdict] = useState<string | null>(null);

  function score() {
    const pickedIdx = C1_INDICATOR_SET_SIGNS.map((s, i) => (chosen[i] ? i : -1)).filter(
      (i) => i >= 0,
    );
    const patternIdx = C1_INDICATOR_SET_SIGNS.map((s, i) =>
      s.inPattern ? i : -1,
    ).filter((i) => i >= 0);
    const intruders = pickedIdx.filter((i) => !C1_INDICATOR_SET_SIGNS[i].inPattern);
    const missing = patternIdx.filter((i) => !chosen[i]);
    if (intruders.length > 0) {
      setVerdict(
        `Pattern broken: ${intruders
          .map((i) => `“${C1_INDICATOR_SET_SIGNS[i].sign}”`)
          .join(" · ")} convict a different event — ${intruders
          .map((i) =>
            C1_INDICATOR_SET_SIGNS[i].sign.includes("layer overhead")
              ? "rollover is flashover's approach (Lesson 5)"
              : C1_INDICATOR_SET_SIGNS[i].sign.includes("neutral plane")
                ? "a high plane is the organized compartment (Lesson 3)"
                : "easing smoke is Lesson 7's starving read",
          )
          .join("; ")}. No single sign convicts; a foreign sign in the set misnames the room.`,
      );
    } else if (missing.length === patternIdx.length) {
      setVerdict(
        "No pattern built yet — the set is read together: all four signs, or the read is partial by its own name.",
      );
    } else if (missing.length > 0) {
      setVerdict(
        `A partial read: ${patternIdx.length - missing.length} of the pattern's four signs. Missing: ${missing
          .map((i) => `“${C1_INDICATOR_SET_SIGNS[i].sign}”`)
          .join(" · ")}. Partial sets score as partial reads — the pattern is the read.`,
      );
    } else {
      setVerdict(
        "The pattern whole: smoke under pressure, pulsing · smoke-stained, rattling windows · little or no visible flame for the heat showing · air drawing inward at an opening. That is Lesson 6's set — and the defense is positional: recognize it from outside, control the air the room gets, never stand in its exhaust path.",
      );
    }
  }

  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>The Indicator Set — Lesson 6</h3>
      <p>
        Build the backdraft pattern from the sign cards. Partial sets score as
        partial reads; a sign from a neighboring lesson breaks the pattern —
        because on the fireground it misnames the room.
      </p>
      <div style={{ display: "grid", gap: 8 }}>
        {C1_INDICATOR_SET_SIGNS.map((s, i) => (
          <label key={s.sign} style={{ cursor: "pointer", display: "block" }}>
            <input
              type="checkbox"
              checked={!!chosen[i]}
              onChange={() => {
                setChosen((c) => ({ ...c, [i]: !c[i] }));
                setVerdict(null);
              }}
            />{" "}
            {s.sign}
          </label>
        ))}
      </div>
      <p style={{ marginTop: 12 }}>
        <button type="button" className="btn" onClick={score}>
          Read the pattern
        </button>
      </p>
      <p role="status" className="sr-only">
        {verdict ?? ""}
      </p>
      {verdict ? (
        <p style={{ marginTop: 8 }}>
          {verdict}
        </p>
      ) : null}
    </article>
  );
}

function StarvingOrDying() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<C1StarvingCall | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(C1_STARVING_SECONDS);
  const [firstCall, setFirstCall] = useState(0);
  const round = C1_STARVING_ROUNDS[idx];
  const done = idx >= C1_STARVING_ROUNDS.length;

  useEffect(() => {
    if (done || pick !== null) return;
    const t = setTimeout(() => {
      if (secondsLeft <= 1) {
        setTimedOut(true);
        setPick(round.key === "dying" ? "starving" : "dying");
      } else {
        setSecondsLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [done, pick, secondsLeft, round]);

  function choose(call: C1StarvingCall) {
    if (pick !== null) return;
    setPick(call);
    if (call === round.key) setFirstCall((c) => c + 1);
  }

  const CALLS: { id: C1StarvingCall; label: string }[] = [
    { id: "starving", label: "Starving — ventilation-limited" },
    { id: "dying", label: "Dying — going out on its own" },
    { id: "neither", label: "Neither — freely burning" },
  ];

  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>Starving or Dying — Lesson 7</h3>
      <p>
        The diminishing-smoke judgment, against the clock of a size-up:{" "}
        {C1_STARVING_SECONDS} seconds a scene, because that is the time a size-up
        gets. The rookie instinct is the trap this game exists to break.
      </p>
      <p role="status" className="sr-only">
        {done
          ? `The size-ups are called: ${firstCall} of ${C1_STARVING_ROUNDS.length} right inside the clock.`
          : pick !== null && round
            ? timedOut
              ? "The clock ran out — a size-up call not made is a call made by default."
              : pick === round.key
                ? "✓ The read."
                : "✗ Not this read."
            : ""}
      </p>
      {done ? (
        <p>
          <strong>The size-ups are called:</strong> {firstCall} of{" "}
          {C1_STARVING_ROUNDS.length} right inside the clock. Lesson 7&apos;s
          operational heart stands: in a ventilation-limited fire, every opening
          is an intervention.
        </p>
      ) : round ? (
        <>
          <p>
            <strong>
              Scene {idx + 1} of {C1_STARVING_ROUNDS.length}:
            </strong>{" "}
            {round.scene}
          </p>
          {pick === null ? (
            <p className="pill-note">Size-up clock: {secondsLeft}s</p>
          ) : null}
          <div className="actions">
            {CALLS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={pick === c.id ? "btn" : "btn alt"}
                aria-pressed={pick === c.id}
                disabled={pick !== null}
                onClick={() => choose(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <div style={{ marginTop: 10 }}>
              <p>
                <strong>
                  {timedOut
                    ? "The clock ran out — a size-up call not made is a call made by default. "
                    : pick === round.key
                      ? "✓ The read. "
                      : "✗ Not this read. "}
                </strong>
                {round.why}
              </p>
              <p style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setIdx((v) => v + 1);
                    setPick(null);
                    setTimedOut(false);
                    setSecondsLeft(C1_STARVING_SECONDS);
                  }}
                >
                  Next scene →
                </button>
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </article>
  );
}
