"use client";

import { useMemo, useState } from "react";
import { renderInlineText } from "@/lib/companion-render";
import {
  BUILD_THE_SEQUENCE_CLOSE,
  BUILD_THE_SEQUENCE_FENCE,
  BUILD_THE_SEQUENCE_INTRO,
  FAMILY_GAME,
  FAMILY_GAME_STATS,
  FIND_THE_MISCONCEPTION_INTRO,
  MATCH_THE_MISSION,
  MATCH_THE_MISSION_INTRO,
  MISCONCEPTION_DECK,
  PATH_SEQUENCE_DECK,
  SPINE_GAME_INTRO,
  sequenceIsOrdered,
} from "@/lib/intro4-games";

/**
 * INTRO 4, Stage 5 — the Knowledge Games, the family's four
 * forms on Intro 4's own decks (lib/intro4-games.ts): the
 * spine game (place the family — four families, their JPR
 * counts, weights, and practicum shares) · Match the Mission
 * (question ↔ the book that owns it, on Stage 3's closed
 * set) · Build the Sequence (the path itself, ordered on
 * the shared ordering engine, under its printed fence) ·
 * Find the Misconception on Stage 3's ledger deck.
 *
 * The deck mechanics of record are Intros 1 + 2 + 3's
 * (Mayday's discipline): commit in place, the why opens
 * where the call lands, scores device-local and never
 * reported. Find the Misconception's sound calls are
 * verbatim sentences from the unit's own lessons, as
 * printed — the same disclosure Intros 1 + 2 + 3's decks
 * carry; the lib supplies no sound set.
 */

/* -- Find the Misconception: the deck's sound half ---------- */
/* Sentences FROM THE UNIT'S OWN LESSONS, as printed — the
   read lands on the face; the ledger half is Stage 3's table,
   verbatim in lib/intro4-games.ts. */
const SOUND_CALLS: { claim: string; source: string }[] = [
  {
    claim:
      "So the skill this exam examines, underneath the knowledge, is retrieval under time: 72 questions in 180 minutes is two and a half minutes a question, and a candidate who must learn a book's geography during the exam has already spent them.",
    source: "B2's lesson, as printed",
  },
  {
    claim:
      "Read that as the credential's own study advice: more than half the examination is the field — the walk, the read, the call — and the families around it are what make the field work defensible (the report, the authority, the plan).",
    source: "B1's lesson, as printed",
  },
  {
    claim:
      "And the two halves share one clock: 12 months from application approval to pass the exam and complete the practicum.",
    source: "B3's lesson, as printed",
  },
  {
    claim:
      "Preparation on this track means knowing what each book owns, where in it a thing lives, and how to land on it — the knowledge and the navigation are one skill, practiced together.",
    source: "B2's lesson, as printed",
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

const STATS_LABEL = new Map(FAMILY_GAME_STATS.map((s) => [s.id, s.label]));

export default function Intro4Games() {
  return (
    <>
      <FamilyGame />
      <MatchTheMission />
      <BuildTheSequence />
      <FindTheMisconception />
    </>
  );
}

/* -- The spine game — place the family ------------------------ */

function FamilyGame() {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false);
  const entry = FAMILY_GAME[idx];
  const done = idx >= FAMILY_GAME.length;

  return (
    <div className="labcard">
      <h4>The spine game — place the family</h4>
      <p>{renderInlineText(SPINE_GAME_INTRO, "g4-spine-intro")}</p>
      {done ? (
        <p role="status">
          <strong>The blueprint is walked:</strong> {firstTry} of {FAMILY_GAME.length} placed on
          the first call. The why was the credential&apos;s center of gravity — Stage
          2&apos;s B1 keeps the weighting on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>
            <strong>
              Family {idx + 1} of {FAMILY_GAME.length} — {entry.family}
            </strong>{" "}
            — which line stands under it?
          </p>
          <div className="labchips">
            {FAMILY_GAME_STATS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={pick === s.id ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPick(s.id);
                  if (s.id === entry.stats) {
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
                {s.label}
              </button>
            ))}
          </div>
          {pick !== null ? (
            <p className="labnote" role="status">
              {pick === entry.stats
                ? `Placed. ${entry.why}`
                : `Not that line — ${entry.family} stands at ${STATS_LABEL.get(entry.stats) ?? entry.stats}. ${entry.why}`}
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
  const [pickedQuestion, setPickedQuestion] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const allMatched = matched.size === MATCH_THE_MISSION.length;

  return (
    <div className="labcard">
      <h4>Match the Mission</h4>
      <p>{renderInlineText(MATCH_THE_MISSION_INTRO, "g4-mtm-intro")}</p>
      {allMatched ? (
        <p role="status">
          <strong>All seven missions matched</strong> — the set is Stage 3&apos;s table, and
          it stays on the wall above whenever you want it.
        </p>
      ) : (
        <>
          <p>Pick a question, then the book that owns it.</p>
          <div className="labchips">
            {MATCH_THE_MISSION.filter((m) => !matched.has(m.question)).map((m) => (
              <button
                key={m.question}
                type="button"
                className={pickedQuestion === m.question ? "optbtn picked" : "optbtn"}
                onClick={() => {
                  setPickedQuestion(m.question);
                  setNote(null);
                }}
              >
                {m.question}
              </button>
            ))}
          </div>
          <div className="i1-stack">
            {MATCH_THE_MISSION.map((m) => (
              <button
                key={m.question}
                type="button"
                className="optbtn i1-opt"
                disabled={!pickedQuestion || matched.has(m.question)}
                onClick={() => {
                  const right = MATCH_THE_MISSION.find((x) => x.question === pickedQuestion);
                  if (right && right.question === m.question) {
                    setMatched((prev) => new Set(prev).add(right.question));
                    setNote(`Matched: ${right.question} ↔ ${right.book}.`);
                    setPickedQuestion(null);
                  } else if (right) {
                    setNote(
                      `A mismatch — and the why opens in place: ${right.question} is owned by ${right.book}. Stage 3's table above is the printed set; the pair stays open until it is matched to its own book.`,
                    );
                  }
                }}
              >
                {m.book}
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
  const steps = PATH_SEQUENCE_DECK.steps;
  const [dealNo, setDealNo] = useState(1);
  const dealt = useMemo(() => deal(steps, dealNo), [steps, dealNo]);
  const [order, setOrder] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<string | null>(null);
  const byId = new Map(steps.map((s) => [s.id, s]));
  const complete = order.length === steps.length;

  return (
    <div className="labcard">
      <h4>Build the Sequence — {PATH_SEQUENCE_DECK.title}</h4>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_INTRO, "g4-bts-intro")}</p>
      <p>{renderInlineText(BUILD_THE_SEQUENCE_FENCE, "g4-bts-fence")}</p>
      <p>The deal — tap the steps in the order the path puts them:</p>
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
            if (sequenceIsOrdered(PATH_SEQUENCE_DECK, order)) {
              setVerdict(
                "In order — the path stands as the program sequences it. Each step's why is the step before it.",
              );
            } else {
              const wrongAt = order.findIndex((id, i) => id !== steps[i].id);
              const right = steps[wrongAt];
              setVerdict(
                `Not the program's order — at position ${wrongAt + 1} the path puts ${right.label}. ${right.why} ${BUILD_THE_SEQUENCE_CLOSE} The deck stays on the table; deal it again or move the steps.`,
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
      <p>{renderInlineText(FIND_THE_MISCONCEPTION_INTRO, "g4-fm-intro")}</p>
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
          <p>{renderInlineText(card.claim, "g4-fm-claim")}</p>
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
