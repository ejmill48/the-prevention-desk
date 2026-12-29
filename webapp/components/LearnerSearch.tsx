"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  isLearnerSearchIndex,
  LEARNER_SEARCH_KIND_LABELS,
  searchLearnerIndex,
  type LearnerSearchIndex,
  type LearnerSearchKind,
} from "@/lib/learner-search";

/**
 * Learner search/discovery face (Increment 20). The index is
 * fetched once from /academies/search-index (built server-side from
 * the seated bound readers — lib/learner-search-index.ts) and every
 * query runs on this device; nothing typed here leaves it. Results
 * are stems/objectives only — no answers ride in the index — and
 * every result carries its DEV_ONLY / SME-pending label, because
 * discovery must never read as approval.
 */
export interface LearnerSearchTrack {
  trackId: string;
  label: string;
}

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; index: LearnerSearchIndex };

const RESULT_LIMIT = 50;

export default function LearnerSearch({ tracks }: { tracks: LearnerSearchTrack[] }) {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [trackId, setTrackId] = useState("all");
  const [kind, setKind] = useState<LearnerSearchKind | "all">("all");

  const attemptRef = useRef(0);
  useEffect(() => {
    /* Inc373: generation guard — a stale response (even one that
     * ignores abort) can never clobber a newer attempt's state. */
    const generation = ++attemptRef.current;
    const controller = new AbortController();
    fetch("/academies/search-index", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`search index ${res.status}`);
        /* Inc356 (Inc20-QA01): validate shape before ready — a
         * 2xx with valid JSON but invalid shape routes to the
         * truthful error/retry surface, never ready+TypeError. */
        const payload: unknown = await res.json();
        if (!isLearnerSearchIndex(payload))
          throw new Error("search index malformed");
        return payload;
      })
      /* Inc356 six-residual successor: commit/catch gated on the
       * active generation AND !signal.aborted — an aborted request
       * with no successor can never commit a late body; the face
       * stays loading instead of flipping ready after cleanup. */
      .then((index) => { if (attemptRef.current === generation && !controller.signal.aborted) setLoad({ status: "ready", index }); })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (attemptRef.current === generation && !controller.signal.aborted) setLoad({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  const { total, results } = useMemo(
    () =>
      load.status === "ready"
        ? searchLearnerIndex(load.index.entries, query, {
            trackId,
            kind,
            limit: RESULT_LIMIT,
          })
        : { total: 0, results: [] },
    [load, query, trackId, kind],
  );

  /* Increment 37: SME census from the index payload (derived
   * server-side from the registry), never a hardcoded literal. */
  const smeCountLabel =
    load.status === "ready"
      ? `${load.index.smeVerifiedCount}/${load.index.lessonCount}`
      : null;
  const hasQuery = query.trim().length > 0;
  const filtered = trackId !== "all" || kind !== "all";

  return (
    <section role="search" aria-label="Search lessons and seated study items" aria-busy={load.status === "loading"}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          alignItems: "end",
        }}
      >
        <div style={{ flex: "1 1 16rem" }}>
          <label htmlFor="learner-search-query">Search terms</label>
          <input
            id="learner-search-query" name="learner-search-query"
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="e.g. friction loss, size-up, occupant load"
            autoComplete="off"
            style={{ width: "100%", minHeight: 44, padding: "0.5rem 0.75rem" }}
          />
        </div>
        <div>
          <label htmlFor="learner-search-academy">Academy</label>
          <select
            id="learner-search-academy" name="learner-search-academy"
            value={trackId}
            onChange={(event) => setTrackId(event.target.value)}
            style={{ display: "block", minHeight: 44, padding: "0.5rem" }}
          >
            <option value="all">All academies</option>
            {tracks.map((track) => (
              <option key={track.trackId} value={track.trackId}>
                {track.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="learner-search-kind">Item type</label>
          <select
            id="learner-search-kind" name="learner-search-kind"
            value={kind}
            onChange={(event) => setKind(event.target.value as LearnerSearchKind | "all")}
            style={{ display: "block", minHeight: 44, padding: "0.5rem" }}
          >
            <option value="all">All item types</option>
            {(Object.keys(LEARNER_SEARCH_KIND_LABELS) as LearnerSearchKind[]).map((k) => (
              <option key={k} value={k}>
                {LEARNER_SEARCH_KIND_LABELS[k]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p role="status" aria-live="polite" style={{ color: "var(--slate)" }}>
        {load.status === "loading" && "Loading the search index…"}
        {load.status === "ready" &&
          !hasQuery &&
          `Index ready: ${load.index.entries.length} seated lessons and study items across ${tracks.length} academies. Type to search — every term must match.`}
        {load.status === "ready" &&
          hasQuery &&
          (total === 0
            ? "No seated lesson or study item matches."
            : `${total} match${total === 1 ? "" : "es"}${total > results.length ? ` — showing the first ${results.length}; add a term or a filter to narrow` : ""}.`)}
      </p>

      <p role="alert" style={load.status === "error" ? { color: "var(--bad, #8c2b1d)" } : { margin: 0 }}>{load.status === "error" ? "The search index could not be loaded." : ""}</p>
      {load.status === "error" && (
        <p>
          Nothing was searched and no results are being withheld — the index
          itself failed to load.{" "}
          <button
            type="button"
            className="btn alt"
            onClick={() => {
              setLoad({ status: "loading" });
              setAttempt((n) => n + 1);
            }}
          >
            Try loading the index again
          </button>
        </p>
      )}

      {load.status === "ready" && hasQuery && total === 0 && (
        <div className="card">
          <h2>No matches in the seated material</h2>
          <p>
            Search covers lesson titles, the learning objectives bound
            sources state ({load.index.objectivesCovered} of{" "}
            {load.index.lessonCount} lessons state them), and the stems of
            seated practice questions,
            checks, flashcards, scenarios, and exercises. Quarantined,
            unseated, and original-pool material is not indexed, so a topic
            that lives only there will not appear here.
          </p>
          {filtered && (
            <p>
              An academy or item-type filter is on.{" "}
              <button
                type="button"
                className="btn alt"
                onClick={() => {
                  setTrackId("all");
                  setKind("all");
                }}
              >
                Clear filters and search all academies
              </button>
            </p>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="cards">
          {results.map(({ entry }) => (
            <article className="card" key={`${entry.kind}:${entry.id}`}>
              <span className="status">
                {LEARNER_SEARCH_KIND_LABELS[entry.kind]} · {entry.trackLabel}
              </span>
              <h3>
                <Link
                  href={entry.href}
                  aria-label={`${entry.title} (${entry.lessonId})`}
                >
                  {entry.title}
                </Link>
              </h3>
              {entry.text && (
                <p>
                  {entry.text.length > 240
                    ? `${entry.text.slice(0, 240).trimEnd()}…`
                    : entry.text}
                </p>
              )}
              <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
                {entry.kind === "lesson"
                  ? `${entry.lessonId} · lesson`
                  : entry.attribution === "lesson"
                    ? `Seated on ${entry.lessonId} — ${entry.lessonTitle}`
                    : `Academy-level binding — seated across ${entry.trackLabel} faces; opens ${entry.lessonId} — ${entry.lessonTitle}`}{" "}
                · development only — unverified · SME pending ({smeCountLabel})
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
