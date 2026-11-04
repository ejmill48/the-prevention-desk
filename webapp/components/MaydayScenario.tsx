"use client";
/**
 * Training Lab — MAYDAY Transmitter, Script Batch 1 runner (LAB-F).
 * The three-act structure of MAYDAY-GAME-SPEC-2026-10-25.md: (1) Call it
 * or not — declare at any beat, a declaration is never scored wrong;
 * (2) Compose the transmission — LUNAR or UCAN, the department-format
 * rule on screen; (3) The chain after the call. All scoring runs
 * through the pure functions in lib/mayday-batch1.ts (the same
 * functions the audit harness exercises), so the played math and the
 * proven math are one path. Recording follows the Lab device pattern:
 * pd_lab_queue_v1 (missed elements), pd_lab_rec_v1 (runs / clean runs),
 * pd_lab_run_v1 (in-progress autosave) — device-local training-aid data,
 * never a server attempt; nothing here touches Bureau consent data and
 * no seat tag ever attaches to a Lab run.
 */
import { useState, useSyncExternalStore } from "react";
import {
  ACT2_RULE, CLOSING_FRAME, act1Choose, act1Start, chainChoose, chainStart,
  evaluateRun, fieldsFor,
  type Act1State, type ChainPick, type ChainState, type MaydayScenarioB1,
} from "@/lib/mayday-batch1";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1", LS_R = "pd_lab_rec_v1", LS_RUN = "pd_lab_run_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }
/* Client-readiness as an external snapshot: false on the server and
   through hydration, true from the post-hydration re-render on — the
   moment a mount effect's work used to land. The subscription never
   fires; the value changes only across the hydration boundary. */
function subscribeNever(): () => void {
  return () => {};
}
function readClientReady(): boolean {
  return true;
}
function readServerNotReady(): boolean {
  return false;
}

interface LabRec { runs?: number; cleanRuns?: string[] }
function recGet(id: string): LabRec { return lsGet<Record<string, LabRec>>(LS_R, {})[id] || {}; }
function recSet(id: string, rec: LabRec) { const all = lsGet<Record<string, LabRec>>(LS_R, {}); all[id] = rec; lsSet(LS_R, all); }

type Phase = "intro" | "act1" | "act2" | "readout" | "act3" | "summary";
interface Snapshot { phase: Phase; act1: Act1State; format: "LUNAR" | "UCAN" | null; answers: Record<string, number | number[] | null>; chain: ChainState }

