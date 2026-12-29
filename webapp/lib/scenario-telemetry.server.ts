import { promises as fs } from "node:fs";
import path from "node:path";
import { supabaseConfigured } from "./auth.supabase";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import type { ScenarioRunEvent } from "./scenario-telemetry";

/**
 * SERVER-ONLY scenario-run telemetry store (the data build commissioned
 * Oct 24, 2026). Production: public.scenario_run_events via the service
 * role (migration 0032, staged — applies at the sitting like its
 * siblings). Dev: an append-only JSON file beside the dev database.
 * Writes are best-effort by design: a telemetry failure must never
 * break a member's run — recordScenarioEvent returns false and the
 * route still answers 202. Reads degrade to an empty list.
 */

const DEV_FILE = () =>
  path.join(process.env.PD_DEVDB_DIR ?? process.cwd(), ".scenario-events.json");

export async function recordScenarioEvent(e: ScenarioRunEvent): Promise<boolean> {
  try {
    if (!supabaseConfigured()) {
      const file = DEV_FILE();
      let rows: ScenarioRunEvent[] = [];
      try {
        rows = JSON.parse(await fs.readFile(file, "utf8")) as ScenarioRunEvent[];
      } catch {
        rows = [];
      }
      rows.push(e);
      await fs.writeFile(file, JSON.stringify(rows), "utf8");
      return true;
    }
    if (!supabaseAdminConfigured()) return false;
    const { error } = await supabaseAdmin().from("scenario_run_events").insert({
      scenario_id: e.scenarioId,
      phase: e.phase,
      run_id: e.runId,
      source: e.source,
      via_crew: e.viaCrew,
      at: new Date(e.at).toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function listScenarioEvents(): Promise<ScenarioRunEvent[]> {
  try {
    if (!supabaseConfigured()) {
      try {
        return JSON.parse(await fs.readFile(DEV_FILE(), "utf8")) as ScenarioRunEvent[];
      } catch {
        return [];
      }
    }
    if (!supabaseAdminConfigured()) return [];
    const { data, error } = await supabaseAdmin()
      .from("scenario_run_events")
      .select("scenario_id, phase, run_id, source, via_crew, at")
      .order("at", { ascending: true })
      .limit(10000);
    if (error || !data) return [];
    return data.map((r) => ({
      scenarioId: r.scenario_id as string,
      phase: r.phase as ScenarioRunEvent["phase"],
      runId: r.run_id as string,
      source: r.source as ScenarioRunEvent["source"],
      viaCrew: Boolean(r.via_crew),
      at: new Date(r.at as string).getTime(),
    }));
  } catch {
    return [];
  }
}
