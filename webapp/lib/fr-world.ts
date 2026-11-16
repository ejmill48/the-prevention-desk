/**
 * lib/fr-world.ts — FIRE & RESCUE: THE WORLD — RING 1 HUB DOORS +
 * THE DAY/NIGHT + WEATHER STATE (Stage 2, Nov 10, 2026). PURE.
 *
 * THE WORLD IS A VIEW (Step 4 paper, Part B.2 rule 4): a door
 * exists in the hub when the character's career makes it real —
 * unpopulated phases are ABSENT, never greyed. A door with
 * nothing behind it does not render.
 *
 * RING 1 GEOGRAPHY (GDD §7): Station 1 · the academy · City Hall
 * hiring office · the hospital · first-due residential/commercial.
 * The city name is a PROPOSAL (Alder Falls) — Eric's naming pass
 * pending; it is carried here as a proposal, printed nowhere as
 * settled.
 *
 * THE STAGE 2 DOOR CENSUS (printed whole — this is the charge's
 * centerpiece proof):
 *   RENDERED (a real face/system stands behind each):
 *   - Character creation → /lab/fire-rescue/create — the creation
 *     face + the character service stand behind it.
 *   - Training → the hub's Training room — the face keyed to the
 *     SEATED curriculum table (lib/fr-curriculum.ts, §16).
 *   - Station 1 → the hub's Station room — the character's record
 *     + career state stand behind it (the station face reads the
 *     character service; in Stage 2 that is honestly what the
 *     station holds: the recruit's record, uniform state, and
 *     plate descriptor).
 *   ABSENT (no door renders — nothing real stands behind one yet):
 *   - City Hall hiring office — hiring is Chapter 1 / Stage 3,
 *     out of Stage 2's scope. Absent, not greyed.
 *   - The hospital — EMS content is a later stage. Absent.
 *   - First-due residential/commercial — no mission engine exists
 *     yet to stand behind a call door. Absent.
 *
 * WORLD STATE: day/night + weather as STATE the mission engine
 * reads (the charge's honest scope). `worldStateAt` derives the
 * state deterministically from the clock. NO mission engine
 * exists yet to read it — the module says so, the hub face
 * displays the state AS STATE (labelled), never as gameplay.
 */

export const FR_CITY_NAME_PROPOSAL = "Alder Falls";

export interface FrDoor {
  id: string;
  label: string;
  /** The in-hub room the door opens (the hub's own views), or the
   * route it leads to. Every value resolves to a real face/system
   * — the harness census proves it. */
  room: "station" | "training" | "create";
  /** What real face/system stands behind the door, stated plainly. */
  behind: string;
}

export const FR_RING1_DOORS: readonly FrDoor[] = [
  {
    id: "create",
    label: "Create your firefighter",
    room: "create",
    behind: "The creation face (app/lab/fire-rescue/create) and the character service (lib/fr-character.server.ts) stand behind this door.",
  },
  {
    id: "station",
    label: "Station 1",
    room: "station",
    behind: "The Station room stands behind this door: it reads the character service — the recruit's record, uniform state, career chapter, and plate descriptor.",
  },
  {
    id: "training",
    label: "Training",
    room: "training",
    behind: "The Training room stands behind this door: the face keyed to the seated curriculum table (lib/fr-curriculum.ts) — the website's own tracks, sources, editions, and verification records (§16).",
  },
];

/** Ring 1 places that render NO door in Stage 2, with the reason —
 * printed in the record so the absence is accounted, not hidden. */
export const FR_RING1_ABSENT: readonly { place: string; reason: string }[] = [
  { place: "City Hall hiring office", reason: "Hiring is Chapter 1 (Stage 3) — out of Stage 2's scope; unpopulated phases are absent, never greyed (GDD §14)." },
  { place: "The hospital", reason: "EMS content is a later stage; no hospital face/system exists yet." },
  { place: "First-due residential / commercial", reason: "No mission engine exists yet to stand behind a call door; day/night + weather state exists for it to read when it is built." },
];

/* ── world state ──────────────────────────────────────────────── */

export type FrPhase = "day" | "night";
export type FrWeather = "clear" | "rain" | "fog";

export interface FrWorldState {
  phase: FrPhase;
  weather: FrWeather;
  /** The hour the state was derived from (0–23, local to the Date). */
  hour: number;
}

/** Deterministic world state from a clock reading: phase from the
 * hour (06:00–17:59 day, otherwise night); weather from a dated
 * seed (day-of-year + year), stable for a whole calendar day. */
export function worldStateAt(at: Date): FrWorldState {
  const hour = at.getHours();
  const phase: FrPhase = hour >= 6 && hour < 18 ? "day" : "night";
  const start = Date.UTC(at.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.UTC(at.getFullYear(), at.getMonth(), at.getDate()) - start) / 86400000);
  const seed = (dayOfYear * 31 + at.getFullYear()) % 5;
  const weather: FrWeather = seed === 3 ? "rain" : seed === 4 ? "fog" : "clear";
  return { phase, weather, hour };
}

export function frWorldStateLabel(s: FrWorldState): string {
  const w = s.weather === "clear" ? "Clear" : s.weather === "rain" ? "Rain" : "Fog";
  return `${s.phase === "day" ? "Day" : "Night"} · ${w}`;
}
