"use client";

import { useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { INTRO1_CLIP_FILMS } from "@/lib/intro-media";
import {
  CLIP_ATTRIBUTES,
  CLIP_CAPTIONS,
  CLIP_QUESTION,
  DEBRIEF_INTRO,
  DEBRIEF_LINES,
  DEBRIEF_TEACHBACK,
  PP1_HEADING,
  PP1_OPTIONS,
  PP1_QUESTION,
  PP2_HEADING,
  PP2_OPTIONS,
  PP2_QUESTION,
  SCENE1_TEXT,
  SCENE2_TEXT,
  scenarioChoose,
  scenarioStart,
  type ScenarioState,
} from "@/lib/intro1-scenario";

/**
 * WATCH THE FIRE DEVELOP — Stage 4's branching experience,
 * rendered from the pure graph in lib/intro1-scenario.ts
 * (Mayday's discipline: the component renders state; the
 * walker decides). The standard runs: scene → pause →
 * decision → feedback → continue → debrief with sources →
 * teach-back. A wrong call shows its branch and the learner
 * picks again at the same decision point — the replay is the
 * lesson.
 *
 * MEDIA: Scene 2's segments are filmed clips in the
 * standard's full form — seated Nov 14, 2026 (the three
 * generated smoke-motion clips, QA's physics read PASS;
 * custody files/brand/intro-films-2026-11-14/, seated
 * byte-identical under public/film/). Each clip plays at
 * its card below, carrying the rewrite's caption, the
 * commit, and the why — the player, the graph, and the
 * replay whole.
 *
 * The run is device-local (the lab pattern): autosaved here,
 * never a server attempt, never reported.
 */

const LS_KEY = "pd_intro1_scenario_v1";

function parseRun(raw: string | null): ScenarioState {
  try {
    const parsed = JSON.parse(raw ?? "") as ScenarioState;
    if (parsed && typeof parsed.node === "string") return parsed;
  } catch {
    /* a fresh run */
  }
  return scenarioStart();
}

/* The saved run is an outside system the render mirrors: read
   through useSyncExternalStore (empty on the server and
   through hydration), applied at the post-hydration re-render
   — the estate's T7 cure form. Own writes ride a local
   override and are recognized by content. */
function subscribeNever(): () => void {
  return () => {};
}

export default function Intro1Scenario() {
  const rawRun = useSyncExternalStore(
    subscribeNever,
    () => window.localStorage.getItem(LS_KEY),
    () => null,
  );
  const [local, setLocal] = useState<ScenarioState | null>(null);
  const [commitAttrs, setCommitAttrs] = useState<string[]>([]);
  const [commitText, setCommitText] = useState("");
  const state = local ?? parseRun(rawRun);

  function setState(next: ScenarioState) {
    setLocal(next);
    try {
      window.localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {
      /* the run simply doesn't persist */
    }
  }

  function choose(pick: string) {
    setState(scenarioChoose(state, pick));
    setCommitAttrs([]);
    setCommitText("");
  }

  function restart() {
    setState(scenarioStart());
    setCommitAttrs([]);
    setCommitText("");
  }

  const card = state.card ? (
    <div className="labcard" role="status">
      {state.card.heading ? (
        <p>{renderInlineText(state.card.heading, "sc-card-h")}</p>
      ) : null}
      <p>{renderInlineText(state.card.text, "sc-card")}</p>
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
      <h4>Watch the Fire Develop — the interactive form</h4>
      <p className="labnote">
        Scene → pause → decision → feedback → continue → debrief with sources → teach-back. A
        wrong call replays from the decision point — the replay is the lesson.
      </p>
      {state.replays > 0 && !state.done ? (
        <p className="labnote">Replays so far: {state.replays} — each one is the lesson working.</p>
      ) : null}

      {state.node === "scene1" ? (
        <>
          <p>{renderInlineText(SCENE1_TEXT, "sc1")}</p>
          {card}
          <button type="button" className="gbtn" onClick={() => choose("continue")}>
            At the door — continue
          </button>
        </>
      ) : null}

      {state.node === "pp1" ? (
        <>
          {card}
          <p>{renderInlineText(PP1_HEADING, "pp1-h")}</p>
          <p>{renderInlineText(PP1_QUESTION, "pp1-q")}</p>
          {decisionButtons(PP1_OPTIONS)}
        </>
      ) : null}

      {state.node === "pp2" ? (
        <>
          {card}
          <p>{renderInlineText(PP2_HEADING, "pp2-h")}</p>
          <p>{renderInlineText(PP2_QUESTION, "pp2-q")}</p>
          {decisionButtons(PP2_OPTIONS)}
        </>
      ) : null}

      {state.node === "scene2" ? (
        <>
          {card}
          <p>{renderInlineText(SCENE2_TEXT, "sc2")}</p>
          <p className="labnote">
            These segments are filmed clips in the standard&apos;s full form — each one plays
            at its card below. Watch it, then commit your read before the why opens. Captions,
            transcript, playback speed, and a full text alternative are standard on every unit.
          </p>
          <button type="button" className="gbtn" onClick={() => choose("continue")}>
            Roll the clips
          </button>
        </>
      ) : null}

      {state.node === "clip1" || state.node === "clip2" || state.node === "clip3" ? (
        <>
          {card}
          <div className="labcard i1-clip">
            <p>
              <strong>{CLIP_CAPTIONS[state.node]}</strong>
            </p>
            <video
              controls
              playsInline
              preload="metadata"
              aria-label={CLIP_CAPTIONS[state.node]}
              src={INTRO1_CLIP_FILMS[state.node]}
              style={{ width: "100%", display: "block", borderRadius: 8 }}
            >
              Your browser does not support the video element.
            </video>
          </div>
          <p>{renderInlineText(CLIP_QUESTION, `clip-q-${state.node}`)}</p>
          <p className="labnote">Commit first — the why opens after. Which instruments did you read?</p>
          <div className="labchips" role="group" aria-label="The smoke's instruments">
            {CLIP_ATTRIBUTES.map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={commitAttrs.includes(a)}
                className={commitAttrs.includes(a) ? "optbtn picked" : "optbtn"}
                onClick={() =>
                  setCommitAttrs((prev) =>
                    prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a],
                  )
                }
              >
                {a}
              </button>
            ))}
          </div>
          <textarea
            className="i1-notearea"
            rows={3}
            value={commitText}
            onChange={(e) => setCommitText(e.target.value)}
            aria-label="Your read of the smoke, in your own words"
            placeholder="Your read, in your own words — doing what, working how hard, what changed, what you can't tell."
          />
          <div className="fc-actions">
            <button
              type="button"
              className="gbtn"
              disabled={commitText.trim() === ""}
              onClick={() => choose("commit")}
            >
              Commit — open the why
            </button>
          </div>
        </>
      ) : null}

      {state.node === "debrief" && !state.done ? (
        <>
          {card}
          <p>{renderInlineText(DEBRIEF_INTRO, "db-i")}</p>
          <ul className="i1-list">
            {DEBRIEF_LINES.map((line, i) => (
              <li key={i}>{renderInlineText(line, `db-${i}`)}</li>
            ))}
          </ul>
          <p>{renderInlineText(DEBRIEF_TEACHBACK, "db-t")}</p>
          <button type="button" className="gbtn" onClick={() => choose("done")}>
            Finish the scenario
          </button>
        </>
      ) : null}

      {state.done ? (
        <>
          <p>
            <strong>Debrief complete.</strong> Your decisions are re-walked above; the teach-back
            is waiting in your Study Notes (Stage 6) — explain the door decision in your own
            words, while it is fresh.
          </p>
          <button type="button" className="gbtn ghost" onClick={restart}>
            Run it again
          </button>
        </>
      ) : null}
    </div>
  );
}
