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
 * GATE POSTURE (Step 5): the accuracy gate stands OPEN — authored
 * scenarios batch to Eric's accuracy pass per archetype and serve
 * only after it. While the gate reads open this player serves the
 * FIXTURE set only (synthetic test data, true by construction) and
 * the face holds its honest "still completing" state; QA's served
 * verification is the closing act (Step 6). The served-set switch
 * below is the whole mechanism: when passed content loads into
 * set.scenarios and the gate data flips, the same player serves it.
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
 */
import { useRef, useState } from "react";
import Link from "next/link";
import type { SmokeFixture, SmokeSet, SmokeSideId } from "@/lib/smoke-data";
import { SMOKE_SIDES } from "@/lib/smoke-data";
import {
  composeScenario, smokeFields, smokeHashFromCode, smokeModelLines, smokeScore,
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
import { useScenarioTelemetry } from "@/components/ScenarioTelemetry";

const LS_Q = "pd_lab_queue_v1";
const LS_SMOKE = "pd_smoke_v1";
const LS_FOURLS = "pd_fourls_v1";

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

export default function ReadingSmoke({ set }: { set: SmokeSet }) {
  const telemetry = useScenarioTelemetry(set.id);
  const completed = useRef(false);
  const served = set.gate.state === "open" ? set.fixtures : set.scenarios;
  const [fixtureId, setFixtureId] = useState<string>(served[0]?.id ?? "");
  const [codeText, setCodeText] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const fixture = served.find((f) => f.id === fixtureId) ?? served[0];

  function roundDone() {
    if (completed.current) return;
    completed.current = true;
    telemetry.complete();
  }

  function runCode() {
    const h = smokeHashFromCode(codeText);
    if (h === null) { setCodeNote("That code doesn't parse — scenario codes look like RS-DERTDS4DB."); return; }
    const hitFx = served.find((f) => composeScenario(f.seed).seedHash === h);
    if (hitFx) { setFixtureId(hitFx.id); setCodeNote(`Code accepted — ${hitFx.title}, the identical composition.`); return; }
    if (set.gate.state === "open") {
      setCodeNote("That code composes a real scenario — and its content stands behind the accuracy gate (Step 5). Codes unlock with the passed batches; the fixture checks above are the open runs.");
      return;
    }
    setCodeNote("That code doesn't match a loaded scenario.");
  }

  return (
    <div>
      {set.gate.state === "open" && (
        <div className="labcard smoke-gate">
          <h3 style={{ marginTop: 0 }}>The scenarios are still completing</h3>
          <p>
            <strong>Still completing.</strong> {set.gate.note}
          </p>
          <p className="labnote">
            What runs below is the instrument itself, on fixture checks — synthetic buildings whose
            smoke truths are known by construction, so the reads can be proven before any authored
            scenario asks to be believed.
          </p>
          <p className="labnote">{CAUTION}</p>
        </div>
      )}
      {set.gate.state === "passed" && (
        <div className="labcard smoke-gate">
          <h3 style={{ marginTop: 0 }}>The scenarios are loaded — the activity is still completing</h3>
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
      <p className="labnote">
        The doctrine panel for this reading is{" "}
        <Link href="/field-training/reading-smoke">Field Training Topic 8 — Reading Smoke Is Reading the Fire</Link>:
        the panel carries the doctrine, this Lab carries the reps — adjacent doors, separate records.
      </p>
      <p className="labnote">
        Motion note: velocity is graded on the plume&apos;s motion. If your system setting reduces
        motion, the plume holds still — treat a still plume as unreadable for velocity, never as lazy smoke.
      </p>

      <div className="labcard fourls-rep">
        <h3 style={{ marginTop: 0 }}>The worked rep — the model, read whole</h3>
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
        <p className="fourls-seam"><b>The seam — of record:</b> {FOUR_LS_SEAM}</p>
        <h4>The model reveal</h4>
        <ul className="lablist">
          {FOUR_LS_WORKED_REP.reveal.map((l, i) => (<li key={i}>{l}</li>))}
        </ul>
      </div>

      <div className="labchips" role="group" aria-label="Fixture checks">
        {served.map((f) => (
          <button key={f.id} type="button" className={"optbtn labchip" + (fixture && f.id === fixture.id ? " picked" : "")}
            aria-pressed={Boolean(fixture && f.id === fixture.id)}
            onClick={() => setFixtureId(f.id)}>
            {f.title} · {composeScenario(f.seed).code}
          </button>
        ))}
      </div>
      <div className="labsegs" role="group" aria-label="Run a scenario by code">
        <span className="labrec">Scenario code:</span>
        <input type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} autoCorrect="off"
          enterKeyHint="go" value={codeText}
          onChange={(e) => setCodeText(e.target.value)}
          placeholder="RS-________"
          aria-label="Scenario code"
          style={{ font: "inherit", padding: "6px 10px", borderRadius: 8, border: "1px solid #C9D2DB", textTransform: "uppercase" }}
        />
        <button type="button" className="gbtn alt" onClick={runCode}>Run the code</button>
        {codeNote && <span className="labrec">{codeNote}</span>}
      </div>

      {fixture
        ? <SmokeRun key={fixture.id} fixture={fixture} set={set} onRoundDone={roundDone} />
        : <p className="labnote">No scenarios are loaded.</p>}
    </div>
  );
}

/* ------------------------------ THE RUN ---------------------------- */

function SmokeRun({ fixture, set, onRoundDone }: {
  fixture: SmokeFixture; set: SmokeSet; onRoundDone: () => void;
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
              <button key={i} type="button" className={"optbtn labchip" + (picked ? " picked" : "")} aria-pressed={Boolean(picked)}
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
              <button key={s} type="button" className={"optbtn labchip" + (side === s ? " picked" : "")} aria-pressed={side === s}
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
          <div className="fourls-card" role="group" aria-label="The four-line call-out card">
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
                                className={"optbtn labchip" + (detAns[f.id] === i ? " picked" : "")} aria-pressed={detAns[f.id] === i}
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
                    {d.state === "hit" ? "✓" : d.state === "wrong" ? "✗" : "—"} <b>{d.name}</b>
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
