"use client";

/**
 * HeroFilm — the front-page film in the homepage hero slot.
 *
 * Eric's placement (Oct 22, 2026): the film lives on the first page where
 * the master-emblem picture stood — "right where this picture is instead" —
 * under his line "Ready to respond? Click here and you are enroute."
 * Player pattern mirrors the sign-in popup's (poster + play pill → video),
 * so the film behaves identically wherever it is met. No autoplay: the
 * click is the visitor's, per Eric's line.
 */
import { useState } from "react";
import { FILM, FILM_MUSIC_CREDIT_TEXT, FILM_MUSIC_CREDIT_URL } from "@/lib/film";

export default function HeroFilm() {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="hero-film">
      {playing ? (
        <video
          controls
          autoPlay
          playsInline
          poster={FILM.poster}
          aria-label="The Prevention Desk — front page film"
          style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#10151b", borderRadius: 10 }}
        >
          <source src={FILM.film1080} type="video/mp4" media="(min-width: 721px)" />
          <source src={FILM.film720} type="video/mp4" />
          <track kind="captions" label="English" srcLang="en" src={FILM.captions} default />
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label="Play the film — The Prevention Desk in 84 seconds"
          style={{
            display: "block",
            position: "relative",
            width: "100%",
            padding: 0,
            border: 0,
            borderRadius: 10,
            overflow: "hidden",
            cursor: "pointer",
            background: "#10151b",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- film poster frame, display duty */}
          <img
            src={FILM.poster}
            alt="The Prevention Desk — front page film poster"
            style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover", opacity: 0.92 }}
          />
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
              ▶ Play the film · 84 seconds
            </span>
          </span>
        </button>
      )}
      <p style={{ fontSize: ".72rem", color: "#68727e", margin: "8px 0 0" }}>
        {FILM_MUSIC_CREDIT_TEXT} —{" "}
        <a href={FILM_MUSIC_CREDIT_URL} style={{ color: "#68727e" }}>
          CC BY 4.0
        </a>
      </p>
    </div>
  );
}
