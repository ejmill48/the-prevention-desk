"use client";
/**
 * Restored Inc228 (Dec 26, 2026) from the Nov 16, 2026 build source
 * map in Catalog custody (`1LQ8g9ePNnR86zBXqSm8LYeOrKgkSyX1f`)
 * when Beat the Board returned to its canonical interview-room
 * home in this isolated tree. Original content preserved; the
 * additions are this recovery note, the estate display-permutation
 * conform on the three rung option lists (picks stay original
 * index, so probe/scoring contracts are unchanged), and the
 * estate hydration-read lint conform on the mount store read.
 */
/**
 * "Beat the Board" — the player. The oral-board ladder (format of
 * record §5, Oct 29, 2026): three rungs against a scripted panel.
 * Rung 1 prints the plain ask and the candidate picks the answer
 * frame they'd stand behind. Rung 2 prints the panel's probe —
 * its lead-in names the weakest joint of THAT frame — and the
 * candidate answers it. Rung 3 changes a fact; the candidate picks
 * their absorption. The readout is a scorecard (the Interviews
 * page's ruled layout): structure rows (frame · facts · close, in
 * the Desk's order), composure rows (pace · recovery), and the
 * verdict in the panel's own scale — Below · Meets · Stands out.
 * Pace is measured per rung and reported; no rung ever locks.
 * All scoring lives in lib/board-core.ts; this file owns DOM,
 * clocks, and storage.
 *
 * While the set's accuracy gate stands OPEN, the player serves the
 * set's FIXTURE boards only (invented Fixture Panel, true by
 * construction). The authored set is staged in
 * lib/board-data-staged.ts, imported by nothing served; when the
 * gate passes, the data module points the set at it and this file
 * does not change.
 *
 * PERSISTENCE (the chassis idiom): pd_beattheboard_v1 (round
 * stats), pd_lab_queue_v1 (the shared miss queue — a board files
 * under "<board>:structure" / "<board>:probe" / "<board>:recovery"
 * for what it left short; a climbed board clears all three).
 */
import { useEffect, useRef, useState } from "react";
import type { BtBoardDef, BtSet } from "@/lib/board-data";
import { btResolveBoard, btRecordBoard, btRecordRun, type BtResolve, type BtRoundStat, type BtStore } from "@/lib/board-core";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";
import { displayPermutation } from "@/lib/option-permutation";

const STORE_KEY = "pd_beattheboard_v1";
const QUEUE_KEY = "pd_lab_queue_v1";

function loadStore(): BtStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const p = JSON.parse(raw) as BtStore; if (p && p.rounds) return p; }
  } catch { /* fresh */ }
  return { rounds: {} };
}
function queueAdd(key: string, domain: string) {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "{}") as Record<string, { count: number; domain?: string }>;
    q[key] = { count: (q[key]?.count ?? 0) + 1, domain };
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch { /* queue is best-effort */ }
}
function queueClear(key: string) {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? "{}") as Record<string, unknown>;
    if (key in q) { delete q[key]; localStorage.setItem(QUEUE_KEY, JSON.stringify(q)); }
  } catch { /* best-effort */ }
}

type Phase = "rung1" | "rung2" | "rung3" | "done";

const LIMB_LABEL: Record<string, string> = { frame: "Frame", facts: "Facts", close: "Close" };
const MODE_LABEL: Record<string, string> = {
  absorbed: "Absorbed — the change was named and the answer adapted",
  ignored: "Ignored — the old answer defended as if nothing changed",
  rattled: "Rattled — the answer was abandoned under the change",
  deflected: "Deflected — the change argued with instead of answered",
};
const PACE_LABEL: Record<string, string> = {
  "at-pace": "at pace", hip: "shot from the hip", waited: "the room waited",
};

