"use client";

import { useState } from "react";
import type { Scenario } from "@/lib/canonical";
import { displayIndexOf, displayPermutation } from "@/lib/option-permutation";

/**
 * Bound scenarios — Increment 14 (seating).
 *
 * Every recovered bank binds scenarios (14–17 per academy) that no
 * surface presented before this increment. lib/canonical.ts
 * scenariosFor seats a rotating window of the academy's bound
 * scenarios on each lesson face (academy-level binding — no
 * per-lesson split exists in the record, and the face says so;
 * quarantined scenarios are fenced out by the same overlay as
 * practice items). Three bank dialects render as bound: decision
 * scenarios are tap-to-answer with the bank's debrief; narrative
 * and checkpoint scenarios reveal the bank's expected actions /
 * critical checkpoints. Practice only: unscored,
 * scoredSimulationEligible: false, not server-verified, no credit
 * rides on a scenario.
 *
 * Increment 18 (accessibility): option groups are described by
 * their prompt (or title), ✓/✗ are decorative for AT (the status
 * line says it in words), option buttons take the card's full
 * width, and the reveal button controls its region by id.
 * Browser/screen-reader behavior NOT TESTED.
 */
export default function CanonicalScenarios({
  trackLabel,
  scenarios,
}: {
  trackLabel: string;
  scenarios: Scenario[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  /* Increment 36 (journey-audit F4): words-first empty state. */
  if (scenarios.length === 0) {
    return (
      <section style={{ marginTop: "2rem" }}>
        <h2>Scenarios — none bound yet for this academy</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          No scenarios are bound to the {trackLabel} academy in this build,
          so none are seated on this face — nothing is substituted from
          another academy, and no scenarios are invented.
        </p>
      </section>
    );
  }
  return (
    <section style={{ marginTop: "2rem" }}>
      <h2>Scenarios — bound to this academy</h2>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        From the {trackLabel} bank bound in the integration registry. Scenarios
        bind at academy level, like the practice items — this face seats a
        rotating window, and across the academy&apos;s lessons every bound
        scenario is seated. Practice only: unscored, not server-verified.
      </p>
      {scenarios.map((scenario, i) => {
        const picked = answers[scenario.registryId];
        const answered = picked !== undefined;
        /* Increment 198: deterministic display permutation; pick
         * stays in original bank index space. */
        const perm = displayPermutation(
          `scenario:${scenario.registryId}`,
          scenario.options.length,
        );
        const isRevealed = revealed[scenario.registryId] === true;
        return (
          <article className="card" key={scenario.registryId} style={{ marginBottom: "1rem" }}>
            <span className="status">
              Scenario {i + 1} · {scenario.registryId} · {scenario.kind}
            </span>
            <h3 id={`scenario-${i}-title`}>{scenario.title}</h3>
            {scenario.context ? <p>{scenario.context}</p> : null}
            {scenario.situation ? <p>{scenario.situation}</p> : null}
            {scenario.sideLayout.length > 0 ? (
              <ul>
                {scenario.sideLayout.map((side) => (
                  <li key={side.side}>
                    <strong>Side {side.side}:</strong> {side.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {scenario.kind === "decision" ? (
              <>
                {scenario.prompt ? (
                  <p id={`scenario-${i}-prompt`}>{scenario.prompt}</p>
                ) : null}
                <div
                  role="group"
                  aria-label={`Options for scenario ${i + 1}`}
                  aria-describedby={
                    scenario.prompt ? `scenario-${i}-prompt` : `scenario-${i}-title`
                  }
                >
                  {perm.map((oi, di) => {
                    const opt = scenario.options[oi];
                    const isPicked = picked === oi;
                    const isCorrect = oi === scenario.correctIndex;
                    return (
                      <button
                        key={di}
                        type="button"
                        className={isPicked ? "btn" : "btn alt"}
                        aria-pressed={isPicked}
                        onClick={() =>
                          setAnswers((a) => ({ ...a, [scenario.registryId]: oi }))
                        }
                        style={{
                          display: "block",
                          width: "100%",
                          margin: "6px 0",
                          textAlign: "left",
                        }}
                      >
                        {"ABCD"[di]}. {opt}
                        {answered && isCorrect ? (
                          <span aria-hidden="true"> ✓</span>
                        ) : null}
                        {answered && isPicked && !isCorrect ? (
                          <span aria-hidden="true"> ✗</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <div role="status">
                  {answered ? (
                    <>
                    <p>
                      <strong>
                        {picked === scenario.correctIndex
                          ? "Correct."
                          : `Not quite — the key is ${"ABCD"[displayIndexOf(perm, scenario.correctIndex)]}.`}
                      </strong>
                    </p>
                    {scenario.debrief ? <p>{scenario.debrief}</p> : null}
                    {scenario.safetyTrigger ? (
                      <p>
                        <strong>Safety trigger:</strong> {scenario.safetyTrigger}
                      </p>
                    ) : null}
                    {scenario.citation ? (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        {scenario.citation}
                      </p>
                    ) : null}
                    </>
                  ) : null}
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn"
                  aria-expanded={isRevealed}
                  aria-controls={isRevealed ? `scenario-${i}-actions` : undefined}
                  onClick={() =>
                    setRevealed((r) => ({
                      ...r,
                      [scenario.registryId]: !r[scenario.registryId],
                    }))
                  }
                >
                  {isRevealed
                    ? "Hide the bound actions"
                    : scenario.kind === "checkpoints"
                      ? "Reveal the critical checkpoints"
                      : "Reveal the expected actions"}
                </button>
                <div role="status" id={`scenario-${i}-actions`}>
                  {isRevealed ? (
                    <>
                    <ul>
                      {(scenario.kind === "checkpoints"
                        ? scenario.checkpoints
                        : scenario.expectedActions
                      ).map((action, ai) => (
                        <li key={ai}>{action}</li>
                      ))}
                    </ul>
                    {scenario.safetyTrigger ? (
                      <p>
                        <strong>Safety trigger:</strong> {scenario.safetyTrigger}
                      </p>
                    ) : null}
                    {scenario.citation ? (
                      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                        {scenario.citation}
                      </p>
                    ) : null}
                    </>
                  ) : null}
                </div>
              </>
            )}
          </article>
        );
      })}
    </section>
  );
}
