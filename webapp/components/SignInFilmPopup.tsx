"use client";

/**
 * SIGN-IN FILM POPUP (OVERNIGHT ORDER 4(b), Eric at the seat, Oct 21,
 * 2026, 20:16 PDT): when a member signs in, a dismissible popup offers
 * the front page experience film — click-to-play, never autoplay
 * (the film starts only on the member's tap, with sound, because they
 * asked for it). Taste law binds this surface: it carries the
 * experience film — no price, no offer, no buy button, ever.
 *
 * FREQUENCY — the exact rule (shared with the app surface, one rule
 * in lib/film.ts): the popup is presented to a member exactly once —
 * the first signed-in session in which that member is observed on
 * this device with no memory entry. The memory is written the moment
 * the popup is presented ("shown"); dismissing updates it to
 * "dismissed" and watching to the end to "watched". ANY entry means
 * it never appears again for that member on that device. The memory
 * lives in localStorage under pd_film_popup_v1, keyed by the member's
 * lowercased account email; localStorage is origin-scoped, so the
 * website and the /app surface on the same device share the one
 * memory. Per member AND per device: a first sign-in on a new device
 * shows it once there too — the designed rule, stated in the record.
 *
 * COPY: the headline + line are DRAFT (lib/film.ts, from Eric's seed
 * "click play to learn about your career — or something catchy").
 * Public-claims wording finals are Eric's pass; the draft does not
 * become final on this lane.
 *
 * Suppression: auth routes (the sign-in surfaces themselves) and the
 * Corner routes (a popup never floats over crisis resources),
 * following the HoverTutor standard. Renders nothing until auth is
 * ready, so no visitor ever sees the wrong face flash.
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { isCornerPath } from "@/lib/corner";
import {
  FILM,
  FILM_MUSIC_CREDIT_TEXT,
  FILM_MUSIC_CREDIT_URL,
  FILM_POPUP_HEADLINE_DRAFT,
  FILM_POPUP_LINE_DRAFT,
  FILM_POPUP_MEMORY_KEY,
  filmPopupShouldShow,
  markFilmPopup,
  parseFilmPopupMemory,
  type FilmPopupState,
} from "@/lib/film";

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/account-deleted", "/auth"];

function isAuthRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

function readMemory() {
  try {
    return parseFilmPopupMemory(localStorage.getItem(FILM_POPUP_MEMORY_KEY));
  } catch {
    return {};
  }
}

function writeState(email: string, state: FilmPopupState) {
  try {
    const next = markFilmPopup(readMemory(), email, state, new Date().toISOString());
    localStorage.setItem(FILM_POPUP_MEMORY_KEY, JSON.stringify(next));
  } catch {
    /* private mode: the in-session guard below still prevents a re-nag */
  }
}

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 200,
  background: "rgba(13, 14, 17, 0.66)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const cardStyle: React.CSSProperties = {
  position: "relative",
  background: "#ffffff",
  borderTop: "6px solid #b3271e",
  borderRadius: 10,
  boxShadow: "0 18px 54px rgba(13,14,17,.35)",
  width: "min(94vw, 620px)",
  maxHeight: "92vh",
  overflowY: "auto",
  padding: "22px 22px 16px",
  color: "#20262d",
};