function BoardPlayer({ board, onResolve }: {
  board: BtBoardDef;
  onResolve: (board: BtBoardDef, r: BtResolve) => void;
}) {
  const [phase, setPhase] = useState<Phase>("rung1");
  const [rung1Pick, setRung1Pick] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<BtResolve | null>(null);
  const elapsedRef = useRef(0);
  const rungSecRef = useRef<number[]>([]);
  const resolvedRef = useRef(false);

  /* The rung clock: elapsed is state advanced by the tick (the
   * chassis interval idiom). It MEASURES pace — it never closes
   * a rung on the candidate. */
  useEffect(() => {
    if (phase === "done") return;
    const iv = setInterval(() => {
      elapsedRef.current += 0.25;
      setElapsed(elapsedRef.current);
    }, 250);
    return () => clearInterval(iv);
  }, [phase]);

  const [rung2Pick, setRung2Pick] = useState<number | null>(null);

  /** Close the current rung: bank its elapsed seconds, restart
   *  the rung clock, move on. */
  const advance = (next: Phase) => {
    rungSecRef.current.push(elapsedRef.current);
    elapsedRef.current = 0;
    setElapsed(0);
    setPhase(next);
  };

  const pickRung1 = (i: number) => {
    if (phase !== "rung1") return;
    setRung1Pick(i);
    advance("rung2");
  };
  const answerProbe = (i: number) => {
    if (phase !== "rung2" || rung1Pick === null) return;
    setRung2Pick(i);
    advance("rung3");
  };
  const answerCurve = (i: number) => {
    if (phase !== "rung3" || rung1Pick === null || rung2Pick === null || resolvedRef.current) return;
    resolvedRef.current = true;
    rungSecRef.current.push(elapsedRef.current);
    const sec = rungSecRef.current;
    const r = btResolveBoard(board, {
      rung1Pick,
      rung2Pick,
      rung3Pick: i,
      rungSec: [sec[0] ?? 0, sec[1] ?? 0, sec[2] ?? 0],
    });
    setResult(r);
    setPhase("done");
    onResolve(board, r);
  };

  const reset = () => {
    resolvedRef.current = false;
    elapsedRef.current = 0;
    rungSecRef.current = [];
    setRung1Pick(null); setRung2Pick(null); setResult(null);
    setElapsed(0); setPhase("rung1");
  };

  const frame = rung1Pick !== null ? board.rung1[rung1Pick] : null;
  const mm = Math.floor(elapsed / 60);
  const ss = Math.floor(elapsed % 60).toString().padStart(2, "0");

  return (
    <div className="labcard">
      <p className="kicker">{board.title} · {board.family}</p>

      {phase !== "done" && (
        <p className="rt-clock">⏱ <strong>{mm}:{ss}</strong> into this rung — the panel is listening. Pace is read at the scorecard; no rung locks.</p>
      )}

      {(phase === "rung1" || phase === "done") && (
        <>
          <p className="kicker">Rung 1 — the plain ask</p>
          <p className="lede">“{board.question}”</p>
        </>
      )}
      {phase === "rung1" && (
        <div className="opts">
          {displayPermutation(`beat-board:${board.id}:rung1`, board.rung1.length).map((i, pos) => (
            <button key={i} type="button" className="optbtn" onClick={() => pickRung1(i)}>
              <b>{String.fromCharCode(65 + pos)}.</b> {board.rung1[i].text}
            </button>
          ))}
        </div>
      )}

      {(phase === "rung2" || phase === "rung3" || phase === "done") && frame && (
        <>
          <p className="kicker">Rung 2 — the probe, at your answer&rsquo;s weakest joint</p>
          <p>{frame.probeLead}</p>
          <p className="lede">“{board.probe}”</p>
        </>
      )}
      {phase === "rung2" && (
        <div className="opts">
          {displayPermutation(`beat-board:${board.id}:probe`, board.probeOptions.length).map((i, pos) => (
            <button key={i} type="button" className="optbtn" onClick={() => answerProbe(i)}>
              <b>{String.fromCharCode(65 + pos)}.</b> {board.probeOptions[i].text}
            </button>
          ))}
        </div>
      )}

      {(phase === "rung3" || phase === "done") && (
        <>
          <p className="kicker">Rung 3 — the curveball</p>
          <p className="lede">“{board.curveball.twist}”</p>
        </>
      )}
      {phase === "rung3" && (
        <div className="opts">
          {displayPermutation(`beat-board:${board.id}:curveball`, board.curveball.options.length).map((i, pos) => (
            <button key={i} type="button" className="optbtn" onClick={() => answerCurve(i)}>
              <b>{String.fromCharCode(65 + pos)}.</b> {board.curveball.options[i].text}
            </button>
          ))}
        </div>
      )}

      {phase === "done" && result && (
        <div className="rt-worked">
          <p>
            {result.verdict === "stands-out" && <>🥊 <strong>STANDS OUT.</strong> The board&rsquo;s top state on its own scale — structure whole, the curveball absorbed.</>}
            {result.verdict === "meets" && <>🎤 <strong>MEETS.</strong> A board-worthy climb with named work left in it — the rows below say exactly where.</>}
            {result.verdict === "below" && <>🎤 <strong>BELOW — this time.</strong> The scorecard below is the rework list; the board can be faced again.</>}
          </p>

          <div className="ob-scorecard" role="group" aria-label="The board's scorecard on this climb">
            {result.limbs.map((l, idx) => (
              <article key={l.limb} className="ob-sc-row">
                <div className="ob-sc-head"><span className="ob-sc-num">{idx + 1}</span><h3>{LIMB_LABEL[l.limb]}</h3></div>
                <p className="ob-sc-read">
                  {l.state === "held" && "Held outright — the frame carried it in full at rung 1."}
                  {l.state === "repaired" && "Repaired under the probe — thin or open at rung 1, lifted to held by the probe reply."}
                  {l.state === "open" && <>Still open. {board.rung1[rung1Pick ?? 0].probeWhy}</>}
                </p>
                <div className="ob-sc-scale" role="group" aria-label="State on this limb">
                  <span className={`ob-sc-state${l.state === "open" ? "" : " is-meets"}`}>{l.state === "open" ? "Open" : "Held"}</span>
                  {l.state === "repaired" && <span className="ob-sc-state is-stands">Repaired</span>}
                </div>
              </article>
            ))}
            <article className="ob-sc-row">
              <div className="ob-sc-head"><span className="ob-sc-num">4</span><h3>Pace</h3></div>
              <p className="ob-sc-read">
                Rung 1 {PACE_LABEL[result.pace.reads[0]]} · Rung 2 {PACE_LABEL[result.pace.reads[1]]} · Rung 3 {PACE_LABEL[result.pace.reads[2]]} — read against this board&rsquo;s band ({board.pace.floorSec}–{board.pace.ceilSec}s a rung).
              </p>
              <div className="ob-sc-scale" role="group" aria-label="Pace state">
                <span className={`ob-sc-state${result.pace.held ? " is-meets" : ""}`}>{result.pace.held ? "Held" : "Open"}</span>
              </div>
            </article>
            <article className="ob-sc-row">
              <div className="ob-sc-head"><span className="ob-sc-num">5</span><h3>Recovery</h3></div>
              <p className="ob-sc-read">{MODE_LABEL[result.recovery.mode]}.</p>
              <div className="ob-sc-scale" role="group" aria-label="Recovery state">
                <span className={`ob-sc-state${result.recovery.absorbed ? " is-meets" : ""}`}>{result.recovery.absorbed ? "Held" : "Open"}</span>
              </div>
            </article>
          </div>

          <p className="small">{board.feedback}</p>
          <p className="small muted">{board.sourceLine}</p>
          <button type="button" className="btn ghost" onClick={reset}>↻ Face this board again</button>
        </div>
      )}
    </div>
  );
}

