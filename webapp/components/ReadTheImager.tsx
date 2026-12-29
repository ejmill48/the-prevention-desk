"use client";

/**
 * "Read the Imager" — the player (blueprint §7.1/§7.4). The three
 * forms — READ IT · PICK YOUR MODE · THE SWEEP — as phases of one
 * component on the Lab chassis, with worked feedback after every
 * commit and the standing cautions woven into scoring (Core §2.8).
 *
 * GATE POSTURE (Steps 6–7): the accuracy gate PASSED Oct 31, 2026 —
 * the authored set (lib/tic-data-step6-staged.ts, passed as staged,
 * no scene struck) is loaded in lib/tic-data.ts and this player
 * serves it: the forms did not change, only the data did. The face
 * holds its honest state until QA's seven-limb verification lands —
 * the verification-pending card below prints while that closing act
 * is outstanding, and no copy on this face claims the activity
 * complete ahead of it. (If the gate data ever reads open again, the
 * gate card renders instead and the authored scenes render nothing
 * playable.) The fixture set remains in lib/tic-data.ts as the
 * audit's test corpus; it is no longer served here.
 *
 * Scoring is local and deterministic (the chassis law): a training
 * aid, never an evaluation, never a readiness verdict.
 */
import { useEffect, useRef, useState } from "react";
import type { TicItem, TicMode, TicPalette, TicSceneDef, TicSet } from "@/lib/tic-data";
import {
  TIC_EMPTY_STAT, hiddenIn, isClipped, ticModeScore, ticReadScore, ticSweepScore,
  type TicRoundStat, type TicStore, type TicSweepResult,
} from "@/lib/tic-core";
import TicScene, { parseVb } from "@/components/TicScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";
import { displayPermutation } from "@/lib/option-permutation";

const LS_Q = "pd_lab_queue_v1";
const LS_TIC = "pd_tic_v1";

const CAUTION =
  "Standing caution, in your path on purpose: the imager is a navigation tool, not a life-safety device. A clear screen never replaces the physical search — a “screen is clear, skip the search” choice scores wrong every time it appears.";

function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

function recordRound(key: string, accuracy: number, pace: number | null, extra?: Partial<TicRoundStat>) {
  const store = lsGet<TicStore>(LS_TIC, { rounds: {}, drillClean: false });
  const prev: TicRoundStat = { ...TIC_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const allClean = accuracy === 1;
  const next: TicRoundStat = {
    ...prev,
    date: new Date().toISOString().slice(0, 10),
    roundsDone: prev.roundsDone + 1,
    streak: allClean ? prev.streak + 1 : 0,
    cleared: prev.cleared || (allClean && prev.streak + 1 >= 2),
    bestStreak: Math.max(prev.bestStreak, allClean ? prev.streak + 1 : prev.streak),
    lastAccuracy: accuracy,
    lastPace: pace,
    ...extra,
  };
  lsSet(LS_TIC, { rounds: { ...store.rounds, [key]: next }, drillClean: store.drillClean || allClean });
}

export default function ReadTheImager({ set }: { set: TicSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  const [form, setForm] = useState<"read" | "mode" | "sweep">("read");
  const [palette, setPalette] = useState<TicPalette>("white-hot");
  const completed = useRef(false);
  const readScenes = set.scenes.filter((s) => s.form === "read");
  const modeScenes = set.scenes.filter((s) => s.form === "mode");
  const sweepScenes = set.scenes.filter((s) => s.form === "sweep");

  function roundDone() {
    if (completed.current) return;
    completed.current = true;
    telemetry.complete();
  }

  return (
    <div>
      {/* THE GATE — Step 6 stands OPEN (see lib/tic-data.ts header). */}
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <h3 style={{ marginTop: 0 }}>The scenes are still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">
            Staged behind the pass, at the Teaching-Point Bank&apos;s counts: READ IT 18 scenes ·
            PICK YOUR MODE 6 paired scenes · THE SWEEP 4 rooms — none of them renders before the
            pass, and any scene struck at the pass is removed, not edited around.
          </p>
          <p className="labnote">{CAUTION}</p>
        </div>
      )}
      {/* THE STATE AFTER THE LOAD — Step 6 PASSED + Step 7 loaded; the
          completing state flips only on QA's seven-limb verification. */}
      {set.gate.state === "passed" && (
        <div className="labcard tic-gate">
          <h3 style={{ marginTop: 0 }}>The scenes are loaded — the activity is still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">{CAUTION}</p>
        </div>
      )}
      <p className="labnote">
        Authority: {set.provenance.authority}<br />
        Source: {set.provenance.source}
      </p>
      <div className="labmodes" role="group" aria-label="Read the Imager forms">
        <button type="button" className={"labmode" + (form === "read" ? " on" : "")} aria-pressed={form === "read"} onClick={() => setForm("read")}>READ IT — interpretation</button>
        <button type="button" className={"labmode" + (form === "mode" ? " on" : "")} aria-pressed={form === "mode"} onClick={() => setForm("mode")}>PICK YOUR MODE — judgment</button>
        <button type="button" className={"labmode" + (form === "sweep" ? " on" : "")} aria-pressed={form === "sweep"} onClick={() => setForm("sweep")}>THE SWEEP — timed search</button>
      </div>
      <div className="labsegs" role="group" aria-label="Palette (display choice)">
        <span className="labrec">Palette:</span>
        {(["white-hot", "black-hot", "ironbow"] as TicPalette[]).map((p) => (
          <button key={p} type="button" className={"labseg" + (palette === p ? " on" : "")} aria-pressed={palette === p} onClick={() => setPalette(p)}>{p}</button>
        ))}
        <span className="labrec">A display choice — scores and hidden detail do not change with it.</span>
      </div>

      {form === "read" && <ReadForm scenes={readScenes} items={set.items} palette={palette} domain={set.domain} onRoundDone={roundDone} />}
      {form === "mode" && <ModeForm scenes={modeScenes} items={set.items} palette={palette} domain={set.domain} onRoundDone={roundDone} />}
      {form === "sweep" && <SweepForm scenes={sweepScenes} items={set.items} palette={palette} onRoundDone={roundDone} />}
    </div>
  );
}

