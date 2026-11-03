"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AskTheDesk from "@/components/AskTheDesk";
import { useAuth } from "@/lib/auth";
import { isCornerPath } from "@/lib/corner";
import { OPEN_DISPATCH_EVENT } from "@/lib/dispatch-door";

/**
 * Change 2 (seat ruling, Nov 3, 2026): Talk to Dispatch = ONE circular
 * button, bottom RIGHT, fixed so it follows the screen, labeled DISPATCH.
 * The click opens the pop-up chat box that explains it: the existing
 * shared <AskTheDesk /> drawer, reused verbatim for signed-in members.
 * For signed-out visitors the pop-up face is the explanation itself —
 * the member-feature card (scope line, what it is, sign-in / join
 * doors) — NOT a recorded example exchange. The pop-up is the only
 * form of "how it works" for Talk to Dispatch.
 *
 * Supersedes, wherever they lived: the HoverTutor floating tab and
 * every inline DispatchDoor button. This component is mounted once in
 * the root layout, a sibling of <main>, never a wrapper around it —
 * opening the pop-up cannot unmount, remount, or re-render away the
 * page's study state. Stand-down: Corner routes, auth routes.
 * The /profile embedded <AskTheDesk /> panel is untouched by this
 * branch (not an example section; landing-review question if the seat
 * wants it gone too).
 *
 * Drawer behavior (from HoverTutor, unchanged): the mounted tutor
 * instance — and its conversation — survives close/reopen and client
 * navigation; a navigation closes the drawer without resetting it.
 * Dispatch doors elsewhere dispatch the pd:open-dispatch event this
 * component listens for; the button below does exactly what the old
 * tab did.
 */

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/account-deleted", "/auth"];

function isAuthRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export default function DispatchButton() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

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
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!ready) return null;
  if (isCornerPath(pathname)) return null;
  if (isAuthRoute(pathname)) return null;

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="dispatch-pop-up"
        aria-haspopup="dialog"
        aria-label="Talk to Dispatch — open your tutor"
        onClick={() => {
          setMounted(true);
          setOpen((o) => !o);
        }}
        style={{
          position: "fixed",
          right: 20,
          bottom: 20,
          zIndex: 70,
          width: 76,
          height: 76,
          borderRadius: "50%",
          background: "var(--ember)",
          color: "#fff",
          border: "1px solid var(--ember-d)",
          boxShadow: "-4px 4px 16px rgba(16, 19, 22, 0.3)",
          font: "inherit",
          fontWeight: 700,
          fontSize: "0.82rem",
          letterSpacing: "0.4px",
          cursor: "pointer",
        }}
      >
        DISPATCH
      </button>

      {mounted && (
        <>
          <div
            className="tutor-scrim"
            hidden={!open}
            aria-hidden="true"
            onClick={close}
          />
          <div
            id="dispatch-pop-up"
            className="tutor-drawer"
            role="dialog"
            aria-modal="false"
            aria-labelledby="dispatch-pop-up-title"
            hidden={!open}
          >
            <div className="tutor-drawer-head">
              <h2 id="dispatch-pop-up-title">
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
              // The pop-up face that explains Talk to Dispatch: the
              // member-feature card only. No recorded example exchange
              // — the pop-up is the only form of "how it works".
              <div className="card tutor-door">
                <span className="status">Members</span>
                <h3>The live tutor is a member feature</h3>
                <p>
                  Talk to Dispatch teaches only from the Desk&apos;s own questions, guides, and
                  glossary — it shows its citations and reads your Tool Roll. Sign in and the
                  live tutor is in this button on every page, and on your profile.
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
            )}
          </div>
        </>
      )}
    </>
  );
}
