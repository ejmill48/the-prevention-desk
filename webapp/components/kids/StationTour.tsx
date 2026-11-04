"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { TourScene } from "@/components/kids/TourArt";
import { KIDS_KEYS } from "@/lib/kids-progress";

/**
 * Explore the Fire Station — the 2D virtual station tour
 * (prompt Phase 7; Dev Tranche 3, 2026-10-23).
 *
 * Seven tour areas, each a simple drawn scene with three clickable
 * objects. Every object teaches one small, canon-tied fact and
 * routes back to the crew member who works there. The Dispatch Room
 * is an educational exhibit only — it explains how emergency calls
 * reach responders and carries no door to any live tool.
 *
 * Binding rules (same room law as every Kids surface): no timers,
 * no scores, no fail states; visited areas are remembered ONLY in
 * this browser's local storage (the Passport reads them on this
 * device); narration is the device's own speech synthesis behind
 * Listen buttons, with the same text always on screen (the Phase 7
 * subtitles + text alternative: the full text tour below the scenes
 * carries every area and every fact in words). Sound effects are
 * the room's gentle chime only — never an alarm. Reduced motion is
 * the room-wide CSS system; nothing in the tour moves on its own.
 */

export interface TourObject {
  id: string;
  name: string;
  fact: string;
  spot: { x: number; y: number; w: number; h: number };
}

export interface TourArea {
  id: string;
  name: string;
  emoji: string;
  host: string;
  intro: string;
  objects: TourObject[];
}

