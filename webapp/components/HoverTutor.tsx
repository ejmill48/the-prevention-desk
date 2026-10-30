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
 * to precisely where they were. (The tab this paragraph created is
 * retired estate-wide as of Oct 29, 2026 — see the RETIREMENT note
 * at the foot of this header; the drawer it opened is the surviving
 * mechanism, and everything below about the drawer stands.)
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
 * a member who never opens the drawer pays no tutor fetch at all.
 *
 * STATE PRESERVATION MECHANISM: open/closed is local useState in
 * this layout-level component only. Opening renders a fixed-position
 * drawer + scrim that are siblings of <main>, never a replacement
 * for it. There is deliberately NO body scroll-lock, NO overflow
 * change, NO router call and NO hash change on open/close, so the
 * document's scroll position cannot move. Focus is the one thing
 * managed: it moves to the drawer's Close control on open (Escape
 * closes too). While the tab stood, close also returned focus to
 * it; since its retirement that return is a no-op — the state the
 * phone form already carried under the Oct 29 conform.
 *
 * THE TAB'S GEOMETRY (historical — the tab is retired, below):
 * the closed tab was a slim vertical edge tab on the right edge —
 * 44px wide on desktop, 32px at ≤640px — and the layout reserved
 * exactly its width as a right band on <main> and the footer (the
 * LAYOUT INTEGRITY block in globals.css) so it could only ever
 * float over page background. The OPEN panel covering content was
 * fine by the ruling — it is a sheet the member consciously opened
 * with a tap — and the drawer keeps that form today.
 *
 * EXCLUSIONS (named reasons — everything else ships the tab):
 *  - Corner routes (lib/corner.ts): the commerce/member chrome
 *    stand-down (FC-08) — ChromeNav, FooterChrome and the analytics
 *    loader all render nothing there, in render code; a tutor tab
 *    is member commerce chrome and stands down with them.
 *  - /profile (exact): the full embedded <AskTheDesk /> already IS
 *    the tutor on that page, and the header's chrome door navigates
 *    to its anchor. This host creates no door of its own there.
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
 *
 * RETIREMENT OF THE TAB — ESTATE-WIDE (Shared Chrome Cure,
 * Oct 29, 2026 — Main's Charge 1 on Eric's word over his phone
 * capture of the deployed Talk to Dispatch page, "I thought we
 * were going to clean all this up?"; QA's duplicated-chrome
 * adjudication, estate-wide extension): since Q-2 the sticky
 * header carries the ONE consistent Dispatch door (the chrome
 * door) on every route, and the floating tab stood as the unruled
 * second presence beside it — first gated out of the phone DOM by
 * the Mobile Homepage Conform (same day), now REMOVED at the
 * component: no route, no viewport renders it. This component is
 * the drawer host only. The DRAWER is untouched: Dispatch doors
 * (the header chrome door's event kin on the study surfaces —
 * FORK-7) still open it in place at every width exactly as
 * before, the lazy mount and conversation persistence above are
 * unchanged, and the phone-width reservation the tab's band held
 * in globals.css is released by the same cure (the desktop band
 * stands as a rule of record, pending its own census). The tab's
 * CSS rules in globals.css stand unused; nothing renders them.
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
  };

  return (
    <>
      {/* The floating edge tab is RETIRED estate-wide (Shared
          Chrome Cure, Oct 29, 2026 — see the header comment): it
          renders nowhere, at no width. What remains of this
          component is the drawer host — the scrim + drawer below,
          mounted lazily on the first Dispatch door event and kept
          mounted for the session, exactly as before. The header's
          chrome door is the one Dispatch door in the header zone
          on every route. */}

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
