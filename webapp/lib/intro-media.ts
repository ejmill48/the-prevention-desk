/**
 * INTRO MEDIA — the seated walk-through recordings and film
 * sequences for the five Intro units (seating cure, Nov 14,
 * 2026). Asset paths + the player-face data, of record:
 *
 * AUDIO: the five recordings cleared whole by QA's ear
 * (Intros 2/3/5 on the production read; Intros 1 + 4 on the
 * re-take verdict — take 2 for both, print scripts never
 * changed). The files under public/audio/ are byte-identical
 * to custody (files/walkthrough-audio-2026-11-14/):
 *   intro-1  sha256 0f41f307…  (take 2, cured)  165.9 s
 *   intro-2  sha256 1b7dae2f…                   144.3 s
 *   intro-3  sha256 c996f242…                   131.3 s
 *   intro-4  sha256 b573242c…  (take 2, cured)  131.6 s
 *   intro-5  sha256 e02b091d…                    81.1 s
 * DURATIONS PRINT MEASURED (CD's printed-form ruling): the
 * m:ss below is QA's measured set of record — 2:46 · 2:24 ·
 * 2:11 · 2:12 · 1:21 — and the section titles in lib/intron.ts
 * carry the same figures. The ~5/~3-minute claim form is
 * retired.
 *
 * Each LINE is the narration's own opening, lifted verbatim
 * from the first paragraph of the unit's script in
 * lib/intron.ts (the load-bearing line of the paragraph,
 * where the paragraph opens with label sentences the line
 * follows them) — the player face's one line, per CD's form:
 * title · one line · player · duration, nothing more.
 *
 * FILM: Intro 1's three generated smoke-motion clips (QA
 * physics read PASS) seat at Scene 2's clip cards; Intros
 * 2–5's photographic sequences (QA beat-plate verification
 * PASS) seat at their scenario's scene in beat order. The
 * two v2 substitutions of record are the seated files:
 * Intro 4 Beat 3 = the v2 FOCUS FALLOFF plate · Intro 5
 * Plate 1 = the v2 CROP per Eric's ruling. The retired v1s
 * are NOT seated. Files under public/film/ are byte-identical
 * to custody (files/brand/intro-films-2026-11-14/).
 */

export interface IntroAudioSeat {
  src: string;
  /** Measured duration of the seated file, m:ss. */
  duration: string;
  /** The face's one line — verbatim from the script's first paragraph. */
  line: string;
}

export const INTRO_AUDIO: Record<1 | 2 | 3 | 4 | 5, IntroAudioSeat> = {
  1: {
    src: "/audio/intro-1-walkthrough.mp3",
    duration: "2:46",
    line: "This is Firefighter I, lesson one — and the whole lesson is one idea: fire moves, and your job is to know where it's going before it gets there.",
  },
  2: {
    src: "/audio/intro-2-walkthrough.mp3",
    duration: "2:24",
    line: "Level I taught you to do the work as a member of a team.",
  },
  3: {
    src: "/audio/intro-3-walkthrough.mp3",
    duration: "2:11",
    line: "Before an inspector opens a code book on a building, they have already read it — what it's made of, how it carries itself, what a fire will do inside it.",
  },
  4: {
    src: "/audio/intro-4-walkthrough.mp3",
    duration: "2:12",
    line: "It is NFPA's professional certification for the fire inspector — three old levels, consolidated into one — and it is earned twice: once in a testing center, and once in the field, on the same clock.",
  },
  5: {
    src: "/audio/intro-5-walkthrough.mp3",
    duration: "1:21",
    line: "Speaking sprinklers. Lesson one — the language itself, in four families.",
  },
};

/** The transcript's head line, standing form: the basis
 *  statement the face has always printed for these scripts —
 *  the script is the walk-through's full text form, word for
 *  word what the recording says — conformed to the seated
 *  present and moved inside the Transcript door (CD's
 *  printed-form ruling: the basis prints at the transcript's
 *  head, before the first narration line). */
export const INTRO_TRANSCRIPT_BASIS =
  "This transcript stands as the walk-through's full text form, word for word what the recording says.";

/** Intro 1, Scene 2 — the three smoke clips, at their clip cards. */
export const INTRO1_CLIP_FILMS: Record<"clip1" | "clip2" | "clip3", string> = {
  clip1: "/film/intro-1-clip-1.mp4",
  clip2: "/film/intro-1-clip-2.mp4",
  clip3: "/film/intro-1-clip-3.mp4",
};

export interface ScenarioPlate {
  src: string;
  /** CD's beat name, as delivered. */
  caption: string;
}

/** Intro 2 — The Coordinated Attack: the beats in order. */
export const INTRO2_PLATES: ScenarioPlate[] = [
  { src: "/film/intro-2-beat-1.jpg", caption: "Beat 1 — The Approach" },
  { src: "/film/intro-2-beat-2.jpg", caption: "Beat 2 — The Hallway Entry" },
  { src: "/film/intro-2-beat-3.jpg", caption: "Beat 3 — The Roof Team in Position" },
  { src: "/film/intro-2-beat-4.jpg", caption: "Beat 4 — The Door" },
];

/** Intro 3 — The Change-of-Occupancy Walk: the walk in order. */
export const INTRO3_PLATES: ScenarioPlate[] = [
  { src: "/film/intro-3-beat-1.jpg", caption: "Beat 1 — Street and Parapet" },
  { src: "/film/intro-3-beat-2.jpg", caption: "Beat 2 — The Shell" },
  { src: "/film/intro-3-beat-3.jpg", caption: "Beat 3 — The Joist Interior" },
  { src: "/film/intro-3-beat-4.jpg", caption: "Beat 4 — Mezzanine and Showroom Floor" },
];

/** Intro 4 — The New Inspector's Application (Beat 3 = the v2 FOCUS FALLOFF plate). */
export const INTRO4_PLATES: ScenarioPlate[] = [
  { src: "/film/intro-4-beat-1.jpg", caption: "Beat 1 — The Bureau Office" },
  { src: "/film/intro-4-beat-2.jpg", caption: "Beat 2 — The Posting" },
  { src: "/film/intro-4-beat-3.jpg", caption: "Beat 3 — The Application" },
];

/** Intro 5 — The Riser Room (Plate 1 = the v2 CROP per Eric's ruling). */
export const INTRO5_PLATES: ScenarioPlate[] = [
  { src: "/film/intro-5-plate-1.jpg", caption: "Plate 1 — The Riser Room" },
  { src: "/film/intro-5-plate-2.jpg", caption: "Plate 2 — The Gauges" },
  { src: "/film/intro-5-plate-3.jpg", caption: "Plate 3 — Trim: OS&Y Control Valve" },
  { src: "/film/intro-5-plate-4.jpg", caption: "Plate 4 — Trim: Switches" },
];