export const TOUR_AREAS: TourArea[] = [
  {
    id: "apparatus-bay",
    name: "The Apparatus Bay",
    emoji: "🚒",
    host: "Captain Blaze",
    intro: "This big garage is called the apparatus bay. The trucks sleep here, ready to go.",
    objects: [
      {
        id: "bay-engine",
        name: "The fire engine",
        fact: "The fire engine carries water, hose, ladders, and firefighters. When a call comes in, this is where the crew climbs aboard.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "bay-hose",
        name: "The hose coil",
        fact: "Water travels through the hose to the fire. After every call, the crew washes the hose and coils it neatly, ready for next time.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "bay-ladder",
        name: "The ladder",
        fact: "The ladder helps firefighters reach high places, like rooftops and tall windows. It leans safely and is checked before every climb.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "training-room",
    name: "The Training Room",
    emoji: "🎓",
    host: "Captain Blaze",
    intro: "Firefighters go to school forever! This is where the crew studies and practices.",
    objects: [
      {
        id: "training-screen",
        name: "The lesson screen",
        fact: "The crew watches lessons and practices safety skills here every week, so they are ready for any call.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "training-kit",
        name: "The practice kit",
        fact: "This practice kit lets the crew rehearse helping skills — like bandaging — on pretend patients, never on real people who are hurt.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "training-maps",
        name: "The map table",
        fact: "Crews study maps of their neighborhoods so they know every street, school, and hydrant before a call ever comes.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "gear-room",
    name: "The Gear Room",
    emoji: "🧥",
    host: "The Rookie",
    intro: "Every firefighter's protective gear waits here, lined up and ready to wear in seconds.",
    objects: [
      {
        id: "gear-coat",
        name: "The turnout coat and pants",
        fact: "Turnout coat and pants are thick, strong clothes that guard a firefighter against heat. The bright stripes help the crew see each other.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "gear-airpack",
        name: "The air pack",
        fact: "The air pack gives a firefighter clean air to breathe in smoke. Its mask seals tight to the face, so only clean air gets in.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "gear-helmet",
        name: "The helmet",
        fact: "The helmet protects a firefighter's head. Under all this gear is a helper — that is why firefighters may look big and different, and that is okay.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "prevention-office",
    name: "The Fire Prevention Office",
    emoji: "🔍",
    host: "Inspector Ember",
    intro: "Inspector Ember works here. Her job is stopping fires before they ever start.",
    objects: [
      {
        id: "prevention-alarm",
        name: "The smoke alarm display",
        fact: "Ember helps families check their smoke alarms. Every bedroom needs one, and grown-ups test them once a month.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "prevention-clipboard",
        name: "The inspection checklist",
        fact: "Ember carries a checklist when she visits homes and schools. She checks doors, alarms, and exits, and helps grown-ups fix anything she finds.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "prevention-magnifier",
        name: "The magnifying glass",
        fact: "Inspectors look closely — spotting hazards is their superpower. You are practicing the same skill in Spot the Fire Hazard.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "ems-room",
    name: "The EMS Room",
    emoji: "💓",
    host: "Medic Max",
    intro: "Medic Max keeps his helping gear here, ready for anyone who is hurt or feels sick.",
    objects: [
      {
        id: "ems-bag",
        name: "The medical bag",
        fact: "Max's bag carries bandages and tools that help people. The wavy line on it is a heartbeat line — it stands for caring for people's hearts and health.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "ems-stretcher",
        name: "The stretcher",
        fact: "A stretcher is a rolling bed. It helps EMTs carry someone who is hurt gently and safely to the ambulance.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "ems-monitor",
        name: "The heart monitor picture",
        fact: "This picture shows a heartbeat as a wavy line. EMTs use real monitors to watch how a heart is beating while they help.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "station-kitchen",
    name: "The Station Kitchen",
    emoji: "🍳",
    host: "Captain Blaze",
    intro: "Firefighters live at the station on their work days, so it has a kitchen just like home — with the same safety rules.",
    objects: [
      {
        id: "kitchen-stove",
        name: "The stove",
        fact: "Grown-ups do all the cooking here, just like at home. Things that can burn stay away from the stove, and the stove is never left alone while it is on.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "kitchen-table",
        name: "The crew table",
        fact: "The crew eats together at this table like a family. When a call comes in, meals stop — helping people comes first, and dinner waits.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "kitchen-alarm",
        name: "The smoke alarm",
        fact: "A smoke alarm watches over the station kitchen, day and night. If it beeps, everyone gets out and stays out — even firefighters follow the same rule.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
  {
    id: "dispatch-room",
    name: "The Dispatch Room",
    emoji: "📞",
    host: "The Rookie",
    intro: "This quiet room is where emergency calls arrive. Let us see how a call becomes help on the way.",
    objects: [
      {
        id: "dispatch-map",
        name: "The big map",
        fact: "Dispatchers look at a big map of the whole town. They choose the closest firefighters and EMTs, so help arrives as fast as it safely can.",
        spot: { x: 6, y: 30, w: 24, h: 48 },
      },
      {
        id: "dispatch-phone",
        name: "The phones and headset",
        fact: "When someone calls 9-1-1, a dispatcher answers. Dispatchers are calm helpers who ask what is happening and where help is needed — and real 9-1-1 is only for real emergencies, never for practice.",
        spot: { x: 38, y: 30, w: 24, h: 48 },
      },
      {
        id: "dispatch-radio",
        name: "The radio",
        fact: "Dispatchers talk to the crews by radio. They tell the firefighters and EMTs where to go and what to expect when they arrive.",
        spot: { x: 70, y: 30, w: 24, h: 48 },
      },
    ],
  },
];

export const TOUR_AREA_IDS = TOUR_AREAS.map((a) => a.id);

function parseVisited(raw: string | null): string[] {
  try {
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => TOUR_AREA_IDS.includes(id)) : [];
  } catch {
    return [];
  }
}

/* The visited-areas note is an outside system the render mirrors: the
   raw record is read through useSyncExternalStore (empty on the server
   and through hydration) and applied during the post-hydration
   re-render — the same first paint the mount effect produced. The
   subscription never fires; the snapshot is re-read on every render,
   and openArea's own writes are recognized by their serialization,
   never re-applied. */
function subscribeNever(): () => void {
  return () => {};
}
function readStoredRaw(): string | null {
  try {
    return window.localStorage.getItem(KIDS_KEYS.tour);
  } catch {
    return null;
  }
}

export default function StationTour() {
  const [areaIdx, setAreaIdx] = useState<number | null>(null);
  const [fact, setFact] = useState<TourObject | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<AudioContext | null>(null);

  const storedRaw = useSyncExternalStore(subscribeNever, readStoredRaw, () => null);
  const [appliedRaw, setAppliedRaw] = useState<string | null | undefined>(undefined);
  if (appliedRaw !== storedRaw) {
    setAppliedRaw(storedRaw);
    if (storedRaw !== null && storedRaw !== JSON.stringify(visited)) {
      setVisited(parseVisited(storedRaw));
    }
  }

  const speak = useCallback((text: string) => {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch {
      /* the text is always on screen too */
    }
  }, []);

  const chime = useCallback(() => {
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
      osc.frequency.value = 659.25;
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
  }, [soundOn]);

  const openArea = (idx: number) => {
    const area = TOUR_AREAS[idx];
    setAreaIdx(idx);
    setFact(null);
    if (!visited.includes(area.id)) {
      const next = [...visited, area.id];
      setVisited(next);
      try {
        window.localStorage.setItem(KIDS_KEYS.tour, JSON.stringify(next));
      } catch {
        /* the tour works without the note */
      }
    }
  };

  const area = areaIdx === null ? null : TOUR_AREAS[areaIdx];
  const allVisited = TOUR_AREAS.every((a) => visited.includes(a.id));

  return (
    <div className="kids-game">
      <div className="kids-game-card">
        <p className="kids-game-emoji" aria-hidden="true">🚒</p>
        <h2>Explore the Fire Station</h2>
        <p className="kids-game-text">
          Pick a place in the station, then tap the things inside to learn what
          they do. Visit all seven places to earn your Fire Station Explorer
          stamp in the Passport.
        </p>
        <p className="kids-game-progress" role="status">
          Places visited: {visited.length} of {TOUR_AREAS.length}
          {allVisited ? " — you explored the whole station! 🎉" : ""}
        </p>
        <div className="kids-game-controls">
          <button
            type="button"
            className="kids-btn kids-btn-sound"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((v) => !v)}
          >
            {soundOn ? "🔔 Sounds: on" : "🔕 Sounds: off"}
          </button>
        </div>
        <div className="kids-room-picker" role="list" aria-label="Station places">
          {TOUR_AREAS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className="kids-room-btn"
              onClick={() => openArea(i)}
              aria-current={areaIdx === i ? "true" : undefined}
            >
              <span className="kids-room-btn-name">{a.emoji} {a.name}</span>
              <span className="kids-room-btn-state">
                {visited.includes(a.id) ? "✔ Visited — look again" : `Meet ${a.host}`}
              </span>
            </button>
          ))}
        </div>

        {area && (
          <div className="kids-tour-area">
            <h3 className="kids-game-subhead">{area.emoji} {area.name} — with {area.host}</h3>
            <p className="kids-game-text">{area.intro}</p>
            <div className="kids-scene-box">
              <TourScene areaId={area.id} />
              {area.objects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  className="kids-hotspot"
                  style={{
                    left: `${obj.spot.x}%`,
                    top: `${obj.spot.y}%`,
                    width: `${obj.spot.w}%`,
                    height: `${obj.spot.h}%`,
                  }}
                  aria-label={obj.name}
                  onClick={() => {
                    setFact(obj);
                    chime();
                  }}
                />
              ))}
            </div>
            <div className="kids-feedback" role="status" aria-live="polite">
              {fact ? (
                <>
                  <h3>{fact.name}</h3>
                  <p>{fact.fact}</p>
                  <button
                    type="button"
                    className="kids-btn kids-btn-listen"
                    onClick={() => speak(`${fact.name}. ${fact.fact}`)}
                  >
                    🔊 Hear it
                  </button>
                </>
              ) : (
                <p>Tap something in the picture to learn about it.</p>
              )}
            </div>
          </div>
        )}

        {allVisited && (
          <div className="kids-game-controls">
            <Link className="kids-btn" href="/start-here/kids-corner/passport">
              📕 See your Passport stamp
            </Link>
          </div>
        )}
        <p className="kids-game-fineprint">
          The Dispatch Room on this tour is a pretend visit that teaches how
          emergency calls work. It is not connected to any real dispatch or
          calling system.
        </p>
      </div>

      <section className="kids-grownups" aria-label="The whole tour in words">
        <h2>The whole tour in words</h2>
        <p>
          Prefer reading, or using a screen reader? Every place and every fact
          on the tour is written out here — nothing is picture-only.
        </p>
        {TOUR_AREAS.map((a) => (
          <div key={a.id}>
            <h3>{a.emoji} {a.name} — with {a.host}</h3>
            <p>{a.intro}</p>
            <ul>
              {a.objects.map((o) => (
                <li key={o.id}>
                  <b>{o.name}.</b> {o.fact}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
