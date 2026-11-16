"use client";

import { useMemo, useState } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  BUILD_THE_SEQUENCE_CLOSE,
  BUILD_THE_SEQUENCE_FENCE,
  BUILD_THE_SEQUENCE_INTRO,
  CHAIN_SEQUENCE_DECK,
  FIND_THE_MISCONCEPTION_INTRO,
  MATCH_THE_MISSION,
  MATCH_THE_MISSION_INTRO,
  MISCONCEPTION_DECK,
  SPINE_GAME_INTRO,
  TYPE_GAME,
  TYPE_GAME_TYPES,
  sequenceIsOrdered,
} from "@/lib/intro3-games";

/**
 * INTRO 3, Stage 5 — the Knowledge Games, the family's four
 * forms on Intro 3's own decks (lib/intro3-games.ts): the
 * spine game (place the building on its type — five
 * buildings, five types, the gradient as the why) · Match
 * the Mission (chain step ↔ the learner it is built for) ·
 * Build the Sequence (the federal chain itself, ordered on
 * the shared ordering engine, under its printed fence) ·
 * Find the Misconception on Stage 3's ledger deck.
 *
 * The deck mechanics of record are Intros 1 + 2's (Mayday's
 * discipline): commit in place, the why opens where the call
 * lands, scores device-local and never reported. Find the
 * Misconception's sound calls are verbatim sentences from
 * the unit's own lessons, as printed — the same disclosure
 * Intros 1 + 2's decks carry; the lib supplies no sound set.
 */

/* -- Find the Misconception: the deck's sound half ---------- */
/* Sentences FROM THE UNIT'S OWN LESSONS, as printed — the
   read lands on the face; the ledger half is Stage 3's table,
   verbatim in lib/intro3-games.ts. */
const SOUND_CALLS: { claim: string; source: string }[] = [
  {
    claim:
      "At the Type I end, the structure is protected against the fire it may hold; at the Type V end, the structure is fuel.",
    source: "B1's lesson, as printed",
  },
  {
    claim:
      "The inspector reads this system twice: on a plan, where the members are symbols and schedules, and in the field, where they are what you see above a ceiling and behind a wall — and the two reads must agree.",
    source: "B2's lesson, as printed",
  },
  {
    claim:
      "An inspection that starts with the systems and never reads the frame has the order backwards; the frame decides what the systems are protecting.",
    source: "B3's lesson, as printed",
  },
  {
    claim:
      "So a type is never a label to memorize: it is a prediction you make before entry, before inspection, before the plan leaves your desk — what will burn, what will hold, and for how long.",
    source: "B1's lesson, as printed",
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

const TYPE_LABEL = new Map(TYPE_GAME_TYPES.map((t) => [t.id, t.label]));

export default function Intro3Games() {
  return (
    <>
      <TypeGame />
      <MatchTheMission />
      <BuildTheSequence />
      <FindTheMisconception />
    </>
  );
}

/* -- The spine game — place the building on its type --------- */

function TypeGame() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const entry = TYPE_GAME[idx];
  const done = idx >= TYPE_GAME.length;

  return (
    <div className="labcard">
      <h4>The spine game — place the building on its type</h4>
      <p>{renderInlineText(SPINE_GAME_INTRO, "g3-spine-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The gradient is walked:</strong> {firstTry} of {TYPE_GAME.length} placed on the
          first call. The why was the gradient, not the name — Stage 2&apos;s B1 keeps the map
          on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>
            <strong>
              Building {idx + 1} of {TYPE_GAME.length} — {entry.building}
            </strong>{" "}
            — which type stands under it?
          </p>
          <div className="labchips">
            {TYPE_GAME_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={pick === t.id ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPick(t.id);
                  if (t.id === entry.type) {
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
              {pick === entry.type
                ? `Placed. ${entry.why}`
                : `Not that type — this building stands at ${TYPE_LABEL.get(entry.type) ?? entry.type}. ${entry.why}`}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

/* -- Match the Mission --------------------------------------- */

function MatchTheMission() {
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [pickedStep, setPickedStep] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const allMatched = matched.size === MATCH_THE_MISSION.length;

  return (
    <div className="labcard">
      <h4>Match the Mission</h4>
      <p>{renderInlineText(MATCH_THE_MISSION_INTRO, "g3-mtm-intro")}</p>
      {allMatched ? (
        <p role="status">
          <strong>All six missions matched</strong> — the chain is Stage 3&apos;s, and it stays
          on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>Pick a chain step, then the learner it is built for.</p>
          <div className="labchips">
            {MATCH_THE_MISSION.filter((m) => !matched.has(m.step)).map((m) => (
              <button
                key={m.step}
                type="button"
                className={pickedStep === m.step ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPickedStep(m.step);
                  setNote(null);
                }}
              >
                {m.step}
              </button>
            ))}
          </div>
          <div className="i1-stack">
            {MATCH_THE_MISSION.map((m) => (
              <button
                key={m.step}
                type="button"
                className="optbtn i1-opt"
                disabled={!pickedStep || matched.has(m.step)}
                onClick={() => {
                  const right = MATCH_THE_MISSION.find((x) => x.step === pickedStep);
                  if (right && right.step === m.step) {
                    setMatched((prev) => new Set(prev).add(right.step));
                    setNote(`Matched: ${right.step} ↔ ${right.learner}.`);
                    setPickedStep(null);
                  } else if (right) {
                    setNote(
                      `A mismatch — and the why opens in place: ${right.step} is built for ${right.learner}. The chain above is the printed one; the pair stays open until it is matched to its own learner.`,
                    );
                  }
                }}
              >
                {m.learner}
              </button>
            ))}
          </div>
          {note ? (
            <p className="labnote" role="status">
              {note}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

/* -- Build the Sequence -------------------------------------- */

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

function BuildTheSequence() {
  const steps = CHAIN_SEQUENCE_DECK.steps;
  const [dealNo, setDealNo] = useState(1);
  const dealt = useMemo(() => deal(steps, dealNo), [steps, dealNo]);
  const [order, setOrder] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const complete = order.length === steps.length;

  return (
    <div className="labcard">
      <h4>Build the Sequence — {CHAIN_SEQUENCE_DECK.title}</h4>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_INTRO, "g3-bts-intro")}</p>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_FENCE, "g3-bts-fence")}</p>
      <p>The deal — tap the steps in the order the chain puts them:</p>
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
            if (sequenceIsOrdered(CHAIN_SEQUENCE_DECK, order)) {
              setVerdict(
                "In order — the chain stands as the Academy sequences it. Each step's why is the step before it.",
              );
            } else {
              const wrongAt = order.findIndex((id, i) => id !== steps[i].id);
              const right = steps[wrongAt];
              setVerdict(
                `Not the chain's order — at position ${wrongAt + 1} the chain puts ${right.label}. ${right.why} ${BUILD_THE_SEQUENCE_CLOSE} The deck stays on the table; deal it again or move the steps.`,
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
      <p>{renderInlineText(FIND_THE_MISCONCEPTION_INTRO, "g3-fm-intro")}</p>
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
          <p>{renderInlineText(card.claim, "g3-fm-claim")}</p>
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
                  : "Not the ledger — this sentence is the unit's own teaching, exactly as printed. The ledger's claims contradict the lessons; this one is one."}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