export default function SignInFilmPopup() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  // J-1 CURE (Oct 27, 2026): presentation is a state of its own.
  // `fadedIn` drives the overlay's opacity (0 until the first frames
  // after mount, then a short transition to 1); `armed` — set when
  // that fade completes — is the first moment the overlay may accept
  // input. Before this cure the overlay was hit-testable at full
  // opacity from the first mounted frame, so a member's press aimed
  // at the page in the mount window landed on the dialog layer and
  // silently did nothing (or spent itself as a backdrop dismissal):
  // the press was eaten with no feedback. QA prey item J-1, Lab
  // Family census note J-1.
  const [fadedIn, setFadedIn] = useState(false);
  const [armed, setArmed] = useState(false);
  const decidedRef = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const suppressed = isCornerPath(pathname) || isAuthRoute(pathname);
  const email = user?.email ?? null;

  useEffect(() => {
    if (!ready || !email || suppressed || decidedRef.current) return;
    if (!filmPopupShouldShow(readMemory(), email)) {
      decidedRef.current = true;
      return;
    }
    const t = setTimeout(() => {
      decidedRef.current = true;
      // The memory is written at presentation: from this moment the
      // popup can never appear again for this member on this device,
      // whatever they do next — including nothing at all.
      writeState(email, "shown");
      setOpen(true);
    }, 700);
    return () => clearTimeout(t);
  }, [ready, email, suppressed]);

  // J-1 cure: the presentation sequence. Two frames after mount the
  // fade starts; the overlay arms (accepts input, takes focus) only
  // when the fade completes — the transition's own end event, with a
  // timer fallback for engines that suppress it. Until `armed`, the
  // overlay carries pointer-events: none (see the render below), so
  // input in the mount window reaches the page it was aimed at.
  useEffect(() => {
    // The close-side reset (fadedIn/armed back to false) lives in
    // dismiss() — the only path that closes the popup — so this effect
    // carries only the presentation sequence.
    if (!open) return;
    let raf2 = 0;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setFadedIn(true);
        fallback = setTimeout(() => setArmed(true), 340);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (fallback) clearTimeout(fallback);
    };
  }, [open ]);

  // Focus + Escape belong to the PRESENTED dialog: they arm with it.
  // (Before the cure both bound at mount.)
  useEffect(() => {
    if (!armed) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed ]);

  if (!open || !email) return null;

  function dismiss() {
    writeState(email as string, "dismissed");
    setOpen(false);
    // The next presentation starts unfaded and unarmed. The overlay
    // unmounts on this same commit, so resetting here — rather than in
    // an effect watching `open` — is invisible at close and exact.
    setFadedIn(false);
    setArmed(false);
  }

  return (
    <div
      style={{
        ...overlayStyle,
        // J-1 cure: invisible and input-transparent until presented.
        // The presented dialog itself is style-identical to before
        // (opacity 1, pointer-events auto, same backdrop and card).
        opacity: fadedIn ? 1 : 0,
        transition: "opacity 260ms ease-out",
        pointerEvents: armed ? "auto" : "none",
      }}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === "opacity") setArmed(true);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div style={cardStyle} role="dialog" aria-modal="true" aria-label="The Prevention Desk film">
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 8,
            right: 8,
            width: 44,
            height: 44,
            border: 0,
            borderRadius: 8,
            background: "transparent",
            fontSize: 22,
            lineHeight: 1,
            cursor: "pointer",
            color: "#20262d",
          }}
        >
          ×
        </button>
        {/* DRAFT COPY — see lib/film.ts. Finals are Eric's pass. */}
        <h2 style={{ fontFamily: "var(--font-archivo), Archivo, Arial, sans-serif", fontSize: "1.3rem", lineHeight: 1.25, margin: "2px 36px 6px 0" }}>
          {FILM_POPUP_HEADLINE_DRAFT}
        </h2>
        <p style={{ margin: "0 0 14px", lineHeight: 1.55 }}>{FILM_POPUP_LINE_DRAFT}</p>
        {playing ? (
          <video
            controls
            autoPlay
            playsInline
            poster={FILM.poster}
            aria-label="The Prevention Desk — front page film"
            style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#10151b", borderRadius: 8 }}
            onEnded={() => writeState(email, "watched")}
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
              borderRadius: 8,
              overflow: "hidden",
              cursor: "pointer",
              background: "#10151b",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
          <p style={{ fontSize: ".78rem", color: "#68727e", margin: 0, maxWidth: 400 }}>
            {FILM_MUSIC_CREDIT_TEXT} —{" "}
            <a href={FILM_MUSIC_CREDIT_URL} style={{ color: "#68727e" }}>
              creativecommons.org/licenses/by/4.0
            </a>
          </p>
          <button
            type="button"
            onClick={dismiss}
            style={{
              minHeight: 44,
              border: 0,
              background: "transparent",
              color: "#8c1d15",
              fontWeight: 700,
              fontSize: ".95rem",
              cursor: "pointer",
              padding: "6px 4px",
            }}
          >
            Watch later
          </button>
        </div>
      </div>
    </div>
  );
}