export default function BeatTheBoard({ set }: { set: BtSet }) {
  const boards = set.gate.state === "passed" ? set.boards : set.fixtures;
  const telemetry = useScenarioTelemetry(set.id);
  const [current, setCurrent] = useState(0);
  const [results, setResults] = useState<Map<string, BtResolve>>(new Map());
  const [firsts, setFirsts] = useState<Record<string, BtResolve["verdict"]>>({});
  const [stat, setStat] = useState<BtRoundStat | null>(null);
  const runRef = useRef<Map<string, BtResolve>>(new Map());
  const recordedRef = useRef(false);

  const climbedCount = [...results.values()].filter((r) => r.climbed).length;

  // The standing hydrates from the device store on mount, so it reads
  // true on reopen — visible from the first completed board.
  useEffect(() => {
    const s = loadStore();
    const st = s.rounds[set.id];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: localStorage board store is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount update, no cascade
    if (st?.firstBoards) setFirsts(st.firstBoards);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recordOutcome = (board: BtBoardDef, r: BtResolve) => {
    if (r.climbed) {
      queueClear(`${board.id}:structure`);
      queueClear(`${board.id}:probe`);
      queueClear(`${board.id}:recovery`);
    } else {
      if (r.structureHeld < 3) queueAdd(`${board.id}:structure`, set.domain);
      if (!r.probe.key) queueAdd(`${board.id}:probe`, set.domain);
      if (!r.recovery.absorbed) queueAdd(`${board.id}:recovery`, set.domain);
    }
    if (runRef.current.has(board.id)) return;
    runRef.current.set(board.id, r);
    const next = new Map(runRef.current);
    setResults(next);
    // The standing: this board's first verdict persists to the device
    // store (first climbs count; btRecordBoard never overwrites).
    const recB = btRecordBoard(loadStore(), set.id, board.id, r.verdict);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(recB.store)); } catch { /* best-effort */ }
    if (recB.stat.firstBoards) setFirsts(recB.stat.firstBoards);
    if (next.size === boards.length && !recordedRef.current) {
      recordedRef.current = true;
      const climbed = [...next.values()].filter((x) => x.climbed).length;
      const rec = btRecordRun(loadStore(), set.id, { climbed, total: boards.length });
      try { localStorage.setItem(STORE_KEY, JSON.stringify(rec.store)); } catch { /* best-effort */ }
      setStat(rec.stat);
      telemetry.complete();
    }
  };

  const VERDICT_LABEL: Record<BtResolve["verdict"], string> = {
    "stands-out": "STANDS OUT", meets: "MEETS", below: "BELOW",
  };
  // THE STANDING READS THE FIRST-VERDICT RECORD ALONE — in-session
  // as on hydration (QA's exercise, Nov 16, 2026: letting the
  // session's results take precedence let a replay rewrite the
  // standing for the rest of the session while the store held the
  // first; firsts gains its entry at the same record point as
  // results, so the record covers every case — the tabs keep the
  // session's own map).
  const standing = boards
    .map((b, i) => {
      const v = firsts[b.id];
      return v ? { n: i + 1, v } : null;
    })
    .filter((x): x is { n: number; v: BtResolve["verdict"] } => x !== null);

  return (
    <>
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <p className="kicker">⏳ Still completing — opens when its authored stock loads</p>
          <p>{set.gate.note}</p>
          <p className="small muted">The instrument below is the real ladder — rungs, probe, curveball, scorecard — already live on fixture boards. Nothing here grades toward a credential, and nothing here scores how your voice sounds.</p>
        </div>
      )}

      <div className="labcard">
        <p className="kicker">How a board runs</p>
        <p>{set.brief}</p>
        <p className="small muted">Commit discipline: a pick is the answer you gave — the panel hears it and moves. The probe always presses the weakest joint of the answer actually given, which is why no two climbs of the same board probe the same place.</p>
      </div>

      <div className="labrow" role="tablist" aria-label="Beat the Board boards">
        {boards.map((b, i) => {
          const r = results.get(b.id);
          return (
            <button key={b.id} type="button" role="tab" aria-selected={current === i}
              className={`chip${current === i ? " on" : ""}`} onClick={() => setCurrent(i)}>
              Board {i + 1}{r ? (r.verdict === "stands-out" ? " 🥊" : r.verdict === "meets" ? " 🎤" : " ↻") : ""}
            </button>
          );
        })}
      </div>

      <BoardPlayer key={boards[current].id} board={boards[current]} onResolve={recordOutcome} />

      <div className="labcard">
        <p className="kicker">Your boards on this device</p>
        {standing.length > 0 && (
          <p className="bt-standing">
            Your standing —{" "}
            {standing.map((s, i) => (
              <span key={s.n}>
                {i > 0 && " · "}
                <span className="bt-entry">Board {s.n}: {VERDICT_LABEL[s.v]}</span>
              </span>
            ))}
            {" · "}
            <span className="bt-entry">{standing.length} of {boards.length} boards complete</span>
          </p>
        )}
        {stat ? (
          <p className="small">
            Sets played: <strong>{stat.roundsDone}</strong> · this run climbed: <strong>{climbedCount} of {boards.length}</strong>
            {" "}· best set climbed: <strong>{stat.bestClimbed}</strong> · clean-set streak: <strong>{stat.streak}</strong>
            {stat.cleared ? " · ✅ set cleared (two clean sets running)" : ""}
          </p>
        ) : (
          <p className="small">No completed set yet — face every board once and the set reads here. First climbs count; replays are practice.</p>
        )}
        <p className="small muted">A shortfall files itself to your review queue on this device (structure under “:structure”, the probe under “:probe”, the curveball under “:recovery”).</p>
      </div>
    </>
  );
}
