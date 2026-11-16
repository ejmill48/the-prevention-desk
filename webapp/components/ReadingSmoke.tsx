"use client";

/**
 * "Reading Smoke" — the player (blueprint §3, Steps 3–4). One run:
 * walk all four sides (each side's render derives from the one
 * smoke-truth record) → file the structured size-up, SMOKE READ
 * FIRST (the four attributes as separate fields, then the flow-path
 * call, then the size-up fields) → a short free-text report,
 * unscored for wording → the coverage readout (hit · missed ·
 * reported but read wrong) + the model reveal. Coverage, never
 * pass/fail; the readout is never called an evaluation.
 *
 * GATE POSTURE (Step 5): THE PASS LANDED Nov 12, 2026 — Eric
 * passed Tranche 1's six photographic archetypes whole, and the
 * load seated them in set.scenarios with the gate data flipped
 * to passed. The served-set switch below is the whole mechanism:
 * while the gate read open this player served the FIXTURE set
 * only (synthetic test data, true by construction); under the
 * passed gate it serves the seated scenarios — the photographic
 * stock, rendered by components/SmokePhotoScene.tsx from each
 * record's own truth record. The fixtures stand as the audit's
 * test corpus (scripts/smoke-audit.mjs), no longer served. The
 * photographic kind's assessment phase — the scored read, keyed
 * per record — has not landed: the face's passed card holds the
 * honest "still completing" state, and QA's served verification
 * is the closing act (Step 6).
 *
 * THE DETERMINATION PHASE (the 4 Ls — Blueprint ASSEMBLY
 * 2026-10-31, placement (c)): after the size-up files, the same
 * rep files the four determinations in Eric's fixed order — LIFE →
 * LIFT → LAYOUT → LOCATION — on the four-line call-out card, each
 * unlocking by COMMITMENT, not correctness (the order law lives in
 * lib/four-ls-core.ts as a function: an out-of-order filing cannot
 * land). Each commit fires its line's REVEAL immediately, in the
 * adopted format (fourLsRevealForDet — correct: "Evidence
 * recognized" + the supporting observation; incorrect: the named
 * misread + the disproving observation), rendered in the line's
 * own slot; the readout decomposes per determination — hit ·
 * missed · reported but read wrong — never a grade. Determination
 * truths derive from this scenario's own recorded truth (LIFT by
 * the derivation in lib/four-ls-core.ts). Of the framework's
 * authored doctrine, the worked rep has PASSED AS WRITTEN and
 * loads on this face as the model rep (lib/four-ls-rep.ts, via
 * the single data source); what still stands GREY stages in
 * lib/four-ls-data-staged.ts, imported by the audit only — never
 * by this player.
 *
 * Scoring is local and deterministic (the chassis law): a training
 * aid, never an evaluation, never a readiness verdict. Missed CUE
 * TYPES feed the shared pd_lab_queue_v1 review queue; the re-test
 * changes archetype.
 *
 * THE LESSON → GAME FORM (the Doors conform — Eric's ruling,
 * Nov 12, 2026: "Too much writing. Break it up into a lesson or
 * training then goes into the game. Not a page of information."):
 * the face opens as a menu of TWO DOORS — The Lesson (Division's
 * four steps from the face's own stock: the frame · the doctrine
 * · the worked rep · the model reveal, per CD's pattern
 * settlement sustaining Division's structure as the structure of
 * record) and The Scenarios, the game, never locked behind the
 * lesson. The game door's status line stands only while part of
 * the set genuinely completes, in plain state words; at the
 * completed posture (set.gate.state === "completed") it strikes
 * whole and the face carries no gate text. The stock moved whole
 * into this form — nothing was dropped; the relocation map
 * stands in the build record. In the game's coverage readout,
 * the split runs at the determination grain: a missed L's name
 * is a door back to the doctrine room (Step 2). The Trainer's
 * scored run (SmokePhotoRun, below) consumes the assessment
 * machinery the gate flip built — smokePhotoFields +
 * smokePhotoModelLines, keyed per seated record — so the phase
 * the flip opened is open in the run, not merely unlocked.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { SmokeFixture, SmokeSet, SmokeSideId, SmokeServedPhotoRecord } from "@/lib/smoke-data";
import { SMOKE_SIDES } from "@/lib/smoke-data";
import {
  composeScenario, smokeFields, smokeHashFromCode, smokeModelLines, smokePhotoFields,
  smokePhotoModelLines, smokeScore,
  SMOKE_EMPTY_STAT, type SmokeRoundStat, type SmokeScenario, type SmokeStore,
} from "@/lib/smoke-core";
import {
  DETERMINATIONS, DETERMINATION_ORDER, FOUR_LS_CALL_OUT, FOUR_LS_GATE, FOUR_LS_SEAM,
  FOUR_LS_WORKED_REP, LIFT_DEFINITION, type DeterminationId,
} from "@/lib/four-ls-data";
import {
  fieldsForDetermination, fourLsCommit, fourLsComplete, fourLsFields, fourLsModelLines,
  fourLsNext, fourLsRecordRound, fourLsRevealForDet, fourLsScore, FOUR_LS_EMPTY_FILING, FOUR_LS_EMPTY_STAT,
  FOUR_LS_WIND_FLAG_LINE, type FourLsFiling, type FourLsReveal, type FourLsStat,
} from "@/lib/four-ls-core";
import { verdict } from "@/lib/lab-core";
import SmokeScene from "@/components/SmokeScene";
import SmokePhotoScene from "@/components/SmokePhotoScene";
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1";
const LS_SMOKE = "pd_smoke_v1";
const LS_FOURLS = "pd_fourls_v1";
const LS_LESSON = "pd_smoke_lesson_v1";

const CAUTION =
  "Standing caution, in your path on purpose: a smoke read is one size-up input among several — the 360°, interior reports, and building knowledge stand beside it. Nothing in this trainer turns a smoke read into a go/no-go call, and no readout here is a readiness verdict.";

function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }
function queueAdd(key: string, tag: string) { const q = lsGet<Record<string, { due: string; tag: string }>>(LS_Q, {}); const d = new Date(); d.setDate(d.getDate() + 1); q[key] = { due: d.toISOString().slice(0, 10), tag: tag || "" }; lsSet(LS_Q, q); }
function queueClear(key: string) { const q = lsGet<Record<string, unknown>>(LS_Q, {}); if (q[key]) { delete q[key]; lsSet(LS_Q, q); } }

function recordRound(key: string, accuracy: number, missedCues: string[]) {
  const store = lsGet<SmokeStore>(LS_SMOKE, { rounds: {}, drillClean: false });
  const prev: SmokeRoundStat = { ...SMOKE_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  const allClean = accuracy === 1;
  const cuesMissed = { ...prev.cuesMissed };
  for (const c of missedCues) cuesMissed[c] = (cuesMissed[c] ?? 0) + 1;
  const next: SmokeRoundStat = {
    ...prev,
    date: new Date().toISOString().slice(0, 10),
    roundsDone: prev.roundsDone + 1,
    streak: allClean ? prev.streak + 1 : 0,
    cleared: prev.cleared || (allClean && prev.streak + 1 >= 2),
    bestStreak: Math.max(prev.bestStreak, allClean ? prev.streak + 1 : prev.streak),
    lastAccuracy: accuracy,
    lastPace: null,
    cuesMissed,
  };
  lsSet(LS_SMOKE, { rounds: { ...store.rounds, [key]: next }, drillClean: store.drillClean || allClean });
}

/** The 4 Ls round record (pd_fourls_v1): per-scenario stats + the
 *  per-determination miss counts — the chassis store idiom, local
 *  only. */
