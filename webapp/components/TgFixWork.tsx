"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FIXWORK_PROCEDURE,
  ERROR_TYPES,
  autopsyRows,
  createPlay,
  pickCompletion,
  pickRepair,
  pickStep,
  pickType,
  resolvedValues,
  verdict,
  type ChainPayload,
  type FixWorkPlay,
  type GateState,
  type MasteryCheckPublic,
} from "@/lib/tg-fixwork";

/**
 * Fix the Work (NGR-02) — webapp engine. Same play as the static/app
 * engines (files/site/tg-fixwork.js): the gate screen renders what the
 * SERVER says remains; a chain renders only from a 200 response of
 * /api/lab/fixwork. This component holds no chain content and no keys,
 * and fails closed: any fetch failure, 401, or 403 leaves the gate
 * screen up with zero chain bytes rendered.
 */

type Load =
  | { kind: "loading" }
  | { kind: "gate"; gate: GateState | null; masteryCheck: MasteryCheckPublic | null; note: string }
  | { kind: "chain"; play: FixWorkPlay };

const stepBtn = (on: boolean): React.CSSProperties => ({
  display: "block", width: "100%", textAlign: "left", minHeight: 52, padding: "12px 14px",
  borderRadius: 10, border: "2px solid var(--ink)", fontWeight: 600, cursor: "pointer",
  background: on ? "var(--ink)" : "#fff", color: on ? "#F7F4EE" : "inherit", margin: "0 0 10px",
});
const chipBtn = (on: boolean): React.CSSProperties => ({
  minHeight: 48, padding: "10px 14px", borderRadius: 10, fontWeight: 600, cursor: "pointer",
  textAlign: "left", border: "2px solid var(--ink)", background: on ? "var(--ink)" : "#fff", color: on ? "#F7F4EE" : "inherit",
});
const primaryBtn: React.CSSProperties = {
  minHeight: 52, padding: "12px 22px", borderRadius: 10, border: "2px solid #B3271E",
  background: "#B3271E", color: "#fff", fontWeight: 700, cursor: "pointer",
};

