"use client";
/**
 * Training Lab — MAYDAY Transmitter (LAB-F, Wave L3; A-7).
 * React port of the static engine's mountMayday: branching beats with
 * visual banners for every sound cue (no information by audio alone),
 * the transmission builder on LAB-E's composer family (LUNAR/UCAN never
 * marked wrong), the structured debrief, and the clean re-run.
 */
import { useRef, useState } from "react";
import type { LabMayday } from "@/lib/lab-data";
import { scoreTransmission } from "@/lib/lab-core";
import { MAYDAY_DOORS } from "@/lib/lab-door-dressing";
import LabTileArt from "@/components/LabTileArt";

const LS_Q = "pd_lab_queue_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

type Phase = "intro" | "beats" | "build" | "readout" | "debrief";
export default function Mayday({ scenario: sc }: { scenario: LabMayday }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [beat, setBeat] = useState(0);
  const [callBeat, setCallBeat] = useState(-1);
  const [feed, setFeed] = useState("");
  const [fieldAns, setFieldAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    sc.fields.forEach((f) => { o[f.id] = f.multi ? [] : null; });
    return o;
  });
  const b = sc.beats[beat];
  /* FACE ART SEAT (THE LIST C-16, Nov 14, 2026): the scenario's
   * passed tile — the same plate that dresses its door behind the
   * MAYDAY family door (lib/lab-door-dressing) — heads this face
   * as its scene image, in the tile system's standing 4:3 frame.
   * Art only: no logic, text, or flow moves. */
  const door = MAYDAY_DOORS.find((d) => d.id === sc.id);
  const res = phase === "readout" ? scoreTransmission(sc.fields, fieldAns) : null;
  /* beatRef / phaseRef / fieldAnsRef mirror their state slices
   * synchronously on every write (the Sync helpers are the ONLY
   * writers), so choose and toReadout compose from the CURRENT state
   * even when two actions land inside one JS task: a choice pressed
   * after the beat has already advanced within the task is not among
   * the mirrored beat's offered choices and cannot act, and a
   * pick + Transmit in one task scores the pick, not the pre-pick
   * snapshot (stale-closure cure, §6 register). */
  const beatRef = useRef(0);
  const phaseRef = useRef<Phase>("intro");
  const fieldAnsRef = useRef(fieldAns);
  function setBeatSync(n: number) { beatRef.current = n; setBeat(n); }
  function setPhaseSync(p: Phase) { phaseRef.current = p; setPhase(p); }
  function pickField(id: string, i: number) {
    const next = { ...fieldAnsRef.current, [id]: i };
    fieldAnsRef.current = next;
    setFieldAns(next);
  }
  function choose(c: { t: string; out: string; good: boolean }) {
    if (phaseRef.current !== "beats") return;
    const cur = beatRef.current;
    const offered = sc.beats[cur];
    if (!offered || !offered.choices.includes(c)) return;
    setFeed(c.out);
    if (cur === sc.shouldcall && c.good) setCallBeat(cur);
    if (c.t === "Open the transmission builder") { setPhaseSync("build"); return; }
    if (cur + 1 >= sc.beats.length) setPhaseSync("debrief"); else setBeatSync(cur + 1);
  }
  function toReadout() {
    const r = scoreTransmission(sc.fields, fieldAnsRef.current);
    r.elements.forEach((e) => { if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain); else queueClear(sc.id + ":" + e.name); });
    setPhaseSync("readout");
  }
  return (
    <div>
      {door && <LabTileArt tile={door.tile} />}
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>
      {phase === "intro" && (
        <div className="labcard"><p>{sc.brief}</p>
          <p className="labnote">Training aid — your department&apos;s MAYDAY policy is the standard. No information here is carried by audio alone: every sound cue prints as a banner of equal prominence.</p>
          <button type="button" className="gbtn" onClick={() => setPhaseSync("beats")}>Enter the scenario</button></div>
      )}
      {phase === "beats" && b && (
        <div className="labcard"><p className="labnote">{b.banner}</p><p>{b.prompt}</p>
          {b.choices.map((c, i) => (<button key={i} type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => choose(c)}>{c.t}</button>))}
        </div>
      )}
      {phase === "build" && (
        <div className="labform"><p><b>Build the transmission.</b> LUNAR or UCAN — either order is correct, and the choice is never marked wrong. Your department&apos;s format governs on the day.</p>
          {sc.fields.map((f) => (
            <div key={f.id} className="labfield"><span className="labflabel">{f.label}</span>
              <div className="labchips">{f.options.map((o, i) => (
                <button key={i} type="button" className={"optbtn labchip" + (fieldAns[f.id] === i ? " picked" : "")} onClick={() => pickField(f.id, i)}>{o}</button>
              ))}</div></div>
          ))}
          <button type="button" className="gbtn" onClick={toReadout}>Transmit — show the readout</button></div>
      )}
      {phase === "readout" && res && (
        <div className="labcard"><h4>{res.verdict}</h4>
          <ul className="lablist">{res.elements.map((e, i) => (<li key={i}>{e.unscored ? "•" : e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>{e.unscored ? " — your format, never scored" : e.state === "wrong" ? " — said, but not what the IC needs" : e.state === "missed" ? " — not transmitted" : ""}</li>))}</ul>
          <h4>The model transmission</h4><p className="labmodel">{sc.model}</p>
          <button type="button" className="gbtn" onClick={() => { const bi = sc.beats.findIndex((x) => x.choices.some((c) => c.t === "Open the transmission builder")); setBeatSync(bi + 1); setPhaseSync(bi + 1 >= sc.beats.length ? "debrief" : "beats"); }}>Continue — the self-rescue chain</button></div>
      )}
      {phase === "debrief" && (
        <div className="labcard"><h4>Structured debrief</h4>
          <p><b>Where the call belonged:</b> beat {sc.shouldcall + 1} — the low-air moment. {callBeat === sc.shouldcall ? "You sent it there." : "Re-walk the beats and feel where the window was."}</p>
          <ul className="lablist">{sc.debrief.map((d, i) => (<li key={i}>{d}</li>))}</ul>
          <p className="labnote">Mastery here is a clean re-run: same scenario, call at the right beat, complete transmission.</p>
          <button type="button" className="gbtn" onClick={() => { setBeatSync(0); setCallBeat(-1); setFeed(""); setPhaseSync("beats"); }}>Clean re-run — same scenario</button></div>
      )}
    </div>
  );
}
