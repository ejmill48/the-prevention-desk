"use client";

/**
 * "Size-Up Sprint" — the player. The sprint as phases of one
 * component on the Lab chassis: the scene DROPS and the clock is
 * already running → four calls IN ORDER (construction · occupancy
 * · the hazard that matters most · first action), each a committed
 * pick from four → the REVEAL walks the same scene cue by cue and
 * scores the calls against the read the scene supports → the
 * sprint readout in coverage language, never a grade.
 *
 * GATE POSTURE: the authored scene set is Eric's accuracy class;
 * it stood STAGED in lib/sizeup-sprint-data-staged.ts behind the
 * gate in lib/sizeup-sprint-data.ts, and THE PASS CLEARED
 * Oct 31, 2026 (all five scenes passed as staged, reads as keyed,
 * no scene struck). The landing act loaded the passed set through
 * the data file (the TIC Step 7 pattern): this player serves
 * SU_SET.scenes behind the passed gate, and the gate card is
 * retired. The FIXTURE set (construction-true test data under an
 * invented fixture building set; it teaches the mechanic and
 * asserts no doctrine) retires to the audit corpus and no longer
 * serves. The forms did not change.
 *
 * Scoring is local and deterministic (the chassis law): a
 * training aid, never an evaluation, never a readiness verdict.
 * The clock is owned here; it only ever hands elapsed seconds
 * into the pure core.
 */
import { useEffect, useRef, useState } from "react";
import {
  SU_CALL_LABELS, SU_CALL_ORDER,
  type SuSceneDef, type SuSet,
} from "@/lib/sizeup-sprint-data";
import {
  suRecordRun, suRevealWalk, suScoreScene,
  type SuSceneResult, type SuStore,
} from "@/lib/sizeup-sprint-core";
import SizeUpSprintScene from "@/components/SizeUpSprintScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1";
const LS_SU = "pd_sizeupsprint_v1";

function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

