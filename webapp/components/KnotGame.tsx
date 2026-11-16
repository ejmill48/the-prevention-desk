"use client";
/**
 * "Name That Knot" — the BUILT game (App lane, Nov 10, 2026), on the
 * content of record in lib/knot-game-data.ts. Lineage: the draft pack
 * (lib/knot-game-draft.ts, Coverage Audit gap G-1) whose keys, step
 * order and use-lines Eric passed at the seat Nov 7, 2026, advanced
 * here with the art sitting landed — Eric's own rope photographs
 * (supplied Nov 10, 2026) in place of the draft's placeholder shape
 * briefs.
 *
 * The loop: six knot faces, one at a time. Each face pairs its
 * photograph(s) with three checks — name it · what it's for · tell
 * it apart — and every pick reveals the check's full feedback object
 * (answer · explanation · why it matters · source · retry path)
 * before the face advances. Then the bowline step-order round on
 * the shipped Lab order engine (lib/lab-core.ts orderStart /
 * orderAnswer — a wrong tap never advances and never eliminates a
 * step), then a combined readout that names every miss by knot and
 * check. Difficulty scales by content — the tell-it-apart checks
 * draw their distractors from the nearest look-alike in the set —
 * never by a timer. There is no timer anywhere in this game.
 *
 * Scoring is the estate's deterministic discipline: scoreKnotGame
 * is pure (same picks in, same result out), misses are named rather
 * than rounded away, and a clean run is recognised as a clean run.
 * Training aid, never an evaluation: nothing here is a grade, a
 * sign-off, or a prediction.
 *
 * SERVING STATE: the route serves HIDDEN behind LAUNCH_HIDDEN_LAB
 * until the unhide pair lands (this build is the named finish; the
 * QA graphics cold read at display size is still owed) — the page
 * wears that state, and this component renders only when the route
 * is unhidden.
 *
 * NF-6 CURE (App, Nov 13, 2026): QA sustained Slippy's NF-6 limb 1 —
 * in the play phase this face printed the knot's own name as its h2,
 * its key line above the options, and photo alt texts (and
 * captions) that named the knot, so Check 1 answered itself. Under
 * Division's knot-sequence ruling the face now withholds every
 * name-bearing surface — heading · key line · alt · caption —
 * until the face's id check is answered: Check 1 is played from
 * the photograph alone (neutral heading "Name that knot", the
 * photos' withheld alt/caption pair), and at the reveal the name,
 * the naming alt/caption, and the key line restore together, the
 * key line printing at the reveal as the earned study anchor that
 * stays in view through Checks 2–3. Questions, options, keys,
 * photographs and scoring are untouched.
 */
import { useMemo, useState } from "react";
import { orderAnswer, orderStart, shuffle, type OrderState } from "@/lib/lab-core";
import {
  BOWLINE_ORDER_PACK,
  KNOT_FACES,
  scoreKnotGame,
  type KnotCheck,
} from "@/lib/knot-game-data";

const ALL_CHECKS: KnotCheck[] = KNOT_FACES.flatMap((f) => f.checks);
const STEPS = BOWLINE_ORDER_PACK.steps;
const KIND_LABEL: Record<KnotCheck["kind"], string> = {
  id: "Name it",
  use: "What it's for",
  tell: "Tell it apart",
};

type Phase = "intro" | "faces" | "order" | "done";

