"use client";

/**
 * B1VideoSlot — the player slot in B-1's exhibit position (Eric's
 * ruling via the seat, Oct 28, 2026, 23:42 EDT; treatment conformed
 * to STRIKE OF RECORD FINAL v4 - The Video).
 *
 * The box becomes a 60-second video about The Prevention Desk (hype
 * + quick tour): "THE PREVENTION DESK IN 60 SECONDS." Player pattern
 * follows the estate's HeroFilm (poster + explicit play control →
 * click-to-play). NO autoplay: nothing plays, loads with sound, or
 * claims to exist before the visitor's click — there is no autoPlay
 * attribute; playback starts only from the click, via a ref play()
 * call in the click's own gesture chain (HeroFilm's click-to-play
 * contract).
 *
 * Poster-state treatment, as struck in FINAL v4: the composed poster
 * (the G11-01 plate + the badge of record — the named input at
 * DESK_SIXTY.poster, supplied by CD) carries the frame; over it, the
 * title "THE PREVENTION DESK IN 60 SECONDS," the centered play
 * affordance, the "1:00" duration chip, and the progress track along
 * the frame's foot (at rest in the poster state; in the playing
 * state the video's own controls carry the track).
 *
 * INTERIM STATE (the media has not landed): the slot renders its
 * children — B-1's current honest build, the pack's real first
 * question — exactly as they stand. No empty player, no poster
 * request, no video element, no video claim. The treatment renders
 * when its media lands, never as an empty claim before.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DESK_SIXTY } from "@/lib/desk-sixty";

interface B1VideoSlotProps {
  /** True only when the VIDEO file has landed at its named input
   *  path (checked server-side at build time). The composed poster
   *  already stands placed at its path of record; its presence
   *  alone never sets this. */
  ready: boolean;
  /** True when the captions file has landed with the video. */
  captions: boolean;
  /** The interim honest build, rendered untouched until ready. */
  children: ReactNode;
}

export default function B1VideoSlot({ ready, captions, children }: B1VideoSlotProps) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (playing) {
      /* The click IS the play action (HeroFilm's contract): start
         playback from the visitor's gesture, never on load. A
         refused play() leaves the native controls standing, so the
         visitor can still press play there — never a dead frame. */
      videoRef.current?.play().catch(() => {});
    }
  }, [playing]);

  if (!ready) return <>{children}</>;

  if (playing) {
    return (
      <video
        ref={videoRef}
        controls
        playsInline
        poster={DESK_SIXTY.poster}
        aria-label="The Prevention Desk in 60 seconds — a quick tour of the Desk"
        style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#10151b", borderRadius: 12 }}
      >
        <source src={DESK_SIXTY.video} type="video/mp4" />
        {captions ? (
          <track kind="captions" label="English" srcLang="en" src={DESK_SIXTY.captions} default />
        ) : null}
      </video>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label="Play the video — The Prevention Desk in 60 seconds"
      style={{
        display: "block",
        position: "relative",
        width: "100%",
        padding: 0,
        border: 0,
        borderRadius: 12,
        overflow: "hidden",
        cursor: "pointer",
        background: "#10151b",
        textAlign: "left",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- composed poster frame, display duty */}
      <img
        src={DESK_SIXTY.poster}
        alt=""
        style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
      />
      {/* Title of record (FINAL v4), over the poster's lower field. */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 18,
          bottom: 26,
          fontFamily: "var(--font-archivo), Archivo, Arial, sans-serif",
          fontWeight: 800,
          letterSpacing: "0.08em",
          fontSize: "clamp(0.95rem, 2.6vw, 1.35rem)",
          color: "#fff",
          textShadow: "0 2px 10px rgba(0,0,0,.65)",
        }}
      >
        {DESK_SIXTY.title}
      </span>
      {/* Duration chip of record (FINAL v4). */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          background: "rgba(10,12,14,.78)",
          color: "#fff",
          fontFamily: "var(--font-archivo), Archivo, Arial, sans-serif",
          fontWeight: 700,
          fontSize: "0.8rem",
          borderRadius: 6,
          padding: "3px 8px",
        }}
      >
        {DESK_SIXTY.durationChip}
      </span>
      {/* Play affordance — the click is the visitor's (no autoplay). */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            background: "#8c1d15",
            color: "#fff",
            fontFamily: "var(--font-archivo), Archivo, Arial, sans-serif",
            fontWeight: 700,
            fontSize: "1rem",
            borderRadius: 999,
            padding: "13px 22px",
            boxShadow: "0 8px 24px rgba(13,14,17,.45)",
          }}
        >
          ▶ Play
        </span>
      </span>
      {/* Progress track (FINAL v4) — at rest in the poster state. */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 5,
          background: "rgba(255,255,255,.28)",
        }}
      >
        <span style={{ display: "block", height: "100%", width: "0%", background: "#e8641e" }} />
      </span>
    </button>
  );
}
