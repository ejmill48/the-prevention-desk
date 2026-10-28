"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";

/**
 * Firefighter Gear Match — prompt Phase 5 Game 4 / adopted slate G-3
 * (Dev Tranche 2, 2026-10-22).
 *
 * Two modes carry both halves of the adopted design in one game:
 * picture mode (match a silhouette to its picture) and word mode
 * (match a written equipment name to its picture — the equipment
 * identification activity folded into this game, not built as a
 * second standalone game).
 *
 * Conflict A is implemented exactly as ruled: one item from the
 * prompt's ten-item list is a PICTURE-ONLY match item. It appears in
 * picture mode only, is excluded from word mode as both target and
 * distractor, and carries no purpose, caption, or usage copy anywhere
 * in this game. The mechanical scope is asserted in kids-fences.mjs.
 *
 * Binding rules: no timers, no points or scores, no fail state, no
 * penalty for a wrong tap; completion is counted only as matched
 * items. State lives in this component for the session only — no
 * network calls, no storage, no child information.
 */

type GearMode = "picture" | "word";

interface GearItem {
  id: string;
  name: string;
  wordMode: boolean;
}

const GEAR_ITEMS: GearItem[] = [
  { id: "helmet", name: "Helmet", wordMode: true },
  { id: "coat", name: "Protective coat", wordMode: true },
  { id: "pants", name: "Protective pants", wordMode: true },
  { id: "gloves", name: "Gloves", wordMode: true },
  { id: "boots", name: "Boots", wordMode: true },
  { id: "scba", name: "SCBA", wordMode: true },
  { id: "hose", name: "Fire hose", wordMode: true },
  { id: "radio", name: "Radio", wordMode: true },
  { id: "flashlight", name: "Flashlight", wordMode: false },
  { id: "medical-bag", name: "Medical bag", wordMode: true },
];

const INK = "#2F3542";

