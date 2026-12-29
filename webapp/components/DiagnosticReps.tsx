"use client";

/**
 * The Rep Loop surface (Stage 1, Build 5) — the package §4 cycle:
 * five timed questions against the weakest domain → the splits shown
 * → ONE tip matched to the splits → the break-down step (the found
 * section unpacked) → the next set, harder. Set-over-set progress
 * (median time on correct answers, always paired with accuracy)
 * lives on this device, per the house device-state pattern.
 *
 * Sets are served and graded by /api/diagnostic/reps; no answer key
 * reaches this browser before a set is submitted.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";
import type { RouteKind, Tip } from "@/lib/diagnostic";

interface SetPayload {
  sessionId: string;
  setNumber: number;
  domain: string | null;
  budgetSecPerQ: number;
  routeEdition?: 2021 | 2024;
  orientationCompletedAt: string | null;
  questions: PublicQuestion[];
}
interface SetResult {
  results: {
    itemId: string;
    correct: boolean;
    chosen: number | null;
    correctIndex: number;
    explanation: string;
    citation: string | null;
    timeSec: number;
  }[];
  signals: {
    correct: number;
    total: number;
    medianTimeSec: number;
    medianTimeCorrectSec: number | null;
  };
  tip: Tip | null;
  contentSignal: boolean;
  breakDown: {
    itemId: string;
    stem: string;
    explanation: string;
    citation: string | null;
    correctIndex: number;
    options: string[];
  } | null;
}
interface SetHistory {
  setNumber: number;
  correct: number;
  total: number;
  /** §7's statistic: median time on correct answers (audit F-07);
   *  null when the set had no correct answers. */
  medianTimeSec: number | null;
}

const ROUTE_OPTIONS: { key: RouteKind; label: string }[] = [
  { key: "recall", label: "From memory" },
  { key: "index", label: "Index" },
  { key: "chapter-map", label: "Chapter map" },
  { key: "table", label: "Went to the table" },
  { key: "dc-find", label: "On-screen find" },
  { key: "guess", label: "Guessed" },
];

const LS_KEY = "pd_diag_reps_v1";

