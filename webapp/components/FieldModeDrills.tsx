"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import type { PublicDrill } from "@/lib/fieldmode";

/**
 * The Field Mode lookup-drill runner (Run #5, Oct 27, 2026).
 *
 * A drill trains BOOK BEHAVIOUR under a clock: a field situation
 * lands, the clock starts, and the trainee picks the first move —
 * which book, which layer, which number. NO ANSWER KEY EVER
 * REACHES THIS COMPONENT: the props carry PublicDrills only, and
 * grading happens server-side at /api/field-mode/grade, which
 * returns the verdict, the why, and the link-outs after the pick.
 * The clock is the trainee's own — it measures the lookup the way
 * the Diagnostic measures pace: against the drill's target and
 * against the trainee's own earlier drills, never against anyone
 * else, and never as a prediction of anything.
 */

interface GradeResponse {
  correct: boolean;
  why: string;
  targetSeconds: number;
  stop: { topic: string; baseCite: string; waCite: string };
  baseLink:
    | { kind: "link"; url: string; label: string }
    | { kind: "text"; label: string; reason: string };
  deltaUrl: string;
}

interface Answered {
  drill: PublicDrill;
  choice: number;
  seconds: number;
  grade: GradeResponse;
}

export default function FieldModeDrills({
  stateId,
  drills,
}: {
  stateId: string;
  drills: PublicDrill[];
}) {
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [current, setCurrent] = useState<Answered | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedAt = useRef<number>(0);

  const drill = drills[index];
  const done = index >= drills.length;

  useEffect(() => {
    // The clock starts when the first situation lands on screen. On
    // later drills the Next button restarts it (and clears the verdict
    // and error) in the click itself — the event that causes the change.
    startedAt.current = performance.now();
  }, []);

  async function answer(choice: number) {
    if (!drill || current || busy) return;
    setBusy(true);
    const seconds = Math.max(
      0,
      Math.round((performance.now() - startedAt.current) / 1000),
    );
    try {
      const res = await fetch("/api/field-mode/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state: stateId, drillId: drill.id, choice }),
      });
      const data = (await res.json()) as {
        grade?: GradeResponse;
        error?: string;
      };
      if (!res.ok || !data.grade) {
        setError(data.error ?? "That drill could not be graded just now.");
        return;
      }
      const record: Answered = { drill, choice, seconds, grade: data.grade };
      setCurrent(record);
      setAnswered((prev) => [...prev, record]);
    } catch {
      setError("That drill could not be graded just now.");
    } finally {
      setBusy(false);
    }
  }

  function handleChoice(e: ReactMouseEvent<HTMLButtonElement>) {
    void answer(Number(e.currentTarget.dataset.choice));
  }

  if (done) {
    const correct = answered.filter((a) => a.grade.correct).length;
    const times = answered.map((a) => a.seconds).sort((a, b) => a - b);
    const median =
      times.length === 0
        ? null
        : times.length % 2 === 1
          ? times[(times.length - 1) / 2]
          : Math.round((times[times.length / 2 - 1] + times[times.length / 2]) / 2);
    return (
      <div className="card">
        <h3>The set, closed</h3>
        <p>
          {correct} of {answered.length} first moves were the right book behaviour
          {median !== null ? (
            <>
              {" "}
              — median lookup {median}s against targets of{" "}
              {answered.map((a) => a.grade.targetSeconds).join(" / ")}s
            </>
          ) : null}
          . The misses are the map: each one above names the stop it trains, and the
          overlay&rsquo;s delta map is one scroll up.
        </p>
        <p>
          Run it again any time. The drills measure how you find the section — the
          section itself is always one link out, in the publisher&rsquo;s and the
          state&rsquo;s own readers.
        </p>
      </div>
    );
  }

  if (!drill) return null;

  return (
    <div className="card">
      <h3>
        Lookup drill {index + 1} of {drills.length} — §{drill.section}
      </h3>
      <p>{drill.scenario}</p>
      <p>
        <strong>{drill.prompt}</strong>{" "}
        <span className="cite">Target: {drill.targetSeconds}s — the clock is running.</span>
      </p>
      <div>
        {drill.options.map((option, i) => (
          <p key={i}>
            <button
              type="button"
              disabled={busy || current !== null}
              data-choice={i}
              onClick={handleChoice}
            >
              {option}
            </button>
          </p>
        ))}
      </div>
      {error && <p className="cite">{error}</p>}
      {current && (
        <div>
          <p>
            <strong>{current.grade.correct ? "Right first move." : "Not the first move."}</strong>{" "}
            Your lookup: {current.seconds}s (target {current.grade.targetSeconds}s).
          </p>
          <p>{current.grade.why}</p>
          <p className="cite">
            The stop this trains: {current.grade.stop.topic} — {current.grade.stop.baseCite} ·{" "}
            {current.grade.stop.waCite}. Read it in the books:{" "}
            {current.grade.baseLink.kind === "link" ? (
              <a href={current.grade.baseLink.url} target="_blank" rel="noreferrer">
                {current.grade.baseLink.label}
              </a>
            ) : (
              <>{current.grade.baseLink.label} (text only here — the Desk links only where it has verified the construction)</>
            )}{" "}
            ·{" "}
            <a href={current.grade.deltaUrl} target="_blank" rel="noreferrer">
              the state&rsquo;s amendment chapter
            </a>
            .
          </p>
          <p>
            <button
              type="button"
              onClick={() => {
                // The next situation starts clean: the previous verdict
                // and error clear and the clock restarts here, in the
                // event itself, rather than in an effect after the fact.
                setCurrent(null);
                setError(null);
                startedAt.current = performance.now();
                setIndex((i) => i + 1);
              }}
            >
              {index + 1 >= drills.length ? "Close the set" : "Next drill"}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
