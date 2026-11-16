"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { checkFacts, type CheckResult } from "@/lib/voice-drill-core";
import type { SceneDeck, ScenePlate } from "@/lib/voice-drill-scenes";

/**
 * Voice Drills — Phase B scene floor (Nov 15, 2026). The sibling of
 * components/VoiceDrills.tsx (Phase A, untouched): the same session
 * flow, the same check, a different prompt. Here the Desk shows a
 * SCENE — a plate at reading size — and the candidate gives the
 * size-up aloud (push-to-talk) or typed; the two stand equal. The
 * check is lib/voice-drill-core.ts's text match against the scene's
 * AUTHORED fact set (Division's packs, passed whole through CD's
 * gate, PLI's verification, and Eric's SME pass), and the reveal is
 * the model size-up — the answer of record. Two drills carry the
 * walk-around form: Drill 6's officer's 360 (its reveal plate and
 * beats) comes BEFORE the spoken size-up; Drill 7 checks twice —
 * the size-up against the front fact set, then, after its reveal
 * plate, the 360 update against the update's own fact set.
 *
 * Privacy by construction (the D-3 disclosed posture, Phase A's
 * words): recognition runs through the BROWSER's
 * SpeechRecognition — disclosed on the face above this component.
 * This component sends nothing anywhere: no fetch, no storage, no
 * analytics call carries the answer text. The transcript lives in
 * this component's state and dies with the session; the session
 * tally counts facts, never words, and is never written anywhere.
 * The component contains NO audio analysis of any kind and grades
 * no accent, pitch, or speech pattern.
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

/* The caption form of record (the homepage's .hp-scene-label):
 * Steel caps beneath the plate, never overlaid. Inlined here so the
 * form stands on this face without the homepage's scoped sheet. */
const CAPTION_STYLE: React.CSSProperties = {
  display: "block",
  fontSize: "0.72rem",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "#46617A",
  marginTop: 6,
};

