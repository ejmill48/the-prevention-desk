"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { B1Edition, B1PublicItem } from "@/lib/b1-probe";
import { onRadioGroupKeyDown } from "@/lib/radio-group-keys";

/**
 * The B1 probe runner (G-23, Oct 29, 2026) — a bonus taste on the
 * inspector side, built in the Diagnostic engine's grammar on the
 * mini-check's posture: the visitor picks their IRC edition at the
 * door (the Diagnostic's code-year pattern), runs the set, and sees
 * the full result at the end. No answer key and no pinpoint ever
 * reaches this component before grading — the start response carries
 * public items only, grading happens server-side at submit, and the
 * result's pinpoints print in the PICKED edition's numbering.
 *
 * The capture model mirrors the mini: per item, the answer plus
 * confidence and route chips are chosen BEFORE moving on. The pace
 * is the B1 exam's own: 60 questions in 2 hours — two minutes a
 * question. The result is a score and the worked answers. It is
 * never called a prediction or a readiness read, and no price
 * appears anywhere on the surface — the probe has no product.
 */

const TOKEN_KEY = "pd_b1probe_token_v1";
/** The B1 exam's pace: 60 questions, 2 hours (facts record). */
const BUDGET_SEC = 120;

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

const EDITION_CARDS: { v: B1Edition; label: string; note: string }[] = [
  {
    v: 2021,
    label: "2021 IRC",
    note: "The established cycle — the edition in force today. Check your state's adopted edition: that is the book your exam cites.",
  },
  {
    v: 2024,
    label: "2024 IRC",
    note: "The newest cycle. States adopt on their own schedules, and some candidates already test on it — check your state's adopted edition before you pick.",
  },
];

interface SavedToken {
  token: string;
  edition: B1Edition;
}

interface ProbeResultItem {
  id: string;
  domain: string;
  stem: string;
  options: string[];
  pickedIndex: number | null;
  correctIndex: number;
  correct: boolean;
  fact: string;
  pinpoint: string;
}

interface ProbeResult {
  correct: number;
  total: number;
  edition: B1Edition;
  items: ProbeResultItem[];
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

function readSaved(): SavedToken | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedToken>;
    if (typeof parsed.token === "string" && (parsed.edition === 2021 || parsed.edition === 2024)) {
      return { token: parsed.token, edition: parsed.edition };
    }
  } catch {
    /* a corrupt save is no save */
  }
  return null;
}

