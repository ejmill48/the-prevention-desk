"use client";
/**
 * The Mayday Received Set (R-6) — the receiving chair's drill
 * (Training Division Plug-In Radio Rank-1B, Oct 28, 2026).
 *
 * New content on the proven MAYDAY chassis (components/Mayday.tsx):
 * branching beats with a banner for every cue (no information by
 * audio alone), the structured transmission composer scored by the
 * estate's one rubric (lib/lab-core scoreTransmission — the format
 * is never scored), the model transmission read against the
 * member's own composition, the structured debrief, and the clean
 * re-run. The composition mirrors the chassis' §6 discipline:
 * beat/phase/answer refs mirror their state slices synchronously on
 * every write, so a choice pressed after the beat advanced inside
 * one JS task cannot act, and a pick + Transmit in one task scores
 * the pick.
 *
 * Voice law: the set grades the transmission's completeness and the
 * command decisions — never voice, accent, or pitch. Interaction is
 * text throughout. No rep is recorded, nothing uploads, and no
 * score leaves this face: the tab's rep artifacts are the member's
 * own record class, whose capture machinery is the Records line's
 * separate, gated build.
 */
import { useEffect, useRef, useState } from "react";
import type { MaydayReceivedScenario } from "@/lib/mayday-received";
import { scoreTransmission } from "@/lib/lab-core";
import { displayPermutation } from "@/lib/option-permutation";

type Phase = "intro" | "beats" | "build" | "readout" | "debrief";

