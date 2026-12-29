"use client";
/**
 * Training Lab — Label the Gear engine (Wave L1, Oct 18, 2026).
 * React port of the static engine (files/site/lab.js mountLabelPack),
 * mirroring its mechanics exactly: Learn → Drill → Recall → Apply (job
 * calls) → Timed (90 seconds, 10 parts, unlocked by an 80% Recall run);
 * name runs are one-click commitment with a two-strike reveal; misses feed
 * the cross-session spaced queue; runs autosave and resume. Same
 * localStorage keys as the site/app engines, so progress carries across
 * the Desk's surfaces on one device. Scoring via lib/lab-core —
 * deterministic, Tool Roll language only, never pass/fail.
 */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import type { LabPack, LabPart } from "@/lib/lab-data";
import { displayPermutation } from "@/lib/option-permutation";
import {
  drillAnswer, drillStart, mastered, scoreCloser, scoreNameRun, shuffle,
  timedUnlocked, verdict, type DrillState, type LabRecord, type NameEntry,
} from "@/lib/lab-core";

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
function queueDue() {
  const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {});
  const today = new Date().toISOString().slice(0, 10);
  return Object.keys(q).filter((k) => q[k].due <= today).map((k) => ({ key: k, tag: q[k].tag }));
}
function recGet(id: string): LabRecord { return lsGet<Record<string, LabRecord>>(LS_R, {})[id] || {}; }
function recSet(id: string, rec: LabRecord) { const all = lsGet<Record<string, LabRecord>>(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

type Mode = "learn" | "drill" | "recall" | "apply" | "timed";
const MODE_LABEL: Record<Mode, string> = {
  learn: "Learn", drill: "Drill", recall: "Recall", apply: "Apply — job calls", timed: "Timed",
};
interface NameRun { kind: Mode; order: string[]; i: number; entries: NameEntry[]; hintUsed: boolean; wrongHere: number; names: string[] }
interface CloserState { picks: (number | undefined)[]; i: number; locked: boolean }
interface Summary { title: string; body: string }

export default function LabLabeling({ pack }: { pack: LabPack }) {
  const [mode, setModeState] = useState<Mode>("learn");
  const [segId, setSegId] = useState("all");
  const [feed, setFeed] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const fn = (failed: boolean) => setSaveFailed(failed);
    writeListeners.add(fn);
    return () => { writeListeners.delete(fn); };
  }, []);
  const [learnSel, setLearnSel] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [closer, setCloser] = useState<CloserState | null>(null);
  const [closerDone, setCloserDone] = useState<{ right: number; total: number; misses: number } | null>(null);
  const [timedLeft, setTimedLeft] = useState<number | null>(null);
  const [rec, setRec] = useState<LabRecord>({});
  const [run, setRunState] = useState<DrillState | null>(null);
  const [nameRun, setNameRun] = useState<NameRun | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const leftRef = useRef(90);
  const runRef = useRef<DrillState | null>(null);
  const modeRef = useRef<Mode>("learn");
  /* nameRunRef / closerRef mirror the name-run and closer state
   * synchronously on every write (written by setNameRunSync /
   * setCloserSync — the ONLY writers), so answerName / closerPick
   * compose from the CURRENT run even when two picks land inside one
   * JS task: the second pick reads the first pick's write instead of
   * the render-scope snapshot it closed over (stale-closure cure,
   * §6 register — the estate pattern from runRef above). */
  const nameRunRef = useRef<NameRun | null>(null);
  const closerRef = useRef<CloserState | null>(null);
  function setNameRunSync(next: NameRun | null) { nameRunRef.current = next; setNameRun(next); }
  function setCloserSync(next: CloserState | null) { closerRef.current = next; setCloser(next); }

  const vb = pack.vb.split(/\s+/).map(Number);
  const parts = pack.parts || [];
  const partById: Record<string, LabPart> = {};
  parts.forEach((p) => { partById[p.id] = p; });
  const timedOpen = timedUnlocked(rec);

  function stopTimer() { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; } }
  useEffect(() => {
    const raf = requestAnimationFrame(() => setRec(recGet(pack.id)));
    return () => { cancelAnimationFrame(raf); stopTimer(); };
  }, [pack.id]);

  function setRun(next: DrillState | null) { runRef.current = next; setRunState(next); }
  function saveRun() {
    const r = runRef.current;
    if (r) lsSet(LS_RUN + ":" + pack.id, { mode: modeRef.current, run: { queue: r.queue, requeued: r.requeued, misses: r.misses, found: r.found } });
    else lsSet(LS_RUN + ":" + pack.id, null);
  }

  function setMode(m: Mode) {
    stopTimer(); setTimedLeft(null);
    modeRef.current = m;
    setRun(null); setNameRunSync(null);
    setCloserSync(null); setCloserDone(null); setSummary(null); setLearnSel(null); setFeed("");
    setModeState(m);
    if (m === "learn") setSegId("all");
    if (m === "drill" || m === "timed") {
      const saved = lsGet<{ mode: Mode; run: DrillState } | null>(LS_RUN + ":" + pack.id, null);
      let ids = parts.filter((p) => !p.nopin).map((p) => p.id);
      if (m === "timed") ids = shuffle(ids).slice(0, 10);
      if (saved && saved.mode === m && saved.run && saved.run.queue.length) {
        setRun(saved.run);
        setFeed("Resumed where you left off — runs autosave on this device.");
      } else {
        setRun(drillStart(ids));
      }
      if (m === "timed") {
        leftRef.current = 90; setTimedLeft(90);
        timerRef.current = setInterval(() => {
          if (typeof document !== "undefined" && document.hidden) return; // timers pause when the tab does (A-4)
          leftRef.current -= 0.25; setTimedLeft(leftRef.current);
          if (leftRef.current <= 0) finishDrill(true);
        }, 250);
      }
      saveRun();
    }
    if (m === "recall" || m === "apply") { setSegId("all"); startNameRun(m); }
  }

  function startNameRun(kind: Mode) {
    const ids = parts.map((p) => p.id);
    const due = queueDue().filter((d) => d.key.startsWith(pack.id + ":")).map((d) => d.key.split(":")[1]);
    const ordered = shuffle(ids);
    const front = due.filter((id) => ordered.includes(id));
    const order = front.concat(ordered.filter((id) => !front.includes(id)));
    setNameRunSync({ kind, order, i: 0, entries: [], hintUsed: false, wrongHere: 0, names: shuffle(parts.map((x) => x.name)) });
  }
  function answerName(n: string) {
    const cur = nameRunRef.current;
    if (!cur) return;
    const nr: NameRun = { ...cur, entries: cur.entries.slice(), names: cur.names };
    const p = partById[nr.order[nr.i]];
    if (n === p.name) {
      nr.entries.push({ id: p.id, ok: true, hint: nr.hintUsed });
      queueClear(pack.id + ":" + p.id);
      setFeed("✓ " + p.name + " — " + (nr.kind === "apply" && p.apply ? p.apply.note : p.why));
      advanceName(nr);
    } else {
      nr.wrongHere++;
      if (nr.wrongHere === 1) {
        setFeed("Not that one — that's the " + n + ". Try again; a wrong name stays on the table here, the way it does on the job.");
        setNameRunSync(nr);
      } else {
        nr.entries.push({ id: p.id, ok: false, hint: nr.hintUsed });
        queueAdd(pack.id + ":" + p.id, pack.domain);
        setFeed("It's the " + p.name + " — " + p.why + " It's in your review queue for tomorrow.");
        advanceName(nr);
      }
    }
  }
  function advanceName(nr: NameRun) {
    nr.i++; nr.hintUsed = false; nr.wrongHere = 0;
    if (nr.i >= nr.order.length) { setNameRunSync(null); finishNameRun(nr); }
    else { nr.names = shuffle(parts.map((x) => x.name)); setNameRunSync(nr); }
  }
  function finishNameRun(nr: NameRun) {
    const sc = scoreNameRun(nr.entries);
    if (nr.kind === "recall") {
      const r = recGet(pack.id);
      const pct = sc.total ? sc.right / sc.total : 0;
      if (!r.recallBest || pct > r.recallBest) r.recallBest = pct;
      if (sc.clean) {
        r.cleanRecallDays = r.cleanRecallDays || [];
        const d = new Date().toISOString().slice(0, 10);
        if (!r.cleanRecallDays.includes(d)) r.cleanRecallDays.push(d);
      }
      recSet(pack.id, r); setRec(r);
    }
    setSummary({
      title: sc.clean ? "Clean run — every name produced, no hints." : sc.right + " of " + sc.total + " named right.",
      body: nr.kind === "recall"
        ? (mastered(recGet(pack.id))
          ? "★ Mastery stands: clean Recall in two sessions. Timed is yours."
          : sc.clean
            ? "One more clean Recall in a later session makes it mastery — and Timed is now unlocked."
            : "Misses are queued for tomorrow. Recall is the gate to Timed for a reason: speed on top of shaky names is just fast guessing.")
        : "Job calls answered from the situation, not the picture — that's the Apply habit.",
    });
  }

  function onHot(partId: string) {
    const p = partById[partId];
    if (modeRef.current === "learn") { setLearnSel(partId); setSummary(null); return; }
    const cur = runRef.current;
    if ((modeRef.current === "drill" || modeRef.current === "timed") && cur) {
      const draft: DrillState = { queue: cur.queue.slice(), requeued: { ...cur.requeued }, misses: cur.misses.slice(), found: cur.found.slice() };
      const res = drillAnswer(draft, partId);
      if (res.correct) {
        setFeed("✓ " + p.name + " — " + p.fn);
        queueClear(pack.id + ":" + res.target);
      } else {
        setFeed("That's the " + partById[res.tapped || ""].name + ". Find the " + partById[res.target].name + " — it stays on your list.");
        queueAdd(pack.id + ":" + res.target, pack.domain);
      }
      setRun(draft);
      saveRun();
      if (res.finished) finishDrill(false);
    }
  }
  /* L-1 cure (coordinate-input census, 2026-10-27): the hotspot hitboxes
   * (11% of stage width, 44px floor) overlap on dense diagrams, so the
   * button that receives a press at a part's center can be a NEIGHBOR
   * whose hitbox covers that center — the pressed part is then
   * unselectable at its own center. A coordinate-bearing press (mouse /
   * touch: detail > 0) is resolved here to the part whose anchor is
   * nearest the press point, mapped into viewBox space through the
   * stage's own rect (segment zoom included), guarded to the receiving
   * button's hit radius — a press on a part's center therefore selects
   * THAT part at any viewport. Coordinate-less activation (keyboard
   * Enter/Space, synthetic .click()) carries detail 0 and no point: the
   * receiving button's own part stands, exactly as before. */
  function onHotPress(partId: string, e: ReactMouseEvent<HTMLButtonElement>) {
    if (e.detail > 0) {
      const inner = e.currentTarget.closest(".labinner");
      if (inner) {
        const ir = inner.getBoundingClientRect();
        const br = e.currentTarget.getBoundingClientRect();
        if (ir.width > 0 && ir.height > 0) {
          const vx = ((e.clientX - ir.left) / ir.width) * vb[2];
          const vy = ((e.clientY - ir.top) / ir.height) * vb[3];
          let best = partId, bestD = Infinity;
          for (const q of parts) {
            const d = Math.max(Math.abs(q.x - vx), Math.abs(q.y - vy));
            if (d < bestD) { bestD = d; best = q.id; }
          }
          const half = (br.width / 2 / ir.width) * vb[2];
          if (bestD <= half) { onHot(best); return; }
        }
      }
    }
    onHot(partId);
  }
  function finishDrill(expired: boolean) {
    stopTimer(); setTimedLeft(null);
    const r0 = runRef.current;
    const misses = r0 ? r0.misses.length : 0;
    lsSet(LS_RUN + ":" + pack.id, null);
    const total = parts.filter((p) => !p.nopin).length;
    if (modeRef.current === "timed") {
      const found = r0 ? r0.found.length : 0;
      const r = recGet(pack.id);
      if (!expired && found === Math.min(10, total) && (!r.timedBest || misses < (r.timedMisses || 0))) {
        r.timedBest = found; r.timedMisses = misses; recSet(pack.id, r); setRec(r);
      }
      setSummary({
        title: expired ? "Time. The clock is part of the drill — pace is a Tool Roll habit, not a verdict." : "Timed run complete.",
        body: found + " parts found, " + misses + " miss" + (misses === 1 ? "" : "es") + ". Personal bests only — this never leaves your device as a ranking.",
      });
    } else {
      setSummary({
        title: misses === 0 ? "Clean sweep." : "Run complete.",
        body: (misses === 0 ? "Every part found first time. " : misses + " part" + (misses === 1 ? "" : "s") + " needed a second look — those are in your review queue for tomorrow. ") + "Finish the run with the pack's five-question closer.",
      });
    }
    setRun(null);
  }

  function startCloser() { setSummary(null); setLearnSel(null); setCloserDone(null); setCloserSync({ picks: [], i: 0, locked: false }); }
  function closerPick(i: number) {
    const cur = closerRef.current;
    if (!cur || cur.locked) return;
    const picks = cur.picks.slice(); picks[cur.i] = i;
    setCloserSync({ ...cur, picks, locked: true });
    const q = pack.closer[cur.i];
    setFeed((i === q.a ? "Correct. " : "Not quite. ") + q.n);
  }
  /* The closer option buttons carry their index on the element, so
   * this handler is referenced (never inlined) in JSX; the pick itself
   * still reads the closer mirror synchronously at click time. */
  function closerPickFromEvent(e: ReactMouseEvent<HTMLButtonElement>) {
    const i = Number(e.currentTarget.dataset.i);
    if (Number.isInteger(i) && i >= 0) closerPick(i);
  }
  function closerNext() {
    const cur = closerRef.current;
    if (!cur) return;
    setFeed("");
    if (cur.i + 1 < pack.closer.length) setCloserSync({ picks: cur.picks, i: cur.i + 1, locked: false });
    else {
      const sc = scoreCloser(pack.closer, cur.picks);
      sc.misses.forEach((mi) => queueAdd("closer:" + pack.domain + ":" + mi, pack.domain));
      setCloserSync(null);
      setCloserDone({ right: sc.right, total: sc.total, misses: sc.misses.length });
    }
  }

  /* ---------- render ---------- */
  const targetId = (mode === "drill" || mode === "timed") && run && run.queue.length ? run.queue[0]
    : mode === "recall" && nameRun ? nameRun.order[nameRun.i] : null;
  const curPart = targetId ? partById[targetId] : null;
  const applyPart = mode === "apply" && nameRun ? partById[nameRun.order[nameRun.i]] : null;
  const seg = segId === "all" ? null : pack.segments.find((s) => s.id === segId) || null;
  const frameStyle = (() => {
    if (!seg || (mode !== "learn" && mode !== "drill")) return undefined;
    const b = seg.box.split(/\s+/).map(Number);
    const s = Math.min(vb[2] / b[2], vb[3] / b[3]);
    return { transform: `scale(${s})`, transformOrigin: `${((b[0] + b[2] / 2) / vb[2]) * 100}% ${((b[1] + b[3] / 2) / vb[3]) * 100}%` };
  })();
  const timerText = mode === "timed" && curPart ? `⏱ ${Math.max(0, Math.ceil(timedLeft || 0))}s · ` : "";
  const promptText =
    mode === "learn" ? "Tap a part — its name, why it matters, and the job it does."
    : (mode === "drill" || mode === "timed") && curPart
      ? `Show me: ${curPart.name}  (${run ? run.found.length : 0} found)`
    : mode === "recall" ? "The marked part — name it. Commit first; the why comes after."
    : mode === "apply" && applyPart && applyPart.apply ? applyPart.apply.q
    : "";

  return (
    <div>
      <div className="labmodes" role="group" aria-label="Lab modes">
        {pack.modes.map((m) => (
          <button key={m} type="button" className={"labmode" + (mode === m ? " on" : "")} aria-pressed={mode === m}
            disabled={m === "timed" && !timedOpen}
            title={m === "timed" && !timedOpen ? "Timed unlocks after a Recall run at 80% or better — recall first, speed second." : undefined}
            onClick={() => setMode(m as Mode)}>
            {MODE_LABEL[m as Mode]}{m === "timed" && !timedOpen ? <> 🔒<span className="sr-only"> (Timed unlocks after a Recall run at 80% or better — recall first, speed second.)</span></> : ""}
          </button>
        ))}
        {mastered(rec)
          ? <span className="labrec">★ Mastered — clean Recall in two sessions.</span>
          : rec.recallBest
            ? <span className="labrec">Best Recall: {Math.round((rec.recallBest || 0) * 100)}%{rec.timedBest ? ` · Timed best: ${rec.timedBest} clean` : ""}</span>
            : null}
      </div>

      {(mode === "learn" || mode === "drill") && pack.segments.length > 0 && (
        <div className="labsegs" role="group" aria-label="Diagram segments">
          <button type="button" className={"labseg" + (segId === "all" ? " on" : "")} aria-pressed={segId === "all"} onClick={() => setSegId("all")}>Whole diagram</button>
          {pack.segments.map((s) => (
            <button key={s.id} type="button" className={"labseg" + (segId === s.id ? " on" : "")} aria-pressed={segId === s.id} onClick={() => setSegId(s.id)}>{s.name}</button>
          ))}
        </div>
      )}

      {mode === "learn" && parts.some((p) => p.nopin) && (
        <div className="labsegs" role="group" aria-label="Parts taught in text">
          <span className="labseg" aria-hidden="true">Taught in text:</span>
          {parts.filter((p) => p.nopin).map((p) => (
            <button key={p.id} type="button" className={"labseg" + (learnSel === p.id ? " on" : "")} aria-pressed={learnSel === p.id}
              onClick={() => { setLearnSel(p.id); setSummary(null); }}>{p.name}</button>
          ))}
        </div>
      )}

      <div className="labstage" style={{ aspectRatio: `${vb[2]} / ${vb[3]}` }}>
        <div className="labinner" style={frameStyle}>
          <svg viewBox={pack.vb} role="img" aria-label={pack.title + " diagram"} dangerouslySetInnerHTML={{ __html: pack.art }} />
          {parts.filter((p) => !p.nopin).map((p) => (
            <button key={p.id} type="button" className="labhot"
              style={{ left: `${(p.x / vb[2]) * 100}%`, top: `${(p.y / vb[3]) * 100}%` }}
              aria-label={mode === "learn" ? p.name : mode === "drill" || mode === "timed" ? "Part marker" : "The marked part"}
              onClick={(e) => onHotPress(p.id, e)}>
              {/* NO ANSWER CUES (Eric's rule, Nov 6, 2026 — "When you
                  do the drill one it points you the answer by
                  blinking."): Drill and Timed NEVER mark the target —
                  the prompt names the part, the learner finds it, and
                  feedback comes after the attempt. Recall's marked
                  part is the QUESTION (name this part), so it carries
                  the static "asked" marker — no blink, no pulse, no
                  glow. Learn teaches and may highlight freely. */}
              <span className={"labdot" + (run && run.found.includes(p.id) ? " found" : "") + (mode === "recall" && targetId === p.id ? " asked" : "")} />
            </button>
          ))}
        </div>
      </div>

      <p className="labprompt">{timerText && <span aria-live="off">{timerText}</span>}<span aria-live="polite">{promptText}</span></p>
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

      {(mode === "recall" || mode === "apply") && nameRun && (
        <div>
          <div className="labchips">
            {nameRun.names.map((n) => (
              <button key={n} type="button" className="optbtn labchip" onClick={() => answerName(n)}>{n}</button>
            ))}
          </div>
          <button type="button" className="gbtn alt"
            onClick={() => { const cur = nameRunRef.current; if (cur) { setNameRunSync({ ...cur, hintUsed: true }); setFeed("Hint: " + partById[cur.order[cur.i]].fn); } }}>
            Hint — its job, not its name
          </button>
        </div>
      )}

      {mode === "learn" && learnSel && partById[learnSel] && !summary && !closer && (
        <div className="labcard">
          <h4>{partById[learnSel].name}</h4>
          <p>{partById[learnSel].why}</p>
          <p><b>Its job:</b> {partById[learnSel].fn}</p>
        </div>
      )}

      {summary && !closer && !closerDone && (
        <div className="labcard">
          <h4>{summary.title}</h4>
          <p>{summary.body}</p>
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
                <button key={i} type="button" data-i={i}
                  className={"optbtn" + (closer.locked ? (i === q.a ? " right" : closer.picks[closer.i] === i ? " wrong" : "") : "")}
                  disabled={closer.locked} onClick={closerPickFromEvent}>{o}{closer.locked && i === q.a ? <span className="sr-only">{closer.picks[closer.i] === i ? " (your answer, correct)" : " (correct answer)"}</span> : closer.locked && closer.picks[closer.i] === i ? <span className="sr-only"> (your answer, incorrect)</span> : null}</button>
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
