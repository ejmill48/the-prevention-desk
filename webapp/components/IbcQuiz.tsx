"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import { CitationLinks, CodebookNote, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import { remapOptionLetters } from "@/lib/option-permutation";

/**
 * IBC Module run surface (Phase 3, Oct 21, 2026): section quizzes and
 * module tests. Presentation order (questions + options) is shuffled in
 * the browser per run; picks are recorded in the bank's original option
 * index space and graded SERVER-side by /api/ibc/grade — no answer key
 * ever ships with this component. Feedback per item is the bank
 * rationale + citation + companion section pointer (brief §3.4).
 */

interface ReviewItem {
  questionId: string;
  chosen: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
  citation: string | null;
  book: string;
  chapter: number;
  pointer: string;
}

interface GradeResponse {
  total: number;
  correct: number;
  pct: number;
  chapters: { chapter: number; total: number; correct: number; pct: number }[];
  review: ReviewItem[];
}

interface View {
  q: PublicQuestion;
  /** perm[displayIndex] = original option index */
  perm: number[];
}

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function IbcQuiz(props: {
  cert: "fi1" | "fi2";
  kind: "quiz" | "test";
  sectionId?: string;
  title: string;
  questions: PublicQuestion[];
  timeLimitSec?: number | null;
}) {
  const { cert, kind, sectionId, title, questions, timeLimitSec } = props;
  const [round, setRound] = useState(0);
  const views = useMemo<View[]>(
    () =>
      shuffled(questions).map((q) => ({
        q,
        perm: shuffled(q.options.map((_, i) => i)),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, round],
  );
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [result, setResult] = useState<GradeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(timeLimitSec ?? null);
  const submittedRef = useRef(false);

  const answered = Object.keys(picks).length;

  async function submit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/ibc/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cert,
          kind,
          sectionId: sectionId ?? null,
          answers: views.map((v) => ({
            questionId: v.q.id,
            chosen: picks[v.q.id] ?? null,
          })),
        }),
      });
      const data = (await res.json()) as GradeResponse & { error?: string };
      if (!res.ok) throw new Error(data.error ?? `Grading failed (${res.status}).`);
      setResult(data);
    } catch (e) {
      submittedRef.current = false;
      setError(e instanceof Error ? e.message : "Grading failed.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (secondsLeft == null || result) return;
    // Expiry is decided in the timer callback that reaches zero —
    // the same wall-clock instant the effect previously observed
    // secondsLeft hitting 0 and submitted from.
    const t = setTimeout(() => {
      if (secondsLeft <= 1) {
        setSecondsLeft(0);
        void submit();
      } else {
        setSecondsLeft(secondsLeft - 1);
      }
    }, secondsLeft <= 0 ? 0 : 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, result]);

  function retake() {
    submittedRef.current = false;
    setPicks({});
    setResult(null);
    setError(null);
    setSecondsLeft(timeLimitSec ?? null);
    setRound((r) => r + 1);
  }

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const mm = secondsLeft != null ? Math.floor(secondsLeft / 60) : 0;
  const ss = secondsLeft != null ? String(secondsLeft % 60).padStart(2, "0") : "";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <p className="cite" style={{ margin: 0 }}>
          {answered} of {questions.length} answered · every item labeled 2021 IBC
        </p>
        {secondsLeft != null && !result && (
          <p className="cite" style={{ margin: 0 }} aria-live="off">
            ⏱ {mm}:{ss} left
          </p>
        )}
      </div>

      {!result &&
        views.map((v, qi) => (
          <fieldset key={v.q.id} style={{ border: "1px solid #dce2e9", borderRadius: 10, padding: "14px 16px", margin: "14px 0" }}>
            <legend className="cite" style={{ padding: "0 6px" }}>
              {title} · {qi + 1} of {views.length} · {v.q.domain}
            </legend>
            <p style={{ margin: "4px 0 10px", fontWeight: 600 }}>{v.q.stem}</p>
            {v.perm.map((origIdx, di) => (
              <label key={di} style={{ display: "block", padding: "6px 8px", borderRadius: 6, cursor: "pointer" }}>
                <input
                  type="radio"
                  name={v.q.id}
                  checked={picks[v.q.id] === origIdx}
                  onChange={() => setPicks((p) => ({ ...p, [v.q.id]: origIdx }))}
                />{" "}
                {v.q.options[origIdx]}
              </label>
            ))}
          </fieldset>
        ))}

      {!result && (
        <>
          <p role="alert" style={error ? { color: "#b3271e" } : { margin: 0 }}>{error ?? ""}</p>
          <button type="button" className="btn" onClick={() => void submit()} disabled={busy} aria-busy={busy}>
            {busy ? "Grading…" : kind === "test" ? "Submit module test" : "Check my answers"}
          </button><span role="status" className="sr-only">{busy ? "Grading…" : ""}</span>
        </>
      )}

      {result && (
        <div>
          <div className="card" style={{ margin: "16px 0" }}>
            <span className="status">{kind === "test" ? "Module test" : "Section quiz"} · graded</span>
            <h3 style={{ margin: "8px 0 4px" }}>
              {result.correct} of {result.total} — {result.pct}%
            </h3>
            <p style={{ margin: 0 }}>
              Autopsy by IBC chapter:{" "}
              {result.chapters.map((c) => `Ch. ${c.chapter}: ${c.correct}/${c.total}`).join(" · ")}
            </p>
          </div>
          {/* D-3 (discoverability, passed at the seat Oct 25, 2026): the
              standing note anchors the family's head — before the first
              review block, as on the other wired surfaces. */}
          {result.review.some((r) => hasCodebookLinks(r.citation)) ? <CodebookNote landings={codebookLandings(result.review.map((r) => r.citation))} /> : null}
          {result.review.map((r, i) => {
            const q = byId.get(r.questionId);
            if (!q) return null;
            return (
              <div key={r.questionId} className="card" style={{ margin: "12px 0" }}>
                <p style={{ margin: "0 0 6px", fontWeight: 600 }}>
                  {r.correct ? "✓" : "✗"} {i + 1}. {q.stem}
                </p>
                <p style={{ margin: "0 0 4px" }}>
                  Your answer: {r.chosen != null ? q.options[r.chosen] : "(no answer)"}
                  {!r.correct && (
                    <>
                      {" "}· Correct: {q.options[r.correctIndex]}
                    </>
                  )}
                </p>
                <p style={{ margin: "0 0 4px" }}>{remapOptionLetters(r.explanation, views.find((v) => v.q.id === r.questionId)?.perm ?? q.options.map((_, i) => i))}</p>
                <p className="cite" style={{ margin: 0 }}>
                  {r.citation ? `${r.citation} · ` : ""}Book: {r.book} · Go deeper: {r.pointer}
                </p>
                {/* F3 (consumer panel, Oct 25, 2026): the chips ride their
                    own row beneath the citation line — inline, they welded
                    to the Study Companion pointer and read as its tail.
                    Same row treatment as the other wired surfaces. */}
                {r.citation ? <CitationLinks citation={r.citation} variant="row" accentCert={cert} familyHasLinks={result.review.some((x) => hasCodebookLinks(x.citation))} /> : null}
              </div>
            );
          })}
          <button type="button" className="btn alt" onClick={retake}>
            Run it again
          </button>
        </div>
      )}
    </div>
  );
}