export default function MaydayReceived({ scenario: sc }: { scenario: MaydayReceivedScenario }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [beat, setBeat] = useState(0);
  const [feed, setFeed] = useState("");
  const [fieldAns, setFieldAns] = useState<Record<string, number | number[] | null>>(() => {
    const o: Record<string, number | number[] | null> = {};
    sc.fields.forEach((f) => {
      o[f.id] = f.multi ? [] : null;
    });
    return o;
  });
  const [picks, setPicks] = useState<Record<number, boolean>>({});
  const b = sc.beats[beat];
  const res = phase === "readout" ? scoreTransmission(sc.fields, fieldAns) : null;
  /* beatRef / phaseRef / fieldAnsRef mirror their state slices
   * synchronously on every write (the Sync helpers are the ONLY
   * writers) — the chassis' §6 stale-closure cure, carried. */
  const beatRef = useRef(0);
  const phaseRef = useRef<Phase>("intro");
  const fieldAnsRef = useRef(fieldAns);
  const readoutRef = useRef<HTMLHeadingElement>(null);
  const debriefRef = useRef<HTMLHeadingElement>(null);
  /* CX3c C3: readout/debrief arrival takes focus once (the conforming
     feed above is untouched and carries beat outcomes only). */
  useEffect(() => {
    if (phase === "readout") readoutRef.current?.focus();
    if (phase === "debrief") debriefRef.current?.focus();
  }, [phase]);
  function setBeatSync(n: number) {
    beatRef.current = n;
    setBeat(n);
  }
  function setPhaseSync(p: Phase) {
    phaseRef.current = p;
    setPhase(p);
  }
  function pickField(id: string, i: number) {
    const next = { ...fieldAnsRef.current, [id]: i };
    fieldAnsRef.current = next;
    setFieldAns(next);
  }
  function choose(c: { t: string; out: string; good: boolean }) {
    if (phaseRef.current !== "beats") return;
    const cur = beatRef.current;
    const offered = sc.beats[cur];
    if (!offered || !offered.choices.includes(c)) return;
    setFeed(c.out);
    setPicks((p) => ({ ...p, [cur]: c.good }));
    if (c.t === "Open the transmission builder") {
      setPhaseSync("build");
      return;
    }
    if (cur + 1 >= sc.beats.length) setPhaseSync("debrief");
    else setBeatSync(cur + 1);
  }
  function toReadout() {
    setPhaseSync("readout");
  }
  function rerun() {
    setBeatSync(0);
    setFeed("");
    setPicks({});
    const o: Record<string, number | number[] | null> = {};
    sc.fields.forEach((f) => {
      o[f.id] = f.multi ? [] : null;
    });
    fieldAnsRef.current = o;
    setFieldAns(o);
    setPhaseSync("beats");
  }
  return (
    <div>
      <p className="labfeed" role="status" aria-live="polite">
        {feed}
      </p>
      {phase === "intro" && (
        <div className="labcard">
          <p>{sc.brief}</p>
          <p className="labnote">
            Training aid — your department&apos;s SOGs govern; this trains the standard&apos;s
            decisions, not your house rules. Graded on the transmission&apos;s completeness
            and the command decisions — never on voice, accent, or pitch. No information
            here is carried by audio alone: every sound cue prints as a banner of equal
            prominence.
          </p>
          <p className="labnote">Basis: {sc.authority}</p>
          <button type="button" className="gbtn" onClick={() => setPhaseSync("beats")}>
            Take the command chair
          </button>
        </div>
      )}
      {phase === "beats" && b && (
        <div className="labcard">
          <p className="labnote">{b.banner}</p>
          <p>{b.prompt}</p>
          {displayPermutation(`mayday-received-beat:${sc.id}:${beat}`, b.choices.length).map((i) => { const c = b.choices[i]; return (
            <button
              key={i}
              type="button"
              className="gbtn alt"
              style={{ display: "block", margin: "8px 0" }}
              onClick={() => choose(c)}
            >
              {c.t}
            </button>
          ); })}
          <p className="labnote" style={{ marginBottom: 0 }}>
            Basis: {b.cite}
          </p>
        </div>
      )}
      {phase === "build" && (
        <div className="labform">
          <p>
            <b>Build the command transmission.</b> One broadcast: acknowledge it, read it
            back, commit the rescue, start the clock. The readback mirrors the
            sender&apos;s format — LUNAR or UCAN — and the format choice is never marked
            wrong; your department&apos;s format governs on the day.
          </p>
          {sc.fields.map((f) => (
            <div key={f.id} className="labfield">
              <span className="labflabel">{f.label}</span>
              <div className="labchips">
                {f.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    className={"optbtn labchip" + (fieldAns[f.id] === i ? " picked" : "")}
                    aria-pressed={fieldAns[f.id] === i}
                    onClick={() => pickField(f.id, i)}
                  >
                    {o}
                  </button>
                ))}
              </div>
              <p className="labnote" style={{ margin: "4px 0 0" }}>
                Basis: {sc.fieldCites[f.id]}
              </p>
            </div>
          ))}
          <button type="button" className="gbtn" onClick={toReadout}>
            Transmit — show the readout
          </button>
        </div>
      )}
      {phase === "readout" && res && (
        <div className="labcard">
          <h4 ref={readoutRef} tabIndex={-1}>{res.verdict}</h4>
          <ul className="lablist">
            {res.elements.map((e, i) => (
              <li key={i}>
                {e.unscored ? "•" : e.state === "hit" ? "✓" : e.state === "wrong" ? "✗" : "—"}{" "}
                <b>{e.name}</b>
                {e.unscored
                  ? " — the sender's format, never scored"
                  : e.state === "wrong"
                    ? " — transmitted, but not what the moment needs"
                    : e.state === "missed"
                      ? " — not transmitted"
                      : ""}
              </li>
            ))}
          </ul>
          <h4>The model transmission</h4>
          <p className="labmodel">{sc.model}</p>
          <button
            type="button"
            className="gbtn"
            onClick={() => {
              setBeatSync(sc.builderAt + 1);
              setPhaseSync(sc.builderAt + 1 >= sc.beats.length ? "debrief" : "beats");
            }}
          >
            Continue — run the rescue
          </button>
        </div>
      )}
      {phase === "debrief" && (
        <div className="labcard">
          <h4 ref={debriefRef} tabIndex={-1}>Structured debrief</h4>
          <p>
            <b>Where the rescue was won:</b> the first transmission —{" "}
            {picks[0]
              ? "you cleared the air before you answered, and the report arrived whole."
              : "the air was never cleared first; re-walk the beats and feel what the clutter cost the report."}{" "}
            The rescue itself was committed in the builder — one command transmission,
            graded in the readout above.
          </p>
          <ul className="lablist">
            {sc.debrief.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
          <p className="labnote">
            Completion of this set is a training record — not a certification, not CE
            credit. The AHJ qualifies; we train.
          </p>
          <p className="labnote">{sc.source}</p>
          <p className="labnote">
            Mastery here is a clean re-run: same incident, the air cleared first, the
            readback complete, the close on a PAR.
          </p>
          <button type="button" className="gbtn" onClick={rerun}>
            Clean re-run — same incident
          </button>
        </div>
      )}
    </div>
  );
}
