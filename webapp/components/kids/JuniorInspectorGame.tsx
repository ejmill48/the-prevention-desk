"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RoomScene } from "@/components/kids/KidsArt";
import { JUNIOR_INSPECTOR_ROOMS, type KidsHazard } from "@/lib/kids";
import { KIDS_KEYS } from "@/lib/kids-progress";

/**
 * Junior Fire Inspector — prompt Phase 5 Game 5 (Dev Tranche 3).
 *
 * Inspector Ember leads a pretend inspection of two places — a home
 * kitchen and a classroom. The child works her CHECKLIST: each
 * entry names what to check, and tapping the matching hazard in
 * the scene checks it off with its inspection-grain explanation.
 * The inspection data is Junior's own (JUNIOR_INSPECTOR_ROOMS in
 * lib/kids.ts, authored for this game — NF-5 cure, Nov 13, 2026);
 * Spot the Fire Hazard's rooms are a different game's dataset and
 * are never imported here.
 *
 * The frame is the prompt's own: recognize hazards and notify
 * adults — never perform real inspections. Every found hazard ends
 * at the same action: tell the grown-up in charge, who fixes it.
 * Binding rules: no timers, no scores (the checklist counts
 * completion only), no fail state, nothing depicting harm. Found
 * state is session-only; finishing both inspections leaves one
 * device-local completion note for the Passport.
 */

const CHECKLIST_LABELS: Record<string, string> = {
  "junior-kitchen-handles": "Check the stove and the pot handles",
  "junior-kitchen-strip": "Check the plugs by the counter",
  "junior-kitchen-alarm": "Check the smoke alarm",
  "junior-classroom-sign": "Check the sign over the door",
  "junior-classroom-plugs": "Check the plugs at the teacher's desk",
  "junior-classroom-extinguisher": "Check the fire extinguisher's home",
};

const VENUES = [
  {
    roomId: "kitchen",
    name: "A Home Kitchen",
    intro: "Ember's first stop is a family's kitchen. Work the checklist — check each thing the way an inspector would.",
  },
  {
    roomId: "classroom",
    name: "A Classroom",
    intro: "Next, a classroom. Same checklist habit: check each thing carefully, and tell the grown-up in charge.",
  },
] as const;

const INSTRUCTIONS =
  "Help Inspector Ember inspect two places. For each line on her checklist, find the hazard in the picture and tap it. When the whole checklist is checked, the inspection is complete!";

interface Feedback {
  title: string;
  body: string;
  action?: string;
}

