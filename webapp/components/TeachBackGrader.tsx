"use client";

import { useState } from "react";
import {
  TEACH_BACK_OUTCOME_LINES,
  TEACH_BACK_SESSION_LINE,
  TEACH_BACK_STATUS_WORDS,
  gradeTeachBack,
  type TeachBackGrade,
} from "@/lib/teachback";
import { recordTeachBackGrade } from "@/lib/teachback-grades";

/**
 * The teach-back grader, mounted on the Notebook's
 * teach-back editor (Intro 1, Stage 6, prompt
 * "teach-back-door"). The grade runs here, in the member's
 * session, against the concept list — the deterministic
 * in-session mechanic in lib/teachback.ts, not a
 * tutor-lineage call (the tutor's fingerprint does not move
 * for this surface). It grades the SAVED entry — the
 * Notebook's record of the teach-back — never unsaved
 * edits. The outcome records on this device only, under
 * the member's own key (lib/teachback-grades.ts); nothing
 * is sent anywhere. The member key arrives by the same
 * prop chain as the Notebook editor's — the mount's own
 * identity source, no second read.
 */
export default function TeachBackGrader({
  unit,
  promptKey,
  savedText,
  memberKey,
}: {
  unit: string;
  promptKey: string;
  /** The saved Notebook entry's body — the teach-back of record. */
  savedText: string;
  /** The member's device-store key (the Notebook editor's
   *  own memberKey) — the grade record namespaces under it. */
  memberKey: string | null;
}) {
  const [grade, setGrade] = useState<TeachBackGrade | null>(null);

  function runGrade() {
    const result = gradeTeachBack(savedText);
    recordTeachBackGrade(
      memberKey,
      unit,
      promptKey,
      result.outcome,
      result.verdicts,
      new Date().toISOString(),
    );
    setGrade(result);
  }

  return (
    <div>
      <div className="fc-actions">
        <button
          type="button"
          className="gbtn"
          disabled={savedText.trim() === ""}
          onClick={runGrade}
        >
          Grade it on the concepts
        </button>
        {savedText.trim() === "" ? (
          <span className="labnote">
            Save your teach-back first — the grade reads the saved entry.
          </span>
        ) : null}
      </div>
      {grade ? (
        <div aria-live="polite">
          <p className="labnote">
            <strong>{TEACH_BACK_OUTCOME_LINES[grade.outcome]}</strong>
          </p>
          <ul className="labnote">
            {grade.verdicts.map((v) => (
              <li key={v.conceptId}>
                {v.name} — {TEACH_BACK_STATUS_WORDS[v.status]}
              </li>
            ))}
          </ul>
          <p className="labnote">{TEACH_BACK_SESSION_LINE}</p>
        </div>
      ) : null}
    </div>
  );
}
