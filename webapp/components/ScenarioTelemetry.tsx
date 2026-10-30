"use client";

import { useEffect, useRef, useState } from "react";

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
  /* One id per mounted run, minted once by the state initializer
   * (the lazy-ref write during render is the shape the hooks rules
   * exist to catch; the initializer carries the same semantics). */
  const [runId] = useState<string>(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "",
  );
  const done = useRef(false);
  const post = (phase: "start" | "complete") => {
    try {
      void fetch("/api/lab/telemetry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scenarioId, phase, runId, station: opts?.station === true }),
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
