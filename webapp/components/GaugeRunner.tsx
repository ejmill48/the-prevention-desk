"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import BuyButton from "@/components/BuyButton";
import type { GaugeResult } from "@/lib/gauge";
import { basisLine } from "@/lib/diagnostic";
import {
  clearGaugeRunState,
  readGaugeRunState,
  registerP1Defect,
  saveGaugeRunState,
} from "@/lib/run-resume";
import type { CertSlug, Product, PublicQuestion } from "@/lib/types";

/**
 * The Gauge runner (The Gauge, adopted Oct 29, 2026). Fifty timed
 * questions from the track's live bank at the Desk's diagnostic
 * pace — two minutes a question, 100 minutes for the fifty — graded
 * on the server: no answer key ever reaches this component. The
 * result is the automated score report mapped to the exam's
 * domains, and the study map it prescribes: weakest domains first,
 * each with the door to the material that trains it. A measurement,
 * never a prediction of any exam result.
 */

function fmt(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function GaugeRunner({
  cert,
  certShort,
  completion,
  systemOwned,
}: {
  cert: CertSlug;
  certShort: string;
  /** The track's Gauge Owner Completion product (owner surfaces
   *  only — this face renders for Gauge holders). */
  completion: Product;
  systemOwned: boolean;
}) {
  const tokenKey = `pd_gauge_token_${cert}`;
  const [phase, setPhase] = useState<"intake" | "run" | "result" | "error">("intake");
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [budgetSec, setBudgetSec] = useState(6000);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<GaugeResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  /** Annex #11 (Nov 1, 2026): the resume / interruption notice the
   *  run phase states plainly — a resumed run says it resumed and
   *  that the clock kept running; a died run says it died and
   *  names its priority-1 defect. Never silent either way. */
  const [notice, setNotice] = useState<string | null>(null);
  const runStartedAt = useRef<number>(0);

  useEffect(() => {
    if (phase !== "run") return;
    const t = setInterval(() => setElapsed((Date.now() - runStartedAt.current) / 1000), 500);
    return () => clearInterval(t);
  }, [phase]);

  /* Annex #11 interruption survival: the run's answers, position,
   * and ORIGINAL start instant persist to this device as the run
   * progresses — a closed tab or a lost connection no longer takes
   * the attempt with it. */
  useEffect(() => {
    if (phase !== "run" || !token || runStartedAt.current <= 0) return;
    if (answers.length !== questions.length) return;
    saveGaugeRunState(localStorage, cert, {
      v: 1,
      token,
      answers,
      idx,
      startedAt: runStartedAt.current,
      savedAt: Date.now(),
    });
  }, [phase, token, answers, idx, cert, questions.length]);

  const start = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/gauge/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cert }),
      });
      if (!res.ok) throw new Error("start failed");
      const data = (await res.json()) as {
        token: string;
        questions: PublicQuestion[];
        budgetSec: number;
        resumed: boolean;
      };
      const priorToken = localStorage.getItem(tokenKey);
      localStorage.setItem(tokenKey, data.token);
      setToken(data.token);
      setQuestions(data.questions);
      setBudgetSec(data.budgetSec);
      setNotice(null);

      /* Annex #11 (Nov 1, 2026): interruption survival. The server
       * resumes the SAME session (same fifty); this device resumes
       * the run state kept for it — answered stays answered, and
       * the clock stays anchored to the run's original start: time
       * away counts; nothing pauses, resets, or extends. When the
       * session resumes but this device's kept state for it is gone
       * or unreadable, the attempt DIED on interruption: it is
       * registered as a named priority-1 defect, stated on this
       * face, and the run restarts on the same fifty — stated,
       * never silent. */
      const stored = readGaugeRunState(localStorage, cert);
      const resumable =
        stored.state &&
        stored.state.token === data.token &&
        stored.state.answers.length === data.questions.length
          ? stored.state
          : null;
      if (data.resumed && resumable) {
        setAnswers(resumable.answers);
        setIdx(Math.min(resumable.idx, data.questions.length - 1));
        runStartedAt.current = resumable.startedAt;
        setElapsed((Date.now() - resumable.startedAt) / 1000);
        const kept = resumable.answers.filter((a) => a !== null).length;
        setNotice(
          `Welcome back — this run picked up where it left off: ${kept} answered, kept as answered. ` +
            `The clock never paused: it runs from when this run started, and the time away counts against the pace.`,
        );
      } else {
        const diedHere =
          data.resumed &&
          (stored.corrupt ||
            (stored.state !== null && stored.state.token === data.token) ||
            priorToken === data.token);
        if (diedHere) {
          const defect = registerP1Defect(localStorage, {
            instrument: "gauge",
            cert,
            sessionRef: data.token,
            detected:
              "the session resumed on the server but this device's kept run state was missing or unreadable",
            answersLost: null,
            diedAt: new Date().toISOString(),
          });
          setNotice(
            `Your earlier run on this device couldn't be recovered — its kept answers are gone. ` +
              `That is logged as priority-1 defect ${defect.id}. This is the same fifty questions, ` +
              `restarted from the top with a fresh clock; nothing was quietly carried over.`,
          );
        }
        clearGaugeRunState(localStorage, cert);
        setAnswers(data.questions.map(() => null));
        setIdx(0);
        runStartedAt.current = Date.now();
        setElapsed(0);
      }
      setPhase("run");
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }, [cert, tokenKey]);

  const current = questions[idx];
  const answeredCount = answers.filter((a) => a !== null).length;

  async function finish() {
    if (!token) return;
    setBusy(true);
    try {
      const wire = questions
        .map((q, i) => ({ itemId: q.id, answerIndex: answers[i] }))
        .filter((a) => a.answerIndex !== null);
      const res = await fetch("/api/gauge/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, answers: wire, elapsedSec: elapsed }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = (await res.json()) as { result: GaugeResult };
      setResult(data.result);
      localStorage.removeItem(tokenKey);
      clearGaugeRunState(localStorage, cert);
      setPhase("result");
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }

  if (phase === "error") {
    return (
      <div className="card">
        <h2>The Gauge didn&apos;t load</h2>
        <p>
          Something on our side hiccuped. If you had a run going on this device, its answers are
          kept — start again and you will pick it back up.
        </p>
        <button type="button" className="btn" onClick={() => setPhase("intake")}>
          Back to the start
        </button>
      </div>
    );
  }

  if (phase === "intake") {
    return (
      <div className="card">
        <h2>Before you start</h2>
        <ul className="includes" style={{ marginLeft: 18 }}>
          <li>Fifty questions drawn from the live {certShort} bank, mixed across the exam&apos;s domains the way the bank itself is weighted.</li>
          <li>Drawn unseen-first: questions you have not met in practice come first — and part of every draw comes from a held-out reserve of questions practice never serves, so rehearsal alone cannot cover the fifty.</li>
          <li>Timed at the Desk&apos;s diagnostic pace — two minutes a question, 100 minutes for the fifty.</li>
          <li>Graded on the server after you finish: no answer key travels with the questions.</li>
          <li>Unanswered questions count as missed — the run you submit is the run that is measured.</li>
          <li>If this page closes or your connection drops mid-run, come back on this device and start again: your answers are kept and you resume the same fifty. The clock does not pause — it runs from your start, and time away counts.</li>
          <li>Your report maps every domain: where you stand, and the study map your own numbers prescribe.</li>
        </ul>
        <button type="button" className="btn" disabled={busy} onClick={() => void start()}>
          {busy ? "Setting up your fifty…" : "Start the Gauge"}
        </button>
      </div>
    );
  }

  if (phase === "run" && current) {
    const remaining = budgetSec - elapsed;
    return (
      <div className="card">
        {notice && (
          <p className="cite" role="status" style={{ marginBottom: 10 }}>
            {notice}
          </p>
        )}
        <p className="cite">
          Question {idx + 1} of {questions.length} · {current.domain} · {answeredCount} answered ·{" "}
          {remaining >= 0 ? `${fmt(remaining)} left of ${fmt(budgetSec)}` : `${fmt(-remaining)} past the ${fmt(budgetSec)} pace`}
        </p>
        <h2 style={{ marginTop: 8 }}>{current.stem}</h2>
        <div role="radiogroup" aria-label="Answer choices" className="opts">
          {current.options.map((opt, i) => (
            <p key={i}>
              <button
                type="button"
                className={`optbtn${answers[idx] === i ? " picked" : ""}`}
                aria-pressed={answers[idx] === i}
                onClick={() =>
                  setAnswers((prev) => prev.map((a, j) => (j === idx ? i : a)))
                }
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            </p>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn ghost"
            disabled={idx === 0}
            onClick={() => setIdx(idx - 1)}
          >
            ← Back
          </button>{" "}
          <button
            type="button"
            className="btn ghost"
            disabled={idx + 1 >= questions.length}
            onClick={() => setIdx(idx + 1)}
          >
            Next →
          </button>{" "}
          <button type="button" className="btn" disabled={busy} onClick={() => void finish()}>
            {busy ? "Grading…" : "Finish and see my report"}
          </button>{" "}
          <span className="cite">
            {questions.length - answeredCount > 0
              ? `${questions.length - answeredCount} unanswered — they grade as missed.`
              : "All fifty answered."}
          </span>
        </p>
      </div>
    );
  }

  if (phase === "result" && result) {
    const weakestRows = result.domains.filter((r) => result.weakest.includes(r.domain));
    return (
      <>
        <div className="card">
          <span className="status">Your Gauge report — {certShort}</span>
          <h2 style={{ marginTop: 8 }}>
            {result.correct} of {result.total} — {result.pct}%
          </h2>
          <p>
            {result.elapsedSec !== null && (
              <>
                Worked in <b>{fmt(result.elapsedSec)}</b> against the {fmt(result.budgetSec)} pace.{" "}
              </>
            )}
            This is where you stand today, domain by domain — a measurement of this run, not a
            prediction of any exam result.
          </p>
          {basisLine(result.basis) && (
            <p className="cite" style={{ marginTop: 8 }}>
              {basisLine(result.basis)}
            </p>
          )}
          <table className="gauge-table" style={{ width: "100%", marginTop: 12 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Domain</th>
                <th>Asked</th>
                <th>Right</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {result.domains.map((r) => (
                <tr key={r.domain}>
                  <td>{r.domain}</td>
                  <td style={{ textAlign: "center" }}>{r.asked}</td>
                  <td style={{ textAlign: "center" }}>{r.correct}</td>
                  <td style={{ textAlign: "center" }}>{r.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="cite" style={{ marginTop: 12 }}>
            The mix was drawn the way the live bank itself is weighted across the exam&apos;s
            domains — the proportions on this report are the draw&apos;s, printed as drawn.
          </p>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>Your study map — weakest first</h3>
          <p>
            Start where the marks are. These are the domains this run says to train first:
          </p>
          <ul className="includes" style={{ marginLeft: 18 }}>
            {weakestRows.map((r) => (
              <li key={r.domain}>
                <b>{r.domain}</b> — {r.correct} of {r.asked} ({r.pct}%)
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 8 }}>
            <Link href={`/cert/${cert}`} className="btn ghost">
              Open the {certShort} desk →
            </Link>{" "}
            <Link href={`/practice/${cert}/system`} className="btn ghost">
              The full Exam System →
            </Link>
          </p>
        </div>

        {systemOwned ? (
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Your Exam System is open</h3>
            <p>
              The full bank, full practice exams at your own pace, and per-domain scoring for {certShort} are already
              yours — the study map above is your route through them.
            </p>
            <p style={{ marginTop: 8 }}>
              <Link href={`/practice/${cert}/system`} className="btn">
                Open the Exam System →
              </Link>
            </p>
          </div>
        ) : (
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Complete it into the full Exam System</h3>
            <p>
              The Gauge was $29. Completing is <b>${completion.price}</b> — the two together are the Exam
              System&apos;s ${completion.list} shelf price exactly. Nothing is discounted; you paid for proof
              first, and the bank, the full practice exams at your own pace, and unlimited retakes open on this account.
            </p>
            <div style={{ marginTop: 12 }}>
              <BuyButton product={completion} />
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
