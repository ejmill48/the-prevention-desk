"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import JoinFreeBand from "@/components/JoinFreeBand";
import type { PublicQuestion } from "@/lib/types";
import { displayPermutation } from "@/lib/option-permutation";

/**
 * The 10-question mini-check runner (Idea Run #1, Oct 26, 2026).
 * Proof first, capture after — the email-wall doctrine: the visitor
 * runs all ten and sees the full result before any ask appears.
 *
 * The capture model mirrors Stage 1 at funnel scale: per item, the
 * answer plus confidence and route chips are chosen BEFORE moving on
 * (nothing reveals mid-run). No answer key ever reaches this
 * component — the start response carries PublicQuestions only, and
 * grading happens server-side at submit. The result is a pace
 * quadrant + median-on-correct + ONE matched tip. It is never called
 * a prediction, and no price appears anywhere on the surface.
 */

const TOKEN_KEY = "pd_mini_token_v1";

type Confidence = "sure" | "unsure" | "guess";
type Route = "recall" | "index" | "chapter-map" | "table" | "guess";

const CONFIDENCE_CHIPS: { v: Confidence; label: string }[] = [
  { v: "sure", label: "Sure" },
  { v: "unsure", label: "Unsure" },
  { v: "guess", label: "Guessing" },
];
const ROUTE_CHIPS: { v: Route; label: string }[] = [
  { v: "recall", label: "Knew it" },
  { v: "index", label: "Index" },
  { v: "chapter-map", label: "Chapter map" },
  { v: "table", label: "Table" },
  { v: "guess", label: "No lookup — took a shot" },
];

interface MiniResult {
  correct: number;
  total: number;
  quadrantLine: string;
  medianTimeCorrectSec: number | null;
  medianN: number;
  withinBudgetPct: number;
  budgetSecPerQ: number;
  mix: Record<string, number>;
  tip: { id: string; name: string; body: string } | null;
  contentSignal: boolean;
}

interface ItemState {
  answerIndex: number | null;
  confidence: Confidence | null;
  route: Route | null;
  timeSec: number;
}

