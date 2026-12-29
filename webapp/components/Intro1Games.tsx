"use client";

import { useMemo, useState } from "react";
import { renderInlineText } from "@/lib/companion-render";
import { onRadioGroupKeyDown } from "@/lib/radio-group-keys";
import {
  BUILD_THE_SEQUENCE_EXAMPLE,
  BUILD_THE_SEQUENCE_FENCE,
  CHALLENGE_MODE_LINE,
  FIND_THE_MISCONCEPTION_INTRO,
  INTRO1_MISCONCEPTION_LEDGER,
  MATCH_THE_MISSION_INTRO,
  MATCH_THE_MISSION,
  SCBA_SEQUENCE_DECK,
  SCBA_SEQUENCE_TITLE,
  SPINE_GAME,
  SPINE_GAME_CHAPTERS,
  scbaSequenceIsOrdered,
} from "@/lib/intro1";

/**
 * INTRO 1, Stage 5 — the Knowledge Games. Four forms on the
 * rewrite's decks, all content lifted from the unit's own frame
 * (Stage 3's JPR↔chapter map, its misconception ledger): the
 * spine game (8 pairs, whys printed in the rewrite) · Match the
 * Mission (6 pairs from the verified map) · Build the Sequence
 * (the SCBA deck, dealt: Skill Sheet 6-3's sixteen steps from
 * the deck sheet of record, on Eric's SME pass — both donning
 * methods on the one slot card where they differ) · Find the
 * Misconception (the ledger is the deck; the sound statements
 * are the lessons' own printed sentences). Challenge Mode
 * carries all four untimed (standard) or timed (the learner's
 * election) — untimed is never the lesser mode.
 *
 * Games teach; they do not grade. Nothing here is a server
 * attempt or leaves the device.
 */

/** The sound statements in Find the Misconception's deck — the
 *  lessons' own printed sentences, verbatim. */
const SOUND_STATEMENTS: { claim: string; source: string }[] = [
  {
    claim: "Convection is heat carried by moving hot gases.",
    source: "Sound — B1, as printed: heat travels by convection, carried by moving hot gases.",
  },
  {
    claim: "A closed door is a flow-path control.",
    source: "Sound — B3, as printed: every opening you make or close moves the path; a closed door is a flow-path control.",
  },
  {
    claim: "Smoke reports conditions; it does not name fuels.",
    source: "Sound — B4, as printed: smoke reports conditions; it does not name fuels.",
  },
  {
    claim: "Flashover is a change of state, not a bigger fire.",
    source: "Sound — B2, as printed: flashover is not a bigger fire; it is a change of state.",
  },
];

function useTimedMode() {
  const [timed, setTimed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);
  return { timed, setTimed, secondsLeft, setSecondsLeft };
}

export default function Intro1Games() {
  const { timed, setTimed } = useTimedMode();
  return (
    <div className="i1-stack">
      <p>{renderInlineText(CHALLENGE_MODE_LINE, "games-cm")}</p>
      <div className="labchips" role="radiogroup" aria-label="Challenge mode" onKeyDown={onRadioGroupKeyDown}>
        <button
          type="button"
          role="radio"
          aria-checked={!timed}
          tabIndex={!timed ? 0 : -1}
          className={!timed ? "optbtn picked" : "optbtn"}
          onClick={() => setTimed(false)}
        >
          Untimed — the standard form
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={timed}
          tabIndex={timed ? 0 : -1}
          className={timed ? "optbtn picked" : "optbtn"}
          onClick={() => setTimed(true)}
        >
          Timed — my election
        </button>
      </div>
      <SpineGame />
      <MatchTheMission />
      <BuildTheSequence />
      <FindTheMisconception />
    </div>
  );
}

/* The spine game ------------------------------------------------------ */

