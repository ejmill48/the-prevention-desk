"use client";
/**
 * "Name That Knot" — the BUILT game (Advancement lane, Oct 23, 2026),
 * advanced from the staged draft pack in lib/knot-game-draft.ts
 * (Coverage Audit gap G-1). The staging surface
 * (components/KnotGameDraftStaging.tsx) proved the loop offline; this
 * is the full game: start → six identification rounds on the
 * Name-the-Part pattern (shape → name it → why it's used, revealed on
 * the pick) → the bowline step-order round on the shipped Lab order
 * engine (lib/lab-core.ts orderStart/orderAnswer — a wrong tap never
 * advances and never eliminates a step) → a combined readout →
 * run-it-again.
 *
 * CONTENT STATUS: every key, step, use-line and picture comes from
 * lib/knot-game-draft.ts, where each item carries draft:true in the
 * data itself. Eric's accuracy pass (keys / steps / use-lines / art)
 * is still owed and is NOT this build — the page wears a DRAFT banner
 * throughout, the art is the pack's abstract placeholder shape briefs
 * (NOT tying diagrams, NOT authoritative knot art), and the game is
 * deliberately NOT wired into the Lab hub, the activity registry, or
 * any product face until that pass lands.
 *
 * Scoring is the estate's deterministic discipline: the ID rounds run
 * through scoreKnotIdRoundsDraft (same picks in, same result out),
 * misses are named rather than rounded away, and a clean run is
 * recognised as a clean run. Training aid, never an evaluation:
 * nothing here is a grade, a sign-off, or a prediction.
 */
import { useMemo, useState } from "react";
import { orderAnswer, orderStart, shuffle, type OrderState } from "@/lib/lab-core";
import {
  BOWLINE_ORDER_PACK_DRAFT,
  DRAFT_KNOTS,
  scoreKnotIdRoundsDraft,
} from "@/lib/knot-game-draft";

const ROUNDS = DRAFT_KNOTS.map((k) => k.idRound);
const STEPS = BOWLINE_ORDER_PACK_DRAFT.steps;

type Phase = "intro" | "id" | "order" | "done";