export default function JuniorInspectorGame() {
  const [screen, setScreen] = useState<"start" | "play" | "done">("start");
  const [venueIdx, setVenueIdx] = useState(0);
  const [found, setFound] = useState<Record<string, string[]>>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const venue = VENUES[venueIdx];
  const room = JUNIOR_INSPECTOR_ROOMS.find((r) => r.id === venue.roomId);
  const hazards: KidsHazard[] = room?.hazards ?? [];
  const foundHere = found[venue.roomId] ?? [];
  const venueDone = hazards.length > 0 && foundHere.length >= hazards.length;
  const totalItems = VENUES.reduce(
    (sum, v) => sum + (JUNIOR_INSPECTOR_ROOMS.find((r) => r.id === v.roomId)?.hazards.length ?? 0),
    0,
  );
  const totalFound = Object.values(found).reduce((sum, ids) => sum + ids.length, 0);
  const allDone = totalFound >= totalItems && totalItems > 0;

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

  useEffect(() => {
    if (allDone && screen === "play") {
      try {
        window.localStorage.setItem(KIDS_KEYS.juniorInspector, "done");
      } catch {
        /* the game plays the same without the note */
      }
    }
  }, [allDone, screen]);

  const tapHazard = (hazard: KidsHazard) => {
    if (foundHere.includes(hazard.id)) {
      setFeedback({ title: `Already checked: ${hazard.name}`, body: hazard.explanation, action: hazard.action });
      return;
    }
    chime(true);
    setFound({ ...found, [venue.roomId]: [...foundHere, hazard.id] });
    setFeedback({ title: `Checked off: ${hazard.name}`, body: hazard.explanation, action: hazard.action });
  };

  const tapDecoy = (name: string, noteText: string) => {
    chime(false);
    setFeedback({ title: name, body: noteText });
  };

  if (screen === "start") {
    return (
      <div className="kids-game">
        <div className="kids-game-card">
          <p className="kids-game-emoji" aria-hidden="true">🔍</p>
          <h2>Junior Fire Inspector</h2>
          <p className="kids-game-text">{INSTRUCTIONS}</p>
          <p className="kids-game-text">
            <b>Ages 4–8, with a grown-up nearby.</b> No timers, no points — a
            checklist, checked carefully. This is a pretend inspection for
            learning; real inspections are Inspector Ember&apos;s grown-up job.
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
              Start inspecting →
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
          <p className="kids-game-emoji" aria-hidden="true">🔍✔️</p>
          <h2>Inspection complete, Junior Inspector!</h2>
          <p className="kids-game-text">
            You worked Ember&apos;s whole checklist in both places: you found
            every hazard and learned what to do — tell the grown-up in charge,
            who fixes it. That careful looking is the heart of prevention.
          </p>
          <div className="kids-game-controls">
            <Link className="kids-btn" href="/kids-corner/passport">
              📕 See your Passport stamp
            </Link>
            <button
              type="button"
              className="kids-btn kids-btn-plain"
              onClick={() => {
                setFound({});
                setVenueIdx(0);
                setFeedback(null);
                setScreen("play");
              }}
            >
              🔁 Inspect again
            </button>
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
          <h2>{venue.name}</h2>
          <div className="kids-game-controls">
            <button
              type="button"
              className="kids-btn kids-btn-sound"
              aria-pressed={soundOn}
              onClick={() => setSoundOn((v) => !v)}
            >
              {soundOn ? "🔔 On" : "🔕 Off"}
            </button>
          </div>
        </div>
        <p className="kids-game-text">{venue.intro}</p>

        <div className="kids-room-picker" aria-label="Inspection places">
          {VENUES.map((v, i) => {
            const vHazards = JUNIOR_INSPECTOR_ROOMS.find((r) => r.id === v.roomId)?.hazards ?? [];
            const vDone = (found[v.roomId] ?? []).length >= vHazards.length && vHazards.length > 0;
            return (
              <button
                key={v.roomId}
                type="button"
                className="kids-room-btn"
                onClick={() => {
                  setVenueIdx(i);
                  setFeedback(null);
                }}
                aria-current={venueIdx === i ? "true" : undefined}
              >
                <span className="kids-room-btn-name">{v.name}</span>
                <span className="kids-room-btn-state">{vDone ? "✔ Inspected" : "Not inspected yet"}</span>
              </button>
            );
          })}
        </div>

        <div className="kids-scene-box">
          <RoomScene roomId={venue.roomId} />
          {hazards.map((h) => {
            const isFound = foundHere.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                className={`kids-hotspot${isFound ? " is-found" : ""}`}
                style={{ left: `${h.spot.x}%`, top: `${h.spot.y}%`, width: `${h.spot.w}%`, height: `${h.spot.h}%` }}
                aria-label={isFound ? `${h.name} — checked off` : h.name}
                onClick={() => tapHazard(h)}
              >
                {isFound && <span className="kids-hotspot-check" aria-hidden="true">✔</span>}
              </button>
            );
          })}
          {(room?.decoys ?? []).map((d) => (
            <button
              key={d.id}
              type="button"
              className="kids-hotspot"
              style={{ left: `${d.spot.x}%`, top: `${d.spot.y}%`, width: `${d.spot.w}%`, height: `${d.spot.h}%` }}
              aria-label={d.name}
              onClick={() => tapDecoy(d.name, d.note)}
            />
          ))}
        </div>

        <div className="kids-inspector-checklist">
          <h3>📋 Ember&apos;s checklist — {venue.name}</h3>
          <ul>
            {hazards.map((h) => {
              const isFound = foundHere.includes(h.id);
              return (
                <li key={h.id} className={isFound ? "is-checked" : ""}>
                  <span aria-hidden="true">{isFound ? "☑️" : "⬜"}</span>{" "}
                  {CHECKLIST_LABELS[h.id] ?? h.name}
                  {isFound && <span className="kids-checklist-found"> — found: {h.name}</span>}
                </li>
              );
            })}
          </ul>
          <p className="kids-game-progress" role="status">
            Checklist: {foundHere.length} of {hazards.length} checked
            {venueDone ? " — this place is inspected! ✔" : ""}
          </p>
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
                onClick={() => speak(`${feedback.title}. ${feedback.body} ${feedback.action ?? ""}`)}
              >
                🔊 Hear it
              </button>
            </>
          ) : (
            <p>Tap something in the picture that matches a checklist line.</p>
          )}
        </div>

        {allDone ? (
          <div className="kids-game-controls">
            <button type="button" className="kids-btn" onClick={() => setScreen("done")}>
              ⭐ Finish — both places inspected!
            </button>
          </div>
        ) : venueDone && venueIdx < VENUES.length - 1 ? (
          <div className="kids-game-controls">
            <button
              type="button"
              className="kids-btn"
              onClick={() => {
                setVenueIdx(venueIdx + 1);
                setFeedback(null);
              }}
            >
              Next place: {VENUES[venueIdx + 1].name} →
            </button>
          </div>
        ) : null}
        <p className="kids-game-fineprint">
          A pretend inspection for learning. Real home-safety inspections are
          done by grown-up inspectors like Ember.
        </p>
      </div>
    </div>
  );
}
