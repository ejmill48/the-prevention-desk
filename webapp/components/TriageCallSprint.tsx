"use client";
/**
 * Training Division — The Triage-Call Sprint (C-9's scenario
 * form). Engine for the Sprint face (design of record: the
 * Triage-Call Sprint design spec, Tranche 5, adopted Nov 5,
 * 2026, PLI-discharged clean, SME-passed whole by Eric; first
 * stock of six streets PLI-discharged whole, 0 defects, and
 * passed at the seat under Eric's standing direction, Entries
 * 4957/4958).
 *
 * The round, as the spec fixes it: a timed street of structures
 * under an approaching interface fire — one triage call per
 * structure (commit resources · preparatory defense · do not
 * commit) with the ONE deciding feature named per call, chosen
 * from the street's feature list. A call without its feature is
 * incomplete, and the form says so before it accepts the next
 * structure. Conditions evolve between structures, announced in
 * plain text, bearing only on structures not yet called. The
 * street clock (the spec's standard, roughly ninety seconds of
 * thinking per structure, printed on the street's face before
 * it starts) is pressure, never a score: expiry ends the street
 * where it stands and opens the debrief, whose first subject is
 * the uncalled remainder — the clock never fails a member.
 *
 * The debrief is the authored structural replay — the deciding
 * feature as authored, the call the considerations support and
 * why, what the evolution did to the read — never generated
 * from the member's answers, addressed to structures, never the
 * member. The comparison is feature-first: a call matching the
 * key on a different named feature records as exactly what it
 * is — the right call on the wrong reason. No percentage, no
 * score, no readiness verdict, no pass/fail, and no outcome
 * narration anywhere: structures are triaged; what the fire
 * did afterward is not this form's subject.
 *
 * Records live device-first in pd_sprint_v1 (completed and
 * clock-closed streets), in the member's wall only.
 */
import { useEffect, useRef, useState } from "react";
import { SPRINT_CALLS, type SprintCall, type SprintSet, type SprintStreet } from "@/lib/sprint-data";

const LS_REC = "pd_sprint_v1";
function lsGet<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
/* CX3c C2: the street-record write reports its outcome — a swallowed
   failure must not wear "its record stands in your wall". */
function lsSet(k: string, v: unknown): boolean { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }

type Stage = "pick" | "intro" | "play" | "debrief";
type Calls = Record<number, { call: SprintCall; feature: string }>;

const CALL_LABEL: Record<SprintCall, string> = Object.fromEntries(SPRINT_CALLS.map((c) => [c.key, c.label])) as Record<SprintCall, string>;

