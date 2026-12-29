"use client";

import { useEffect, useRef, useState } from "react";
import type { TgRhRound } from "@/lib/tg-righthospital-data";
import {
  RH_SHELL_TEXT,
  RH_VARIANCE,
  rhCommitDestination,
  rhCreateRun,
  rhCriteriaVisibleFor,
  rhCurrentRound,
  rhNextRound,
  rhPickPrenotify,
  rhPresentedDestinations,
  rhPresentedPrenotify,
  rhReadout,
  rhReveal,
  type RhRun,
} from "@/lib/tg-righthospital";

/**
 * Right Hospital, First Time (NGR-09) — webapp engine. Same play as the
 * static and app engines (files/site/tg-righthospital.js): patient card ->
 * destination cards (tap to commit) -> prenotification chips -> reveal with
 * the key, the criteria citation, why each other destination fails THIS
 * patient, and the variance line verbatim. Criteria card visible in rounds
 * 1-3 of a run, faded behind a "criteria" door after. No timer.
 *
 * The page passes ONLY passed rounds: pending rounds never serialize into
 * a run here, and with zero passed rounds this renders the honest shell.
 */
const btn: React.CSSProperties = {
  minHeight: 52, padding: "12px 18px", borderRadius: 10, fontWeight: 700, cursor: "pointer",
  border: "2px solid #B3271E", background: "#B3271E", color: "#fff",
};
const card: React.CSSProperties = {
  display: "block", width: "100%", textAlign: "left", minHeight: 52, padding: "12px 14px",
  borderRadius: 10, border: "2px solid var(--ink)", background: "#fff", fontWeight: 600, cursor: "pointer", margin: "8px 0",
};
const chip: React.CSSProperties = { ...card, fontWeight: 600 };

export default function TgRightHospital({ rounds }: { rounds: TgRhRound[] }) {
  const [run, setRun] = useState<RhRun>(() => rhCreateRun(rounds));
  const [criteriaOpen, setCriteriaOpen] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);
  /* CX3c C3: run readout takes focus once. */
  useEffect(() => {
    if (run.phase === "done") doneRef.current?.focus();
  }, [run.phase]);

  if (!rounds.length) {
    return (
      <div className="locknote">
        <p>{RH_SHELL_TEXT}</p>
        <p>{RH_VARIANCE}</p>
      </div>
    );
  }

  if (run.phase === "done") {
    return (
      <div>
        <h2 ref={doneRef} tabIndex={-1} className="sub-heading">Run readout — the facts of this run</h2>
        <ul>
          {rhReadout(run).map((r) => (
            <li key={r.id}>
              Round {r.n} ({r.id}) — destination: {r.destCorrect ? "keyed destination" : "not the keyed destination"}
              {" · "}prenotification: {r.preCorrect ? "correct line" : "not the correct line"}
            </li>
          ))}
        </ul>
        <p>
          <button type="button" style={btn} onClick={() => { setRun(rhCreateRun(rounds)); setCriteriaOpen(false); }}>
            Run it again
          </button>
        </p>
      </div>
    );
  }

  const round = rhCurrentRound(run);
  /* CX3c C5: no current round is a named face, never blank. */
  if (!round) {
    return (
      <div className="locknote">
        <p>No patient card is available in this run right now. Reload the page to start the run again.</p>
      </div>
    );
  }
  const visible = rhCriteriaVisibleFor(run.idx);
  const reveal = run.phase === "reveal" ? rhReveal(run) : null;

  return (
    <div>
      <p role="status" aria-live="polite">Round {run.idx + 1} of {rounds.length}</p>
      {/* CX3c C3: the reveal fills this pre-existing status. */}
      <p role="status" className="sr-only">
        {run.phase === "reveal" && reveal && reveal.key && reveal.preKey
          ? `Keyed destination: ${reveal.key.label} — ${reveal.key.driveMin} min. Prenotification key: ${reveal.preKey.text}`
          : ""}
      </p>
      <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", background: "#F7F4EE" }}>
        <h2 className="sub-heading" style={{ marginTop: 4 }}>{round.patient.heading}</h2>
        {round.patient.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>

      {visible ? (
        <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "10px 0" }}>
          <p>{round.criteriaCard}</p>
        </div>
      ) : criteriaOpen ? (
        <div style={{ border: "2px solid var(--ink)", borderRadius: 10, padding: "12px 14px", margin: "10px 0" }}>
          <p>{round.criteriaCard}</p>
          <p>
            <button type="button" style={chip} onClick={() => setCriteriaOpen(false)}>Close the criteria card</button>
          </p>
        </div>
      ) : (
        <p>
          <button type="button" style={chip} onClick={() => setCriteriaOpen(true)}>Criteria card</button>
        </p>
      )}

      {run.phase === "destination" && (
        <div role="group" aria-label="Destinations">
          {rhPresentedDestinations(run).map((d) => (
            <button type="button" key={d.id} style={card} onClick={() => setRun((r) => rhCommitDestination(r, d.id))}>
              <b>{d.label}</b> — {d.driveMin} min
              <br />
              <span>{d.detail}</span>
            </button>
          ))}
        </div>
      )}

      {run.phase === "prenotify" && (
        <div>
          <p>Destination committed. Now the prenotification — tap the one line this destination needs:</p>
          <div role="group" aria-label="Prenotification">
            {rhPresentedPrenotify(run).map((c, i) => (
              <button type="button" key={c.text} style={chip} onClick={() => setRun((r) => rhPickPrenotify(r, i))}>
                {c.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {run.phase === "reveal" && reveal && reveal.key && reveal.preKey && (
        <div>
          <h3>Keyed destination: {reveal.key.label} — {reveal.key.driveMin} min</h3>
          <p style={{ color: "var(--slate)" }}>{reveal.citation}</p>
          {reveal.destinations.map((d) => (
            <p key={d.id}>
              <b>{d.label}{d.key ? " — keyed" : ""}{d.picked ? " — your pick" : ""}:</b> {d.why}
            </p>
          ))}
          <p><b>Prenotification key:</b> {reveal.preKey.text}</p>
          <p>{reveal.varianceLine}</p>
          <p>
            <button type="button"
              style={btn}
              onClick={() => { setCriteriaOpen(false); setRun((r) => rhNextRound(r)); }}
            >
              {run.idx + 1 >= rounds.length ? "See the run readout" : "Next patient card"}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