export default function SizeUpSprint({ set }: { set: SuSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  /* Behind the passed gate the player serves the authored set;
   * the fixtures stand behind an open one (the audit corpus). */
  const scenes = set.gate.state === "passed" ? set.scenes : set.fixtures;
  const [sceneIdx, setSceneIdx] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [results, setResults] = useState<Record<string, SuSceneResult>>({});
  const [stat, setStat] = useState<SuStore["rounds"][string] | null>(null);
  const completed = useRef(false);
  const scene = scenes[sceneIdx];

  function onSceneDone(id: string, res: SuSceneResult) {
    setResults((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: res };
      if (Object.keys(next).length === scenes.length && !completed.current) {
        completed.current = true;
        const held = scenes.reduce((n, s) => n + (next[s.id]?.held ?? 0), 0);
        const total = scenes.reduce((n, s) => n + (next[s.id]?.total ?? 0), 0);
        const clean = scenes.every((s) => next[s.id]?.fullRead);
        const rec = suRecordRun(lsGet(LS_SU, { rounds: {} }), "set",
          { held, total, clean }, new Date().toISOString().slice(0, 10));
        lsSet(LS_SU, rec.store);
        setStat(rec.stat);
        telemetry.complete();
      }
      return next;
    });
  }

  const runDone = scenes.length > 0 && Object.keys(results).length === scenes.length;
  const heldTotal = scenes.reduce((n, s) => n + (results[s.id]?.held ?? 0), 0);
  const callTotal = scenes.reduce((n, s) => n + (results[s.id]?.total ?? 0), 0);
  const fullReads = scenes.filter((s) => results[s.id]?.fullRead).length;

  return (
    <div>
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <h3 style={{ marginTop: 0 }}>The authored scenes are still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">
            Staged behind the pass: five authored worked scenes — one full sprint — on FF size-up
            doctrine; until they load, the fixtures below are what you play.
          </p>
        </div>
      )}
      <p className="labnote">
        Authority: {set.provenance.authority}<br />
        Source: {set.provenance.source}
      </p>
      <p className="labnote">
        How the sprint runs: the clock starts when the scene drops — there is no untimed look.
        Four calls in order, each a pick from four, each committed. When the clock closes, the
        reveal walks the same scene cue by cue. Calls you miss are queued for a later day, the
        way the Lab keeps every miss.
      </p>
      <div className="labchips">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === sceneIdx ? " picked" : "")}
            onClick={() => setSceneIdx(i)}>
            ⏱️ {s.title}
            {results[s.id] ? (results[s.id].fullRead ? " — fully read ✓" : ` — ${results[s.id].held} of ${results[s.id].total} calls`) : ""}
          </button>
        ))}
      </div>
      {scene && (
        <ScenePlay key={`${scene.id}:${runKey}`} scene={scene} domain={set.domain}
          onDone={(res) => onSceneDone(scene.id, res)} />
      )}
      {runDone && (
        <div className="labcard" style={{ marginTop: 14 }}>
          <h4>Readout — the run</h4>
          <p>
            Calls held on <b>{heldTotal} of {callTotal}</b> across {scenes.length} scenes —
            <b> {fullReads} of {scenes.length}</b> scenes fully read. A practice count, never a
            grade: the sprint prices the first minute, and the misses are queued below for a
            later day.
          </p>
          {stat && (
            <p className="labnote">
              Your record on this device: {stat.roundsDone} run(s) · best {stat.bestHeld} calls held ·
              clean-run streak {stat.streak} (every scene fully read) · day streak {stat.dayStreak} day(s).
            </p>
          )}
          <button type="button" className="gbtn alt" onClick={() => {
            setResults({}); completed.current = false; setRunKey(runKey + 1); setSceneIdx(0);
          }}>Run it again</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------- one scene ------------------------------ */

function ScenePlay({ scene, domain, onDone }: {
  scene: SuSceneDef; domain: string; onDone: (res: SuSceneResult) => void;
}) {
  const [phase, setPhase] = useState<"calls" | "reveal">("calls");
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<SuSceneResult | null>(null);
  const [litCount, setLitCount] = useState(1);
  const doneFired = useRef(false);
  const elapsedRef = useRef(0);
  const picksRef = useRef<(number | null)[]>([]);
  useEffect(() => { picksRef.current = picks; });

  const callIdx = Math.min(picks.length, SU_CALL_ORDER.length - 1);
  const currentCall = scene.calls.find((c) => c.id === SU_CALL_ORDER[callIdx]);
  const remaining = Math.max(0, scene.sprintSec - elapsed);
  const walk = suRevealWalk(scene);
  const flatCues = walk.flatMap((g) => g.cues);

  function resolve(finalElapsed: number) {
    if (doneFired.current) return;
    doneFired.current = true;
    const res = suScoreScene(scene, picksRef.current, Math.round(finalElapsed));
    setResult(res);
    setPhase("reveal");
    setLitCount(1);
    for (const c of res.calls) {
      const k = `${scene.id}:${c.callId}`;
      if (c.state === "held") queueClear(k); else queueAdd(k, domain);
    }
    onDone(res);
  }

  useEffect(() => {
    if (phase !== "calls") return;
    const iv = setInterval(() => {
      elapsedRef.current += 0.25;
      const e = elapsedRef.current;
      setElapsed(e);
      if (e >= scene.sprintSec) {
        clearInterval(iv);
        resolve(e);
      }
    }, 250);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function pick(optIdx: number) {
    if (phase !== "calls" || result) return;
    const next = [...picksRef.current, optIdx];
    picksRef.current = next;
    setPicks(next);
    if (next.length >= SU_CALL_ORDER.length) resolve(elapsedRef.current);
  }

  function reset() {
    doneFired.current = false;
    elapsedRef.current = 0;
    picksRef.current = [];
    setPicks([]); setElapsed(0); setResult(null); setPhase("calls"); setLitCount(1);
  }

  return (
    <div>
      <p className="lede" style={{ fontSize: "1rem" }}>{scene.brief}</p>

      <SizeUpSprintScene scene={scene} label={scene.title}
        litCues={phase === "reveal" ? flatCues.slice(0, litCount) : undefined} />

      {phase === "calls" && currentCall && (
        <div className="labcard">
          <p className="rt-clock" role="timer" aria-label="Sprint clock">
            ⏱️ <b>{Math.ceil(remaining)}s</b> of {scene.sprintSec}s — call {picks.length + 1} of {SU_CALL_ORDER.length}:{" "}
            <b>{SU_CALL_LABELS[currentCall.id]}</b>
          </p>
          <div className="labchips" style={{ marginBottom: 10 }}>
            {SU_CALL_ORDER.map((id, i) => (
              <span key={id} className={"optbtn labchip" + (i === picks.length ? " picked" : "")} aria-current={i === picks.length ? "step" : undefined}>
                {i + 1}. {SU_CALL_LABELS[id]}{i < picks.length ? " ✓" : ""}
              </span>
            ))}
          </div>
          <div className="opts">
            {currentCall.options.map((o, i) => (
              <button key={i} type="button" className="optbtn" onClick={() => pick(i)}>{o}</button>
            ))}
          </div>
          <p className="labnote">Each pick commits — the next call opens on it. The clock is the game.</p>
        </div>
      )}

      {phase === "reveal" && result && (
        <div className="labcard">
          <h4>Reveal — {scene.title}</h4>
          <p style={{ fontSize: "1.05rem" }}>
            {result.fullRead
              ? <>📖 <b>Fully read — all four calls held</b> in {result.elapsedSec}s of the {scene.sprintSec}s window.</>
              : <>Calls held: <b>{result.held} of {result.total}</b>{result.expired ? " — the clock closed the scene" : ""}. The walk below shows what the scene was carrying.</>}
          </p>
          <ul>
            {result.calls.map((c) => {
              const def = scene.calls.find((d) => d.id === c.callId)!;
              return (
                <li key={c.callId}>
                  <b>{SU_CALL_LABELS[c.callId]}:</b>{" "}
                  {c.state === "held" ? <>✓ held — <b>{def.options[c.key]}</b></>
                    : c.state === "missed" ? <>✗ your call was “{c.pick !== null ? def.options[c.pick] : ""}” — the scene supports <b>{def.options[c.key]}</b></>
                    : <>— unanswered when the clock closed — the scene supports <b>{def.options[c.key]}</b></>}
                </li>
              );
            })}
          </ul>
          <p className="labflabel">The cue walk — the same scene, cue by cue</p>
          <ol>
            {walk.map((g) => (
              <li key={g.callId} style={{ listStyle: "none", marginBottom: 6 }}>
                <b>{SU_CALL_LABELS[g.callId]}</b>
                <ul>
                  {g.cues.map((cue) => {
                    const n = flatCues.findIndex((f) => f.id === cue.id);
                    return (
                      <li key={cue.id} style={n < litCount ? undefined : { color: "var(--slate)" }}>
                        <b>Cue {n + 1}.</b> {cue.text}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
          {litCount < flatCues.length ? (
            <button type="button" className="gbtn" onClick={() => setLitCount((n) => Math.min(flatCues.length, n + 1))}>
              Light the next cue ({litCount} of {flatCues.length} lit)
            </button>
          ) : (
            <p className="labnote">Every cue lit — the walk is complete.</p>
          )}
          <p className="labfeed"><b>The read:</b> {scene.readLine}</p>
          <p className="labfeed">{scene.feedback}</p>
          <button type="button" className="gbtn alt" onClick={reset}>Work this scene again</button>
        </div>
      )}
    </div>
  );
}
