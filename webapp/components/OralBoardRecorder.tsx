"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CONSENT_STATEMENTS,
  CONSENT_VERSION,
  MAX_ANSWER_DURATION_SEC,
  PRACTICE_QUESTIONS,
  formatPosition,
} from "@/lib/recordings";
import type { RecordingEntry } from "@/lib/types";
import { resolveTranscriber } from "@/lib/transcription.client";

/**
 * The recorded practice door (AI Oral Board, Phase A+B client;
 * design §2). Mounted in the Interviews room beside the text
 * practice set. The flow is the design's, step for step:
 *
 *   consent gate (before the microphone exists) → the question,
 *   spoken and shown, always both → record in-browser (position
 *   shown counting up, never a countdown) → hear yourself first,
 *   on-device, before anything leaves the browser → transcribe on
 *   the member's device by default → correct the transcript in a
 *   real edit step (or decline it — a posture, never a penalty) →
 *   submit: only the take the member submits ever uploads; a
 *   discarded take is destroyed on the device and never exists
 *   server-side.
 *
 * Designed states, not errors: microphone denial explains the
 * browser setting and leaves the text practice set one tap away;
 * an interrupted take is offered as keep-or-discard, never
 * auto-uploaded. Every state is visible text (battery 8) — no
 * information is carried by audio or color alone.
 */

type Phase =
  | "loading"
  | "signedout"
  | "consent"
  | "ready"
  | "recording"
  | "paused"
  | "interrupted"
  | "review"
  | "transcribing"
  | "correcting"
  | "saving"
  | "saved"
  | "error";

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];

