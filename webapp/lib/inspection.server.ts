import scenario1 from "@/data/inspections/scenario-1.json";
import type { InspectionScenario } from "./inspection";

/**
 * SERVER-ONLY scenario registry — Walk the Inspection (v1, Oct 27,
 * 2026). The scenario documents carry the answer keys (each finding's
 * correctOption), so they are imported HERE and never from a client
 * component or a shared module: pages and API routes take the keyless
 * projection (lib/inspection.ts publicScenario) across the wire, and
 * grading reads the document on the server.
 *
 * New scenarios land as data + Eric's accuracy pass (the Build Spec's
 * data-model rule); this registry is the only code they touch.
 */
const SCENARIOS: Record<string, InspectionScenario> = {
  [scenario1.id]: scenario1 as InspectionScenario,
};

export function scenarioById(id: string): InspectionScenario | null {
  return SCENARIOS[id] ?? null;
}

export function allScenarios(): InspectionScenario[] {
  return Object.values(SCENARIOS);
}
