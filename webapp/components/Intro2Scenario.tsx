"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { persistVerified } from "@/lib/device-stores";
import { useHydrated } from "@/lib/use-hydrated";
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

/* CX3d D1/D3: corrupt or blocked saved runs name themselves —
   neither collapses to a fresh run, and corrupt bytes are never
   overwritten without an explicit reset. */
function parseRun(raw: string | null): {
  state: Intro2ScenarioState;
  readState: "ok" | "corrupt" | "blocked";
} {
  if (raw === "\u0000blocked") return { state: intro2ScenarioStart(), readState: "blocked" };
  if (raw === null || raw === "") return { state: intro2ScenarioStart(), readState: "ok" };
  try {
    const parsed = JSON.parse(raw) as Intro2ScenarioState;
    if (parsed && typeof parsed.node === "string")
      return { state: parsed, readState: "ok" };
  } catch {
    /* falls to corrupt below */
  }
  return { state: intro2ScenarioStart(), readState: "corrupt" };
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
  const [local, setLocal] = useState<Intro2ScenarioState | null>(null);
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

  function setState(next: Intro2ScenarioState): boolean {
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
    const next = intro2ScenarioChoose(state, pick);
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
    if (!setState(intro2ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Scenario restarted. The saved run is back at the first scene.");
    pendingFocus.current = true;
  }

  function resetRun() {
    /* CX3d D1: explicit reset choice for a corrupt saved run. */
    if (!setState(intro2ScenarioStart())) return;
    setWrongAlert("");
    setAnnounce("Saved run reset on this device. A fresh run is ready.");
    pendingFocus.current = true;
  }

  const card = state.card ? (
    <div className="labcard" ref={cardRef} tabIndex={-1}>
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
        </>
        )}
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
  /* CX3d D2: pre-existing status/alert; wrong plans in the error
     channel, served rows focus their feedback (buttons disable). */
  const [announce, setAnnounce] = useState("");
  const [alert, setAlert] = useState("");

  return (
    <div className="labcard">
      <h4>Read the Bench</h4>
      <p className="sr-only" role="status">
        {announce}
      </p>
      <p className="sr-only" role="alert">
        {alert}
      </p>
      <p>{renderInlineText(BENCH_EXERCISE_INTRO, "bench-intro")}</p>
      <p>{renderInlineText(BENCH_EXERCISE_QUESTION, "bench-q")}</p>
      <div className="i1-stack">
        {BENCH_EXERCISE_ROWS.map((row, ri) => {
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
                        setAlert("");
                        setAnnounce("");
                        requestAnimationFrame(() =>
                          document.getElementById(`bench-feedback-${ri}`)?.focus(),
                        );
                      } else {
                        setAnnounce("");
                        setAlert(
                          `Not that plan — the ${PLAN_LABELS[plan]} plan does not serve ${row.jpr}.`,
                        );
                      }
                    }}
                  >
                    {PLAN_LABELS[plan]}
                  </button>
                ))}
              </div>
              {rowTried.length > 0 ? (
                <p className="labnote" id={`bench-feedback-${ri}`} tabIndex={-1}>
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
              onClick={() => {
                setCapstone(row.jpr);
                if (row.jpr === BENCH_EXERCISE_CAPSTONE_JPR) {
                  setAlert("");
                  setAnnounce("");
                  requestAnimationFrame(() =>
                    document.getElementById("bench-capstone-feedback")?.focus(),
                  );
                } else {
                  setAnnounce("");
                  setAlert(
                    `Not that one — the Academy serves ${row.jpr}. The plan leaves a different JPR unserved entirely.`,
                  );
                }
              }}
          >
            {row.jpr}
          </button>
        ))}
      </div>
      {capstone !== null ? (
        <p className="labnote" id="bench-capstone-feedback" tabIndex={-1}>
          {capstone === BENCH_EXERCISE_CAPSTONE_JPR
            ? `That is the one — ${BENCH_EXERCISE_CAPSTONE_JPR}. ${BENCH_EXERCISE_WHY}`
            : `Not that one — the Academy serves ${capstone} (see its row above). The plan leaves a different JPR unserved entirely.`}
        </p>
      ) : null}
    </div>
  );
}