export default function OralBoardRecorder() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [error, setError] = useState<string | null>(null);
  const [questionId, setQuestionId] = useState<string>(PRACTICE_QUESTIONS[0].id);
  const [elapsed, setElapsed] = useState(0);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [savedEntry, setSavedEntry] = useState<RecordingEntry | null>(null);
  const [denied, setDenied] = useState(false);
  // CX3b B5: consent stamp double-submit guard.
  const [consentBusy, setConsentBusy] = useState(false);
  // CX3b successor row4: consent-check retry round (fail-closed).
  const [checkRound, setCheckRound] = useState(0);
  /* The held take's playback URL as state, mirrored at the only two
   * write sites (finishTake sets it, discardTake clears it) alongside
   * blobUrlRef, which keeps the revoke bookkeeping. Render reads this
   * state, never the ref — a take set by any flow renders its panel
   * because the URL and the phase change in the same act. */
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const startedAtRef = useRef(0);
  const pausedAccumRef = useRef(0);
  const pauseStartRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const durationRef = useRef(0);
  const interruptedRef = useRef(false);

  const question = PRACTICE_QUESTIONS.find((q) => q.id === questionId) ?? PRACTICE_QUESTIONS[0];

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }, []);

  /* Initial consent state: the record control does not exist
   * until the member's stamp of the current version does. */
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch("/api/member/recordings");
        if (!live) return;
        if (res.status === 401) {
          setPhase("signedout");
          return;
        }
        /* CX3b successor row4 fail-closed: a failed recordings lookup
           (503 or any non-OK) is a named failed check with retry —
           never an affirmative no-consent state, and no consent
           button/offer until a successful checked response. */
        if (!res.ok) {
          setError("The recorder couldn't check your consent state just now — that check failed, so no consent is being asked for or assumed. Try the check again.");
          setPhase("error");
          return;
        }
        const data = (await res.json()) as { consent?: { current?: boolean } };
        setPhase(data.consent?.current ? "ready" : "consent");
      } catch {
        if (live) {
          setError("The recorder couldn't check your consent state just now — that check failed, so no consent is being asked for or assumed. Try the check again.");
          setPhase("error");
        }
      }
    })();
    return () => {
      live = false;
      stopTimer();
      releaseMic();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [releaseMic, stopTimer, checkRound]);

  const stampConsent = async () => {
    setError(null);
    setConsentBusy(true);
    try {
      const res = await fetch("/api/member/recordings/consent", { method: "POST" });
      if (res.status === 401) {
        setPhase("signedout");
        return;
      }
      if (!res.ok) throw new Error("stamp failed");
      setPhase("ready");
    } catch {
      setError("The consent stamp didn't save — try again.");
    } finally {
      setConsentBusy(false);
    }
  };

  const hearQuestion = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(question.prompt);
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  const currentElapsed = useCallback(() => {
    if (!startedAtRef.current) return 0;
    const paused =
      pausedAccumRef.current +
      (pauseStartRef.current ? Date.now() - pauseStartRef.current : 0);
    return Math.max(0, (Date.now() - startedAtRef.current - paused) / 1000);
  }, []);

  const finishTake = useCallback(() => {
    stopTimer();
    durationRef.current = Math.round(currentElapsed() * 10) / 10;
    setElapsed(durationRef.current);
    const type = recorderRef.current?.mimeType || "audio/webm";
    releaseMic();
    const blob = new Blob(chunksRef.current, { type });
    blobRef.current = blob;
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    blobUrlRef.current = URL.createObjectURL(blob);
    setBlobUrl(blobUrlRef.current);
    setPhase(interruptedRef.current ? "interrupted" : "review");
  }, [currentElapsed, releaseMic, stopTimer]);

  const startRecording = async () => {
    setError(null);
    setDenied(false);
    interruptedRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => finishTake();
      stream.getAudioTracks().forEach((track) => {
        track.onended = () => {
          if (recorderRef.current && recorderRef.current.state !== "inactive") {
            interruptedRef.current = true;
            recorderRef.current.stop();
          }
        };
      });
      startedAtRef.current = Date.now();
      pausedAccumRef.current = 0;
      pauseStartRef.current = null;
      setElapsed(0);
      recorder.start(500);
      setPhase("recording");
      timerRef.current = setInterval(() => {
        const e = currentElapsed();
        setElapsed(e);
        if (e >= MAX_ANSWER_DURATION_SEC && recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
        }
      }, 250);
    } catch {
      // Denial is a designed state (§2 step 4): plain words, the
      // setting named, the text practice set one tap away.
      setDenied(true);
      setPhase("ready");
    }
  };

  const pauseRecording = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "recording" || typeof recorder.pause !== "function") return;
    pauseStartRef.current = Date.now();
    recorder.pause();
    setPhase("paused");
  };

  const resumeRecording = () => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state !== "paused" || typeof recorder.resume !== "function") return;
    if (pauseStartRef.current) pausedAccumRef.current += Date.now() - pauseStartRef.current;
    pauseStartRef.current = null;
    recorder.resume();
    setPhase("recording");
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  };

  const discardTake = () => {
    chunksRef.current = [];
    blobRef.current = null;
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setBlobUrl(null);
    setDraft("");
    setTxStatus(null);
    setPhase("ready");
  };

  const transcribe = async () => {
    const blob = blobRef.current;
    if (!blob) return;
    setPhase("transcribing");
    setTxStatus("Preparing transcription…");
    try {
      const transcriber = resolveTranscriber();
      const text = await transcriber.transcribe(blob, setTxStatus);
      setDraft(text);
      setTxStatus(null);
      setPhase("correcting");
    } catch {
      setTxStatus(null);
      setError(
        "On-device transcription couldn't run here. You can try again, or save the recording without a transcript — it stays on your shelf for listening, labeled playback-only.",
      );
      setPhase("review");
    }
  };

  const submit = async (withTranscript: boolean) => {
    const blob = blobRef.current;
    if (!blob) return;
    setPhase("saving");
    setError(null);
    try {
      const form = new FormData();
      form.append("file", blob, `answer.${blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm"}`);
      form.append("questionId", question.id);
      form.append("durationSec", String(durationRef.current));
      if (withTranscript) {
        form.append("transcriptText", draft.trim());
        form.append("transcriptSource", "on_device");
        form.append("transcriptState", "corrected");
      } else {
        form.append("transcriptState", "declined");
      }
      const res = await fetch("/api/member/recordings", { method: "POST", body: form });
      const data = (await res.json()) as { entry?: RecordingEntry; error?: string };
      if (!res.ok || !data.entry) {
        setError(data.error ?? "That recording didn't save — try again.");
        setPhase("correcting");
        return;
      }
      setSavedEntry(data.entry);
      setPhase("saved");
    } catch {
      setError("That recording didn't save — try again.");
      setPhase("correcting");
    }
  };

  /* ------------------------------------------------------------------ */

  if (phase === "loading") {
    return (
      <article className="card" aria-busy="true">
        <span className="status">Recorded practice</span>
        {/* CX3b successor row4: alert pre-exists empty in the loading
            render, same skeleton as the failed-check face, filled once. */}
        <p role="alert" style={{ margin: 0 }}>{""}</p>
        <p>Checking your recording consent…</p>
      </article>
    );
  }

  if (phase === "error") {
    /* Fail-closed face: named failed check + retry only. No consent
       stamp, no microphone offer, no recorder controls. */
    return (
      <article className="card">
        <span className="status">Recorded practice</span>
        <p role="alert">{error ?? "The recorder couldn't check your consent state just now — that check failed, so no consent is being asked for or assumed. Try the check again."}</p>
        <p>
          <button type="button" className="gbtn" onClick={() => { setError(null); setPhase("loading"); setCheckRound((r) => r + 1); }}>
            Try checking again
          </button>
        </p>
      </article>
    );
  }

  if (phase === "signedout") {
    return (
      <article className="card">
        <span className="status">Recorded practice</span>
        <h3>Record an answer</h3>
        <p>
          Record yourself answering a practice question. Hear yourself back, correct the
          transcript, and keep it on your Interview History shelf in My Career. Playback
          stays inside the portal — no download, no share link, no public profile.
        </p>
        <p>
          <Link href="/signin">Sign in</Link> to record an answer.
        </p>
      </article>
    );
  }

  if (phase === "consent") {
    return (
      <article className="card">
        <span className="status">Recorded practice — consent first</span>
        <h3>Before the microphone exists</h3>
        <p>Recording starts with your consent — what is recorded, where it lives, and who hears it:</p>
        <ul>
          {CONSENT_STATEMENTS.map((s) => (
            <li key={s.slice(0, 24)} style={{ marginBottom: 8 }}>{s}</li>
          ))}
        </ul>
        <p role="alert" style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
        <p>
          <button type="button" className="gbtn" onClick={stampConsent} disabled={consentBusy} aria-busy={consentBusy}>
            {consentBusy ? "Saving your consent…" : "I understand — turn on the recorder"}
          </button><span role="status" className="sr-only">{consentBusy ? "Saving your consent…" : ""}</span>
        </p>
        <p className="cite">Consent version {CONSENT_VERSION}. Your stamp is recorded with its date; a new version re-asks before new recordings, and recordings already made stay yours.</p>
      </article>
    );
  }

  if (phase === "saved") {
    return (
      <article className="card">
        <span className="status">Saved to your shelf</span>
        {/* CX3b B2: full-face saved replacement takes focus. */}
        <h3 tabIndex={-1} ref={(el) => { el?.focus(); }}>That answer is on your Interview History shelf</h3>
        <p>
          {savedEntry?.questionPrompt}
        </p>
        <p>
          Play it back any time from{" "}
          <Link href="/profile#professional-record">My Career — Interview History</Link>. It
          lives in your portal only: no download, no share link.
        </p>
        <p>
          <button
            type="button"
            className="gbtn alt"
            onClick={() => {
              discardTake();
              setSavedEntry(null);
            }}
          >
            Record another answer
          </button>
        </p>
      </article>
    );
  }

  return (
    <article className="card">
      <span className="status">Recorded practice</span>
      <h3>Record an answer</h3>

      <div className="field">
        <label htmlFor="ob-question">
          <b>Practice question</b> — from the practice set, never the scored bank
        </label>
        <select
          id="ob-question" name="ob-question"
          value={questionId}
          disabled={phase === "recording" || phase === "paused"}
          onChange={(e) => setQuestionId(e.target.value)}
        >
          {PRACTICE_QUESTIONS.map((q) => (
            <option key={q.id} value={q.id}>
              {q.prompt}
            </option>
          ))}
        </select>
      </div>
      <p style={{ fontSize: "1.05rem" }}>
        <b>{question.prompt}</b>
      </p>
      <p>
        <button type="button" className="gbtn alt" onClick={hearQuestion}>
          🔊 Hear the question
        </button>{" "}
        <span className="cite">The question is always shown as text — nothing is carried by audio alone. The spoken question uses your own device&apos;s voice — the Desk&apos;s recorded question audio isn&apos;t here yet.</span>
      </p>

      <p role="alert" style={denied && phase === "ready" ? undefined : { margin: 0 }}>
        {denied && phase === "ready" ? (
          <>
            The microphone is off for this site. Nothing was recorded. To record, allow microphone
            access in your browser&apos;s site settings, then press Record — or keep working the{" "}
            <a href="#practice-set">text practice set</a> below; it is the same twelve questions.
          </>
        ) : (
          ""
        )}
      </p>
      <p role="alert" style={error && phase !== "review" ? undefined : { margin: 0 }}>
        {error && phase !== "review" ? error : ""}
      </p>

      {phase === "ready" && (
        <p>
          <button type="button" className="gbtn" onClick={startRecording}>
            ● Record
          </button>{" "}
          <span className="cite">
            Up to {MAX_ANSWER_DURATION_SEC / 60} minutes. You hear the take before anything
            leaves this device, and only the take you submit is saved.
          </span>
        </p>
      )}

      {(phase === "recording" || phase === "paused") && (
        <div>
          <p>
            <span aria-live="polite"><b>{phase === "recording" ? "● Recording" : "❚❚ Paused"}</b></span>
            <span aria-live="off"> — {formatPosition(elapsed)} of {formatPosition(MAX_ANSWER_DURATION_SEC)}</span>
          </p>
          <p>
            {phase === "recording" ? (
              <>
                <button type="button" className="gbtn alt" onClick={pauseRecording}>
                  Pause
                </button>{" "}
                <button type="button" className="gbtn" onClick={stopRecording}>
                  Stop
                </button>
              </>
            ) : (
              <>
                <button type="button" className="gbtn" onClick={resumeRecording}>
                  Resume
                </button>{" "}
                <button type="button" className="gbtn alt" onClick={stopRecording}>
                  Stop
                </button>
              </>
            )}
          </p>
        </div>
      )}

      <p role="alert" style={phase === "interrupted" && blobUrl ? undefined : { margin: 0 }}>
        {phase === "interrupted" && blobUrl ? (
          <>
            The recording was interrupted — what was captured is held here, and nothing has
            been uploaded. Keep it, or discard it and start over.
          </>
        ) : (
          ""
        )}
      </p>
      {(phase === "interrupted" || phase === "review" || phase === "transcribing") && blobUrl && (
        <div>
          <p>
            <b>Hear yourself first</b> — this playback is on your device; nothing has left it.
          </p>
          <audio controls preload="metadata" aria-label="Hear yourself first" src={blobUrl} style={{ width: "100%" }} />
          <p role="alert" style={error && phase === "review" ? undefined : { margin: 0 }}>{error && phase === "review" ? error : ""}</p>
          <p role="status" style={phase === "transcribing" ? undefined : { margin: 0 }}>{phase === "transcribing" ? (txStatus ?? "Transcribing on your device…") : ""}</p>
          {phase === "transcribing" ? null : (
            <p>
              <button type="button" className="gbtn" onClick={transcribe}>
                Transcribe on my device
              </button>{" "}
              <button type="button" className="gbtn alt" onClick={() => submit(false)}>
                Save without a transcript
              </button>{" "}
              <button type="button" className="gbtn alt" onClick={discardTake}>
                Discard and start over
              </button>
            </p>
          )}
          <p className="cite">
            Save without a transcript and the recording stays on your shelf for listening
            only. No coaching — and no penalty. It&apos;s your call.
          </p>
        </div>
      )}

      {(phase === "correcting" || phase === "saving") && (
        <div>
          <div className="field">
            <label htmlFor="ob-transcript">
              <b>Your transcript — correct it before it counts.</b> Coaching reads the words you
              approve here, never the raw machine draft and never your voice.
            </label>
            <textarea
              id="ob-transcript" name="ob-transcript"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={8}
              style={{ width: "100%" }}
              disabled={phase === "saving"}
            />
          </div>
          <p role="alert" style={error ? undefined : { margin: 0 }}>{error ?? ""}</p>
          <p>
            <button
              type="button"
              className="gbtn"
              disabled={phase === "saving" || draft.trim().length === 0}
              onClick={() => submit(true)}
             aria-busy={phase === "saving"}>
              {phase === "saving" ? "Saving…" : "Save to my shelf"}
            </button><span role="status" className="sr-only">{phase === "saving" ? "Saving…" : ""}</span>{" "}
            <button
              type="button"
              className="gbtn alt"
              disabled={phase === "saving"} aria-busy={phase === "saving"}
              onClick={() => submit(false)}
            >
              Save without a transcript instead
            </button>{" "}
            <button type="button" className="gbtn alt" disabled={phase === "saving"} aria-busy={phase === "saving"} onClick={discardTake}>
              Discard
            </button>
          </p>
        </div>
      )}
    </article>
  );
}