function recordFourLsRound(key: string, missedDets: ReturnType<typeof fourLsScore>["missedDets"]) {
  const store = lsGet<{ rounds: Record<string, FourLsStat> }>(LS_FOURLS, { rounds: {} });
  const prev: FourLsStat = { ...FOUR_LS_EMPTY_STAT, ...(store.rounds[key] ?? {}) };
  lsSet(LS_FOURLS, { rounds: { ...store.rounds, [key]: fourLsRecordRound(prev, missedDets) } });
}

/* --------------------- THE DOORS (the conform) -------------------- */

type LessonStepId = "frame" | "doctrine" | "rep" | "reveal";
type Room = "face" | "lesson" | "game" | LessonStepId;

const LESSON_LINE = "The doctrine and one worked rep, read whole — the model before your own runs.";
const GAME_LINE = "Your runs: walk the building, file the size-up, make the four calls — play calls on the four reads; the lesson trains them.";
const HANDOFF_LINE = "The model is read. Now the smoke is yours to call.";

const LESSON_STEPS: { id: LessonStepId; name: string; line: string }[] = [
  { id: "frame", name: "The Frame", line: "How this lab works — the panel carries the doctrine, this Lab carries the reps." },
  { id: "doctrine", name: "The Doctrine", line: "The four determinations in order, the LIFT definition, the call-out, and the seam." },
  { id: "rep", name: "The Worked Rep", line: "One scenario carried through the four determinations — read whole." },
  { id: "reveal", name: "The Model Reveal", line: "What the rep shows, line by line — the model for your own runs." },
];

/** The estate door (the Division door form): headline · one line ·
 *  a state chip where a true state exists · a visible chevron. */
function DoorButton({ title, line, chip, onOpen }: {
  title: string; line: string; chip?: string; onOpen: () => void;
}) {
  return (
    <button type="button" className="door" onClick={onOpen}
      style={{ width: "100%", textAlign: "left", font: "inherit", cursor: "pointer", display: "block" }}>
      <b>{title}<span aria-hidden="true" style={{ display: "inline", float: "right", color: "var(--ember)", fontSize: "1.2rem", lineHeight: 1, marginTop: 0 }}>›</span></b>
      <span>{line}</span>
      {chip ? (
        <span style={{ marginTop: 6 }}>
          <span style={{ display: "inline-block", border: "1px solid var(--line)", borderRadius: 999, padding: "1px 9px", fontSize: "0.78rem", color: "var(--ink-soft)" }}>{chip}</span>
        </span>
      ) : null}
    </button>
  );
}