function SpineGame() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const entry = SPINE_GAME[idx];
  const done = idx >= SPINE_GAME.length;
  return (
    <div className="labcard">
      <h4>The spine game — JPR → its chapter</h4>
      <p className="labnote">
        Eight pairs from the frame above. A mismatch opens the why, in place — the why is the
        lesson.
      </p>
      {done ? (
        <p>
          The spine is walked: {score} of {SPINE_GAME.length} matched on the first call. The map
          is Stage 3&apos;s — it stays on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>
            <strong>{entry.jpr}</strong> — which chapter teaches it?
          </p>
          <div className="labchips">
            {SPINE_GAME_CHAPTERS.map((c) => (
              <button
                key={c}
                type="button"
                className={pick === c ? "optbtn picked" : "optbtn"}
                disabled={pick !== null}
                onClick={() => {
                  setPick(c);
                  if (c === entry.chapter) setScore((s) => s + 1);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <>
              <p className="labnote" role="status">
                {pick === entry.chapter ? "Matched. " : `Not that door — ${entry.jpr} lives at ${entry.chapter}. `}
                {entry.why}
              </p>
              <button
                type="button"
                className="gbtn"
                onClick={() => {
                  setIdx((i) => i + 1);
                  setPick(null);
                }}
              >
                {idx + 1 < SPINE_GAME.length ? "Next pair" : "Finish the spine"}
              </button>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

/* Match the Mission ----------------------------------------------------- */

function MatchTheMission() {
  const [pickedJpr, setPickedJpr] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, string>>({});
  const [note, setNote] = useState<string | null>(null);
  const tasks = useMemo(() => MATCH_THE_MISSION.map((m) => m.task), []);
  const complete = Object.keys(matched).length === MATCH_THE_MISSION.length;
  return (
    <div className="labcard">
      <h4>Match the Mission</h4>
      <p>{renderInlineText(MATCH_THE_MISSION_INTRO, "mtm-intro")}</p>
      <div className="i1-twocol">
        <div className="i1-stack">
          {MATCH_THE_MISSION.map((m) => (
            <button
              key={m.jpr}
              type="button"
              className={pickedJpr === m.jpr ? "optbtn picked" : "optbtn"}
              disabled={matched[m.jpr] !== undefined}
              onClick={() => setPickedJpr(m.jpr)}
            >
              {m.jpr}
              {matched[m.jpr] ? ` ↔ ${matched[m.jpr]}` : ""}
            </button>
          ))}
        </div>
        <div className="i1-stack">
          {tasks.map((t) => {
            const taken = Object.values(matched).includes(t);
            return (
              <button
                key={t}
                type="button"
                className="optbtn"
                disabled={taken || pickedJpr === null}
                onClick={() => {
                  if (!pickedJpr) return;
                  const right = MATCH_THE_MISSION.find((m) => m.jpr === pickedJpr);
                  if (right && right.task === t) {
                    setMatched((prev) => ({ ...prev, [pickedJpr]: t }));
                    setNote(`Matched: ${pickedJpr} ↔ ${t}.`);
                  } else {
                    setNote(
                      `A mismatch — and the why opens in place: ${pickedJpr} names "${right?.task}", not "${t}". The map above is the verified one; the pair stays open until it is matched to its own task.`,
                    );
                  }
                  setPickedJpr(null);
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>
      {note ? (
        <p className="labnote" role="status">
          {note}
        </p>
      ) : null}
      {complete ? <p>All six missions matched — the map is the frame&apos;s own.</p> : null}
    </div>
  );
}

/* Build the Sequence ------------------------------------------------------ */

/* A deterministic small shuffle (seeded by the deal count) —
   the deck deals the same way for everyone on the same deal
   number, and "deal again" moves the seed. (The form is Intro
   2's sequence player's, mirrored.) */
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
  const cards = SCBA_SEQUENCE_DECK;
  const [dealNo, setDealNo] = useState(1);
  const dealt = useMemo(() => deal(cards, dealNo), [cards, dealNo]);
  const [order, setOrder] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const byStep = new Map(cards.map((c) => [c.step, c]));
  const complete = order.length === cards.length;
  return (
    <div className="labcard">
      <h4>Build the Sequence — {SCBA_SEQUENCE_TITLE}</h4>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_FENCE, "bts-fence")}</p>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_EXAMPLE, "bts-example")}</p>
      <p>The deal — tap the steps in the order the sheet puts them:</p>
      <div className="labchips">
        {dealt.map((card) => {
          const pickAt = order.indexOf(card.step);
          return (
            <button
              key={card.step}
              type="button"
              className={pickAt >= 0 ? "optbtn picked" : "optbtn"}
              disabled={pickAt >= 0}
              onClick={() => {
                setOrder((prev) => [...prev, card.step]);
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
              {card.label}
            </button>
          );
        })}
      </div>
      {order.length > 0 ? (
        <p>
          Your order so far:{" "}
          {order.map((s, i) => `${i + 1}. ${byStep.get(s)?.label ?? s}`).join(" → ")}
        </p>
      ) : null}
      <div className="labchips">
        <button
          type="button"
          className="gbtn"
          disabled={!complete}
          onClick={() => {
            if (scbaSequenceIsOrdered(order)) {
              setVerdict(
                "In order — the sequence stands as the sheet prints it, first step to last.",
              );
            } else {
              const wrongAt = order.findIndex((s, i) => s !== cards[i].step);
              const right = cards[wrongAt];
              setVerdict(
                `Not the sheet's order — at position ${wrongAt + 1} the sheet puts step ${right.step}: ${right.label}. ${right.pinpoint}.${right.coat ? ` That card carries both methods — ${right.coat}.` : ""} The deck stays on the table; clear the order or deal it again.`,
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
      {verdict ? (
        <>
          <p className="labnote">
            The sheet, on the wall: steps 6–7 carry both methods on the one card — the
            over-the-head text first, the coat method under it — and the sequence is one again
            from step 8. Steps 13–14 are core.
          </p>
          <div className="i1-stack">
            {cards.map((card) => (
              <p key={card.step} className="labnote">
                {card.step}. {card.label} — {card.pinpoint}
                {card.core ? " · core step" : ""}
                {card.coat ? (
                  <>
                    <br />
                    {card.coat} — same card, same slot.
                  </>
                ) : null}
                {card.note ? (
                  <>
                    <br />
                    {card.note}
                  </>
                ) : null}
              </p>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/* Find the Misconception --------------------------------------------------- */

function FindTheMisconception() {
  const deck = useMemo(
    () => [
      ...INTRO1_MISCONCEPTION_LEDGER.map((l) => ({
        claim: l.claim,
        ledger: true,
        answer: `The ledger: "${l.claim}" — ${l.correction}.`,
      })),
      ...SOUND_STATEMENTS.map((s) => ({ claim: s.claim, ledger: false, answer: s.source })),
    ],
    [],
  );
  const [idx, setIdx] = useState(0);
  const [call, setCall] = useState<boolean | null>(null);
  const [stated, setStated] = useState("");
  const [revealed, setRevealed] = useState(false);
  const item = deck[idx];
  const done = idx >= deck.length;
  return (
    <div className="labcard">
      <h4>Find the Misconception</h4>
      <p>{renderInlineText(FIND_THE_MISCONCEPTION_INTRO, "ftm-intro")}</p>
      {done ? (
        <p>The deck is walked — the four ledger lines and the sound ones, told apart.</p>
      ) : (
        <>
          <p>
            <strong>&ldquo;{item.claim}&rdquo;</strong>
          </p>
          <div className="labchips">
            <button
              type="button"
              className={call === false ? "optbtn picked" : "optbtn"}
              disabled={call !== null}
              onClick={() => setCall(false)}
            >
              Sound
            </button>
            <button
              type="button"
              className={call === true ? "optbtn picked" : "optbtn"}
              disabled={call !== null}
              onClick={() => setCall(true)}
            >
              It&apos;s in the ledger
            </button>
          </div>
          {call !== null && call === item.ledger && item.ledger ? (
            <>
              <p className="labnote">Called right. Now state the correction in your own words:</p>
              <textarea
                className="i1-notearea"
                rows={2}
                value={stated}
                onChange={(e) => setStated(e.target.value)}
                aria-label="The correction, in your own words"
              />
              <div className="fc-actions">
                <button
                  type="button"
                  className="gbtn"
                  disabled={stated.trim() === ""}
                  onClick={() => setRevealed(true)}
                >
                  Check it against the ledger
                </button>
              </div>
            </>
          ) : null}
          {call !== null && (call !== item.ledger || !item.ledger || revealed) ? (
            <p className="labnote" role="status">
              {call === item.ledger && !item.ledger ? "Called right — " : ""}
              {call !== item.ledger ? "Not that call. " : ""}
              {item.answer}
            </p>
          ) : null}
          {call !== null && (call !== item.ledger || !item.ledger || revealed) ? (
            <button
              type="button"
              className="gbtn"
              onClick={() => {
                setIdx((i) => i + 1);
                setCall(null);
                setStated("");
                setRevealed(false);
              }}
            >
              {idx + 1 < deck.length ? "Next statement" : "Finish the deck"}
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
