"use client";
/**
 * Training Library — P-0 ENGINE: the feedback card.
 *
 * Renders a FeedbackObject (the §6 teaching payload) and nothing
 * else: the component accepts no bare verdict string, so the engine
 * cannot render "WRONG" (contract §1.1(4) — a bare verdict is a
 * contract violation). An object that fails validateFeedback renders
 * a contract notice instead of teaching content, and a point with no
 * governing source renders the NOT VERIFIED marker rather than a
 * citation.
 */
import type { FeedbackObject } from "@/lib/training/types";
import { validateFeedback } from "@/lib/training/scoring";

export default function FeedbackCard({ fb, correct }: { fb: FeedbackObject; correct: boolean }) {
  const violations = validateFeedback(fb);
  if (violations.length) {
    return (
      <div className="tl-feed tl-feed-blocked" role="alert">
        <p><strong>Feedback held.</strong> This answer&rsquo;s teaching payload is incomplete
        ({violations.join("; ")}) — it does not teach until the payload is whole.</p>
      </div>
    );
  }
  const src = fb.source;
  return (
    <div className={"tl-feed " + (correct ? "tl-feed-right" : "tl-feed-wrong")} role="status" aria-live="polite">
      <p className="tl-feed-verdict">{correct ? "Correct." : "Not quite."}</p>
      {!correct && fb.misunderstanding && <p>{fb.misunderstanding}</p>}
      <p><strong>Answer:</strong> {fb.correctAnswer}</p>
      <p>{fb.explanation}</p>
      <p><strong>Why it matters:</strong> {fb.whyItMatters}</p>
      {fb.terminology && <p><strong>Term:</strong> {fb.terminology}</p>}
      {src
        ? <p className="tl-feed-src">Source: {src.label}{src.chapter ? ` · ${src.chapter}` : ""}{src.section ? ` · §${src.section}` : ""}</p>
        : <p className="tl-feed-src tl-feed-nv">NOT VERIFIED — this point has not been verified against its source and is not taught as fact.</p>}
      {fb.retryPath && <p className="tl-feed-retry">Review next: {fb.retryPath}</p>}
    </div>
  );
}
