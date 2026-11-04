"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { RoomScene } from "@/components/kids/KidsArt";
import {
  SPOT_HAZARD_META,
  SPOT_HAZARD_ROOMS,
  type KidsRoom,
} from "@/lib/kids";

/**
 * Spot the Fire Hazard — Kids Corner's first playable game
 * (prompt Phase 5 Game 2 · adopted slate G-1 · Dev Tranche 1;
 * Garage + Classroom rooms completed in Dev Tranche 3 — all five
 * of the prompt's rooms are playable).
 *
 * BINDING DESIGN RULES (Development Plan §4, coded here):
 *  - NO timers. NO scores on safety behaviour. NO fail state and
 *    nothing that depicts harm — a wrong tap gets a kind "good
 *    checking" note, never a penalty.
 *  - Progression is completion-based and LOCAL ONLY: progress is a
 *    localStorage note on this device. No account, no child PII,
 *    nothing is sent anywhere — this component makes no fetch calls.
 *  - Every hazard explanation routes the child to the one safe
 *    action: tell a trusted adult. The game never teaches a child
 *    to fix a hazard.
 *  - Sound is a gentle WebAudio chime (never an alarm), behind an
 *    on/off control; a Listen button reads instructions and
 *    feedback aloud via the device's own speech synthesis
 *    (audio-assisted instructions, Phase 2/5) — all on-device.
 *  - Accessible alternative built in: every hotspot is a real
 *    button whose label names the object, so keyboard and
 *    screen-reader players play the same game.
 */

const STORE_KEY = "kids-spot-hazard-v1";

interface Feedback {
  kind: "intro" | "found" | "decoy" | "already" | "room-done";
  title: string;
  body: string;
  action?: string;
}