export function GearArt({ id, silhouette = false }: { id: string; silhouette?: boolean }) {
  const fill = silhouette ? INK : "#FFFFFF";
  const detail = silhouette ? INK : INK;
  const accent = silhouette ? INK : "#FFD23F";
  const common = {
    fill,
    stroke: INK,
    strokeWidth: 6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  let art: React.ReactNode;
  switch (id) {
    case "helmet":
      art = (
        <>
          <path d="M52 104 Q58 38 120 34 Q182 38 188 104" {...common} />
          <path d="M30 104 L210 104 Q226 104 226 120 Q226 134 198 134 L42 134 Q14 134 14 120 Q14 104 30 104 Z" {...common} />
          <path d="M98 52 L142 52 L148 92 L92 92 Z" fill={accent} stroke={INK} strokeWidth="5" />
          <path d="M120 62 Q132 76 132 86 Q132 96 120 99 Q108 96 108 86 Q108 76 120 62 Z" fill={fill} stroke={detail} strokeWidth="4" />
        </>
      );
      break;
    case "coat":
      art = (
        <>
          <path d="M64 30 L176 30 L192 154 L48 154 Z" {...common} />
          <path d="M120 30 L120 154 M54 92 L186 92 M58 124 L182 124" fill="none" stroke={detail} strokeWidth="6" />
          <path d="M64 44 L30 104 L54 116 L78 78 M176 44 L210 104 L186 116 L162 78" fill="none" stroke={INK} strokeWidth="10" />
        </>
      );
      break;
    case "pants":
      art = (
        <>
          <path d="M62 24 L178 24 L184 156 L142 156 L120 76 L98 156 L56 156 Z" {...common} />
          <path d="M62 58 L178 58 M60 126 L94 126 M146 126 L180 126" fill="none" stroke={detail} strokeWidth="6" />
        </>
      );
      break;
    case "gloves":
      art = (
        <>
          {/* left mitten: finger bumps on top, thumb bump on the inner side, cuff at the wrist */}
          <path d="M30 156 L30 74 Q30 52 48 50 Q52 30 70 32 Q88 30 92 50 Q108 54 106 76 L106 104 Q124 110 120 128 Q116 144 100 140 L100 156 Z" {...common} />
          {/* right mitten, mirrored */}
          <path d="M210 156 L210 74 Q210 52 192 50 Q188 30 170 32 Q152 30 148 50 Q132 54 134 76 L134 104 Q116 110 120 128 Q124 144 140 140 L140 156 Z" {...common} />
          <path d="M30 140 L100 140 M140 140 L210 140" fill="none" stroke={detail} strokeWidth="5" />
        </>
      );
      break;
    case "boots":
      art = (
        <>
          {/* a clear pair: two separate boots, each a shaft plus a foot */}
          <path d="M22 22 L68 22 L68 102 L104 102 Q120 102 120 120 L120 136 L22 136 Z" {...common} />
          <path d="M128 22 L174 22 L174 102 L210 102 Q226 102 226 120 L226 136 L128 136 Z" {...common} />
          <path d="M22 56 L68 56 M128 56 L174 56 M22 86 L68 86 M128 86 L174 86" fill="none" stroke={detail} strokeWidth="5" />
        </>
      );
      break;
    case "scba":
      art = (
        <>
          <rect x="72" y="28" width="62" height="124" rx="24" {...common} />
          <rect x="92" y="12" width="22" height="24" rx="6" {...common} />
          <path d="M134 54 Q184 66 176 112 Q170 146 140 142" fill="none" stroke={INK} strokeWidth="7" />
          <circle cx="174" cy="142" r="18" {...common} />
          <path d="M84 62 L122 62 M84 92 L122 92 M84 122 L122 122" stroke={detail} strokeWidth="5" />
        </>
      );
      break;
    case "hose":
      art = (
        <>
          <circle cx="104" cy="94" r="62" {...common} />
          <circle cx="104" cy="94" r="38" {...common} />
          <circle cx="104" cy="94" r="14" {...common} />
          <path d="M150 132 L202 70" stroke={INK} strokeWidth="12" />
          <path d="M188 54 L220 34 L232 54 L202 76 Z" {...common} />
        </>
      );
      break;
    case "radio":
      art = (
        <>
          <path d="M146 82 L190 18" stroke={INK} strokeWidth="7" />
          <circle cx="192" cy="16" r="7" fill={INK} />
          <rect x="66" y="52" width="104" height="104" rx="14" {...common} />
          <rect x="84" y="70" width="68" height="34" rx="6" fill={accent} stroke={INK} strokeWidth="5" />
          <circle cx="96" cy="126" r="6" fill={detail} /><circle cx="118" cy="126" r="6" fill={detail} /><circle cx="140" cy="126" r="6" fill={detail} />
          <circle cx="96" cy="142" r="6" fill={detail} /><circle cx="118" cy="142" r="6" fill={detail} /><circle cx="140" cy="142" r="6" fill={detail} />
        </>
      );
      break;
    case "flashlight":
      art = (
        <>
          <path d="M28 76 L92 76 L92 108 L28 108 Z" {...common} />
          <path d="M92 64 L150 76 L150 108 L92 120 Z" {...common} />
          <path d="M150 68 L196 82 L196 102 L150 116 Z" {...common} />
          <rect x="48" y="64" width="24" height="12" rx="5" fill={accent} stroke={INK} strokeWidth="5" />
          <path d="M38 76 L38 108 M82 76 L82 108" stroke={detail} strokeWidth="5" />
        </>
      );
      break;
    default:
      art = (
        <>
          <path d="M42 62 L198 62 L210 156 L30 156 Z" {...common} />
          <path d="M82 62 Q88 28 120 28 Q152 28 158 62" fill="none" stroke={INK} strokeWidth="7" />
          <path d="M58 112 L88 112 L100 84 L116 136 L128 112 L182 112" fill="none" stroke={silhouette ? INK : "#D7263D"} strokeWidth="7" />
        </>
      );
  }

  return (
    <svg viewBox="0 0 240 180" className="kids-gear-art" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      {art}
    </svg>
  );
}

function choicesFor(target: GearItem, pool: GearItem[], round: number, runId = 0): GearItem[] {
  const start = pool.findIndex((item) => item.id === target.id);
  const want = Math.min(4, pool.length);
  const picks = [target];
  for (let step = 1; step < pool.length && picks.length < want; step += 1) {
    const item = pool[(start + step * 3) % pool.length];
    if (!picks.some((p) => p.id === item.id)) picks.push(item);
  }
  /* The +3 stride cannot reach every item at some pool sizes: in the
     9-item Word Match pool it cycles through only 3 others, so the loop
     above can never fill the set on its own (Phase 8 audit, 2026-10-23:
     unbounded, it spun forever and froze the page). Top up in pool
     order so the choice set always fills and this always terminates. */
  for (const item of pool) {
    if (picks.length >= want) break;
    if (!picks.some((p) => p.id === item.id)) picks.push(item);
  }
  const shift = (round + runId) % picks.length;
  return [...picks.slice(shift), ...picks.slice(0, shift)];
}

export default function GearMatchGame() {
  const [screen, setScreen] = useState<"start" | "play" | "done">("start");
  const [mode, setMode] = useState<GearMode>("picture");
  const [runId, setRunId] = useState(0);
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [matched, setMatched] = useState(false);
  const [feedback, setFeedback] = useState("Find the matching picture.");
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const pool = useMemo(
    () => (mode === "picture" ? GEAR_ITEMS : GEAR_ITEMS.filter((item) => item.wordMode)),
    [mode],
  );
  /* Each run shuffles the target order (Phase 8 audit fix, 2026-10-23:
     targets previously marched in fixed pool order every run, so a
     second playthrough was pure recall of the sequence). The shuffle
     lives in state, dealt by begin() — an event handler, never render
     — so prerendering stays deterministic, and rounds within a run
     stay stable because the dealt order only changes on begin(). */
  const [order, setOrder] = useState<number[]>(() => GEAR_ITEMS.map((_, i) => i));
  const target = pool[order[round] ?? round] ?? pool[0];
  const choices = useMemo(
    () => (target ? choicesFor(target, pool, round, runId) : []),
    [target, pool, round, runId],
  );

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
        osc.frequency.value = good ? 659.25 : 392.0;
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

  const begin = (nextMode: GearMode) => {
    const nextPool =
      nextMode === "picture" ? GEAR_ITEMS : GEAR_ITEMS.filter((item) => item.wordMode);
    const idx = nextPool.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    setOrder(idx);
    setMode(nextMode);
    setRunId((v) => v + 1);
    setRound(0);
    setWrong([]);
    setMatched(false);
    setFeedback(nextMode === "picture" ? "Find the matching picture." : "Find the picture for this word.");
    setScreen("play");
  };

  const choose = (item: GearItem) => {
    if (matched) return;
    if (item.id === target.id) {
      setMatched(true);
      chime(true);
      setFeedback(
        mode === "picture"
          ? "You found the matching picture. Great looking!"
          : `Yes — that picture is the ${target.name.toLowerCase()}. Great identifying!`,
      );
      return;
    }
    if (!wrong.includes(item.id)) setWrong([...wrong, item.id]);
    chime(false);
    setFeedback("Good checking. Look closely at the shape and try again.");
  };

  const next = () => {
    if (round + 1 >= pool.length) {
      /* Device-local completion note for the Passport (Dev Tranche 3):
         a bare "done" fact on this device only — no name, no account,
         nothing sent anywhere; same posture as the Escape Challenge. */
      try {
        window.localStorage.setItem("kids-gear-match-v1", "done");
      } catch {
        /* the game plays the same without the note */
      }
      setScreen("done");
      return;
    }
    setRound(round + 1);
    setWrong([]);
    setMatched(false);
    setFeedback(mode === "picture" ? "Find the matching picture." : "Find the picture for this word.");
  };

  if (screen === "start") {
    return (
      <div className="kids-game">
        <div className="kids-game-card">
          <p className="kids-game-emoji" aria-hidden="true">🧤</p>
          <h2>Firefighter Gear Match</h2>
          <p className="kids-game-text">
            Firefighters and EMTs know their equipment by sight. Practice the
            same skill two ways — match a silhouette to its picture, or match a
            written equipment name to its picture.
          </p>
          <p className="kids-game-text">
            No timers and no points. A careful try is always a good try.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak("Choose picture match or word match. Find the matching equipment picture. No timers and no points.")}>
              🔊 Listen to the instructions
            </button>
            <button type="button" className="kids-btn kids-btn-sound" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
              {soundOn ? "🔔 Sounds: on" : "🔕 Sounds: off"}
            </button>
          </div>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={() => begin("picture")}>
              🖼️ Play Picture Match
            </button>
            <button type="button" className="kids-btn kids-btn-plain" onClick={() => begin("word")}>
              🔤 Play Word Match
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
          <p className="kids-game-emoji" aria-hidden="true">⭐🧤⭐</p>
          <h2>Gear Match complete!</h2>
          <p className="kids-game-text">
            You matched every {mode === "picture" ? "picture" : "equipment name"} in
            this round. Knowing equipment by sight is a real fire-service skill.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={() => begin(mode)}>
              🔁 Play this mode again
            </button>
            <button type="button" className="kids-btn kids-btn-plain" onClick={() => begin(mode === "picture" ? "word" : "picture")}>
              Try the other mode
            </button>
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
          <h2>{mode === "picture" ? "Picture Match" : "Word Match"}</h2>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn kids-btn-sound" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
              {soundOn ? "🔔 On" : "🔕 Off"}
            </button>
            <button type="button" className="kids-btn kids-btn-plain" onClick={() => setScreen("start")}>
              Modes
            </button>
          </div>
        </div>

        <p className="kids-game-progress" role="status">
          Matched {round + (matched ? 1 : 0)} of {pool.length}
        </p>

        <div className="kids-gear-target" aria-label={mode === "picture" ? "Silhouette to match" : `Word to match: ${target.name}`}>
          {mode === "picture" ? (
            <>
              <GearArt id={target.id} silhouette />
              <p>Find the matching picture.</p>
            </>
          ) : (
            <>
              <p className="kids-gear-word">{target.name}</p>
              <p>Find the picture for this word.</p>
            </>
          )}
        </div>

        <div className="kids-gear-grid">
          {choices.map((item, index) => {
            const isWrong = wrong.includes(item.id);
            const isMatched = matched && item.id === target.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`kids-gear-choice${isWrong ? " is-checked" : ""}${isMatched ? " is-matched" : ""}`}
                aria-label={`Picture choice ${index + 1}: ${item.name}`}
                onClick={() => choose(item)}
              >
                <GearArt id={item.id} />
                {isMatched && <span className="kids-gear-check" aria-hidden="true">✔</span>}
                {isWrong && <span className="kids-gear-try" aria-hidden="true">Look again</span>}
              </button>
            );
          })}
        </div>

        <div className="kids-feedback" role="status" aria-live="polite">
          <p>{feedback}</p>
          <button type="button" className="kids-btn kids-btn-listen" onClick={() => speak(feedback)}>
            🔊 Hear it
          </button>
        </div>

        {matched && (
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={next}>
              {round + 1 >= pool.length ? "⭐ Finish" : "Next match →"}
            </button>
          </div>
        )}
        <p className="kids-game-fineprint">
          Matches stay in this browser session. Finishing leaves a
          completion note on this device only — nothing is sent anywhere.
        </p>
      </div>
    </div>
  );
}