export default function TgFixWork() {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [round, setRound] = useState(1);
  const [masterySel, setMasterySel] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");

  const fetchGate = useCallback(async (r: number, keepNote = false) => {
    setLoad({ kind: "loading" });
    if (!keepNote) setNote("");
    try {
      const res = await fetch(`/api/lab/fixwork?procedure=${FIXWORK_PROCEDURE}&round=${r}`, {
        credentials: "include",
      });
      if (res.status === 401) {
        setLoad({ kind: "gate", gate: null, masteryCheck: null, note: "Sign in first — Fix the Work opens only for a signed-in member whose gate is cleared." });
        return;
      }
      const j = (await res.json()) as { gate?: GateState; masteryCheck?: MasteryCheckPublic; chain?: ChainPayload };
      if (res.status === 403) {
        setLoad({ kind: "gate", gate: j.gate ?? null, masteryCheck: j.masteryCheck ?? null, note: "The gate is not cleared yet — what remains is listed below. No chain has been sent to this page." });
        return;
      }
      if (res.status !== 200 || !j.chain) {
        setLoad({ kind: "gate", gate: null, masteryCheck: null, note: "The gate could not be read — it stays closed." });
        return;
      }
      setLoad({ kind: "chain", play: createPlay(j.chain) });
    } catch {
      setLoad({ kind: "gate", gate: null, masteryCheck: null, note: "The Desk could not be reached — the gate stays closed and no chain is stored on this page." });
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async load: gate fetch on mount/round-change; the only synchronous setState is the loading-state reset (initial state is already loading; on round change it clears the stale chain before the fetch) — deriving it from a round key would restructure load/note sequencing, not rendering-identical (Inc35)
  useEffect(() => { void fetchGate(round); }, [fetchGate, round]);

  async function postViewed() {
    try {
      await fetch("/api/lab/fixwork", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "viewed", procedure: FIXWORK_PROCEDURE }),
      });
    } catch { /* the re-read below reports the closed gate honestly */ }
    void fetchGate(round);
  }

  async function postMastery() {
    try {
      const res = await fetch("/api/lab/fixwork", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mastery", procedure: FIXWORK_PROCEDURE, answers: masterySel }),
      });
      // W7 response shapes: 429 = cooldown (plain wait message, no
      // grading happened); a FAILED attempt returns { passed, total }
      // with NO score — never read one. Only a pass carries a score,
      // and this screen does not need it either way.
      if (res.status === 429) {
        setNote("Too many mastery attempts in a short window — please wait a few minutes, then try the mastery check again.");
        void fetchGate(round, true);
        return;
      }
      const j = (await res.json().catch(() => ({}))) as { passed?: boolean; total?: number };
      if (j.passed) { void fetchGate(round); return; }
      setNote("Mastery not yet — not every answer was correct this time. The check is graded on the server and a failed attempt reports no score; try again when ready.");
      void fetchGate(round, true);
    } catch {
      setLoad({ kind: "gate", gate: null, masteryCheck: null, note: "The Desk could not be reached — the gate stays closed." });
    }
  }

  if (load.kind === "loading") return <p role="status" className="lede">Checking the gate on the server…</p>;

  if (load.kind === "gate") {
    const { gate, masteryCheck } = load;
    return (
      <div style={{ maxWidth: 680 }}>
        <h2 className="sub-heading" style={{ marginTop: 18 }}>Fix the Work — the gate comes first</h2>
        <p className="lede">
          A worked chain with planted errors only teaches if you have already seen the procedure worked{" "}
          <b>correctly</b> and passed its mastery check — so the Desk checks both <b>on the server</b>{" "}
          before any chain is served. Nothing about a chain is stored on this page; offline, there is
          nothing to open.
        </p>
        {/* CX3c C4: gate/mastery errors alert; gate faces stay distinct
            and fail-closed, wording byte-honest. */}
        <p role="alert" style={note || load.note ? undefined : { margin: 0 }}>{note || load.note || ""}</p>
        {gate ? (
          <>
            <p>{gate.viewed ? "✅" : "⬜"} Seen worked correctly</p>
            <p>{gate.mastery ? "✅" : "⬜"} Mastery check passed</p>
            {!gate.viewed && (
              <>
                <p style={{ color: "var(--slate)" }}>
                  The worked-correct viewing is recorded by Watch Me First when it exists. For the
                  synthetic TEST-ONLY procedure, this button records the viewing through the same
                  server seam:
                </p>
                <p><button type="button" style={primaryBtn} onClick={() => void postViewed()}>Record the worked-correct viewing (TEST-ONLY seam)</button></p>
              </>
            )}
            {!gate.mastery && masteryCheck && (
              <>
                <p style={{ color: "var(--slate)" }}>
                  <b>Mastery check</b> — graded on the server; the key never reaches this page. {masteryCheck.passMark}
                </p>
                {masteryCheck.items.map((it) => (
                  <fieldset key={it.id} style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "12px 0" }}>
                    <legend>{it.prompt}</legend>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                      {it.options.map((v) => (
                        <button type="button" key={v} style={chipBtn(masterySel[it.id] === v)} aria-pressed={masterySel[it.id] === v}
                          onClick={() => setMasterySel((s) => ({ ...s, [it.id]: v }))}>{v}</button>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <p><button type="button" style={primaryBtn} onClick={() => void postMastery()}>Submit the mastery check</button></p>
              </>
            )}
          </>
        ) : (
          <p><button type="button" style={primaryBtn} onClick={() => void fetchGate(round)}>Try the gate again</button></p>
        )}
      </div>
    );
  }

  const play = load.play;
  const p = play.payload;
  const setPlay = (next: FixWorkPlay) => setLoad({ kind: "chain", play: next });
  return (
    <div>
      <h2 className="sub-heading" style={{ marginTop: 18 }}>{p.title}</h2>
      <p style={{ border: "2px dashed #B3271E", borderRadius: 10, padding: "10px 14px", maxWidth: 680, fontWeight: 600 }}>
        TEST-ONLY synthetic chain — a mechanics proof. It teaches nothing and claims nothing; the real
        chains are held for their accuracy pass.
      </p>
      <p className="lede">{p.given}</p>
      {p.flagsError && play.phase !== "autopsy" && <p style={{ fontWeight: 700 }}>⚠️ One error is planted in this chain.</p>}
      {!p.flagsError && !p.completion && play.phase !== "autopsy" && <p style={{ fontWeight: 700 }}>This round does not say whether an error is planted.</p>}
      <div>
        {p.steps.map((s, i) => (
          <button type="button" key={i} style={stepBtn(play.pickedStep === i)} aria-pressed={play.pickedStep === i} disabled={play.phase !== "locate"}
            onClick={() => setPlay(pickStep(play, i))}>
            <b>{s.label}:</b> {s.text}
          </button>
        ))}
        {p.completion && (
          <div style={{ ...stepBtn(false), borderStyle: "dashed", cursor: "default" }}>
            <b>{p.completion.label}:</b> {p.completion.text} — Dana stopped here.
          </div>
        )}
      </div>

      {play.phase === "name" && (
        <>
          <p className="lede">Name the error type:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ERROR_TYPES.map((t) => (
              <button type="button" key={t.id} style={chipBtn(false)} onClick={() => setPlay(pickType(play, t.id))}>
                {t.label} — {t.hint}
              </button>
            ))}
          </div>
        </>
      )}
      {play.phase === "repair" && p.planted && (
        <>
          <p className="lede">Repair it — choose the value {p.steps[p.planted.stepIndex].label} should have produced:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {p.repairOptions.map((v) => (
              <button type="button" key={v} style={chipBtn(false)} onClick={() => setPlay(pickRepair(play, v))}>{v}</button>
            ))}
          </div>
        </>
      )}
      {play.phase === "complete" && p.completion && (
        <>
          <p className="lede">Complete the chain — choose the final value:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {p.completion.options.map((v) => (
              <button type="button" key={v} style={chipBtn(false)} onClick={() => setPlay(pickCompletion(play, v))}>{v}</button>
            ))}
          </div>
        </>
      )}
      {play.phase === "autopsy" && (
        <>
          <h3 className="minor-heading">Re-resolved chain</h3>
          <p className="lede">{resolvedValues(play).join(" → ")}</p>
          <h3 className="minor-heading">Autopsy — Dana&apos;s work over the correct version</h3>
          {autopsyRows(play).map((row) => (
            <div key={row.label} style={{ border: `2px solid ${row.planted ? "#B3271E" : "var(--ink)"}`, borderRadius: 10, padding: "12px 14px", margin: "10px 0", background: "#F7F4EE" }}>
              <p><b>{row.label}:</b> {row.danaText}</p>
              <p>Dana&apos;s value: <b>{row.danaValue === null ? "—" : row.danaValue}</b> · Correct value: <b>{row.correctValue}</b></p>
              {row.planted && <p style={{ color: "#B3271E", fontWeight: 700 }}>{row.plantedLabel}</p>}
            </div>
          ))}
          <p>{verdict(play)}</p>
          {p.round < p.roundsTotal
            ? <p><button type="button" style={primaryBtn} onClick={() => setRound((r) => r + 1)}>Next round →</button></p>
            : <p className="lede">That is the last TEST-ONLY round. Real rounds arrive only when the real chains pass.</p>}
        </>
      )}
      <p role="status" aria-live="polite" style={play.msg ? undefined : { margin: 0 }}>{play.msg ?? ""}</p>
    </div>
  );
}
