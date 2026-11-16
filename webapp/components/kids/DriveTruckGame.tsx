"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KIDS_KEYS } from "@/lib/kids-progress";

/**
 * Drive the Fire Truck — prompt Phase 5 Game 1 (Dev Tranche 3).
 *
 * A gentle maze drive: guide the cartoon truck along the roads to
 * the station. It is deliberately NOT a race — no timer, no speed,
 * no score, no crashing: a blocked way earns a kind note and the
 * truck simply waits. Two sign stops teach the prompt's road-safety
 * goals (stop signs and crosswalks are obeyed, even by fire
 * trucks), and one pull-over moment teaches that emergency vehicles
 * need space: grown-ups pull over and stop so the truck can pass.
 * Completion leaves only a device-local note for the Passport.
 */

const MAP = [
  "########F",
  "#...#....",
  "#.#.#.#.#",
  "S.#...#.#",
  "#.###.#.#",
  "#.......#",
  "#########",
];
const COLS = 9;
const START = { c: 0, r: 3 };
const STOP_CELL = { c: 3, r: 3 };
const CROSSWALK_CELL = { c: 7, r: 3 };
const PULLOVER_CELL = { c: 5, r: 4 };

interface SignQuestion {
  id: string;
  cell: { c: number; r: number };
  title: string;
  prompt: string;
  choices: { id: string; label: string; correct: boolean; feedback: string }[];
}

const SIGN_QUESTIONS: SignQuestion[] = [
  {
    id: "stop",
    cell: STOP_CELL,
    title: "🛑 A STOP sign",
    prompt: "The truck comes to a red STOP sign. What does the driver do?",
    choices: [
      {
        id: "stop-look",
        label: "Stop, look both ways, then go when it is safe",
        correct: true,
        feedback:
          "Right! Even with lights and a siren, fire truck drivers stop at STOP signs and look both ways. Safe driving gets everyone there.",
      },
      {
        id: "stop-fast",
        label: "Drive faster so everyone hears the siren",
        correct: false,
        feedback:
          "Driving faster is never the safe choice. Fire trucks drive carefully. What should the driver do at a STOP sign?",
      },
      {
        id: "stop-honk",
        label: "Honk the horn and keep going",
        correct: false,
        feedback:
          "A horn is a warning, not a permission slip. The driver still has to stop. Try again!",
      },
    ],
  },
  {
    id: "crosswalk",
    cell: CROSSWALK_CELL,
    title: "🚶 A crosswalk",
    prompt: "People are crossing the street at the crosswalk. What does the driver do?",
    choices: [
      {
        id: "cross-wait",
        label: "Stop and wait until everyone has crossed",
        correct: true,
        feedback:
          "Right! People walking always get to finish crossing. The truck waits, then drives on.",
      },
      {
        id: "cross-around",
        label: "Drive around them quickly",
        correct: false,
        feedback:
          "People on foot are never something to drive around. The safe choice is to stop and wait. Try again!",
      },
    ],
  },
];

const INSTRUCTIONS =
  "Drive the fire truck through town to the fire station. Use the arrow buttons or the arrow keys. Drive on the gray roads, stop for the signs, and take your time — this is not a race.";

