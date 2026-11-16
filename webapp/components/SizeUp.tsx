"use client";
/**
 * Training Lab — Size-Up Studio player (LAB-A, Wave L2 player).
 * React port of the static engine's mountSizeup: the 360° walk-around
 * (four sides, each read before the report unlocks), the LAB-E composer
 * family, the self-critique step (A-5d), the §2 coverage readout
 * (missed vs reported-but-read-wrong), and the model reveal. Assigned
 * runs (opts.assigned) print the A-5c rule on the readout.
 */
import { useState } from "react";
import type { LabSizeup, LabStudio } from "@/lib/lab-data";
import { scoreTransmission } from "@/lib/lab-core";

const LS_Q = "pd_lab_queue_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

export default function SizeUp({ scenario: sc, smoke, condLabel, assigned }: {
  scenario: LabSizeup;
  smoke?: LabStudio["smokes"][number];
  condLabel?: string;
  assigned?: boolean;
}) {
  const [visited, setVisited] = useState<string[]>([]);
  const [side, setSide] = useState<string | null>(null);
  const [phase, setPhase] = useState<"walk" | "compose" | "critique" | "readout">("walk");
  const [fieldAns, setFieldAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    sc.fields.forEach((f) => { o[f.id] = f.multi ? [] : null; });
    return o;
  });
  const cur = sc.sides.find((s) => s.id === side);
  const res = phase === "readout" ? scoreTransmission(sc.fields, fieldAns) : null;
  function pick(fid: string, multi: boolean | undefined, i: number) {
    setFieldAns((a) => {
      const fields = { ...a };
      if (multi) { const arr = Array.isArray(fields[fid]) ? [...(fields[fid] as number[])] : []; const at = arr.indexOf(i); if (at >= 0) arr.splice(at, 1); else arr.push(i); fields[fid] = arr; }
      else fields[fid] = i;
      return fields;
    });
  }
  function toReadout() {
    const r = scoreTransmission(sc.fields, fieldAns);
    r.elements.forEach((e) => { if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain); else queueClear(sc.id + ":" + e.name); });
    setPhase("readout");
  }
  return (
    <div>
      {phase === "walk" && !cur && (
        <div className="labcard"><p>{sc.brief}</p>
          {smoke && <p className="labnote"><b>Smoke preset:</b> {smoke.label} — {smoke.note}</p>}
          {condLabel && <p className="labnote"><b>Conditions:</b> {condLabel}</p>}
          <p>Walk the building. The report unlocks when all four sides have been read.</p>
          <div className="labchips">{sc.sides.map((sd) => (
            <button key={sd.id} type="button" className={"optbtn labchip" + (visited.includes(sd.id) ? " picked" : "")} onClick={() => { if (!visited.includes(sd.id)) setVisited([...visited, sd.id]); setSide(sd.id); }}>{sd.name}{visited.includes(sd.id) ? " ✓" : ""}</button>
          ))}</div>
          {visited.length === 4 && <button type="button" className="gbtn" onClick={() => setPhase("compose")}>All four sides read — compose the report</button>}
        </div>
      )}
      {phase === "walk" && cur && (
        <div className="labcard"><h4>{cur.name}</h4>
          <div className="labstage" style={{ aspectRatio: "400/300" }}>
            <svg viewBox="0 0 400 300" role="img" aria-label={cur.name} style={{ width: "100%" }} dangerouslySetInnerHTML={{ __html: cur.art }} />
          </div>
          <p>{cur.obs}</p>
          {/* LABEL CURE (CD ruling, Nov 14, 2026): the "teaching
              drawing" line struck whole — the seated art is the
              generated photographic re-make, and the face's label
              tells that truth in the estate's standing Kling form
              (the InspectionSceneRunner label: generated scenes,
              labeled in-course as such). */}
          <p className="labnote">Generated training scene — a generated ranch house, seated for training. Read what the frame shows; the key is built from the frame itself.</p>
          <button type="button" className="gbtn alt" onClick={() => setSide(null)}>Back to the walk ({visited.length}/4 sides)</button>
        </div>
      )}
      {phase === "compose" && (
        <div className="labform"><p><b>Compose the size-up report.</b> Structured fields are what the Desk can check (§2 coverage rubric); your own transmission is kept unscored for the model comparison.</p>
          {sc.fields.map((f) => (
            <div key={f.id} className="labfield"><span className="labflabel">{f.label}</span>
              <div className="labchips">{f.options.map((o, i) => {
                const picked = f.multi ? (fieldAns[f.id] as number[] | null)?.includes(i) : fieldAns[f.id] === i;
                return (<button key={i} type="button" className={"optbtn labchip" + (picked ? " picked" : "")} onClick={() => pick(f.id, f.multi, i)}>{o}</button>);
              })}</div></div>
          ))}
          <button type="button" className="gbtn" onClick={() => setPhase("critique")}>Review my report</button></div>
      )}
      {phase === "critique" && (
        <div className="labcard"><h4>Self-critique first (A-5d)</h4>
          <p>Read your report once as the next company hearing it. What is missing that they need? Commit to the critique — then take the readout.</p>
          <button type="button" className="gbtn" onClick={toReadout}>Show the readout</button></div>
      )}
      {phase === "readout" && res && (
        <div className="labcard"><h4>{res.verdict}</h4>
          <ul className="lablist">{res.elements.map((e, i) => (<li key={i}>{e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>{e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : ""}</li>))}</ul>
          <h4>The model size-up</h4><p className="labmodel">{sc.model}</p><p>{sc.notes}</p>
          <p className="labnote">{sc.smokeNote}</p>
          {assigned && <p className="labnote"><b>Assigned run:</b> you have seen the full readout and the full model — that was the deal (RUN FIRST, REVEAL FULLY). Saving this run and keeping its miss-queue is what an account is for.</p>}
        </div>
      )}
    </div>
  );
}