export default function TriageCallSprint({ set }: { set: SprintSet }) {
  const [stage, setStage] = useState<Stage>("pick");
  const [streetId, setStreetId] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [calls, setCalls] = useState<Calls>({});
  const [selCall, setSelCall] = useState<SprintCall | null>(null);
  const [selFeature, setSelFeature] = useState<string | null>(null);
  const [clockLeft, setClockLeft] = useState<number | null>(null);
  const [clockOn, setClockOn] = useState(false);
  const [records, setRecords] = useState<Record<string, { when: string; calls: Calls; completed: boolean }>>(() => lsGet(LS_REC, {}));
  const clockEndRef = useRef(0);
  const [recordFailed, setRecordFailed] = useState(false);
  const debriefRef = useRef<HTMLHeadingElement>(null);
  const callsRef = useRef<Calls>({});
  callsRef.current = calls;

  const street: SprintStreet | null = set.streets.find((s) => s.id === streetId) ?? null;
  const structure = street?.structures[idx] ?? null;
  const beatHere = street?.beats.find((b) => b.beforeStructure === (structure?.n ?? -1)) ?? null;

  useEffect(() => {
    if (!clockOn || !street) return;
    const iv = setInterval(() => {
      const left = Math.max(0, Math.round((clockEndRef.current - Date.now()) / 1000));
      setClockLeft(left);
      if (left <= 0) finish(false);
    }, 500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockOn, streetId]);

  function open(s: SprintStreet) {
    setStreetId(s.id); setStage("intro");
    setIdx(0); setCalls({}); setSelCall(null); setSelFeature(null);
    setClockLeft(null); setClockOn(false);
  }

  function begin() {
    if (!street) return;
    clockEndRef.current = Date.now() + street.clockMinutes * 60000;
    setClockLeft(street.clockMinutes * 60); setClockOn(true);
    setStage("play");
  }

  function next() {
    if (!street || !structure || !selCall || !selFeature) return;
    const merged = { ...calls, [structure.n]: { call: selCall, feature: selFeature } };
    setCalls(merged); callsRef.current = merged;
    setSelCall(null); setSelFeature(null);
    if (idx < street.structures.length - 1) { setIdx(idx + 1); return; }
    finish(true);
  }

  function finish(completed: boolean) {
    if (street) {
      const rec = { when: new Date().toISOString(), calls: callsRef.current, completed };
      const all = { ...records, [street.id]: rec };
      setRecords(all);
      setRecordFailed(!lsSet(LS_REC, all));
    }
    setClockOn(false);
    setStage("debrief");
  }

  /* CX3c C3: debrief arrival (incl. clock expiry) takes focus once. */
  useEffect(() => {
    if (stage === "debrief") debriefRef.current?.focus();
  }, [stage]);

  function backToStreets() {
    setStage("pick"); setStreetId(null); setClockOn(false); setClockLeft(null);
  }

  return (
    <div>
      {/* CX3c C2+C3: pre-existing containers — evolution beat fills the
          status as it lands; a failed record write fills the alert. */}
      <p role="status" className="sr-only">
        {stage === "play" && beatHere ? `Evolution — announced as it lands: ${beatHere.text}` : ""}
      </p>
      <p role="alert" style={{ color: "var(--slate)" }}>
        {recordFailed
          ? "This street's record could not be saved on this device — the debrief below stands for this visit, but it will not be in your wall when you come back."
          : ""}
      </p>
      {stage === "pick" && (
        <div style={{ display: "grid", gap: 12 }}>
          {set.streets.map((s) => {
            const done = records[s.id];
            return (
              <div key={s.id} className="card" style={{ padding: 16 }}>
                <h3 style={{ margin: "0 0 6px" }}>{s.name}</h3>
                <p style={{ margin: "0 0 6px", color: "var(--slate)" }}>{s.clockLabel} · the clock is pressure, not a score</p>
                {done && (
                  <p style={{ margin: "0 0 6px", color: "var(--slate)", fontSize: ".9rem" }}>
                    {done.completed ? "Run whole — its record stands in your wall below." : "Closed by the clock once — its record stands in your wall below."}
                  </p>
                )}
                <button type="button" className="btn" onClick={() => open(s)}>Walk this street</button>
              </div>
            );
          })}
          {Object.keys(records).length > 0 && (
            <p style={{ color: "var(--slate)", fontSize: ".92rem" }}>
              Your street records live on this device, in your wall only — the calls made, the features named, the debrief completed. Nothing reports to any department or employer surface.
            </p>
          )}
        </div>
      )}

      {stage === "intro" && street && (
        <>
          <h2 style={{ margin: "10px 0 6px" }}>{street.name}</h2>
          <p style={{ whiteSpace: "pre-wrap" }}>{street.faceStatement}</p>
          <h3>The street</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{street.setting}</p>
          <h3>Opening conditions</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{street.openingConditions}</p>
          <p>
            <strong>The clock: {street.clockLabel}</strong> — roughly ninety seconds of thinking per structure. The clock is
            pressure, not a score: it closes the street where it stands and opens the debrief, and it never fails a member.
          </p>
          <p>
            At each structure, make exactly one call — <strong>commit resources · preparatory defense · do not commit</strong> —
            and name the one deciding feature, chosen from the street&apos;s list: {street.features.map((f) => f.label).join(" · ")}.
            A call without its feature is incomplete, and the street says so before it accepts the next structure.
          </p>
          <p style={{ color: "var(--slate)" }}>{street.recordFace}</p>
          <button type="button" className="btn" onClick={begin}>Start the street — clock running</button>{" "}
          <button type="button" className="btn alt" onClick={backToStreets}>Back to the streets</button>
        </>
      )}

      {stage === "play" && street && structure && (
        <>
          <p style={{ color: "var(--slate)", margin: "10px 0 2px" }}>
            {street.name} · Structure {structure.n} of {street.structures.length}
            {clockOn && clockLeft !== null && <> · ⏱ {Math.floor(clockLeft / 60)}:{String(clockLeft % 60).padStart(2, "0")} left on the street clock</>}
          </p>
          {beatHere && (
            <div className="card" style={{ padding: 14, margin: "10px 0" }} aria-hidden="true">
              <strong>Evolution — announced as it lands:</strong>
              <p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{beatHere.text}</p>
            </div>
          )}
          <h3 style={{ margin: "12px 0 6px" }}>
            Structure {structure.n} — {structure.name}
            {structure.position ? <span style={{ color: "var(--slate)" }}> ({structure.position})</span> : null}
          </h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{structure.description}</p>

          <p style={{ margin: "14px 0 6px" }}><strong>Make the call:</strong></p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="group" aria-label="The triage call">
            {SPRINT_CALLS.map((c) => (
              <button key={c.key} type="button" className={selCall === c.key ? "btn" : "btn alt"} aria-pressed={selCall === c.key} onClick={() => setSelCall(c.key)}>
                {c.label}
              </button>
            ))}
          </div>

          <p style={{ margin: "14px 0 6px" }}><strong>Name the one deciding feature:</strong></p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="group" aria-label="The deciding feature">
            {street.features.map((f) => (
              <button key={f.key} type="button" className={selFeature === f.key ? "btn" : "btn alt"} aria-pressed={selFeature === f.key} onClick={() => setSelFeature(f.key)}>
                {f.label}
              </button>
            ))}
          </div>

          {(!selCall || !selFeature) && (
            <p className="checkout-note" role="note" style={{ marginTop: 12 }}>
              A call without its feature is incomplete — {!selCall && !selFeature ? "make the call and name the deciding feature" : !selCall ? "make the call" : "name the deciding feature"} to move to the next structure.
            </p>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <button type="button" className="btn" disabled={!selCall || !selFeature} onClick={next}>
              {idx < street.structures.length - 1 ? "Next structure" : "Close the street — open the debrief"}
            </button>
            <button type="button" className="btn alt" onClick={() => finish(false)}>End the street here</button>
          </div>
        </>
      )}

      {stage === "debrief" && street && (
        <>
          <h2 ref={debriefRef} tabIndex={-1} style={{ margin: "10px 0 6px" }}>The debrief — {street.name}</h2>
          <p style={{ color: "var(--slate)" }}>
            The street replayed structure by structure: the deciding feature as authored, the call the considerations
            support and why, and what the evolving conditions did to the read. The comparison is feature-first — and
            there is no percentage, no score, and no verdict in it.
          </p>
          {street.structures.map((st) => {
            const mine = calls[st.n];
            const featureLabel = street.features.find((f) => f.key === st.keyFeature)?.label ?? st.keyFeature;
            const myFeatureLabel = mine ? street.features.find((f) => f.key === mine.feature)?.label ?? mine.feature : null;
            return (
              <div key={st.n} style={{ marginBottom: 16 }}>
                <h3 style={{ margin: "14px 0 4px" }}>Structure {st.n} — {st.name}</h3>
                {mine ? (
                  <p style={{ margin: "0 0 4px" }}>
                    Your call: <strong>{CALL_LABEL[mine.call]}</strong> · your feature: <strong>{myFeatureLabel}</strong> —{" "}
                    {mine.call === st.keyCall && mine.feature === st.keyFeature
                      ? "matched, call and feature."
                      : mine.call === st.keyCall
                        ? "the right call on the wrong reason: the call matches the key; the deciding feature as authored is the one below."
                        : mine.feature === st.keyFeature
                          ? "the feature matches the key; the call diverged — the debrief teaches the difference."
                          : "call and feature diverged from the key — the debrief teaches the difference."}
                  </p>
                ) : (
                  <p style={{ margin: "0 0 4px" }}>
                    <strong>Uncalled</strong> — the street&apos;s own datum on time, named without blame. The authored read stands below.
                  </p>
                )}
                <p style={{ margin: "0 0 4px", color: "var(--slate)" }}>
                  The key: <strong>{CALL_LABEL[st.keyCall]}</strong> on <strong>{featureLabel}</strong> — {st.keyFeatureGloss}
                </p>
                <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{st.debrief}</p>
              </div>
            );
          })}
          <p style={{ fontSize: "1.05rem" }}><em>{street.transferLine}</em></p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button type="button" className="btn" onClick={() => open(street)}>Walk it again</button>
            <button type="button" className="btn alt" onClick={backToStreets}>Back to the streets</button>
          </div>
        </>
      )}
    </div>
  );
}
