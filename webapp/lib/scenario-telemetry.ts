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
  "tics",
  "doors",
  "redtags",
  "smokes",
  "fourls",
  "codechases",
  "sprints",
  "boards",
  "crewshifts",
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
  /* Read the Imager (TIC, NFPA 1010 §7.3.3): one door, PLUS tier —
   * run start/complete events flow through the telemetry route
   * unchanged (blueprint §7.1/§7.3). */
  { id: "read-the-imager", family: "tics", tier: "plus" },
  /* Read the Door (forcible-entry reading, NFPA 1010 §6.3.4): one
   * door, PLUS tier — the same telemetry-only start/complete flow;
   * no new score table (feasibility §3). */
  { id: "read-the-door", family: "doors", tier: "plus" },
  /* The Red Tag (the fused format, Oct 31, 2026): one door at its
   * static-sibling route /lab/red-tag, PLUS tier — the same
   * start/complete event flow through the telemetry route. */
  { id: "red-tag", family: "redtags", tier: "plus" },
  /* Code Chase (the pure chase, format of record §2, Oct 31, 2026):
   * one door at its static-sibling route /lab/code-chase, PLUS tier —
   * the same start/complete event flow through the telemetry route. */
  { id: "code-chase", family: "codechases", tier: "plus" },
  /* Reading Smoke (the `smoke` kind, blueprint ASSEMBLY 2026-10-31
   * §3): one door, PLUS tier — run start/complete events flow through
   * the telemetry route unchanged; server capture is telemetry-only,
   * no new score table. */
  { id: "reading-smoke", family: "smokes", tier: "plus" },
  /* The 4 Ls (the determination layer over Reading Smoke,
   * Blueprint — The 4 Ls — ASSEMBLY 2026-10-31, placement (c)):
   * the scaffold is a PHASE inside the Reading Smoke rep, not a
   * door of its own — this entry exists so a completed
   * determination report counts as its own measured run beside
   * the host's. Telemetry-only; no new score table. */
  { id: "four-ls", family: "fourls", tier: "plus" },
  /* Size-Up Sprint (New Training Formats §3, Oct 31, 2026): one
   * door at its static-sibling route /lab/size-up, PLUS tier — the
   * same start/complete event flow. The door id is the ROUTE slug;
   * it does not collide with the Studio activities sizeup1/
   * sizeup2 (family "sizeups"), which keep their own doors. */
  { id: "size-up", family: "sprints", tier: "plus" },
  /* Beat the Board (New Training Formats §5, Oct 31, 2026): one
   * door at its own face /profile/success/interviews/beat-the-board
   * in the Get Hired family — MEMBER tier (Interview Practice's own
   * posture: the ladder extends the practice, it is not a Lab
   * instrument) — the same start/complete event flow through the
   * telemetry route; telemetry-only, no new score table. */
  { id: "beat-the-board", family: "boards", tier: "member" },
  /* The Crew Shift (New Training Formats §4, Oct 31, 2026): one
   * door at its static-sibling route /lab/crew-shift, PLUS tier —
   * the same start/complete event flow. The slate's last build;
   * telemetry-only, no new score table. */
  { id: "crew-shift", family: "crewshifts", tier: "plus" },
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
