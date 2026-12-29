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
 *
 * RIDER 1 (seat ruling, Oct 28, 2026, DELEGATED ⚑): RUN FACES are
 * also suppressed — see isRunFacePath below. A member mid-run should
 * never have to dismiss anything to answer. Suppression on a run
 * face neither presents the popup nor consumes it: no memory entry
 * is written there, so the once-per-member-per-device presentation
 * stays pending and fires on the member's next eligible (non-run)
 * face, exactly as designed there. (The F-J2-1 diagnosis proved the
 * presented overlay intercepts coordinate presses over a resumed
 * Exam System run in fresh profiles.)
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { isCornerPath } from "@/lib/corner";
import {
  FILM,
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

/**
 * RIDER 1 — the RUN-FACE route class (censused first-hand from the
 * app tree, Oct 28, 2026): every face where an in-progress,
 * answer-bearing run renders — the QuizEngine faces, the IbcQuiz
 * faces, and the named Runner faces. One predicate, here at the
 * presentation site; no per-face flags anywhere.
 *
 * IN the class:
 *  - /practice/[cert] — the sample run (QuizEngine)
 *  - /practice/[cert]/system — the Exam System run (QuizEngine)
 *  - /practice/[cert]/sim — the Timed Run (QuizEngine)
 *  - /practice/[cert]/cite — the Code-Lookup Timed Run (QuizEngine)
 *  - /practice/[cert]/ibc/quiz/[section] — IbcQuiz
 *  - /practice/[cert]/ibc/test — IbcQuiz
 *  - /why-rounds — the Why Round run (QuizEngine)
 *  - /diagnostic — the Diagnostic run (DiagnosticRunner)
 *  - /diagnostic/mini — the Mini-Check run (MiniDiagnostic)
 *  - /diagnostic/reps — the diagnostic reps run (DiagnosticReps)
 *  - /inspection/[scenario] — the Inspection run (InspectionRunner)
 *
 * Censused and NOT in the class (no answer-bearing run renders):
 * /practice/[cert]/sim/taste (static taste face), …/worked (worked
 * sample reading), …/study-plan (planner), …/ibc (module landing),
 * …/ibc/read/[section] (reading), …/ibc/flashcards and /flashcards
 * (self-paced card players), /diagnostic/orientation* (orientation
 * faces). The film presents on those exactly as before.
 */
function isRunFacePath(pathname: string | null): boolean {
  if (!pathname) return false;
  if (pathname === "/why-rounds") return true;
  if (pathname === "/diagnostic" || pathname === "/diagnostic/mini" || pathname === "/diagnostic/reps") return true;
  if (pathname.startsWith("/inspection/")) return true;
  const seg = pathname.split("/").filter(Boolean);
  if (seg[0] !== "practice" || !seg[1]) return false;
  // /practice/[cert] — the sample run itself.
  if (seg.length === 2) return true;
  // /practice/[cert]/system · /sim · /cite — the QuizEngine runs.
  if (seg.length === 3) return seg[2] === "system" || seg[2] === "sim" || seg[2] === "cite";
  // /practice/[cert]/ibc/test · /ibc/quiz/[section] — the IbcQuiz runs.
  if (seg[2] === "ibc" && seg[3] === "test") return true;
  if (seg[2] === "ibc" && seg[3] === "quiz" && !!seg[4]) return true;
  return false;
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
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const suppressed = isCornerPath(pathname) || isAuthRoute(pathname) || isRunFacePath(pathname);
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
  // Inc118 modal containment: this is the estate's sole
  // aria-modal="true" dialog, but Tab walked focus out of it into
  // the page behind, dismiss dropped focus to <body>, and the page
  // behind kept scrolling. While armed: Tab is contained in the
  // dialog, body scroll is locked, and cleanup restores both the
  // prior overflow and focus to the element that held it before
  // presentation. Words and presentation timing unchanged.
  useEffect(() => {
    if (!armed) return;
    const active = document.activeElement;
    previouslyFocusedRef.current =
      active instanceof HTMLElement && !dialogRef.current?.contains(active) ? active : null;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !dialogRef.current.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !dialogRef.current.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = priorOverflow;
      const restore = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (restore?.isConnected) restore.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed ]);

  if (!open || !email) return null;

  function dismiss() {
    writeState(email as string, "dismissed");
    // Reset the presentation sequence here, in the sole close
    // path, batched with the close it belongs to.
    setFadedIn(false);
    setArmed(false);
    setOpen(false);
  }

  return (
    <div
      // Inc270: class hooks so globals.css can reach this inline
      // scrim/card from the reduced-transparency and forced-colors
      // media blocks (backdrop census residual 2). Normal-mode
      // paint is the inline style, unchanged.
      className="film-popup-scrim"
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
      <div ref={dialogRef} className="film-popup-card" style={cardStyle} role="dialog" aria-modal="true" aria-label="The Prevention Desk film">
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
            aria-label="Play the film — The Prevention Desk in 86 seconds"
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
              loading="lazy"
              decoding="async"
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
                ▶ Play the film · 86 seconds
              </span>
            </span>
          </button>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
          <p style={{ fontSize: ".78rem", color: "#68727e", margin: 0, maxWidth: 400 }}>
            Original score and narration, produced for The Prevention Desk.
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