export default function MaydayScenario({ scenario: sc }: { scenario: MaydayScenarioB1 }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [act1, setAct1] = useState<Act1State>(() => act1Start());
  const [format, setFormat] = useState<"LUNAR" | "UCAN" | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | number[] | null>>({});
  const [chain, setChain] = useState<ChainState>(() => chainStart());
  const [feed, setFeed] = useState("");
  const [rec] = useState<LabRec>(() => (typeof window === "undefined" ? {} : recGet(sc.id)));
  // Scenario-run telemetry (the estate's usage seam): a start event on
  // mount, the completion paired in finish(). Best-effort by design —
  // it never touches scoring, which stays pure in lib/mayday-batch1.ts.
  const telemetry = useScenarioTelemetry(sc.id);

  // Resume an in-progress run from this device (the Lab autosave
  // pattern): a one-shot apply in the first client render — the
  // post-hydration re-render, where the mount effect used to land.
  // One-shot by design: this component writes the same key on every
  // move (persist below), so a standing apply would re-fire on its
  // own autosaves and overwrite the live feed line.
  const clientReady = useSyncExternalStore(subscribeNever, readClientReady, readServerNotReady);
  const [resumeDone, setResumeDone] = useState(false);
  if (clientReady && !resumeDone) {
    setResumeDone(true);
    const saved = lsGet<Snapshot | null>(LS_RUN + ":" + sc.id, null);
    if (saved && saved.phase !== "intro" && saved.phase !== "summary") {
      setAct1(saved.act1); setFormat(saved.format); setAnswers(saved.answers);
      setChain(saved.chain); setPhase(saved.phase);
      setFeed("Resumed — runs autosave on this device.");
    }
  }

  function persist(next: Snapshot) { lsSet(LS_RUN + ":" + sc.id, next); }
  function finish(next: { act1: Act1State; format: "LUNAR" | "UCAN" | null; answers: Record<string, number | number[] | null>; chain: ChainState }) {
    const out = evaluateRun(sc, next);
    const r = recGet(sc.id);
    r.runs = (r.runs || 0) + 1;
    if (out.clean) { r.cleanRuns = r.cleanRuns || []; r.cleanRuns.push(new Date().toISOString().slice(0, 10)); }
    else r.cleanRuns = []; // consecutive-clean rule (estate pattern)
    recSet(sc.id, r);
    lsSet(LS_RUN + ":" + sc.id, null);
    telemetry.complete();
    setPhase("summary");
  }

  const beat = sc.beats[act1.beat];
  const node = sc.chain[chain.node];
  const outcome = phase === "readout" || phase === "act3" || phase === "summary"
    ? evaluateRun(sc, { act1, format, answers, chain }) : null;
  const fields = format ? fieldsFor(sc, format) : [];

  function doAct1(choice: "declare" | "wait") {
    const next = act1Choose(sc, act1, choice);
    setAct1(next);
    if (choice === "declare") {
      setFeed(next.flags.length ? next.flags[next.flags.length - 1] : sc.beats[next.declareBeat].declareNote);
      persist({ phase: "act2", act1: next, format, answers, chain });
      setPhase("act2");
    } else if (next.over) {
      setFeed("No declaration was made.");
      finish({ act1: next, format, answers, chain });
    } else {
      setFeed(sc.beats[act1.beat].waitOut);
      persist({ phase: "act1", act1: next, format, answers, chain });
    }
  }

  function pickFormat(f: "LUNAR" | "UCAN") {
    setFormat(f);
    // Functional update: compose from the previous state, never the
    // render-scope snapshot — two picks landing before a re-render
    // (batched synthetic input) must not drop the earlier one.
    setAnswers((prev) => {
      const a = { ...prev, format: f === "LUNAR" ? 0 : 1 };
      persist({ phase: "act2", act1, format: f, answers: a, chain });
      return a;
    });
  }

  function toReadout() {
    const out = evaluateRun(sc, { act1, format, answers, chain });
    if (out.transmission) out.transmission.elements.forEach((e) => {
      if (e.unscored) return;
      if (e.state !== "hit") queueAdd(sc.id + ":" + e.name, sc.domain); else queueClear(sc.id + ":" + e.name);
    });
    persist({ phase: "readout", act1, format, answers, chain });
    setPhase("readout");
  }

  function doChain(pick: ChainPick) {
    const n = sc.chain[chain.node];
    const next = chainChoose(sc, chain, pick);
    setChain(next);
    if (pick === "branch" && n.rewind && !next.done && next.node === chain.node) {
      setFeed(n.branchCost);
    } else if (pick === "branch") setFeed(n.branchOut + " " + n.branchCost);
    else if (pick === "alt" && n.altGood) setFeed(n.altGood.out);
    else setFeed(n.goodOut);
    if (next.done) finish({ act1, format, answers, chain: next });
    else persist({ phase: "act3", act1, format, answers, chain: next });
  }

  function rerun() {
    const a1 = act1Start(), ch = chainStart();
    setAct1(a1); setChain(ch); setFormat(null); setAnswers({}); setFeed("");
    lsSet(LS_RUN + ":" + sc.id, null);
    setPhase("act1");
  }

  return (
    <div>
      <p className="labfeed" role="status" aria-live="polite">{feed}</p>

      {phase === "intro" && (
        <div className="labcard">
          <p>{sc.brief}</p>
          <p className="labnote">{CLOSING_FRAME} No information here is carried by audio alone: every sound cue prints as a banner of equal prominence. A mayday call is never the wrong answer in this trainer — lateness and missing elements are what cost.</p>
          {rec.runs ? <p className="labrec">{rec.runs} run{rec.runs === 1 ? "" : "s"} on this device{rec.cleanRuns && rec.cleanRuns.length ? " · " + rec.cleanRuns.length + " clean run" + (rec.cleanRuns.length === 1 ? "" : "s") + " banked" : ""}.</p> : null}
          <button type="button" className="gbtn" onClick={() => setPhase("act1")}>Enter the scenario</button>
        </div>
      )}

      {phase === "act1" && beat && (
        <div className="labcard">
          <p className="labnote">Act 1 — Call it or not · Beat {act1.beat + 1} of {sc.beats.length}</p>
          <p className="labnote">{beat.banner}</p>
          <p>{beat.prompt}</p>
          <button type="button" className="gbtn" style={{ display: "block", margin: "8px 0" }} onClick={() => doAct1("declare")}>Declare the MAYDAY now</button>
          <button type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doAct1("wait")}>{beat.waitLabel}</button>
        </div>
      )}

      {phase === "act2" && (
        <div className="labform">
          <p className="labnote">Act 2 — Compose the transmission</p>
          <p><b>Build the transmission.</b> Pick your format — LUNAR or UCAN. The choice itself is never scored; the elements are scored against the format you pick.</p>
          <p className="labnote">{ACT2_RULE}</p>
          <p className="labnote">LUNAR — Location · Unit · Name · Assignment/Air · Resources needed. UCAN — Unit · Conditions · Actions · Needs.</p>
          <div className="labchips">
            {(["LUNAR", "UCAN"] as const).map((f) => (
              <button key={f} type="button" className={"optbtn labchip" + (format === f ? " picked" : "")} onClick={() => pickFormat(f)}>{f}</button>
            ))}
          </div>
          {format && fields.filter((f) => f.id !== "format").map((f) => (
            <div key={f.id} className="labfield"><span className="labflabel">{f.label}</span>
              <div className="labchips">{f.options.map((o, i) => (
                <button key={i} type="button" className={"optbtn labchip" + (answers[f.id] === i ? " picked" : "")} onClick={() => { setAnswers((prev) => { const a = { ...prev, [f.id]: i }; persist({ phase: "act2", act1, format, answers: a, chain }); return a; }); }}>{o}</button>
              ))}</div></div>
          ))}
          {format && <button type="button" className="gbtn" onClick={toReadout}>Transmit — show the readout</button>}
        </div>
      )}

      {phase === "readout" && outcome && outcome.transmission && (
        <div className="labcard">
          <h4>{outcome.transmission.verdict}</h4>
          <ul className="lablist">{outcome.transmission.elements.map((e, i) => (
            <li key={i}>{e.unscored ? "•" : e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>{e.unscored ? " — your format, never scored" : e.state === "wrong" ? " — said, but not what the IC needs" : e.state === "missed" ? " — not transmitted" : ""}</li>
          ))}</ul>
          {outcome.trapNotes.map((t, i) => <p key={i} className="labnote">{t}</p>)}
          <h4>The model transmission</h4>
          <p className="labmodel">{sc.model}</p>
          <button type="button" className="gbtn" onClick={() => { persist({ phase: "act3", act1, format, answers, chain }); setPhase("act3"); }}>Continue — the chain after the call</button>
        </div>
      )}

      {phase === "act3" && node && (
        <div className="labcard">
          <p className="labnote">Act 3 — The chain after the call · Step {chain.node + 1} of {sc.chain.length}</p>
          {outcome && outcome.chainDegradation.map((f, i) => <p key={"d" + i} className="labnote">⚑ {f}</p>)}
          <p>{node.prompt}</p>
          <button type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doChain("good")}>{node.goodLabel}</button>
          {node.altGood && <button type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doChain("alt")}>{node.altGood.label}</button>}
          <button type="button" className="gbtn alt" style={{ display: "block", margin: "8px 0" }} onClick={() => doChain("branch")}>{node.branchLabel}</button>
        </div>
      )}

      {phase === "summary" && outcome && (
        <div className="labcard">
          <h4>Scoring summary</h4>
          <ul className="lablist">
            <li><b>Declaration:</b> {outcome.declared
              ? <>beat {act1.declareBeat + 1} of {sc.beats.length} — {outcome.declareClass === "clean" ? "clean" : "late"}. {outcome.declareNote}</>
              : <>never declared. {outcome.declareNote}</>}</li>
            {outcome.act1Flags.map((f, i) => <li key={"f" + i}>⚑ {f}</li>)}
            {outcome.transmission
              ? <li><b>Transmission ({format}):</b> {outcome.transmission.hit} of {outcome.transmission.total} scored elements hit. <b>Radio discipline</b> is scored inside the transmission, above.</li>
              : <li><b>Transmission:</b> never reached — no call was made.</li>}
            {outcome.chain.length
              ? <li><b>Chain decisions:</b> {outcome.chain.map((c) => "step " + (c.node + 1) + " — " + (c.pick === "branch" ? "taught-cost branch" : c.pick === "alt" ? "self-rescue after the call" : "the trained move")).join(" · ")}.</li>
              : <li><b>Chain decisions:</b> never reached — no call was made.</li>}
            {outcome.costFlags.map((f, i) => <li key={"c" + i}>⚑ {f}</li>)}
            {outcome.chainDegradation.map((f, i) => <li key={"d" + i}>⚑ {f}</li>)}
          </ul>
          <h4>Structured debrief</h4>
          <ul className="lablist">{outcome.debrief.map((d, i) => <li key={i}>{d}</li>)}</ul>
          <p className="labnote">Sources: {outcome.sources}</p>
          <p className="labnote">Mastery here is a clean re-run: same scenario, call at the right beat, complete transmission, clean chain.</p>
          <button type="button" className="gbtn" onClick={rerun}>Clean re-run — same scenario</button>
          <p className="labnote" style={{ marginTop: 16 }}>{CLOSING_FRAME}</p>
        </div>
      )}
    </div>
  );
}
