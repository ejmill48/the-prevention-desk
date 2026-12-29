"use client";
/**
 * Training Lab — Gate Circuit engine (GEN2-1, Wave L1 stage 2).
 * React port of the static engine's mountCircuit (files/site/lab.js):
 * travel an ordered system gate by gate; name the part from the FULL name
 * bank to pass; wrong picks never eliminate a name; any miss or hint makes
 * the clear assisted, not clean; mastery is two consecutive clean runs,
 * the second in a later session (A-2c). The exit test is a spatial Recall
 * round on a DIFFERENT layout, then the 5-question bank closer. Same
 * localStorage keys as the site/app engines.
 */
import { useEffect, useRef, useState } from "react";
import type { LabCircuit } from "@/lib/lab-data";
import { displayPermutation } from "@/lib/option-permutation";
import {
  circuitAnswer, circuitMastered, circuitStart, scoreCloser, scoreNameRun,
  shuffle, verdict, type CircuitState, type LabRecord, type NameEntry,
} from "@/lib/lab-core";

const LS_Q = "pd_lab_queue_v1", LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";
function lsGet<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) {
  const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {});
  const d = new Date(); d.setDate(d.getDate() + 1);
  q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" };
  lsSet(LS_Q, q);
}
function queueClear(key: string) {
  const q = lsGet<Record<string, unknown>>(LS_Q, {});
  if (q[key]) { delete q[key]; lsSet(LS_Q, q); }
}
function recGet(id: string): LabRecord { return lsGet<Record<string, LabRecord>>(LS_R, {})[id] || {}; }
function recSet(id: string, rec: LabRecord) { const all = lsGet<Record<string, LabRecord>>(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

type Phase = "intro" | "run" | "done" | "recall" | "recallDone";
interface Recall { order: string[]; i: number; entries: NameEntry[]; names: string[] }
interface CloserState { picks: (number | undefined)[]; i: number; locked: boolean }

export default function GateCircuit({ circuit }: { circuit: LabCircuit }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [st, setSt] = useState<CircuitState | null>(null);
  const [names, setNames] = useState<string[]>([]);
  const [feed, setFeed] = useState("");
  const [rec, setRec] = useState<LabRecord>({});
  const [recall, setRecall] = useState<Recall | null>(null);
  const [closer, setCloser] = useState<CloserState | null>(null);
  const [closerDone, setCloserDone] = useState<{ right: number; total: number; misses: number } | null>(null);
  /* stRef mirrors the circuit state synchronously on every write, so
   * handlers compose from the CURRENT run state even when several picks
   * land inside one JS task (stale-closure cure, census S-3 — the estate
   * pattern from LabLabeling's runRef / LabSequencer's stRef). */
  const stRef = useRef<CircuitState | null>(null);
  function setStSync(next: CircuitState | null) { stRef.current = next; setSt(next); }
  /* recallRef mirrors the exit-test state synchronously on every write
   * (setRecallSync is the ONLY writer), so answerRecall composes from
   * the CURRENT round even when two picks land inside one JS task —
   * the second pick reads the first pick's write, not the render-scope
   * snapshot (stale-closure cure, §6 register; same pattern as stRef). */
  const recallRef = useRef<Recall | null>(null);
  function setRecallSync(next: Recall | null) { recallRef.current = next; setRecall(next); }
  const gates = circuit.gates;
  const gateByName: Record<string, (typeof gates)[number]> = {};
  gates.forEach((g) => { gateByName[g.name] = g; });

  useEffect(() => {
    const raf = requestAnimationFrame(() => setRec(recGet(circuit.id)));
    return () => cancelAnimationFrame(raf);
  }, [circuit.id]);

  function startRun() {
    const saved = lsGet<{ st: CircuitState } | null>(LS_RUN + ":" + circuit.id, null);
    let s = circuitStart();
    if (saved && saved.st && !saved.st.done) {
      s = saved.st;
      setFeed("Resumed at gate " + (s.i + 1) + " — runs autosave on this device.");
    } else setFeed("");
    setStSync(s);
    setNames(shuffle(gates.map((g) => g.name)));
    setRecallSync(null); setCloser(null); setCloserDone(null);
    setPhase("run");
  }
  function answerGate(n: string) {
    const cur = stRef.current;
    if (!cur) return;
    const draft: CircuitState = { i: cur.i, gateMisses: { ...cur.gateMisses }, hints: { ...cur.hints }, assisted: cur.assisted, done: cur.done };
    const res = circuitAnswer(draft, circuit, n);
    lsSet(LS_RUN + ":" + circuit.id, { st: draft });
    if (res.correct) {
      setFeed("✓ Gate open — " + res.gate.name + ": " + res.gate.fn);
      queueClear(circuit.id + ":" + res.gate.id);
      setStSync(draft);
      if (res.done) finishRun(draft);
      else setNames(shuffle(gates.map((g) => g.name)));
    } else {
      queueAdd(circuit.id + ":" + res.gate.id, circuit.domain);
      setStSync(draft);
      setFeed("That's the " + n + " — " + gateByName[n].fn + " The gate stays shut; wrong names are never crossed off here.");
    }
  }
  function hint() {
    const cur = stRef.current;
    if (!cur) return;
    const g = gates[cur.i];
    const draft: CircuitState = { ...cur, gateMisses: { ...cur.gateMisses }, hints: { ...cur.hints, [g.id]: 1 }, assisted: true };
    setStSync(draft);
    lsSet(LS_RUN + ":" + circuit.id, { st: draft });
    setFeed("Hint: " + g.fn);
  }
  function finishRun(finalSt: CircuitState) {
    lsSet(LS_RUN + ":" + circuit.id, null);
    const r = recGet(circuit.id);
    r.runs = (r.runs || 0) + 1;
    if (!finalSt.assisted) {
      r.cleanRuns = r.cleanRuns || [];
      r.cleanRuns.push(new Date().toISOString().slice(0, 10));
    } else {
      r.cleanRuns = []; // consecutive-clean rule (A-2c)
    }
    recSet(circuit.id, r); setRec(r);
    setPhase("done");
  }
  function startRecall() {
    setRecallSync({ order: shuffle(gates.map((g) => g.id)), i: 0, entries: [], names: shuffle(gates.map((g) => g.name)) });
    setFeed("");
    setPhase("recall");
  }
  function answerRecall(n: string) {
    const cur = recallRef.current;
    if (!cur) return;
    const gid = cur.order[cur.i];
    const gate = gates.find((g) => g.id === gid)!;
    const ok = n === gate.name;
    if (ok) queueClear(circuit.id + ":" + gid); else queueAdd(circuit.id + ":" + gid, circuit.domain);
    setFeed(ok ? "✓ " + n + " — " + gate.fn : "That's the " + n + ". The marked gate is the " + gate.name + " — " + gate.fn);
    const entries = [...cur.entries, { id: gid, ok }];
    if (cur.i + 1 >= cur.order.length) { setRecallSync({ ...cur, entries }); setPhase("recallDone"); }
    else setRecallSync({ order: cur.order, i: cur.i + 1, entries, names: shuffle(gates.map((g) => g.name)) });
  }
  function startCloser() { setCloser({ picks: [], i: 0, locked: false }); setCloserDone(null); }
  function closerPick(i: number) {
    if (!closer || closer.locked) return;
    const picks = closer.picks.slice(); picks[closer.i] = i;
    setCloser({ ...closer, picks, locked: true });
    const q = circuit.closer[closer.i];
    setFeed((i === q.a ? "Correct. " : "Not quite. ") + q.n);
  }
  function closerNext() {
    if (!closer) return;
    setFeed("");
    if (closer.i + 1 < circuit.closer.length) setCloser({ picks: closer.picks, i: closer.i + 1, locked: false });
    else {
      const sc = scoreCloser(circuit.closer, closer.picks);
      sc.misses.forEach((mi) => queueAdd("closer:" + (circuit.closer[mi].domain || circuit.domain) + ":" + (circuit.closer[mi].id || mi), circuit.closer[mi].domain || circuit.domain));
      setCloser(null);
      setCloserDone({ right: sc.right, total: sc.total, misses: sc.misses.length });
    }
  }

  /* ---------- path rendering ---------- */
  const layout = phase === "recall" || phase === "recallDone" ? 2 : 1;
  const activeIdx = phase === "run" && st ? st.i
    : (phase === "recall" && recall) ? gates.findIndex((g) => g.id === recall.order[recall.i]) : -1;
  /* The flip (charged circuits only — circuit.flipGate): the blood
   * packet runs oxygen-poor (blue) until the flip gate opens, then
   * oxygen-rich (red) — the demo form's state change, on the token
   * and the opened dots. Circuits without a flipGate ride ember. */
  const flipIdx = circuit.flipGate ? gates.findIndex((g) => g.id === circuit.flipGate) : -1;
  const flipped = flipIdx >= 0 && ((phase === "run" && st ? st.i > flipIdx : false) || phase === "done"
    || ((phase === "recall" || phase === "recallDone") && recall ? recall.entries.some((e) => e.id === circuit.flipGate && e.ok) : false));
  const litIds = phase === "run" && st ? gates.slice(0, st.i).map((g) => g.id)
    : phase === "done" ? gates.map((g) => g.id)
    : (phase === "recall" || phase === "recallDone") && recall ? recall.entries.filter((e) => e.ok).map((e) => e.id) : [];
  const pts = gates.map((g) => (layout === 2 ? [g.x2, g.y2] : [g.x, g.y]));
  const pathD = "M" + pts.map((p) => p[0] + " " + p[1]).join(" L");
  const art = layout === 2 ? circuit.art2 : circuit.art;
  const recallScore = phase === "recallDone" && recall ? scoreNameRun(recall.entries) : null;

  return (
    <div>
      <div className="labmodes">
        <button type="button" className="gbtn" onClick={startRun}>
          {phase === "intro" ? "Walk the " + circuit.title : "Restart the circuit"}
        </button>
        {circuitMastered(rec)
          ? <span className="labrec">★ Mastered — two clean runs, the second in a later session.</span>
          : rec.runs
            ? <span className="labrec">{rec.runs} run{rec.runs === 1 ? "" : "s"} on this device{rec.cleanRuns && rec.cleanRuns.length ? " · 1 clean run banked" : ""}.</span>
            : null}
      </div>

      <div className="labstage labcircuit" style={{ aspectRatio: "400 / 260" }}>
        <div className="labinner">
          {art && (
            // eslint-disable-next-line @next/next/no-img-element -- circuit diagram of record, seated as the stage background (CD build note, Nov 8, 2026)
            <img className="labart" src={art} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          )}
          <svg viewBox="0 0 400 260" aria-hidden="true" focusable="false">
            <path d={pathD} fill="none" stroke="#5A6570" strokeWidth="3" strokeDasharray="7 6" />
          </svg>
          {gates.map((g, i) => (
            <span key={g.id} className="labhot labgate" aria-hidden="true"
              style={{ left: `${(pts[i][0] / 400) * 100}%`, top: `${(pts[i][1] / 260) * 100}%` }}>
              <span className={"labdot" + (litIds.includes(g.id) ? " found" : "") + (circuit.flipGate && litIds.includes(g.id) ? (flipIdx >= 0 && i > flipIdx ? " rich" : " poor") : "") + (i === activeIdx ? " target" : "")} />
            </span>
          ))}
          {activeIdx >= 0 && (
            <div className={"labtoken" + (circuit.flipGate ? (flipped ? " rich" : " poor") : "")} style={{ left: `${(pts[activeIdx][0] / 400) * 100}%`, top: `${(pts[activeIdx][1] / 260) * 100}%` }} />
          )}
        </div>
      </div>

      <p className="labprompt" aria-live="polite">
        {phase === "intro" && "One system, gate by gate. Name each part to pass — get it right and the gate teaches you its job."}
        {phase === "run" && st && `Gate ${st.i + 1} of ${gates.length} — name this part to open the gate.`}
        {phase === "recall" && "Exit test — the marked gate on this new layout. Name it."}
      </p>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>

      {phase === "run" && (
        <div className="labchips">
          {names.map((n) => (
            <button key={n} type="button" className="optbtn labchip" onClick={() => answerGate(n)}>{n}</button>
          ))}
          <button type="button" className="gbtn alt labhint" onClick={hint}>Hint — what it does</button>
        </div>
      )}
      {phase === "recall" && recall && (
        <div className="labchips">
          {recall.names.map((n) => (
            <button key={n} type="button" className="optbtn labchip" onClick={() => answerRecall(n)}>{n}</button>
          ))}
        </div>
      )}

      {phase === "done" && st && (
        <div className="labcard">
          <h4>{st.assisted ? "Circuit complete — assisted clear." : "Circuit complete — clean clear."}</h4>
          <p>
            {st.assisted
              ? "Every gate opened. The misses are in your review queue; a clean clear takes every gate first try, no hints."
              : "Every gate, first try. One more clean run in a later session makes it mastery."}{" "}
            Now the exit test: the same system on a different layout — name the gates where they stand.
          </p>
          <button type="button" className="gbtn" onClick={startRecall}>Take the exit test — different layout</button>
        </div>
      )}
      {phase === "recallDone" && recallScore && !closer && !closerDone && (
        <div className="labcard">
          <h4>{recallScore.clean ? "Exit test clean — you know the system, not the route." : recallScore.right + " of " + recallScore.total + " gates named on the new layout."}</h4>
          <p>Close it out with five questions from the EMT bank — the domains this path feeds.</p>
          <button type="button" className="gbtn" onClick={startCloser}>Finish with the 5-question closer</button>
        </div>
      )}

      {closer && (() => {
        const q = circuit.closer[closer.i];
        return (
          <div className="labcard">
            <h4>Closer — question {closer.i + 1} of {circuit.closer.length}</h4>
            <p>{q.q}</p>
            <div className="opts">
              {displayPermutation(`lab-closer:${circuit.id}:${closer.i}`, q.o.length).map((i) => { const o = q.o[i]; return (
                <button key={i} type="button"
                  className={"optbtn" + (closer.locked ? (i === q.a ? " right" : closer.picks[closer.i] === i ? " wrong" : "") : "")}
                  disabled={closer.locked} onClick={() => closerPick(i)}>{o}{closer.locked && i === q.a ? <span className="sr-only">{closer.picks[closer.i] === i ? " (your answer, correct)" : " (correct answer)"}</span> : closer.locked && closer.picks[closer.i] === i ? <span className="sr-only"> (your answer, incorrect)</span> : null}</button>
              ); })}
            </div>
            {closer.locked && (
              <p><button type="button" className="gbtn" onClick={closerNext}>
                {closer.i + 1 < circuit.closer.length ? "Next question" : "See the readout"}
              </button></p>
            )}
          </div>
        );
      })()}
      {closerDone && (
        <div className="labcard">
          <h4>{verdict(closerDone.right, closerDone.total)}</h4>
          <p>{closerDone.right} of {closerDone.total} on the closer — these five are drawn from the EMT bank itself.{closerDone.misses ? " Misses are queued under their bank domains." : ""}</p>
        </div>
      )}
    </div>
  );
}