export default function DriveTruckGame() {
  const [screen, setScreen] = useState<"start" | "play" | "done">("start");
  const [pos, setPos] = useState(START);
  const [answered, setAnswered] = useState<string[]>([]);
  const [question, setQuestion] = useState<SignQuestion | null>(null);
  const [qFeedback, setQFeedback] = useState<string | null>(null);
  const [note, setNote] = useState<string>(
    "The truck is ready at the start. Drive on the gray roads toward the station flag.",
  );
  const [pulloverSeen, setPulloverSeen] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const chime = useCallback(
    (good: boolean) => {
      if (!soundOn) return;
      try {
        const Ctx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        audioRef.current ??= new Ctx();
        const ctx = audioRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = good ? 587.33 : 392.0;
        const t = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.1, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.35);
      } catch {
        /* sound is a garnish */
      }
    },
    [soundOn],
  );

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      /* text is always on screen */
    }
  }, []);

  const finish = useCallback(() => {
    try {
      window.localStorage.setItem(KIDS_KEYS.driveTruck, "done");
    } catch {
      /* the game plays the same without the note */
    }
    setScreen("done");
  }, []);

  const move = useCallback(
    (dc: number, dr: number) => {
      if (screen !== "play" || question) return;
      const nc = pos.c + dc;
      const nr = pos.r + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= MAP.length) return;
      const cell = MAP[nr][nc];
      if (cell === "#") {
        chime(false);
        setNote("That way is blocked by a building or a tree. Fire trucks drive on roads — try another way.");
        return;
      }
      const next = { c: nc, r: nr };
      setPos(next);
      if (cell === "F") {
        chime(true);
        finish();
        return;
      }
      const q = SIGN_QUESTIONS.find(
        (s) => s.cell.c === nc && s.cell.r === nr && !answered.includes(s.id),
      );
      if (q) {
        setQuestion(q);
        setQFeedback(null);
        chime(true);
        return;
      }
      if (nc === PULLOVER_CELL.c && nr === PULLOVER_CELL.r && !pulloverSeen) {
        setPulloverSeen(true);
        chime(true);
        setNote(
          "A car ahead pulls over to the side and stops. That is what grown-ups do when they hear a siren: pull over, stop, and give the fire truck room.",
        );
        return;
      }
      setNote("Driving safely…");
    },
    [screen, question, pos, answered, pulloverSeen, chime, finish],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== "play") return;
      const k = e.key.toLowerCase();
      if (k === "arrowup" || k === "w") { e.preventDefault(); move(0, -1); }
      else if (k === "arrowdown" || k === "s") { e.preventDefault(); move(0, 1); }
      else if (k === "arrowleft" || k === "a") { e.preventDefault(); move(-1, 0); }
      else if (k === "arrowright" || k === "d") { e.preventDefault(); move(1, 0); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, screen]);

  const answer = (choice: SignQuestion["choices"][number]) => {
    if (!question) return;
    if (choice.correct) {
      chime(true);
      setAnswered([...answered, question.id]);
      setNote(choice.feedback);
      setQuestion(null);
      setQFeedback(null);
    } else {
      chime(false);
      setQFeedback(choice.feedback);
    }
  };

  const replay = () => {
    setPos(START);
    setAnswered([]);
    setQuestion(null);
    setQFeedback(null);
    setPulloverSeen(false);
    setNote("The truck is ready at the start. Drive on the gray roads toward the station flag.");
    setScreen("play");
  };

  if (screen === "start") {
    return (
      <div className="kids-game">
        <div className="kids-game-card">
          <p className="kids-game-emoji" aria-hidden="true">🚒</p>
          <h2>Drive the Fire Truck</h2>
          <p className="kids-game-text">{INSTRUCTIONS}</p>
          <p className="kids-game-text">
            <b>Ages 4–8, with a grown-up nearby.</b> No timers, no points, no
            crashing — just careful driving and two signs to learn.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak(INSTRUCTIONS)}>
              🔊 Listen to the instructions
            </button>
            <button
              type="button"
              className="kids-btn kids-btn-sound"
              aria-pressed={soundOn}
              onClick={() => setSoundOn((v) => !v)}
            >
              {soundOn ? "🔔 Sounds: on" : "🔕 Sounds: off"}
            </button>
            <button type="button" className="kids-btn" onClick={() => setScreen("play")}>
              Start driving →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "done") {
    // B9 CONFORM (PLI Claims Annex grade, Nov 11, 2026): the
    // completion text is route-keyed — it sums only what the run
    // actually presented. A route that never passes the STOP sign
    // is not credited with stopping at it; the same holds for the
    // crosswalk and the pull-over moment. The siren sentences
    // below are general teaching, not a summation of the run, and
    // stand as written.
    const deeds: string[] = [];
    if (answered.includes("stop")) deeds.push("stopping at the STOP sign");
    if (answered.includes("crosswalk")) deeds.push("waiting at the crosswalk");
    const deedText =
      deeds.length === 0
        ? ""
        : deeds.length === 1
          ? `, ${deeds[0]}`
          : `, ${deeds[0]}, and ${deeds[1]}`;
    return (
      <div className="kids-game">
        <div className="kids-game-card kids-game-done">
          <p className="kids-game-emoji" aria-hidden="true">🏁🚒</p>
          <h2>The truck is at the station!</h2>
          <p className="kids-game-text">
            You drove carefully the whole way: on the roads{deedText}.
            {pulloverSeen
              ? " On your way, a car pulled over to give the truck room. "
              : " "}
            A fire truck&apos;s lights
            and siren say, “Firefighters are coming — please move aside.” When
            grown-ups hear a siren, they pull over and stop so the truck can
            pass safely.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={replay}>
              🔁 Drive it again
            </button>
            <Link className="kids-btn kids-btn-plain" href="/kids-corner/passport">
              📕 See your Passport
            </Link>
            <Link className="kids-btn kids-btn-plain" href="/kids-corner">
              Back to Kids Corner
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kids-game">
      <div className="kids-game-card">
        <div className="kids-game-topbar">
          <h2>Drive to the station 🚩</h2>
          <button
            type="button"
            className="kids-btn kids-btn-sound"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((v) => !v)}
          >
            {soundOn ? "🔔 On" : "🔕 Off"}
          </button>
        </div>

        <div className="kids-drive-grid" role="img" aria-label="A town map. The fire truck drives on gray roads between houses and trees, from the start to the fire station flag.">
          {MAP.map((row, r) =>
            row.split("").map((cell, c) => {
              const isTruck = pos.c === c && pos.r === r;
              const isStop = STOP_CELL.c === c && STOP_CELL.r === r;
              const isCross = CROSSWALK_CELL.c === c && CROSSWALK_CELL.r === r;
              const isPull = PULLOVER_CELL.c === c && PULLOVER_CELL.r === r;
              let cls = "kids-drive-cell";
              let content: string | null = null;
              if (cell === "#") {
                cls += " is-wall";
                content = (c * 7 + r * 13) % 3 === 0 ? "🌳" : "🏠";
              } else if (cell === "F") {
                cls += " is-station";
                content = "🚩";
              } else if (isStop) {
                cls += " is-road";
                content = "🛑";
              } else if (isCross) {
                cls += " is-road is-crosswalk";
                content = "🚶";
              } else if (isPull) {
                cls += " is-road";
                content = pulloverSeen ? null : "🚗";
              } else {
                cls += " is-road";
              }
              return (
                <div key={`${c}-${r}`} className={cls} aria-hidden="true">
                  {isTruck ? <span className="kids-drive-truck">🚒</span> : content}
                </div>
              );
            }),
          )}
        </div>
        <p className="kids-drive-position" role="status">
          Truck position: column {pos.c + 1} of {COLS}, row {pos.r + 1} of {MAP.length}. The
          station flag is at the top right.
        </p>

        {question ? (
          <div className="kids-feedback" role="status" aria-live="polite">
            <h3>{question.title}</h3>
            <p>{question.prompt}</p>
            <div className="kids-choice-list">
              {question.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className="kids-choice-btn"
                  onClick={() => answer(choice)}
                >
                  {choice.label}
                </button>
              ))}
            </div>
            {qFeedback && <p>{qFeedback}</p>}
            <button
              type="button"
              className="kids-btn kids-btn-listen"
              onClick={() => speak(`${question.prompt} ${qFeedback ?? ""}`)}
            >
              🔊 Hear it
            </button>
          </div>
        ) : (
          <>
            <div className="kids-drive-pad" aria-label="Driving controls">
              <span />
              <button type="button" className="kids-drive-btn" aria-label="Drive up" onClick={() => move(0, -1)}>⬆️</button>
              <span />
              <button type="button" className="kids-drive-btn" aria-label="Drive left" onClick={() => move(-1, 0)}>⬅️</button>
              <button type="button" className="kids-drive-btn" aria-label="Drive down" onClick={() => move(0, 1)}>⬇️</button>
              <button type="button" className="kids-drive-btn" aria-label="Drive right" onClick={() => move(1, 0)}>➡️</button>
            </div>
            <div className="kids-feedback" role="status" aria-live="polite">
              <p>{note}</p>
            </div>
          </>
        )}
        <p className="kids-game-fineprint">
          Practice driving only — real fire trucks are driven by trained
          firefighters, carefully, every time.
        </p>
      </div>
    </div>
  );
}
