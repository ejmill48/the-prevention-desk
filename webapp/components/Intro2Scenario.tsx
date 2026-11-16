"use client";

import { useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { INTRO2_PLATES } from "@/lib/intro-media";
import ScenarioPlates from "./ScenarioPlates";
import {
  BENCH_EXERCISE_CAPSTONE_JPR,
  BENCH_EXERCISE_INTRO,
  BENCH_EXERCISE_QUESTION,
  BENCH_EXERCISE_ROWS,
  BENCH_EXERCISE_WHY,
  DEBRIEF_INTRO,
  DEBRIEF_TEACHBACK,
  PP1_HEADING,
  PP1_OPTIONS,
  PP1_QUESTION,
  PP2_HEADING,
  PP2_OPTIONS,
  PP2_QUESTION,
  SCENARIO_TITLE,
  SCENE_TEXT,
  intro2ScenarioChoose,
  intro2ScenarioStart,
  type BenchPlan,
  type Intro2ScenarioState,
} from "@/lib/intro2-scenario";

/**
 * THE COORDINATED ATTACK — Stage 4's branching experience,
 * rendered from the pure graph in lib/intro2-scenario.ts
 * (Mayday's discipline, and Intro 1's scenario form: the
 * component renders state; the walker decides). The standard
 * runs: scene → pause → decision → feedback → continue →
 * debrief with sources → teach-back. A wrong call shows its
 * branch card and the learner picks again at the same
 * decision point — the replay is the lesson. Below the
 * scenario, READ THE BENCH deals Stage 3's bench map as a
 * working problem (its rows and whys are the lib's own).
 *
 * MEDIA: the scenario's scene plays as a photographic
 * sequence in the standard's form — seated Nov 14, 2026
 * (CD's beat plates, QA's verification PASS; custody
 * files/brand/intro-films-2026-11-14/, seated byte-identical
 * under public/film/). The plates stand at the scene in beat
 * order under the narration; the draft's text, the commits,
 * and the whys stand whole as the sequence's text
 * alternative — the player, the graph, and the replay whole.
 *
 * The run is device-local (the lab pattern): autosaved here,
 * never a server attempt, never reported.
 */

const LS_KEY = "pd_intro2_scenario_v1";

function parseRun(raw: string | null): Intro2ScenarioState {
  try {
    const parsed = JSON.parse(raw ?? "") as Intro2ScenarioState;
    if (parsed && typeof parsed.node === "string") return parsed;
  } catch {
    /* a fresh run */
  }
  return intro2ScenarioStart();
}

/* The saved run is an outside system the render mirrors: read
   through useSyncExternalStore (empty on the server and
   through hydration), applied at the post-hydration re-render
   — the estate's T7 cure form. Own writes ride a local
   override and are recognized by content. */
function subscribeNever(): () => void {
  return () => {};
}

export default function Intro2Scenario() {
  const rawRun = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(LS_KEY),
    () => null,
  );
  const [local, setLocal] = useState<Intro2ScenarioState | null>(null);
  const state = local ?? parseRun(rawRun);

  function setState(next: Intro2ScenarioState) {
    setLocal(next);
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* the run simply doesn't persist */
    }
  }

  function choose(pick: string) {
    setState(intro2ScenarioChoose(state, pick));
  }

  function restart() {
    setState(intro2ScenarioStart());
  }

  const card = state.card ? (
    <div className="labcard" role="status">
      {state.card.heading ? (
        <p>{renderInlineText(state.card.heading, "sc2-card-h")}</p>
      ) : null}
      <p>{renderInlineText(state.card.text, "sc2-card")}</p>
    </div>
  ) : null;

  const decisionButtons = (options: { id: string; label: string }[]) => (
    <div className="i1-stack">
      {options.map((o) => (
        <button key={o.id} type="button" className="optbtn i1-opt" onClick={() => choose(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="labcard">
        <h4>{SCENARIO_TITLE}</h4>
        <p className="labnote">
          Scene → pause → decision → feedback → continue → debrief with sources → teach-back. A
          wrong call replays from the decision point — the replay is the lesson.
        </p>
        <p className="labnote">
          This scenario&apos;s scene plays as a photographic sequence in the standard&apos;s
          form — the plates stand at the scene in their beat order, sequenced under the
          narration; the scene text, the calls, and the whys are the sequence&apos;s whole
          teaching. Captions, transcript, playback speed, and a full text alternative are
          standard on every unit.
        </p>
        {state.replays > 0 && !state.done ? (
          <p className="labnote">Replays so far: {state.replays} — each one is the lesson working.</p>
        ) : null}

        {state.node === "scene" ? (
          <>
            <p>{renderInlineText(SCENE_TEXT, "sc2-scene")}</p>
            <ScenarioPlates plates={INTRO2_PLATES} />
            {card}
            <button type="button" className="gbtn" onClick={() => choose("continue")}>
              Continue to the first pause point
            </button>
          </>
        ) : null}

        {state.node === "pp1" ? (
          <>
            {card}
            <p>{renderInlineText(PP1_HEADING, "sc2-pp1-h")}</p>
            <p>{renderInlineText(PP1_QUESTION, "sc2-pp1-q")}</p>
            {decisionButtons(PP1_OPTIONS)}
          </>
        ) : null}

        {state.node === "pp2" ? (
          <>
            {card}
            <p>{renderInlineText(PP2_HEADING, "sc2-pp2-h")}</p>
            <p>{renderInlineText(PP2_QUESTION, "sc2-pp2-q")}</p>
            {decisionButtons(PP2_OPTIONS)}
          </>
        ) : null}

        {state.node === "debrief" && !state.done ? (
          <>
            {card}
            <p>{renderInlineText(DEBRIEF_INTRO, "sc2-db-i")}</p>
            <p>{renderInlineText(DEBRIEF_TEACHBACK, "sc2-db-t")}</p>
            <button type="button" className="gbtn" onClick={() => choose("continue")}>
              Finish the scenario
            </button>
          </>
        ) : null}

        {state.done ? (
          <>
            <p>
              <strong>Debrief complete.</strong> Your decisions are re-walked above; the
              teach-back is waiting in your Study Notes (Stage 6) — state, in your own words,
              what a complete LCAN call buys the coordinator, while it is fresh.
            </p>
            <button type="button" className="gbtn ghost" onClick={restart}>
              Run it again
            </button>
          </>
        ) : null}
      </div>
      <ReadTheBench />
    </>
  );
}

/* Read the Bench — Stage 4's second exercise --------------------------- */

const PLAN_LABELS: Record<BenchPlan, string> = {
  academy: "Academy",
  textbook: "Textbook",
  bank: "Bank",
};
const PLAN_IDS: BenchPlan[] = ["academy", "textbook", "bank"];

function ReadTheBench() {
  /** Per-row state: the plans tried, and whether a serving plan
   *  has been found (the row closes on a served call; every
   *  pick opens the row's why in place). */
  const [tried, setTried] = useState<Record<string, BenchPlan[]>>({});
  const [served, setServed] = useState<Record<string, boolean>>({});
  const [capstone, setCapstone] = useState<string | null>(null);

  return (
    <div className="labcard">
      <h4>Read the Bench</h4>
      <p>{renderInlineText(BENCH_EXERCISE_INTRO, "bench-intro")}</p>
      <p>{renderInlineText(BENCH_EXERCISE_QUESTION, "bench-q")}</p>
      <div className="i1-stack">
        {BENCH_EXERCISE_ROWS.map((row) => {
          const rowTried = tried[row.jpr] ?? [];
          const rowServed = served[row.jpr] ?? false;
          const lastPick = rowTried[rowTried.length - 1];
          return (
            <div key={row.jpr} className="labcard">
              <p>
                <strong>{row.jpr}</strong> — which plan serves it?
              </p>
              <div className="labchips">
                {PLAN_IDS.map((plan) => (
                  <button
                    key={plan}
                    type="button"
                    className={lastPick === plan ? "optbtn picked" : "optbtn"}
                    disabled={rowServed}
                    onClick={() => {
                      setTried((prev) => ({
                        ...prev,
                        [row.jpr]: [...(prev[row.jpr] ?? []), plan],
                      }));
                      if (row.servedBy.includes(plan)) {
                        setServed((prev) => ({ ...prev, [row.jpr]: true }));
                      }
                    }}
                  >
                    {PLAN_LABELS[plan]}
                  </button>
                ))}
              </div>
              {rowTried.length > 0 ? (
                <p className="labnote" role="status">
                  {rowServed
                    ? `Served — the ${PLAN_LABELS[lastPick]} plan carries it. `
                    : `Not that plan — the ${PLAN_LABELS[lastPick]} plan does not serve ${row.jpr}. `}
                  {row.why}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <p>
        <strong>And the capstone:</strong> which JPR does the Academy-only plan leave unserved
        entirely?
      </p>
      <div className="labchips">
        {BENCH_EXERCISE_ROWS.map((row) => (
          <button
            key={row.jpr}
            type="button"
            className={capstone === row.jpr ? "optbtn picked" : "optbtn"}
            disabled={capstone === BENCH_EXERCISE_CAPSTONE_JPR}
            onClick={() => setCapstone(row.jpr)}
          >
            {row.jpr}
          </button>
        ))}
      </div>
      {capstone !== null ? (
        <p className="labnote" role="status">
          {capstone === BENCH_EXERCISE_CAPSTONE_JPR
            ? `That is the one — ${BENCH_EXERCISE_CAPSTONE_JPR}. ${BENCH_EXERCISE_WHY}`
            : `Not that one — the Academy serves ${capstone} (see its row above). The plan leaves a different JPR unserved entirely.`}
        </p>
      ) : null}
    </div>
  );
}
