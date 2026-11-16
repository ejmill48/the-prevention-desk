"use client";

import { useMemo, useState } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  BUILD_THE_WATER_PATH_CLOSE,
  BUILD_THE_WATER_PATH_INTRO,
  FIND_THE_MISCONCEPTION_INTRO,
  MISCONCEPTION_DECK,
  NAME_THAT_PART,
  NAME_THAT_PART_INTRO,
  SYSTEM_TYPES,
  WATER_PATH_DECK,
  WET_OR_DRY,
  WET_OR_DRY_INTRO,
  sequenceIsOrdered,
} from "@/lib/intro5-games";

/**
 * I-5 (MICRO), Stage 5 — the Word Games, the micro's four
 * forms on its own decks (lib/intro5-games.ts): Name That
 * Part (the riser-room walk dealt as description cards) ·
 * Wet or Dry? (scene calls against V2's one question) ·
 * Build the Water Path (Stage 3's walk, ordered on the
 * shared ordering engine) · Find the Misconception on Stage
 * 3's ledger deck.
 *
 * The deck mechanics of record are Intros 1 + 2 + 3 + 4's
 * (Mayday's discipline): commit in place, the why opens
 * where the call lands, scores device-local and never
 * reported. Find the Misconception's sound calls are
 * verbatim sentences from the micro's own lessons and walk,
 * as printed — the same disclosure Intros 1 + 2 + 3 + 4's
 * decks carry; the lib supplies no sound set. The micro's
 * Stage 5 prints no Challenge Mode line, so no challenge
 * card stands here — the face follows the text.
 */

/* -- Find the Misconception: the deck's sound half ---------- */
/* Sentences FROM THE MICRO'S OWN LESSONS AND WALK, as
   printed — the read lands on the face; the ledger half is
   Stage 3's ledger, verbatim in lib/intro5-games.ts. */
const SOUND_CALLS: { claim: string; source: string }[] = [
  {
    claim: "A report that blurs the verbs blurs the evidence.",
    source: "V4's lesson, as printed",
  },
  {
    claim:
      "Water rises through the riser — the vertical assembly where the system begins — past the control valve (the valve that can shut the system down; its position is supervised, commonly by a tamper switch, because a closed control valve is the classic silent impairment) and the alarm/check valve that keeps water one-directional and reports flow.",
    source: "V3's lesson, as printed",
  },
  {
    claim:
      "Deluge: the sprinklers are open — no heat elements at all; detection trips the valve and water pours from every head at once, for hazards where fire outruns one-sprinkler-at-a-time.",
    source: "V2's lesson, as printed",
  },
  {
    claim:
      "Fire opens one sprinkler — never all of them, outside a deluge system — water moves, pressure falls, the waterflow switch speaks, the pump answers if the supply can't, and the FDC outside waits for the engine company to add its weight.",
    source: "Stage 3's walk, as printed",
  },
];

type FmCard =
  | { kind: "ledger"; claim: string; correction: string }
  | { kind: "sound"; claim: string; source: string };

const FM_DECK: FmCard[] = [
  ...MISCONCEPTION_DECK.map(
    (m): FmCard => ({ kind: "ledger", claim: m.claim, correction: m.correction }),
  ),
  ...SOUND_CALLS.map((s): FmCard => ({ kind: "sound", claim: s.claim, source: s.source })),
];

const TYPE_LABEL = new Map(SYSTEM_TYPES.map((t) => [t.id, t.label]));

export default function Intro5Games() {
  return (
    <>
      <NameThatPart />
      <WetOrDry />
      <BuildTheWaterPath />
      <FindTheMisconception />
    </>
  );
}

/* -- Name That Part ------------------------------------------- */

