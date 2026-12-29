"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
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

/* CX3d D1/D3: corrupt or blocked saved runs name themselves —
   neither collapses to a fresh run, and corrupt bytes are never
   overwritten without an explicit reset. */
function parseRun(raw: string | null): {
  state: ScenarioState;
  readState: "ok" | "corrupt" | "blocked";
} {
  if (raw === "\u0000blocked") return { state: scenarioStart(), readState: "blocked" };
  if (raw === null || raw === "") return { state: scenarioStart(), readState: "ok" };
  try {
    const parsed = JSON.parse(raw) as ScenarioState;
    if (parsed && typeof parsed.node === "string")
      return { state: parsed, readState: "ok" };
  } catch {
    /* falls to corrupt below */
  }
  return { state: scenarioStart(), readState: "corrupt" };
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
  const hydrated = useHydrated();
  const rawRun = useSyncExternalStore(
    subscribeNever,
    () => {
      try {
        return window.localStorage.getItem(LS_KEY);
      } catch {
        return "\u0000blocked";
      }
    },
    () => null,
  );
  const [local, setLocal] = useState<ScenarioState | null>(null);
  const [commitAttrs, setCommitAttrs] = useState<string[]>([]);
  const [commitText, setCommitText] = useState("");
  const parsedRun = parseRun(rawRun);
  const state = local ?? parsedRun.state;
  const readState = local ? "ok" : parsedRun.readState;
  const [announce, setAnnounce] = useState("");
  const [wrongAlert, setWrongAlert] = useState("");
  const [saveAlert, setSaveAlert] = useState("");
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const pendingFocus = useRef(false);

  /* CX3d D2: an advance that unmounts the clicked control lands
     focus on the feedback card (or the heading) — announce OR
     focus per event, never both. */
  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    (cardRef.current ?? headingRef.current)?.focus();
  }, [state]);

  function setState(next: ScenarioState): boolean {
    /* CX3d D1: autosave is a verified write (same key/shape);
       the run advances only when provably recorded. */
    const verdict = persistVerified(LS_KEY, JSON.stringify(next));
    if (verdict !== "VERIFIED_SAVED") {
      setSaveAlert(
        verdict === "UNKNOWN"
          ? "That step could not be verified as autosaved on this device, so whether it is recorded is uncertain. Reload this page to see where the saved run actually stands, then make the call again."
          : "That step was not autosaved on this device, so the saved run has not moved. Check this browser's storage settings, then make the call again.",
      );
      return false;
    }
    setSaveAlert("");
    setLocal(next);
    return true;
  }

  function choose(pick: string) {
    const next = scenarioChoose(state, pick);
    if (!setState(next)) return;
    setCommitAttrs([]);
    setCommitText("");
    if (next.replays > state.replays) {
      /* CX3d D2: wrong call in the error channel; the decision
         buttons stay mounted, so focus is not stranded. */
      setAnnounce("");
      setWrongAlert(
        "That call did not hold — the branch card below is the why, and the run replays from this decision point.",
      );
    } else {
      setWrongAlert("");
      setAnnounce(
        next.done
          ? "Debrief complete. The teach-back is waiting in your Study Notes."
          : "",
      );
      pendingFocus.current = true;
    }
  }

  function restart() {
    if (!setState(scenarioStart())) return;
    setCommitAttrs([]);
    setCommitText("");
    setWrongAlert("");
    setAnnounce("Scenario restarted. The saved run is back at the first scene.");
    pendingFocus.current = true;
  }

  function resetRun() {
    /* CX3d D1: explicit reset choice for a corrupt saved run. */
    if (!setState(scenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Saved run reset on this device. A fresh run is ready.");
    pendingFocus.current = true;
  }

  const card = state.card ? (
    <div className="labcard" ref={cardRef} tabIndex={-1}>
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
      <h4 ref={headingRef} tabIndex={-1}>Watch the Fire Develop — the interactive form</h4>
      <p className="labnote">
        Scene → pause → decision → feedback → continue → debrief with sources → teach-back. A
        wrong call replays from the decision point — the replay is the lesson.
      </p>
      {/* CX3d D2/D3: pre-existing status/alert regions; hydration,
          blocked and corrupt faces never wear a fresh run. */}
      <p className="sr-only" role="status">
        {announce ||
          (hydrated && readState === "ok" && state.done
            ? "Debrief complete. The teach-back is waiting in your Study Notes."
            : "")}
      </p>
      <p className="sr-only" role="alert">
        {wrongAlert}
      </p>
      <p role="alert" className="labnote">
        {saveAlert}
      </p>
      {!hydrated ? (
        <div aria-busy="true">
          <p>Loading your saved run from this device…</p>
        </div>
      ) : readState === "blocked" ? (
        <>
          <p>
            This browser would not let the scenario read its saved run, so your saved run was
            not touched and no fresh run is shown in its place. Check this
            browser&apos;s storage settings, then reload this page.
          </p>
          <button type="button" className="gbtn" onClick={() => window.location.reload()}>
            Reload this page
          </button>
        </>
      ) : readState === "corrupt" ? (
        <>
          <p>
            The saved run record on this device could not be read, so it has not been changed
            or overwritten. Resetting clears that record and starts a fresh run; nothing else
            on this device is touched.
          </p>
          <button type="button" className="gbtn" onClick={resetRun}>
            Reset this run and start fresh
          </button>
        </>
      ) : (
        <>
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
      </>
      )}
    </div>
  );
}
