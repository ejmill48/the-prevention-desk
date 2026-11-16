"use client";

import { useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { INTRO5_PLATES } from "@/lib/intro-media";
import ScenarioPlates from "./ScenarioPlates";
import {
  DEBRIEF_TEACHBACK,
  PP1_HEADING,
  PP1_OPTIONS,
  PP1_QUESTION,
  PP2_HEADING,
  PP2_OPTIONS,
  PP2_QUESTION,
  SCENARIO_TITLE,
  SCENE_TEXT,
  intro5ScenarioChoose,
  intro5ScenarioStart,
  type Intro5ScenarioState,
} from "@/lib/intro5-scenario";

/**
 * THE RISER ROOM — Stage 4's branching experience, rendered
 * from the pure graph in lib/intro5-scenario.ts (Intro 1's
 * scenario form, Intros 2 + 3 + 4's later instances: the
 * component renders state; the walker decides). The
 * standard, micro-scaled, runs: scene → pause → decision →
 * feedback → continue → teach-back. A wrong call shows its
 * branch card and the learner picks again at the same
 * decision point — the replay is the lesson. The micro's
 * scene carries two pause points and no second exercise —
 * the draft's shape.
 *
 * MEDIA: the scenario's scene plays as a photographic
 * sequence in the standard's form — seated Nov 14, 2026
 * (Eric's riser-room photographs, QA's verification PASS;
 * custody files/brand/intro-films-2026-11-14/, seated
 * byte-identical under public/film/). The plates stand at
 * the scene in their order under the narration; the draft's
 * text, the commits, and the whys stand whole as the
 * sequence's text alternative — the player, the graph, and
 * the replay whole.
 *
 * The run is device-local (the lab pattern): autosaved here,
 * never a server attempt, never reported.
 */

const LS_KEY = "pd_intro5_scenario_v1";

function parseRun(raw: string | null): Intro5ScenarioState {
  try {
    const parsed = JSON.parse(raw ?? "") as Intro5ScenarioState;
    if (parsed && typeof parsed.node === "string") return parsed;
  } catch {
    /* a fresh run */
  }
  return intro5ScenarioStart();
}

/* The saved run is an outside system the render mirrors: read
   through useSyncExternalStore (empty on the server and
   through hydration), applied at the post-hydration re-render
   — the estate's T7 cure form. Own writes ride a local
   override and are recognized by content. */
function subscribeNever(): () => void {
  return () => {};
}

export default function Intro5Scenario() {
  const rawRun = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(LS_KEY),
    () => null,
  );
  const [local, setLocal] = useState<Intro5ScenarioState | null>(null);
  const state = local ?? parseRun(rawRun);

  function setState(next: Intro5ScenarioState) {
    setLocal(next);
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* the run simply doesn't persist */
    }
  }

  function choose(pick: string) {
    setState(intro5ScenarioChoose(state, pick));
  }

  function restart() {
    setState(intro5ScenarioStart());
  }

  const card = state.card ? (
    <div className="labcard" role="status">
      {state.card.heading ? (
        <p>{renderInlineText(state.card.heading, "sc5-card-h")}</p>
      ) : null}
      <p>{renderInlineText(state.card.text, "sc5-card")}</p>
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
    <div className="labcard">
      <h4>{SCENARIO_TITLE}</h4>
      <p className="labnote">
        Scene → pause → decision → feedback → continue → teach-back. A wrong call replays from
        the decision point — the replay is the lesson.
      </p>
      <p className="labnote">
        This scenario&apos;s scene plays as a photographic sequence in the standard&apos;s
        form — the plates stand at the scene in their order, sequenced under the narration;
        the scene text, the calls, and the whys are the sequence&apos;s whole teaching.
        Captions, transcript, and a full text alternative are standard on every unit.
      </p>
      {state.replays > 0 && !state.done ? (
        <p className="labnote">Replays so far: {state.replays} — each one is the lesson working.</p>
      ) : null}

      {state.node === "scene" ? (
        <>
          <p>{renderInlineText(SCENE_TEXT, "sc5-scene")}</p>
          <ScenarioPlates plates={INTRO5_PLATES} />
          {card}
          <button type="button" className="gbtn" onClick={() => choose("continue")}>
            Continue to the first pause point
          </button>
        </>
      ) : null}

      {state.node === "pp1" ? (
        <>
          {card}
          <p>{renderInlineText(PP1_HEADING, "sc5-pp1-h")}</p>
          <p>{renderInlineText(PP1_QUESTION, "sc5-pp1-q")}</p>
          {decisionButtons(PP1_OPTIONS)}
        </>
      ) : null}

      {state.node === "pp2" ? (
        <>
          {card}
          <p>{renderInlineText(PP2_HEADING, "sc5-pp2-h")}</p>
          <p>{renderInlineText(PP2_QUESTION, "sc5-pp2-q")}</p>
          {decisionButtons(PP2_OPTIONS)}
        </>
      ) : null}

      {state.node === "debrief" && !state.done ? (
        <>
          {card}
          <p>{renderInlineText(DEBRIEF_TEACHBACK, "sc5-db-t")}</p>
          <button type="button" className="gbtn" onClick={() => choose("continue")}>
            Finish the scenario
          </button>
        </>
      ) : null}

      {state.done ? (
        <>
          <p>
            <strong>Debrief complete.</strong> Your decisions are re-walked above; the
            teach-back is waiting in your Study Notes (Stage 6) — explain, in your own
            words, the difference between the two closed valves this unit has shown you,
            while it is fresh.
          </p>
          <button type="button" className="gbtn ghost" onClick={restart}>
            Run it again
          </button>
        </>
      ) : null}
    </div>
  );
}
