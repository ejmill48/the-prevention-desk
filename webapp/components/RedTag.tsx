"use client";

/**
 * "The Red Tag" — the player. The fused loop as phases of one
 * component on the Lab chassis: SPOT (untimed — look as long as
 * looking takes) → the find starts the clock → THE CHASE (descend
 * the code tree to the governing section before the window closes)
 * → the readout (coverage language, never a grade).
 *
 * GATE POSTURE: the authored scene set is Eric's accuracy class.
 * THE PASS CLEARED Oct 31, 2026 and the set stands LOADED in
 * lib/redtag-data.ts (RT_SET.scenes, imported from
 * lib/redtag-data-staged.ts — the TIC Step 7 pattern): this player
 * serves the authored set while the gate stands "passed", and the
 * fixture set (construction-true test data under an invented
 * fixture code) only while it stands open. The gate card retires
 * with the pass; the forms do not change.
 *
 * Scoring is local and deterministic (the chassis law): a training
 * aid, never an evaluation, never a readiness verdict. The clock is
 * owned here; it only ever hands elapsed seconds into the pure core.
 */
import { useEffect, useRef, useState } from "react";
import type { RtSceneDef, RtSet, RtTreeNode } from "@/lib/redtag-data";
import {
  rtRecordRun, rtResolveScene, rtViolation, rtWalkTo,
  type RtResolve, type RtStore,
} from "@/lib/redtag-core";
import RedTagScene from "@/components/RedTagScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1";
const LS_RT = "pd_redtag_v1";

function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

