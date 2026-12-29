"use client";
/**
 * Training Lab — Plan Review Label Lab (LAB-H, Wave L3; A-4/A-9).
 * React port of the static engine's mountFind: Learn mode names the
 * egress components; Find mode runs room-by-room tiled (the room is
 * framed via the SVG viewBox), every tap resolving with its CODE CHECK
 * citation. Compliant near-miss taps teach discrimination and are never
 * scored against the student. ICC placements print the §2c line.
 */
import { useState } from "react";
import type { LabPlan } from "@/lib/lab-data";
import { findScore } from "@/lib/lab-core";
import { displayPermutation } from "@/lib/option-permutation";

const LS_Q = "pd_lab_queue_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

export default function PlanFind({ plan }: { plan: LabPlan }) {
  const [mode, setMode] = useState<"learn" | "find">("learn");
  const [room, setRoom] = useState(plan.segments[0].id);
  const [tapped, setTapped] = useState<string[]>([]);
  const [feed, setFeed] = useState("");
  const [closerPicks, setCloserPicks] = useState<(number | null)[]>(plan.closer.map(() => null));
  const [closerDone, setCloserDone] = useState(false);
  const seg = plan.segments.find((s) => s.id === room) || plan.segments[0];
  const res = findScore(plan, tapped);

  function onTap(id: string) {
    const e = plan.parts.find((x) => x.id === id);
    if (!e) return;
    if (mode === "learn") { setFeed(`${e.name} — ${e.why}${e.cite ? ` [${e.cite}]` : ""}`); return; }
    /* Functional update: two taps inside one JS task must both land —
     * spreading the render-scope tapped array drops the first tap
     * (stale-closure cure, census S-5). */
    setTapped((prev) => (prev.includes(id) ? prev : [...prev, id]));
    if (e.violation) { setFeed(`✓ FINDING — ${e.name}. ${e.why} [${e.cite}]`); queueClear(plan.id + ":" + id); }
    else { setFeed(`Not a violation — ${e.name}. ${e.why}${e.cite ? ` [${e.cite}]` : ""} Discrimination is half the skill.`); queueAdd(plan.id + ":" + id, plan.domain); }
  }
  const vb = plan.vb.split(/\s+/).map(Number);
  return (
    <div>
      <div className="labmodes">
        <button type="button" className={"labmode" + (mode === "learn" ? " on" : "")} aria-pressed={mode === "learn"} onClick={() => { setMode("learn"); setTapped([]); }}>Learn — components named</button>
        <button type="button" className={"labmode" + (mode === "find" ? " on" : "")} aria-pressed={mode === "find"} onClick={() => { setMode("find"); setTapped([]); }}>Find — hunt the violations</button>
      </div>
      {plan.jobskillsline && <p className="labnote">{plan.jobskillsline}</p>}
      <div className="labchips">
        {plan.segments.map((s) => {
          const inRoom = plan.parts.filter((e) => e.room === s.id);
          const f = inRoom.filter((e) => e.violation && tapped.includes(e.id)).length;
          const tv = inRoom.filter((e) => e.violation).length;
          return (<button key={s.id} type="button" className={"optbtn labchip" + (room === s.id ? " picked" : "")} aria-pressed={room === s.id} onClick={() => setRoom(s.id)}>{s.name}{mode === "find" ? ` (${f}/${tv} found)` : ""}</button>);
        })}
      </div>
      <div className="labstage" style={{ aspectRatio: `${vb[2]} / ${vb[3]}`, position: "relative", overflow: "hidden" }}>
        <svg viewBox={seg.box} role="img" aria-label={`${plan.title} — ${seg.name}`} style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: plan.art }} />
        {plan.parts.filter((e) => e.room === room).map((e) => (
          <button key={e.id} type="button" className="labhot" aria-label={mode === "learn" ? e.name : "Plan element — tap to judge"}
            style={{ left: `${((e.x - Number(seg.box.split(/\s+/)[0])) / Number(seg.box.split(/\s+/)[2])) * 100}%`, top: `${((e.y - Number(seg.box.split(/\s+/)[1])) / Number(seg.box.split(/\s+/)[3])) * 100}%`, position: "absolute" }}
            onClick={() => onTap(e.id)}>
            <span className={"labdot" + (tapped.includes(e.id) ? " found" : "")} />
          </button>
        ))}
      </div>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>
      {mode === "find" && (
        <div className="labcard">
          <h4>Room check — {seg.name}</h4>
          <p>{res.found.length} of {res.totalViolations} planted findings tapped so far{res.falseTaps.length ? `; ${res.falseTaps.length} compliant element(s) tapped (explained above — discrimination practice, not a penalty)` : ""}.</p>
          {res.missed.length > 0 ? (
            <button type="button" className="gbtn alt" onClick={() => { setFeed("Still planted: " + res.missed.map((e) => `${e.name} (${e.cite})`).join(" · ")); res.missed.forEach((e) => queueAdd(plan.id + ":" + e.id, plan.domain)); }}>Check this plan — reveal what I missed</button>
          ) : (
            <>
              <p><b>Plan clean — every planted finding caught.</b></p>
              {!closerDone ? plan.closer.map((q, i) => (
                <div key={i} className="labfield"><span className="labflabel">{q.q}</span>
                  <div className="labchips">{displayPermutation(`lab-closer:${plan.id}:${i}`, q.o.length).map((oi) => { const o = q.o[oi]; return (
                    <button key={oi} type="button" className={"optbtn labchip" + (closerPicks[i] === oi ? " picked" : "")} aria-pressed={closerPicks[i] === oi} onClick={() => setCloserPicks((prev) => { const n = [...prev]; n[i] = oi; return n; })}>{o}</button>
                  ); })}</div>
                  {closerPicks[i] !== null && <p className="labnote">{closerPicks[i] === q.a ? "✓ " : "✗ "}{q.n}</p>}
                </div>
              )) : null}
              {!closerDone && <button type="button" className="gbtn" onClick={() => setCloserDone(true)}>Finish the closer</button>}
              {closerDone && <p>Closer complete — {closerPicks.filter((v, i) => v === plan.closer[i].a).length} of {plan.closer.length} on the first read. A practice count, never a grade.</p>}
            </>
          )}
        </div>
      )}
    </div>
  );
}
