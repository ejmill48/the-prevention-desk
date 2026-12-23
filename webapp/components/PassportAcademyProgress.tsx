"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  LEGACY_XP_KEY,
  PRACTICE_STATE_KEY,
  finalizedLessons,
  loadPracticeState,
  type PracticeState,
} from "@/lib/practice-state";

/**
 * Career Passport — per-academy progress aggregation (Increment 13).
 *
 * Aggregates this device's practice-state store (lib/practice-state.ts
 * — the Passport's only progress source) across ALL 11 academies of
 * the canonical census: for each academy, how many of its census
 * lessons carry a finalized practice attempt on this device, out of
 * the academy's census total; the same count summed across the whole
 * 152-slot census; and a resume link per academy to the first census
 * lesson in that academy with no finalized attempt yet (the journey
 * continues there). Nothing here is a new tracking store: the counts
 * are a read-time aggregation over the existing store's finalized
 * events, keyed by lessonId exactly as the store records them.
 *
 * Standing Passport rules hold: standing is carried in counts and
 * words, never a blended percentage or a completion score; the
 * boundary is the registry's own — serverVerified: false,
 * credentialAward: false. The preserved legacy balance is a bare
 * total with no per-lesson record, so it is NOT attributed to any
 * academy here (it is shown, labeled, in the practice panel above).
 * HazMat Technician stays flagged development-only, as everywhere
 * in this build.
 */

export interface PassportAcademyGroup {
  trackId: string;
  label: string;
  inRuledSequence: boolean;
  devOnly: boolean;
  lessons: { lessonId: string; title: string }[];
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

export default function PassportAcademyProgress({
  groups,
}: {
  groups: PassportAcademyGroup[];
}) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const done = finalizedLessons(state);

  const rows = groups.map((g) => {
    const completed = g.lessons.filter((l) => done.has(l.lessonId)).length;
    const next = g.lessons.find((l) => !done.has(l.lessonId)) ?? null;
    return { group: g, completed, total: g.lessons.length, next };
  });
  const totalCompleted = rows.reduce((sum, r) => sum + r.completed, 0);
  const totalLessons = rows.reduce((sum, r) => sum + r.total, 0);
  const resumeRow = rows.find((r) => r.next !== null) ?? null;

  return (
    <section aria-label="Progress by academy">
      <h2>Progress by academy — this device</h2>
      <p>
        <span className="chip">
          {totalCompleted} of {totalLessons} census lessons finalized on this
          device
        </span>{" "}
        <span className="chip">serverVerified: false</span>{" "}
        <span className="chip">credentialAward: false</span>
      </p>
      {resumeRow !== null && resumeRow.next !== null && (
        <p>
          {totalCompleted > 0 ? "Resume your journey" : "Begin your journey"}:{" "}
          <Link href={`/academies/${resumeRow.next.lessonId}`}>
            {resumeRow.next.lessonId} — {resumeRow.next.title}
          </Link>{" "}
          ({resumeRow.group.label})
        </p>
      )}
      <div className="cards">
        {rows.map(({ group: g, completed, total, next }) => (
          <article className="card" key={g.trackId}>
            <span className="status">
              {completed} of {total} lessons finalized
            </span>
            <h3>{g.label}</h3>
            <p>
              {g.inRuledSequence
                ? "In the ruled launch sequence"
                : "Outside the ruled launch sequence"}
              {g.devOnly ? " · development-only in this build" : ""}
            </p>
            {next !== null ? (
              <p>
                <Link href={`/academies/${next.lessonId}`}>
                  {completed > 0 ? "Resume" : "Start"}: {next.lessonId} —{" "}
                  {next.title}
                </Link>
              </p>
            ) : (
              <p>
                Every lesson in this academy has a finalized attempt on this
                device.{" "}
                {g.lessons.length > 0 && (
                  <Link href={`/academies/${g.lessons[0].lessonId}`}>
                    Review from {g.lessons[0].lessonId}
                  </Link>
                )}
              </p>
            )}
          </article>
        ))}
      </div>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        Counts are finalized practice attempts recorded on this device only —
        the same store the practice panel above reads, aggregated per
        academy. A preserved legacy balance, when one exists, is a bare
        total with no per-lesson record and is not attributed to any
        academy here.
      </p>
    </section>
  );
}
