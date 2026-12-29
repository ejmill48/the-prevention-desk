"use client";

import { useState } from "react";
import { displayPermutation, remapOptionLetters } from "@/lib/option-permutation";

/**
 * THE WORKED SAMPLE, ANSWER-FIRST (Eric's ruling, Nov 4, 2026:
 * "Want to be able to answer the question and tell you if you are
 * right or wrong. For each question and explain the answer.").
 *
 * The interactive half of /practice/[cert]/worked: the server page
 * hands this component the cert's free sample pack (stem-cleaned,
 * citation-cleaned, APPLIED pre-classified) and it renders the set
 * on one page, per question:
 *   1. the reader ANSWERS by choosing an option — before that tap,
 *      no key marking and no explanation shows on the item;
 *   2. the first tap LOCKS the item and marks it right or wrong on
 *      its face (the keyed option carries "✓ keyed answer"; a wrong
 *      pick carries "✗ your answer");
 *   3. the full explanation and the citation it was written from
 *      open under that question (explanation-in-place).
 *
 * Verdict words mirror the mobile Training lesson (PR #19, merged
 * a8a5d860) exactly: "✓ Correct." / "✗ Missed — the ✓ marks the
 * keyed answer." Answer state is a per-item map keyed by question
 * id, held for the page's life — scrolling away and back keeps the
 * reader's answer, verdict, and explanation on each item.
 *
 * The pack is public by design and this face is practice, never
 * graded: the marking happens in the reader's own browser, nothing
 * is recorded, and no score exists here. (The graded act lives on
 * the interactive sample door, self-graded as a set.)
 */
export interface WorkedItem {
  id: string;
  domain: string;
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  citation: string | null;
  applied: boolean;
}

export default function WorkedSample({ pack }: { pack: WorkedItem[] }) {
  const [answers, setAnswers] = useState<ReadonlyMap<string, number>>(new Map());

  function answer(id: string, pick: number) {
    // First tap locks: an answered item never re-marks.
    if (answers.has(id)) return;
    setAnswers((prev) => new Map(prev).set(id, pick));
  }

  return (
    <>
      {pack.map((q, i) => {
        const chosen = answers.get(q.id);
        const answered = chosen !== undefined;
        const correct = answered && chosen === q.answerIndex;
        return (
          <article
            key={q.id}
            style={{ borderTop: "1px solid var(--line, #ddd)", padding: "16px 0" }}
          >
            <p className="qotd-domain" style={{ margin: 0 }}>
              SAMPLE · Question {i + 1} of {pack.length} · {q.domain}
              {q.applied ? " · APPLIED" : ""}
            </p>
            <p style={{ maxWidth: 760, margin: "8px 0", fontWeight: 600 }}>{q.stem}</p>
            <div className="opts" style={{ maxWidth: 760 }}>
              {displayPermutation(`worked:${q.id}`, q.options.length).map((oi, di) => {
                const opt = q.options[oi];
                const isKey = oi === q.answerIndex;
                const isPick = answered && oi === chosen;
                let cls = "optbtn";
                if (answered && isKey) cls = "optbtn right";
                else if (isPick) cls = "optbtn wrong";
                return (
                  <button
                    key={di}
                    type="button"
                    className={cls}
                    disabled={answered}
                    onClick={() => answer(q.id, oi)}
                  >
                    <b>{String.fromCharCode(65 + di)}.</b> {opt}
                    {answered && isKey ? <strong> ✓ keyed answer</strong> : null}
                    {isPick && !isKey ? <strong> ✗ your answer</strong> : null}
                  </button>
                );
              })}
            </div>
            {answered ? (
              <div aria-live="polite">
                <p
                  className={correct ? "fb-right" : "fb-wrong"}
                  style={{ maxWidth: 760, margin: "0 0 6px" }}
                >
                  {correct ? "✓ Correct." : "✗ Missed — the ✓ marks the keyed answer."}
                </p>
                <p style={{ maxWidth: 760, margin: "0 0 6px" }}>
                  <strong>Why:</strong> {remapOptionLetters(q.explanation, displayPermutation(`worked:${q.id}`, q.options.length))}
                </p>
                {q.citation ? (
                  <p className="fine" style={{ margin: 0 }}>
                    Source: {q.citation}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="fine" style={{ maxWidth: 760, margin: 0 }}>
                Tap your answer — you&apos;re told right or wrong, then the explanation opens.
              </p>
            )}
          </article>
        );
      })}
    </>
  );
}
