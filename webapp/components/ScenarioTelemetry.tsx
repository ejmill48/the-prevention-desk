"use client";

import { useEffect, useRef } from "react";

/**
 * The scenario-run beacon (data build, Oct 24, 2026): emits the start
 * event when a scenario player mounts and exposes `complete()` for the
 * player's own completion signal. Fire-and-forget with keepalive — a
 * failed post changes nothing for the runner. The server stamps time
 * and context; this component only names the scenario and the run.
 * Player families wire their completion signal to `complete()` as
 * their blocks land; a mounted-but-never-completed run is itself
 * data (it counts as a start with no pair).
 */
export function useScenarioTelemetry(scenarioId: string, opts?: { station?: boolean }) {
  const runId = useRef<string>("");
  const done = useRef(false);
  if (!runId.current && typeof crypto !== "undefined" && "randomUUID" in crypto) {
    runId.current = crypto.randomUUID();
  }
  const post = (phase: "start" | "complete") => {
    try {
      void fetch("/api/lab/telemetry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scenarioId, phase, runId: runId.current, station: opts?.station === true }),
        keepalive: true,
      });
    } catch {
      /* telemetry never breaks a run */
    }
  };
  useEffect(() => {
    post("start");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarioId]);
  return {
    complete: () => {
      if (done.current) return;
      done.current = true;
      post("complete");
    },
  };
}
