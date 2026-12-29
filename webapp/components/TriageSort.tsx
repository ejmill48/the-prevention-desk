"use client";
/**
 * Training Lab — Triage Sort (LAB-D, Wave L2; A-11 build notes).
 * React port of the static engine's mountTriage: one patient card at a
 * time, stepwise finding reveal, fixed category grid (word + symbol +
 * color, never color alone), one-step Undo, MCI set resumable. Every
 * patient resolves with the algorithm step that decided it. Practice
 * counts only — never a grade; local protocol governs on the day.
 */
import { useRef, useState } from "react";
import type { LabTriage } from "@/lib/lab-data";
import { triageScore } from "@/lib/lab-core";

const LS_Q = "pd_lab_queue_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

const CATS: [string, string][] = [["red", "■ RED — Immediate"], ["yellow", "▲ YELLOW — Delayed"], ["green", "● GREEN — Minor"], ["black", "◆ BLACK — Expectant"]];
type Mode = "learn" | "drill" | "mci";

export default function TriageSort({ set }: { set: LabTriage }) {
  const [mode, setMode] = useState<Mode>("learn");
  const [order, setOrder] = useState(() => set.patients.slice(0, 6));
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [feed, setFeed] = useState("");
  const [undoStack, setUndoStack] = useState<{ id: string; idx: number }[]>([]);
  /* idxRef mirrors the patient index synchronously on every write, so
   * assign() tags the patient who is actually current — two tags inside
   * one JS task must tag two patients, not re-tag the first from a stale
   * render-scope idx (stale-closure cure, census S-4). */
  const idxRef = useRef(0);

  function start(m: Mode) {
    setMode(m); setIdx(0); idxRef.current = 0; setRevealed(0); setPicks({}); setFeed(""); setUndoStack([]);
    setOrder(m === "learn" ? set.patients.slice(0, 6) : m === "drill" ? [...set.patients].sort(() => Math.random() - 0.5).slice(0, 10) : set.patients);
  }
  const p = order[idx];
  function assign(cat: string) {
    const curIdx = idxRef.current;
    const cur = order[curIdx];
    if (!cur) return;
    setPicks((prev) => ({ ...prev, [cur.id]: cat }));
    setUndoStack((s) => [...s, { id: cur.id, idx: curIdx }]);
    const ok = cat === cur.cat;
    setFeed((ok ? "✓ " : `✗ Tagged ${cat.toUpperCase()} — the algorithm says ${cur.cat.toUpperCase()}. `) + cur.why + (cur.step ? ` Deciding step: ${cur.step}.` : ""));
    if (!ok) queueAdd(set.id + ":" + cur.id, set.domain); else queueClear(set.id + ":" + cur.id);
    idxRef.current = curIdx + 1;
    setIdx(curIdx + 1); setRevealed(0);
  }
  function undo() {
    const prev = undoStack[undoStack.length - 1];
    if (!prev) return;
    setUndoStack(undoStack.slice(0, -1));
    setPicks((pk) => { const n = { ...pk }; delete n[prev.id]; return n; });
    idxRef.current = prev.idx;
    setIdx(prev.idx); setRevealed(0);
  }
  const done = idx >= order.length;
  const res = done ? triageScore(order, order.map((x) => picks[x.id])) : null;
  return (
    <div>
      <div className="labmodes">
        {(["learn", "drill", "mci"] as Mode[]).map((m) => (
          <button key={m} type="button" className={"labmode" + (mode === m ? " on" : "")} aria-pressed={mode === m} onClick={() => start(m)}>
            {m === "learn" ? "Learn (coach on)" : m === "drill" ? "Drill — 10 patients" : "MCI set — all 30"}
          </button>
        ))}
      </div>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>
      {!done && p ? (
        <div className="labcard">
          <h4>Patient {idx + 1} of {order.length}</h4>
          <p><b>{p.name}</b></p>
          {p.steps.map((s, i) => (<p key={i} style={{ display: i <= revealed ? "" : "none" }}>{i + 1}. {s}</p>))}
          {revealed < p.steps.length - 1 && (<button type="button" className="gbtn alt" onClick={() => setRevealed(revealed + 1)}>Reveal the next finding</button>)}
          {mode === "learn" && (<p className="labnote">Coach: Can they walk? Breathing? Rate over 30 (R)? Pulse/refill (P)? Follows commands (M)? The FIRST failed step decides the tag.</p>)}
          <div className="labchips">
            {CATS.map(([cat, label]) => (<button key={cat} type="button" className="optbtn labchip" onClick={() => assign(cat)}>{label}</button>))}
          </div>
          {idx > 0 && (<button type="button" className="gbtn alt" onClick={undo}>↩ Undo last tag</button>)}
        </div>
      ) : res ? (
        <div className="labcard">
          <h4>{res.right === res.total ? "Every patient sorted by the algorithm." : res.right >= res.total - 2 ? "One or two to re-walk." : "The steps are the discipline."}</h4>
          <p>You placed {res.right} of {res.total} where START places them. That is a practice count, not a grade — triage on the day runs on your local protocol, with a team. Missed patients are in your review queue for tomorrow.</p>
          <button type="button" className="gbtn alt" onClick={() => start(mode)}>Run it again</button>
        </div>
      ) : null}
    </div>
  );
}
