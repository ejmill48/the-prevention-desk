"use client";
/**
 * Training Lab — The Jump Kit (FG-23, Oct 21, 2026).
 * React port of the static engine's mountKit: the drug table first
 * (seven cards on one spine — what it does · give when · never when ·
 * dose & route · check first, source line printed per card), then the
 * rounds: patient -> committed call -> dose commit where the round
 * carries one -> reveal that names the deciding check -> Tool Roll
 * readout (lib/lab-core scoreKit: hit / wrong / missed, elements
 * named, never a percentage, never pass/fail). The dose step is
 * framed conditionally ("if it's given") and the call locks before
 * it appears, so it never leaks the key. Content stands under the
 * founder's reserved FG-23 accuracy pass (kit.pass in the data).
 */
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { LabKit } from "@/lib/lab-data";
import { scoreKit, type KitAnswers } from "@/lib/lab-core";
import { displayPermutation } from "@/lib/option-permutation";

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

type Phase = "cards" | "intro" | "round" | "reveal" | "readout";

export default function JumpKitGame({ kit }: { kit: LabKit }) {
  const [phase, setPhase] = useState<Phase>("cards");
  const [answers, setAnswers] = useState<KitAnswers>({});
  const [ri, setRi] = useState(0);
  const [step, setStep] = useState<"call" | "dose">("call");
  const [pick, setPick] = useState<number | null>(null);
  const [dosePick, setDosePick] = useState<number | null>(null);
  /* Stale-closure cure (census S-7), two layers, both evidenced by the
   * cure lane's kitDiag drive: (1) the lock handlers read pickRef /
   * dosePickRef — mirrors written synchronously by the pick handlers —
   * never the render-scope pick a same-task closure still holds as null;
   * (2) the pick commits through flushSync, because the Lock button's
   * disabled attribute is bound to the pick state: inside one JS task an
   * un-flushed pick leaves the button disabled and the lock click is
   * swallowed by the DOM before any handler can run. For a member's real
   * click the commit is the same visual instant either way. */
  const pickRef = useRef<number | null>(null);
  const dosePickRef = useRef<number | null>(null);
  function chooseCall(i: number) { pickRef.current = i; flushSync(() => setPick(i)); }
  function chooseDose(i: number) { dosePickRef.current = i; flushSync(() => setDosePick(i)); }

  const cardById = new Map(kit.cards.map((c) => [c.id, c]));
  const round = kit.rounds[ri];
  const card = round ? cardById.get(round.drug) : undefined;

  function startRounds() {
    setAnswers({}); setRi(0); setStep("call"); setPick(null); setDosePick(null);
    pickRef.current = null; dosePickRef.current = null;
    setPhase("intro");
  }
  function lockCall() {
    const pk = pickRef.current;
    if (pk === null || !round) return;
    if (round.dose) { setStep("dose"); return; }
    commit({ call: pk, dose: null });
  }
  function lockDose() {
    const pk = pickRef.current;
    const dp = dosePickRef.current;
    if (dp === null || pk === null) return;
    commit({ call: pk, dose: dp });
  }
  function commit(a: { call: number; dose: number | null }) {
    if (!round) return;
    const next = { ...answers, [round.id]: a };
    setAnswers(next);
    const res = scoreKit({ ...kit, rounds: [round] }, next);
    res.elements.forEach((e) => {
      if (e.state !== "hit") queueAdd(kit.id + ":" + e.name, kit.domain);
      else queueClear(kit.id + ":" + e.name);
    });
    setPhase("reveal");
  }
  function nextRound() {
    if (ri >= kit.rounds.length - 1) { setPhase("readout"); return; }
    setRi(ri + 1); setStep("call"); setPick(null); setDosePick(null);
    pickRef.current = null; dosePickRef.current = null;
    setPhase("round");
  }

  if (phase === "cards") {
    return (
      <div className="labform">
        <p className="labnote">{kit.scope}</p>
        {kit.cards.map((c) => (
          <div className="labcard" key={c.id}>
            <h4>💊 {c.name}</h4>
            <p className="labnote">{c.form}</p>
            <p><b>What it does:</b> {c.does}</p>
            <p><b>Give when:</b> {c.give}</p>
            <p><b>Never when:</b> {c.never}</p>
            <p><b>Dose &amp; route:</b> {c.dose}</p>
            <p><b>Check first:</b> {c.check}</p>
            <p className="labnote">{c.source}</p>
          </div>
        ))}
        <button type="button" className="gbtn" onClick={startRounds}>Make the calls →</button>
      </div>
    );
  }

  if (phase === "intro") {
    return (
      <div className="labcard">
        <h4>The rounds</h4>
        <p>{kit.scene}</p>
        <p className="labnote">Commit the call first — the reveal grades the call and, where the
          round carries one, the dose. Half of good medication work is keeping the drug in the kit.</p>
        <button type="button" className="gbtn" onClick={() => setPhase("round")}>Start the rounds</button>{" "}
        <button type="button" className="gbtn alt" onClick={() => setPhase("cards")}>Back to the cards</button>
      </div>
    );
  }

  if (phase === "reveal" && round && card) {
    const res = scoreKit({ ...kit, rounds: [round] }, answers);
    const last = ri >= kit.rounds.length - 1;
    return (
      <div className="labcard">
        <ul className="lablist">
          {res.elements.map((e) => (
            <li key={e.name}>{e.state === "hit" ? "✓" : "✗"} <b>{e.name}</b></li>
          ))}
        </ul>
        {res.elements.some((e) => e.state !== "hit") && (
          <p><b>The keyed call:</b> {round.call[round.truth]}
            {round.dose ? <> · <b>Dose:</b> {round.dose[round.doseTruth ?? 0]}</> : null}</p>
        )}
        <p>{round.reveal}</p>
        <p><b>The check:</b> {card.check}</p>
        <button type="button" className="gbtn" onClick={nextRound}>
          {last ? "See the readout" : "Next round →"}
        </button>
      </div>
    );
  }

  if (phase === "readout") {
    const res = scoreKit(kit, answers);
    return (
      <div className="labcard">
        <h4>{res.verdict}</h4>
        <ul className="lablist">
          {res.elements.map((e) => (
            <li key={e.round + e.name}>
              {e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>
              {e.state === "wrong" ? " — called, but read wrong" : e.state === "missed" ? " — not committed" : ""}
            </li>
          ))}
        </ul>
        <p>Your run carried {res.hit} of {res.total} elements. The misses resurface at the Desk
          tomorrow as Recall prompts.</p>
        <p>{kit.notes}</p>
        <button type="button" className="gbtn alt" onClick={startRounds}>Run the rounds again</button>{" "}
        <button type="button" className="gbtn alt" onClick={() => setPhase("cards")}>Back to the cards</button>
      </div>
    );
  }

  /* phase === "round" */
  if (!round || !card) return null;
  return (
    <div className="labform">
      <div className="labmodes" role="group" aria-label="Jump Kit modes">
        <button type="button" className="labmode" aria-pressed={false} onClick={() => setPhase("cards")}>📋 The cards</button>
        <button type="button" className="labmode on" aria-pressed={true}>🎯 The rounds</button>
      </div>
      <p className="labnote">Round {ri + 1} of {kit.rounds.length} · the drug in hand: {card.name}</p>
      <p>{round.patient}</p>
      {step === "call" ? (
        <>
          <div className="labfield">
            <span className="labflabel">Your call</span>
            <div className="labchips">
              {displayPermutation(`jumpkit-call:${kit.id}:${round.id}`, round.call.length).map((i) => { const o = round.call[i]; return (
                <button key={i} type="button" className={"optbtn labchip" + (pick === i ? " picked" : "")} aria-pressed={pick === i}
                  onClick={() => chooseCall(i)}>{o}</button>
              ); })}
            </div>
          </div>
          <button type="button" className="gbtn" disabled={pick === null} onClick={lockCall}>Lock the call</button>
        </>
      ) : (
        <>
          <p>Your call: {pick !== null ? round.call[pick] : ""}</p>
          <div className="labfield">
            <span className="labflabel">Dose &amp; route — if it&apos;s given</span>
            <div className="labchips">
              {displayPermutation(`jumpkit-dose:${kit.id}:${round.id}`, (round.dose ?? []).length).map((i) => { const o = (round.dose ?? [])[i]; return (
                <button key={i} type="button" className={"optbtn labchip" + (dosePick === i ? " picked" : "")} aria-pressed={dosePick === i}
                  onClick={() => chooseDose(i)}>{o}</button>
              ); })}
            </div>
          </div>
          <button type="button" className="gbtn" disabled={dosePick === null} onClick={lockDose}>Lock the dose</button>
        </>
      )}
    </div>
  );
}
