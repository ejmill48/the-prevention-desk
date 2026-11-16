"use client";

/**
 * "The Crew Shift" — the player. A scenario that answers back,
 * as phases of one component on the Lab chassis: the shift OPENS
 * (the still, the dispatch line, the one fact that doesn't fit)
 * → four BEATS, at each of which the learner commits an authored
 * action + one-line rationale and the next beat opens with what
 * that call produced → the AFTER-ACTION walks the four
 * commitments against the doctrine, in coverage language, never
 * a grade.
 *
 * GATE POSTURE: the authored scenarios are Eric's accuracy
 * class; they stood STAGED in lib/crewshift-data-staged.ts
 * behind the gate in lib/crewshift-data.ts until his pass
 * landed (Oct 31, 2026) — the data file's served set now points
 * at the staged scenarios (the TIC Step 7 load: an import, so
 * the passed bytes never moved), the gate card retired with
 * the flip, and the fixture set (construction-true test data
 * under an invented fixture department) stands as the audit's
 * test corpus. The forms do not change.
 *
 * THE AFTER-ACTION is scripted at v1 (lib/crewshift-data.ts
 * carries the decision): every line is authored with its
 * scenario and cited to the sources the banks cite — the live
 * Talk to Dispatch after-action is the format's later form, on
 * its own budget-law precondition. The walk below is labeled in
 * those words on its face.
 *
 * Scoring is local and deterministic (the chassis law): a
 * training aid, never an evaluation, never a readiness verdict.
 * There is no clock in this instrument: the format prices the
 * commitment, not the clock.
 */
import { useRef, useState } from "react";
import {
  type CsScenarioDef, type CsSet,
} from "@/lib/crewshift-data";
import {
  csAfterAction, csRecordRun, csScoreScenario,
  type CsScenarioResult, type CsStore,
} from "@/lib/crewshift-core";
import CrewShiftScene from "@/components/CrewShiftScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1";
const LS_CS = "pd_crewshift_v1";

function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

const READ_LABEL: Record<string, string> = {
  held: "✓ held",
  thin: "△ thin",
  missed: "✗ missed",
};