export default function B1Probe() {
  const [phase, setPhase] = useState<"intake" | "run" | "result" | "error">("intake");
  const [busy, setBusy] = useState(false);
  const [edition, setEdition] = useState<B1Edition | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [questions, setQuestions] = useState<B1PublicItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [items, setItems] = useState<ItemState[]>([]);
  const [result, setResult] = useState<ProbeResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const shownAt = useRef<number>(0);
  const runStartedAt = useRef<number>(0);
  const doorFired = useRef(false);

  // The door_opened counter: one event per intake mount. The pick
  // itself is not a door event — editions are counted at start and
  // finish, where the pick is real.
  useEffect(() => {
    if (doorFired.current) return;
    doorFired.current = true;
    void fetch("/api/diagnostic/b1-probe/door", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }).catch(() => {
      /* counting never breaks the door */
    });
  }, []);

  useEffect(() => {
    if (phase !== "run") return;
    const t = setInterval(() => setElapsed((Date.now() - runStartedAt.current) / 1000), 500);
    return () => clearInterval(t);
  }, [phase]);

  const start = useCallback(async () => {
    if (!edition) return;
    setBusy(true);
    try {
      const saved = readSaved();
      const res = await fetch("/api/diagnostic/b1-probe/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          edition,
          ...(saved && saved.edition === edition ? { token: saved.token } : {}),
        }),
      });
      if (!res.ok) throw new Error("start failed");
      const data = (await res.json()) as {
        token: string;
        edition: B1Edition;
        questions: B1PublicItem[];
      };
      localStorage.setItem(TOKEN_KEY, JSON.stringify({ token: data.token, edition: data.edition }));
      setToken(data.token);
      setQuestions(data.questions);
      setItems(
        data.questions.map(() => ({ answerIndex: null, confidence: null, route: null, timeSec: 0 })),
      );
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
  }, [edition]);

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
      const res = await fetch("/api/diagnostic/b1-probe/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, telemetry }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = (await res.json()) as { result: ProbeResult };
      setResult(data.result);
      localStorage.removeItem(TOKEN_KEY);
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
        <h2>The probe didn&apos;t load</h2>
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
          Fifteen code-fact questions from the International Residential Code, spanning all seven
          areas of the B1 exam outline — administration through public safety. Timed at the B1
          exam&apos;s own pace: two minutes a question. Answer each one the way you would in the
          exam room: look it up or call it from memory, and note how sure you were and how you got
          there. At the end, every answer is worked for you, with the code section cited from{" "}
          <b>your</b> edition.
        </p>
        <div className="card">
          <h2>Pick your code year first</h2>
          <p>
            The B1 exam is taken on a single code year — you choose it when you register, and the
            two editions on offer print some sections under different numbers. The probe keys to
            the same pattern: pick the edition you would test on, and your result cites that
            edition&apos;s sections.
          </p>
          <div role="radiogroup" aria-label="IRC edition" className="opts" style={{ marginTop: 10 }} onKeyDown={onRadioGroupKeyDown}>
            {EDITION_CARDS.map((c) => (
              <p key={c.v}>
                <button
                  type="button"
                  role="radio"
                  className={`optbtn${edition === c.v ? " picked" : ""}`}
                  aria-checked={edition === c.v}
                  tabIndex={edition === c.v || (edition === null && c === EDITION_CARDS[0]) ? 0 : -1}
                  onClick={() => setEdition(c.v)}
                >
                  <b>{c.label}</b> — {c.note}
                </button>
              </p>
            ))}
          </div>
          <ul className="includes" style={{ marginLeft: 18, marginTop: 12 }}>
            <li>A taste, not the exam: the real B1 is 60 questions in 2 hours. This is 15.</li>
            <li>Graded on the server after you finish: no answer key travels with the questions.</li>
            <li>Your score shows how these fifteen went. It is not a prediction of any exam result, and it is not a readiness read.</li>
            <li>The Desk is gauging interest in B1 material. Running the set is the signal — doors opened, sets started, and sets finished are counted, with nothing but the count kept.</li>
          </ul>
          <button
            type="button"
            className="btn"
            disabled={busy || edition === null}
            aria-busy={busy}
            onClick={() => void start()}
          >
            {busy ? "Setting up your fifteen…" : edition ? `Start the probe — ${edition} IRC` : "Pick an edition to start"}
          </button><span role="status" className="sr-only">{busy ? "Setting up your fifteen…" : ""}</span>
        </div>
        <p className="cite" style={{ marginTop: 14 }}>
          The Prevention Desk is not affiliated with ICC, NFPA, NREMT, or IFSTA.
        </p>
      </>
    );
  }

  if (phase === "run" && current && state) {
    const budgetTotal = questions.length * BUDGET_SEC;
    return (
      <div className="card">
        <p className="cite">
          Question {idx + 1} of {questions.length} · {current.domain} · {edition} IRC · clock{" "}
          {fmt(elapsed)} of {fmt(budgetTotal)} at exam pace
        </p>
        <h2 style={{ marginTop: 8 }}>{current.stem}</h2>
        <div role="radiogroup" aria-label="Answer choices" className="opts" onKeyDown={onRadioGroupKeyDown}>
          {current.options.map((opt, i) => (
            <p key={i}>
              <button
                type="button"
                role="radio"
                className={`optbtn${state.answerIndex === i ? " picked" : ""}`}
                aria-checked={state.answerIndex === i}
                tabIndex={state.answerIndex === i || (state.answerIndex === null && i === 0) ? 0 : -1}
                onClick={() => patch({ answerIndex: i })}
              >
                {String.fromCharCode(65 + i)}. {opt}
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
            aria-busy={busy}
            onClick={() => void next()}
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
          <span className="status">Your probe result — {result.edition} IRC</span>
          <h2 style={{ marginTop: 8 }}>
            {result.correct} of {result.total} answered right.
          </h2>
          <p>
            That is the whole read: how fifteen code-fact questions went, at exam pace, keyed to
            the {result.edition} IRC. Fifteen questions show a direction — they do not predict the
            B1, and nothing here is a readiness call. The worked answers below are the point of the
            taste: every rule stated plainly, every section cited from the {result.edition} book
            you picked.
          </p>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>The fifteen, worked</h3>
          <ol style={{ marginLeft: 18 }}>
            {result.items.map((it) => (
              <li key={it.id} style={{ marginTop: 14 }}>
                <p className="cite">{it.domain}</p>
                <p>
                  <b>{it.stem}</b>
                </p>
                <p>
                  {it.correct ? (
                    <>✓ You picked it: <b>{it.options[it.correctIndex]}</b></>
                  ) : it.pickedIndex !== null ? (
                    <>
                      ✗ You picked <b>{it.options[it.pickedIndex]}</b> — the code asks for{" "}
                      <b>{it.options[it.correctIndex]}</b>.
                    </>
                  ) : (
                    <>— No answer recorded — the code asks for <b>{it.options[it.correctIndex]}</b>.</>
                  )}
                </p>
                <p>{it.fact}</p>
                <p className="cite">{it.pinpoint} ({result.edition} IRC)</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>Where this taste sits</h3>
          <p>
            The B1 is a bonus line on the inspector side — the Desk&apos;s inspector desks are the
            fire credentials, and they are built out in full. If this taste is the direction you
            are heading, those are the doors; if the B1 itself is your goal, running this set is
            how the Desk hears it.
          </p>
          <p style={{ marginTop: 8 }}>
            <Link href="/cert/fi1" className="btn">The Fire Inspector I desk →</Link>{" "}
            <Link href="/cert/cfi" className="btn ghost">The NFPA Certified Fire Inspector desk →</Link>{" "}
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setResult(null);
                setPhase("intake");
              }}
            >
              Run the probe again
            </button>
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
