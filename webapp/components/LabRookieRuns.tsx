"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FIRST_YEAR_MARK, ROOKIE_ITEMS, ROOKIE_STUDY_CARD, type RookieItem,
} from "@/lib/lab-rookie";

/**
 * The ladder rebuild's Drill/Recall RUNS (the rookie-line pack,
 * Division-authored, PLI-checked; §5's First-Year Mark built as
 * specified — computed at run end from the run's own record:
 * counts · the named zero-miss ids · the safety subtotal carried
 * separately · per-item times for the pace clause; drawn on the
 * results face with the missed clause named in words on a miss;
 * percentage + personal best stand beside it; alternates rotate
 * one-for-one inside their families without changing counts).
 * Runs are device-local; nothing here ranks anyone.
 */

const LS_KEY = "pd_lab_rookie_ladder_v1";

interface RunAnswer { id: string; family: RookieItem["family"]; correct: boolean; seconds: number }
interface StoredRun {
  pct: number;
  markMet: boolean;
  missed: string[];
  safety: string;
  at: number;
}
interface Store { attempts: number; recallBest?: number; drillBest?: number; lastRecall?: StoredRun; lastDrill?: StoredRun }

function lsGet(): Store {
  try {
    const v = localStorage.getItem(LS_KEY);
    return v ? (JSON.parse(v) as Store) : { attempts: 0 };
  } catch { return { attempts: 0 }; }
}
/* CX3c C2: the best/record write reports its outcome. */
function lsSet(s: Store): boolean { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); return true; } catch { return false; } }

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Build a run's item list. Rotation (§5.4(3)): on odd attempts,
 *  banked alternates swap one-for-one inside their family —
 *  R11 for R04 (attic/scuttle), R12 for R05 (combination), S6
 *  for S5 (safety; the clause carries exactly). Zero-miss items
 *  (LD-R02/R03/R06) never rotate out. */
function buildRun(mode: "recall" | "drill", attempt: number): RookieItem[] {
  const rotate = attempt % 2 === 1;
  const by = (id: string) => ROOKIE_ITEMS.find((i) => i.id === id)!;
  if (mode === "recall") {
    const ids = ["LD-R01", "LD-R02", "LD-R03", rotate ? "LD-R11" : "LD-R04", rotate ? "LD-R12" : "LD-R05",
      "LD-R06", "LD-R07", "LD-R08", "LD-R09", "LD-R10"];
    return ids.map(by);
  }
  const a = shuffle(["LD-A1", "LD-A2", "LD-A3", "LD-A4", "LD-A5", "LD-A6"].map(by));
  const g = shuffle(["LD-G1", "LD-G2", "LD-G3", "LD-G4", "LD-G5", "LD-G6"].map(by));
  const s = shuffle(["LD-S1", "LD-S2", "LD-S3", "LD-S4", rotate ? "LD-S6" : "LD-S5"].map(by));
  // Interleave A/G with the safety beat spread through the run.
  const out: RookieItem[] = [];
  const ag = shuffle([...a, ...g]);
  ag.forEach((it, idx) => {
    out.push(it);
    if (idx === 2 || idx === 6 || idx === 10) { const x = s.shift(); if (x) out.push(x); }
  });
  while (s.length) { const x = s.shift(); if (x) out.push(x); }
  return out;
}

function gradeRecall(answers: RunAnswer[]): StoredRun {
  const M = FIRST_YEAR_MARK.recall;
  const correct = answers.filter((a) => a.correct).length;
  const missed: string[] = [];
  if (correct < M.count) missed.push(`the count — ${correct} of ${M.of}, the Mark asks ${M.count}`);
  for (const id of M.zeroMiss) {
    const a = answers.find((x) => x.id === id);
    if (a && !a.correct) missed.push(`a designation key — ${id} is a zero-miss item`);
  }
  return { pct: correct / answers.length, markMet: missed.length === 0, missed, safety: "", at: Date.now() };
}

function gradeDrill(answers: RunAnswer[]): StoredRun {
  const M = FIRST_YEAR_MARK.drill;
  const ag = answers.filter((a) => a.family === "A" || a.family === "G");
  const agCorrect = ag.filter((a) => a.correct).length;
  const s = answers.filter((a) => a.family === "S");
  const sCorrect = s.filter((a) => a.correct).length;
  const pace = answers.filter((a) => a.seconds <= M.paceSeconds).length;
  const missed: string[] = [];
  if (agCorrect < M.count) missed.push(`the count — application + geometry ${agCorrect} of ${M.of}, the Mark asks ${M.count}`);
  if (sCorrect < M.safetyOf) missed.push(`the safety beat — ${sCorrect} of ${M.safetyOf}; the Mark asks a clean safety run`);
  if (pace < M.paceCount) missed.push(`the pace — ${pace} of ${M.paceOf} inside ${M.paceSeconds} seconds each, the Mark asks ${M.paceCount}`);
  const correct = answers.filter((a) => a.correct).length;
  return {
    pct: correct / answers.length, markMet: missed.length === 0, missed,
    safety: `${sCorrect} of ${s.length}`, at: Date.now(),
  };
}