export default function CrewShift({ set }: { set: CsSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  /* The gate has passed: the player serves the authored set the
   * data file points at (the fixtures stand as the audit corpus);
   * behind an open gate it would serve the fixture set. */
  const scenarios = set.gate.state === "passed" ? set.scenarios : set.fixtures;
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [results, setResults] = useState<Record<string, CsScenarioResult>>({});
  const [stat, setStat] = useState<CsStore["rounds"][string] | null>(null);
  const completed = useRef(false);
  const scenario = scenarios[scenarioIdx];

  function onScenarioDone(id: string, res: CsScenarioResult) {
    setResults((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: res };
      if (Object.keys(next).length === scenarios.length && !completed.current) {
        completed.current = true;
        const held = scenarios.reduce((n, s) => n + (next[s.id]?.held ?? 0), 0);
        const total = scenarios.reduce((n, s) => n + (next[s.id]?.total ?? 0), 0);
        const clean = scenarios.every((s) => next[s.id]?.fullyHeld);
        const rec = csRecordRun(lsGet(LS_CS, { rounds: {} }), "set",
          { held, total, clean }, new Date().toISOString().slice(0, 10));
        lsSet(LS_CS, rec.store);
        setStat(rec.stat);
        telemetry.complete();
      }
      return next;
    });
  }

  const runDone = scenarios.length > 0 && Object.keys(results).length === scenarios.length;
  const heldTotal = scenarios.reduce((n, s) => n + (results[s.id]?.held ?? 0), 0);
  const commitTotal = scenarios.reduce((n, s) => n + (results[s.id]?.total ?? 0), 0);
  const fullyHeld = scenarios.filter((s) => results[s.id]?.fullyHeld).length;

  return (
    <div>
      {set.gate.state === "open" && (
        <div className="labcard tic-gate">
          <h3 style={{ marginTop: 0 }}>The authored scenarios are still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">
            Staged behind the pass: three authored company-level shifts — the lead desk&apos;s first
            batch; until they load, the fixtures below are what you play.
          </p>
        </div>
      )}
      <p className="labnote">
        Authority: {set.provenance.authority}<br />
        Source: {set.provenance.source}
      </p>
      <p className="labnote">
        How a shift runs: the situation opens — a still, a dispatch line, one fact that doesn&apos;t
        fit. At each of four beats you commit an action and its one line of why. The next beat opens
        with what your call produced, including the consequence you didn&apos;t price. At the close,
        the after-action walks all four commitments. Commitments are final — a later beat never
        re-opens an earlier one. Calls you miss are queued for a later day, the way the Lab keeps
        every miss.
      </p>
      <div className="labchips">
        {scenarios.map((s, i) => (
          <button key={s.id} type="button" className={"optbtn labchip" + (i === scenarioIdx ? " picked" : "")}
            onClick={() => setScenarioIdx(i)}>
            🎬 {s.title}
            {results[s.id] ? (results[s.id].fullyHeld ? " — fully held ✓" : ` — ${results[s.id].held} of ${results[s.id].total} held`) : ""}
          </button>
        ))}
      </div>
      {scenario && (
        <ScenarioPlay key={`${scenario.id}:${runKey}`} scenario={scenario} domain={set.domain}
          onDone={(res) => onScenarioDone(scenario.id, res)} />
      )}
      {runDone && (
        <div className="labcard" style={{ marginTop: 14 }}>
          <h4>Readout — the run</h4>
          <p>
            Commitments held on <b>{heldTotal} of {commitTotal}</b> across {scenarios.length} shifts —
            <b> {fullyHeld} of {scenarios.length}</b> shifts fully held. A practice count, never a
            grade: the Shift prices the chain of calls, and the misses are queued below for a
            later day.
          </p>
          {stat && (
            <p className="labnote">
              Your record on this device: {stat.roundsDone} run(s) · best {stat.bestHeld} commitments held ·
              clean-run streak {stat.streak} (every shift fully held).
            </p>
          )}
          <button type="button" className="gbtn alt" onClick={() => {
            setResults({}); completed.current = false; setRunKey(runKey + 1); setScenarioIdx(0);
          }}>Run it again</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------- one scenario ---------------------------- */

function ScenarioPlay({ scenario, domain, onDone }: {
  scenario: CsScenarioDef; domain: string; onDone: (res: CsScenarioResult) => void;
}) {
  const [phase, setPhase] = useState<"opening" | "beats" | "after">("opening");
  const [picks, setPicks] = useState<number[]>([]);
  const [result, setResult] = useState<CsScenarioResult | null>(null);
  const doneFired = useRef(false);

  const beatIdx = Math.min(picks.length, scenario.beats.length - 1);
  const beat = scenario.beats[beatIdx];
  const lastConsequence = picks.length > 0
    ? scenario.beats[picks.length - 1].options[picks[picks.length - 1]].consequence
    : null;
  const walk = result ? csAfterAction(scenario, picks) : [];

  function commit(optIdx: number) {
    if (phase !== "beats" || result) return;
    const next = [...picks, optIdx];
    setPicks(next);
    if (next.length >= scenario.beats.length) {
      if (doneFired.current) return;
      doneFired.current = true;
      const res = csScoreScenario(scenario, next);
      setResult(res);
      setPhase("after");
      for (const b of res.beats) {
        const k = `${scenario.id}:${b.beatId}`;
        if (b.read === "held") queueClear(k); else queueAdd(k, domain);
      }
      onDone(res);
    }
  }

  function reset() {
    doneFired.current = false;
    setPicks([]); setResult(null); setPhase("opening");
  }

  return (
    <div>
      {phase === "opening" && (
        <div>
          <CrewShiftScene scenario={scenario} label={scenario.title} />
          <div className="labcard">
            <h4 style={{ marginTop: 0 }}>{scenario.title}</h4>
            <p><b>Dispatch:</b> {scenario.dispatch}</p>
            <p><b>The fact that doesn&apos;t fit:</b> {scenario.oddFact}</p>
            <p className="labnote">
              Four beats. At each one you commit an action and its one line of why — and the scene
              answers before the next beat opens. Nothing here is timed: the Shift prices the
              commitment, not the clock.
            </p>
            <button type="button" className="gbtn" onClick={() => setPhase("beats")}>
              Open Beat 1 →
            </button>
          </div>
        </div>
      )}

      {phase === "beats" && beat && (
        <div className="labcard">
          {lastConsequence && (
            <p className="labfeed" style={{ marginTop: 0 }}>
              <b>Your last call produced:</b> {lastConsequence}
            </p>
          )}
          <p className="rt-clock" aria-label="Shift progress">
            🎬 <b>Beat {picks.length + 1} of {scenario.beats.length}</b> — {beat.title}
          </p>
          <div className="labchips" style={{ marginBottom: 10 }}>
            {scenario.beats.map((b, i) => (
              <span key={b.id} className={"optbtn labchip" + (i === picks.length ? " picked" : "")} aria-current={i === picks.length ? "step" : undefined}>
                {i + 1}. {b.title}{i < picks.length ? " ✓" : ""}
              </span>
            ))}
          </div>
          <p style={{ fontSize: "1.02rem" }}>{beat.situation}</p>
          <p className="labflabel">Commit — an action, and its one line of why</p>
          <div className="opts">
            {beat.options.map((o, i) => (
              <button key={i} type="button" className="optbtn" onClick={() => commit(i)}>
                <b>{o.action}</b>
                {/* The why-line prints only where the commitment
                    carries a rationale (Empty-Why conform, Nov 12,
                    2026): cs-s4's non-held commitments seat with no
                    rationale, as passed, and print no "Why:" line. */}
                {o.rationale ? (
                  <>
                    <br />
                    <span style={{ color: "var(--slate)" }}>Why: {o.rationale}</span>
                  </>
                ) : null}
              </button>
            ))}
          </div>
          <p className="labnote">Each commitment is final — the scene answers it, and the shift moves on it.</p>
        </div>
      )}

      {phase === "after" && result && (
        <div className="labcard">
          <h4>The after-action — {scenario.title}</h4>
          <p style={{ fontSize: "1.05rem" }}>
            {result.fullyHeld
              ? <>🎬 <b>Fully held — all four commitments held.</b> The walk below shows why each one stood.</>
              : <>Commitments held: <b>{result.held} of {result.total}</b>
                {result.thin > 0 ? <> · {result.thin} thin</> : null}
                {result.missed > 0 ? <> · {result.missed} missed</> : null}.
                The walk below shows what each call was priced against.</>}
          </p>
          <p className="labnote">
            The after-action in the format&apos;s design is Talk to Dispatch&apos;s walk of your four
            commitments. On the web, at v1, it is <b>scripted</b>: every line below was authored with
            this scenario and cites the sources the banks cite — the live tutor&apos;s after-action
            rides its own budget law and lands as the format&apos;s later form. Pushback where the
            rationale was thin; credit where the call was right, and why.
          </p>
          <ol>
            {walk.map(({ beatTitle, result: b }) => (
              <li key={b.beatId} style={{ marginBottom: 10 }}>
                <b>{beatTitle} — {READ_LABEL[b.read]}</b>
                <br />
                Your call: <b>{b.action}</b>
                {/* Same conform in the walk: no rationale, no
                    "Why:" line (Nov 12, 2026). */}
                {b.rationale ? (
                  <>
                    <br />
                    <span style={{ color: "var(--slate)" }}>Why: {b.rationale}</span>
                  </>
                ) : null}
                <br />
                It produced: {b.consequence}
                <br />
                <span className="labfeed">{b.afterText}</span>
              </li>
            ))}
          </ol>
          <p className="labfeed"><b>The close:</b> {scenario.provenance.closers}</p>
          <button type="button" className="gbtn alt" onClick={reset}>Work this shift again</button>
        </div>
      )}
    </div>
  );
}
