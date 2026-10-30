import type { ReactNode } from "react";
import {
  TRAINING_CREW_FACETS,
  TRAINING_SETTING_FACETS,
  TRAINING_TIME_FACETS,
  TRAINING_TOPIC_FACETS,
  type TrainingItemDescriptor,
} from "@/lib/training-officer";

/**
 * The run-ready presentation pieces (Slice 1, Oct 28, 2026): the
 * facet chips a run card carries, and the run sheet itself — the
 * Tailboard grammar made executable (Charter §3.2): the point · the
 * setup read-aloud · the situation · the discussion questions · the
 * close · the SOP line · the citation, under the prep line (the
 * bar's limbs, Charter §3.1). Every rendered line is the item's own
 * packaged text, carried on its descriptor in lib/training-
 * officer.ts — this component adds order and labels only, and the
 * per-line trace to the source card stands in the Slice 1 record.
 * Presentational only (no hooks, no state): the Find Training
 * lookup expands the sheet inline behind "Run it", and the Table
 * Talk section renders the same sheet standing.
 */

const labelFor = (
  list: readonly { value: string; label: string }[],
  value: string | undefined,
): string | undefined => (value ? list.find((o) => o.value === value)?.label : undefined);

/** The item's facet values as chips, in the lookup's facet order
 *  (time · setting · crew size · topic) — only the values the item
 *  actually carries render. */
export function TrainingFacetChips({ item }: { item: TrainingItemDescriptor }) {
  const chips = [
    labelFor(TRAINING_TIME_FACETS, item.facets.time),
    labelFor(TRAINING_SETTING_FACETS, item.facets.setting),
    labelFor(TRAINING_CREW_FACETS, item.facets.crew),
    labelFor(TRAINING_TOPIC_FACETS, item.facets.topic),
  ].filter((c): c is string => typeof c === "string");
  if (chips.length === 0) return null;
  return (
    <div data-testid="to-facet-chips" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {chips.map((c) => (
        <span key={c} className="status">
          {c}
        </span>
      ))}
    </div>
  );
}

/** The run sheet, rendered as the numbered sequence an officer runs
 *  cold. Renders nothing for an item that carries no sheet — an item
 *  without one never presents a sheet. */
export function TrainingRunSheetView({ item }: { item: TrainingItemDescriptor }) {
  const sheet = item.runSheet;
  if (!sheet) return null;
  const steps: { label: string; body: ReactNode }[] = [
    { label: "The point", body: <p style={{ margin: 0 }}>{item.point}</p> },
    { label: "Set the picture — read it aloud", body: <p style={{ margin: 0 }}>{sheet.setup}</p> },
    { label: "The situation", body: <p style={{ margin: 0 }}>{sheet.situation}</p> },
    {
      label: "Talk it through",
      body: (
        <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 4 }}>
          {sheet.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      ),
    },
    { label: "Close — what we take from this", body: <p style={{ margin: 0 }}>{sheet.close}</p> },
    { label: "Before you run this", body: <p style={{ margin: 0 }}>{sheet.sopLine}</p> },
  ];
  return (
    <div data-testid="to-run-sheet" style={{ display: "grid", gap: 10, marginTop: 12 }}>
      <p style={{ margin: 0 }} data-testid="to-run-prep">
        <strong>Prep:</strong> {sheet.prep}
      </p>
      <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 10 }}>
        {steps.map((s) => (
          <li key={s.label}>
            <strong style={{ display: "block", marginBottom: 2 }}>{s.label}</strong>
            {s.body}
          </li>
        ))}
      </ol>
      <p style={{ margin: 0 }}>
        <strong>The citation:</strong> {sheet.citation}
      </p>
    </div>
  );
}
