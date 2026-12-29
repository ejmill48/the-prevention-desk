"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  LEGACY_XP_KEY,
  PRACTICE_STATE_KEY,
  currentFlashcardMarks,
  finalizedLessons,
  loadPracticeState,
  type FlashcardMarkValue,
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
 *
 * Increment 17: empty-state guidance when no lesson is finalized
 * on this device yet (how the Passport fills, in the open — the
 * empty state invents nothing), plus the device's flashcard
 * known / still-learning mark counts from the same store envelope.
 */

export interface PassportAcademyGroup {
  trackId: string;
  label: string;
  inRuledSequence: boolean;
  devOnly: boolean;
  lessons: { lessonId: string; title: string }[];
}

const EMPTY: PracticeState = { events: [], legacy: null };
const EMPTY_MARKS: Map<string, FlashcardMarkValue> = new Map();
let cachedRaw: string | undefined = undefined;
let cachedState: PracticeState = EMPTY;
let cachedMarks: Map<string, FlashcardMarkValue> = EMPTY_MARKS;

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

interface PassportSnapshot {
  state: PracticeState;
  marks: Map<string, FlashcardMarkValue>;
}

const EMPTY_SNAPSHOT: PassportSnapshot = { state: EMPTY, marks: EMPTY_MARKS };
let cachedSnapshot: PassportSnapshot = EMPTY_SNAPSHOT;

function getSnapshot(): PassportSnapshot {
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
    /* Increment 17: flashcard marks ride the same store envelope,
     * so the same cache key covers them. */
    cachedMarks = currentFlashcardMarks();
    cachedSnapshot = { state: cachedState, marks: cachedMarks };
  }
  return cachedSnapshot;
}

function getServerSnapshot(): PassportSnapshot {
  return EMPTY_SNAPSHOT;
}

export default function PassportAcademyProgress({
  groups,
  boundary,
}: {
  groups: PassportAcademyGroup[];
  boundary: { serverVerified: boolean; credentialAward: boolean };
}) {
  const { state, marks } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const done = finalizedLessons(state);
  const knownCards = [...marks.values()].filter((m) => m === "known").length;
  const learningCards = [...marks.values()].filter((m) => m === "unknown").length;

  const rows = groups.map((g) => {
    const completed = g.lessons.filter((l) => done.has(l.lessonId)).length;
    const next = g.lessons.find((l) => !done.has(l.lessonId)) ?? null;
    return { group: g, completed, total: g.lessons.length, next };
  });
  const totalCompleted = rows.reduce((sum, r) => sum + r.completed, 0);
  const totalLessons = rows.reduce((sum, r) => sum + r.total, 0);
  const resumeRow = rows.find((r) => r.next !== null) ?? null;

  return (
    <section>
      <h2>Progress by academy — this device</h2>
      <p>
        <span className="chip">
          {totalCompleted} of {totalLessons} census lessons finalized on this
          device
        </span>{" "}
        <span className="chip">
          {boundary.serverVerified
            ? "Checked by the server"
            : "Not checked by the server"}
        </span>{" "}
        <span className="chip">
          {boundary.credentialAward
            ? "A credential is awarded"
            : "No credential is awarded"}
        </span>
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
      {resumeRow === null && totalLessons > 0 && (
        <p>
          Every census lesson has a finalized practice attempt on this
          device — {totalCompleted} of {totalLessons} census lessons
          finalized. That is the complete local record, in counts: it is
          practice state on this device only —{" "}
          {boundary.serverVerified
            ? "checked by the server"
            : "not checked by the server"}
          , and{" "}
          {boundary.credentialAward
            ? "a credential is awarded"
            : "no credential is awarded"}
          . No credential is awarded by
          completing it; review any academy below from its first lesson.
        </p>
      )}
      {(knownCards > 0 || learningCards > 0) && (
        <p>
          Flashcards on this device: {knownCards} marked known,{" "}
          {learningCards} marked still learning — your own marks from the
          lesson faces, kept in the same practice state. Marks earn no
          credit.
        </p>
      )}
      {totalCompleted === 0 && (
        <article className="card" style={{ marginBottom: "1rem" }}>
          <span className="status">Getting started — nothing recorded yet</span>
          <h3>Your Passport starts with one finalized practice attempt</h3>
          <p>
            No lesson carries a finalized practice attempt on this device
            yet{state.legacy
              ? " (a preserved legacy balance stands in the panel above, but it has no per-lesson record, so no academy below can claim it)"
              : ""}
            . That is the honest empty state — nothing is pre-filled, and
            no progress is invented for you.
          </p>
          <ol>
            <li>
              Pick an academy below and open its first lesson
              {resumeRow?.next
                ? ` — or begin at ${resumeRow.next.lessonId} (${resumeRow.group.label})`
                : ""}
              .
            </li>
            <li>
              Work the lesson, answer its bound practice items, and run
              the flashcard deck — shuffle it, flip each card, mark it
              known or still learning.
            </li>
            <li>
              Finalize the practice attempt at the foot of the lesson.
              The first finalized attempt per lesson carries 1 practice
              XP; replays record at zero additional credit. Misses worth
              writing up go to the{" "}
              <Link href="/profile/miss-journal">Miss Journal</Link> in
              your own words.
            </li>
          </ol>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Everything here is practice state on this device only —{" "}
            {boundary.serverVerified
              ? "checked by the server"
              : "not checked by the server"}
            , and{" "}
            {boundary.credentialAward
              ? "a credential is awarded"
              : "no credential is awarded"}
            . It is not a
            server record, not a credential, and clearing this
            browser&apos;s site data clears it.
          </p>
        </article>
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