/** The worked rep face (Step 3): the model run, read whole —
 *  the status line, the scenario, and the four determinations
 *  filed with their readouts and notes, exactly as the stock
 *  prints them. Declared before the doctrine face so the file's
 *  source order keeps the framework's index law (the rep's map
 *  precedes the seam's single print, in the doctrine room). */
function RepFace() {
  return (
    <div>
      <p className="labnote">
        {FOUR_LS_WORKED_REP.status}. One scenario carried through the four determinations —
        read the split honestly: three lines hit, and the fourth is the one the smoke was
        always going to test.
      </p>
      <p>{FOUR_LS_WORKED_REP.scenario}</p>
      {FOUR_LS_WORKED_REP.determinations.map((d) => (
        <div key={d.line} className="fourls-repline">
          <p style={{ marginBottom: 4 }}>
            <b>{d.line}</b> — <em>{d.question}</em><br />
            Filed: {d.filed}<br />
            <b>{d.readout === "hit" ? "✓ hit" : d.readout === "missed" ? "— not reported" : "✗ reported, but read wrong"}</b>
          </p>
          <p className="labnote" style={{ marginTop: 0 }}>{d.readoutNote}</p>
        </div>
      ))}
    </div>
  );
}

/** The doctrine face (Step 2): the four determinations in their
 *  fixed order, the LIFT definition of record, the call-out, and
 *  THE SEAM closing the room — Division's order, every word by
 *  expression from the single data source. */
function DoctrineFace() {
  return (
    <div>
      <p><b>The four determinations, in order</b> — the calls the four reads feed:</p>
      <ul className="lablist">
        {DETERMINATIONS.map((d) => (
          <li key={d.id}><b>{d.name}</b> — <em>{d.question}</em></li>
        ))}
      </ul>
      <p className="labnote">{LIFT_DEFINITION} <em>(The definition of record — adopted verbatim, Oct 30, 2026.)</em></p>
      <p className="labnote"><strong>The call-out</strong> — the one script, as adopted
        (Oct 31, 2026): {FOUR_LS_CALL_OUT}</p>
      <p className="fourls-seam"><b>The seam — of record:</b> {FOUR_LS_SEAM}</p>
    </div>
  );
}

/** The frame face (Step 1): how this lab works — the doctrine
 *  panel's proposition, the standing caution, and the motion
 *  note, each exactly once, in the lesson's first room. */
function FrameFace() {
  return (
    <div>
      <p className="labnote">
        The doctrine panel for this reading is{" "}
        <Link href="/field-training/reading-smoke">Field Training Topic 8 — Reading Smoke Is Reading the Fire</Link>:
        the panel carries the doctrine, this Lab carries the reps — adjacent doors, separate records.
      </p>
      <p className="labnote">{CAUTION}</p>
      <p className="labnote">
        Motion note: velocity is graded on the plume&apos;s motion. If your system setting reduces
        motion, the plume holds still — treat a still plume as unreadable for velocity, never as lazy smoke.
      </p>
    </div>
  );
}

/** The model reveal face: the rep's reveal, line by line — and
 *  the lesson's last face closes on the handoff line and the
 *  door into the game. */
function RevealFace({ onPlay }: { onPlay: () => void }) {
  return (
    <div>
      <ul className="lablist">
        {FOUR_LS_WORKED_REP.reveal.map((l, i) => (<li key={i}>{l}</li>))}
      </ul>
      <p><b>{HANDOFF_LINE}</b></p>
      <DoorButton title="The Scenarios" line={GAME_LINE} onOpen={onPlay} />
    </div>
  );
}

