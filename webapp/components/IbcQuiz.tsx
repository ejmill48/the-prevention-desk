"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PublicQuestion } from "@/lib/types";
import { CitationLinks, CodebookNote, codebookLandings, hasCodebookLinks } from "@/components/CitationLinks";
import { ReviewDoors, whyLineOf } from "@/components/ReviewCarousel";

/**
 * IBC Module run surface (Phase 3, Oct 21, 2026): section quizzes and
 * module tests. Presentation order (questions + options) is shuffled in
 * the browser per run; picks are recorded in the bank's original option
 * index space and graded SERVER-side by /api/ibc/grade — no answer key
 * ever ships with this component. Feedback per item is the bank
 * rationale + citation + companion section pointer (brief §3.4).
 *
 * THE QUIZ FORM (Doors, Not Scrolls conform, Nov 12, 2026):
 * this face's shape is its own (permuted options, an optional
 * clock, the chapter read), so it conforms in its own skin,
 * not the shared QuizFlow: a door first (the clock starts at
 * the door, not at page load), one question at a time with
 * progress, and its standing graded face at the end, the
 * chapter autopsy now naming its strongest and thinnest
 * chapters. Shuffle, timer, payload, and grading are
 * byte-identical.
 *
 * THE RESULTS FORM (CD's Review Carousel addendum on Eric's
 * form ruling, Nov 12, 2026): the graded face's printed review
 * list is retired into the carousel species — the chapter
 * autopsy stands as the summary head, and behind its doors the
 * misses page one per card ("Review the misses") and the whole
 * run pages the same way ("The review — every answer,
 * worked"). Each card carries the stem, the member's answer
 * against the right one, and one line of why (a faithful
 * extraction of the item's rationale); the source check — the
 * full rationale byte-whole, the citation/book/pointer line,
 * and the citation links — rides the card's own expander,
 * never the card face. The family's codebook note keeps its
 * D-3 seat at the head, before the review doors, as on the
 * other wired surfaces.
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
  const [phase, setPhase] = useState<"door" | "run">("door");
  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const submittedRef = useRef(false);

  function start() {
    setSecondsLeft(timeLimitSec ?? null);
    setIdx(0);
    setPhase("run");
  }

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
    if (phase !== "run" || secondsLeft == null || result) return;
    if (secondsLeft <= 0) {
      void submit();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => (s == null ? s : s - 1)), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, result, phase]);

  function retake() {
    submittedRef.current = false;
    setPicks({});
    setResult(null);
    setError(null);
    setSecondsLeft(timeLimitSec ?? null);
    setIdx(0);
    setPhase("run");
    setRound((r) => r + 1);
  }

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const mm = secondsLeft != null ? Math.floor(secondsLeft / 60) : 0;
  const ss = secondsLeft != null ? String(secondsLeft % 60).padStart(2, "0") : "";
  const chapterScored = result?.chapters.filter((c) => c.total > 0) ?? [];
  const chapterTop = chapterScored.length ? Math.max(...chapterScored.map((c) => c.pct)) : 0;
  const chapterStrong = chapterScored.filter((c) => c.pct === chapterTop && c.correct > 0);
  const chapterMissed = chapterScored.filter((c) => c.correct < c.total);
  const chapterLow = chapterMissed.length ? Math.min(...chapterMissed.map((c) => c.pct)) : null;
  const chapterThin = chapterLow == null ? [] : chapterMissed.filter((c) => c.pct === chapterLow);
  const view = views[idx];
  const lastQ = idx === views.length - 1;

  return (
    <div>
      {(phase === "run" || result) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <p className="cite" style={{ margin: 0 }}>
            {answered} of {questions.length} answered · every item labeled 2021 IBC
          </p>
          {secondsLeft != null && !result && (
            <p className="cite" style={{ margin: 0 }} aria-live="polite">
              ⏱ {mm}:{ss} left
            </p>
          )}
        </div>
      )}

      {phase === "door" && !result && (
        <div className="card" style={{ margin: "16px 0" }}>
          <span className="status">{kind === "test" ? "Module test" : "Section quiz"}</span>
          <p style={{ margin: "8px 0 0" }}>
            {title} — {questions.length} questions, one at a time.
            {timeLimitSec != null
              ? ` On the clock once you start: ${Math.floor(timeLimitSec / 60)}:${String(timeLimitSec % 60).padStart(2, "0")}.`
              : ""}
          </p>
          <p style={{ margin: "12px 0 0" }}>
            <button type="button" className="btn" onClick={start}>
              Start
            </button>
          </p>
        </div>
      )}

      {phase === "run" && !result && view && (
        <>
          <p className="cite" style={{ margin: "12px 0 0" }}>
            Question {idx + 1} of {views.length}
          </p>
          <div
            role="progressbar"
            aria-label="Questions answered"
            aria-valuenow={answered}
            aria-valuemin={0}
            aria-valuemax={views.length}
            style={{ marginTop: 8, display: "flex", gap: 4 }}
          >
            {views.map((sv, i) => (
              <span
                key={sv.q.id}
                style={{
                  height: 6,
                  flex: 1,
                  borderRadius: 3,
                  background:
                    picks[sv.q.id] !== undefined
                      ? "var(--ember, #c8501e)"
                      : i === idx
                        ? "var(--slate, #68707a)"
                        : "var(--line)",
                }}
              />
            ))}
          </div>
          <fieldset style={{ border: "1px solid #dce2e9", borderRadius: 10, padding: "14px 16px", margin: "14px 0" }}>
            <legend className="cite" style={{ padding: "0 6px" }}>
              {title} · {idx + 1} of {views.length} · {view.q.domain}
            </legend>
            <p style={{ margin: "4px 0 10px", fontWeight: 600 }}>{view.q.stem}</p>
            {view.perm.map((origIdx, di) => (
              <label key={di} style={{ display: "block", padding: "6px 8px", borderRadius: 6, cursor: "pointer" }}>
                <input
                  type="radio"
                  name={view.q.id}
                  checked={picks[view.q.id] === origIdx}
                  onChange={() => setPicks((p) => ({ ...p, [view.q.id]: origIdx }))}
                />{" "}
                {view.q.options[origIdx]}
              </label>
            ))}
          </fieldset>
          {error && <p role="alert" style={{ color: "#b3271e" }}>{error}</p>}
          <p style={{ margin: "14px 0 0" }}>
            <button type="button" className="btn alt" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0 || busy}>
              ← Back
            </button>{" "}
            {!lastQ && (
              <>
                <button type="button" className="btn alt" onClick={() => setIdx((i) => Math.min(views.length - 1, i + 1))} disabled={busy}>
                  Next question →
                </button>{" "}
              </>
            )}
            <button className="btn" onClick={() => void submit()} disabled={busy}>
              {busy ? "Grading…" : kind === "test" ? "Submit module test" : "Check my answers"}
            </button>
          </p>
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
            {chapterStrong.length > 0 && (
              <p style={{ margin: "6px 0 0" }}>
                <b>Strongest chapter:</b>{" "}
                {chapterStrong.map((c) => `Ch. ${c.chapter} — ${c.correct}/${c.total}`).join(" · ")}.
              </p>
            )}
            {chapterThin.length > 0 ? (
              <p style={{ margin: "4px 0 0" }}>
                <b>Thinnest chapter:</b>{" "}
                {chapterThin.map((c) => `Ch. ${c.chapter} — ${c.correct}/${c.total}`).join(" · ")}.
              </p>
            ) : (
              <p style={{ margin: "4px 0 0" }}>
                <b>Thinnest chapter:</b> none — every chapter held in full.
              </p>
            )}
          </div>
          {/* D-3 (discoverability, passed at the seat Oct 25, 2026): the
              standing note anchors the family's head — before the first
              review block, as on the other wired surfaces. */}
          {result.review.some((r) => hasCodebookLinks(r.citation)) ? <CodebookNote landings={codebookLandings(result.review.map((r) => r.citation))} /> : null}
          <ReviewDoors
            items={result.review}
            isMissed={(r) => !r.correct}
            renderCard={(r, i) => {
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
                  <p style={{ margin: 0 }}>{whyLineOf(r.explanation)}</p>
                </div>
              );
            }}
            renderSource={(r) => (
              <>
                <p style={{ margin: "0 0 4px" }}>{r.explanation}</p>
                <p className="cite" style={{ margin: 0 }}>
                  {r.citation ? `${r.citation} · ` : ""}Book: {r.book} · Go deeper: {r.pointer}
                </p>
                {/* F3 (consumer panel, Oct 25, 2026): the chips ride their
                    own row beneath the citation line — inline, they welded
                    to the Study Companion pointer and read as its tail.
                    Same row treatment as the other wired surfaces. */}
                {r.citation ? <CitationLinks citation={r.citation} variant="row" accentCert={cert} familyHasLinks={result.review.some((x) => hasCodebookLinks(x.citation))} /> : null}
              </>
            )}
          />
          <button className="btn alt" onClick={retake}>
            Run it again
          </button>
        </div>
      )}
    </div>
  );
}