export default function RedTag({ set }: { set: RtSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  /* The served set rides the gate as data: the passed authored set
   * (loaded in lib/redtag-data.ts) serves; the fixture set is the
   * audit's corpus and serves only behind an open gate. */
  const scenes = set.gate.state === "passed" ? set.scenes : set.fixtures;
  const [sceneIdx, setSceneIdx] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [landedIds, setLandedIds] = useState<string[]>([]);
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [stat, setStat] = useState<RtStore["rounds"][string] | null>(null);
  const completed = useRef(false);
  const scene = scenes[sceneIdx];

  function onSceneDone(id: string, landed: boolean) {
    setResolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      const landedNext = landed ? [...landedIds, id] : landedIds;
      if (landed) setLandedIds(landedNext);
      if (next.length === scenes.length && !completed.current) {
        completed.current = true;
        const rec = rtRecordRun(lsGet(LS_RT, { rounds: {} }), "set", { landed: landedNext.length, total: scenes.length });
        lsSet(LS_RT, rec.store);
        setStat(rec.stat);
        telemetry.complete();
      }
      return next;
    });
  }

  const runDone = resolvedIds.length === scenes.length && scenes.length > 0;
  return (
    <div>
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <h3 style={{ marginTop: 0 }}>The authored scenes are still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">
            Staged behind the pass: five worked scenes + one worked-answer autopsy on the 2021 IFC/IBC
            spine; until they load, the fixtures below are what you play.
          </p>
        </div>
      )}
      <p className="labnote">
        Authority: {set.provenance.authority}<br />
        Source: {set.provenance.source}
      </p>
      <p className="labnote">
        How the loop runs: the scene phase is untimed observation — the inspection skill. The clock
        starts on your find and prices only the chase. A tag lands only when the violation AND its
        governing section are both found; miss the window and the chase walks the tree to the section
        and shows the turns you missed.
      </p>
      <div className="labchips">
        {scenes.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === sceneIdx ? " picked" : "")}
            onClick={() => setSceneIdx(i)}>
            {s.kind === "autopsy" ? "📄 " : "🔖 "}{s.title}
            {resolvedIds.includes(s.id) ? (landedIds.includes(s.id) ? " — tagged ✓" : " — worked") : ""}
          </button>
        ))}
      </div>
      {scene && (
        <ScenePlay key={`${scene.id}:${runKey}`} scene={scene} domain={set.domain}
          onDone={(landed) => onSceneDone(scene.id, landed)} />
      )}
      {runDone && (
        <div className="labcard" style={{ marginTop: 14 }}>
          <h4>Readout — the set</h4>
          <p>
            Tags landed on <b>{landedIds.length} of {scenes.length}</b> scenes this run.
            A practice count, never a grade — the finds you missed are queued below for a later day,
            the way the Lab keeps every miss.
          </p>
          {stat && (
            <p className="labnote">
              Your record on this device: {stat.roundsDone} set run(s) · best {stat.bestLanded} of {scenes.length} tagged ·
              current streak {stat.streak} clean set(s) (every scene tagged).
            </p>
          )}
          <button type="button" className="gbtn alt" onClick={() => {
            setLandedIds([]); setResolvedIds([]); completed.current = false; setRunKey(runKey + 1); setSceneIdx(0);
          }}>Run the set again</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------- one scene ------------------------------ */

function ScenePlay({ scene, domain, onDone }: {
  scene: RtSceneDef; domain: string; onDone: (landed: boolean) => void;
}) {
  const [phase, setPhase] = useState<"spot" | "chase" | "done">("spot");
  const [feed, setFeed] = useState("");
  const [tapped, setTapped] = useState<string[]>([]);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [foundId, setFoundId] = useState<string | null>(null);
  const [tagPick, setTagPick] = useState<number | null>(null);
  const [stack, setStack] = useState<RtTreeNode[]>([]);
  const [turns, setTurns] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<RtResolve | null>(null);
  const doneFired = useRef(false);
  const elapsedRef = useRef(0);
  const stateRef = useRef({ tapped, wrongTaps, tagPick, turns, foundId });
  useEffect(() => { stateRef.current = { tapped, wrongTaps, tagPick, turns, foundId }; });

  const current: RtTreeNode[] = stack.length ? (stack[stack.length - 1].children ?? []) : scene.tree;
  const remaining = Math.max(0, scene.chaseSec - elapsed);

  function resolve(pickedLeafId: string | null, finalElapsed: number, finalTurns: number) {
    if (doneFired.current) return;
    doneFired.current = true;
    const s = stateRef.current;
    const res = rtResolveScene(scene, {
      spotPicks: s.tapped, tagPick: s.tagPick,
      pickedLeafId, elapsedSec: Math.round(finalElapsed), turnsTaken: finalTurns,
    });
    setResult(res);
    setPhase("done");
    if (res.outcome === "landed") {
      queueClear(scene.id + ":tag");
    } else {
      queueAdd(scene.id + ":tag", domain);
      if (scene.kind === "scene" && !s.foundId) queueAdd(scene.id + ":spot", domain);
    }
    onDone(res.outcome === "landed");
  }

  useEffect(() => {
    if (phase !== "chase") return;
    const iv = setInterval(() => {
      elapsedRef.current += 0.25;
      const e = elapsedRef.current;
      setElapsed(e);
      if (e >= scene.chaseSec) {
        clearInterval(iv);
        resolve(null, e, stateRef.current.turns);
      }
    }, 250);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function startChase() {
    elapsedRef.current = 0;
    setElapsed(0);
    setStack([]);
    setTurns(0);
    setPhase("chase");
  }

  function onElementTap(id: string) {
    if (phase !== "spot") return;
    const e = scene.elements.find((x) => x.id === id);
    if (!e) return;
    if (!tapped.includes(id)) setTapped((t) => [...t, id]);
    if (e.violation) {
      setFoundId(id);
      setFeed(`✓ FIND — ${e.name}. ${e.why} The clock is running: cite it.`);
      startChase();
    } else {
      setWrongTaps((n) => n + 1);
      setFeed(`Not a violation — ${e.name}. ${e.why}`);
    }
  }

  function descend(node: RtTreeNode) {
    if (phase !== "chase" || result) return;
    const t = turns + 1;
    setTurns(t);
    if (node.section) { resolve(node.id, elapsedRef.current, t); return; }
    setStack((s) => [...s, node]);
  }

  function back() {
    if (phase !== "chase" || !stack.length) return;
    setTurns((t) => t + 1);
    setStack((s) => s.slice(0, -1));
  }

  function reset() {
    doneFired.current = false;
    elapsedRef.current = 0;
    setPhase("spot"); setFeed(""); setTapped([]); setWrongTaps(0); setFoundId(null);
    setTagPick(null); setStack([]); setTurns(0); setElapsed(0); setResult(null);
  }

  return (
    <div>
      <p className="lede" style={{ fontSize: "1rem" }}>{scene.brief}</p>

      {scene.kind === "scene" && (
        <RedTagScene scene={scene} foundId={foundId} tappedIds={tapped} label={scene.title}
          onTap={phase === "spot" ? onElementTap : undefined} />
      )}

      {scene.kind === "autopsy" && scene.autopsy && (
        <div className="labcard">
          <p className="labprompt">{scene.autopsy.stem}</p>
          <ol className="rt-worked">
            {scene.autopsy.worked.map((line, i) => (
              <li key={i} className={phase === "done" && scene.autopsy!.flawLine === i ? "rt-flawline" : ""}>{line}</li>
            ))}
          </ol>
          {phase === "spot" && (
            <>
              <p className="labflabel">Tag the flaw</p>
              <div className="labchips">
                {scene.autopsy.flawTags.map((t, i) => (
                  <button key={i} type="button" className={"optbtn labchip" + (tagPick === i ? " picked" : "")}
                    onClick={() => setTagPick(i)}>{t}</button>
                ))}
              </div>
              <button type="button" className="gbtn" disabled={tagPick === null}
                onClick={() => { setFeed("Tag committed — the clock is running: chase the section that proves it."); startChase(); }}>
                Commit the tag — start the clock
              </button>
            </>
          )}
        </div>
      )}

      {feed && <p className="labfeed" role="status" aria-live="polite">{feed}</p>}

      {phase === "chase" && (
        <div className="labcard rt-chase">
          <p className="rt-clock" role="timer" aria-label="Citation clock">
            ⏱️ <b>{Math.ceil(remaining)}s</b> of {scene.chaseSec}s — the citation clock
            {stack.length > 0 && <> · you are in: {stack.map((n) => n.label).join(" → ")}</>}
          </p>
          <div className="rt-tree">
            {current.map((n) => (
              <button key={n.id} type="button" className={"rt-node" + (n.section ? " leaf" : "")}
                onClick={() => descend(n)}>
                {n.section ? "§ " : "▸ "}{n.label}
                {n.section && <span className="rt-node-cite">{n.section.code} — tap to cite this section</span>}
              </button>
            ))}
          </div>
          {stack.length > 0 && (
            <button type="button" className="gbtn alt" onClick={back}>← Back a level (costs a turn)</button>
          )}
          <p className="labnote">Turns taken: {turns}. Wandering costs clock, never points — the clock is the price.</p>
        </div>
      )}

      {phase === "done" && result && (
        <div className="labcard">
          <h4>Readout — {scene.title}</h4>
          {scene.kind === "scene" && (
            <p className="labnote">
              The find: <b>{rtViolation(scene)?.name}</b>
              {wrongTaps > 0 ? ` · ${wrongTaps} compliant element(s) tapped on the way (discrimination practice, explained as you went — never scored against you).` : " · no compliant element tapped on the way."}
            </p>
          )}
          {result.outcome === "landed" ? (
            <p style={{ fontSize: "1.05rem" }}>
              🏷️ <b>TAG LANDED — {scene.cite}</b>, {result.chase.elapsedSec}s into a {scene.chaseSec}s window
              ({result.chase.turnsTaken} turns against a {result.chase.turnsPar} par). Both finds landed:
              the violation and its section.
            </p>
          ) : result.outcome === "wrong-section" ? (
            <p style={{ fontSize: "1.05rem" }}>
              ✗ <b>Wrong section.</b> You landed on {result.chase.pickedCite ?? "a section that isn't the key"} —
              the governing section is <b>{scene.cite}</b>. The find was real; the pinpoint was not.
            </p>
          ) : result.outcome === "time-expired" ? (
            <p style={{ fontSize: "1.05rem" }}>
              ⏱️ <b>The window closed.</b> The governing section is <b>{scene.cite}</b>.
            </p>
          ) : (
            <p style={{ fontSize: "1.05rem" }}>
              <b>The scene resolved without a landing.</b> The governing section is <b>{scene.cite}</b>.
            </p>
          )}
          {(result.outcome === "time-expired" || result.outcome === "unresolved") && (
            <p className="labnote">The walk you missed: {rtWalkTo(scene).join(" → ")}</p>
          )}
          {scene.kind === "autopsy" && result.autopsy && scene.autopsy && (
            <p className="labnote">
              Your flaw tag: <b>{result.autopsy.tagPick !== null && result.autopsy.tagPick !== undefined ? scene.autopsy.flawTags[result.autopsy.tagPick] : "none"}</b> —{" "}
              {result.autopsy.tagCorrect
                ? `on the palette key. The flaw sits in line ${scene.autopsy.flawLine + 1} of the worked answer (lit above).`
                : `off the key: the planted flaw is “${scene.autopsy.flawTags[scene.autopsy.flawTagKey]}”, and it sits in line ${scene.autopsy.flawLine + 1} (lit above).`}
            </p>
          )}
          <p className="labfeed">{scene.feedback}</p>
          <button type="button" className="gbtn alt" onClick={reset}>Work this scene again</button>
        </div>
      )}
    </div>
  );
}
