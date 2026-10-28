/**
 * Scenario-door telemetry — the data build behind the door labels
 * (Eric's commission, Oct 24, 2026: "instrument the scenario runs to
 * capture real duration + crew-suitability data, then label the doors
 * from MEASURED data only").
 *
 * The discipline lives in this file, not in copy:
 *  - A door earns a duration label only from measured member runs.
 *  - `labelFor` returns null below the measured floor — a door whose
 *    data isn't in yet stays UNLABELED, never estimated.
 *  - Exercise runs (the estate's own checker/panel runs) are recorded
 *    with source "exercise" and NEVER count toward a label; they exist
 *    to prove the instrument, not to dress as member data.
 *
 * Scenario doors of record (census, Oct 24, 2026, from lib/lab-data.ts):
 * the scenario families — radios · bottles · triages · plans · maydays
 * · sizeups. Labeling packs, circuits, and kits are drills, not
 * scenario runs; the event model keys on activity id, so they can join
 * later without a model change.
 */

export const SCENARIO_FAMILIES = [
  "radios",
  "bottles",
  "triages",
  "plans",
  "maydays",
  "sizeups",
] as const;
export type ScenarioFamily = (typeof SCENARIO_FAMILIES)[number];

export interface ScenarioDoor {
  id: string;
  family: ScenarioFamily;
  tier: "member" | "plus";
}

export const SCENARIO_DOORS: ScenarioDoor[] = [
  { id: "radio1", family: "radios", tier: "member" },
  { id: "radio2", family: "radios", tier: "plus" },
  { id: "radio3", family: "radios", tier: "plus" },
  { id: "bottle1", family: "bottles", tier: "member" },
  { id: "bottle2", family: "bottles", tier: "plus" },
  { id: "bottle3", family: "bottles", tier: "plus" },
  { id: "triage1", family: "triages", tier: "member" },
  { id: "plan1", family: "plans", tier: "plus" },
  { id: "plan2", family: "plans", tier: "plus" },
  { id: "mayday1", family: "maydays", tier: "plus" },
  { id: "mayday-s1", family: "maydays", tier: "plus" },
  { id: "mayday-s2", family: "maydays", tier: "plus" },
  { id: "mayday-s3", family: "maydays", tier: "plus" },
  { id: "mayday-s4", family: "maydays", tier: "plus" },
  { id: "sizeup1", family: "sizeups", tier: "member" },
  { id: "sizeup2", family: "sizeups", tier: "plus" },
];

export function scenarioDoor(id: string): ScenarioDoor | null {
  return SCENARIO_DOORS.find((d) => d.id === id) ?? null;
}

export type RunPhase = "start" | "complete";
export type RunSource = "member" | "exercise";

export interface ScenarioRunEvent {
  scenarioId: string;
  phase: RunPhase;
  /** Server-stamped epoch ms — the client's clock is never trusted. */
  at: number;
  /** The run's pairing id (client-minted uuid per run). */
  runId: string;
  source: RunSource;
  /** Crew context, server-derived: the run's Lab access traces to a
   *  crew entitlement, or the session declared Station Mode. */
  viaCrew: boolean;
}

export interface ScenarioAggregate {
  scenarioId: string;
  memberStarts: number;
  memberCompletions: number;
  /** Seconds, from paired start→complete member runs only. */
  medianSec: number | null;
  p25Sec: number | null;
  p75Sec: number | null;
  crewCompletions: number;
  /** Completion share of paired member runs (0..1), null when no pairs. */
  completionRate: number | null;
}

/** The measured floor: a duration label needs at least this many
 *  paired member completions. Below it the door stays UNLABELED. */
export const LABEL_FLOOR = 5;

export interface DoorLabel {
  /** Rounded to the nearest minute, from the measured median. */
  minutes: number;
  /** Crew call, from measured crew-context completions only: a door
   *  is "good for crews" when at least half its measured completions
   *  ran in a crew context AND the floor is met. Otherwise null —
   *  the absence of a crew label is itself the honest state. */
  goodForCrews: boolean | null;
}

export function labelFor(agg: ScenarioAggregate): DoorLabel | null {
  if (agg.memberCompletions < LABEL_FLOOR || agg.medianSec == null) return null;
  const goodForCrews =
    agg.crewCompletions >= Math.ceil(agg.memberCompletions / 2) ? true : null;
  return { minutes: Math.max(1, Math.round(agg.medianSec / 60)), goodForCrews };
}

/** Pair starts and completes by runId and aggregate per scenario.
 *  Only member-source pairs count toward durations or labels. */
export function aggregateRuns(events: ScenarioRunEvent[]): Map<string, ScenarioAggregate> {
  const starts = new Map<string, ScenarioRunEvent>();
  const durations = new Map<string, number[]>();
  const crewDone = new Map<string, number>();
  const startCount = new Map<string, number>();
  for (const e of events) {
    if (e.phase === "start") {
      starts.set(e.runId, e);
      if (e.source === "member") startCount.set(e.scenarioId, (startCount.get(e.scenarioId) ?? 0) + 1);
      continue;
    }
    const s = starts.get(e.runId);
    if (!s || s.source !== "member" || e.source !== "member") continue;
    const sec = (e.at - s.at) / 1000;
    if (sec <= 0 || sec > 4 * 3600) continue; // abandoned-tab guard: a run is under 4h
    const list = durations.get(e.scenarioId) ?? [];
    list.push(sec);
    durations.set(e.scenarioId, list);
    if (e.viaCrew || s.viaCrew) crewDone.set(e.scenarioId, (crewDone.get(e.scenarioId) ?? 0) + 1);
  }
  const out = new Map<string, ScenarioAggregate>();
  for (const door of SCENARIO_DOORS) {
    const ds = (durations.get(door.id) ?? []).slice().sort((a, b) => a - b);
    const q = (p: number) => (ds.length ? ds[Math.min(ds.length - 1, Math.floor(p * ds.length))] : null);
    out.set(door.id, {
      scenarioId: door.id,
      memberStarts: startCount.get(door.id) ?? 0,
      memberCompletions: ds.length,
      medianSec: q(0.5),
      p25Sec: q(0.25),
      p75Sec: q(0.75),
      crewCompletions: crewDone.get(door.id) ?? 0,
      completionRate: ds.length && (startCount.get(door.id) ?? 0)
        ? ds.length / (startCount.get(door.id) ?? 1)
        : null,
    });
  }
  return out;
}
