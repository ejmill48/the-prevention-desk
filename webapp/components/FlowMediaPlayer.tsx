"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  MEDIA_STATE_KEY,
  loadMediaState,
  recordObservation,
  saveScenePosition,
  type MediaState,
} from "@/lib/media-state";
import { displayPermutation } from "@/lib/option-permutation";

/**
 * Flow media player — Website Construction Increment 10.
 *
 * Plays the Flow package's four custodied scene clips in this
 * isolated development build, against the package's OWN scene
 * records (findings, prompts, choices, feedback — verbatim from
 * data/flow-scenes/, byte-exact from the package). Nothing here
 * re-authors instructional content:
 *
 *  - playback with the package's descriptive captions offered as
 *    a caption track (labeled descriptive — NOT a transcript; the
 *    clips' audio content is unverified);
 *  - playback-rate control and resume-from-saved-position (the
 *    FI-I journey bundle named the package's missing playbackRate
 *    and resume persistence as gaps — this runtime supplies them
 *    at the website layer, on this device only);
 *  - the tab hiding pauses playback (visibilitychange);
 *  - each finding is an observation checkpoint: seek to its
 *    window, answer the package's prompt, read the package's own
 *    feedback. Observations persist through lib/media-state.ts
 *    under the store contracts (atomic writes, visible failed-save
 *    with retry, one record per finding).
 *
 * Posture: unscored practice. serverVerified: false ·
 * credentialAward: false · SME review pending (the package's own
 * grading). CLOSURE_ACTIVE — development build only.
 */
export interface FlowFinding {
  id: string;
  tSec: number;
  windowSec: [number, number];
  description: string;
  prompt: string;
  choices: string[];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackIncorrect: string;
}
export interface FlowScene {
  manifestId: string;
  title: string;
  durationSec: number;
  sceneOrientation: string;
  mediaFile: string;
  captionFile: string;
  findings: FlowFinding[];
  accuracyFlags: string[];
  lessonBindingProposal: string;
}

const EMPTY_MEDIA: MediaState = { scenes: {} };
let cachedMediaRaw: string | undefined = undefined;
let cachedMediaState: MediaState = EMPTY_MEDIA;

function subscribeMedia(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === MEDIA_STATE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pd-media-state", onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pd-media-state", onChange);
  };
}

function getMediaSnapshot(): MediaState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(MEDIA_STATE_KEY);
  } catch {
    raw = null;
  }
  const cacheKey = raw ?? "";
  if (cacheKey !== cachedMediaRaw) {
    cachedMediaRaw = cacheKey;
    cachedMediaState = loadMediaState();
  }
  return cachedMediaState;
}

function getMediaServerSnapshot(): MediaState {
  return EMPTY_MEDIA;
}

