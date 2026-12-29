"use client";

import { useState } from "react";
import type { LessonExercise } from "@/lib/canonical";
import { displayIndexOf, displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * Lesson-bound exercises — Increment 14 (seating).
 *
 * FI-II's recovered bank binds exercises carrying real canonical
 * lesson_codes; lib/canonical.ts exercisesFor seats each on its own
 * lesson — the record's mapping, not an invented one. The key
 * status rides on the face (PRACTICE_KEY_PENDING_SME_APPROVAL:
 * practice key, SME approval pending). Exercises sit outside the
 * finalize/detail contract: answering one records nothing. Practice
 * only: unscored, not server-verified.
 *
 * Increment 18 (accessibility): option groups are described by
 * their prompt, ✓/✗ are decorative for AT (the status line says
 * it in words), option buttons take the card's full width.
 * Browser/screen-reader behavior NOT TESTED.
 */
export default function CanonicalExercises({
  lessonId,
  exercises,
}: {
  lessonId: string;
  exercises: LessonExercise[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  /* Increment 36 (journey-audit F4): words-first empty state.
   * Exercises bind per lesson by the record's own lesson code, so
   * most lessons seat none — the face now says so instead of
   * silently omitting the section. */
  if (exercises.length === 0) {
    return (
      <section aria-label="Bound exercises for this lesson" style={{ marginTop: "2rem" }}>
        <h2>Exercises — none bound to this lesson</h2>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          No exercise is bound to {lessonId} by the record&apos;s own lesson
          code, so none is seated here — nothing is substituted from
          another lesson, and no exercise is invented. The practice items,
          flashcards, and scenarios above stand as bound.
        </p>
      </section>
    );
  }
  return (
    <section aria-label="Bound exercises for this lesson" style={{ marginTop: "2rem" }}>
      <h2>Bound exercise — {lessonId}</h2>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        Bound to this lesson by the record&apos;s own lesson code. Practice
        only: unscored, not server-verified, and answering records nothing.
      </p>
      {exercises.map((exercise, i) => {
        const picked = answers[exercise.registryId];
        const answered = picked !== undefined;
        /* Increment 198: deterministic display permutation; pick
         * stays in original bank index space. */
        const perm = displayPermutation(
          `${lessonId}:${exercise.registryId}`,
          exercise.options.length,
        );
        return (
          <article className="card" key={exercise.registryId} style={{ marginBottom: "1rem" }}>
            <span className="status">
              Exercise · {exercise.registryId}
              {exercise.engineType ? ` · ${exercise.engineType}` : ""}
              {exercise.keyStatus
                ? ` · key status: ${exercise.keyStatus.replace(/_/g, " ").toLowerCase()}`
                : ""}
              {exercise.citation ? ` · ${exercise.citation}` : ""}
            </span>
            <h3>{exercise.title}</h3>
            <p id={`exercise-${i}-prompt`}>{exercise.prompt}</p>
            <div
              role="group"
              aria-label={`Options for exercise ${i + 1}`}
              aria-describedby={`exercise-${i}-prompt`}
            >
              {perm.map((oi, di) => {
                const opt = exercise.options[oi];
                const isPicked = picked === oi;
                const isCorrect = oi === exercise.correctIndex;
                return (
                  <button
                    key={di}
                    type="button"
                    className={isPicked ? "btn" : "btn alt"}
                    aria-pressed={isPicked}
                    onClick={() =>
                      setAnswers((a) => ({ ...a, [exercise.registryId]: oi }))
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
                    {picked === exercise.correctIndex
                      ? "Correct."
                      : `Not quite — the key is ${"ABCD"[displayIndexOf(perm, exercise.correctIndex)]}.`}
                  </strong>
                </p>
                {exercise.rationale ? <p>{remapOptionLetters(exercise.rationale, perm)}</p> : null}
                </>
              ) : null}
            </div>
          </article>
        );
      })}
    </section>
  );
}
