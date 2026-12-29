"use client";

import Link from "next/link";
import { useState } from "react";
import {
  TRAINING_CREW_FACETS,
  TRAINING_SETTING_FACETS,
  TRAINING_TIME_FACETS,
  TRAINING_TOPIC_FACETS,
  filterTrainingItems,
  presentsAsRunCard,
  shelfOrder,
  type TrainingFacets,
  type TrainingItemDescriptor,
} from "@/lib/training-officer";
import { TrainingFacetChips, TrainingRunSheetView } from "@/components/TrainingRunSheet";

/**
 * Find Training — the Training Officer tab's front door (Slice 0,
 * Oct 28, 2026; the run card completed in Slice 1). The on-shift
 * lookup (Charter §1.2): facet controls over run-ready items, the
 * default shelf ordered shortest-first, kitchen-table-first. The
 * filtering is the registry's own pure machinery (lib/training-
 * officer.ts) — this component only holds the officer's facet
 * choices and renders what the registry returns: run cards for
 * items that present (PASSED + complete facet record), each
 * carrying its facet chips, its prep line, and its run sheet
 * behind "Run it"; and the honest empty shelf in words when no
 * item matches the ask. Slice 1 brought the Table Talk seed to
 * the bar — it is the shelf's one card today; the shelf fills as
 * passes land, and an ask nothing matches says so.
 */
export default function TrainingOfficerLookup({
  items,
  canPlan = false,
}: {
  items: TrainingItemDescriptor[];
  /** Slice 3: the Tonight hand-off renders only where the face can
   *  plan (an org-admin officer grant — training officer or the
   *  Desk's support role). It hands the item to Plan & Run as
   *  tonight's session (Charter §1.2): a plain navigation, so the
   *  server re-renders the tab with the item named, and Plan & Run
   *  takes it up validated against the plannable set. */
  canPlan?: boolean;
}) {
  const [query, setQuery] = useState<Partial<TrainingFacets>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const runnable = shelfOrder(filterTrainingItems(items, query).filter(presentsAsRunCard));

  const facetGroup = <K extends keyof TrainingFacets>(
    key: K,
    label: string,
    options: { value: TrainingFacets[K]; label: string }[],
  ) => (
    <div data-testid={`to-facet-${key}`}>
      <strong style={{ display: "block", marginBottom: 6 }}>{label}</strong>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          className="gbtn"
          aria-pressed={query[key] === undefined}
          onClick={() => setQuery((q) => ({ ...q, [key]: undefined }))}
        >
          Any
        </button>
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className="gbtn"
            aria-pressed={query[key] === opt.value}
            onClick={() => setQuery((q) => ({ ...q, [key]: opt.value }))}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div data-testid="to-lookup" style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gap: 14 }}>
        {facetGroup("time", "Time available", TRAINING_TIME_FACETS)}
        {facetGroup("setting", "Setting", TRAINING_SETTING_FACETS)}
        {facetGroup("crew", "Crew size", TRAINING_CREW_FACETS)}
        {facetGroup("topic", "Topic", TRAINING_TOPIC_FACETS)}
      </div>

      {runnable.length > 0 ? (
        <div data-testid="to-shelf" style={{ display: "grid", gap: 12 }}>
          {runnable.map((item) => (
            <article key={item.id} className="card" data-testid="to-run-card">
              <h3 style={{ marginTop: 0 }}>{item.title}</h3>
              {item.point && <p>{item.point}</p>}
              <TrainingFacetChips item={item} />
              {item.runSheet && (
                <>
                  <p style={{ marginBottom: 0 }}>
                    <strong>Prep:</strong> {item.runSheet.prep}
                  </p>
                  <p style={{ marginBottom: 0, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="gbtn"
                      data-testid="to-run-it"
                      aria-expanded={openId === item.id}
                      aria-controls={openId === item.id ? `run-sheet-${item.id}` : undefined}
                      onClick={() => setOpenId((o) => (o === item.id ? null : item.id))}
                    >
                      {openId === item.id ? "Close the run sheet" : "Run it"}
                    </button>
                    {canPlan && (
                      <Link
                        className="gbtn"
                        data-testid="to-tonight"
                        href={`/bureau/training-officer?tonight=${item.id}#plan-run`}
                      >
                        Tonight
                      </Link>
                    )}
                  </p>
                  {openId === item.id && <TrainingRunSheetView item={item} id={`run-sheet-${item.id}`} />}
                </>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="locknote" data-testid="to-shelf-state">
          Nothing on the shelf matches that ask today — and the face says so rather than
          dressing structure up as content. What has passed and meets the bar stands on the
          shelf: today that is the one Table Talk card, the line&apos;s format proof. The
          authored batches follow their passes, and Crew Training topics present as their
          accuracy passes land. Everything named in this tab is named below, in its true
          state.
        </div>
      )}
    </div>
  );
}
