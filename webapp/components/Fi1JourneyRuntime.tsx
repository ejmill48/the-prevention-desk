"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  loadJourneyState,
  saveCheckpoint,
  type JourneyState,
  type JourneyVerdict,
} from "@/lib/journey-state";
import { finalizedLessons, loadPracticeState } from "@/lib/practice-state";

/**
 * FI-I journey runtime — Website Construction Increment 10.
 *
 * A website-lane runtime around the FI-I Integrated Journey
 * Bundle's byte-exact data. The bundle itself remains
 * EDUCATIONAL_INPUTS_READY_NOT_RUNTIME_INTEGRATED — this runtime
 * does not change the bundle's status, does not edit its bytes,
 * and does NOT satisfy its required serial acceptance test (that
 * test runs against the joined Increment 04 / Expo build, which
 * is not this tree, and remains owed there).
 *
 * What the runtime adds, on this device only:
 *  - the bundle's 16 canonical lessons as an ordered, traversable
 *    journey, each step showing this device's real practice state
 *    for that lesson (finalized / not yet) from the practice
 *    store — no fabricated progress;
 *  - the bundle companion record's AdvExp19 walkthrough as five
 *    observation checkpoints (Side A; interior occupant load;
 *    Sides B/D; Side C; extinguishers), each capturing a written
 *    observation and the learner's own Pass / Needs Coaching
 *    self-check in the LAB-FI1-01 rubric's postures, persisted
 *    through lib/journey-state.ts under the store contracts
 *    (atomic writes, visible failed-save with retry, one record
 *    per checkpoint);
 *  - a saved-checkpoint resume: reopening the page restores every
 *    saved checkpoint exactly as recorded.
 *
 * The self-check is NOT an instructor observation and writes NO
 * Career Passport record types — the bundle's step 6 (exactly 4
 * separate Passport record types incl. instructor observation
 * and reinspection) belongs to the joined build's acceptance run.
 */
export interface JourneyCheckpoint {
  id: string;
  title: string;
  detail: string;
}

export const JOURNEY_CHECKPOINTS: JourneyCheckpoint[] = [
  {
    id: "W1-side-a",
    title: "Side A — address & FDC",
    detail:
      "Confirm the street address and locate the fire department connection on the Side A frontage (AdvExp19 pilot walkthrough, per the bundle companion record).",
  },
  {
    id: "W2-interior-occupant-load",
    title: "Interior — occupant load",
    detail:
      "Work the occupant-load calculation as the walkthrough frames it: Area ÷ 60 gross sq ft per 2021 IBC Table 1004.5 (mercantile), and record the figure you arrive at.",
  },
  {
    id: "W3-sides-bd-clearances",
    title: "Sides B/D — clearances",
    detail:
      "Check the sprinkler deflector clearance (18 in) and the electrical panel working space (30×36×78) on the B/D sides, as the walkthrough specifies.",
  },
  {
    id: "W4-side-c-egress",
    title: "Side C — egress & setback",
    detail:
      "Verify Side C egress is unlocked and the dumpster setback is ≥ 5 ft, per the walkthrough.",
  },
  {
    id: "W5-extinguisher-travel",
    title: "Extinguishers — travel distance",
    detail:
      "Walk the Class A extinguisher travel distance (75 ft) and record what the route actually measures.",
  },
];

