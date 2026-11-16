"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { checkFacts, type CheckResult } from "@/lib/voice-drill-core";
import type { VoiceDrillDeck } from "@/lib/voice-drills";

/**
 * Voice Drills — the drill floor (Phase A, Nov 1, 2026).
 *
 * The loop: the Desk asks (the prompt stands big on the face and can
 * be read aloud by the browser's own speech synthesis), the
 * candidate answers by push-to-talk or by typing — the two stand
 * equal — and the check counts which of the item's key facts the
 * answer carried. The check is lib/voice-drill-core.ts's text match
 * and nothing else: this component contains NO audio analysis of any
 * kind, grades no accent, pitch, or speech pattern, and cannot tell
 * a spoken answer from a typed one.
 *
 * Privacy by construction (the D-3 disclosed posture): recognition
 * runs through the BROWSER's SpeechRecognition — in Chrome that is
 * Google's cloud recognizer, disclosed on the face above this
 * component. This component sends nothing anywhere: no fetch, no
 * storage, no analytics call carries the answer text. The transcript
 * lives in this component's state and dies with the session; the
 * session tally below counts facts, never words, and is never
 * written anywhere.
 */

/* Minimal shape of the browser's SpeechRecognition (not in the
 * standard TS DOM lib). Only the surface this component drives. */
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export default function VoiceDrills({ deck, certName }: { deck: VoiceDrillDeck; certName: string }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"answer" | "checked">("answer");
  const [answerText, setAnswerText] = useState("");
  const [interim, setInterim] = useState("");
  const [listening, setListening] = useState(false);
  // Capability read the estate's way (the DailyBoardGame pattern):
  // useSyncExternalStore with a null server snapshot — the mic
  // branch renders only where the browser actually offers the API.
  const recSupported = useSyncExternalStore(
    () => () => {},
    () => recognitionCtor() !== null,
    () => null,
  );
  const [recNote, setRecNote] = useState<string | null>(null);
  const [voiceOn, setVoiceOn] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [tally, setTally] = useState({ items: 0, hits: 0, total: 0 });
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const item = deck.items[index];
  const done = index >= deck.items.length;

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        /* already stopped */
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speak(text: string) {
    try {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.98;
      window.speechSynthesis.speak(utterance);
    } catch {
      /* synthesis failed — the text stands on the face; the drill
       * degrades to text-only without erroring. */
    }
  }

  function startListening() {
    const Ctor = recognitionCtor();
    if (!Ctor || listening) return;
    setRecNote(null);
    try {
      const rec = new Ctor();
      rec.lang = "en-US";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          if (r.isFinal) {
            const text = r[0].transcript.trim();
            if (text) {
              setAnswerText((prev) => `${prev} ${text}`.trim());
            }
          } else {
            interimText += r[0].transcript;
          }
        }
        setInterim(interimText);
      };
      rec.onend = () => {
        setListening(false);
        setInterim("");
      };
      rec.onerror = () => {
        setListening(false);
        setInterim("");
        setRecNote(
          "The browser's recognizer stopped — it may have been denied the microphone. The typed answer below is the same drill.",
        );
      };
      recRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      setRecNote("Voice recognition could not start in this browser. The typed answer below is the same drill.");
    }
  }

  function stopListening() {
    try {
      recRef.current?.stop();
    } catch {
      setListening(false);
    }
  }

  function runCheck() {
    if (!item) return;
    const res = checkFacts(item.facts, answerText);
    setResult(res);
    setPhase("checked");
    setTally((t) => ({ items: t.items + 1, hits: t.hits + res.hits, total: t.total + res.total }));
  }

  function next() {
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setPhase("answer");
    setAnswerText("");
    setInterim("");
    setResult(null);
    const nextItem = deck.items[nextIndex];
    if (nextItem && voiceOn) speak(nextItem.stem);
  }

  if (done) {
    return (
      <div className="card" style={{ maxWidth: 720, marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Deck complete — this session&apos;s readout</h3>
        <p>
          You drilled <b>{tally.items}</b> item{tally.items === 1 ? "" : "s"} of the {certName}{" "}
          {deck.domain ?? "whole-track"} deck. Across them, your answers carried{" "}
          <b>
            {tally.hits} of {tally.total}
          </b>{" "}
          key facts. That count lives on this face only — nothing was recorded, and leaving
          clears it.
        </p>
        <p style={{ marginBottom: 0 }}>
          <Link className="btn alt" href="/lab/voice-drills">
            Pick another deck →
          </Link>{" "}
          <Link className="btn alt" href="/lab">
            Back to the Lab →
          </Link>
        </p>
      </div>
    );
  }

  if (!item) return null;

  return (
    <div style={{ maxWidth: 720, marginTop: 18 }}>
      <p className="pairline" style={{ marginBottom: 6 }}>
        {certName} · {item.domain} · item {index + 1} of {deck.items.length}
        {deck.scope === "sample" ? " · free sample deck" : ""}
      </p>

      <div className="card">
        <p style={{ fontSize: "1.45rem", lineHeight: 1.35, margin: "4px 0 14px" }}>
          <b>{item.stem}</b>
        </p>
        <p style={{ margin: 0 }}>
          <button type="button" className="btn alt" onClick={() => speak(item.stem)}>
            🔊 Hear the question
          </button>{" "}
          <label style={{ color: "var(--slate)" }}>
            <input
              type="checkbox"
              checked={voiceOn}
              onChange={(e) => setVoiceOn(e.target.checked)}
            />{" "}
            Read each question aloud as it comes
          </label>
        </p>
      </div>

      {phase === "answer" && (
        <div style={{ marginTop: 16 }}>
          {recSupported === false ? (
            <p style={{ color: "var(--slate)", maxWidth: 680 }}>
              This browser doesn&apos;t offer voice recognition here, so there is no mic
              button — the typed answer below is the same drill, checked the same way.
            </p>
          ) : (
            <>
              <p style={{ margin: 0 }}>
                <button
                  type="button"
                  className="btn"
                  aria-pressed={listening}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    startListening();
                  }}
                  onPointerUp={stopListening}
                  onPointerLeave={() => {
                    if (listening) stopListening();
                  }}
                  onPointerCancel={stopListening}
                  onKeyDown={(e) => {
                    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                      e.preventDefault();
                      startListening();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      stopListening();
                    }
                  }}
                  style={{ touchAction: "none" }}
                >
                  {listening ? "🎙️ Listening… release to stop" : "🎙️ Hold to answer aloud"}
                </button>
              </p>
              <p style={{ color: "var(--slate)", marginTop: 8 }}>
                Hold the button (or hold Space with it focused), say the answer in your own
                words, and let go. Or type — both stand equal, and you can edit the words
                before checking.
              </p>
            </>
          )}
          {recNote && (
            <p style={{ color: "var(--slate)" }}>
              <b>Note:</b> {recNote}
            </p>
          )}
          <label htmlFor="vd-answer" style={{ display: "block", marginTop: 10 }}>
            <b>Your answer</b>
            {interim && <span style={{ color: "var(--slate)" }}> — hearing: {interim}</span>}
          </label>
          <textarea
            id="vd-answer"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            rows={4}
            style={{ width: "100%", marginTop: 6 }}
            placeholder="Say it the way you'd say it on the job — the key facts are what count."
          />
          <p style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn"
              onClick={runCheck}
              disabled={answerText.trim().length === 0}
            >
              Check my answer →
            </button>
          </p>
        </div>
      )}

      {phase === "checked" && result && (
        <div style={{ marginTop: 16 }}>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>
              Key facts: {result.hits} of {result.total} in your answer
            </h3>
            <p style={{ marginBottom: 6 }}>
              <b>Landed:</b>
            </p>
            {result.results.filter((r) => r.hit).length === 0 ? (
              <p style={{ color: "var(--slate)", marginTop: 0 }}>None of this item&apos;s key facts were in the answer as the check reads words — the answer of record is below.</p>
            ) : (
              <ul style={{ marginTop: 0 }}>
                {result.results
                  .filter((r) => r.hit)
                  .map((r) => (
                    <li key={r.fact}>✓ {r.fact}</li>
                  ))}
              </ul>
            )}
            <p style={{ marginBottom: 6 }}>
              <b>Missed:</b>
            </p>
            {result.results.filter((r) => !r.hit).length === 0 ? (
              <p style={{ color: "var(--slate)", marginTop: 0 }}>Nothing missed — every key fact was in your words.</p>
            ) : (
              <ul style={{ marginTop: 0 }}>
                {result.results
                  .filter((r) => !r.hit)
                  .map((r) => (
                    <li key={r.fact}>— {r.fact}</li>
                  ))}
              </ul>
            )}
            <p style={{ color: "var(--slate)" }}>
              The check matches the words of the facts, not their meaning: a right answer
              said in different words can miss here. Read the why — that is the teaching.
            </p>
            <p>
              <b>The answer of record:</b> {item.answer}
            </p>
            <p style={{ marginBottom: 4 }}>
              <b>Why:</b> {item.explanation}
            </p>
            {item.citation && (
              <p className="pairline" style={{ marginBottom: 0 }}>
                {item.citation}
              </p>
            )}
          </div>
          <p style={{ marginTop: 12 }}>
            <button type="button" className="btn" onClick={next}>
              {index + 1 >= deck.items.length ? "Finish the deck →" : "Next question →"}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
