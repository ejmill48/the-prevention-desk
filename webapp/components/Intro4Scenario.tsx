"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
import { INTRO4_PLATES } from "@/lib/intro-media";
import ScenarioPlates from "./ScenarioPlates";
import {
  DEBRIEF_INTRO,
  DEBRIEF_TEACHBACK,
  NAV_BOOKS,
  NAV_EXERCISE_INTRO,
  NAV_EXERCISE_ROWS,
  NAV_EXERCISE_TITLE,
  NAV_EXERCISE_WHY,
  PP1_HEADING,
  PP1_OPTIONS,
  PP1_QUESTION,
  PP2_HEADING,
  PP2_OPTIONS,
  PP2_QUESTION,
  SCENARIO_TITLE,
  SCENE_TEXT,
  intro4ScenarioChoose,
  intro4ScenarioStart,
  navSetIsCorrect,
  type Intro4ScenarioState,
} from "@/lib/intro4-scenario";

/**
 * THE TWELVE-MONTH CLOCK — Stage 4's branching experience,
 * rendered from the pure graph in lib/intro4-scenario.ts
 * (Intro 1's scenario form, Intros 2 + 3's later instances:
 * the component renders state; the walker decides). The
 * standard runs: scene → pause → decision → feedback →
 * continue → debrief with sources → teach-back. A wrong call
 * shows its branch card and the learner picks again at the
 * same decision point — the replay is the lesson. Below the
 * scenario, FIND IT IN THE SET deals Stage 3's reference set
 * as a navigation problem (its questions, books, and whys
 * are the lib's own, read off the printed set).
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

const LS_KEY = "pd_intro4_scenario_v1";

/* CX3d D1/D3: corrupt or blocked saved runs name themselves —
   neither collapses to a fresh run, and corrupt bytes are never
   overwritten without an explicit reset. */
function parseRun(raw: string | null): {
  state: Intro4ScenarioState;
  readState: "ok" | "corrupt" | "blocked";
} {
  if (raw === "\u0000blocked") return { state: intro4ScenarioStart(), readState: "blocked" };
  if (raw === null || raw === "") return { state: intro4ScenarioStart(), readState: "ok" };
  try {
    const parsed = JSON.parse(raw) as Intro4ScenarioState;
    if (parsed && typeof parsed.node === "string")
      return { state: parsed, readState: "ok" };
  } catch {
    /* falls to corrupt below */
  }
  return { state: intro4ScenarioStart(), readState: "corrupt" };
}

/* The saved run is an outside system the render mirrors: read
   through useSyncExternalStore (empty on the server and
   through hydration), applied at the post-hydration re-render
   — the estate's T7 cure form. Own writes ride a local
   override and are recognized by content. */
function subscribeNever(): () => void {
  return () => {};
}