function PlateFigure({ plate }: { plate: ScenePlate }) {
  return (
    <figure style={{ margin: 0 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/brand/voice-scenes/${plate.base}-1024.webp`}
        srcSet={`/brand/voice-scenes/${plate.base}-1024.webp 1024w, /brand/voice-scenes/${plate.base}-1600.webp 1600w`}
        sizes="(max-width: 760px) 100vw, 720px"
        alt={plate.alt}
        style={{ width: "100%", height: "auto", display: "block" }}
        decoding="async"
      />
      {plate.caption && <figcaption style={CAPTION_STYLE}>{plate.caption}</figcaption>}
    </figure>
  );
}

type Step =
  | "present" // plate + brief + charge; the answer box when the
  // walk-around (where the drill carries one) has been walked
  | "walkaround" // Drill 6: the reveal plate + the officer's beats
  | "checked" // size-up result + the model size-up
  | "update-reveal" // Drill 7: the reveal plate, before the update
  | "update-answer" // Drill 7: the update's answer box
  | "update-checked"; // Drill 7: update result + the update of record

export default function SceneDrills({ deck, certName }: { deck: SceneDeck; certName: string }) {
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>("present");
  const [walked, setWalked] = useState(false);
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
  const [updateResult, setUpdateResult] = useState<CheckResult | null>(null);
  const [tally, setTally] = useState({ scenes: 0, hits: 0, total: 0 });
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const drill = deck.drills[index];
  const done = index >= deck.drills.length;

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
    if (!drill) return;
    const res = checkFacts(drill.facts, answerText);
    setResult(res);
    setStep("checked");
    setTally((t) => ({ ...t, hits: t.hits + res.hits, total: t.total + res.total }));
  }

  function runUpdateCheck() {
    if (!drill?.update) return;
    const res = checkFacts(drill.update.facts, answerText);
    setUpdateResult(res);
    setStep("update-checked");
    setTally((t) => ({ ...t, hits: t.hits + res.hits, total: t.total + res.total }));
  }

  function next() {
    const nextIndex = index + 1;
    setTally((t) => ({ ...t, scenes: t.scenes + 1 }));
    setIndex(nextIndex);
    setStep("present");
    setWalked(false);
    setAnswerText("");
    setInterim("");
    setResult(null);
    setUpdateResult(null);
    const nextDrill = deck.drills[nextIndex];
    if (nextDrill && voiceOn) speak(`${nextDrill.brief} ${nextDrill.charge}`);
  }

  if (done) {
    return (
      <div className="card" style={{ maxWidth: 720, marginTop: 18 }}>
        <h3 style={{ marginTop: 0 }}>Deck complete — this session&apos;s readout</h3>
        <p>
          You drilled <b>{tally.scenes}</b> scene{tally.scenes === 1 ? "" : "s"} of the{" "}
          {certName} size-up deck. Across them, your answers carried{" "}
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

  if (!drill) return null;

  const needsWalk = Boolean(drill.walkaround) && !walked;
  const lastDrill = index + 1 >= deck.drills.length;

  const answerBox = (onCheck: () => void) => (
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
      <label htmlFor="sd-answer" style={{ display: "block", marginTop: 10 }}>
        <b>Your answer</b>
        {interim && <span style={{ color: "var(--slate)" }}> — hearing: {interim}</span>}
      </label>
      <textarea
        id="sd-answer"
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
          onClick={onCheck}
          disabled={answerText.trim().length === 0}
        >
          Check my answer →
        </button>
      </p>
    </div>
  );

  const resultCard = (res: CheckResult, recordLabel: string, record: string) => (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>
        Key facts: {res.hits} of {res.total} in your answer
      </h3>
      <p style={{ marginBottom: 6 }}>
        <b>Landed:</b>
      </p>
      {res.results.filter((r) => r.hit).length === 0 ? (
        <p style={{ color: "var(--slate)", marginTop: 0 }}>
          None of this scene&apos;s key facts were in the answer as the check reads words —
          the answer of record is below.
        </p>
      ) : (
        <ul style={{ marginTop: 0 }}>
          {res.results
            .filter((r) => r.hit)
            .map((r) => (
              <li key={r.fact}>✓ {r.fact}</li>
            ))}
        </ul>
      )}
      <p style={{ marginBottom: 6 }}>
        <b>Missed:</b>
      </p>
      {res.results.filter((r) => !r.hit).length === 0 ? (
        <p style={{ color: "var(--slate)", marginTop: 0 }}>Nothing missed — every key fact was in your words.</p>
      ) : (
        <ul style={{ marginTop: 0 }}>
          {res.results
            .filter((r) => !r.hit)
            .map((r) => (
              <li key={r.fact}>— {r.fact}</li>
            ))}
        </ul>
      )}
      <p style={{ color: "var(--slate)" }}>
        The check matches the words of the facts, not their meaning: a right answer
        said in different words can miss here. Read the model — that is the teaching.
      </p>
      <p style={{ marginBottom: 4 }}>
        <b>{recordLabel}</b> {record}
      </p>
      {drill.citation && (
        <p className="pairline" style={{ marginBottom: 0 }}>
          {drill.citation}
        </p>
      )}
    </div>
  );

  return (
    <div style={{ maxWidth: 720, marginTop: 18 }}>
      <p className="pairline" style={{ marginBottom: 6 }}>
        {certName} · Size-Up Scenes · scene {index + 1} of {deck.drills.length}
        {deck.scope === "sample" ? " · free sample set" : ""}
      </p>

      {step === "present" && (
        <>
          <PlateFigure plate={drill.plate} />
          <div className="card" style={{ marginTop: 14 }}>
            <p style={{ fontSize: "1.45rem", lineHeight: 1.35, margin: "4px 0 8px" }}>
              <b>{drill.title}</b>
            </p>
            <p style={{ margin: "0 0 8px" }}>{drill.brief}</p>
            <p style={{ margin: "0 0 14px" }}>
              <b>{drill.charge}</b>
            </p>
            <p style={{ margin: 0 }}>
              <button
                type="button"
                className="btn alt"
                onClick={() => speak(`${drill.brief} ${drill.charge}`)}
              >
                🔊 Hear the brief
              </button>{" "}
              <label style={{ color: "var(--slate)" }}>
                <input
                  type="checkbox"
                  checked={voiceOn}
                  onChange={(e) => setVoiceOn(e.target.checked)}
                />{" "}
                Read each brief aloud as it comes
              </label>
            </p>
          </div>

          {needsWalk ? (
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn" onClick={() => setStep("walkaround")}>
                Walk around — the officer&apos;s 360 →
              </button>
            </p>
          ) : (
            answerBox(runCheck)
          )}
        </>
      )}

      {step === "walkaround" && drill.walkaround && (
        <div style={{ marginTop: 4 }}>
          <h3 style={{ marginTop: 0 }}>Walk-around — the officer&apos;s 360</h3>
          <PlateFigure plate={drill.walkaround.plate} />
          <div className="card" style={{ marginTop: 14 }}>
            <p style={{ marginTop: 0 }}>
              <b>The officer&apos;s beats:</b>
            </p>
            <ul style={{ marginBottom: 0 }}>
              {drill.walkaround.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
          <p style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setWalked(true);
                setStep("present");
              }}
            >
              Now give your size-up →
            </button>
          </p>
        </div>
      )}

      {step === "checked" && result && (
        <div style={{ marginTop: 16 }}>
          {resultCard(result, "The model size-up:", drill.model)}
          <p style={{ marginTop: 12 }}>
            {drill.update ? (
              <button type="button" className="btn" onClick={() => setStep("update-reveal")}>
                Walk around — the officer&apos;s 360 →
              </button>
            ) : (
              <button type="button" className="btn" onClick={next}>
                {lastDrill ? "Finish the deck →" : "Next scene →"}
              </button>
            )}
          </p>
        </div>
      )}

      {step === "update-reveal" && drill.update && (
        <div style={{ marginTop: 4 }}>
          <h3 style={{ marginTop: 0 }}>Walk-around — the officer&apos;s 360</h3>
          <PlateFigure plate={drill.update.plate} />
          <p style={{ marginTop: 12 }}>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setAnswerText("");
                setInterim("");
                setStep("update-answer");
              }}
            >
              {drill.update.charge} →
            </button>
          </p>
        </div>
      )}

      {step === "update-answer" && drill.update && (
        <div style={{ marginTop: 4 }}>
          <p style={{ fontSize: "1.2rem", margin: "4px 0 0" }}>
            <b>{drill.update.charge}</b>
          </p>
          {answerBox(runUpdateCheck)}
        </div>
      )}

      {step === "update-checked" && updateResult && drill.update && (
        <div style={{ marginTop: 16 }}>
          {resultCard(updateResult, "The 360 update of record:", drill.update.text)}
          <p style={{ marginTop: 12 }}>
            <button type="button" className="btn" onClick={next}>
              {lastDrill ? "Finish the deck →" : "Next scene →"}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
