"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Guided Breathing — no-data exercise (Mental Health Briefing §6 tool,
 * Stage 2 Batch 2). A paced-breathing exercise with two patterns (box
 * 4-4-4-4 and a long-exhale 4-in/6-out), a visual pace circle, an optional
 * soft audio cue at phase changes, and reduced-motion support (the pace is
 * carried by text + a seconds count when motion is reduced). NO DATA AT
 * ALL: no storage key, nothing persisted, nothing transmitted, no session
 * history — the cycle counter lives in component state and dies with the
 * page. The instructions print, so the exercise exists on paper too.
 */

type Phase = { label: string; seconds: number; kind: "in" | "holdIn" | "out" | "holdOut" };
type Pattern = { id: string; name: string; blurb: string; phases: Phase[] };

const PATTERNS: Pattern[] = [
  {
    id: "box",
    name: "Box breathing — 4 · 4 · 4 · 4",
    blurb:
      "The pattern many crews learn for steady pacing: in for four, hold for four, out for four, hold for four. Count the sides of the box.",
    phases: [
      { label: "Breathe in", seconds: 4, kind: "in" },
      { label: "Hold", seconds: 4, kind: "holdIn" },
      { label: "Breathe out", seconds: 4, kind: "out" },
      { label: "Hold", seconds: 4, kind: "holdOut" },
    ],
  },
  {
    id: "settle",
    name: "Long exhale — in 4, out 6",
    blurb:
      "A slower pattern: breathe in for four, then out for a long six. The long way out is the point of this one.",
    phases: [
      { label: "Breathe in", seconds: 4, kind: "in" },
      { label: "Breathe out, slowly", seconds: 6, kind: "out" },
    ],
  },
];