export default function Intro4Scenario() {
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
  const [local, setLocal] = useState<Intro4ScenarioState | null>(null);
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

  function setState(next: Intro4ScenarioState): boolean {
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
    const next = intro4ScenarioChoose(state, pick);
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
    if (!setState(intro4ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Scenario restarted. The saved run is back at the first scene.");
    pendingFocus.current = true;
  }

  function resetRun() {
    /* CX3d D1: explicit reset choice for a corrupt saved run. */
    if (!setState(intro4ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Saved run reset on this device. A fresh run is ready.");
    pendingFocus.current = true;
  }

  const card = state.card ? (
    <div className="labcard" ref={cardRef} tabIndex={-1}>
      {state.card.heading ? (
        <p>{renderInlineText(state.card.heading, "sc4-card-h")}</p>
      ) : null}
      <p>{renderInlineText(state.card.text, "sc4-card")}</p>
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
        <h4 ref={headingRef} tabIndex={-1}>{SCENARIO_TITLE}</h4>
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
            <p>{renderInlineText(SCENE_TEXT, "sc4-scene")}</p>
            <ScenarioPlates plates={INTRO4_PLATES} />
            {card}
            <button type="button" className="gbtn" onClick={() => choose("continue")}>
              Continue to the first pause point
            </button>
          </>
        ) : null}

        {state.node === "pp1" ? (
          <>
            {card}
            <p>{renderInlineText(PP1_HEADING, "sc4-pp1-h")}</p>
            <p>{renderInlineText(PP1_QUESTION, "sc4-pp1-q")}</p>
            {decisionButtons(PP1_OPTIONS)}
          </>
        ) : null}

        {state.node === "pp2" ? (
          <>
            {card}
            <p>{renderInlineText(PP2_HEADING, "sc4-pp2-h")}</p>
            <p>{renderInlineText(PP2_QUESTION, "sc4-pp2-q")}</p>
            {decisionButtons(PP2_OPTIONS)}
          </>
        ) : null}

        {state.node === "debrief" && !state.done ? (
          <>
            {card}
            <p>{renderInlineText(DEBRIEF_INTRO, "sc4-db-i")}</p>
            <p>{renderInlineText(DEBRIEF_TEACHBACK, "sc4-db-t")}</p>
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
              why the practicum is planned from application day and not after the exam, while
              it is fresh.
            </p>
            <button type="button" className="gbtn ghost" onClick={restart}>
              Run it again
            </button>
          </>
        ) : null}
        </>
        )}
      </div>
      <FindItInTheSet />
    </>
  );
}

/* Find It in the Set — Stage 4's second exercise ---------------------- */

function FindItInTheSet() {
  /** Per-question state: the books picked so far. A row closes
   *  when the picked set is exactly the owning set — the lib
   *  grades the set, the why opens in place. */
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  /* CX3d D2: pre-existing status/alert; incomplete set in the
     error channel, found rows focus their feedback. */
  const [announce, setAnnounce] = useState("");
  const [alert, setAlert] = useState("");

  return (
    <div className="labcard">
      <h4>{NAV_EXERCISE_TITLE}</h4>
      <p className="sr-only" role="status">
        {announce}
      </p>
      <p className="sr-only" role="alert">
        {alert}
      </p>
      <p>{renderInlineText(NAV_EXERCISE_INTRO, "nav-intro")}</p>
      <p>
        <strong>Pick the book — or books — that own each:</strong>
      </p>
      <div className="i1-stack">
        {NAV_EXERCISE_ROWS.map((row, ri) => {
          const rowPicked = picked[row.id] ?? [];
          const routed = navSetIsCorrect(row, rowPicked);
          return (
            <div key={row.id} className="labcard">
              <p>
                <strong>{renderInlineText(row.question, `nav-q-${row.id}`)}</strong>
              </p>
              <div className="labchips">
                {NAV_BOOKS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={rowPicked.includes(b.id) ? "optbtn picked" : "optbtn"}
                    disabled={routed}
                    onClick={() => {
                      const next = rowPicked.includes(b.id)
                        ? rowPicked.filter((x) => x !== b.id)
                        : [...rowPicked, b.id];
                      setPicked((prev) => ({ ...prev, [row.id]: next }));
                      if (navSetIsCorrect(row, next)) {
                        setAlert("");
                        setAnnounce("");
                        requestAnimationFrame(() =>
                          document.getElementById(`nav-feedback-${ri}`)?.focus(),
                        );
                      } else if (next.length > 0) {
                        setAnnounce("");
                        setAlert(
                          "Not the whole set yet — the set is closed, and each question divides exactly as the table prints it.",
                        );
                      } else {
                        setAlert("");
                        setAnnounce("Picks cleared for this row.");
                      }
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              {rowPicked.length > 0 ? (
                <p className="labnote" id={`nav-feedback-${ri}`} tabIndex={-1}>
                  {routed ? `Found. ${row.why}` : "Not the whole set yet — the set is closed, and each question's labor divides exactly as Stage 3's table prints it."}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="labnote">{NAV_EXERCISE_WHY}</p>
    </div>
  );
}