export default function KnotGame() {
  const [phase, setPhase] = useState<Phase>("intro");

  /* ---- Round 1 — identification ---- */
  const [ridx, setRidx] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => ROUNDS.map(() => null));
  const idScore = useMemo(
    () => (phase === "order" || phase === "done" ? scoreKnotIdRoundsDraft(ROUNDS, picks) : null),
    [phase, picks],
  );

  /* ---- Round 2 — bowline, steps in order (shipped order engine) ---- */
  const [st, setSt] = useState<OrderState | null>(null);
  // The initial order must be PRERENDER-SAFE: an unseeded shuffle here runs
  // Math.random() during static generation and fails the production build
  // under cacheComponents (Phase 23 journeys exercise, Oct 23, 2026 — the
  // games lane's own build was killed by a runtime restart before page
  // generation, so this never surfaced there). A fixed seed still deals a
  // scrambled order (never the tying order); "run it again" (below) and
  // every pick flow re-shuffle with real randomness in event handlers,
  // which never execute at prerender.
  const [chipOrder, setChipOrder] = useState<string[]>(() =>
    shuffle(STEPS.map((s) => s.id), () => 0.42),
  );
  const [feed, setFeed] = useState("");

  function pickId(oi: number) {
    if (picks[ridx] !== null) return;
    const n = picks.slice();
    n[ridx] = oi;
    setPicks(n);
  }

  function nextId() {
    if (ridx + 1 < ROUNDS.length) {
      setRidx(ridx + 1);
    } else {
      setSt(orderStart());
      setChipOrder(shuffle(STEPS.map((s) => s.id)));
      setFeed("");
      setPhase("order");
    }
  }

  function answerOrder(stepId: string) {
    if (!st || st.i >= STEPS.length) return;
    const draft: OrderState = { i: st.i, misses: st.misses.slice() };
    const res = orderAnswer(draft, STEPS, stepId);
    setSt(draft);
    if (res.correct && res.step) {
      setFeed(
        "✓ " + res.step.name + " — " + res.step.why +
        (res.done ? " Sequence complete (DRAFT)." : ""),
      );
    } else if (res.step) {
      const tapped = STEPS.find((s) => s.id === stepId);
      setFeed(
        "That's “" + (tapped ? tapped.name : stepId) +
        "” — a real step, but not the next one. The sequence is still waiting.",
      );
    }
    if (res.done) setPhase("done");
  }

  function reset() {
    setPicks(ROUNDS.map(() => null));
    setRidx(0);
    setSt(null);
    setChipOrder(shuffle(STEPS.map((s) => s.id)));
    setFeed("");
    setPhase("intro");
  }

  const knot = DRAFT_KNOTS[ridx];
  const round = ROUNDS[ridx];
  const picked = picks[ridx];
  const orderDone = !!st && st.i >= STEPS.length;

  return (
    <div data-game="name-that-knot">
      <p role="note" className="locknote">
        <strong>DRAFT — IN ACCURACY REVIEW.</strong> Every key, step, use-line and picture in
        this game is a draft placeholder awaiting the Desk&apos;s accuracy pass — nothing here
        is final, and the pictures are abstract shape briefs, not tying diagrams. The game is
        a training aid, never an evaluation.
      </p>

      {phase === "intro" && (
        <>
          <h2>How it plays</h2>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            <b>Round 1 — Name That Knot.</b> Six shapes, one at a time: name the knot, and the
            why-it&apos;s-used line lands the moment you pick. The working set is the ropes-and-knots
            bank&apos;s own: bowline, figure-eight family, clove hitch, sheet bend, handcuff knot,
            and the hoisting set-up.
          </p>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            <b>Round 2 — The Bowline in Order.</b> The five steps, shuffled: tap them in tying
            order. A wrong tap never advances the sequence and never eliminates a step — the
            sequence is still waiting, exactly like the shipped Lab order engine runs it.
          </p>
          <p>
            <button type="button" className="btn" onClick={() => setPhase("id")}>
              Start Round 1 →
            </button>
          </p>
        </>
      )}

      {phase === "id" && (
        <>
          <h2>Round 1 — Name That Knot</h2>
          <p aria-live="polite" style={{ color: "var(--slate)" }}>
            Knot {ridx + 1} of {ROUNDS.length}
          </p>
          <fieldset>
            <legend>{round.prompt}</legend>
            <svg
              viewBox={knot.art.svgViewBox}
              width="120"
              height="120"
              role="img"
              aria-label={knot.art.shapeDescription}
              dangerouslySetInnerHTML={{ __html: knot.art.svgSketch }}
            />
            <p style={{ maxWidth: 680, color: "var(--slate)" }}>{knot.art.shapeDescription}</p>
            <p style={{ maxWidth: 680, fontSize: ".85rem", color: "var(--slate)" }}>{knot.art.note}</p>
            <div className="opts">
              {round.options.map((o, oi) => (
                <button
                  key={oi}
                  type="button"
                  className={picked === oi ? "optbtn picked" : "optbtn"}
                  disabled={picked !== null}
                  aria-pressed={picked === oi}
                  onClick={() => pickId(oi)}
                >
                  {o}
                </button>
              ))}
            </div>
            {picked !== null && (
              <>
                <p role="status" aria-live="polite">
                  {picked === round.answerIndex ? "✓ Named it. " : "✗ Not that one. "}
                  {round.whyDraft}
                </p>
                <p>
                  <button type="button" className="btn" onClick={nextId}>
                    {ridx + 1 < ROUNDS.length ? "Next knot →" : "Finish Round 1 — to the bowline →"}
                  </button>
                </p>
              </>
            )}
          </fieldset>
        </>
      )}

      {(phase === "order" || phase === "done") && idScore && (
        <p role="status" style={{ maxWidth: 680 }}>
          <b>Round 1 readout (DRAFT):</b> {idScore.right} of {idScore.total} named.{" "}
          {idScore.clean
            ? "Clean run — every knot named first try."
            : "Misses: " + idScore.misses.join(", ") + " — each one's why-line is worth a second look."}
        </p>
      )}

      {phase === "order" && st && (
        <>
          <h2>Round 2 — Bowline, steps in order (DRAFT)</h2>
          <p aria-live="polite" style={{ color: "var(--slate)" }}>
            Step {Math.min(st.i + 1, STEPS.length)} of {STEPS.length} — what comes next?
          </p>
          <p role="status" aria-live="polite" style={{ maxWidth: 680 }}>{feed}</p>
          <div>
            {chipOrder.map((sid) => {
              const s = STEPS.find((x) => x.id === sid)!;
              const placed = STEPS.slice(0, st.i).some((x) => x.id === sid);
              return (
                <button
                  key={sid}
                  type="button"
                  className="btn alt"
                  disabled={placed}
                  onClick={() => answerOrder(sid)}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </>
      )}

      {phase === "done" && st && idScore && (
        <>
          <h2>Readout</h2>
          <p style={{ maxWidth: 680 }}>
            <b>Identification:</b> {idScore.right} of {idScore.total} named
            {idScore.clean ? " — clean run." : " — misses on " + idScore.misses.join(", ") + "."}
          </p>
          <p style={{ maxWidth: 680 }}>
            <b>Bowline sequence:</b>{" "}
            {orderDone && st.misses.length === 0
              ? "complete, every step in order first try."
              : "complete — " + st.misses.length + " step(s) needed a second look."}
          </p>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            That is coverage, not a grade — the Desk&apos;s Lab rule. The knot content itself
            stays DRAFT until the accuracy pass; what this readout grades is only whether the
            game ran.
          </p>
          <p>
            <button type="button" className="btn" onClick={reset}>
              Run it again
            </button>
          </p>
        </>
      )}
    </div>
  );
}