export default function ReadingSmoke({ set }: { set: SmokeSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  const completed = useRef(false);
  const gateOpen = set.gate.state === "open";
  const [fixtureId, setFixtureId] = useState<string>(
    (gateOpen ? set.fixtures[0]?.id : set.scenarios[0]?.id) ?? "");
  const [codeText, setCodeText] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const fixture = gateOpen
    ? (set.fixtures.find((f) => f.id === fixtureId) ?? set.fixtures[0])
    : undefined;
  const record = !gateOpen
    ? (set.scenarios.find((r) => r.id === fixtureId) ?? set.scenarios[0])
    : undefined;
  const plate = record ? set.plates.find((p) => p.id === record.plateId) : undefined;

  const [room, setRoom] = useState<Room>("face");
  const [lessonRead, setLessonRead] = useState<LessonStepId[]>([]);
  const [runsFiled, setRunsFiled] = useState(0);
  useEffect(() => {
    setLessonRead(lsGet<{ read: LessonStepId[] }>(LS_LESSON, { read: [] }).read);
    const store = lsGet<SmokeStore>(LS_SMOKE, { rounds: {}, drillClean: false });
    setRunsFiled(Object.values(store.rounds).reduce((n, r) => n + (r.roundsDone || 0), 0));
  }, [room]);

  function goStep(id: LessonStepId) {
    setLessonRead((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      lsSet(LS_LESSON, { read: next });
      return next;
    });
    setRoom(id);
  }

  function roundDone() {
    if (completed.current) return;
    completed.current = true;
    telemetry.complete();
  }

  function runCode() {
    const h = smokeHashFromCode(codeText);
    if (h === null) { setCodeNote("That code doesn't parse — scenario codes look like RS-DERTDS4DB."); return; }
    const hitFx = set.fixtures.find((f) => composeScenario(f.seed).seedHash === h);
    if (hitFx) { setFixtureId(hitFx.id); setCodeNote(`Code accepted — ${hitFx.title}, the identical composition.`); return; }
    if (set.gate.state === "open") {
      setCodeNote("That code composes a real scenario — and its content stands behind the accuracy gate (Step 5). Codes unlock with the passed batches; the fixture checks above are the open runs.");
      return;
    }
    setCodeNote("That code doesn't match a loaded scenario.");
  }

  const currentStep = LESSON_STEPS.find((s) => s.id === room);
  const nextStep = currentStep
    ? LESSON_STEPS[LESSON_STEPS.indexOf(currentStep) + 1]
    : undefined;
  const lessonChip = lessonRead.length > 0 ? `${lessonRead.length} of ${LESSON_STEPS.length} read` : undefined;
  const runsChip = runsFiled > 0 ? `${runsFiled} run${runsFiled > 1 ? "s" : ""} filed` : undefined;

  return (
    <div>
      {room === "face" && (
        <div>
          <p>Learn the read, then run the reps — smoke is the fire talking; this lab teaches you to listen.</p>
          <nav aria-label="Reading Smoke — the two doors" style={{ display: "grid", gap: 12 }}>
            <DoorButton title="The Lesson" line={LESSON_LINE} chip={lessonChip}
              onOpen={() => setRoom("lesson")} />
            <div>
              <DoorButton title="The Scenarios" line={GAME_LINE} chip={runsChip}
                onOpen={() => setRoom("game")} />
              {/* The game door's status line (CD pattern settlement):
                  plain state words while part of the set genuinely
                  completes — the gate note's posture framing does
                  not ride it — and struck whole when the set
                  completes: the completed branch renders no line. */}
              {set.gate.state === "open" && (
                <p className="labnote" style={{ marginTop: 8 }}>Still completing — the authored scenarios are not loaded yet.</p>
              )}
              {set.gate.state === "passed" && (
                <p className="labnote" style={{ marginTop: 8 }}>The scenarios are loaded — the scored read is still completing.</p>
              )}
              {set.gate.state === "completed" && null}
            </div>
          </nav>
          <details style={{ marginTop: 16 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>Provenance — authority &amp; source</summary>
            <p className="labnote">
              Authority: {set.provenance.authority}<br />
              Source: {set.provenance.source}
            </p>
          </details>
        </div>
      )}

      {room === "lesson" && (
        <div>
          <p><button type="button" className="gbtn alt" onClick={() => setRoom("face")}>← Back to the doors</button></p>
          <nav aria-label="The lesson — the step doors" style={{ display: "grid", gap: 10 }}>
            {LESSON_STEPS.map((s) => (
              <DoorButton key={s.id} title={s.name} line={s.line}
                chip={lessonRead.includes(s.id) ? "✓ Read" : undefined}
                onOpen={() => goStep(s.id)} />
            ))}
          </nav>
        </div>
      )}

      {currentStep && (
        <div>
          <p><button type="button" className="gbtn alt" onClick={() => setRoom("lesson")}>← Back to the lesson</button></p>
          <h3 style={{ marginTop: 0 }}>{currentStep.name}</h3>
          <p className="labnote">{currentStep.line}</p>
          {room === "frame" && <FrameFace />}
          {room === "doctrine" && <DoctrineFace />}
          {room === "rep" && <RepFace />}
          {room === "reveal" && <RevealFace onPlay={() => setRoom("game")} />}
          {nextStep && room !== "reveal" && (
            <div style={{ marginTop: 16 }}>
              <p className="labnote" style={{ marginBottom: 6 }}>Next step:</p>
              <DoorButton title={nextStep.name} line={nextStep.line} onOpen={() => goStep(nextStep.id)} />
            </div>
          )}
        </div>
      )}

      {room === "game" && (
        <div>
          <p><button type="button" className="gbtn alt" onClick={() => setRoom("face")}>← Back to the doors</button></p>
          <p><b>{HANDOFF_LINE}</b></p>
          {set.gate.state === "open" && (
            <details style={{ margin: "10px 0" }}>
              <summary style={{ cursor: "pointer", fontWeight: 600 }}>About the fixture checks</summary>
              <p className="labnote">
                What runs below is the instrument itself, on fixture checks — synthetic buildings whose
                smoke truths are known by construction, so the reads can be proven before any authored
                scenario asks to be believed.
              </p>
            </details>
          )}
          {gateOpen && (
            <div className="labchips" role="tablist" aria-label="Fixture checks">
              {set.fixtures.map((f) => (
                <button key={f.id} type="button" className={"optbtn labchip" + (fixture && f.id === fixture.id ? " picked" : "")}
                  onClick={() => setFixtureId(f.id)}>
                  {f.title} · {composeScenario(f.seed).code}
                </button>
              ))}
            </div>
          )}
          {!gateOpen && (
            <div className="labchips" role="tablist" aria-label="Scenarios">
              {set.scenarios.map((r) => (
                <button key={r.id} type="button" className={"optbtn labchip" + (record && r.id === record.id ? " picked" : "")}
                  onClick={() => setFixtureId(r.id)}>
                  {r.title}
                </button>
              ))}
            </div>
          )}
          {gateOpen && (
          <div className="labsegs" aria-label="Run a scenario by code">
            <span className="labrec">Scenario code:</span>
            <input
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              placeholder="RS-________"
              aria-label="Scenario code"
              style={{ font: "inherit", padding: "6px 10px", borderRadius: 8, border: "1px solid #C9D2DB", textTransform: "uppercase" }}
            />
            <button type="button" className="gbtn alt" onClick={runCode}>Run the code</button>
            {codeNote && <span className="labrec">{codeNote}</span>}
          </div>
          )}

          {!gateOpen && (record && plate ? (
            <>
              <div className="labcard">
                <p><b>{record.title}</b> — {plate.label}. Read the smoke while it moves: its motion is part of the read.</p>
                <SmokePhotoScene record={record} plate={plate} label={`${record.title} — photographic scenario`} />
                {set.gate.state === "passed" && (
                  <p className="labnote">
                    The scored read for the photographic scenarios — the assessment phase, keyed to each
                    record — is still completing. The stock above is the passed stock, served whole.
                  </p>
                )}
              </div>
              {set.gate.state === "completed" && (
                <SmokePhotoRun key={record.id} record={record} set={set} onRoundDone={roundDone} />
              )}
            </>
          ) : (
            <p className="labnote">No scenarios are loaded.</p>
          ))}

          {gateOpen && (fixture
            ? <SmokeRun key={fixture.id} fixture={fixture} set={set} onRoundDone={roundDone} onOpenDoctrine={() => goStep("doctrine")} />
            : <p className="labnote">No scenarios are loaded.</p>)}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ THE RUN ---------------------------- */

/** THE SCORED RUN (the assessment phase, opened at the gate's
 *  completion): the seated photographic record's own run. Its
 *  filing fields are smokePhotoFields(record) — the six shared
 *  attribute fields keyed to the record's own truth, plus the
 *  flow-path fields offering the record's own anchors by label —
 *  filed here and scored by smokeScore in the run, with the same
 *  three readout classes, the same cue queue, and the same local
 *  round record as the fixture run. The model reveal is
 *  smokePhotoModelLines(record): the record's truth restated from
 *  the record itself. */
function SmokePhotoRun({ record, set, onRoundDone }: {
  record: SmokeServedPhotoRecord; set: SmokeSet; onRoundDone: () => void;
}) {
  const fields = smokePhotoFields(record);
  const [phase, setPhase] = useState<"file" | "readout">("file");
  const [fieldAns, setFieldAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    fields.forEach((f) => { o[f.id] = f.multi ? [] : null; });
    return o;
  });
  const res = phase === "readout" ? smokeScore(fields, fieldAns) : null;

  function pick(fid: string, multi: boolean | undefined, i: number) {
    setFieldAns((a) => {
      const next = { ...a };
      if (multi) { const arr = Array.isArray(next[fid]) ? [...(next[fid] as number[])] : []; const at = arr.indexOf(i); if (at >= 0) arr.splice(at, 1); else arr.push(i); next[fid] = arr; }
      else next[fid] = i;
      return next;
    });
  }

  function toReadout() {
    const r = smokeScore(fields, fieldAns);
    const allCues = [...new Set(r.elements.map((e) => e.cue))];
    for (const cue of allCues) {
      if (r.missedCues.includes(cue)) queueAdd(`${set.id}:${cue}`, set.domain);
      else queueClear(`${set.id}:${cue}`);
    }
    recordRound(record.id, r.total ? r.hit / r.total : 0, r.missedCues);
    setPhase("readout");
    onRoundDone();
  }

  return (
    <div>
      {phase === "file" && (
        <div className="labform">
          <p><b>File the scored read.</b> Read the scene above and file the read it calls
            for — the attributes, the neutral plane, and the flow path, each field keyed
            to this record&apos;s own truth. The readout follows the filing.</p>
          {fields.map((f) => (
            <div key={f.id} className="labfield">
              <span className="labflabel">{f.label}</span>
              <div className="labchips">
                {f.options.map((o, i) => {
                  const picked = f.multi ? (fieldAns[f.id] as number[] | null)?.includes(i) : fieldAns[f.id] === i;
                  return (
                    <button key={i} type="button" className={"optbtn labchip" + (picked ? " picked" : "")}
                      onClick={() => pick(f.id, f.multi, i)}>{o}</button>
                  );
                })}
              </div>
            </div>
          ))}
          <button type="button" className="gbtn" onClick={toReadout}>Show the readout</button>
        </div>
      )}
      {phase === "readout" && res && (
        <div className="labcard">
          <h4>Coverage readout — {verdict(res.hit, res.total)}</h4>
          <p className="labnote">{res.hit} of {res.total} elements covered. A practice readout, never a grade.</p>
          <ul className="lablist">
            {res.elements.map((e, i) => (
              <li key={i}>
                {e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>
                {e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : ""}
                {e.state !== "hit" ? ` (cue: ${e.cue} — queued for a re-test on a different building)` : ""}
              </li>
            ))}
          </ul>
          <h4>The model — the truth record for this scenario</h4>
          <ul className="lablist">
            {smokePhotoModelLines(record).map((l, i) => (<li key={i}>{l}</li>))}
          </ul>
          <p className="labnote">{CAUTION}</p>
          <button type="button" className="gbtn alt" onClick={() => {
            setFieldAns(() => { const o: Record<string, number | number[] | null> = {}; fields.forEach((f) => { o[f.id] = f.multi ? [] : null; }); return o; });
            setPhase("file");
          }}>Run it again</button>
        </div>
      )}
    </div>
  );
}

function SmokeRun({ fixture, set, onRoundDone, onOpenDoctrine }: {
  fixture: SmokeFixture; set: SmokeSet; onRoundDone: () => void;
  onOpenDoctrine: () => void;
}) {
  const detTelemetry = useScenarioTelemetry("four-ls");
  const scenario: SmokeScenario = composeScenario(fixture.seed);
  const fields = [...smokeFields(scenario), ...fixture.sizeupFields];
  const detFields = fourLsFields(scenario);
  const smokeFieldCount = fields.length - fixture.sizeupFields.length;
  const [visited, setVisited] = useState<SmokeSideId[]>([]);
  const [side, setSide] = useState<SmokeSideId | null>(null);
  const [phase, setPhase] = useState<"walk" | "file" | "determinations" | "critique" | "readout">("walk");
  const [filing, setFiling] = useState<FourLsFiling>(FOUR_LS_EMPTY_FILING);
  /** The per-L reveals, fired on each commit in the adopted
   *  format — rendered in the committed line's own slot,
   *  immediately, never deferred to the readout (R-1). */
  const [reveals, setReveals] = useState<Partial<Record<DeterminationId, FourLsReveal>>>({});
  const [detAns, setDetAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    detFields.forEach((f) => { o[f.id] = null; });
    return o;
  });
  const [fieldAns, setFieldAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    fields.forEach((f) => { o[f.id] = f.multi ? [] : null; });
    return o;
  });
  const [report, setReport] = useState("");
  const res = phase === "readout" ? smokeScore(fields, fieldAns) : null;
  const detRes = phase === "readout" ? fourLsScore(detFields, filing) : null;
  const nextDet = fourLsNext(filing);

  /** Commit the current determination (the order law refuses
   *  anything else — fourLsCommit returns null and the card does
   *  not move). An empty commit files the line as missed. */
  function commitDet(skip: boolean) {
    const det = fourLsNext(filing);
    if (!det) return;
    const next = fourLsCommit(filing, det, skip ? {} : detAns);
    if (next) {
      setFiling(next);
      const r = fourLsRevealForDet(scenario, detFields, det, next);
      if (r) setReveals((prev) => ({ ...prev, [det]: r }));
    }
  }

  function pick(fid: string, multi: boolean | undefined, i: number) {
    setFieldAns((a) => {
      const next = { ...a };
      if (multi) { const arr = Array.isArray(next[fid]) ? [...(next[fid] as number[])] : []; const at = arr.indexOf(i); if (at >= 0) arr.splice(at, 1); else arr.push(i); next[fid] = arr; }
      else next[fid] = i;
      return next;
    });
  }

  function toReadout() {
    const r = smokeScore(fields, fieldAns);
    const allCues = [...new Set(r.elements.map((e) => e.cue))];
    for (const cue of allCues) {
      if (r.missedCues.includes(cue)) queueAdd(`${set.id}:${cue}`, set.domain);
      else queueClear(`${set.id}:${cue}`);
    }
    recordRound(fixture.id, r.total ? r.hit / r.total : 0, r.missedCues);
    const dr = fourLsScore(detFields, filing);
    for (const d of dr.dets) {
      if (d.state !== "hit") queueAdd(`four-ls:${d.id}`, set.domain);
      else queueClear(`four-ls:${d.id}`);
    }
    recordFourLsRound(fixture.id, dr.missedDets);
    detTelemetry.complete();
    setPhase("readout");
    onRoundDone();
  }

  function renderFields(list: typeof fields) {
    return list.map((f) => (
      <div key={f.id} className="labfield">
        <span className="labflabel">{f.label}</span>
        <div className="labchips">
          {f.options.map((o, i) => {
            const picked = f.multi ? (fieldAns[f.id] as number[] | null)?.includes(i) : fieldAns[f.id] === i;
            return (
              <button key={i} type="button" className={"optbtn labchip" + (picked ? " picked" : "")}
                onClick={() => pick(f.id, f.multi, i)}>{o}</button>
            );
          })}
        </div>
      </div>
    ));
  }

  return (
    <div>
      {phase === "walk" && (
        <div className="labcard">
          <p>{fixture.brief}</p>
          <p className="labnote"><b>Conditions:</b> {scenario.condition} · <b>Building:</b> {scenario.archetype.name} — {scenario.archetype.construction}</p>
          <p>Walk the building. The report unlocks when all four sides have been read — and read the smoke while you walk: it is moving, and its motion is part of the read.</p>
          <div className="labchips">
            {SMOKE_SIDES.map((s) => (
              <button key={s} type="button" className={"optbtn labchip" + (side === s ? " picked" : "")}
                onClick={() => { if (!visited.includes(s)) setVisited([...visited, s]); setSide(s); }}>
                Side {s}{visited.includes(s) ? " ✓" : ""}
              </button>
            ))}
          </div>
          {side && (
            <SmokeScene scenario={scenario} side={side} label={`${fixture.title} — Side ${side}`} />
          )}
          {visited.length === 4 && (
            <button type="button" className="gbtn" onClick={() => setPhase("file")}>All four sides read — file the size-up</button>
          )}
        </div>
      )}
      {phase === "file" && (
        <div className="labform">
          <p><b>File the size-up.</b> The smoke read goes first — the four attributes as their own
            fields, then the flow-path call — and only then the size-up itself. Structured fields
            are what the Desk can check; your own transmission below is kept unscored for wording.</p>
          <h4>1 · Read the smoke</h4>
          {renderFields(fields.slice(0, smokeFieldCount))}
          <h4>2 · The size-up</h4>
          {renderFields(fields.slice(smokeFieldCount))}
          <h4>3 · Your transmission</h4>
          <div className="labfield">
            <span className="labflabel">The report as you would put it on the radio (unscored for wording)</span>
            <textarea
              value={report}
              onChange={(e) => setReport(e.target.value)}
              rows={3}
              aria-label="Your transmission, unscored"
              style={{ width: "100%", font: "inherit", padding: "8px 10px", borderRadius: 8, border: "1px solid #C9D2DB" }}
            />
          </div>
          <button type="button" className="gbtn" onClick={() => setPhase("determinations")}>Commit the size-up — file the four determinations</button>
        </div>
      )}
      {phase === "determinations" && (
        <div className="labform">
          <p><b>The 4 Ls — file the four determinations, in order.</b> The smoke was the
            evidence; these are the determinations it feeds, filed as the call-out runs:
            LIFE → LIFT → LAYOUT → LOCATION. A line unlocks when the line above it
            commits — right or wrong — because the sequence is the training. A line you
            cannot call, file as missed and move on; it is never blocked.</p>
          <p className="labnote"><strong>The call-out</strong> — the one script, as adopted
            (Oct 31, 2026): {FOUR_LS_CALL_OUT}</p>
          {FOUR_LS_GATE.state === "open" && (
            <p className="labnote"><strong>Fixture truths.</strong> {FOUR_LS_GATE.note}</p>
          )}
          <div className="fourls-card" aria-label="The four-line call-out card">
            {DETERMINATIONS.map((spec) => {
              const idx = DETERMINATION_ORDER.indexOf(spec.id);
              const committed = filing.committed.includes(spec.id);
              const current = nextDet === spec.id;
              const lineFields = fieldsForDetermination(detFields, spec.id);
              const reveal = reveals[spec.id];
              return (
                <div key={spec.id} className={"fourls-line" + (!committed && !current ? " locked" : "")}>
                  <div className="fourls-linehead">
                    <span><span className="fourls-lname">{idx + 1} · {spec.name}</span>{" "}
                      <span className="fourls-q">{spec.question}</span></span>
                    <span className="fourls-state">
                      {committed ? "Filed" : current ? "Your call" : `Files after ${DETERMINATIONS[idx - 1].name} commits`}
                    </span>
                  </div>
                  {spec.id === "lift" && (
                    <p className="labnote">{LIFT_DEFINITION} <em>(The definition of record — adopted verbatim, Oct 30, 2026.)</em></p>
                  )}
                  {spec.id === "lift" && (
                    <p className="labnote">The velocity material behind this line is Topic 8&apos;s —{" "}
                      <Link href="/field-training/reading-smoke">Reading Smoke Is Reading the Fire</Link>{" "}
                      teaches it; this card keys on its values and restates none of it.</p>
                  )}
                  {spec.id === "location" && (
                    <p className="labnote">The location method — comparing the smoke across the openings — is the evidence layer&apos;s:{" "}
                      <Link href="/field-training/reading-smoke">Topic 8</Link> carries it, by reference.</p>
                  )}
                  {committed && (
                    <p className="fourls-filed">
                      {lineFields.map((f) => {
                        const v = filing.answers[f.id];
                        return `${f.element}: ${typeof v === "number" ? f.options[v] : "not reported"}`;
                      }).join(" · ")}
                    </p>
                  )}
                  {committed && reveal && (
                    <p className="fourls-reveal">
                      <b>{reveal.head}.</b> {reveal.body}
                    </p>
                  )}
                  {current && (
                    <>
                      {lineFields.map((f) => (
                        <div key={f.id} className="labfield">
                          <span className="labflabel">{f.label}</span>
                          <div className="labchips">
                            {f.options.map((o, i) => (
                              <button key={i} type="button"
                                className={"optbtn labchip" + (detAns[f.id] === i ? " picked" : "")}
                                onClick={() => setDetAns((a) => ({ ...a, [f.id]: i }))}>{o}</button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="labsegs">
                        <button type="button" className="gbtn" onClick={() => commitDet(false)}>Commit {spec.name}</button>
                        <button type="button" className="gbtn alt" onClick={() => commitDet(true)}>File as missed — move on</button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {fourLsComplete(filing) && (
            <button type="button" className="gbtn" onClick={() => setPhase("critique")}>Review my report</button>
          )}
        </div>
      )}
      {phase === "critique" && (
        <div className="labcard">
          <h4>Self-critique first (A-5d)</h4>
          <p>Read your report once as the next company hearing it. What is missing that they need? Commit to the critique — then take the readout.</p>
          <button type="button" className="gbtn" onClick={toReadout}>Show the readout</button>
        </div>
      )}
      {phase === "readout" && res && (
        <div className="labcard">
          <h4>Coverage readout — {verdict(res.hit, res.total)}</h4>
          <p className="labnote">{res.hit} of {res.total} elements covered. A practice readout, never a grade.</p>
          <ul className="lablist">
            {res.elements.map((e, i) => (
              <li key={i}>
                {e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"} <b>{e.name}</b>
                {e.state === "wrong" ? " — reported, but read wrong" : e.state === "missed" ? " — not reported" : ""}
                {e.state !== "hit" ? ` (cue: ${e.cue} — queued for a re-test on a different building)` : ""}
              </li>
            ))}
          </ul>
          {detRes && (
            <>
              <h4>The four determinations — coverage by line</h4>
              <p className="labnote">{detRes.hit} of {detRes.total} determinations covered — the split is the readout: each line stands or moves on its own.</p>
              <ul className="lablist">
                {detRes.dets.map((d) => (
                  <li key={d.id}>
                    {d.state === "hit" ? "✓" : d.state === "wrong" ? "✗" : "—"}{" "}
                    {d.state !== "hit" ? (
                      <button type="button" onClick={onOpenDoctrine}
                        style={{ font: "inherit", background: "none", border: "none", padding: 0, cursor: "pointer", textDecoration: "underline" }}>
                        <b>{d.name}</b>
                      </button>
                    ) : (
                      <b>{d.name}</b>
                    )}
                    {d.state === "wrong" ? " — reported, but read wrong" : d.state === "missed" ? " — not reported" : ""}
                    {d.state !== "hit" ? ` (${d.elements.filter((e) => e.state !== "hit").map((e) => e.name).join(" · ")} — queued for a re-test on a different building)` : ""}
                    {d.windFlag ? <><br />{FOUR_LS_WIND_FLAG_LINE}</> : null}
                  </li>
                ))}
              </ul>
              <h4>The model — the four lines for this scenario</h4>
              <ul className="lablist">
                {fourLsModelLines(scenario).map((l, i) => (<li key={i}>{l}</li>))}
              </ul>
            </>
          )}
          {report && (
            <>
              <h4>Your transmission</h4>
              <p className="labmodel">{report}</p>
              <p className="labnote">Kept unscored for wording — compare its shape against the model, not its sentences.</p>
            </>
          )}
          <h4>The model — the truth record for this scenario</h4>
          <p>{fixture.model}</p>
          <ul className="lablist">
            {smokeModelLines(scenario).map((l, i) => (<li key={i}>{l}</li>))}
          </ul>
          <p className="labnote">{CAUTION}</p>
          <button type="button" className="gbtn alt" onClick={() => {
            setVisited([]); setSide(null); setReport("");
            setFieldAns(() => { const o: Record<string, number | number[] | null> = {}; fields.forEach((f) => { o[f.id] = f.multi ? [] : null; }); return o; });
            setFiling(FOUR_LS_EMPTY_FILING);
            setReveals({});
            setDetAns(() => { const o: Record<string, number | number[] | null> = {}; detFields.forEach((f) => { o[f.id] = null; }); return o; });
            setPhase("walk");
          }}>Run it again</button>
        </div>
      )}
    </div>
  );
}
