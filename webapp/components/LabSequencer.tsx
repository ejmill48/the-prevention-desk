"use client";
/**
 * Training Lab — Sequencer engine (order packs, Wave L1 stage 3).
 * React port of the static engine's mountOrderPack: Learn the sequence,
 * then produce it from shuffled chips — a wrong tap never advances and
 * never eliminates a step. Timed (60 seconds) unlocks after one CLEAN
 * Drill run. Misses feed the same spaced review queue; the pack closer
 * follows every finished run. Deterministic via lib/lab-core.
 */
import { useEffect, useRef, useState } from "react";
import type { LabPack } from "@/lib/lab-data";
import { displayPermutation } from "@/lib/option-permutation";
import { orderAnswer, orderStart, scoreCloser, shuffle, verdict, type LabRecord, type OrderState } from "@/lib/lab-core";

const LS_Q = "pd_lab_queue_v1", LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";
function lsGet<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; }
}
/* CX3c C2: every storage write reports its outcome to the mounted
   face — a swallowed autosave/queue/record failure must not wear the
   autosave promise. Keys and record shapes are byte-preserved. */
const writeListeners = new Set<(failed: boolean) => void>();
function lsSet(k: string, v: unknown): boolean {
  let ok = true;
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { ok = false; }
  writeListeners.forEach((fn) => fn(!ok));
  return ok;
}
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
function recGet(id: string): LabRecord & { orderClean?: boolean } { return lsGet<Record<string, LabRecord & { orderClean?: boolean }>>(LS_R, {})[id] || {}; }
function recSet(id: string, rec: LabRecord & { orderClean?: boolean }) { const all = lsGet<Record<string, LabRecord & { orderClean?: boolean }>>(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

type Mode = "learn" | "drill" | "timed";
interface CloserState { picks: (number | undefined)[]; i: number; locked: boolean }
interface Summary { title: string; body: string }

export default function LabSequencer({ pack }: { pack: LabPack }) {
  const steps = pack.steps || [];
  const [mode, setModeState] = useState<Mode>("learn");
  const [st, setSt] = useState<OrderState | null>(null);
  const [chipOrder, setChipOrder] = useState<string[]>([]);
  const [feed, setFeed] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const fn = (failed: boolean) => setSaveFailed(failed);
    writeListeners.add(fn);
    return () => { writeListeners.delete(fn); };
  }, []);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [closer, setCloser] = useState<CloserState | null>(null);
  const [closerDone, setCloserDone] = useState<{ right: number; total: number; misses: number } | null>(null);
  const [timedLeft, setTimedLeft] = useState<number | null>(null);
  const [rec, setRec] = useState<LabRecord & { orderClean?: boolean }>({});
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const leftRef = useRef(60);
  const stRef = useRef<OrderState | null>(null);
  const modeRef = useRef<Mode>("learn");
  const stepById: Record<string, (typeof steps)[number]> = {};
  steps.forEach((s) => { stepById[s.id] = s; });

  function stopTimer() { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; } }
  useEffect(() => {
    const raf = requestAnimationFrame(() => setRec(recGet(pack.id)));
    return () => { cancelAnimationFrame(raf); stopTimer(); };
  }, [pack.id]);

  function setMode(m: Mode) {
    stopTimer(); setTimedLeft(null);
    modeRef.current = m;
    setSt(null); stRef.current = null;
    setSummary(null); setCloser(null); setCloserDone(null); setFeed("");
    setModeState(m);
    if (m === "drill" || m === "timed") {
      let s = orderStart();
      const saved = lsGet<{ order: OrderState } | null>(LS_RUN + ":" + pack.id, null);
      if (m === "drill" && saved && saved.order && saved.order.i < steps.length) {
        s = saved.order;
        setFeed("Resumed at step " + (s.i + 1) + " — runs autosave on this device.");
      }
      stRef.current = s; setSt(s);
      setChipOrder(shuffle(steps.map((x) => x.id)));
      if (m === "timed") {
        leftRef.current = 60; setTimedLeft(60);
        timerRef.current = setInterval(() => {
          if (typeof document !== "undefined" && document.hidden) return;
          leftRef.current -= 0.25; setTimedLeft(leftRef.current);
          if (leftRef.current <= 0) finishOrder(true);
        }, 250);
      }
    }
  }
  function answerOrder(sid: string) {
    /* Compose from stRef (kept synchronously current by every write), not
     * the render-scope st: two picks inside one JS task must compose the
     * way two member picks do (stale-closure cure, census S-2). */
    const cur = stRef.current;
    if (!cur) return;
    const draft: OrderState = { i: cur.i, misses: cur.misses.slice() };
    const res = orderAnswer(draft, steps, sid);
    stRef.current = draft; setSt(draft);
    lsSet(LS_RUN + ":" + pack.id, { order: draft });
    if (res.correct && res.step) {
      queueClear(pack.id + ":" + res.step.id);
      setFeed("✓ " + res.step.name + " — " + res.step.why);
      if (res.done) { finishOrder(false); return; }
    } else if (res.step) {
      queueAdd(pack.id + ":" + res.step.id, pack.domain);
      setFeed("That's “" + stepById[sid].name + "” — a real step, but not the next one. The sequence is still waiting.");
    }
  }
  function finishOrder(expired: boolean) {
    stopTimer(); setTimedLeft(null);
    lsSet(LS_RUN + ":" + pack.id, null);
    const s = stRef.current;
    const clean = !!s && s.misses.length === 0;
    const r = recGet(pack.id);
    if (!expired && clean && modeRef.current === "drill") r.orderClean = true;
    if (!expired && modeRef.current === "timed") r.timedBest = steps.length;
    if (!expired) { recSet(pack.id, r); setRec(r); }
    setSummary({
      title: expired ? "Time. The clock is part of the drill — pace is a Tool Roll habit, not a verdict."
        : clean ? "Sequence clean — every step in order, first try." : "Sequence complete.",
      body: expired ? "You placed " + (s ? s.i : 0) + " of " + steps.length + " steps. "
        : s && s.misses.length ? s.misses.length + " step" + (s.misses.length === 1 ? "" : "s") + " needed a second look — those are in your review queue for tomorrow. "
        : modeRef.current === "drill" ? "Timed is now unlocked: same sequence, sixty seconds. " : "",
    });
    setSt(null); stRef.current = null;
  }
  function startCloser() { setSummary(null); setCloserDone(null); setCloser({ picks: [], i: 0, locked: false }); }
  function closerPick(i: number) {
    if (!closer || closer.locked) return;
    const picks = closer.picks.slice(); picks[closer.i] = i;
    setCloser({ ...closer, picks, locked: true });
    const q = pack.closer[closer.i];
    setFeed((i === q.a ? "Correct. " : "Not quite. ") + q.n);
  }
  function closerNext() {
    if (!closer) return;
    setFeed("");
    if (closer.i + 1 < pack.closer.length) setCloser({ picks: closer.picks, i: closer.i + 1, locked: false });
    else {
      const sc = scoreCloser(pack.closer, closer.picks);
      sc.misses.forEach((mi) => queueAdd("closer:" + pack.domain + ":" + mi, pack.domain));
      setCloser(null);
      setCloserDone({ right: sc.right, total: sc.total, misses: sc.misses.length });
    }
  }

  const placedIds = st ? steps.slice(0, st.i).map((s) => s.id) : [];
  return (
    <div>
      <div className="labmodes" role="group" aria-label="Sequencer modes">
        {(["learn", "drill", "timed"] as Mode[]).map((m) => (
          <button key={m} type="button" className={"labmode" + (mode === m ? " on" : "")} aria-pressed={mode === m}
            disabled={m === "timed" && !rec.orderClean}
            title={m === "timed" && !rec.orderClean ? "Timed unlocks after one clean Drill run — every step in order, first try." : undefined}
            onClick={() => setMode(m)}>
            {m === "learn" ? "Learn" : m === "drill" ? "Drill" : "Timed"}{m === "timed" && !rec.orderClean ? <> 🔒<span className="sr-only"> (Timed unlocks after one clean Drill run — every step in order, first try.)</span></> : ""}
          </button>
        ))}
        {rec.timedBest
          ? <span className="labrec">Timed completed on this device — the sequence holds under the clock.</span>
          : rec.orderClean
            ? <span className="labrec">Sequence clean on this device — Timed is yours.</span>
            : null}
      </div>

      <div className="labstage" style={{ aspectRatio: "400 / 120" }}>
        <div className="labinner">
          <svg viewBox={pack.vb} role="img" aria-label={pack.title + " diagram"} dangerouslySetInnerHTML={{ __html: pack.art }} />
        </div>
      </div>

      <p className="labprompt">
        {mode === "timed" && st && <span aria-live="off">{`⏱ ${Math.max(0, Math.ceil(timedLeft || 0))}s · `}</span>}
        <span aria-live="polite">
          {mode === "learn" && "The sequence, in order — read it until the order feels inevitable."}
          {(mode === "drill" || mode === "timed") && st && `Step ${st.i + 1} of ${steps.length} — what comes next?`}
        </span>
      </p>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>
      <p role="alert" className="labnote">
        {saveFailed
          ? "Progress could not be saved on this device — autosave, resume and the review queue are not recording right now. The exercise itself is unaffected; this run stands for this visit only."
          : ""}
      </p>
      {/* CX3c C3: summary/closer cards announce via this pre-existing
          status; the conforming feed above is untouched. */}
      <p role="status" className="sr-only">
        {closerDone
          ? `${verdict(closerDone.right, closerDone.total)} ${closerDone.right} of ${closerDone.total} on the closer.`
          : summary
            ? `${summary.title} ${summary.body}`
            : ""}
      </p>

      {mode === "learn" && !summary && !closer && (
        <div>
          <ol className="labsteps">
            {steps.map((s) => (
              <li key={s.id}><b>{s.name}</b> — {s.why}</li>
            ))}
          </ol>
          <p><button type="button" className="gbtn" onClick={startCloser}>Skip to the 5-question closer</button></p>
        </div>
      )}

      {(mode === "drill" || mode === "timed") && st && (
        <div className="labchips">
          {chipOrder.map((sid) => (
            <button key={sid} type="button" className={"optbtn labchip" + (placedIds.includes(sid) ? " placed" : "")}
              disabled={placedIds.includes(sid)} onClick={() => answerOrder(sid)}>
              {stepById[sid].name}{placedIds.includes(sid) ? <span className="sr-only"> (placed)</span> : null}
            </button>
          ))}
        </div>
      )}

      {summary && !closer && !closerDone && (
        <div className="labcard">
          <h4>{summary.title}</h4>
          <p>{summary.body}Finish with the pack&apos;s five-question closer.</p>
          <button type="button" className="gbtn" onClick={startCloser}>Finish with the 5-question closer</button>
        </div>
      )}
      {closer && (() => {
        const q = pack.closer[closer.i];
        return (
          <div className="labcard">
            <h4>Closer — question {closer.i + 1} of {pack.closer.length}</h4>
            <p>{q.q}</p>
            <div className="opts">
              {displayPermutation(`lab-closer:${pack.id}:${closer.i}`, q.o.length).map((i) => { const o = q.o[i]; return (
                <button key={i} type="button"
                  className={"optbtn" + (closer.locked ? (i === q.a ? " right" : closer.picks[closer.i] === i ? " wrong" : "") : "")}
                  disabled={closer.locked} onClick={() => closerPick(i)}>{o}{closer.locked && i === q.a ? <span className="sr-only">{closer.picks[closer.i] === i ? " (your answer, correct)" : " (correct answer)"}</span> : closer.locked && closer.picks[closer.i] === i ? <span className="sr-only"> (your answer, incorrect)</span> : null}</button>
              ); })}
            </div>
            {closer.locked && (
              <p><button type="button" className="gbtn" onClick={closerNext}>
                {closer.i + 1 < pack.closer.length ? "Next question" : "See the readout"}
              </button></p>
            )}
          </div>
        );
      })()}
      {closerDone && (
        <div className="labcard">
          <h4>{verdict(closerDone.right, closerDone.total)}</h4>
          <p>{closerDone.right} of {closerDone.total} on the closer.{closerDone.misses ? " The misses are in your review queue — they'll resurface as Recall prompts." : " Nothing owed to the queue."}</p>
        </div>
      )}
    </div>
  );
}
