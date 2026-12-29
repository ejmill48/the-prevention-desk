"use client";
/**
 * Training Lab — The Call (the EMT medical-scenario form).
 * Engine for the `call` kind (form of record: the EMT
 * Medical-Scenario scoping read, Division Nov 6, 2026, adopted
 * whole by Eric; first stock PLI-discharged whole, 0 defects;
 * SME-passed whole by Eric as one stock, Entry 4988). One
 * constructed patient encounter played whole — scene, primary
 * survey, secondary (the history interview as ONE phase, never
 * the engine), treatment decisions, evolution, transport &
 * destination, handoff — in the scoping read's seven phases.
 *
 * The form's discipline is structural here:
 *  - decisions are made in the open: the learner commits, and
 *    only then does the deciding yield reveal (keyed decisions)
 *    or the considerations teach (the destination DP, in
 *    consideration form — the learner names the deciding
 *    feature and NO facility is keyed, because on the street
 *    that decision turns on local protocol and medical
 *    direction, which govern there);
 *  - evolution beats announce as their phase opens and bear
 *    only on decisions not yet made;
 *  - the scenario ends at the handoff, always — no outcome is
 *    narrated anywhere, in play, record, or debrief;
 *  - no percentage, no score, no readiness verdict, no
 *    pass/fail on any face; the record face shows the call's
 *    decisions and the features that decided them, in words.
 *
 * Acceptance shape: a call always starts at its face statement
 * on mount — no state is restored into a live call, and no
 * deep link carries one; the device store holds COMPLETED
 * records only (pd_calls_v1), in the member's wall only.
 * Tier split as scoped: Scenario 1 is member; Scenarios 2–6
 * and the full record are PLUS — the PLUS prop resolves
 * server-side, so PLUS scenarios' content never renders for
 * member accounts (their titles stand on the picker, locked).
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CallDP, CallScenario, CallSet } from "@/lib/call-data";
import { displayIndexOf, displayPermutation } from "@/lib/option-permutation";

function clockDeadline(min: number): number { return Date.now() + min * 60000; }

const LS_REC = "pd_calls_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }

type Mode = "learn" | "practice";
type Stage = "pick" | "intro" | "play" | "close";
type Decisions = Record<string, string>;

export default function TheCall({ set, plus }: { set: CallSet; plus: boolean }) {
  const [mode, setMode] = useState<Mode>("learn");
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("pick");
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [dpIdx, setDpIdx] = useState(0);
  const [decisions, setDecisions] = useState<Decisions>({});
  const [revealed, setRevealed] = useState(false);
  const [showRef, setShowRef] = useState(false);
  const [clockMin, setClockMin] = useState(0);
  const [clockLeft, setClockLeft] = useState<number | null>(null);
  const [clockOn, setClockOn] = useState(false);
  const [records, setRecords] = useState<Record<string, { when: string; decisions: Decisions }>>(() => lsGet(LS_REC, {}));
  const clockEndRef = useRef(0);

  const scenario: CallScenario | null = set.scenarios.find((s) => s.id === scenarioId) ?? null;
  const phase = scenario?.phases[phaseIdx] ?? null;
  const dp: CallDP | null = phase?.dps[dpIdx] ?? null;
  const isLastDp = !!scenario && phaseIdx === scenario.phases.length - 1 && dpIdx === (phase?.dps.length ?? 0) - 1;

  function start(s: CallScenario, m: Mode) {
    setMode(m); setScenarioId(s.id); setStage("intro");
    setPhaseIdx(0); setDpIdx(0); setDecisions({}); setRevealed(false); setShowRef(false);
    if (m === "practice" && clockMin > 0) {
      clockEndRef.current = clockDeadline(clockMin);
      setClockLeft(clockMin * 60); setClockOn(true);
    } else { setClockLeft(null); setClockOn(false); }
  }

  function begin() { setStage("play"); }

  function commit(key: string) {
    if (!dp || revealed) return;
    setDecisions((d) => ({ ...d, [dp.id]: key }));
    setRevealed(true);
  }

  function next() {
    if (!scenario || !phase) return;
    setRevealed(false);
    if (dpIdx < phase.dps.length - 1) { setDpIdx(dpIdx + 1); return; }
    if (phaseIdx < scenario.phases.length - 1) { setPhaseIdx(phaseIdx + 1); setDpIdx(0); return; }
    finish();
  }

  function finish() {
    if (scenario) {
      const rec = { when: new Date().toISOString(), decisions };
      const all = { ...records, [scenario.id]: rec };
      setRecords(all); lsSet(LS_REC, all);
    }
    setClockOn(false);
    setStage("close");
  }

  function backToPicker() {
    setStage("pick"); setScenarioId(null); setClockOn(false); setClockLeft(null);
  }

  useEffect(() => {
    if (!clockOn) return;
    const iv = setInterval(() => {
      const left = Math.max(0, Math.round((clockEndRef.current - Date.now()) / 1000));
      setClockLeft(left);
      if (left <= 0) { setClockOn(false); finish(); }
    }, 500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockOn]);

  const pickedKey = dp ? decisions[dp.id] : undefined;
  const pickedChoice = dp?.choices.find((c) => c.key === pickedKey) ?? null;
  const keyedChoice = dp?.yieldKey ? dp.choices.find((c) => c.key === dp.yieldKey) ?? null : null;
  const pickedFeature = dp?.consideration?.features.find((f) => f.key === pickedKey) ?? null;
  // Inc208: keyed decisions render permuted (authored key stood
  // second in 66 of 70); picks/records stay authored-key space,
  // only the displayed order and letter move.
  const dpPerm = scenario && dp && !dp.consideration
    ? displayPermutation(`call:${scenario.id}:${dp.id}`, dp.choices.length)
    : [];
  const displayLetter = (choices: { key: string }[], key: string, perm: number[]) =>
    "abc"[displayIndexOf(perm, choices.findIndex((c) => c.key === key))];

  return (
    <div>
      <p className="pairline">{set.scopeFence}</p>
      <p style={{ color: "var(--slate)", fontSize: ".92rem" }}>{set.protocolLine}</p>

      {stage === "pick" && (
        <>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "14px 0" }} role="group" aria-label="Mode">
            <button type="button" className={mode === "learn" ? "btn" : "btn alt"} aria-pressed={mode === "learn"} onClick={() => setMode("learn")}>Learn — the call, with the fact sheet at hand</button>
            <button type="button" className={mode === "practice" ? "btn" : "btn alt"} aria-pressed={mode === "practice"} onClick={() => setMode("practice")}>Practice — at call speed</button>
          </div>
          {mode === "practice" && (
            <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
              <span>Optional clock (minutes, yours to set — pressure, never a score):</span>
              <input type="number" inputMode="numeric" min={0} max={60} enterKeyHint="done" value={clockMin} onChange={(e) => setClockMin(Math.max(0, Number(e.target.value) || 0))} style={{ width: 72 }} aria-label="Self-set clock in minutes" />
            </label>
          )}
          <div style={{ display: "grid", gap: 12 }}>
            {set.scenarios.map((s) => {
              const locked = s.tier === "plus" && !plus;
              const done = records[s.id];
              return (
                <div key={s.id} className="card" style={{ padding: 16 }}>
                  <h3 style={{ margin: "0 0 6px" }}>{s.title}</h3>
                  <p style={{ margin: "0 0 6px", color: "var(--slate)" }}>{s.center}</p>
                  {locked ? (
                    <p className="checkout-note" role="note">
                      This call is PLUS — the full stock beyond the first call rides with PLUS and with the EMT Exam System. Scenario 1 is open to every member account.
                    </p>
                  ) : (
                    <>
                      {done && <p style={{ margin: "0 0 6px", color: "var(--slate)", fontSize: ".9rem" }}>Played — your record of this call stands in your wall below.</p>}
                      <button type="button" className="btn" onClick={() => start(s, mode)}>Run this call</button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {Object.keys(records).length > 0 && (
            <p style={{ marginTop: 16, color: "var(--slate)", fontSize: ".92rem" }}>
              Your records live on this device, in your wall only — nothing reports to any department or employer surface.
            </p>
          )}
        </>
      )}

      {stage === "intro" && scenario && (
        <>
          <h2 style={{ margin: "10px 0 6px" }}>{scenario.title}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{scenario.faceStatement}</p>
          <h3>The call as it comes in</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{scenario.factSheet}</p>
          <button type="button" className="btn" onClick={begin}>Take the call</button>{" "}
          <button type="button" className="btn alt" onClick={backToPicker}>Back to the stock</button>
        </>
      )}

      {stage === "play" && scenario && phase && dp && (
        <>
          <p style={{ color: "var(--slate)", margin: "10px 0 2px" }}>
            {scenario.title} · Phase {phase.n} — {phase.name}
            {clockOn && clockLeft !== null && <> · ⏱ {Math.floor(clockLeft / 60)}:{String(clockLeft % 60).padStart(2, "0")} (your clock — it closes the call to the debrief, never to a failure)</>}
          </p>
          {dpIdx === 0 && phase.intro && <p style={{ whiteSpace: "pre-wrap" }}>{phase.intro}</p>}
          {phase.beat && (
            <div className="card" style={{ padding: 14, margin: "10px 0" }} role="note">
              <strong>Announced:</strong>
              <p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{phase.beat}</p>
            </div>
          )}
          <h3 style={{ margin: "12px 0 6px" }}>{dp.id} · {dp.title}</h3>
          {dp.stem && <p style={{ whiteSpace: "pre-wrap" }}><em>As it stands:</em> {dp.stem}</p>}

          {!dp.consideration && (
            <div style={{ display: "grid", gap: 8, margin: "10px 0" }}>
              {dpPerm.map((oi, di) => { const c = dp.choices[oi]; return (
                <button key={c.key} type="button" className={pickedKey === c.key ? "btn" : "btn alt"} aria-pressed={pickedKey === c.key} disabled={revealed} onClick={() => commit(c.key)} style={{ textAlign: "left", whiteSpace: "pre-wrap" }}>
                  ({"abc"[di]}) {c.text}
                </button>
              ); })}
            </div>
          )}

          {dp.consideration && (
            <>
              <p>Name the feature that decides this one — capability, time, or protocol — before the state closes:</p>
              <div style={{ display: "grid", gap: 8, margin: "10px 0" }}>
                {dp.consideration.features.map((f) => (
                  <button key={f.key} type="button" className={pickedKey === f.key ? "btn" : "btn alt"} aria-pressed={pickedKey === f.key} disabled={revealed} onClick={() => commit(f.key)} style={{ textAlign: "left", whiteSpace: "pre-wrap" }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {revealed && !dp.consideration && dp.yieldText && keyedChoice && (
            <div className="card" style={{ padding: 14, margin: "12px 0" }} role="note">
              <strong>The deciding yield:</strong>
              <p style={{ whiteSpace: "pre-wrap", margin: "6px 0" }}>{dp.yieldText}</p>
              <p style={{ margin: 0 }}><strong>The yield: ({displayLetter(dp.choices, keyedChoice.key, dpPerm)})</strong> {keyedChoice.text}</p>
              {pickedChoice && (
                <p style={{ margin: "8px 0 0", color: "var(--slate)" }}>
                  You decided ({displayLetter(dp.choices, pickedChoice.key, dpPerm)}) — {pickedChoice.key === keyedChoice.key
                    ? "the decision the evidence supports on this call."
                    : "the record face at the close carries your decision beside the yield, in words; the debrief teaches the shape."}
                </p>
              )}
            </div>
          )}

          {revealed && dp.consideration && (
            <div className="card" style={{ padding: 14, margin: "12px 0" }} role="note">
              <strong>Consideration form — no facility is keyed.</strong>
              <p style={{ whiteSpace: "pre-wrap", margin: "6px 0" }}>{dp.consideration.teaching}</p>
              {pickedFeature && <p style={{ margin: 0, color: "var(--slate)" }}>You named: {pickedFeature.label}</p>}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            {revealed && <button type="button" className="btn" onClick={next}>{isLastDp ? "Give the handoff — close the call" : "Next"}</button>}
            {mode === "learn" && (
              <button type="button" className="btn alt" aria-expanded={showRef} aria-controls={showRef ? "call-fact-sheet" : undefined} onClick={() => setShowRef((v) => !v)}>{showRef ? "Hide the fact sheet" : "Fact sheet"}</button>
            )}
            <button type="button" className="btn alt" onClick={finish}>Close the call here</button>
          </div>
          {showRef && mode === "learn" && (
            <div id="call-fact-sheet" className="card" style={{ padding: 14, marginTop: 12 }}>
              <strong>The call as it came in</strong>
              <p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{scenario.factSheet}</p>
            </div>
          )}
        </>
      )}

      {stage === "close" && scenario && (
        <>
          <h2 style={{ margin: "10px 0 6px" }}>The record — {scenario.title}</h2>
          <p style={{ color: "var(--slate)" }}>
            Phase by phase: the decision made, and the deciding feature as authored. No percentage, no score, no verdict — the call&apos;s decisions, in words, in your wall only.
          </p>
          {scenario.phases.map((p) => (
            <div key={p.n} style={{ marginBottom: 14 }}>
              <h3 style={{ margin: "12px 0 6px" }}>Phase {p.n} — {p.name}</h3>
              {p.beat && <p style={{ color: "var(--slate)", whiteSpace: "pre-wrap" }}><strong>Evolution, as it landed:</strong> {p.beat}</p>}
              {p.dps.map((d) => {
                const mine = decisions[d.id];
                const myChoice = d.choices.find((c) => c.key === mine) ?? null;
                const myFeature = d.consideration?.features.find((f) => f.key === mine) ?? null;
                const key = d.yieldKey ? d.choices.find((c) => c.key === d.yieldKey) ?? null : null;
                const recPerm = d.consideration ? [] : displayPermutation(`call:${scenario.id}:${d.id}`, d.choices.length);
                return (
                  <div key={d.id} style={{ margin: "8px 0" }}>
                    <p style={{ margin: "0 0 2px" }}><strong>{d.id} · {d.title}</strong></p>
                    {d.consideration ? (
                      <>
                        <p style={{ margin: "0 0 2px" }}>You named: {myFeature ? myFeature.label : "— not reached —"}</p>
                        <p style={{ margin: 0, color: "var(--slate)" }}>Consideration form: no single answer is keyed for this decision — the debrief teaches the considerations.</p>
                      </>
                    ) : (
                      <>
                        <p style={{ margin: "0 0 2px" }}>You decided: {myChoice ? `(${displayLetter(d.choices, myChoice.key, recPerm)}) ${myChoice.text}` : "— not reached —"}</p>
                        <p style={{ margin: 0, color: "var(--slate)" }}>The evidence supports: {key ? `(${displayLetter(d.choices, key.key, recPerm)}) ${key.text}` : "—"}</p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          <h3 style={{ margin: "16px 0 6px" }}>The debrief</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{scenario.debrief}</p>
          <p style={{ fontSize: "1.05rem" }}><em>{scenario.transferLine}</em></p>
          <p style={{ color: "var(--slate)" }}>
            A decision that missed its yield can ride into your miss journal as your own entry, visible to no one else:{" "}
            <Link href="/profile/miss-journal">Mistake-to-Mastery →</Link>
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => start(scenario, mode)}>Run it again</button>
            <button type="button" className="btn alt" onClick={backToPicker}>Back to the stock</button>
          </div>
        </>
      )}
    </div>
  );
}
