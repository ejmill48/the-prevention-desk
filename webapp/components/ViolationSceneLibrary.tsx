"use client";

/**
 * The Scene Library — the one play surface for the plate
 * rounds (Eric's program charge, Nov 7, 2026: the scene
 * work is a LIBRARY ON ONE ENGINE). Scenes are content on
 * the engine, never one-off pages: this shelf lists every
 * seated scene as a door, and the chosen scene's round
 * mounts on the shared engine (the Inspection Game,
 * ported whole from Eric's project on his word) under the
 * key form the learner picks — a form seats when the
 * scene carries its key layer for it: every finding
 * keyed, or keyed-or-held where the form's verification
 * sustains named holds (the CFI child-care form seats
 * 8 of 10, its two holds printed on its face) (FI-2021 ·
 * FI-2024 · CFI-NFPA, each verified against its own
 * edition's books; no key crosses editions by inference).
 * The same surface generalizes to the interactive-activity
 * types the Division slates for the other certs: a new
 * scene or form is a data entry, not a build.
 */
import { useMemo, useState } from "react";
import InspectionGame from "@/components/InspectionGame";
import type { ViolationScene as Scene } from "@/lib/violation-scenes";

type Form = "FI-2021" | "FI-2024" | "CFI-NFPA";
const FORM_LABELS: Record<Form, string> = {
  "FI-2021": "FI · 2021 IFC",
  "FI-2024": "FI · 2024 IFC",
  "CFI-NFPA": "CFI · NFPA",
};

function seatableForms(scene: Scene): Form[] {
  return (Object.keys(FORM_LABELS) as Form[]).filter((form) =>
    scene.findings.every((f) => f.keys[form] || f.held?.[form]),
  );
}

export default function ViolationSceneLibrary({ scenes }: { scenes: Scene[] }) {
  const [sceneId, setSceneId] = useState<string>(scenes[0]?.id ?? "");
  const [formBy, setFormBy] = useState<Partial<Record<string, Form>>>({});

  const scene = useMemo(
    () => scenes.find((s) => s.id === sceneId) ?? scenes[0],
    [scenes, sceneId],
  );
  if (!scene) return null;
  const forms = seatableForms(scene);
  const form: Form = formBy[scene.id] ?? forms[0] ?? "FI-2021";

  return (
    <div style={{ marginTop: 24 }}>
      <div className="doorgrid" role="group" aria-label="The scene library">
        {scenes.map((s) => {
          const playable = Boolean(s.plate) && s.findings.every((f) => f.region);
          return (
            <button
              key={s.id}
              type="button"
              className="door"
              aria-pressed={s.id === scene.id}
              onClick={() => setSceneId(s.id)}
              style={s.id === scene.id ? { outline: "3px solid var(--ember, #c8501e)" } : undefined}
            >
              <b>{s.room}</b>
              <span>
                {s.findings.length} findings · {playable ? "plate seated" : "plate in staging"}
              </span>
            </button>
          );
        })}
      </div>

      {forms.length > 1 && (
        <div className="labmodes" role="group" aria-label="The round's keying" style={{ marginTop: 14 }}>
          {forms.map((f) => (
            <button
              key={f}
              type="button"
              className="labmode"
              aria-pressed={f === form}
              onClick={() => setFormBy((m) => ({ ...m, [scene.id]: f }))}
            >
              {FORM_LABELS[f]}
            </button>
          ))}
        </div>
      )}

      <InspectionGame key={`${scene.id}:${form}`} scene={scene} form={form} />
    </div>
  );
}