/* ------------------------------ READ IT ---------------------------- */

function ReadForm({ scenes, items, palette, domain, onRoundDone }: {
  scenes: TicSceneDef[]; items: TicItem[]; palette: TicPalette; domain: string; onRoundDone: () => void;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [itemPos, setItemPos] = useState(0);
  const [mode, setMode] = useState<TicMode>("high");
  const [entityPick, setEntityPick] = useState<string | null>(null);
  const [choicePick, setChoicePick] = useState<number | null>(null);
  const [committed, setCommitted] = useState<null | { correct: boolean; trap: boolean }>(null);
  const [tally, setTally] = useState({ right: 0, total: 0 });
  const [finished, setFinished] = useState(false);
  const scene = scenes[sceneIdx];
  const sceneItems = items.filter((i) => i.sceneId === scene?.id);
  const item = sceneItems[itemPos];

  function reset(nextScene: number) {
    setSceneIdx(nextScene); setItemPos(0); setEntityPick(null); setChoicePick(null); setCommitted(null);
  }

  function commit() {
    if (!item) return;
    const res = ticReadScore(item, { entityId: entityPick ?? undefined, choiceIndex: choicePick ?? undefined });
    setCommitted({ correct: res.correct, trap: res.trap });
    setTally((t) => ({ right: t.right + (res.correct ? 1 : 0), total: t.total + 1 }));
    if (res.correct) queueClear(scene.id + ":" + item.id);
    else queueAdd(scene.id + ":" + item.id, domain);
  }

  function next() {
    if (itemPos + 1 < sceneItems.length) { setItemPos(itemPos + 1); setEntityPick(null); setChoicePick(null); setCommitted(null); return; }
    if (sceneIdx + 1 < scenes.length) { reset(sceneIdx + 1); return; }
    const total = tally.total;
    recordRound("read", total ? tally.right / total : 0, null);
    setFinished(true);
    onRoundDone();
  }

  if (!scene) return <p className="labnote">No scenes in this form.</p>;
  if (finished) {
    return (
      <div className="labcard">
        <h4>Readout — READ IT</h4>
        <p>{tally.right} of {tally.total} reads on the first read. A practice count, never a grade.</p>
        <button type="button" className="gbtn alt" onClick={() => { setTally({ right: 0, total: 0 }); setFinished(false); reset(0); }}>Run it again</button>
      </div>
    );
  }
  return (
    <div>
      <div className="labchips">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === sceneIdx ? " picked" : "")} aria-pressed={i === sceneIdx} onClick={() => reset(i)}>{s.title}</button>
        ))}
      </div>
      <p className="lede" style={{ fontSize: "1rem" }}>{scene.brief}</p>
      <div className="labmodes">
        <span className="labrec">Sensitivity:</span>
        <button type="button" className={"labmode" + (mode === "high" ? " on" : "")} aria-pressed={mode === "high"} onClick={() => setMode("high")}>High</button>
        <button type="button" className={"labmode" + (mode === "low" ? " on" : "")} aria-pressed={mode === "low"} onClick={() => setMode("low")}>Low</button>
      </div>
      <TicScene scene={scene} mode={mode} palette={palette} label={scene.title} selectedId={entityPick}
        onTap={(id) => { if (!committed) setEntityPick(id); }} />
      {item && (
        <div>
          <p className="labprompt">{item.prompt}</p>
          {item.options && (
            <div className="labchips">
              {displayPermutation(`imager:${item.id}`, item.options.length).map((oi, di) => { const o = item.options![oi]; return (
                <button key={oi} type="button" className={"optbtn labchip" + (choicePick === oi ? " picked" : "")} aria-pressed={choicePick === oi}
                  onClick={() => { if (!committed) setChoicePick(oi); }}>{"ABCD"[di]}. {o}</button>
              ); })}
            </div>
          )}
          {!committed ? (
            <button type="button" className="gbtn" disabled={entityPick === null && choicePick === null} onClick={commit}>Commit the read</button>
          ) : (
            <>
              <p className="labfeed" role="status">
                {committed.trap ? "✗ The caution trap — that choice is always wrong. " : committed.correct ? "✓ On the key. " : "✗ Off the key. "}
                {item.feedback}
              </p>
              <button type="button" className="gbtn" onClick={next}>{itemPos + 1 < sceneItems.length || sceneIdx + 1 < scenes.length ? "Next item →" : "Finish the round"}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* --------------------------- PICK YOUR MODE ------------------------ */

function ModeForm({ scenes, items, palette, domain, onRoundDone }: {
  scenes: TicSceneDef[]; items: TicItem[]; palette: TicPalette; domain: string; onRoundDone: () => void;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [picked, setPicked] = useState<TicMode | null>(null);
  const [committed, setCommitted] = useState<null | { correct: boolean }>(null);
  const [tally, setTally] = useState({ right: 0, total: 0 });
  const [finished, setFinished] = useState(false);
  const scene = scenes[sceneIdx];
  const item = items.find((i) => i.sceneId === scene?.id && i.task === "commit-mode");

  function commit() {
    if (!item || !picked) return;
    const res = ticModeScore(item, picked);
    setCommitted(res);
    setTally((t) => ({ right: t.right + (res.correct ? 1 : 0), total: t.total + 1 }));
    if (res.correct) queueClear(scene.id + ":" + item.id);
    else queueAdd(scene.id + ":" + item.id, domain);
  }

  function next() {
    if (sceneIdx + 1 < scenes.length) { setSceneIdx(sceneIdx + 1); setPicked(null); setCommitted(null); return; }
    recordRound("mode", tally.total ? tally.right / tally.total : 0, null, { modeClean: tally.right === tally.total && tally.total > 0 });
    setFinished(true);
    onRoundDone();
  }

  if (!scene || !item) return <p className="labnote">No paired scenes in this form.</p>;
  if (finished) {
    return (
      <div className="labcard">
        <h4>Readout — PICK YOUR MODE</h4>
        <p>{tally.right} of {tally.total} mode calls on the first read. A practice count, never a grade.</p>
        <button type="button" className="gbtn alt" onClick={() => { setTally({ right: 0, total: 0 }); setFinished(false); setSceneIdx(0); setPicked(null); setCommitted(null); }}>Run it again</button>
      </div>
    );
  }
  const other: TicMode = picked === "high" ? "low" : "high";
  return (
    <div>
      <div className="labchips">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === sceneIdx ? " picked" : "")} aria-pressed={i === sceneIdx}
            onClick={() => { setSceneIdx(i); setPicked(null); setCommitted(null); }}>{s.title}</button>
        ))}
      </div>
      <p className="lede" style={{ fontSize: "1rem" }}>{scene.brief}</p>
      <p className="labprompt">{item.prompt}</p>
      {!committed ? (
        <>
          <TicScene scene={scene} mode="high" palette={palette} label={`${scene.title} — uncommitted preview renders in high sensitivity`} />
          <div className="labmodes">
            <button type="button" className={"labmode" + (picked === "high" ? " on" : "")} aria-pressed={picked === "high"} onClick={() => setPicked("high")}>High sensitivity</button>
            <button type="button" className={"labmode" + (picked === "low" ? " on" : "")} aria-pressed={picked === "low"} onClick={() => setPicked("low")}>Low sensitivity</button>
            <button type="button" className="gbtn" disabled={!picked} onClick={commit}>Commit the mode</button>
          </div>
          <p className="labnote">The preview renders one mode; your commit is a judgment, not a look-up. After the commit, both renders stand side by side.</p>
        </>
      ) : (
        <>
          <p className="labfeed" role="status">
            {committed.correct ? "✓ On the key. " : "✗ Off the key. "}{item.feedback}
          </p>
          <div className="tic-pair">
            <div>
              <p className="labflabel">Your commit — {picked} sensitivity</p>
              <TicScene scene={scene} mode={picked as TicMode} palette={palette} label={`${scene.title} — ${picked} sensitivity`} />
            </div>
            <div>
              <p className="labflabel">The other render — {other} sensitivity</p>
              <TicScene scene={scene} mode={other} palette={palette} label={`${scene.title} — ${other} sensitivity`} />
            </div>
          </div>
          <p>
            What {other} sensitivity hides that {picked} keeps readable:{" "}
            <b>{hiddenIn(scene, picked as TicMode, other).join(", ") || "nothing in this field"}</b>.{" "}
            What saturates in {picked} and keeps structure in {other}:{" "}
            <b>{scene.entities.filter((e) => isClipped(e.intensity, picked as TicMode) && !isClipped(e.intensity, other)).map((e) => e.id).join(", ") || "nothing in this field"}</b>.
            Both lists are computed from the field&apos;s own intensities — the pair is the same scene because both renders derive from one field.
          </p>
          <button type="button" className="gbtn" onClick={next}>{sceneIdx + 1 < scenes.length ? "Next pair →" : "Finish the round"}</button>
        </>
      )}
    </div>
  );
}