function fmt(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function MiniDiagnostic() {
  const [phase, setPhase] = useState<"intake" | "run" | "result" | "error">("intake");
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [items, setItems] = useState<ItemState[]>([]);
  const [result, setResult] = useState<MiniResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [consent, setConsent] = useState(false);
  const [consentState, setConsentState] = useState<"idle" | "sent" | "counted">("idle");
  // Refs start at 0 and are stamped in start() before any read — a
  // Date.now() initializer is an unstable value under prerendering
  // (this page is gate-exempt and anonymous, so it prerenders).
  const shownAt = useRef<number>(0);
  const runStartedAt = useRef<number>(0);

  useEffect(() => {
    if (phase !== "run") return;
    const t = setInterval(() => setElapsed((Date.now() - runStartedAt.current) / 1000), 500);
    return () => clearInterval(t);
  }, [phase]);

  const start = useCallback(async () => {
    setBusy(true);
    try {
      const saved = localStorage.getItem(TOKEN_KEY);
      const res = await fetch("/api/diagnostic/mini/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved ? { token: saved } : {}),
      });
      if (!res.ok) throw new Error("start failed");
      const data = (await res.json()) as { token: string; questions: PublicQuestion[] };
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setQuestions(data.questions);
      setItems(data.questions.map(() => ({ answerIndex: null, confidence: null, route: null, timeSec: 0 })));
      setIdx(0);
      runStartedAt.current = Date.now();
      shownAt.current = Date.now();
      setElapsed(0);
      setPhase("run");
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }, []);

  const current = questions[idx];
  const state = items[idx];

  function patch(p: Partial<ItemState>) {
    setItems((prev) => prev.map((s, i) => (i === idx ? { ...s, ...p } : s)));
  }

  async function next() {
    const dwell = (Date.now() - shownAt.current) / 1000;
    const stamped = items.map((s, i) => (i === idx ? { ...s, timeSec: dwell } : s));
    setItems(stamped);
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      shownAt.current = Date.now();
      return;
    }
    // Final item — submit for server-side grading.
    setBusy(true);
    try {
      const telemetry = questions.map((q, i) => ({
        itemId: q.id,
        answerIndex: stamped[i].answerIndex,
        timeSec: stamped[i].timeSec,
        route: stamped[i].route,
        confidence: stamped[i].confidence,
        firstActionSec: null,
        bookChosen: null,
        firstBookRight: null,
        footnoteChecked: null,
        exceptionChecked: null,
        flagged: false,
        revisited: false,
      }));
      const res = await fetch("/api/diagnostic/mini/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, telemetry }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = (await res.json()) as { result: MiniResult };
      setResult(data.result);
      localStorage.removeItem(TOKEN_KEY);
      setPhase("result");
    } catch {
      setPhase("error");
    } finally {
      setBusy(false);
    }
  }

  async function sendConsent() {
    if (!token || !consent) return;
    setConsentState("sent");
    try {
      const res = await fetch("/api/diagnostic/mini/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, consent: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { counted?: boolean };
      setConsentState(data.counted ? "counted" : "sent");
    } catch {
      setConsentState("sent");
    }
  }

  if (phase === "error") {
    return (
      <div className="card">
        <h2>The mini-check didn&apos;t load</h2>
        <p>Something on our side hiccuped. Nothing about a run was kept.</p>
        <button type="button" className="btn" onClick={() => setPhase("intake")}>
          Back to the start
        </button>
      </div>
    );
  }

  if (phase === "intake") {
    return (
      <>
        <p className="lede">
          Ten Fire Inspector I questions, timed at the standard Exam 66 pace — two minutes a
          question. Answer each one the way you would in the exam room: look it up or call it
          from memory, and note how sure you were and how you got there. At the end you get
          your pace quadrant and one tip matched to your splits.
        </p>
        <div className="card">
          <h2>Before you start</h2>
          <ul className="includes" style={{ marginLeft: 18 }}>
            <li>Free — no account needed to run it or to see the result.</li>
            <li>Graded on the server after you finish: no answer key travels with the questions.</li>
            <li>The mix approximates the published Exam 66 outline — at ten questions, approximate is the honest word.</li>
            <li>Your result shows a direction. It is not a prediction of any exam result.</li>
          </ul>
          <button type="button" className="btn" disabled={busy} onClick={() => void start()} aria-busy={busy}>
            {busy ? "Setting up your ten…" : "Start the mini-check"}
          </button><span role="status" className="sr-only">{busy ? "Setting up your ten…" : ""}</span>
        </div>
        <p className="cite" style={{ marginTop: 14 }}>
          The Prevention Desk is not affiliated with ICC, NFPA, NREMT, or IFSTA.
        </p>
      </>
    );
  }

  if (phase === "run" && current && state) {
    const budgetTotal = questions.length * 120;
    return (
      <div className="card">
        <p className="cite">
          Question {idx + 1} of {questions.length} · {current.domain} · clock {fmt(elapsed)} of{" "}
          {fmt(budgetTotal)} at exam pace
        </p>
        <h2 style={{ marginTop: 8 }}>{current.stem}</h2>
        <div role="group" aria-label="Answer choices" className="opts">
          {displayPermutation(`mini-diagnostic:${current.id}`, current.options.length).map((i, di) => (
            <p key={di}>
              <button
                type="button"
                className={`optbtn${state.answerIndex === i ? " picked" : ""}`}
                aria-pressed={state.answerIndex === i}
                onClick={() => patch({ answerIndex: i })}
              >
                {String.fromCharCode(65 + di)}. {current.options[i]}
              </button>
            </p>
          ))}
        </div>
        <p style={{ marginTop: 14 }}>
          <span className="cite">How sure are you? </span>
          {CONFIDENCE_CHIPS.map((c) => (
            <button
              key={c.v}
              type="button"
              className={`btn ${state.confidence === c.v ? "" : "ghost"}`}
              aria-pressed={state.confidence === c.v}
              onClick={() => patch({ confidence: c.v })}
            >
              {c.label}
            </button>
          ))}
        </p>
        <p>
          <span className="cite">How did you get there? </span>
          {ROUTE_CHIPS.map((r) => (
            <button
              key={r.v}
              type="button"
              className={`btn ${state.route === r.v ? "" : "ghost"}`}
              aria-pressed={state.route === r.v}
              onClick={() => patch({ route: r.v })}
            >
              {r.label}
            </button>
          ))}
        </p>
        <p style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn"
            disabled={state.answerIndex === null || busy}
            onClick={() => void next()} aria-busy={busy}
          >
            {idx + 1 === questions.length ? (busy ? "Grading…" : "Finish and see my result") : "Next question"}
          </button>{" "}
          <span className="cite">Pick an answer to move on — the chips are your own report, captured before anything is graded.</span>
        </p>
      </div>
    );
  }

  if (phase === "result" && result) {
    return (
      <>
        <div className="card">
          <span className="status">Your mini-check result</span>
          <h2 style={{ marginTop: 8 }}>{result.quadrantLine}</h2>
          <p>
            <b>
              {result.correct} of {result.total} answered right.
            </b>{" "}
            {result.medianTimeCorrectSec !== null ? (
              <>
                Median time on the ones you answered right: <b>{fmt(result.medianTimeCorrectSec)}</b>{" "}
                (across {result.medianN} correct answer{result.medianN === 1 ? "" : "s"}).{" "}
              </>
            ) : (
              <>No correct answers to time this run — the median needs a right answer to stand on. </>
            )}
            {result.withinBudgetPct}% of your answers landed inside the pace. Measured against the
            standard Exam 66 pace: 2 minutes a question, {fmt(result.total * result.budgetSecPerQ)} for
            the {result.total}.
          </p>
          {result.tip ? (
            <div className="locknote" style={{ marginTop: 12 }}>
              <b>One tip, matched to your splits — {result.tip.name}.</b>
              <br />
              {result.tip.body}
            </div>
          ) : (
            <div className="locknote" style={{ marginTop: 12 }}>
              <b>The misses here are knowledge misses, not lookup misses.</b>
              <br />
              Pace work won&apos;t fix a content gap — the study route comes first, and speed layers
              on once the material is yours.
            </div>
          )}
          <p className="cite" style={{ marginTop: 12 }}>
            Ten questions show a direction, not a diagnosis — the full check is sixty. The mix
            approximated the published Exam 66 outline (Administration {result.mix["General Inspection Administration"] ?? 0} ·
            General Provisions {result.mix["General Provisions for Fire Safety"] ?? 0} · Occupancies{" "}
            {result.mix["Occupancies"] ?? 0} · Regulated Materials {result.mix["Regulated Materials and Processes"] ?? 0}).
          </p>
        </div>

        {/* The membership door (Idea Run #1 amendment, Eric, Oct 26,
            2026: "10 free. Get them to purchase memberships to do
            more tips and tricks."). The free tier above is complete —
            quadrant + one tip, genuinely useful. What membership adds
            is the rest of the library and the drills, stated plainly.
            No price on this surface: PLUS is priced at its own
            surface, as ruled. */}
        <div className="card" style={{ marginTop: 16 }}>
          <h3>The full tip library lives with membership</h3>
          <p>
            Your result matched one tip from the Desk&apos;s 24-tip navigation library. Members get
            the whole library the way the sprint uses it — a tip matched to every rep set, plus the
            drills that train each fix: Rep Loop sets against your own weakest domain, races against
            your own baseline, and the rest of the drill stack. The mini-check stays free either
            way; this is simply where “more” lives.
          </p>
          <p style={{ marginTop: 8 }}>
            <Link href="/store/all-access#plus" className="btn">See PLUS membership →</Link>{" "}
            <Link href="/diagnostic" className="btn ghost">Run the full 60-question check →</Link>
          </p>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>Count my numbers?</h3>
          <p>
            The Desk publishes pace benchmarks built from runs like this one — aggregate only, never
            a name, and any figure with fewer than ten runs behind it never prints. Your run is
            computed and shown to you above; <b>nothing from it is kept unless you opt in here.</b>
          </p>
          {consentState === "counted" ? (
            <p className="cite">Counted — thank you. Your anonymous numbers join the benchmark pool.</p>
          ) : consentState === "sent" ? (
            <p className="cite">Noted. Nothing further is kept.</p>
          ) : (
            <>
              <label>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />{" "}
                Let the Desk count my anonymous pace numbers in its published benchmarks — no name, no
                email attached.
              </label>
              <p style={{ marginTop: 8 }}>
                <button type="button" className="btn ghost" disabled={!consent} onClick={() => void sendConsent()}>
                  Count my numbers
                </button>
              </p>
            </>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <JoinFreeBand
            heading="Save this result — and be first in line for the full check"
            text="Create your free account to keep this result in your library and hear when the full Fire Inspector I Readiness Check — 66 Sprint opens its next cohort. Free, no card."
          />
          <p style={{ marginTop: 10 }}>
            <Link href="/diagnostic">The full Fire Inspector I Readiness Check — 66 Sprint — timed on Day 0, trained through up to fourteen days, timed again when you finish, so you see your growth →</Link>
            <br />
            <Link href="/cert/fi1">The Fire Inspector I desk →</Link>
          </p>
          <p className="cite" style={{ marginTop: 10 }}>
            The Prevention Desk is not affiliated with ICC, NFPA, NREMT, or IFSTA.
          </p>
        </div>
      </>
    );
  }

  return null;
}