export default function KnotGame() {
  const [phase, setPhase] = useState<Phase>("intro");

  /* ---- The six faces — three checks each ---- */
  const [fidx, setFidx] = useState(0);
  const [cidx, setCidx] = useState(0);
  const [picks, setPicks] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(ALL_CHECKS.map((c) => [c.id, null])),
  );
  const score = useMemo(
    () => (phase === "order" || phase === "done" ? scoreKnotGame(KNOT_FACES, picks) : null),
    [phase, picks],
  );

  /* ---- The bowline, steps in order (shipped order engine) ---- */
  const [st, setSt] = useState<OrderState | null>(null);
  // PRERENDER-SAFE initial order: a fixed seed still deals a scrambled
  // order (never the tying order); "run it again" and the phase change
  // re-shuffle with real randomness in event handlers, which never
  // execute at prerender (the Oct 23, 2026 lesson, carried whole).
  const [chipOrder, setChipOrder] = useState<string[]>(() =>
    shuffle(STEPS.map((s) => s.id), () => 0.42),
  );
  const [feed, setFeed] = useState("");

  const face = KNOT_FACES[fidx];
  const check = face ? face.checks[cidx] : null;
  const picked = check ? picks[check.id] : null;

  function pick(oi: number) {
    if (!check || picks[check.id] !== null) return;
    setPicks({ ...picks, [check.id]: oi });
  }

  function next() {
    if (cidx + 1 < face.checks.length) {
      setCidx(cidx + 1);
    } else if (fidx + 1 < KNOT_FACES.length) {
      setFidx(fidx + 1);
      setCidx(0);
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
      setFeed("✓ " + res.step.name + " — " + res.step.why + (res.done ? " Sequence complete." : ""));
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
    setPicks(Object.fromEntries(ALL_CHECKS.map((c) => [c.id, null])));
    setFidx(0);
    setCidx(0);
    setSt(null);
    setChipOrder(shuffle(STEPS.map((s) => s.id)));
    setFeed("");
    setPhase("intro");
  }

  const orderDone = !!st && st.i >= STEPS.length;
  const fb = check && picked !== null ? check.feedback : null;

  /* NF-6 cure gate: this face's name-bearing surfaces stay withheld
   * until its id check (kind "id", first in play order) is answered.
   * The pick that answers it is the reveal — from that render on,
   * `revealed` holds for the rest of the face (Checks 2–3 included)
   * and clears when the next face's unanswered id check takes over. */
  const idCheck = face ? face.checks.find((c) => c.kind === "id") ?? null : null;
  const revealed = idCheck !== null && picks[idCheck.id] != null;

  return (
    <div data-game="name-that-knot">
      {phase === "intro" && (
        <>
          <h2>How it plays</h2>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            <b>The six faces.</b> One knot at a time, in Eric&apos;s own rope photographs:
            bowline, figure-eight family, clove hitch, sheet bend, handcuff knot, and the
            hoisting set-up. Each face asks three things — <b>name it</b>, <b>what it&apos;s
            for</b>, and <b>tell it apart</b> from its nearest look-alike — and every answer
            lands with the why, the fireground stakes, and the source.
          </p>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            <b>Then the bowline, in order.</b> The five steps, shuffled: tap them in tying
            order. A wrong tap never advances the sequence and never eliminates a step —
            the sequence is still waiting, exactly like the shipped Lab order engine runs it.
          </p>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            No timer. The readout at the end names every miss by knot and check — coverage,
            not a grade.
          </p>
          <p>
            <button type="button" className="btn" style={{ minHeight: 44 }} onClick={() => setPhase("faces")}>
              Start the six faces →
            </button>
          </p>
        </>
      )}

      {phase === "faces" && face && check && (
        <>
          <h2>{revealed ? face.name : "Name that knot"}</h2>
          <p aria-live="polite" style={{ color: "var(--slate)" }}>
            Knot {fidx + 1} of {KNOT_FACES.length} · Check {cidx + 1} of {face.checks.length} —{" "}
            {KIND_LABEL[check.kind]}
          </p>
          {face.photos.map((p) => (
            <figure key={p.src} style={{ margin: "10px 0", maxWidth: 560 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={revealed ? p.alt : p.altWithheld}
                style={{ width: "100%", height: "auto", display: "block", borderRadius: 10, border: "1.5px solid #c9d2db" }}
              />
              <figcaption style={{ fontSize: ".85rem", color: "var(--slate)", marginTop: 6 }}>{revealed ? p.caption : p.captionWithheld}</figcaption>
            </figure>
          ))}
          {revealed && (
            <p style={{ maxWidth: 680 }}>
              <b>Key:</b> {face.keyLine}
            </p>
          )}
          <fieldset>
            <legend>{check.prompt}</legend>
            <div className="opts">
              {check.options.map((o, oi) => (
                <button
                  key={oi}
                  type="button"
                  className={
                    "optbtn" +
                    (picked === oi ? " picked" : "") +
                    (picked !== null && oi === check.answerIndex ? " right" : "") +
                    (picked !== null && picked === oi && oi !== check.answerIndex ? " wrong" : "")
                  }
                  disabled={picked !== null}
                  aria-pressed={picked === oi}
                  onClick={() => pick(oi)}
                >
                  {o}
                </button>
              ))}
            </div>
            {fb && (
              <>
                <div role="status" aria-live="polite" style={{ maxWidth: 680 }}>
                  <p>
                    {picked === check.answerIndex ? "✓ " : "✗ Not that one. "}
                    <b>{fb.answer}</b>
                  </p>
                  <p>{fb.explanation}</p>
                  <p>
                    <b>Why it matters:</b> {fb.why}
                  </p>
                  <p style={{ fontSize: ".85rem", color: "var(--slate)" }}>
                    Source: {fb.source}. {fb.retry}
                  </p>
                </div>
                <p>
                  <button type="button" className="btn" style={{ minHeight: 44 }} onClick={next}>
                    {cidx + 1 < face.checks.length
                      ? "Next check →"
                      : fidx + 1 < KNOT_FACES.length
                        ? "Next knot →"
                        : "Finish the faces — to the bowline →"}
                  </button>
                </p>
              </>
            )}
          </fieldset>
        </>
      )}

      {(phase === "order" || phase === "done") && score && (
        <p role="status" style={{ maxWidth: 680 }}>
          <b>Faces readout:</b> {score.right} of {score.total} checks — name it {score.byKind.id.right}/
          {score.byKind.id.total} · what it&apos;s for {score.byKind.use.right}/{score.byKind.use.total} ·
          tell it apart {score.byKind.tell.right}/{score.byKind.tell.total}.{" "}
          {score.clean
            ? "Clean run — every check named first try."
            : "Misses: " + score.misses.map((m) => m.label).join(" · ") + " — each one's reveal is worth a second look."}
        </p>
      )}

      {phase === "order" && st && (
        <>
          <h2>The Bowline, Steps in Order</h2>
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
                  style={{ minHeight: 44 }}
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

      {phase === "done" && st && score && (
        <>
          <h2>Readout</h2>
          <p style={{ maxWidth: 680 }}>
            <b>The six faces:</b> {score.right} of {score.total} checks named
            {score.clean ? " — clean run." : " — misses on " + score.misses.map((m) => m.label).join(" · ") + "."}
          </p>
          <p style={{ maxWidth: 680 }}>
            <b>Bowline sequence:</b>{" "}
            {orderDone && st.misses.length === 0
              ? "complete, every step in order first try."
              : "complete — " + st.misses.length + " step(s) needed a second look."}
          </p>
          <p style={{ maxWidth: 680, color: "var(--slate)" }}>
            That is coverage, not a grade — the Desk&apos;s Lab rule. The knot content keys to the
            Firefighter I ropes-and-knots bank (Area 11), and the photographs are Eric&apos;s own
            rope, shot for this game.
          </p>
          <p>
            <button type="button" className="btn" style={{ minHeight: 44 }} onClick={reset}>
              Run it again
            </button>
          </p>
        </>
      )}
    </div>
  );
}