/* ------------------------------ THE SWEEP -------------------------- */

/* Step 7 build note (packet §8(2)): the form seats FOUR rooms, not one
   — the room-chip pattern ReadForm/ModeForm already use selects the
   room, and the room's own state lives in SweepRoom below, re-mounted
   per room (key = scene id) so every room starts clean. */
function SweepForm({ scenes, items, palette, onRoundDone }: {
  scenes: TicSceneDef[]; items: TicItem[]; palette: TicPalette; onRoundDone: () => void;
}) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = scenes[sceneIdx];
  if (!scene) return <p className="labnote">No sweep rooms in this form.</p>;
  const item = items.find((i) => i.sceneId === scene.id && i.task === "sweep-find");
  return (
    <div>
      <div className="labchips">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === sceneIdx ? " picked" : "")} aria-pressed={i === sceneIdx}
            onClick={() => setSceneIdx(i)}>{s.title}</button>
        ))}
      </div>
      <SweepRoom key={scene.id} scene={scene} item={item} palette={palette} onRoundDone={onRoundDone} />
    </div>
  );
}

function SweepRoom({ scene, item, palette, onRoundDone }: {
  scene: TicSceneDef; item: TicItem | undefined; palette: TicPalette; onRoundDone: () => void;
}) {
  const full = parseVb(scene.vb);
  const windows = [0, 0.25, 0.5].map((f) => ({ x: full.x + f * full.w, y: full.y, w: full.w / 2, h: full.h }));
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [panIdx, setPanIdx] = useState(0);
  const [panMoves, setPanMoves] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [falseTaps, setFalseTaps] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [feed, setFeed] = useState("");
  const [result, setResult] = useState<TicSweepResult | null>(null);
  const stateRef = useRef({ found, falseTaps, panMoves });
  useEffect(() => { stateRef.current = { found, falseTaps, panMoves }; });

  const layer = scene.layer ?? { startHeight: 0.14, dropPerSec: 0.008 };
  const layerFrac = Math.min(0.92, layer.startHeight + layer.dropPerSec * elapsed);

  function finish(finalElapsed: number) {
    const s = stateRef.current;
    const res = ticSweepScore(scene, s.found, s.falseTaps, Math.round(finalElapsed), s.panMoves);
    setResult(res);
    setPhase("done");
    recordRound(scene.id, res.victimsTotal ? res.victimsFound / res.victimsTotal : 0, finalElapsed,
      { sweepBest: res.complete && res.falsePositives === 0 ? Math.round(finalElapsed) : null });
    onRoundDone();
  }

  useEffect(() => {
    if (phase !== "running") return;
    const iv = setInterval(() => {
      setElapsed((e) => {
        const n = e + 0.5;
        if (layer.startHeight + layer.dropPerSec * n >= 0.92 || n >= 150) {
          clearInterval(iv);
          setTimeout(() => finish(n), 0);
        }
        return n;
      });
    }, 500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function onTap(id: string) {
    if (phase !== "running") return;
    const e = scene.entities.find((x) => x.id === id);
    if (!e) return;
    if (e.role === "victim") {
      if (!found.includes(id)) { setFound((f) => [...f, id]); setFeed(`✓ Find — ${e.reveal}`); }
    } else if (!falseTaps.includes(id)) {
      setFalseTaps((f) => [...f, id]);
      setFeed(`False positive — ${e.reveal}`);
    }
  }

  function pan(to: number) {
    if (phase !== "running" || to === panIdx || to < 0 || to >= windows.length) return;
    setPanIdx(to);
    setPanMoves((m) => m + 1);
  }

  return (
    <div>
      <p className="lede" style={{ fontSize: "1rem" }}>{scene.brief}</p>
      {item && <p className="labprompt">{item.prompt}</p>}
      <p className="labnote">{CAUTION}</p>
      {phase === "idle" && (
        <button type="button" className="gbtn" onClick={() => { setPhase("running"); setElapsed(0); setFound([]); setFalseTaps([]); setPanMoves(0); setPanIdx(0); setFeed(""); }}>
          Start the sweep — the layer starts dropping
        </button>
      )}
      {phase !== "idle" && (
        <>
          <div className="labmodes" role="group" aria-label="Pan the room">
            <button type="button" className="labmode" disabled={panIdx === 0} onClick={() => pan(panIdx - 1)}>◀ Pan left</button>
            <span className="labrec">Window {panIdx + 1} of {windows.length} · {Math.round(elapsed)}s · layer at {Math.round(layerFrac * 100)}% · {found.length} found</span>
            <button type="button" className="labmode" disabled={panIdx === windows.length - 1} onClick={() => pan(panIdx + 1)}>Pan right ▶</button>
          </div>
          <TicScene scene={scene} mode="high" palette={palette} label={scene.title} panBox={windows[panIdx]}
            layerFrac={layerFrac} foundIds={found} onTap={onTap} />
          <p className="labfeed" role="status" aria-live="polite">{feed}</p>
          {phase === "running" && (
            <button type="button" className="gbtn" onClick={() => finish(elapsed)}>End the sweep — call it</button>
          )}
        </>
      )}
      {phase === "done" && result && (
        <div className="labcard">
          <h4>Readout — THE SWEEP</h4>
          <p>
            Body shapes found: <b>{result.victimsFound} of {result.victimsTotal}</b> · false positives:{" "}
            <b>{result.falsePositives}</b> · time: <b>{result.elapsedSec}s</b> · pan moves: <b>{result.panMoves}</b>{" "}
            ({result.panPerFind.toFixed(1)} per find — {result.panDiscipline ? "inside this room's discipline line" : "wild panning: the moves outran the finds"}).
            A practice readout, never a grade — and a finished sweep never clears a room: the physical search still happens.
          </p>
          {/* Step 7 build note (packet §8(3)): the room's sweep item
              carries its teaching in `feedback`; it rides the form's
              feedback channel here, at the readout. */}
          {item && <p className="labfeed">{item.feedback}</p>}
          <button type="button" className="gbtn alt" onClick={() => { setPhase("idle"); setResult(null); setElapsed(0); }}>Reset the room</button>
        </div>
      )}
    </div>
  );
}
