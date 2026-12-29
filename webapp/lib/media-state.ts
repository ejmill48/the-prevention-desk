"use client";

/**
 * Flow media observation state — Website Construction Increment 10.
 *
 * The media player's device-local record: per-scene playback
 * position (resume), completion, and the learner's observation
 * answers to the Flow package's own scene findings. It follows the
 * practice store's contracts exactly (lib/practice-state.ts):
 *
 *  - ONE localStorage key, ONE setItem per write — a failed write
 *    is atomic (the durable record is untouched) and NEVER throws
 *    to the caller; saves return { saved, saveError } so the UI
 *    can show a visible failure with a retry.
 *  - Observations are keyed by the package's own finding IDs: one
 *    record per finding per scene — re-answering a finding updates
 *    its record in place, never a second record.
 *  - Every record carries serverVerified: false and
 *    credentialAward: false. Nothing is sent anywhere; no account
 *    or server reads this store. The package's own scene records
 *    stand learnerActivation: false and SME review pending — this
 *    store's observations are unscored practice, and the package's
 *    feedback text is the package's, shown verbatim.
 */
export const MEDIA_STATE_KEY = "tpd_flow_media_state_v1";

export interface ObservationRecord {
  findingId: string;
  choiceIndex: number;
  correct: boolean;
  at: string;
  serverVerified: false;
  credentialAward: false;
}

export interface SceneProgress {
  positionSec: number;
  completed: boolean;
  observations: Record<string, ObservationRecord>;
}

export interface MediaState {
  scenes: Record<string, SceneProgress>;
}

const EMPTY: MediaState = { scenes: {} };

export interface SaveResult {
  saved: boolean;
  saveError: string | null;
}

function readState(): MediaState {
  try {
    const raw = window.localStorage.getItem(MEDIA_STATE_KEY);
    if (!raw) return { scenes: {} };
    const parsed = JSON.parse(raw) as Partial<MediaState>;
    if (!parsed || typeof parsed !== "object" || typeof parsed.scenes !== "object" || parsed.scenes === null) {
      return { scenes: {} };
    }
    return { scenes: parsed.scenes as MediaState["scenes"] };
  } catch {
    return { scenes: {} };
  }
}

function persist(state: MediaState): SaveResult {
  try {
    window.localStorage.setItem(MEDIA_STATE_KEY, JSON.stringify(state));
  } catch {
    return {
      saved: false,
      saveError:
        "This device's storage refused the write (unavailable or full). The change was not recorded.",
    };
  }
  try {
    window.dispatchEvent(new Event("pd-media-state"));
  } catch {
    /* the write landed; a missing UI refresh is not a save failure */
  }
  return { saved: true, saveError: null };
}

export function loadMediaState(): MediaState {
  try {
    return readState();
  } catch {
    return EMPTY;
  }
}

/** Save a scene's playback position / completion flag (resume). */
export function saveScenePosition(sceneId: string, positionSec: number, completed: boolean): SaveResult {
  try {
    const state = readState();
    const cur = state.scenes[sceneId] ?? { positionSec: 0, completed: false, observations: {} };
    state.scenes[sceneId] = { ...cur, positionSec, completed: completed || cur.completed };
    return persist(state);
  } catch (err) {
    return { saved: false, saveError: `The playback position could not be saved (${err instanceof Error ? err.message : "unknown error"}).` };
  }
}

/** Record (or update in place) the observation for one finding. */
export function recordObservation(
  sceneId: string,
  findingId: string,
  choiceIndex: number,
  correct: boolean,
): SaveResult {
  try {
    const state = readState();
    const cur = state.scenes[sceneId] ?? { positionSec: 0, completed: false, observations: {} };
    cur.observations = {
      ...cur.observations,
      [findingId]: {
        findingId,
        choiceIndex,
        correct,
        at: new Date().toISOString(),
        serverVerified: false as const,
        credentialAward: false as const,
      },
    };
    state.scenes[sceneId] = cur;
    return persist(state);
  } catch (err) {
    return { saved: false, saveError: `The observation could not be saved (${err instanceof Error ? err.message : "unknown error"}).` };
  }
}

export { EMPTY as EMPTY_MEDIA_STATE };
