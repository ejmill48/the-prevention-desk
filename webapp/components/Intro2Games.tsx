"use client";

import { useMemo, useState } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { INTRO2_BANK_AREAS } from "@/lib/intro2";
import {
  BUILD_THE_SEQUENCE_FENCE,
  BUILD_THE_SEQUENCE_INTRO,
  FIND_THE_MISCONCEPTION_INTRO,
  HOSE_SEQUENCE_DECK,
  LCAN_SEQUENCE_DECK,
  MATCH_THE_MISSION,
  MATCH_THE_MISSION_INTRO,
  MISCONCEPTION_DECK,
  NO_DOOR_LABEL,
  SPINE_GAME,
  SPINE_GAME_CHAPTERS,
  SPINE_GAME_INTRO,
  sequenceIsOrdered,
} from "@/lib/intro2-games";

/**
 * INTRO 2, Stage 5 — the Knowledge Games, the family's four
 * forms on Intro 2's own decks (lib/intro2-games.ts): the
 * spine game WITH the no-door square — §7.3.3's honest gap
 * dealt as a square of the board, never hidden · Match the
 * Mission (JPR ↔ Exam Area, the Areas' names from
 * lib/intro2.ts's bank map) · Build the Sequence — the LCAN
 * deck playable on the shared ordering engine, and the second
 * deck, §7.5.5's hose service test, NAMED with its fence and
 * zero cards: it is not dealt, and no step is invented to fill
 * it · Find the Misconception on Stage 3's ledger deck.
 *
 * The deck mechanics of record are Intro 1's (Mayday's
 * discipline): commit in place, the why opens where the call
 * lands, scores device-local and never reported. Find the
 * Misconception's sound calls are verbatim sentences from the
 * unit's own lessons, as printed — the same disclosure Intro
 * 1's deck carries; the lib supplies no sound set.
 */

/* -- Find the Misconception: the deck's sound half ---------- */
/* Sentences FROM THE UNIT'S OWN LESSONS, as printed — the
   read lands on the face; the ledger half is Stage 3's table,
   verbatim in lib/intro2-games.ts. */