export default function GuidedBreathingTool() {
  const [patternId, setPatternId] = useState("box");
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  /* CX3c C4: cue/reduced-motion failures name themselves — silence is
     not the failure mode. */
  const [cueFailed, setCueFailed] = useState(false);
  const [motionUnknown, setMotionUnknown] = useState(false);
  // Render-facing snapshot of the engine ref, synced wherever the
  // engine mutates (pace tick, start/pause, reset, pattern change)
  // — render reads this, never the ref.
  const [view, setView] = useState({ phaseIdx: 0, banked: 0, cycles: 0, elapsed: 0 });

  const engine = useRef({
    phaseIdx: 0,
    phaseElapsedAtPause: 0, // ms into the current phase banked before the last start
    startedAt: 0, // Date.now() of the last start
    cycles: 0,
    lastPhaseIdx: 0,
  });
  const audioCtx = useRef<AudioContext | null>(null);
  /* The sound mirror is written in the setter path (the checkbox
   * handler below), never during render — a discarded render can no
   * longer leave the mirror ahead of the committed state. */
  const soundOnRef = useRef(false);

  const pattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];

  const syncView = useCallback((elapsedMs: number) => {
    const e = engine.current;
    setView({ phaseIdx: engine.current.phaseIdx, banked: e.phaseElapsedAtPause, cycles: e.cycles, elapsed: elapsedMs });
  }, []);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: matchMedia prefers-reduced-motion is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch {
      /* CX3c C4: detection failure is named on the face below. */
      setMotionUnknown(true);
    }
  }, []);

  const playCue = useCallback((kind: Phase["kind"]) => {
    if (!soundOnRef.current) return;
    try {
      if (!audioCtx.current) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx.current = new AC();
      }
      const ctx = audioCtx.current;
      if (ctx.state === "suspended") void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = kind === "in" ? 220 : kind === "out" ? 165 : 196;
      const t = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
      setCueFailed(false);
    } catch {
      /* CX3c C4: sound switched on and failing says so in the alert. */
      setCueFailed(true);
    }
  }, []);

  const phaseElapsedMs = useCallback((): number => {
    const e = engine.current;
    return e.phaseElapsedAtPause + (running ? Date.now() - e.startedAt : 0);
  }, [running]);

  // The pace loop — advances phases while running. Runs always; acts only
  // when the engine is running.
  useEffect(() => {
    if (!running) return;
    const iv = window.setInterval(() => {
      const e = engine.current;
      const pat = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
      let elapsed = e.phaseElapsedAtPause + (Date.now() - e.startedAt);
      let idx = e.phaseIdx;
      let guard = 0;
      while (elapsed >= pat.phases[idx].seconds * 1000 && guard++ < 16) {
        elapsed -= pat.phases[idx].seconds * 1000;
        idx = (idx + 1) % pat.phases.length;
        if (idx === 0) e.cycles += 1;
      }
      if (idx !== e.phaseIdx) {
        e.phaseIdx = idx;
        e.phaseElapsedAtPause = elapsed;
        e.startedAt = Date.now();
        playCue(pat.phases[idx].kind);
      }
      syncView(elapsed);
    }, 100);
    return () => window.clearInterval(iv);
  }, [running, patternId, playCue, syncView]);

  const startPause = useCallback(() => {
    const e = engine.current;
    if (running) {
      e.phaseElapsedAtPause = phaseElapsedMs();
      setRunning(false);
    } else {
      e.startedAt = Date.now();
      setRunning(true);
      playCue(pattern.phases[e.phaseIdx].kind);
    }
    syncView(e.phaseElapsedAtPause);
  }, [running, pattern, phaseElapsedMs, playCue, syncView]);

  function reset() {
    const e = engine.current;
    e.phaseIdx = 0;
    e.phaseElapsedAtPause = 0;
    e.cycles = 0;
    e.startedAt = Date.now();
    setRunning(false);
    syncView(0);
  }

  const choosePattern = useCallback((id: string) => {
    setPatternId(id);
    const e = engine.current;
    e.phaseIdx = 0;
    e.phaseElapsedAtPause = 0;
    e.cycles = 0;
    e.startedAt = Date.now();
    setRunning(false);
    syncView(0);
  }, [syncView]);

  const phase = pattern.phases[view.phaseIdx];
  const elapsed = view.elapsed;
  const frac = Math.min(1, elapsed / (phase.seconds * 1000));
  const secondsLeft = Math.max(1, phase.seconds - Math.floor(elapsed / 1000));
  const scale = reducedMotion
    ? 1
    : phase.kind === "in"
      ? 1 + 0.35 * frac
      : phase.kind === "holdIn"
        ? 1.35
        : phase.kind === "out"
          ? 1.35 - 0.35 * frac
          : 1;

  return (
    <div>
      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>Choose a pattern</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }} role="group" aria-label="Breathing pattern">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="btn"
                onClick={() => choosePattern(p.id)}
                aria-pressed={p.id === patternId}
                style={
                  p.id === patternId
                    ? { borderColor: "#b3271e", fontWeight: 700 }
                    : undefined
                }
              >
                {p.name}
              </button>
            ))}
          </div>
          <p style={{ marginTop: 12 }}>{pattern.blurb}</p>
          <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: ".95rem" }}>
            <input
              type="checkbox"
              checked={soundOn}
              onChange={(e) => {
                setSoundOn(e.target.checked);
                soundOnRef.current = e.target.checked;
              }}
              style={{ width: 18, height: 18 }}
            />
            Soft sound cue at each change (optional — the visual pace is the guide)
          </label>
          <p role="alert" style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            {cueFailed
              ? "The sound cue could not play in this browser, so changes will be silent — follow the words and the count; the exercise itself is unchanged."
              : ""}
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ textAlign: "center" }}>
          <div
            aria-hidden="true"
            style={{
              width: 180,
              height: 180,
              margin: "18px auto 8px",
              borderRadius: "50%",
              border: "3px solid var(--ink, #223)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: "50%",
                background: "var(--accent, #b3271e)",
                opacity: 0.85,
                transform: `scale(${scale})`,
              }}
            />
          </div>
          <p aria-live="polite" style={{ fontSize: "1.5rem", fontWeight: 700, margin: "8px 0 2px" }}>
            {running || view.banked > 0 ? phase.label : "Ready when you are"}
          </p>
          <p style={{ color: "var(--slate)", margin: "0 0 4px" }} aria-hidden="true">
            {running || view.banked > 0 ? `${secondsLeft}` : pattern.phases.map((p) => p.seconds).join(" · ")}
          </p>
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            Round {view.cycles + (running || view.banked > 0 ? 1 : 0)} · go as long as
            it&apos;s useful, stop whenever it isn&apos;t
          </p>
          {/* CX3c C3: a completed round announces in this pre-existing
              status; the phase live region above is untouched. */}
          <p role="status" className="sr-only">
            {view.cycles > 0 ? `Round ${view.cycles} complete.` : ""}
          </p>
          <div
            aria-hidden="true"
            style={{ height: 6, background: "#e6e8ec", borderRadius: 3, maxWidth: 320, margin: "10px auto 16px" }}
          >
            <div
              style={{
                height: 6,
                borderRadius: 3,
                background: "var(--accent, #b3271e)",
                width: `${Math.round(frac * 100)}%`,
              }}
            />
          </div>
          <div className="noprint" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="btn" onClick={startPause}>
              {running ? "Pause" : view.banked > 0 ? "Keep going" : "Start"}
            </button>
            <button type="button" className="btn" onClick={reset}>
              Reset
            </button>
          </div>
          {motionUnknown && (
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              This browser would not say whether reduced motion is on, so the circle
              may move — the words and the count carry the same pace either way.
            </p>
          )}
          {reducedMotion && (
            <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
              Reduced motion is on in your system, so the circle stays still — follow the words
              and the count instead. Same exercise.
            </p>
          )}
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="card">
          <h2>The exercise, on paper</h2>
          <p>
            <b>Box breathing:</b> breathe in for a count of 4 · hold for 4 · out for 4 · hold
            for 4. That&apos;s one round. <b>Long exhale:</b> in for 4, out for a slow 6. That
            is the whole exercise — sit or stand comfortably, breathe through it at the pace
            of the count, and let your shoulders do whatever they do. If it feels wrong —
            dizzy, tight, worse — stop; ordinary breathing needs no instructions, and the
            other pages in this corner stay open.
          </p>
          <p>
            This is a general exercise, offered the way a stretch is offered. It isn&apos;t a
            treatment for anything, and it doesn&apos;t promise an outcome — if it&apos;s
            useful to you, keep it; if it isn&apos;t, that&apos;s a complete answer too.
          </p>
        </div>
      </section>
    </div>
  );
}
