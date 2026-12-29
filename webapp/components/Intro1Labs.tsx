"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { displayPermutation } from "@/lib/option-permutation";
import { onRadioGroupKeyDown } from "@/lib/radio-group-keys";
import {
  FLOW_CHALLENGES,
  FLOW_FIX_OPTIONS,
  FUEL_FIELDS,
  FUEL_PHASES,
  HEAT_LAB_FIELDS,
  flowOutcome,
  fuelRunState,
  heatLabState,
  type FlowState,
  type LabOptionSet,
  type RoomClock,
} from "@/lib/intro1-labs";

/**
 * INTRO 1's hands-on forms — the Heat Transfer Lab (B1), the
 * Changing Fire Environment (B4), and Follow the Flow (Stage 4,
 * B3). The estate's lab discipline, whole: discrete authored
 * controls (no sliders exist in this tree), a pure truth model
 * deriving every outcome (lib/intro1-labs.ts), and every outcome
 * naming its why in the lesson's own words. Nothing here is
 * scored and nothing leaves the device — these are the lessons
 * with the learner's hands on them.
 */

function RadioField({
  field,
  value,
  onPick,
}: {
  field: LabOptionSet;
  value: number;
  onPick: (idx: number) => void;
}) {
  return (
    <fieldset className="i1-field">
      <legend className="labnote">{field.label}</legend>
      <div className="labchips" role="radiogroup" aria-label={field.label} onKeyDown={onRadioGroupKeyDown}>
        {displayPermutation(`intro1-lab:${field.id}`, field.options.length).map((i) => (
          <button
            key={field.options[i]}
            type="button"
            role="radio"
            aria-checked={value === i}
            tabIndex={value === i ? 0 : -1}
            className={value === i ? "optbtn picked" : "optbtn"}
            onClick={() => onPick(i)}
          >
            {field.options[i]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function usePicks(fields: LabOptionSet[]) {
  const [picks, setPicks] = useState<Record<string, number>>(() =>
    Object.fromEntries(fields.map((f) => [f.id, 0])),
  );
  return {
    picks,
    field: (f: LabOptionSet) => (
      <RadioField
        key={f.id}
        field={f}
        value={picks[f.id] ?? 0}
        onPick={(idx) => setPicks((p) => ({ ...p, [f.id]: idx }))}
      />
    ),
  };
}

/* The Heat Transfer Lab -------------------------------------------------- */

export function HeatTransferLab() {
  const { picks, field } = usePicks(HEAT_LAB_FIELDS);
  const state = heatLabState(picks);
  return (
    <div className="labcard">
      <h4>Experience — the Heat Transfer Lab</h4>
      {HEAT_LAB_FIELDS.map(field)}
      <p>
        <strong>First to the target: {state.first}.</strong>
      </p>
      <ol className="i1-list">
        {state.order.map((row) => (
          <li key={row.transfer}>
            <strong>{row.transfer}</strong> — {row.state}{" "}
            <span className="labnote">({row.why})</span>
          </li>
        ))}
      </ol>
      <p className="labnote">{state.layer}</p>
    </div>
  );
}

/* The Changing Fire Environment ------------------------------------------- */

/**
 * One room's relative clock: the five development phases as
 * segments, each filling as the run passes through it, the phase
 * the room stands in named in strong. Relative position only —
 * no axis, no numbers, no timeline.
 */
function ClockStrip({ clock }: { clock: RoomClock }) {
  return (
    <div style={{ margin: "0.35rem 0" }}>
      <div style={{ display: "flex", gap: 3 }} aria-hidden="true">
        {FUEL_PHASES.map((phase, i) => {
          const fill = Math.max(0, Math.min(1, clock.position - i));
          return (
            <div
              key={phase}
              style={{
                flex: 1,
                height: 8,
                border: "1px solid currentColor",
                borderRadius: 2,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: "100%",
                  background: "currentColor",
                  opacity: 0.55,
                }}
              />
            </div>
          );
        })}
      </div>
      <p className="labnote" style={{ marginTop: 4 }}>
        {FUEL_PHASES.map((phase, i) => (
          <span key={phase}>
            {i > 0 ? " · " : ""}
            {i === clock.phaseIndex ? <strong>{phase}</strong> : phase}
          </span>
        ))}
      </p>
    </div>
  );
}

export function ChangingFireEnvironment() {
  const { picks, field } = usePicks(FUEL_FIELDS);
  const run = fuelRunState(picks);
  return (
    <div className="labcard">
      <h4>Experience — the Changing Fire Environment</h4>
      <p className="labnote">
        The same room, furnished two ways, run side by side on the tested comparison. Set the
        real-room variables and read what they can — and cannot — move.
      </p>
      {FUEL_FIELDS.map(field)}
      <div className="i1-twocol">
        <div>
          <h5>Furnished in 1980</h5>
          <p>{run.legacy}</p>
          <ClockStrip clock={run.clock.legacy} />
          <p className="labnote">{run.clock.legacy.read}</p>
        </div>
        <div>
          <h5>Furnished today</h5>
          <p>{run.modern}</p>
          <ClockStrip clock={run.clock.modern} />
          <p className="labnote">{run.clock.modern.read}</p>
        </div>
      </div>
      <p>{run.direction}</p>
      <div className="i1-twocol">
        <div>
          <h5>What can be concluded</h5>
          <ul className="i1-list">
            {run.canConclude.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h5>What cannot</h5>
          <ul className="i1-list">
            {run.cannotConclude.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* Follow the Flow ------------------------------------------------------------ */

function OpeningToggle({
  label,
  open,
  disabled,
  onFlip,
}: {
  label: string;
  open: boolean;
  disabled?: boolean;
  onFlip: () => void;
}) {
  return (
    <button
      type="button"
      className={open ? "optbtn picked" : "optbtn"}
      aria-pressed={open}
      disabled={disabled}
      onClick={onFlip}
    >
      {label}: {open ? "open" : "closed"}
    </button>
  );
}

/* The stream pulse below is SMIL (<animateMotion>), which the global
   CSS prefers-reduced-motion kill switch cannot reach — CSS governs
   CSS animation only. The pulse is therefore gated in the component
   (Inc269, the residual named by the SMIL census): the media query is
   read as an external store, the server snapshot reports reduced so
   no pulse is server-rendered or first-painted, and the pulse mounts
   after hydration only when motion is allowed. A live OS-level toggle
   is honoured through the query's change event. The drawn band,
   arrowheads, and every outcome stand unchanged either way — only
   the travelling pulse is withheld. */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
function readReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export function FollowTheFlow() {
  /* Paint-server ids are per-instance (Inc268): static ids duplicate
     when the lab renders more than once on a page, and url(#…)
     resolves to the first match in the document. */
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    readReducedMotion,
    () => true,
  );
  const [idx, setIdx] = useState(0);
  const [state, setState] = useState<FlowState>(FLOW_CHALLENGES[0].initial);
  const [verdict, setVerdict] = useState<null | { pass: boolean; text: string }>(null);
  const [fixPick, setFixPick] = useState<string | null>(null);
  const challenge = FLOW_CHALLENGES[idx];
  const outcome = flowOutcome(state);

  /* The drawn stream — CD's grain ruling (the schematic instrument,
     Nov 14, 2026). Presentation only: every path and state below is
     derived from the model's own state + outcome; flowOutcome and
     the geometry of record (front door · hallway · fire room · its
     window · its roof) stand untouched. The band runs in low at the
     front door, along the hallway, through the fire-room door, and
     out high at whichever exhausts the state opens. */
  const anyExhaust = state.windowOpen || state.roofOpen;
  const trunkIn = "M 112 318 L 322 318 L 370 277 L 428 232 L 460 196";
  const intakeOnlyPath = "M 112 318 L 322 318 L 370 277 L 434 226";
  const windowLeg = "M 460 196 L 508 174 L 556 174";
  const roofLeg = "M 460 196 L 469 150 L 469 102";
  const roomFeedWindow = "M 524 192 L 478 222 L 464 190";
  const windowLegHigh = "M 464 190 L 508 160 L 556 160";
  const roofLegRoom = "M 464 190 L 469 150 L 469 102";
  const roofOnlyPath = "M 452 252 L 464 196 L 469 150 L 469 102";
  const chip = outcome.hallwayInPath
    ? { text: "HALLWAY IN THE PATH", w: 196, tone: "hot" as const }
    : state.doorOpen
      ? { text: "INTAKE LEG — NO EXHAUST YET", w: 232, tone: "cool" as const }
      : anyExhaust
        ? { text: "HALLWAY OUTSIDE THE PATH", w: 212, tone: "muted" as const }
        : { text: "SEALED — NO PATH FORMS", w: 196, tone: "muted" as const };

  function start(i: number) {
    setIdx(i);
    setState(FLOW_CHALLENGES[i].initial);
    setVerdict(null);
    setFixPick(null);
  }

  function check() {
    if (challenge.mode === "one-change") {
      const fix = FLOW_FIX_OPTIONS.find((f) => f.id === fixPick);
      setVerdict({
        pass: fix?.fixes === true,
        text: fix?.fixes === true ? challenge.passWhy : challenge.failWhy,
      });
      return;
    }
    const pass = challenge.passes ? challenge.passes(state) : false;
    setVerdict({ pass, text: pass ? challenge.passWhy : challenge.failWhy });
  }

  return (
    <div className="labcard">
      <h4>Follow the Flow — the interactive form</h4>
      <p className="labnote">
        One drawn compartment: door · window · roof, the openings under your own hand. Three
        challenges; every outcome is derived from B3&apos;s model — intake low, exhaust high,
        everything between in the stream — and names the why.
      </p>
      <div className="labchips" role="tablist" aria-label="Flow challenges">
        {FLOW_CHALLENGES.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={idx === i}
            className={idx === i ? "optbtn picked" : "optbtn"}
            onClick={() => start(i)}
          >
            Challenge {i + 1}
          </button>
        ))}
      </div>
      <h5>{challenge.title}</h5>
      <p>{renderInlineText(challenge.setup, `flow-setup-${challenge.id}`)}</p>

      {challenge.mode === "one-change" ? (
        <div className="i1-stack">
          <p className="labnote">
            The set state: front door open · roof open over the fire room · the line uncharged in
            the hall. {outcome.verdict}
          </p>
          <div className="labchips" role="radiogroup" aria-label="The one change" onKeyDown={onRadioGroupKeyDown}>
            {FLOW_FIX_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={fixPick === f.id}
                tabIndex={fixPick === f.id || (fixPick === null && f === FLOW_FIX_OPTIONS[0]) ? 0 : -1}
                className={fixPick === f.id ? "optbtn picked" : "optbtn"}
                onClick={() => setFixPick(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <svg className="i1-draw" viewBox="0 0 680 430" role="img" aria-label="The flow-path compartment: hallway, fire room, and its openings">
            <defs>
              <linearGradient id={`ffGradTrunk-${uid}`} gradientUnits="userSpaceOnUse" x1={112} y1={318} x2={470} y2={318}>
                <stop offset="0" stopColor="#3fe3ff" />
                <stop offset="0.5" stopColor="#a9c6cf" />
                <stop offset="0.78" stopColor="#ffb03a" />
                <stop offset="1" stopColor="#ff7a2f" />
              </linearGradient>
              <linearGradient id={`ffGradTrunkCool-${uid}`} gradientUnits="userSpaceOnUse" x1={112} y1={318} x2={434} y2={318}>
                <stop offset="0" stopColor="#3fe3ff" />
                <stop offset="0.55" stopColor="#a9c6cf" />
                <stop offset="1" stopColor="#ffd9a0" />
              </linearGradient>
              <linearGradient id={`ffGradExhX-${uid}`} gradientUnits="userSpaceOnUse" x1={460} y1={0} x2={556} y2={0}>
                <stop offset="0" stopColor="#ffb03a" />
                <stop offset="1" stopColor="#ff4526" />
              </linearGradient>
              <linearGradient id={`ffGradExhY-${uid}`} gradientUnits="userSpaceOnUse" x1={0} y1={196} x2={0} y2={102}>
                <stop offset="0" stopColor="#ffb03a" />
                <stop offset="1" stopColor="#ff4526" />
              </linearGradient>
              <linearGradient id={`ffGradFeed-${uid}`} gradientUnits="userSpaceOnUse" x1={524} y1={0} x2={460} y2={0}>
                <stop offset="0" stopColor="#a9c6cf" />
                <stop offset="1" stopColor="#ffb03a" />
              </linearGradient>
              <marker id={`ffArrowHot-${uid}`} markerUnits="userSpaceOnUse" markerWidth={17} markerHeight={17} refX={11} refY={8.5} orient="auto">
                <path d="M 1 1 L 16 8.5 L 1 16 z" fill="#ff4526" />
              </marker>
              <marker id={`ffArrowAmber-${uid}`} markerUnits="userSpaceOnUse" markerWidth={17} markerHeight={17} refX={11} refY={8.5} orient="auto">
                <path d="M 1 1 L 16 8.5 L 1 16 z" fill="#ffb03a" />
              </marker>
            </defs>

            {/* the instrument field — deep slate, cream line work */}
            <rect x={0} y={0} width={680} height={430} rx={10} fill="#15222d" />
            {/* room washes: the fire room runs warm; a hallway the stream
                owns tints with the stream — off-path rooms stay neutral */}
            <rect x={370} y={120} width={170} height={240} fill="#ff8c3a" opacity={0.06} />
            {outcome.hallwayInPath ? (
              <rect x={160} y={120} width={210} height={240} fill="#ff6a3d" opacity={0.07} />
            ) : state.doorOpen ? (
              <rect x={160} y={120} width={210} height={240} fill="#3fe3ff" opacity={0.05} />
            ) : null}

            {/* THE STREAM — one continuous band, drawn under the walls so
                the wall segments bound it at the openings it passes */}
            {state.doorOpen ? (
              <>
                <path
                  d={anyExhaust ? trunkIn : intakeOnlyPath}
                  fill="none"
                  stroke={anyExhaust ? `url(#ffGradTrunk-${uid})` : `url(#ffGradTrunkCool-${uid})`}
                  strokeWidth={17}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  markerEnd={anyExhaust ? undefined : `url(#ffArrowAmber-${uid})`}
                />
                {state.windowOpen ? (
                  <path d={windowLeg} fill="none" stroke={`url(#ffGradExhX-${uid})`} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#ffArrowHot-${uid})`} />
                ) : null}
                {state.roofOpen ? (
                  <path d={roofLeg} fill="none" stroke={`url(#ffGradExhY-${uid})`} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#ffArrowHot-${uid})`} />
                ) : null}
              </>
            ) : anyExhaust ? (
              <>
                {state.windowOpen ? (
                  <>
                    <path d={roomFeedWindow} fill="none" stroke={`url(#ffGradFeed-${uid})`} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={windowLegHigh} fill="none" stroke={`url(#ffGradExhX-${uid})`} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#ffArrowHot-${uid})`} />
                  </>
                ) : null}
                {state.roofOpen ? (
                  <path
                    d={state.windowOpen ? roofLegRoom : roofOnlyPath}
                    fill="none"
                    stroke={`url(#ffGradExhY-${uid})`}
                    strokeWidth={15}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd={`url(#ffArrowHot-${uid})`}
                  />
                ) : null}
              </>
            ) : null}

            {/* walls at instrument weight — openings are true gaps; a
                closed opening draws its leaf/panel at half strength */}
            <g stroke="#f2ecdd" strokeWidth={8} strokeLinecap="square">
              <line x1={160} y1={120} x2={438} y2={120} />
              <line x1={500} y1={120} x2={540} y2={120} />
              <line x1={540} y1={120} x2={540} y2={146} />
              <line x1={540} y1={202} x2={540} y2={360} />
              <line x1={540} y1={360} x2={160} y2={360} />
              <line x1={160} y1={360} x2={160} y2={348} />
              <line x1={160} y1={282} x2={160} y2={120} />
              <line x1={370} y1={120} x2={370} y2={252} />
              <line x1={370} y1={302} x2={370} y2={360} />
            </g>
            <g stroke="#f2ecdd" strokeWidth={7} opacity={0.45}>
              {state.doorOpen ? null : <line x1={160} y1={282} x2={160} y2={348} />}
              {state.windowOpen ? null : <line x1={540} y1={146} x2={540} y2={202} />}
              {state.roofOpen ? null : <line x1={438} y1={120} x2={500} y2={120} />}
            </g>
            {state.doorOpen ? (
              <line x1={160} y1={282} x2={203} y2={304} stroke="#f2ecdd" strokeWidth={6} opacity={0.9} />
            ) : (
              <circle cx={168} cy={315} r={3.5} fill="#f2ecdd" opacity={0.6} />
            )}

            {/* the stream in motion — a pulse of light riding the band;
                withheld whole under prefers-reduced-motion (Inc269) */}
            {state.doorOpen && anyExhaust && state.windowOpen && !reducedMotion ? (
              <>
                <circle r={11} fill="#ffffff" opacity={0.22}>
                  <animateMotion dur="3.4s" repeatCount="indefinite" path={`${trunkIn} L 508 174 L 556 174`} />
                </circle>
                <circle r={6} fill="#ffffff" opacity={0.9}>
                  <animateMotion dur="3.4s" repeatCount="indefinite" path={`${trunkIn} L 508 174 L 556 174`} />
                </circle>
              </>
            ) : null}
            {state.doorOpen && anyExhaust && state.roofOpen && !reducedMotion ? (
              <>
                <circle r={11} fill="#ffffff" opacity={0.22}>
                  <animateMotion dur="3.4s" begin={state.windowOpen ? "-1.7s" : "0s"} repeatCount="indefinite" path={`${trunkIn} L 469 150 L 469 102`} />
                </circle>
                <circle r={6} fill="#ffffff" opacity={0.9}>
                  <animateMotion dur="3.4s" begin={state.windowOpen ? "-1.7s" : "0s"} repeatCount="indefinite" path={`${trunkIn} L 469 150 L 469 102`} />
                </circle>
              </>
            ) : null}
            {state.doorOpen && !anyExhaust && !reducedMotion ? (
              <circle r={6} fill="#ffffff" opacity={0.9}>
                <animateMotion dur="3.4s" repeatCount="indefinite" path={intakeOnlyPath} />
              </circle>
            ) : null}
            {!state.doorOpen && anyExhaust && state.windowOpen && !reducedMotion ? (
              <circle r={6} fill="#ffffff" opacity={0.9}>
                <animateMotion dur="3.4s" repeatCount="indefinite" path={`${roomFeedWindow} L 508 160 L 556 160`} />
              </circle>
            ) : null}
            {!state.doorOpen && anyExhaust && state.roofOpen && !reducedMotion ? (
              <circle r={6} fill="#ffffff" opacity={0.9}>
                <animateMotion
                  dur="3.4s"
                  begin={state.windowOpen ? "-1.7s" : "0s"}
                  repeatCount="indefinite"
                  path={state.windowOpen ? `${roomFeedWindow} L 469 150 L 469 102` : roofOnlyPath}
                />
              </circle>
            ) : null}

            {/* room names + the hallway's drawn state */}
            <text x={176} y={148} fill="#f2ecdd" opacity={0.62} fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={13} letterSpacing={2}>
              HALLWAY — THE CREW
            </text>
            <text x={386} y={148} fill="#f2ecdd" opacity={0.62} fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={13} letterSpacing={2}>
              FIRE ROOM
            </text>
            <text x={358} y={240} textAnchor="end" fill="#f2ecdd" opacity={0.5} fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={700} fontSize={11.5} letterSpacing={1.5}>
              FIRE-ROOM DOOR
            </text>
            <g>
              <rect
                x={265 - chip.w / 2}
                y={196}
                width={chip.w}
                height={30}
                rx={6}
                fill={chip.tone === "hot" ? "#ff6a3d" : "none"}
                stroke={chip.tone === "cool" ? "#57e6ff" : chip.tone === "muted" ? "#f2ecdd" : "none"}
                strokeOpacity={chip.tone === "muted" ? 0.4 : 1}
                strokeWidth={1.5}
              />
              <text
                x={265}
                y={216}
                textAnchor="middle"
                fill={chip.tone === "hot" ? "#17110c" : chip.tone === "cool" ? "#57e6ff" : "#f2ecdd"}
                fillOpacity={chip.tone === "muted" ? 0.55 : 1}
                fontFamily="var(--font-archivo), Archivo, Arial, sans-serif"
                fontWeight={800}
                fontSize={13.5}
                letterSpacing={1.5}
              >
                {chip.text}
              </text>
            </g>

            {/* the openings labeled AT their openings — Archivo 800 caps,
                a short leader each, the state word under the name */}
            <line x1={150} y1={282} x2={158} y2={300} stroke="#f2ecdd" strokeWidth={2} opacity={0.6} />
            <text x={148} y={272} textAnchor="end" fill="#f2ecdd" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={21} letterSpacing={1}>
              FRONT DOOR
            </text>
            <text x={148} y={296} textAnchor="end" fill={state.doorOpen ? "#57e6ff" : "#8fa3b0"} fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={700} fontSize={13.5} letterSpacing={2.5}>
              {state.doorOpen ? "OPEN" : "CLOSED"}
            </text>
            <line x1={446} y1={90} x2={444} y2={112} stroke="#f2ecdd" strokeWidth={2} opacity={0.6} />
            <text x={469} y={80} textAnchor="middle" fill="#f2ecdd" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={21} letterSpacing={1}>
              ROOF OPENING
              <tspan fill={state.roofOpen ? "#57e6ff" : "#8fa3b0"} fontSize={14} letterSpacing={2.5}>
                {state.roofOpen ? "  ·  OPEN" : "  ·  CLOSED"}
              </tspan>
            </text>
            <line x1={556} y1={170} x2={542} y2={173} stroke="#f2ecdd" strokeWidth={2} opacity={0.6} />
            <text x={560} y={160} fill="#f2ecdd" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={20} letterSpacing={0.5}>
              FIRE ROOM
            </text>
            <text x={560} y={184} fill="#f2ecdd" fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={800} fontSize={20} letterSpacing={0.5}>
              WINDOW
            </text>
            <text x={560} y={206} fill={state.windowOpen ? "#57e6ff" : "#8fa3b0"} fontFamily="var(--font-archivo), Archivo, Arial, sans-serif" fontWeight={700} fontSize={13.5} letterSpacing={2.5}>
              {state.windowOpen ? "OPEN" : "CLOSED"}
            </text>
          </svg>
          <div className="labchips">
            <OpeningToggle
              label="Front door"
              open={state.doorOpen}
              onFlip={() => setState((s) => ({ ...s, doorOpen: !s.doorOpen }))}
            />
            <OpeningToggle
              label="Fire-room window"
              open={state.windowOpen}
              disabled={challenge.mode === "door-only"}
              onFlip={() => setState((s) => ({ ...s, windowOpen: !s.windowOpen }))}
            />
            <OpeningToggle
              label="Roof over the fire room"
              open={state.roofOpen}
              disabled={challenge.mode === "door-only"}
              onFlip={() => setState((s) => ({ ...s, roofOpen: !s.roofOpen }))}
            />
          </div>
          <p>
            {outcome.intake} {outcome.exhaust} <strong>{outcome.verdict}</strong>
          </p>
          <p className="labnote">{outcome.why}</p>
        </>
      )}

      <div className="fc-actions">
        <button type="button" className="gbtn" onClick={check}>
          Read the path
        </button>
        {idx < FLOW_CHALLENGES.length - 1 ? (
          <button type="button" className="gbtn ghost" onClick={() => start(idx + 1)}>
            Next challenge
          </button>
        ) : null}
      </div>
      {verdict ? (
        <p className="labnote" role="status">
          {verdict.pass ? "That's the read. " : "Not yet. "}
          {verdict.text}
        </p>
      ) : null}
    </div>
  );
}