export default function FlowMediaPlayer({ scenes }: { scenes: FlowScene[] }) {
  const [sceneId, setSceneId] = useState(scenes[0]?.manifestId ?? "");
  const state = useSyncExternalStore(subscribeMedia, getMediaSnapshot, getMediaServerSnapshot);
  const [rate, setRate] = useState(1);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [retryOp, setRetryOp] = useState<(() => void) | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedPos = useRef(0);

  const scene = scenes.find((s) => s.manifestId === sceneId) ?? scenes[0];
  const progress = state.scenes[scene?.manifestId ?? ""] ?? {
    positionSec: 0,
    completed: false,
    observations: {},
  };

  /* Resume: when the scene changes, restore the saved position
   * once metadata is available; reset the save throttle. */
  useEffect(() => {
    lastSavedPos.current = -10;
    const v = videoRef.current;
    if (!v || !scene) return;
    const restore = () => {
      const saved = loadMediaState().scenes[scene.manifestId];
      if (saved && saved.positionSec > 1 && saved.positionSec < scene.durationSec - 1) {
        try { v.currentTime = saved.positionSec; } catch { /* metadata race — position stays at 0 */ }
      }
    };
    v.addEventListener("loadedmetadata", restore);
    return () => v.removeEventListener("loadedmetadata", restore);
  }, [scene]);

  /* visibilitychange: a hidden tab pauses playback (the journey
   * bundle named the package's missing pause as a gap). */
  useEffect(() => {
    const onVis = () => {
      const v = videoRef.current;
      if (document.hidden && v && !v.paused) v.pause();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!scene) return null;

  const persistPosition = (completed: boolean) => {
    const v = videoRef.current;
    if (!v) return;
    const r = saveScenePosition(scene.manifestId, v.currentTime, completed);
    if (!r.saved) {
      setSaveError(r.saveError);
      setRetryOp(() => () => persistPosition(completed));
    } else {
      setSaveError(null);
      setRetryOp(null);
      lastSavedPos.current = v.currentTime;
    }
  };

  const answer = (f: FlowFinding, choiceIndex: number) => {
    const r = recordObservation(scene.manifestId, f.id, choiceIndex, choiceIndex === f.correctIndex);
    if (!r.saved) {
      setSaveError(r.saveError);
      setRetryOp(() => () => answer(f, choiceIndex));
    } else {
      setSaveError(null);
      setRetryOp(null);
    }
  };

  const observedCount = Object.keys(progress.observations).length;

  return (
    <section aria-label="Flow scene player">
      <div role="group" aria-label="Choose a scene" style={{ marginBottom: "1rem" }}>
        {scenes.map((s) => (
          <button
            key={s.manifestId}
            type="button"
            className={s.manifestId === scene.manifestId ? "btn" : "btn alt"}
            aria-pressed={s.manifestId === scene.manifestId}
            onClick={() => setSceneId(s.manifestId)}
            style={{ marginRight: "8px", marginBottom: "8px" }}
          >
            {s.title}
          </button>
        ))}
      </div>

      <video
        ref={videoRef}
        key={scene.manifestId}
        controls
        playsInline
        preload="metadata"
        aria-label={scene.title}
        src={`/flow-media/${scene.mediaFile}`}
        style={{ width: "100%", maxWidth: "960px", background: "#000", borderRadius: "8px" }}
        onLoadedMetadata={(e) => { e.currentTarget.playbackRate = rate; }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime;
          if (Math.abs(t - lastSavedPos.current) >= 5) persistPosition(false);
        }}
        onPause={() => persistPosition(false)}
        onEnded={() => persistPosition(true)}
      >
        <track
          kind="captions"
          src={`/flow-media/${scene.captionFile}`}
          srcLang="en"
          label="Descriptive captions (not a transcript)"
        />
        Your browser does not support embedded video playback.
      </video>
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        {scene.sceneOrientation} · {scene.durationSec.toFixed(0)}s · Captions: the
        package&apos;s descriptive scene captions — camera/scene descriptions,
        NOT a speech transcript (the clips&apos; audio content is unverified).
        {progress.completed
          ? " You have played this scene to the end on this device."
          : progress.positionSec > 1
            ? ` Resume position saved on this device at ${Math.floor(progress.positionSec)}s.`
            : ""}
      </p>
      <label style={{ display: "block", marginBottom: "1rem" }}>
        Playback rate{" "}
        <select
          value={rate}
          onChange={(e) => {
            const r = Number(e.target.value);
            setRate(r);
            if (videoRef.current) videoRef.current.playbackRate = r;
          }}
        >
          {[0.75, 1, 1.25, 1.5, 2].map((r) => (
            <option key={r} value={r}>{r}×</option>
          ))}
        </select>
      </label>

      {scene.accuracyFlags.length > 0 && (
        <div role="note" style={{ marginBottom: "1rem" }}>
          <strong>Package accuracy flags for this scene:</strong>
          <ul>
            {scene.accuracyFlags.map((f) => (
              <li key={f.slice(0, 32)}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      <p role="alert" style={saveError ? { marginBottom: "1rem" } : { margin: 0 }}>
        {saveError ? (
          <strong>
            A save failed on this device — {saveError} Nothing was recorded;
            your place and answers above are unchanged.{" "}
            {retryOp && (
              <button type="button" className="btn" onClick={() => retryOp()}>
                Retry the save
              </button>
            )}
          </strong>
        ) : (
          ""
        )}
      </p>

      <h2 className="sub-heading">
        Observation checkpoints — {observedCount} of {scene.findings.length} recorded
      </h2>
      {scene.findings.map((f) => {
        const obs = progress.observations[f.id];
        return (
          <article className="card" key={f.id} style={{ marginBottom: "1rem" }}>
            <span className="status">
              Finding {f.id} · window {f.windowSec[0]}–{f.windowSec[1]}s
            </span>
            <p>{f.prompt}</p>
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                const v = videoRef.current;
                if (v) { v.currentTime = f.tSec; void v.play().catch(() => {}); }
              }}
              style={{ marginBottom: "8px" }}
            >
              Watch this segment
            </button>
            <div role="group" aria-label={`Choices for finding ${f.id}`}>
              {displayPermutation(`flow:${scene.manifestId}:${f.id}`, f.choices.length).map((ci) => { const c = f.choices[ci]; return (
                <button
                  key={ci}
                  type="button"
                  className={obs?.choiceIndex === ci ? "btn" : "btn alt"}
                  aria-pressed={obs?.choiceIndex === ci}
                  onClick={() => answer(f, ci)}
                  style={{ display: "block", margin: "6px 0", textAlign: "left" }}
                >
                  {c}
                </button>
              ); })}
            </div>
            <p role="status" style={obs ? undefined : { margin: 0 }}>
              <strong>{obs ? (obs.correct ? f.feedbackCorrect : f.feedbackIncorrect) : ""}</strong>
            </p>
          </article>
        );
      })}
      <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
        Findings, prompts, choices and feedback are the Flow package&apos;s
        own, served byte-exact from its scene records. The package grades
        these scenes ACTIVATE-CANDIDATE with SME review pending; its
        lesson-binding line for this scene reads “{scene.lessonBindingProposal}”
        — a proposal in the package, not a canonical binding made here.
        Observations are unscored practice on this device only — not
        checked by the server, and no credential is awarded.
      </p>
    </section>
  );
}