function NameThatPart() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const entry = NAME_THAT_PART[idx];
  const done = idx >= NAME_THAT_PART.length;

  return (
    <div className="labcard">
      <h4>Name That Part</h4>
      <p>{renderInlineText(NAME_THAT_PART_INTRO, "g5-ntp-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The walk is named:</strong> {firstTry} of {NAME_THAT_PART.length} parts named
          on the first call. The parts stay on Stage 3&apos;s walk above whenever you want
          them.
        </p>
      ) : entry ? (
        <>
          <p>
            <strong>
              Card {idx + 1} of {NAME_THAT_PART.length}:
            </strong>{" "}
            {entry.description} — name the part.
          </p>
          <div className="labchips">
            {NAME_THAT_PART.map((e) => (
              <button
                key={e.part}
                type="button"
                className={pick === e.part ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPick(e.part);
                  if (e.part === entry.part) {
                    if (!missed) setFirstTry((n) => n + 1);
                    window.setTimeout(() => {
                      setIdx((i) => i + 1);
                      setPick(null);
                      setMissed(false);
                    }, 1400);
                  } else {
                    setMissed(true);
                  }
                }}
              >
                {e.part}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <p className="labnote" role="status">
              {pick === entry.part
                ? `Named. ${entry.part} — ${entry.why}.`
                : `Not that part — this description names the ${entry.part}: ${entry.why}.`}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/* -- Wet or Dry? ---------------------------------------------- */

function WetOrDry() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const entry = WET_OR_DRY[idx];
  const done = idx >= WET_OR_DRY.length;

  return (
    <div className="labcard">
      <h4>Wet or Dry?</h4>
      <p>{renderInlineText(WET_OR_DRY_INTRO, "g5-wod-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The scenes are called:</strong> {firstTry} of {WET_OR_DRY.length} typed on
          the first call. The one question stays on the wall in Stage 2&apos;s V2 — what
          fills the pipe, and what event lets water move.
        </p>
      ) : entry ? (
        <>
          <p>
            <strong>
              Scene {idx + 1} of {WET_OR_DRY.length}:
            </strong>{" "}
            {entry.scene} — which type?
          </p>
          <div className="labchips">
            {SYSTEM_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={pick === t.id ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPick(t.id);
                  if (t.id === entry.answer) {
                    if (!missed) setFirstTry((n) => n + 1);
                    window.setTimeout(() => {
                      setIdx((i) => i + 1);
                      setPick(null);
                      setMissed(false);
                    }, 1400);
                  } else {
                    setMissed(true);
                  }
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <p className="labnote" role="status">
              {pick === entry.answer
                ? `Called. ${TYPE_LABEL.get(entry.answer) ?? entry.answer} — ${entry.note}.`
                : `Not that type — this scene is ${TYPE_LABEL.get(entry.answer) ?? entry.answer}: ${entry.note}.`}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

/* -- Build the Water Path ------------------------------------- */

/* A deterministic small shuffle (seeded by the deal count) —
   the deck deals the same way for everyone on the same deal
   number, and "deal again" moves the seed. */
function deal<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed * 2654435761 + 97;
  const next = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function BuildTheWaterPath() {
  const steps = WATER_PATH_DECK.steps;
  const [dealNo, setDealNo] = useState(1);
  const dealt = useMemo(() => deal(steps, dealNo), [steps, dealNo]);
  const [order, setOrder] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const complete = order.length === steps.length;

  return (
    <div className="labcard">
      <h4>Build the Water Path</h4>
      <p>{renderInlineText(BUILD_THE_WATER_PATH_INTRO, "g5-bwp-intro")}</p>
      <p>The deal — tap the steps in the order the water reads them:</p>
      <div className="labchips">
        {dealt.map((step) => {
          const pickAt = order.indexOf(step.id);
          return (
            <button
              key={step.id}
              type="button"
              className={pickAt >= 0 ? "optbtn picked" : "optbtn"}
              disabled={pickAt >= 0}
              onClick={() => {
                setOrder((prev) => [...prev, step.id]);
                setVerdict(null);
              }}
            >
              {pickAt >= 0 ? (
                <>
                  <span className="tei-order-num" aria-hidden="true">
                    {pickAt + 1}.
                  </span>{" "}
                </>
              ) : null}
              {step.label}
            </button>
          );
        })}
      </div>
      {order.length > 0 ? (
        <p>
          Your order so far: {order.map((id, i) => `${i + 1}. ${byId.get(id)?.label ?? id}`).join(" → ")}
        </p>
      ) : null}
      <div className="labchips">
        <button
          type="button"
          className="gbtn"
          disabled={!complete}
          onClick={() => {
            if (sequenceIsOrdered(WATER_PATH_DECK, order)) {
              setVerdict(
                "In order — the path stands as the water reads it. Each step's why is the step before it.",
              );
            } else {
              const wrongAt = order.findIndex((id, i) => id !== steps[i].id);
              const right = steps[wrongAt];
              setVerdict(
                `Not the water's order — at position ${wrongAt + 1} the path puts ${right.label}. ${right.why} ${BUILD_THE_WATER_PATH_CLOSE} The deck stays on the table; deal it again or move the steps.`,
              );
            }
          }}
        >
          Check the order
        </button>
        <button
          type="button"
          className="gbtn ghost"
          onClick={() => {
            setOrder([]);
            setVerdict(null);
          }}
        >
          Clear the order
        </button>
        <button
          type="button"
          className="gbtn ghost"
          onClick={() => {
            setDealNo((n) => n + 1);
            setOrder([]);
            setVerdict(null);
          }}
        >
          Deal again
        </button>
      </div>
      {verdict ? (
        <p className="labnote" role="status">
          {verdict}
        </p>
      ) : null}
      <div className="i1-stack">
        {steps.map((step, i) => (
          <p key={step.id} className="labnote">
            {i + 1}. {step.label} — {step.why}
          </p>
        ))}
      </div>
    </div>
  );
}

/* -- Find the Misconception ---------------------------------- */

function FindTheMisconception() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<"ledger" | "sound" | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const card = FM_DECK[idx];
  const done = idx >= FM_DECK.length;

  function call(kind: "ledger" | "sound") {
    setPick(kind);
    if (card && kind === card.kind) {
      if (!missed) setFirstTry((n) => n + 1);
      window.setTimeout(() => {
        setIdx((i) => i + 1);
        setPick(null);
        setMissed(false);
      }, 1600);
    } else {
      setMissed(true);
    }
  }

  return (
    <div className="labcard">
      <h4>Find the Misconception</h4>
      <p>{renderInlineText(FIND_THE_MISCONCEPTION_INTRO, "g5-fm-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The deck is read:</strong> {firstTry} of {FM_DECK.length} called right on the
          first call. The ledger is permanent — knowing the correction cold enough to state it is
          the skill.
        </p>
      ) : card ? (
        <>
          <p>
            <strong>
              Card {idx + 1} of {FM_DECK.length}:
            </strong>
          </p>
          <p>{renderInlineText(card.claim, "g5-fm-claim")}</p>
          <div className="labchips">
            <button type="button" className="gbtn" onClick={() => call("sound")}>
              Sound as stated
            </button>
            <button type="button" className="gbtn ghost" onClick={() => call("ledger")}>
              On the ledger
            </button>
          </div>
          {pick !== null ? (
            <p className="labnote" role="status">
              {pick === card.kind
                ? card.kind === "ledger"
                  ? `Right — it is on the ledger. The correction, as printed: ${card.correction}`
                  : `Right — it is sound. ${card.source}.`
                : card.kind === "ledger"
                  ? "Not sound — this one is on the ledger. State the correction before the card turns."
                  : "Not the ledger — this sentence is the micro's own teaching, exactly as printed. The ledger's claims contradict the lessons; this one is one."}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
