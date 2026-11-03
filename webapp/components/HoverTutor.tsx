"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AskTheDesk from "@/components/AskTheDesk";
import TutorDemo from "@/components/TutorDemo";
import { useAuth } from "@/lib/auth";
import { isCornerPath } from "@/lib/corner";
import { OPEN_DISPATCH_EVENT } from "@/lib/dispatch-door";

/**
 * The Hovering Tutor Tab (Order 1 named cure, Eric's ruling,
 * Oct 21, 2026).
 *
 * THE DEFECT: tutor discoverability failure. The live tutor had no
 * door of its own — "Ask the Desk" existed only embedded at
 * /profile#ask-the-desk and as outbound links inside cert pages.
 * Eric, phone in hand on production, could not find it: a flagship
 * feature buried where eyes never go (placement-doctrine violation).
 *
 * THE CURE: a persistent floating tab on the page the member is
 * currently on. One tap opens the tutor IN PLACE as a drawer over
 * the page. Nothing navigates, nothing in the page tree is keyed or
 * conditionally rendered by this component, and no scroll/form/quiz
 * state is touched — the page underneath is never unmounted or
 * remounted by opening or closing the panel, so the member returns
 * to precisely where they were.
 *
 * REUSE, NOT A FORK: the signed-in face is the existing shared
 * <AskTheDesk /> — the same component /profile embeds, calling the
 * same /api/tutor/chat, /api/tutor/plan and /api/tutor/history
 * routes, with the same caps, kill-switch and error states rendered
 * verbatim. No API change, no new endpoint. The signed-out face is
 * the existing public demo face, <TutorDemo /> (the recorded
 * exchange, labeled as one), behind a clean sign-in door — visitors
 * get NO live AI from this panel, exactly as TutorDemo's own ruling
 * states; AskTheDesk is not even mounted for them, so the panel
 * makes zero /api/tutor calls signed-out.
 *
 * MOUNT / LIFETIME: mounted once in the root layout (inside
 * AuthProvider), so the component — and, after first open, the
 * AskTheDesk instance inside it — survives client navigation. The
 * panel contents mount LAZILY on first open and then stay mounted
 * (hidden) for the rest of the session: an in-progress conversation,
 * its usage line, and an unsent state all survive close/reopen, and
 * a member who never opens the tab pays no tutor fetch at all.
 *
 * STATE PRESERVATION MECHANISM: open/closed is local useState in
 * this layout-level component only. Opening renders a fixed-position
 * drawer + scrim that are siblings of <main>, never a replacement
 * for it. There is deliberately NO body scroll-lock, NO overflow
 * change, NO router call and NO hash change on open/close, so the
 * document's scroll position cannot move. Focus is the one thing
 * managed: it moves to the drawer's Close control on open and back
 * to the tab on close (Escape closes too).
 *
 * MOBILE NO-COVER DESIGN: the closed tab is a slim vertical edge
 * tab on the right edge — 44px wide on desktop, 32px at ≤640px.
 * Study content never reaches that strip: sections carry a
 * 6vw (≥19px at 320px) side gutter and every question/answer
 * surface (.game, .card, .qotd) adds ≥20px of internal padding, so
 * question text and answer controls start ≥39px in from the
 * viewport edge at the narrowest supported width — the 32px tab
 * sits entirely in that outer gutter/padding band and covers no
 * text, no answer control and no primary action. Bare section
 * prose (ledes, intros) has no internal padding of its own, so at
 * ≤640px the section right padding floors at 40px (tab + 8px
 * clearance) in globals.css — measured clear on /cert/fi1,
 * /products and /library (Strand B cure, Oct 23, 2026). It is anchored
 * mid-height, clear of the sticky header (top), the landing's
 * bottom sticky CTA bar, and the quiz navigation row, which lives
 * in flow at the foot of a question, not pinned to the screen edge.
 * The OPEN panel covering content is fine by the ruling — it is a
 * sheet the member consciously opened with a tap.
 *
 * EXCLUSIONS (named reasons — everything else ships the tab):
 *  - Corner routes (lib/corner.ts): the commerce/member chrome
 *    stand-down (FC-08) — ChromeNav, FooterChrome and the analytics
 *    loader all render nothing there, in render code; a tutor tab
 *    is member commerce chrome and stands down with them.
 *  - /profile (exact): DOORS BRANCH 4 RULING (Nov 2, 2026) — the
 *    floating tab STANDS DOWN here (its button is not rendered).
 *    The tab's own render code never actually rendered an in-page
 *    anchor on /profile despite the older comment above claiming
 *    it did; it rendered the floating tab button. After Doors
 *    branch 1, /profile's single Talk to Dispatch door is the
 *    existing DispatchDoor, which opens this same drawer via the
 *    pd:open-dispatch event. The listener and the drawer below
 *    still render on /profile, so the door works and there is
 *    exactly one door and one tutor instance on the page. On
 *    main alone (embedded panel still on /profile), suppressing
 *    the tab leaves the embedded panel as the tutor face and
 *    the drawer is never opened there, so no conversation is
 *    split. Subroutes (/profile/resume, etc.) still get the tab,
 *    because the DispatchDoor door lives only on the /profile
 *    index, not on the subroutes.
 *  - Auth routes (/login, /signup, /forgot-password,
 *    /reset-password, /account-deleted, /auth/*): transient
 *    credential surfaces, not study pages. For a signed-out visitor
 *    the panel there could only show the sign-in door that the page
 *    itself already is; for a signed-in member there is no study
 *    state to tutor over. The tab stands down rather than float
 *    over password forms.
 *  - Auth not yet ready: renders nothing (the AuthNav precedent) so
 *    no visitor ever sees the wrong face flash.
 * The pre-launch gate page is OUT OF SCOPE by the ruling: it is
 * proxy-rendered holding HTML (proxy.ts) that never reaches this
 * layout, and this component changes nothing about it.
 */

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/account-deleted", "/auth"];

function isAuthRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export default function HoverTutor() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // A navigation (e.g. a link followed from inside the panel) closes
  // the drawer; the mounted tutor instance — and its conversation —
  // is NOT reset, so the chat follows the member to the next page.
  // Render-time state adjustment (the React-docs pattern for state
  // that tracks a changing value), not an effect.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // FORK-7 (Oct 21, 2026): Dispatch doors on the study surfaces
  // (practice sessions, results screens, Library item pages) open
  // this same drawer via the pd:open-dispatch event — the door does
  // exactly what the tab does. No second tutor, no new state: the
  // open/mounted state stays owned here. (Brief: files/FORK-7
  // Dispatch Doors - Build Brief - 2026-10-21.md.)
  useEffect(() => {
    const onDoor = () => {
      setMounted(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_DISPATCH_EVENT, onDoor);
    return () => window.removeEventListener(OPEN_DISPATCH_EVENT, onDoor);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        tabRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  if (!ready) return null;
  if (isCornerPath(pathname)) return null;
  if (isAuthRoute(pathname)) return null;

  const close = () => {
    setOpen(false);
    tabRef.current?.focus();
  };

  // Doors branch 4: tab stands down on the /profile index only.
  const isProfile = pathname === "/profile";

  return (
    <>
      {!isProfile && (
      <button
        ref={tabRef}
        type="button"
        className="tutor-tab"
        aria-expanded={open}
        aria-controls="hover-tutor-panel"
        aria-haspopup="dialog"
        aria-label="Talk to Dispatch — open your tutor"
        onClick={() => {
          setMounted(true);
          setOpen((o) => !o);
        }}
      >
        <span className="tutor-tab-glyph" aria-hidden="true">
          🎓
        </span>
        <span className="tutor-tab-label">Talk to Dispatch</span>
      </button>
      )}

      {mounted && (
        <>
          <div
            className="tutor-scrim"
            hidden={!open}
            aria-hidden="true"
            onClick={close}
          />
          <div
            id="hover-tutor-panel"
            className="tutor-drawer"
            role="dialog"
            aria-modal="false"
            aria-labelledby="hover-tutor-title"
            hidden={!open}
          >
            <div className="tutor-drawer-head">
              <h2 id="hover-tutor-title">
                🎓 Talk to Dispatch <span className="tutor-drawer-sub">— your tutor</span>
              </h2>
              <button
                ref={closeRef}
                type="button"
                className="gbtn alt tutor-drawer-close"
                aria-label="Close Talk to Dispatch tutor"
                onClick={close}
              >
                Close ✕
              </button>
            </div>

            {user ? (
              // The shared tutor, reused verbatim — same component,
              // same /api/tutor routes, same caps and error states
              // as the /profile embed. Never unmounted after first
              // open, so the conversation survives close/reopen.
              <AskTheDesk />
            ) : (
              <>
                <div className="card tutor-door">
                  <span className="status">Members</span>
                  <h3>The live tutor is a member feature</h3>
                  <p>
                    Talk to Dispatch teaches only from the Desk&apos;s own questions, guides, and
                    glossary — it shows its citations and reads your Tool Roll. Sign in and the
                    live tutor is in this tab on every study page, and on your profile.
                  </p>
                  <p className="tutor-door-actions">
                    <Link className="btn" href="/login">
                      Sign in
                    </Link>{" "}
                    <Link className="btn alt" href="/signup">
                      Join free
                    </Link>
                  </p>
                </div>
                {/* The tutor's public demo face: the recorded
                    exchange, labeled as a recording — no live AI
                    is offered to a signed-out visitor. */}
                <TutorDemo />
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
