"use client";
/**
 * Training Lab — Radio Reports (LAB-E, Wave L1 stage 4).
 * React port of the static engine's mountRadio: scenario -> structured
 * composer -> self-critique step -> deterministic coverage readout
 * (lib/lab-core scoreRadio: hit / reported-but-read-wrong / missed, Desk
 * Check verdict, never a percentage, never pass/fail) -> model reveal.
 * The transmission box is the student's own words — kept for the model
 * comparison, never scored. Typed practice is v1 and says so in-product.
 */
import { useState } from "react";
import type { LabRadio } from "@/lib/lab-data";
import { scoreRadio, type RadioAnswers } from "@/lib/lab-core";

const LS_Q = "pd_lab_queue_v1";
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

type Phase = "compose" | "critique" | "readout";

export default function RadioReport({ scenario }: { scenario: LabRadio }) {
  const [phase, setPhase] = useState<Phase>("compose");
  const [ans, setAns] = useState<RadioAnswers>(() => {
    const fields: RadioAnswers["fields"] = {};
    scenario.fields.forEach((f) => { fields[f.id] = f.multi ? [] : null; });
    return { unit: "", address: "", fields, transmission: "" };
  });

  function pick(fid: string, multi: boolean | undefined, i: number) {
    setAns((a) => {
      const fields = { ...a.fields };
      if (multi) {
        const arr = Array.isArray(fields[fid]) ? [...(fields[fid] as number[])] : [];
        const at = arr.indexOf(i);
        if (at >= 0) arr.splice(at, 1); else arr.push(i);
        fields[fid] = arr;
      } else fields[fid] = i;
      return { ...a, fields };
    });
  }

  const readout = phase === "readout" ? scoreRadio(scenario, ans) : null;

  function toReadout() {
    const sc = scoreRadio(scenario, ans);
    sc.elements.forEach((e) => {
      if (e.state !== "hit") queueAdd(scenario.id + ":" + e.name, scenario.domain);
      else queueClear(scenario.id + ":" + e.name);
    });
    setPhase("readout");
  }

  if (phase === "critique") {
    return (
      <div className="labcard">
        <h4>Before you send it</h4>
        <p>Read your transmission once, the way the next company will hear it — once, on a noisy
          channel, with no rewind. Anything they need that you didn&apos;t say? That&apos;s the
          self-critique the good reports are built on.</p>
        <button type="button" className="gbtn alt" onClick={() => setPhase("compose")}>Keep editing</button>{" "}
        <button type="button" className="gbtn" onClick={toReadout}>Send it — show the readout</button>
      </div>
    );
  }

  if (phase === "readout" && readout) {
    return (
      <div className="labcard">
        <h4>{readout.verdict}</h4>
        <ul className="lablist">
          {readout.elements.map((e) => (
            <li key={e.name}>
              {e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>
              {e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : ""}
            </li>
          ))}
        </ul>
        <p><b>Concision:</b> your report carried {readout.hit} of {readout.total} elements. The
          model carries all {readout.total} in one transmission — completeness without padding
          is the skill.</p>
        <h4>The model transmission</h4>
        <p className="labmodel">{scenario.model}</p>
        <p>{scenario.notes}</p>
        <button type="button" className="gbtn alt" onClick={() => setPhase("compose")}>Run it again</button>
      </div>
    );
  }

  return (
    <div className="labform">
      <p>{scenario.brief}</p>
      <p className="labnote">Compose the initial radio report the way your first transmission
        should sound. The structured fields are what the Desk can check; the transmission box is
        your own words, kept for the model comparison. Typed practice is v1 — it builds the
        shape of the report; it does not by itself prove oral readiness.</p>
      <label className="labfield">Your unit
        <input type="text" placeholder="e.g., Engine 12" enterKeyHint="next" value={ans.unit}
          onChange={(e) => setAns({ ...ans, unit: e.target.value })} />
      </label>
      <label className="labfield">Address / location
        <input type="text" placeholder="Street address or block" enterKeyHint="next" value={ans.address}
          onChange={(e) => setAns({ ...ans, address: e.target.value })} />
      </label>
      {scenario.fields.map((f) => (
        <div className="labfield" key={f.id}>
          <span className="labflabel">{f.label}</span>
          <div className="labchips">
            {f.options.map((o, i) => {
              const picked = f.multi
                ? (ans.fields[f.id] as number[] | undefined)?.includes(i)
                : ans.fields[f.id] === i;
              return (
                <button key={i} type="button" className={"optbtn labchip" + (picked ? " picked" : "")} aria-pressed={Boolean(picked)}
                  onClick={() => pick(f.id, f.multi, i)}>{o}</button>
              );
            })}
          </div>
        </div>
      ))}
      <label className="labfield">Say it like you&apos;d transmit it (your words — not scored, kept for the comparison)
        <textarea rows={3} value={ans.transmission}
          onChange={(e) => setAns({ ...ans, transmission: e.target.value })} />
      </label>
      <button type="button" className="gbtn" onClick={() => setPhase("critique")}>Review my report</button>
    </div>
  );
}