export default function DiagnosticReps() {
  const [payload, setPayload] = useState<SetPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, { answerIndex: number | null; route: RouteKind | null; bookChosen: "IFC" | "IBC" | null; footnoteChecked: boolean | null; flagged: boolean }>>({});
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<SetResult | null>(null);
  const [history, setHistory] = useState<SetHistory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const times = useRef<Record<string, number>>({});
  /* Mount-time seed via a state initializer (minted once), carried
   * mutably by the ref thereafter — no impure call during render. */
  const [mountNow] = useState(() => Date.now());
  const visibleSince = useRef<number>(mountNow);

  const loadSet = useCallback(async (n: number) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/diagnostic/reps?set=${n}`);
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? "Could not load the set.");
      }
      const p = (await res.json()) as SetPayload;
      setPayload(p);
      setAnswers({});
      times.current = {};
      setIdx(0);
      setResult(null);
      visibleSince.current = Date.now();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the set.");
    } finally {
      setBusy(false);
    }
  }, []);

  // Panel cure P-04: ONE mount pass — hydrate the stored history
  // FIRST, derive the next set from it, and only then load. The old
  // two-effect shape computed the next set from the component's
  // initial (empty) history before localStorage hydrated, so every
  // fresh visit re-served Set 1 and its re-grade overwrote the
  // stored Set 1 entry.
  const booted = useRef(false);
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    let stored: SetHistory[] = [];
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { history?: SetHistory[] };
        if (Array.isArray(parsed.history)) stored = parsed.history;
      }
    } catch {}
    setHistory(stored);
    const nextSet = stored.reduce((m, h) => Math.max(m, h.setNumber), 0) + 1;
    void loadSet(nextSet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const questions = payload?.questions ?? [];
  const current = questions[idx];
  const cur = current
    ? answers[current.id] ?? { answerIndex: null, route: null, bookChosen: null, footnoteChecked: null, flagged: false }
    : null;

  const bankTime = useCallback(() => {
    if (!current) return;
    const dwell = (Date.now() - visibleSince.current) / 1000;
    times.current[current.id] = (times.current[current.id] ?? 0) + dwell;
    visibleSince.current = Date.now();
  }, [current]);

  async function submitSet() {
    if (!payload) return;
    bankTime();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/diagnostic/reps", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: payload.sessionId,
          setNumber: payload.setNumber,
          domain: payload.domain,
          answers: questions.map((q) => {
            const a = answers[q.id] ?? { answerIndex: null, route: null, bookChosen: null, footnoteChecked: null, flagged: false };
            return {
              itemId: q.id,
              answerIndex: a.answerIndex,
              timeSec: Math.round(times.current[q.id] ?? 0),
              route: a.route,
              bookChosen: a.bookChosen,
              footnoteChecked: a.footnoteChecked,
              flagged: a.flagged,
            };
          }),
        }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(j.error ?? "Could not grade the set.");
      }
      const r = (await res.json()) as SetResult;
      setResult(r);
      const entry: SetHistory = {
        setNumber: payload.setNumber,
        correct: r.signals.correct,
        total: r.signals.total,
        medianTimeSec: r.signals.medianTimeCorrectSec,
      };
      const next = [...history.filter((h) => h.setNumber !== entry.setNumber), entry];
      setHistory(next);
      try {
        localStorage.setItem(LS_KEY, JSON.stringify({ history: next }));
      } catch {}
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not grade the set.");
    } finally {
      setBusy(false);
    }
  }

  if (error && !payload) {
    return (
      <div className="card">
        <h2>Stacked reps</h2>
        <p role="alert">{error}</p>
      </div>
    );
  }
  if (!payload || !current || !cur) return <p role="status">Loading your set…</p>;

  if (result) {
    return (
      <div className="card">
        <h2>Set {payload.setNumber} — the splits</h2>
        <p>
          {result.signals.correct} of {result.signals.total} correct
          {result.signals.medianTimeCorrectSec !== null ? (
            <>
              {" "}
              · median time {Math.round(result.signals.medianTimeCorrectSec)}s on the ones
              answered right
            </>
          ) : null}{" "}
          · median {Math.round(result.signals.medianTimeSec)}s across all five, against
          your {payload.budgetSecPerQ}s per-question budget.
        </p>
        <p>
          Routes, books, and footnote checks in this review are your own per-item
          reports, recorded as you worked — self-reports, labeled as such. Times are
          measured by the runner.
        </p>
        <ul>
          {result.results.map((r, i) => {
            const q = questions.find((x) => x.id === r.itemId);
            return (
              <li key={r.itemId}>
                Q{i + 1} — {r.correct ? "Correct" : "Missed"} in {Math.round(r.timeSec)}s.{" "}
                {q ? q.stem.slice(0, 90) : ""}… <em>{r.citation ?? ""}</em>
              </li>
            );
          })}
        </ul>
        {result.breakDown ? (
          <>
            <h3>Break it down — the find, unpacked</h3>
            <p>{result.breakDown.stem}</p>
            <p>
              <strong>
                Answer: {String.fromCharCode(65 + displayIndexOf(displayPermutation(`reps:${result.breakDown.itemId}`, result.breakDown.options.length), result.breakDown.correctIndex))}.{" "}
                {result.breakDown.options[result.breakDown.correctIndex]}
              </strong>
            </p>
            <p>{remapOptionLetters(result.breakDown.explanation, displayPermutation(`reps:${result.breakDown.itemId}`, result.breakDown.options.length))}</p>
            <p>
              <em>{result.breakDown.citation ?? ""}</em> — open it there: what the section
              requires, the condition or exception that shapes it, and what changes if the
              condition changes. That unpacking is the rep — the find alone is half of it.
            </p>
          </>
        ) : null}
        {result.contentSignal ? (
          <>
            <h3>The honest read: this is content, not navigation</h3>
            <p>
              Half or more of this set was missed from memory. No navigation tip fixes a
              knowledge gap — work the study route for this domain, then come back and let
              the loop measure the lookups again.
            </p>
          </>
        ) : result.tip ? (
          <>
            <h3>One tip, matched to your splits: {result.tip.name}</h3>
            <p>{result.tip.body}</p>
            <p>
              <em>It fixes: {result.tip.fixes}.</em>
            </p>
          </>
        ) : null}
        {history.length > 1 ? (
          <p>
            Set over set (median time on correct answers):{" "}
            {history
              .map(
                (h) =>
                  `Set ${h.setNumber}: ${h.correct}/${h.total} · ${
                    h.medianTimeSec !== null ? `median ${Math.round(h.medianTimeSec)}s` : "no correct answers to time"
                  }`,
              )
              .join(" → ")}
          </p>
        ) : null}
        <button type="button" onClick={() => void loadSet(payload.setNumber + 1)} disabled={busy} aria-busy={busy}>
          Next set — same domain, harder lookups
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      {payload.orientationCompletedAt === null ? (
        <p>
          <strong>Early Training comes first in the sprint</strong> — you have not marked
          it complete yet. The reps still run, but the book craft is what makes them
          pay:{" "}
          <a href={payload.routeEdition === 2024 ? "/diagnostic/orientation-2024" : "/diagnostic/orientation"}>
            work Early Training
          </a>{" "}
          and stamp it there when you are done.
        </p>
      ) : null}
      <p>
        Set {payload.setNumber} · {payload.domain ?? "All domains"} · Question {idx + 1} of{" "}
        {questions.length}
      </p>
      <h2>{current.stem}</h2>
      <div className="opts">
        {displayPermutation(`reps:${current.id}`, current.options.length).map((i, di) => (
          <button
            key={di}
            type="button"
            className="optbtn"
            aria-pressed={cur.answerIndex === i}
            onClick={() =>
              setAnswers((prev) => ({
                ...prev,
                [current.id]: { ...cur, answerIndex: i },
              }))
            }
          >
            {String.fromCharCode(65 + di)}. {current.options[i]}
          </button>
        ))}
      </div>
      {cur.answerIndex !== null ? (
        <div>
          <span>How did you get there? </span>
          {ROUTE_OPTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              aria-pressed={cur.route === r.key}
              onClick={() =>
                setAnswers((prev) => ({ ...prev, [current.id]: { ...cur, route: r.key } }))
              }
            >
              {r.label}
            </button>
          ))}
          {cur.route !== null && cur.route !== "recall" && cur.route !== "guess" ? (
            <div>
              <span>First book I opened: </span>
              {(["IFC", "IBC"] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={cur.bookChosen === b}
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [current.id]: { ...cur, bookChosen: b },
                    }))
                  }
                >
                  {b}
                </button>
              ))}
              {cur.route === "table" ? (
                <div>
                  <span>Did you read the table&apos;s footnotes first? </span>
                  {([true, false] as const).map((v) => (
                    <button
                      key={String(v)}
                      type="button"
                      aria-pressed={cur.footnoteChecked === v}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [current.id]: { ...cur, footnoteChecked: v },
                        }))
                      }
                    >
                      {v ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
      <div>
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => {
            bankTime();
            setIdx(idx - 1);
          }}
        >
          Back
        </button>
        {idx < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              bankTime();
              setIdx(idx + 1);
            }}
          >
            Next
          </button>
        ) : (
          <><button type="button" onClick={() => void submitSet()} disabled={busy} aria-busy={busy}>
            {busy ? "Grading…" : "Finish the set — show me the splits"}
          </button><span role="status" className="sr-only">{busy ? "Grading…" : ""}</span></>
        )}
      </div>
      <p role="alert" style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
    </div>
  );
}
