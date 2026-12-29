"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  LEGACY_XP_KEY,
  PRACTICE_STATE_KEY,
  finalizedLessons,
  loadPracticeState,
  practiceXp,
  type PracticeState,
} from "@/lib/practice-state";

/**
 * Resume-training entry — Website Construction Increment 10.
 *
 * Driven only by this device's real practice-store state. It does
 * not invent a last lesson, a streak, a percentage-complete identity,
 * or a server progress record. With no finalized practice on this
 * device it says so and points to the first bound lesson in the
 * canonical index order supplied by the server page.
 */
export interface ResumeSlot {
  lessonId: string;
  title: string;
  trackId: string;
  moduleId: string;
  state: "BODY_BOUND" | "FAIL_CLOSED_MISSING_BODY" | "NOT_INTEGRATED";
}

const EMPTY: PracticeState = { events: [], legacy: null };
let cachedRaw: string | undefined = undefined;
let cachedState: PracticeState = EMPTY;

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === PRACTICE_STATE_KEY || e.key === LEGACY_XP_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pd-practice-state", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pd-practice-state", onChange);
  };
}

function getSnapshot(): PracticeState {
  let raw: string | null = null;
  let legacyRaw: string | null = null;
  try {
    raw = window.localStorage.getItem(PRACTICE_STATE_KEY);
    legacyRaw = window.localStorage.getItem(LEGACY_XP_KEY);
  } catch {
    raw = null;
    legacyRaw = null;
  }
  const cacheKey = `${raw ?? ""}\n${legacyRaw ?? ""}`;
  if (cacheKey !== cachedRaw) {
    cachedRaw = cacheKey;
    cachedState = loadPracticeState();
  }
  return cachedState;
}

function getServerSnapshot(): PracticeState {
  return EMPTY;
}

export default function ResumeTraining({ slots }: { slots: ResumeSlot[] }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const boundSlots = slots.filter((s) => s.state === "BODY_BOUND");
  const finalized = finalizedLessons(state);
  const finalizedBound = boundSlots.filter((s) => finalized.has(s.lessonId));
  const byId = new Map(slots.map((s) => [s.lessonId, s]));
  const lastEvent = [...state.events]
    .filter((e) => byId.has(e.lessonId))
    .sort((a, b) => Date.parse(a.at || "") - Date.parse(b.at || ""))
    .at(-1);
  const lastSlot = lastEvent ? byId.get(lastEvent.lessonId) : undefined;
  const lastIndex = lastSlot ? slots.findIndex((s) => s.lessonId === lastSlot.lessonId) : -1;
  const nextSlot =
    boundSlots.find((s) => slots.indexOf(s) > lastIndex && !finalized.has(s.lessonId)) ??
    boundSlots.find((s) => !finalized.has(s.lessonId));
  const firstBound = boundSlots[0];

  return (
    <article className="card" aria-label="Resume training">
      <span className="status">Resume training — this device&apos;s practice record</span>
      {state.events.length === 0 ? (
        <>
          <h3>No finalized practice on this device yet</h3>
          <p>
            The practice store holds no finalized attempt here, so there is
            no honest resume point to show. Start with the first bound
            lesson in canonical order{firstBound ? <>: <Link href={`/academies/${firstBound.lessonId}`}>{firstBound.lessonId} — {firstBound.title}</Link></> : "."}
          </p>
        </>
      ) : (
        <>
          <h3>{nextSlot ? "Continue where this device left off" : "All bound lessons finalized on this device"}</h3>
          {lastSlot && lastEvent ? (
            <p>
              Last finalized:{" "}
              <Link href={`/academies/${lastSlot.lessonId}`}>
                {lastSlot.lessonId} — {lastSlot.title}
              </Link>{" "}
              ({lastSlot.moduleId}) on <time dateTime={lastEvent.at}>{new Date(lastEvent.at).toLocaleString()}</time>.
            </p>
          ) : null}
          <p>
            {finalizedBound.length} of {boundSlots.length} bound lessons have
            been finalized on this device · {state.events.length} finalized
            attempt{state.events.length === 1 ? "" : "s"} recorded ·{" "}
            {practiceXp(state)} practice XP under the once-only policy.
          </p>
          {nextSlot ? (
            <p>
              Next unfinalized bound lesson in canonical order:{" "}
              <Link href={`/academies/${nextSlot.lessonId}`}>
                {nextSlot.lessonId} — {nextSlot.title}
              </Link>{" "}
              ({nextSlot.moduleId}).
            </p>
          ) : (
            <p>
              Replays remain available from each lesson page; they record the
              attempt at zero additional XP under the once-only policy.
            </p>
          )}
        </>
      )}
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        Device-local practice state only — not checked by the server, and
        no credential is awarded. No progress is fabricated or carried in
        from an account.
      </p>
    </article>
  );
}