export default function LabRookieRuns() {
  const [tab, setTab] = useState<"recall" | "drill">("recall");
  const [phase, setPhase] = useState<"card" | "run" | "done">("card");
  const [items, setItems] = useState<RookieItem[]>([]);
  const [answers, setAnswers] = useState<RunAnswer[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<StoredRun | null>(null);
  const [store, setStore] = useState<Store>(() => ({ attempts: 0 }));
  const [saveFailed, setSaveFailed] = useState(false);
  const itemStart = useRef<number>(0);

  // PLI §5 conform (Nov 6, 2026): the Drill tab's entry path
  // does not always pass through startRun, so the first item's
  // pace seconds could swallow the learner's pre-run reading
  // time. The item timer resets whenever a run's FIRST item
  // renders, on every entry path.
  useEffect(() => {
    if (phase === "run" && answers.length === 0 && items.length > 0) {
      itemStart.current = Date.now();
    }
  }, [phase, answers.length, items.length]);

  const current = items[answers.length] as RookieItem | undefined;
  const options = useMemo(() => (current ? shuffle(current.options.map((t, i) => ({ t, i }))) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current?.id, phase]);

  function startRun(mode: "recall" | "drill") {
    const s = lsGet();
    setStore(s);
    setItems(buildRun(mode, s.attempts));
    setAnswers([]);
    setPicked(null);
    setResult(null);
    itemStart.current = Date.now();
    setPhase("run");
  }

  const pick = useCallback((optIndex: number) => {
    if (!current || picked !== null) return;
    setPicked(optIndex);
    const seconds = (Date.now() - itemStart.current) / 1000;
    const next = [...answers, { id: current.id, family: current.family, correct: optIndex === current.key, seconds }];
    setTimeout(() => {
      setAnswers(next);
      setPicked(null);
      itemStart.current = Date.now();
      if (next.length >= items.length) {
        const graded = tab === "recall" ? gradeRecall(next) : gradeDrill(next);
        setResult(graded);
        setPhase("done");
        const s = lsGet();
        const updated: Store = {
          attempts: s.attempts + 1,
          recallBest: tab === "recall" ? Math.max(s.recallBest ?? 0, graded.pct) : s.recallBest,
          drillBest: tab === "drill" ? Math.max(s.drillBest ?? 0, graded.pct) : s.drillBest,
          lastRecall: tab === "recall" ? graded : s.lastRecall,
          lastDrill: tab === "drill" ? graded : s.lastDrill,
        };
        setSaveFailed(!lsSet(updated));
        setStore(updated);
      }
    }, 650);
  }, [current, picked, answers, items.length, tab]);

  const M = FIRST_YEAR_MARK;
  const best = tab === "recall" ? store.recallBest : store.drillBest;

  return (
    <section aria-label="Ladder drill and recall runs" style={{ marginTop: 28 }}>
      <h3 style={{ marginBottom: 4 }}>The runs — Drill &amp; Recall</h3>
      <p className="cite" style={{ maxWidth: 680 }}>
        Runs keyed to the bank&rsquo;s ladder family (ff1-053…064) and Essentials Ch. 9. Lengths are
        recalled by how they&rsquo;re designated — no feet are asserted where the sources state none.
      </p>
      <div className="labmodes" role="group" aria-label="Run modes">
        <button type="button" className={"labmode" + (tab === "recall" ? " on" : "")} aria-pressed={tab === "recall"}
          onClick={() => { setTab("recall"); setPhase("card"); setResult(null); }}>Recall Run</button>
        <button type="button" className={"labmode" + (tab === "drill" ? " on" : "")} aria-pressed={tab === "drill"}
          onClick={() => { setTab("drill"); setPhase("run"); setResult(null); if (items.length === 0 || tab === "recall") startRun("drill"); }}>Drill Run</button>
        {best !== undefined && <span className="labrec">Best: {Math.round(best * 100)}%</span>}
      </div>
      <p role="alert" className="cite">
        {saveFailed
          ? "That run's record and personal best could not be saved on this device — the result below stands for this visit only."
          : ""}
      </p>
      {/* CX3c C3: the done card announces via this pre-existing status. */}
      <p role="status" className="sr-only">
        {phase === "done" && result
          ? `${tab === "recall" ? "Recall" : "Drill"} run complete. ${result.markMet ? "Mark met" : "Mark missed"} — ${Math.round(result.pct * 100)}%.`
          : ""}
      </p>
      <p style={{ margin: "8px 0" }}>
        <b>{M.name}</b> — {tab === "recall"
          ? `the line: ${M.recall.count} of ${M.recall.of}, with the designation keys (LD-R02 · LD-R03 · LD-R06) clean.`
          : `the line: application + geometry ${M.drill.count} of ${M.drill.of} · safety ${M.drill.safetyOf} of ${M.drill.safetyOf} · ${M.drill.paceCount} of ${M.drill.paceOf} inside ${M.drill.paceSeconds}s each.`}{" "}
        The Mark&rsquo;s numbers are the Desk&rsquo;s design standard for this pack, not exam facts.
      </p>

      {tab === "recall" && phase === "card" && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">SC-1 · The Family Card — study first</span>
          <p style={{ marginTop: 8 }}>{ROOKIE_STUDY_CARD.intro}</p>
          <div style={{ overflowX: "auto" }} role="region" aria-label="SC-1 · The Family Card — study first" tabIndex={0}>
            <table style={{ borderCollapse: "collapse", width: "100%" }}>
              <caption className="sr-only">SC-1 · The Family Card — study first</caption>
              <thead><tr><th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>Ladder</th><th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>How you know it</th><th scope="col" style={{ textAlign: "left", padding: "4px 8px" }}>How its length is designated</th></tr></thead>
              <tbody>
                {ROOKIE_STUDY_CARD.rows.map((r) => (
                  <tr key={r.ladder} style={{ borderTop: "1px solid var(--line, #C9D2DB)" }}>
                    <td style={{ padding: "4px 8px" }}><b>{r.ladder}</b></td>
                    <td style={{ padding: "4px 8px" }}>{r.know}</td>
                    <td style={{ padding: "4px 8px" }}>{r.designated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cite">Sources: {ROOKIE_STUDY_CARD.sources}</p>
          <button type="button" className="btn" onClick={() => startRun("recall")}>Start the Recall run — 10 items</button>
        </div>
      )}

      {phase === "run" && current && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">{tab === "recall" ? "Recall" : current.family === "S" ? "Safety beat" : current.family === "A" ? "Application" : "Placement geometry"} · {answers.length + 1} of {items.length} · {current.id}</span>
          <p style={{ fontSize: "1.06rem", marginTop: 8 }}>{current.stem}</p>
          <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
            {options.map((o) => (
              <button key={o.i} type="button" className="btn alt" style={{ textAlign: "left" }}
                disabled={picked !== null}
                onClick={() => pick(o.i)}>
                {o.t}{picked !== null && o.i === current.key ? " ✓" : ""}
              </button>
            ))}
          </div>
          {tab === "drill" && <p className="cite" style={{ marginTop: 8 }}>Timed per item — the pace clause reads your per-item times at the end.</p>}
        </div>
      )}

      {phase === "done" && result && (
        <div className="card" style={{ maxWidth: 760 }}>
          <span className="status">{tab === "recall" ? "Recall" : "Drill"} run — complete</span>
          <h4 style={{ margin: "8px 0 4px" }}>{result.markMet ? "★ Mark met" : "Mark missed"} — {M.name}</h4>
          <p style={{ margin: "4px 0" }}>
            Your score: <b>{Math.round(result.pct * 100)}%</b>
            {best !== undefined && <> · Personal best: {Math.round(Math.max(best, result.pct) * 100)}%</>}
            {result.safety && <> · Safety beat: <b>{result.safety}</b></>}
          </p>
          {result.markMet
            ? <p>The line held whole — count, clauses, and pace. That&rsquo;s the end-of-first-year standard for this pack.</p>
            : (
              <>
                <p style={{ marginBottom: 4 }}>What missed:</p>
                <ul style={{ marginTop: 0 }}>
                  {result.missed.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </>
            )}
          <button type="button" className="btn" onClick={() => (tab === "recall" ? setPhase("card") : startRun("drill"))}>
            {tab === "recall" ? "Back to the study card" : "Run it again"}
          </button>
        </div>
      )}
    </section>
  );
}
