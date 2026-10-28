/**
 * Kids Corner — device-local progress keys + Passport badge table
 * (prompt Phase 9; Dev Tranche 3, 2026-10-23).
 *
 * Every key below lives ONLY in the visitor's own browser storage
 * on their own device. Each holds completion facts about activities
 * ("this game was finished", "this lesson was marked done") — never
 * a name, never an identifier, never anything personal, and nothing
 * is ever sent to a server: no Kids component makes a network call
 * (fence-asserted in scripts/kids-fences.mjs). The Passport reads
 * these keys on the device and shows which stamps are earned.
 * Clearing the browser's site data clears the Passport — by design.
 * The coloring key (Tranche 4) holds the child's own on-screen
 * artwork (which parts of a sheet were filled, which crayon strokes
 * were drawn) under the same discipline: device-local only, keyed
 * by sheet id, with a finished note per sheet in the same store.
 */

export const KIDS_KEYS = {
  spotHazard: "kids-spot-hazard-v1",
  escapeChallenge: "kids-escape-challenge-v1",
  gearMatch: "kids-gear-match-v1",
  driveTruck: "kids-drive-truck-v1",
  juniorInspector: "kids-junior-inspector-v1",
  lessons: "kids-lessons-v1",
  tour: "kids-tour-v1",
  escapePlan: "kids-escape-plan-v1",
  coloring: "kids-coloring-v1",
} as const;

export interface KidsBadge {
  id: string;
  name: string;
  emoji: string;
  /** What a child does to earn this stamp, in child-readable words. */
  criteria: string;
  /** Where to go to earn it (internal door only). */
  href: string;
  /** The progress signal that earns it, evaluated by the Passport. */
  signal:
    | "tour-all"
    | "lesson-2"
    | "escape-plan-built"
    | "drive-done"
    | "gear-done"
    | "inspector-done"
    | "lesson-8"
    | "kitchen-checked"
    | "any-lesson"
    | "all-others";
}

/** The ten Phase 9 badges, in the prompt's order. */
export const KIDS_BADGES: KidsBadge[] = [
  {
    id: "station-explorer",
    name: "Fire Station Explorer",
    emoji: "🚒",
    criteria: "Visit all seven places on the fire station tour.",
    href: "/start-here/kids-corner/station-tour",
    signal: "tour-all",
  },
  {
    id: "smoke-alarm-star",
    name: "Smoke Alarm Star",
    emoji: "⭐",
    criteria: "Finish Lesson 2 — Smoke Alarms Save Lives — with a grown-up.",
    href: "/start-here/kids-corner/lessons/lesson-2",
    signal: "lesson-2",
  },
  {
    id: "escape-plan-expert",
    name: "Escape Plan Expert",
    emoji: "🗺️",
    criteria: "Build a family escape plan with two ways out and a meeting-place star.",
    href: "/start-here/kids-corner/escape-plan",
    signal: "escape-plan-built",
  },
  {
    id: "fire-truck-driver",
    name: "Fire Truck Driver",
    emoji: "🚨",
    criteria: "Drive the fire truck safely through town to the station.",
    href: "/start-here/kids-corner/games/drive-the-fire-truck",
    signal: "drive-done",
  },
  {
    id: "gear-match-champion",
    name: "Gear Match Champion",
    emoji: "🧤",
    criteria: "Finish Firefighter Gear Match.",
    href: "/start-here/kids-corner/games/firefighter-gear-match",
    signal: "gear-done",
  },
  {
    id: "junior-fire-inspector",
    name: "Junior Fire Inspector",
    emoji: "🔍",
    criteria: "Complete both inspections with Inspector Ember.",
    href: "/start-here/kids-corner/games/junior-fire-inspector",
    signal: "inspector-done",
  },
  {
    id: "emt-helper",
    name: "EMT Helper",
    emoji: "💓",
    criteria: "Finish Lesson 8 — Meet the EMTs — with a grown-up.",
    href: "/start-here/kids-corner/lessons/lesson-8",
    signal: "lesson-8",
  },
  {
    id: "kitchen-safety-hero",
    name: "Kitchen Safety Hero",
    emoji: "🍳",
    criteria: "Spot every hazard in the Kitchen in Spot the Fire Hazard.",
    href: "/start-here/kids-corner/games/spot-the-fire-hazard",
    signal: "kitchen-checked",
  },
  {
    id: "fire-safety-learner",
    name: "Fire Safety Learner",
    emoji: "📚",
    criteria: "Finish any one Fire Safety Academy lesson.",
    href: "/start-here/kids-corner/lessons",
    signal: "any-lesson",
  },
  {
    id: "academy-graduate",
    name: "Junior Fire Academy Graduate",
    emoji: "🎓",
    criteria: "Earn all nine other stamps in this Passport.",
    href: "/start-here/kids-corner/certificate",
    signal: "all-others",
  },
];
