"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ONEWAY_GATE,
  ONEWAY_SERVED_QUESTIONS,
  ONEWAY_WINDOW_SEC,
} from "@/lib/oneway-data";

/**
 * The recorded one-way interview — the prep FORM (A2 build,
 * Oct 31, 2026). Seated on the Interviews page beside the
 * recorder: where the recorder rehearses hearing yourself, this
 * form rehearses the SHAPE of the vendor one-way interview some
 * postings now impose (R&I's hiring-process brief): one question,
 * one fixed two-minute window — the countdown is the point — no
 * pause, no follow-up, no panel reaction, and when the window
 * ends the answer ends. Playback after each take, then the next
 * question or the end of the set.
 *
 * Deliberate differences from the recorder next door, each one
 * the real form's own rule: the clock counts DOWN (the window is
 * the discipline) · there is no pause (a one-way form does not
 * offer one) · there is no transcript or correction step (nobody
 * corrects a one-way take) · NOTHING is saved or sent — takes
 * live in this page's memory and are gone when the page is left,
 * which is printed on the face, so no account or consent gate
 * stands in front of it.
 *
 * The question set is the labeled FIXTURE set while the accuracy
 * gate stands open (lib/oneway-data.ts): the authored set is
 * staged GREY for Eric's pass and loads by the Step-7 act.
 * Denial is a designed state, as at the recorder: plain words,
 * the setting named, the text practice set one tap away. Every
 * state is visible text — no information rides on audio or color
 * alone.
 */

type Phase = "intro" | "ready" | "recording" | "playback" | "done";

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];

function fmt(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function OneWayRecorder() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(ONEWAY_WINDOW_SEC);
  const [denied, setDenied] = useState(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobUrlRef = useRef<string | null>(null);
  const startedAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = ONEWAY_SERVED_QUESTIONS.length;
  const question = ONEWAY_SERVED_QUESTIONS[Math.min(index, total - 1)];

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

  useEffect(() => {
    return () => {
      stopTimer();
      releaseMic();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    };
  }, [releaseMic, stopTimer]);

  const finishTake = useCallback(() => {
    stopTimer();
    const type = recorderRef.current?.mimeType || "audio/webm";
    releaseMic();
    const blob = new Blob(chunksRef.current, { type });
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    blobUrlRef.current = URL.createObjectURL(blob);
    setBlobUrl(blobUrlRef.current);
    setPhase("playback");
  }, [releaseMic, stopTimer]);

  const startRecording = async () => {
    setDenied(false);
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
            recorderRef.current.stop();
          }
        };
      });
      startedAtRef.current = Date.now();
      setRemaining(ONEWAY_WINDOW_SEC);
      recorder.start(500);
      setPhase("recording");
      timerRef.current = setInterval(() => {
        const left = ONEWAY_WINDOW_SEC - (Date.now() - startedAtRef.current) / 1000;
        setRemaining(left);
        if (left <= 0 && recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
        }
      }, 250);
    } catch {
      // Denial is a designed state: plain words, the setting
      // named, the text practice set one tap away.
      setDenied(true);
      setPhase("ready");
    }
  };

  const endAnswer = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  };

  const next = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    setBlobUrl(null);
    if (index + 1 >= total) {
      setPhase("done");
    } else {
      setIndex(index + 1);
      setRemaining(ONEWAY_WINDOW_SEC);
      setPhase("ready");
    }
  };

  const restart = () => {
    setIndex(0);
    setRemaining(ONEWAY_WINDOW_SEC);
    setPhase("ready");
  };

  return (
    <article className="card">
      <span className="status">The one-way form — practice</span>
      <h3>Rehearse the recorded one-way interview</h3>

      {phase === "intro" && (
        <>
          <p>
            The real form, as postings run it: a short set of questions, answered on
            camera. One question at a time. One fixed window —{" "}
            <b>{fmt(ONEWAY_WINDOW_SEC)} per question</b> — and when the window ends, the
            answer ends. No panel in the room, no follow-up, no reaction to read. The
            recording is scored later, by people who were not there.
          </p>
          <p>
            This rehearsal keeps those rules exactly: the clock counts down, there is
            no pause, and a finished take cannot be re-recorded — you hear it back,
            then the next question comes. Nothing is saved or sent: takes live on this
            device, in this page, and are gone when you leave it. Nothing here scores
            your voice — this rehearses the form, never your accent, pitch, or pace.
          </p>
          {ONEWAY_GATE.state === "open" && (
            <p className="cite">
              Still completing: today&apos;s run uses <b>fixture prompts</b> — plain
              calibration questions that teach the form — until the authored question
              set loads after the Desk&apos;s accuracy pass.
            </p>
          )}
          <p>
            <button type="button" className="gbtn" onClick={() => setPhase("ready")}>
              Start the set — {total} questions
            </button>
          </p>
        </>
      )}

      {(phase === "ready" || phase === "recording" || phase === "playback") && (
        <>
          <p>
            <span className="status">Question {index + 1} of {total} · {question.family}</span>
          </p>
          <p style={{ fontSize: "1.05rem" }}>
            <b>{question.prompt}</b>
          </p>
          <p className="cite">
            The question prints as text here; in the real form it may be shown as text
            or played as a recorded prompt. Either way, the window opens when it lands.
          </p>

          {denied && phase === "ready" && (
            <p role="alert">
              The microphone is off for this site. Nothing was recorded. To rehearse,
              allow microphone access in your browser&apos;s site settings, then press
              Record — or keep working the{" "}
              <a href="#practice-set">text practice set</a>; the clock discipline
              transfers.
            </p>
          )}

          {phase === "ready" && (
            <p>
              <button type="button" className="gbtn" onClick={startRecording}>
                ● Record — window opens
              </button>{" "}
              <span className="cite">
                {fmt(ONEWAY_WINDOW_SEC)} from the press. No pause. Ending early is
                allowed; running long is not.
              </span>
            </p>
          )}

          {phase === "recording" && (
            <div aria-live="polite">
              <p>
                <b>● Recording</b> — window: <b>{fmt(remaining)}</b> left
              </p>
              <p>
                <button type="button" className="gbtn" onClick={endAnswer}>
                  End this answer
                </button>
              </p>
              <p className="cite">
                When the window reaches zero the take ends on its own — that is the
                form, not a malfunction.
              </p>
            </div>
          )}

          {phase === "playback" && blobUrl && (
            <div aria-live="polite">
              <p>
                <b>That is the take the raters would hear</b> — whole, uncorrected,
                exactly as the window left it.
              </p>
              <audio controls src={blobUrl} style={{ width: "100%" }} />
              <p>
                <button type="button" className="gbtn" onClick={next}>
                  {index + 1 >= total ? "Finish the set" : "Next question"}
                </button>
              </p>
              <p className="cite">
                There is no re-record for a question once its window has run — the
                next question is the only way forward, as in the real form.
              </p>
            </div>
          )}
        </>
      )}

      {phase === "done" && (
        <div aria-live="polite">
          <p>
            <b>Set complete.</b> That is the whole shape: {total} questions, {total}{" "}
            fixed windows, no follow-up, no second takes. The recording a real process
            keeps would now go to raters you never met — which is why the closing
            question matters, and why answers here are built to land inside the window
            instead of being rescued after it.
          </p>
          <p>
            <button type="button" className="gbtn alt" onClick={restart}>
              Run the set again
            </button>
          </p>
        </div>
      )}
    </article>
  );
}