const SOUND_CALLS: { claim: string; source: string }[] = [
  {
    claim: "Location first is what makes Conditions, Actions, and Needs spendable.",
    source: "B2's check, as printed",
  },
  {
    claim:
      "Performing your own part early is Level I instinct; holding it for the whole is the Level II requirement.",
    source: "B1's check, as printed",
  },
  {
    claim: "The scene is evidence until it is released.",
    source: "B3's lesson, as printed",
  },
  {
    claim: "§7.3.2 is the coordination itself — the attack is one act.",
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

const CHAPTER_LABEL = new Map(SPINE_GAME_CHAPTERS.map((c) => [c.id, c.label]));
const AREA_NAME = new Map(INTRO2_BANK_AREAS.map((a) => [a.n, a.name]));
const MISSION_AREAS = [...new Set(MATCH_THE_MISSION.map((m) => m.area))].sort((a, b) => a - b);

export default function Intro2Games() {
  return (
    <>
      <SpineGame />
      <MatchTheMission />
      <BuildTheSequence />
      <FindTheMisconception />
    </>
  );
}

/* -- The spine game ------------------------------------------ */

function SpineGame() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const entry = SPINE_GAME[idx];
  const done = idx >= SPINE_GAME.length;

  return (
    <div className="labcard">
      <h4>The spine game, with the honest square</h4>
      <p>{renderInlineText(SPINE_GAME_INTRO, "g2-spine-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The spine is walked:</strong> {firstTry} of {SPINE_GAME.length} matched on the
          first call — including the no-door square, called honestly. The map is Stage 3&apos;s —
          it stays on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>
            <strong>
              Card {idx + 1} of {SPINE_GAME.length} — {entry.jpr}
            </strong>{" "}
            — which chapter of the Frame does it live in?
          </p>
          <div className="labchips">
            {SPINE_GAME_CHAPTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={pick === c.id ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPick(c.id);
                  if (c.id === entry.chapter) {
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
                {c.label}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <p className="labnote" role="status">
              {pick === entry.chapter
                ? `Matched. ${entry.why}`
                : `Not that square — ${entry.jpr} lives at ${CHAPTER_LABEL.get(entry.chapter) ?? entry.chapter}. ${entry.why}`}
            </p>
          ) : null}
          {entry.chapter === "no-door" && pick === null ? (
            <p className="labnote">
              One of these chapters is not like the others — and one square is {NO_DOOR_LABEL.toLowerCase()}.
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
  const [pickedJpr, setPickedJpr] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const allMatched = matched.size === MATCH_THE_MISSION.length;

  return (
    <div className="labcard">
      <h4>Match the Mission</h4>
      <p>{renderInlineText(MATCH_THE_MISSION_INTRO, "g2-mtm-intro")}</p>
      {allMatched ? (
        <p role="status">
          <strong>All seven missions matched</strong> — the map is the frame&apos;s own, and it
          stays on the wall in Stage 3.
        </p>
      ) : (
        <>
          <p>Pick a JPR, then the Exam Area it is tested by.</p>
          <div className="labchips">
            {MATCH_THE_MISSION.filter((m) => !matched.has(m.jpr)).map((m) => (
              <button
                key={m.jpr}
                type="button"
                className={pickedJpr === m.jpr ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPickedJpr(m.jpr);
                  setNote(null);
                }}
              >
                {m.jpr}
              </button>
            ))}
          </div>
          <div className="labchips">
            {MISSION_AREAS.map((area) => (
              <button
                key={area}
                type="button"
                className="optbtn"
                disabled={!pickedJpr}
                onClick={() => {
                  const right = MATCH_THE_MISSION.find((m) => m.jpr === pickedJpr);
                  if (right && right.area === area) {
                    setMatched((prev) => new Set(prev).add(right.jpr));
                    setNote(`Matched: ${right.jpr} ↔ Area ${area} — ${AREA_NAME.get(area) ?? ""}.`);
                    setPickedJpr(null);
                  } else if (right) {
                    setNote(
                      `A mismatch — and the why opens in place: ${right.jpr} is tested by Area ${right.area} — ${AREA_NAME.get(right.area) ?? ""}, not Area ${area}. The map above is the verified one; the pair stays open until it is matched to its own area.`,
                    );
                  }
                }}
              >
                Area {area} — {AREA_NAME.get(area) ?? ""}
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
  const steps = LCAN_SEQUENCE_DECK.steps;
  const [dealNo, setDealNo] = useState(1);
  const dealt = useMemo(() => deal(steps, dealNo), [steps, dealNo]);
  const [order, setOrder] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const complete = order.length === steps.length;

  return (
    <>
      <div className="labcard">
        <h4>Build the Sequence — {LCAN_SEQUENCE_DECK.title}</h4>
        <p>{renderInlineText(BUILD_THE_SEQUENCE_INTRO, "g2-bts-intro")}</p>
        <p>{renderInlineText(BUILD_THE_SEQUENCE_FENCE, "g2-bts-fence")}</p>
        <p>The deal — tap the steps in the order the form puts them:</p>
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
              if (sequenceIsOrdered(LCAN_SEQUENCE_DECK, order)) {
                setVerdict(
                  "In order — the report stands as the form prints it. Location, Conditions, Actions, Needs: each step's why is the step before it.",
                );
              } else {
                const wrongAt = order.findIndex((id, i) => id !== steps[i].id);
                const right = steps[wrongAt];
                setVerdict(
                  `Not the form's order — at position ${wrongAt + 1} the form puts ${right.label}. ${right.why} The deck stays on the table; deal it again or move the steps.`,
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

      {/* The second deck — §7.5.5, named with zero cards (the
          deck constant of record): the engine above deals any
          deck; this one is not dealt, by its own count. */}
      <div className="labcard">
        <h4>Build the Sequence — the second deck</h4>
        <p>{renderInlineText(BUILD_THE_SEQUENCE_FENCE, "g2-bts2-fence")}</p>
        <p>
          <strong>{HOSE_SEQUENCE_DECK.title}</strong>
        </p>
        <p className="labnote" role="status">
          Not dealt — this deck stands named with zero cards. The lib names the second sequence
          (§7.5.5&apos;s hose service test); the passed text enumerates no validated step cards
          for it, and no step will be invented to fill it. The deck deals when a passed step
          list is on the record — SME-passed, like every procedure on this Desk.
        </p>
      </div>
    </>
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
      <p>{renderInlineText(FIND_THE_MISCONCEPTION_INTRO, "g2-fm-intro")}</p>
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
          <p>{renderInlineText(card.claim, "g2-fm-claim")}</p>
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