function parseProgress(raw: string | null): Record<string, string[]> {
  try {
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/* The saved finds are an outside system the render mirrors: the raw
   record is read through useSyncExternalStore (empty on the server and
   through hydration) and applied during the post-hydration re-render —
   the same first paint the mount effect produced. The subscription
   never fires; the snapshot is re-read on every render, and persist()'s
   own writes are recognized by their serialization, never re-applied. */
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

export default function SpotHazardGame() {
  const [screen, setScreen] = useState<"start" | "play" | "done">("start");
  const [roomIdx, setRoomIdx] = useState(0);
  const [found, setFound] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const [appliedRaw, setAppliedRaw] = useState<string | null | undefined>(undefined);
  if (appliedRaw !== storedRaw) {
    setAppliedRaw(storedRaw);
    if (storedRaw !== null && storedRaw !== JSON.stringify(found)) {
      setFound(parseProgress(storedRaw));
    }
  }

  const room: KidsRoom = SPOT_HAZARD_ROOMS[roomIdx];
  const foundHere = found[room.id] ?? [];
  const allFound = foundHere.length >= room.hazards.length;
  const roomsDone = SPOT_HAZARD_ROOMS.filter(
    (r) => (found[r.id] ?? []).length >= r.hazards.length,
  ).length;

  const persist = useCallback((next: Record<string, string[]>) => {
    setFound(next);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      /* local-only is best-effort; the game plays without it */
    }
  }, []);

  const chime = useCallback(
    (good: boolean) => {
      if (!soundOn) return;
      try {
        const Ctx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctx) return;
        audioRef.current ??= new Ctx();
        const ctx = audioRef.current;
        if (ctx.state === "suspended") void ctx.resume();
        const notes = good ? [523.25, 783.99] : [392.0];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          const t = ctx.currentTime + i * 0.12;
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(0.12, t + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.4);
        });
      } catch {
        /* sound is a garnish, never a dependency */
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
      /* listen is an aid; the text is always on screen too */
    }
  }, []);

  const startRoom = (idx: number) => {
    setRoomIdx(idx);
    const r = SPOT_HAZARD_ROOMS[idx];
    setFeedback({ kind: "intro", title: r.name, body: r.intro });
    setScreen("play");
  };

  const tapHazard = (hazardId: string) => {
    const hazard = room.hazards.find((h) => h.id === hazardId);
    if (!hazard) return;
    if (foundHere.includes(hazardId)) {
      setFeedback({
        kind: "already",
        title: `You already spotted: ${hazard.name}`,
        body: hazard.explanation,
        action: hazard.action,
      });
      return;
    }
    const nextFound = [...foundHere, hazardId];
    persist({ ...found, [room.id]: nextFound });
    chime(true);
    if (nextFound.length >= room.hazards.length) {
      setFeedback({
        kind: "room-done",
        title: `You found it: ${hazard.name}`,
        body: hazard.explanation,
        action: hazard.action,
      });
    } else {
      setFeedback({
        kind: "found",
        title: `You found it: ${hazard.name}`,
        body: hazard.explanation,
        action: hazard.action,
      });
    }
  };

  const tapDecoy = (decoyId: string) => {
    const decoy = room.decoys.find((d) => d.id === decoyId);
    if (!decoy) return;
    chime(false);
    setFeedback({ kind: "decoy", title: decoy.name, body: decoy.note });
  };

  const replayAll = () => {
    persist({});
    setFeedback(null);
    setScreen("start");
  };

  /* ------------------------------ start ------------------------------ */
  if (screen === "start") {
    return (
      <div className="kids-game">
        <div className="kids-game-card">
          <p className="kids-game-emoji" aria-hidden="true">🔎</p>
          <h2>{SPOT_HAZARD_META.title}</h2>
          <p className="kids-game-text">{SPOT_HAZARD_META.instructions}</p>
          <p className="kids-game-text">
            <b>{SPOT_HAZARD_META.ageGroup}.</b> No timers, no points — just
            spotting practice. Grown-ups fix hazards; kids spot them and tell.
          </p>
          <div className="kids-game-controls">
            <button
              type="button"
              className="kids-btn kids-btn-listen"
              onClick={() => speak(SPOT_HAZARD_META.instructions)}
            >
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
          </div>
          <h3 className="kids-game-subhead">Choose a room</h3>
          <div className="kids-room-picker">
            {SPOT_HAZARD_ROOMS.map((r, i) => {
              const done = (found[r.id] ?? []).length >= r.hazards.length;
              return (
                <button
                  key={r.id}
                  type="button"
                  className="kids-room-btn"
                  onClick={() => startRoom(i)}
                >
                  <span className="kids-room-btn-name">{r.name}</span>
                  <span className="kids-room-btn-state">
                    {done ? "✔ Checked — play again" : `${r.hazards.length} hazards to spot`}
                  </span>
                </button>
              );
            })}
          </div>
          {roomsDone > 0 && roomsDone < SPOT_HAZARD_ROOMS.length && (
            <p className="kids-game-text">
              Rooms checked so far: {roomsDone} of {SPOT_HAZARD_ROOMS.length}. Your
              progress is kept on this device only.
            </p>
          )}
          {roomsDone >= SPOT_HAZARD_ROOMS.length && (
            <div className="kids-game-controls">
              <button type="button" className="kids-btn" onClick={() => setScreen("done")}>
                ⭐ See your completion page
              </button>
              <button type="button" className="kids-btn kids-btn-plain" onClick={replayAll}>
                Play all over again
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ------------------------------ done ------------------------------- */
  if (screen === "done") {
    return (
      <div className="kids-game">
        <div className="kids-game-card kids-game-done">
          <p className="kids-game-emoji" aria-hidden="true">⭐⭐⭐</p>
          <h2>Every room is checked!</h2>
          <p className="kids-game-text">
            You spotted every hazard in the kitchen, the living room, the
            bedroom, the garage, and the classroom. That is what a Junior Fire
            Academy spotter does: look carefully, and tell a trusted adult.
          </p>
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={replayAll}>
              🔁 Play again
            </button>
            <Link className="kids-btn kids-btn-plain" href="/start-here/kids-corner">
              Back to Kids Corner
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------ play ------------------------------- */
  return (
    <div className="kids-game">
      <div className="kids-game-card">
        <div className="kids-game-topbar">
          <h2>{room.name}</h2>
          <div className="kids-game-controls">
            <button
              type="button"
              className="kids-btn kids-btn-sound"
              aria-pressed={soundOn}
              onClick={() => setSoundOn((v) => !v)}
            >
              {soundOn ? "🔔 On" : "🔕 Off"}
            </button>
            <button
              type="button"
              className="kids-btn kids-btn-plain"
              onClick={() => setScreen("start")}
            >
              Rooms
            </button>
          </div>
        </div>
        <p className="kids-game-progress" role="status">
          Room check: {foundHere.length} of {room.hazards.length} hazards spotted
          {allFound ? " — this room is checked! ✔" : ""}
        </p>

        <div className="kids-scene-box">
          <RoomScene roomId={room.id} />
          {room.hazards.map((h) => {
            const isFound = foundHere.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                className={`kids-hotspot${isFound ? " is-found" : ""}`}
                style={{
                  left: `${h.spot.x}%`,
                  top: `${h.spot.y}%`,
                  width: `${h.spot.w}%`,
                  height: `${h.spot.h}%`,
                }}
                aria-label={isFound ? `${h.name} — spotted` : h.name}
                onClick={() => tapHazard(h.id)}
              >
                {isFound && (
                  <span className="kids-hotspot-check" aria-hidden="true">✔</span>
                )}
              </button>
            );
          })}
          {room.decoys.map((d) => (
            <button
              key={d.id}
              type="button"
              className="kids-hotspot"
              style={{
                left: `${d.spot.x}%`,
                top: `${d.spot.y}%`,
                width: `${d.spot.w}%`,
                height: `${d.spot.h}%`,
              }}
              aria-label={d.name}
              onClick={() => tapDecoy(d.id)}
            />
          ))}
        </div>

        <div className="kids-feedback" role="status" aria-live="polite">
          {feedback ? (
            <>
              <h3>{feedback.title}</h3>
              <p>{feedback.body}</p>
              {feedback.action && <p className="kids-feedback-action">🧑 {feedback.action}</p>}
              <button
                type="button"
                className="kids-btn kids-btn-listen"
                onClick={() =>
                  speak(`${feedback.title}. ${feedback.body} ${feedback.action ?? ""}`)
                }
              >
                🔊 Hear it
              </button>
            </>
          ) : (
            <p>{room.intro}</p>
          )}
        </div>

        {allFound && (
          <div className="kids-game-controls">
            {roomIdx < SPOT_HAZARD_ROOMS.length - 1 ? (
              <button type="button" className="kids-btn" onClick={() => startRoom(roomIdx + 1)}>
                Next room: {SPOT_HAZARD_ROOMS[roomIdx + 1].name} →
              </button>
            ) : roomsDone >= SPOT_HAZARD_ROOMS.length ? (
              <button type="button" className="kids-btn" onClick={() => setScreen("done")}>
                ⭐ Finish — every room checked!
              </button>
            ) : (
              <button type="button" className="kids-btn" onClick={() => setScreen("start")}>
                Pick another room
              </button>
            )}
          </div>
        )}
        <p className="kids-game-fineprint">
          Made for practice on this device. Nothing about your play is sent
          anywhere or saved on a server.
        </p>
      </div>
    </div>
  );
}