export default function Fi1JourneyRuntime({
  lessonIds,
}: {
  lessonIds: string[];
}) {
  const [journey, setJourney] = useState<JourneyState>({ checkpoints: {} });
  const [finalized, setFinalized] = useState<Map<string, { credit: number; attempts: number }>>(new Map());
  const [drafts, setDrafts] = useState<Record<string, { observation: string; verdict: JourneyVerdict }>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [retryOp, setRetryOp] = useState<(() => void) | null>(null);

  useEffect(() => {
    const load = () => {
      setJourney(loadJourneyState());
      setFinalized(finalizedLessons(loadPracticeState()));
    };
    load();
    window.addEventListener("pd-journey-state", load);
    window.addEventListener("pd-practice-state", load);
    return () => {
      window.removeEventListener("pd-journey-state", load);
      window.removeEventListener("pd-practice-state", load);
    };
  }, []);

  const savedCount = JOURNEY_CHECKPOINTS.filter((c) => journey.checkpoints[c.id]).length;
  const lessonsDone = lessonIds.filter((id) => finalized.has(id)).length;

  const save = (checkpointId: string) => {
    const draft = drafts[checkpointId];
    const existing = journey.checkpoints[checkpointId];
    const observation = draft?.observation ?? existing?.observation ?? "";
    const verdict = draft?.verdict ?? existing?.verdict ?? "needs-coaching";
    const r = saveCheckpoint(checkpointId, observation, verdict);
    if (!r.saved) {
      setSaveError(r.saveError);
      setRetryOp(() => () => save(checkpointId));
    } else {
      setSaveError(null);
      setRetryOp(null);
      setJourney(loadJourneyState());
    }
  };

  return (
    <section aria-label="FI-I journey runtime">
      <h2>Journey runtime — this device</h2>
      <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
        Progress of record on this device: {lessonsDone} of {lessonIds.length}{" "}
        journey lessons finalized in the practice store · {savedCount} of{" "}
        {JOURNEY_CHECKPOINTS.length} walkthrough checkpoints saved. Nothing
        here is server-verified and no credential rides on it.
      </p>

      <h3>The 16 lessons, in journey order</h3>
      <ol>
        {lessonIds.map((id) => {
          const fin = finalized.get(id);
          return (
            <li key={id} style={{ marginBottom: ".35rem" }}>
              <Link href={`/academies/${id}`}>{id}</Link>{" "}
              <span style={{ color: "var(--slate)", fontSize: ".85rem" }}>
                {fin
                  ? `— finalized on this device (${fin.attempts} attempt${fin.attempts === 1 ? "" : "s"}, ${fin.credit} XP)`
                  : "— not yet finalized on this device"}
              </span>
            </li>
          );
        })}
      </ol>

      <h3>Walkthrough observation checkpoints</h3>
      <p style={{ color: "var(--slate)", fontSize: ".95rem" }}>
        The checkpoints are the bundle companion record&apos;s AdvExp19
        walkthrough. Record what you actually observe, then mark your own
        work Pass or Needs Coaching — the LAB-FI1-01 rubric&apos;s two
        postures. This self-check is not an instructor observation.
      </p>
      <p role="alert" style={saveError ? undefined : { margin: 0 }}>
        {saveError ? (
          <strong>
            A checkpoint save failed on this device — {saveError} Nothing was
            recorded.{" "}
            {retryOp && (
              <button type="button" className="btn" onClick={() => retryOp()}>
                Retry the save
              </button>
            )}
          </strong>
        ) : (
          ""
        )}
      </p>
      {JOURNEY_CHECKPOINTS.map((c) => {
        const saved = journey.checkpoints[c.id];
        const draft = drafts[c.id] ?? {
          observation: saved?.observation ?? "",
          verdict: saved?.verdict ?? ("needs-coaching" as JourneyVerdict),
        };
        return (
          <article className="card" key={c.id} style={{ marginBottom: "1rem" }}>
            <span className="status">
              Checkpoint {c.id}
              {saved ? ` · saved ${new Date(saved.at).toLocaleString()}` : " · not saved yet"}
            </span>
            <h4 style={{ marginTop: ".4rem" }}>{c.title}</h4>
            <p>{c.detail}</p>
            <label style={{ display: "block", marginBottom: ".5rem" }}>
              Your observation
              <textarea
                value={draft.observation}
                onChange={(e) =>
                  setDrafts((d) => ({ ...d, [c.id]: { ...draft, observation: e.target.value } }))
                }
                rows={3}
                style={{ display: "block", width: "100%", marginTop: ".3rem" }}
              />
            </label>
            <div role="group" aria-label={`Self-check for ${c.title}`} style={{ marginBottom: ".5rem" }}>
              <button
                type="button"
                className={draft.verdict === "pass" ? "btn" : "btn alt"}
                aria-pressed={draft.verdict === "pass"}
                onClick={() => setDrafts((d) => ({ ...d, [c.id]: { ...draft, verdict: "pass" } }))}
              >
                Pass
              </button>{" "}
              <button
                type="button"
                className={draft.verdict === "needs-coaching" ? "btn" : "btn alt"}
                aria-pressed={draft.verdict === "needs-coaching"}
                onClick={() => setDrafts((d) => ({ ...d, [c.id]: { ...draft, verdict: "needs-coaching" } }))}
              >
                Needs Coaching
              </button>
            </div>
            <button type="button" className="btn" onClick={() => save(c.id)}>
              {saved ? "Update this checkpoint" : "Save this checkpoint"}
            </button>
          </article>
        );
      })}
    </section>
  );
}
