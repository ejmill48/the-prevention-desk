"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";

/**
 * Escape Plan Challenge — prompt Phase 5 Game 3 / adopted slate G-2
 * (Escape Route Maze), Dev Tranche 2, 2026-10-22.
 *
 * A choice-based escape rehearsal: hear the alarm, get moving, stay
 * low when appropriate, choose the clear exit, go to the meeting
 * place, stay outside, and route the emergency call through a
 * trusted adult. It never asks a child to enter smoke, open doors to
 * search, look for people or pets, or go back inside.
 *
 * Binding rules: no timers, no points or scores, no fail state and
 * no penalty — a wrong choice receives a kind explanation and the
 * child chooses again. Completion is stored only as a device-local
 * completion note; no network calls and no child information.
 */

const STORE_KEY = "kids-escape-challenge-v1";

/* Subscribing is a no-op: the flag changes only through this game's
   own finish write, and the snapshot is re-read on every render —
   useSyncExternalStore is used for its server/hydration snapshot
   discipline, not for change events. */
function subscribeNever(): () => void {
  return () => {};
}
function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}

interface EscapeChoice {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

interface EscapeStep {
  id: string;
  title: string;
  prompt: string;
  choices: EscapeChoice[];
}

const ESCAPE_STEPS: EscapeStep[] = [
  {
    id: "alarm",
    title: "The alarm is beeping",
    prompt: "The smoke alarm is beeping. What do you do first?",
    choices: [
      {
        id: "hide",
        label: "Hide under the bed",
        correct: false,
        feedback:
          "Hiding makes it hard for grown-ups to know where you are. Choose the action that gets you moving outside.",
      },
      {
        id: "go",
        label: "Get up and go toward an exit",
        correct: true,
        feedback:
          "Yes. When a smoke alarm beeps, get up and move toward an exit. Do not stop to gather toys or belongings.",
      },
      {
        id: "search",
        label: "Search for toys or pets first",
        correct: false,
        feedback:
          "Never search for toys or pets during an escape. Get outside first and tell a trusted adult.",
      },
    ],
  },
  {
    id: "low",
    title: "Stay low",
    prompt: "There is light smoke in the hallway. How should you move?",
    choices: [
      {
        id: "low-go",
        label: "Stay low and keep going to the exit",
        correct: true,
        feedback:
          "Yes. Stay low as you move to the exit, and keep going outside.",
      },
      {
        id: "stand",
        label: "Stand tall and run through the smoke",
        correct: false,
        feedback:
          "Standing tall puts your head higher in the smoke. Stay low and keep moving toward the exit.",
      },
      {
        id: "open-doors",
        label: "Open every door and look for people",
        correct: false,
        feedback:
          "Do not search for other people. Your safe job is to get outside and go to the meeting place.",
      },
    ],
  },
  {
    id: "exit",
    title: "Choose the clear way out",
    prompt: "The front-door path is clear. Boxes block the back door. Which way do you choose?",
    choices: [
      {
        id: "back",
        label: "Use the blocked back door",
        correct: false,
        feedback:
          "That way out is blocked. Choose the exit whose path is clear.",
      },
      {
        id: "climb",
        label: "Climb over the boxes",
        correct: false,
        feedback:
          "Climbing over boxes slows an escape and can cause a fall. Choose the clear front-door path.",
      },
      {
        id: "front",
        label: "Use the clear front door",
        correct: true,
        feedback:
          "Yes. Use the clear way out and keep going to the outside meeting place.",
      },
    ],
  },
  {
    id: "meeting",
    title: "Outside at last",
    prompt: "You are outside. What do you do next?",
    choices: [
      {
        id: "meeting-place",
        label: "Go straight to the family meeting place",
        correct: true,
        feedback:
          "Yes. Go to the meeting place so trusted adults can see that you are outside and safe.",
      },
      {
        id: "back-inside",
        label: "Go back inside for a favorite toy",
        correct: false,
        feedback:
          "Never go back inside. Toys can be replaced; people cannot. Go to the meeting place and stay outside.",
      },
      {
        id: "hide-yard",
        label: "Hide in the yard",
        correct: false,
        feedback:
          "Hiding makes it hard for trusted adults and firefighters to know you are safe. Go to the meeting place.",
      },
    ],
  },
  {
    id: "stay-outside",
    title: "Stay outside",
    prompt: "You reached the meeting place. What happens now?",
    choices: [
      {
        id: "leave",
        label: "Leave and look for other people",
        correct: false,
        feedback:
          "Do not search for other people. Stay at the meeting place and let firefighters do their job.",
      },
      {
        id: "adult-call",
        label: "Stay outside and tell a trusted adult to call 911",
        correct: true,
        feedback:
          "Yes. Stay outside at the meeting place. A trusted adult can call 911 and tell firefighters that you are out.",
      },
      {
        id: "call-inside",
        label: "Go back inside to use a phone",
        correct: false,
        feedback:
          "Never go back inside for a phone or anything else. Stay outside with a trusted adult.",
      },
    ],
  },
];

function EscapeScene({ step }: { step: number }) {
  const stage = Math.min(step, ESCAPE_STEPS.length - 1);
  return (
    <svg viewBox="0 0 800 420" className="kids-room-scene" role="img" aria-label="Cartoon escape route map" preserveAspectRatio="xMidYMid meet">
      <rect width="800" height="420" fill="#EAF6FF" />
      {/* house */}
      <g stroke="#2F3542" strokeWidth="5">
        <path d="M80 140 L300 52 L520 140 L520 360 L80 360 Z" fill="#FFF6E9" />
        <path d="M58 146 L300 30 L542 146" fill="none" />
        <rect x="132" y="188" width="104" height="92" fill="#BDE7FF" />
        <rect x="364" y="188" width="104" height="92" fill="#BDE7FF" />
        <path d="M262 360 L262 238 L338 238 L338 360" fill="#FFFFFF" />
        <rect x="452" y="238" width="52" height="122" fill="#8A5A33" />
        <rect x="420" y="310" width="104" height="42" fill="#FFD23F" />
        <rect x="438" y="272" width="72" height="42" fill="#FF6B6B" />
      </g>
      {/* smoke alarm */}
      <g stroke="#2F3542" strokeWidth="4">
        <circle cx="300" cy="112" r="24" fill="#FFFFFF" />
        <circle cx="300" cy="112" r="9" fill="#E8E8E8" />
        <path d="M258 88 Q238 112 258 136 M342 88 Q362 112 342 136" fill="none" stroke="#D7263D" />
      </g>
      {/* low route through the house */}
      <path d="M164 318 Q250 344 300 318 Q370 286 300 250" fill="none" stroke="#2E9E4F" strokeWidth="7" strokeDasharray="14 12" opacity={stage >= 1 ? 1 : 0.28} />
      {/* outside route to tree */}
      <path d="M338 330 Q470 382 610 330" fill="none" stroke="#2E9E4F" strokeWidth="7" strokeDasharray="14 12" opacity={stage >= 3 ? 1 : 0.28} />
      {/* meeting tree */}
      <g stroke="#2F3542" strokeWidth="5">
        <path d="M664 360 L664 268" />
        <circle cx="664" cy="204" r="70" fill="#7BC96F" />
        <circle cx="612" cy="236" r="42" fill="#7BC96F" />
        <circle cx="716" cy="236" r="42" fill="#7BC96F" />
      </g>
      {/* child marker moves by stage */}
      <g transform={`translate(${stage === 0 ? 176 : stage === 1 ? 282 : stage === 2 ? 306 : stage === 3 ? 492 : 620} ${stage <= 2 ? 300 : 326})`}>
        <circle cx="0" cy="-34" r="17" fill="#FFD23F" stroke="#2F3542" strokeWidth="4" />
        <path d="M-14 -16 L14 -16 L18 28 L-18 28 Z" fill="#4ECDC4" stroke="#2F3542" strokeWidth="4" />
        <path d="M-12 28 L-12 48 M12 28 L12 48" stroke="#2F3542" strokeWidth="5" />
      </g>
      {/* light smoke shapes for the stay-low step */}
      {stage === 1 && (
        <g fill="#FFFFFF" opacity="0.82" stroke="#95A5A6" strokeWidth="3">
          <ellipse cx="208" cy="176" rx="70" ry="24" />
          <ellipse cx="382" cy="166" rx="82" ry="28" />
          <ellipse cx="292" cy="196" rx="92" ry="24" />
        </g>
      )}
      <rect y="382" width="800" height="38" fill="#7BC96F" />
    </svg>
  );
}

export default function EscapePlanGame() {
  const [screen, setScreen] = useState<"start" | "play" | "done">("start");
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [correct, setCorrect] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  // "Played before" mirrors the stored flag directly: the raw record
  // is read through useSyncExternalStore (empty on the server and
  // through hydration) and the flag is derived during render, so it
  // lands in the post-hydration re-render — the same first paint the
  // mount effect produced. Finishing the game writes the flag in
  // next(), and the derivation follows it in the same commit.
  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const previouslyDone = storedRaw === "done";

  const current = ESCAPE_STEPS[step];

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
        /* sound is optional */
      }
    },
    [soundOn],
  );

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch {
      /* text remains on screen */
    }
  }, []);

  const begin = () => {
    setStep(0);
    setFeedback(null);
    setCorrect(false);
    setScreen("play");
  };

  const choose = (choice: EscapeChoice) => {
    setFeedback(choice.feedback);
    setCorrect(choice.correct);
    chime(choice.correct);
  };

  const next = () => {
    if (step + 1 >= ESCAPE_STEPS.length) {
      try {
        window.localStorage.setItem(STORE_KEY, "done");
      } catch {
        /* completion still counts in this session */
      }
      setScreen("done");
      return;
    }
    setStep(step + 1);
    setFeedback(null);
    setCorrect(false);
  };

  if (screen === "start") {
    return (
      <div className="kids-game">
        <div className="kids-game-card">
          <p className="kids-game-emoji" aria-hidden="true">🗺️</p>
          <h2>Escape Plan Challenge</h2>
          <p className="kids-game-text">
            Practice the safe way out of a cartoon house: hear the alarm, stay
            low when there is smoke, choose a clear exit, go to the meeting
            place, and stay outside.
          </p>
          <p className="kids-game-text">
            No timers, no points, and no wrong-answer penalties. If a choice is
            not safe, the game explains why and you choose again.
          </p>
          {previouslyDone && (
            <p className="kids-game-text"><b>You finished this challenge before on this device.</b></p>
          )}
          <div className="kids-game-controls">
            <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak("Practice the safe way out. Hear the alarm, stay low when there is smoke, choose a clear exit, go to the meeting place, and stay outside.")}>
              🔊 Listen to the instructions
            </button>
            <button type="button" className="kids-btn kids-btn-sound" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
              {soundOn ? "🔔 Sounds: on" : "🔕 Sounds: off"}
            </button>
            <button type="button" className="kids-btn" onClick={begin}>
              ▶ Start the challenge
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "done") {
    return (
      <div className="kids-game">
        <div className="kids-game-card kids-game-done">
          <p className="kids-game-emoji" aria-hidden="true">⭐🗺️⭐</p>
          <h2>Escape Plan Challenge complete!</h2>
          <p className="kids-game-text">
            You practiced the whole route: alarm, stay low, clear exit, meeting
            place, and stay outside. That is the route to rehearse with your
            family at home.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={begin}>
              🔁 Practice the route again
            </button>
            <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner/certificate">
              🎓 Make a completion certificate
            </Link>
            <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner">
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
          <h2>{current.title}</h2>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn kids-btn-sound" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
              {soundOn ? "🔔 On" : "🔕 Off"}
            </button>
            <button type="button" className="kids-btn kids-btn-plain" onClick={() => setScreen("start")}>
              Start over
            </button>
          </div>
        </div>
        <p className="kids-game-progress" role="status">
          Route step {step + 1} of {ESCAPE_STEPS.length}
        </p>

        <div className="kids-scene-box">
          <EscapeScene step={step} />
        </div>

        <h3 className="kids-escape-prompt">{current.prompt}</h3>
        <div className="kids-choice-list">
          {current.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              className={`kids-choice-btn${correct && choice.correct ? " is-correct" : ""}`}
              onClick={() => choose(choice)}
            >
              {choice.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="kids-feedback" role="status" aria-live="polite">
            <p>{feedback}</p>
            <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak(feedback)}>
              🔊 Hear it
            </button>
          </div>
        )}

        {correct && (
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={next}>
              {step + 1 >= ESCAPE_STEPS.length ? "⭐ Finish at the meeting place" : "Next step →"}
            </button>
          </div>
        )}
        <p className="kids-game-fineprint">
          This is a practice route on this device. Completion is remembered
          only in this browser; nothing is sent anywhere.
        </p>
      </div>
    </div>
  );
}
