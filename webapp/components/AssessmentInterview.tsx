"use client";
/**
 * Training Lab — The Assessment Interview (OPQRST & SAMPLE).
 * Engine for the `interview` kind (design + content of record:
 * Division, Nov 6, 2026; PLI-discharged whole; SME-passed as
 * designed by Eric, Entry 4920). A playable history: the primary
 * gate enforces the EMT Intro's order before any history unlocks;
 * the dual-grid ledger records every element with its gather-state
 * as a first-class value (gathered · gathered, led · gathered late ·
 * partial · provisional · unconfirmed · not obtainable · missed);
 * gated decisions check the ledger, never the learner's confidence;
 * the debrief is the authored replay — no percentage, no score, no
 * verdict, no outcome narrated, anywhere.
 *
 * Acceptance shape (design §8): the interview always starts at the
 * primary gate on mount — no state is restored into a live
 * interview, and no deep link carries one; the device store holds
 * COMPLETED records only. A provisional element never satisfies a
 * gate's requirement.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  HISTORIAN_CARD,
  NOT_HISTORY_CARD,
  OPQRST_CARDS,
  SAMPLE_CARDS,
  VITALS_CARD,
  type GatherState,
  type InterviewPatient,
  type InterviewSet,
} from "@/lib/interview-data";
import { displayPermutation } from "@/lib/option-permutation";

function clockDeadline(min: number): number { return Date.now() + min * 60000; }

const LS_REC = "pd_interviews_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }

type Mode = "learn" | "practice";
type Phase = "gate" | "play" | "debrief";
interface LedgerEntry { state: GatherState; answer: string; source: string }
type Ledger = Record<string, LedgerEntry>;

const STATE_LABEL: Record<GatherState, string> = {
  gathered: "gathered",
  "gathered-led": "gathered, led",
  "gathered-late": "gathered late",
  partial: "partial — re-ask to complete",
  provisional: "provisional (sourced)",
  unconfirmed: "unconfirmed source",
  "not-obtainable": "not obtainable",
  missed: "missed",
};
const LANDED: GatherState[] = ["gathered", "gathered-led", "gathered-late", "provisional", "unconfirmed", "not-obtainable"];

function teachingFor(ref: string, framework: string): string {
  if (framework === "vitals") return VITALS_CARD;
  const card = (framework === "opqrst" ? OPQRST_CARDS : SAMPLE_CARDS).find((c) => c.key === ref);
  return card ? `${card.element} — the question that gathers it: ${card.question} · What it decides: ${card.decides}` : "";
}

export default function AssessmentInterview({ set, plus }: { set: InterviewSet; plus: boolean }) {
  const [mode, setMode] = useState<Mode>("learn");
  const [patientId, setPatientId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("gate");
  const [ledger, setLedger] = useState<Ledger>({});
  const [feed, setFeed] = useState("");
  const [selKey, setSelKey] = useState<string | null>(null);
  const [beat, setBeat] = useState(false);
  const [reasked, setReasked] = useState<ReadonlySet<string>>(new Set());
  const [refusedFor, setRefusedFor] = useState<ReadonlySet<string>>(new Set());
  const [closes, setCloses] = useState<Record<string, { text: string; carries: string }>>({});
  const [clockMin, setClockMin] = useState(0);
  const [clockLeft, setClockLeft] = useState<number | null>(null);
  const [clockOn, setClockOn] = useState(false);
  const [records, setRecords] = useState<Record<string, { when: string; states: Record<string, string> }>>(() => lsGet(LS_REC, {}));
  const clockEndRef = useRef(0);

  const patient: InterviewPatient | null = set.patients.find((p) => p.id === patientId) ?? null;

  function start(p: InterviewPatient, m: Mode) {
    setMode(m); setPatientId(p.id); setPhase("gate"); setLedger({}); setFeed("");
    setSelKey(null); setBeat(false); setReasked(new Set()); setRefusedFor(new Set()); setCloses({});
    if (m === "practice" && clockMin > 0) {
      clockEndRef.current = clockDeadline(clockMin);
      setClockLeft(clockMin * 60); setClockOn(true);
    } else { setClockLeft(null); setClockOn(false); }
  }

  function gatePick(correct: boolean, response: string) {
    if (!patient) return;
    if (!correct) { setFeed(patient.primaryGate.refuseLine); return; }
    setFeed(response); setPhase("play");
  }

  function landedCount(l: Ledger): number {
    return Object.values(l).filter((e) => LANDED.includes(e.state)).length;
  }

  function ask(elKey: string, optIdx: number) {
    if (!patient) return;
    const el = elKey === "V" ? patient.vitals : patient.elements.find((e) => e.key === elKey);
    if (!el) return;
    const opt = el.options[optIdx];
    if (!opt) return;
    let text = opt.response;
    if (opt.gatherState) {
      const prev = ledger[elKey];
      let state: GatherState = opt.gatherState;
      if (state === "gathered" && refusedFor.has(elKey) && !prev) state = "gathered-late";
      const next: Ledger = { ...ledger, [elKey]: { state, answer: opt.response, source: opt.source ?? "patient" } };
      if (beat && patient.evolutionBeat.reopens.includes(elKey) && prev) {
        setReasked((s) => new Set(s).add(elKey));
      }
      setLedger(next);
      if (!beat && landedCount(next) >= patient.evolutionBeat.triggerCount) {
        setBeat(true);
        text = opt.response + "\n\n" + patient.evolutionBeat.text;
      }
    }
    setFeed(text);
  }

  function gateCheck(requires?: string[], requiresReask?: string[]): string[] {
    const missing: string[] = [];
    for (const k of requires ?? []) {
      const e = ledger[k];
      if (!e || !LANDED.includes(e.state) || e.state === "provisional" || e.state === "unconfirmed" || e.state === "partial") missing.push(k);
    }
    for (const k of requiresReask ?? []) {
      if (!reasked.has(k)) missing.push(k + " (re-asked)");
    }
    return missing;
  }

  function attemptClose(closeId: string) {
    if (!patient) return;
    const close = patient.closes.find((c) => c.id === closeId);
    if (!close) return;
    const missing = gateCheck(close.requires, close.requiresReask);
    if (missing.length) {
      setRefusedFor((s) => { const n = new Set(s); for (const k of close.requires ?? []) n.add(k); return n; });
      setFeed(close.refuseText ?? "The ledger is checked first — an element this decision gates on has not been gathered.");
      return;
    }
    setSelKey("close:" + closeId);
  }

  function pickClose(closeId: string, text: string, carries: string) {
    setCloses((c) => ({ ...c, [closeId]: { text, carries } }));
    setFeed(carries); setSelKey(null);
  }

  function finish() {
    if (!patient) return;
    const states: Record<string, string> = {};
    for (const el of [...patient.elements, patient.vitals]) states[el.key] = ledger[el.key]?.state ?? "missed";
    const all = { ...lsGet<Record<string, { when: string; states: Record<string, string> }>>(LS_REC, {}), [patient.id]: { when: new Date().toISOString().slice(0, 10), states } };
    lsSet(LS_REC, all); setRecords(all);
    setPhase("debrief"); setClockLeft(null); setClockOn(false);
  }

  /* The practice clock: a self-set countdown whose only job is to
   * close the interview to the debrief when it runs out — pressure,
   * never a score, and expiry is not a failure (design §3). All
   * state writes happen inside the interval callback. */
  useEffect(() => {
    if (!clockOn) return;
    const iv = setInterval(() => {
      const left = Math.max(0, Math.round((clockEndRef.current - Date.now()) / 1000));
      setClockLeft(left);
      if (left <= 0) { clearInterval(iv); finish(); }
    }, 500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockOn]);

  const selElement = patient && selKey && selKey !== "V" && !selKey.startsWith("close:")
    ? patient.elements.find((e) => e.key === selKey) : null;
  const selVitals = patient && selKey === "V" ? patient.vitals : null;
  const selClose = patient && selKey?.startsWith("close:") ? patient.closes.find((c) => c.id === selKey.slice(6)) : null;

  return (
    <div>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>{set.scopeFence}</p>
      <p style={{ maxWidth: 680, color: "var(--slate)" }}>{set.vitalsFence}</p>
      <p className="pairline">{set.protocolLine}</p>

      {!patient && (
        <div>
          <h2 style={{ marginTop: 24 }}>The patients</h2>
          <div className="cards">
            {set.patients.map((p) => {
              const locked = p.tier === "plus" && !plus;
              return (
                <div className="card" key={p.id}>
                  <span className="status">{p.difficulty}{p.tier === "plus" ? " · PLUS" : " · Free members"}</span>
                  <h3>{p.title}</h3>
                  <p>{p.presentation}</p>
                  {locked ? (
                    <p className="labnote">🔒 This patient rides with PLUS — and with the EMT packet, as Triage Sort does. Patient 1 is the member taste, in full.</p>
                  ) : (
                    <div className="labmodes">
                      <button type="button" className="labmode" onClick={() => start(p, "learn")}>Learn — coach on</button>
                      <button type="button" className="labmode" onClick={() => start(p, "practice")}>Practice</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="labnote" style={{ marginTop: 12 }}>
            Practice mode carries an optional clock of your own making — pressure, never a score; when it runs out the interview closes to the debrief, without failure.{" "}
            <label>Clock:{" "}
              <select value={clockMin} onChange={(e) => setClockMin(Number(e.target.value))}>
                <option value={0}>none</option><option value={5}>5 min</option><option value={10}>10 min</option><option value={15}>15 min</option>
              </select>
            </label>
          </p>
          <div className="labcard" style={{ marginTop: 16 }}>
            <h4>The frameworks, at their pins</h4>
            <p><b>OPQRST</b> — {OPQRST_CARDS.map((c) => `${c.key} ${c.element}`).join(" · ")}</p>
            <p><b>SAMPLE</b> — {SAMPLE_CARDS.map((c) => `${c.key} ${c.element}`).join(" · ")}</p>
            <p>{HISTORIAN_CARD}</p>
            <p>{NOT_HISTORY_CARD}</p>
            <p>{VITALS_CARD}</p>
          </div>
        </div>
      )}

      {patient && phase === "gate" && (
        <div className="labcard">
          <h4>{patient.title}</h4>
          <p>{patient.presentation}</p>
          <p className="labnote">Historians: {patient.historians.map((h) => `${h.name} (${h.role})`).join(" · ")}</p>
          <p><b>{patient.primaryGate.prompt}</b></p>
          <div className="labchips">
            {displayPermutation(`interview-gate:${patient.id}`, patient.primaryGate.options.length).map((oi) => { const o = patient.primaryGate.options[oi]; return (
              <button key={oi} type="button" className="optbtn labchip" onClick={() => gatePick(o.correct, o.response)}>{o.text}</button>
            ); })}
          </div>
          <p className="labfeed" role="status" aria-live="polite">{feed}</p>
          <button type="button" className="gbtn alt" onClick={() => setPatientId(null)}>← Back to the patients</button>
        </div>
      )}

      {patient && phase === "play" && (
        <div>
          <p className="labfeed" role="status" aria-live="polite" style={{ whiteSpace: "pre-wrap" }}>{feed}</p>
          {clockLeft !== null && <p className="labnote">Your clock: {Math.floor(clockLeft / 60)}:{String(clockLeft % 60).padStart(2, "0")} — pressure, never a score.</p>}

          <div className="cards" style={{ marginBottom: 16 }}>
            <div className="card">
              <h4 style={{ marginTop: 0 }}>OPQRST ledger</h4>
              {patient.elements.filter((e) => e.framework === "opqrst").map((e) => (
                <p key={e.key} style={{ margin: "4px 0" }}><b>{e.key}</b> {e.label} — {ledger[e.key] ? STATE_LABEL[ledger[e.key].state] : "not yet asked"}{reasked.has(e.key) ? " · re-asked after the change" : ""}</p>
              ))}
            </div>
            <div className="card">
              <h4 style={{ marginTop: 0 }}>SAMPLE ledger</h4>
              {patient.elements.filter((e) => e.framework === "sample").map((e) => (
                <p key={e.key} style={{ margin: "4px 0" }}><b>{e.label}</b> — {ledger[e.key] ? STATE_LABEL[ledger[e.key].state] : "not yet asked"}</p>
              ))}
              <p style={{ margin: "4px 0" }}><b>Vitals</b> — {ledger.V ? STATE_LABEL[ledger.V.state] : "not yet taken"}</p>
            </div>
          </div>

          <h3>Ask OPQRST · Take SAMPLE · Take vitals</h3>
          <div className="labchips">
            {patient.elements.map((e) => (
              <button key={e.key} type="button" className={"optbtn labchip" + (selKey === e.key ? " on" : "")} aria-pressed={selKey === e.key} onClick={() => setSelKey(e.key)}>
                {e.framework === "opqrst" ? e.key + " — " : ""}{e.label}
              </button>
            ))}
            <button type="button" className={"optbtn labchip" + (selKey === "V" ? " on" : "")} aria-pressed={selKey === "V"} onClick={() => setSelKey("V")}>Take vitals</button>
          </div>

          {(selElement || selVitals) && (() => {
            const el = (selElement ?? selVitals)!;
            return (
              <div className="labcard">
                <h4>{el.label} — what it decides: {el.decides}</h4>
                {mode === "learn" && <p className="labnote">Coach: {teachingFor(el.teachingCardRef, el.framework)}</p>}
                {mode === "practice" && <p className="labnote">Reference: {teachingFor(el.teachingCardRef, el.framework)}</p>}
                <div className="labchips">
                  {displayPermutation(`interview-ask:${patient.id}:${el.framework}:${el.key}`, el.options.length)
                    .filter((idx) => !el.options[idx].afterBeat || beat)
                    .map((idx) => (
                      <button key={idx} type="button" className="optbtn labchip" onClick={() => ask(el.key, idx)}>{el.options[idx].text}</button>
                    ))}
                </div>
                {ledger[el.key] && <p style={{ marginTop: 8 }}><i>{ledger[el.key].answer}</i> <span className="labnote">({STATE_LABEL[ledger[el.key].state]} · source: {ledger[el.key].source})</span></p>}
              </div>
            );
          })()}

          <h3 style={{ marginTop: 24 }}>Close and decide</h3>
          <div className="labchips">
            {patient.closes.map((c) => (
              <button key={c.id} type="button" className="optbtn labchip" onClick={() => attemptClose(c.id)}>
                {closes[c.id] ? "✓ " : ""}{c.id === "picture" ? "The working picture" : c.id === "drug-assist" ? "The drug-assist decision" : "Transport priority"}
              </button>
            ))}
          </div>
          {selClose && (
            <div className="labcard">
              <h4>{selClose.prompt}</h4>
              <div className="labchips">
                {displayPermutation(`interview:${patient.id}:close:${selClose.id}`, selClose.options.length).map((oi) => { const o = selClose.options[oi]; return (
                  <button key={oi} type="button" className="optbtn labchip" onClick={() => pickClose(selClose.id, o.text, o.carries)}>{o.text}</button>
                ); })}
              </div>
            </div>
          )}
          <p style={{ marginTop: 16 }}>
            <button type="button" className="gbtn" onClick={finish}>Close the interview — to the debrief</button>{" "}
            <button type="button" className="gbtn alt" onClick={() => setPatientId(null)}>Leave this patient</button>
          </p>
        </div>
      )}

      {patient && phase === "debrief" && (
        <div>
          <h2>The debrief — {patient.title}</h2>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            The ledger, replayed in framework order. The structure is addressed, never the learner — and no outcome is narrated: what happened after the interview is not this unit&apos;s subject.
          </p>
          <div className="labcard">
            {[...patient.elements, patient.vitals].map((el) => {
              const e = ledger[el.key];
              return (
                <p key={el.key} style={{ margin: "6px 0" }}>
                  <b>{el.framework === "opqrst" ? el.key + " — " : ""}{el.label}:</b>{" "}
                  {e ? <>{STATE_LABEL[e.state]} · <i>{e.answer}</i> <span className="labnote">(source: {e.source})</span></> : "missed"}
                  <br /><span className="labnote">What it decided here: {el.decides}</span>
                </p>
              );
            })}
          </div>
          <div className="labcard">
            <h4>The closes, in words</h4>
            {patient.closes.map((c) => (
              <p key={c.id} style={{ margin: "6px 0" }}>
                <b>{c.prompt}</b><br />
                {closes[c.id] ? <>{closes[c.id].text} — <span className="labnote">{closes[c.id].carries}</span></> : <span className="labnote">Not decided in this interview — the debrief names it as an open close, not a failure.</span>}
              </p>
            ))}
            <p style={{ marginTop: 12 }}><b>Transfer:</b> <i>{patient.transferLine}</i></p>
          </div>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            This record lives in your own wall, on this device. Any missed or led element can be carried into your miss journal as a self-written entry —{" "}
            <Link href="/profile/miss-journal">Mistake-to-Mastery →</Link>
          </p>
          {plus ? (
            <div className="labcard">
              <h4>The full element ledger — your records on this device</h4>
              {set.patients.map((p) => (
                <p key={p.id} style={{ margin: "6px 0" }}>
                  <b>{p.title}:</b>{" "}
                  {records[p.id]
                    ? Object.entries(records[p.id].states).map(([k, s]) => `${k} ${s.replace(/-/g, " ")}`).join(" · ") + ` (${records[p.id].when})`
                    : "no completed interview yet"}
                </p>
              ))}
            </div>
          ) : (
            <p className="labnote">The full element ledger — every patient&apos;s record in one view — rides with PLUS, as Patients 2 and 3 do. This patient&apos;s record above is yours in full.</p>
          )}
          <p>
            <button type="button" className="gbtn alt" onClick={() => start(patient, mode)}>Run this patient again</button>{" "}
            <button type="button" className="gbtn alt" onClick={() => setPatientId(null)}>Back to the patients</button>
          </p>
        </div>
      )}
    </div>
  );
}
