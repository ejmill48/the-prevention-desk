import scenario1 from "@/data/inspections/scenario-1.json";
import sceneEventHall from "@/data/inspections/scene-event-hall.json";
import sceneStore from "@/data/inspections/scene-store.json";
import sceneWarehouse from "@/data/inspections/scene-warehouse.json";
import sceneOffice from "@/data/inspections/scene-office.json";
import sceneStripMall from "@/data/inspections/scene-strip-mall.json";
import type { InspectionScenario } from "./inspection";
import type { InspectionScene } from "./inspection-scenes";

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

/**
 * The SCENE READ registry (Kling inspection seatings, Nov 13, 2026)
 * — the same server-only discipline: the scene documents carry
 * their keys (each read's present/absent truth), so they are
 * imported HERE, beside the citation scenarios, and pages and API
 * routes take the keyless projection (lib/inspection-scenes.ts
 * publicScene) across the wire. The two registries stay distinct —
 * a scene is not a citation scenario and never grades through
 * gradeInspection.
 */
const SCENES: Record<string, InspectionScene> = {
  [sceneEventHall.id]: sceneEventHall as InspectionScene,
  [sceneStore.id]: sceneStore as InspectionScene,
  [sceneWarehouse.id]: sceneWarehouse as InspectionScene,
  [sceneOffice.id]: sceneOffice as InspectionScene,
  [sceneStripMall.id]: sceneStripMall as InspectionScene,
};

export function sceneById(id: string): InspectionScene | null {
  return SCENES[id] ?? null;
}

export function allScenes(): InspectionScene[] {
  return Object.values(SCENES);
}
