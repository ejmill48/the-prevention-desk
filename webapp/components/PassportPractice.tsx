"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  LEGACY_XP_KEY,
  PRACTICE_STATE_KEY,
  finalizedLessons,
  legacyXp,
  loadPracticeState,
  practiceXp,
  type PracticeState,
} from "@/lib/practice-state";

/**
 * Career Passport — the local practice layer (Increment 03).
 *
 * Reads this device's practice-state store (lib/practice-state.ts,
 * keyed by the candidate registry's careerPassportBoundary) and
 * shows what it actually holds: finalized practice attempts keyed
 * by lessonId, with the candidate XP policy applied at write time
 * (first finalized attempt per lesson = 1 credit; replays = 0).
 *
 * Boundary, stated on the face: serverVerified: false ·
 * credentialAward: false. This panel never upgrades a local record
 * into a server fact or a credential; with no finalized attempts it
 * shows the empty state rather than an implied zero-progress record
 * against an account that does not exist here.
 *
 * Increment 04: a preserved legacy balance (an earlier version's
 * bare XP total, migrated by the store — never dropped, never
 * shown as less) is displayed as its own labeled line inside the
 * total, so the learner can always see which part of the number
 * is carried history and which part is this store's own record.
 *
 * The store is read through useSyncExternalStore — the same
 * external-store pattern the miss journal's components use — with
 * the server snapshot an empty store (the server has no device
 * state; hydration then swaps in the device's own record).
 */

const EMPTY: PracticeState = { events: [], legacy: null };
/* The cache key covers BOTH storage keys: a device holding only the
 * legacy scalar (no practice-state envelope yet) must still load —
 * the store's first load migrates the scalar into a preserved
 * legacy balance. `undefined` start forces that first load. */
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

export interface PassportBoundary {
  serverVerified: boolean;
  credentialAward: boolean;
}

export default function PassportPractice({
  censusLessonIds,
  boundary,
}: {
  censusLessonIds: string[];
  boundary: PassportBoundary;
}) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const done = finalizedLessons(state);
  /* Increment 34 (Passport audit F2): read-path normalization
   * preserves finalized records for lessonIds outside the current
   * census (retired IDs). Those records stay — preservation is
   * correct — but they are labeled as preserved records outside the
   * census and never linked to a lesson route that does not exist,
   * so this panel and Progress-by-academy (census counts) no longer
   * disagree unlabeled. */
  const census = new Set(censusLessonIds);
  const preservedCount = [...done.keys()].filter((id) => !census.has(id)).length;
  const xp = practiceXp(state);
  const legacy = legacyXp(state);

  return (
    <section>
      <h2>Practice record — this device</h2>
      <p>
        <span className="chip">{xp} practice XP (local, unverified)</span>{" "}
        {legacy > 0 && (
          <span className="chip">
            of which {legacy} XP is a legacy balance — preserved from an earlier
            version&apos;s record, unverified, not new credit
          </span>
        )}{" "}
        <span className="chip">{done.size} lessons finalized</span>{" "}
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
      {legacy > 0 && (
        <p>
          The legacy balance above was carried over from this device&apos;s
          earlier Passport record (stored as a bare total under{" "}
          {LEGACY_XP_KEY}). It is preserved as history exactly as recorded —
          it is not server-verified, it awards no credential, and new
          finalized attempts add their own credit on top of it, once per
          lesson.
        </p>
      )}
      {preservedCount > 0 && (
        <p>
          {preservedCount} preserved record{preservedCount === 1 ? "" : "s"}{" "}
          below {preservedCount === 1 ? "is" : "are"} for lessonIds outside
          the current census — kept exactly as recorded on this device, not
          counted in the census totals above, and not linked to a lesson
          that is no longer in the census.
        </p>
      )}
      {done.size === 0 ? (
        <p>
          No finalized practice attempts are recorded on this device yet.
          Open a bound lesson from the ledger below, work its practice
          items, and finalize the attempt — the record appears here,
          keyed by lesson. Nothing is stored anywhere else.
        </p>
      ) : (
        <div className="cards">
          {[...done.entries()].map(([lessonId, rec]) => (
            <article className="card" key={lessonId}>
              <span className="status">
                {rec.credit} XP · {rec.attempts} finalized attempt{rec.attempts === 1 ? "" : "s"}
              </span>
              <h3>
                {census.has(lessonId) ? (
                  <Link
                    href={`/academies/${lessonId}`}
                    aria-label={`${lessonId} — open lesson`}
                  >
                    {lessonId}
                  </Link>
                ) : (
                  lessonId
                )}
              </h3>
              <p>
                {census.has(lessonId)
                  ? "Local practice state only — not server-verified, no credential."
                  : "Preserved record — this lessonId is outside the current census. Local practice state only — not server-verified, no credential."}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
