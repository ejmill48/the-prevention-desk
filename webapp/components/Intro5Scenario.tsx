"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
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

/* CX3d D1/D3: corrupt or blocked saved runs name themselves —
   neither collapses to a fresh run, and corrupt bytes are never
   overwritten without an explicit reset. */
function parseRun(raw: string | null): {
  state: Intro5ScenarioState;
  readState: "ok" | "corrupt" | "blocked";
} {
  if (raw === "\u0000blocked") return { state: intro5ScenarioStart(), readState: "blocked" };
  if (raw === null || raw === "") return { state: intro5ScenarioStart(), readState: "ok" };
  try {
    const parsed = JSON.parse(raw) as Intro5ScenarioState;
    if (parsed && typeof parsed.node === "string")
      return { state: parsed, readState: "ok" };
  } catch {
    /* falls to corrupt below */
  }
  return { state: intro5ScenarioStart(), readState: "corrupt" };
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
  const [local, setLocal] = useState<Intro5ScenarioState | null>(null);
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

  function setState(next: Intro5ScenarioState): boolean {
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
    const next = intro5ScenarioChoose(state, pick);
    if (!setState(next)) return;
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
    if (!setState(intro5ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Scenario restarted. The saved run is back at the first scene.");
    pendingFocus.current = true;
  }

  function resetRun() {
    /* CX3d D1: explicit reset choice for a corrupt saved run. */
    if (!setState(intro5ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Saved run reset on this device. A fresh run is ready.");
    pendingFocus.current = true;
  }

  const card = state.card ? (
    <div className="labcard" ref={cardRef} tabIndex={-1}>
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
      <h4 ref={headingRef} tabIndex={-1}>{SCENARIO_TITLE}</h4>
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
      </>
      )}
    </div>
  );
}
