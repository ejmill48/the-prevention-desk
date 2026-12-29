"use client";
/**
 * STAGING ONLY — DRAFT — NOT LIVE.
 *
 * "Name That Knot" (Coverage G-1) staging surface. This component is
 * intentionally NOT imported by any live route, Lab door, cert page,
 * or navigation. It exists so Eric can look at the draft game in one
 * place on his pass. All content comes from lib/knot-game-draft.ts,
 * where every step / key / use-line / art brief is draft-flagged.
 *
 * Rounds:
 *  1. Identification — Name-the-Part pattern (shape → name the knot
 *     → why it's used), scored by scoreKnotIdRoundsDraft.
 *  2. Bowline step-order — the LAB-B pack riding the shipped Lab
 *     order state machine (orderStart / orderAnswer from
 *     lib/lab-core.ts, the same engine components/LabSequencer.tsx
 *     uses). A wrong tap never advances and never eliminates a step.
 *
 * Art is the draft module's abstract placeholder SVG only — not a
 * tying diagram, not authoritative knot art.
 */
import { useMemo, useState } from "react";
import { orderAnswer, orderStart, shuffle, type OrderState } from "@/lib/lab-core";
import {
  BOWLINE_ORDER_PACK_DRAFT,
  DRAFT_KNOTS,
  KNOT_GAME_DRAFT_META,
  scoreKnotIdRoundsDraft,
} from "@/lib/knot-game-draft";

export default function KnotGameDraftStaging() {
  /* ---- ID rounds ---- */
  const [picks, setPicks] = useState<(number | null)[]>(() => DRAFT_KNOTS.map(() => null));
  const [revealed, setRevealed] = useState(false);
  const idScore = useMemo(
    () => (revealed ? scoreKnotIdRoundsDraft(DRAFT_KNOTS.map((k) => k.idRound), picks) : null),
    [revealed, picks],
  );

  /* ---- Bowline order round (shipped lab-core order machine) ---- */
  const steps = BOWLINE_ORDER_PACK_DRAFT.steps;
  const [st, setSt] = useState<OrderState | null>(null);
  const [chipOrder] = useState<string[]>(() => shuffle(steps.map((s) => s.id), () => 0.42));
  const [feed, setFeed] = useState("");

  function answerOrder(stepId: string) {
    if (!st) return;
    const draft: OrderState = { i: st.i, misses: st.misses.slice() };
    const res = orderAnswer(draft, steps, stepId);
    setSt(draft);
    if (res.correct && res.step) {
      setFeed("✓ " + res.step.name + " — " + res.step.why + (res.done ? " Sequence complete (DRAFT)." : ""));
    } else if (res.step) {
      const tapped = steps.find((s) => s.id === stepId);
      setFeed("That's “" + (tapped ? tapped.name : stepId) + "” — a real step, but not the next one. The sequence is still waiting.");
    }
  }

  return (
    <div data-staging="knot-game-draft" data-live="false">
      <p role="note">
        <strong>DRAFT — STAGING ONLY — NOT LIVE.</strong> {KNOT_GAME_DRAFT_META.title}. Coverage {KNOT_GAME_DRAFT_META.coverage}.
        Every key, step, use-line and picture here is a draft placeholder for Eric&apos;s pass — nothing is final and
        the art is an abstract shape brief, not a tying diagram.
      </p>

      <h3>Round 1 — Name That Knot (identification, DRAFT)</h3>
      {DRAFT_KNOTS.map((k, ri) => (
        <fieldset key={k.id}>
          <legend>{k.idRound.prompt}</legend>
          <svg viewBox={k.art.svgViewBox} width="100" height="100" role="img" aria-label={k.art.shapeDescription}
            dangerouslySetInnerHTML={{ __html: k.art.svgSketch }} />
          <p>{k.art.shapeDescription}</p>
          <div>
            {k.idRound.options.map((o, oi) => (
              <button key={oi} type="button" disabled={revealed}
                aria-pressed={picks[ri] === oi}
                onClick={() => { const n = picks.slice(); n[ri] = oi; setPicks(n); }}>
                {o}
              </button>
            ))}
          </div>
          {revealed && (
            <p>{picks[ri] === k.idRound.answerIndex ? "✓ " : "✗ "}{k.idRound.whyDraft}</p>
          )}
        </fieldset>
      ))}
      {!revealed
        ? <p><button type="button" onClick={() => setRevealed(true)}>Score the ID rounds (draft scoring)</button></p>
        : idScore && <p>ID readout (DRAFT): {idScore.right} of {idScore.total} named. {idScore.clean ? "Clean run." : "Misses: " + idScore.misses.join(", ") + "."}</p>}

      <h3>Round 2 — Bowline, steps in order (DRAFT, shipped order engine)</h3>
      {!st
        ? <p><button type="button" onClick={() => { setSt(orderStart()); setFeed(""); }}>Start the bowline sequence</button></p>
        : (
          <div>
            <p aria-live="polite">Step {Math.min(st.i + 1, steps.length)} of {steps.length} — what comes next?</p>
            <p role="status" aria-live="polite">{feed}</p>
            <div>
              {chipOrder.map((sid) => {
                const s = steps.find((x) => x.id === sid)!;
                const placed = steps.slice(0, st.i).some((x) => x.id === sid);
                return (
                  <button key={sid} type="button" disabled={placed} onClick={() => answerOrder(sid)}>
                    {s.name}
                  </button>
                );
              })}
            </div>
            {st.i >= steps.length && (
              <p>{st.misses.length === 0
                ? "Sequence clean — every step in order, first try (DRAFT content)."
                : "Sequence complete — " + st.misses.length + " step(s) needed a second look (DRAFT content)."}</p>
            )}
          </div>
        )}
    </div>
  );
}
