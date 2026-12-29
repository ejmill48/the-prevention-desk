"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import AskTheDesk from "@/components/AskTheDesk";
import TutorDemoRecording from "@/components/TutorDemoRecording";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { isCornerPath } from "@/lib/corner";
import { OPEN_DISPATCH_EVENT } from "@/lib/dispatch-door";
import { isPaidMember, isPlus } from "@/lib/entitlements";

/**
 * THE DISPATCH CHAT BOX — the tutor's ONE door of record (Eric's
 * direction, Nov 2, 2026: "Click the circle at the bottom and a
 * chat box comes up and explains this and allows you to
 * communicate.").
 *
 * THE FORM: a circular button labeled "DISPATCH", fixed at the
 * BOTTOM RIGHT of the screen (Change 2, Nov 3, 2026 — superseding
 * the Nov 2 bottom-left placement; the one-instance rule and the
 * chat-box form stand as locked), at rest on
 * every route this host stands on. One click opens a chat box
 * anchored to the button — a floating panel, not a page, not a
 * drawer. The box opens on the tutor's EXPLANATION as its opening
 * state and from that same box the member communicates: one
 * surface, two acts — explain, then talk.
 *
 * THE RETIREMENT IT CARRIES: the standalone Talk to Dispatch
 * PANEL face (Eric's ruling, Nov 2, 2026 — "This gone") does not
 * survive as a parallel door. The right-side drawer and its
 * header ("Talk to Dispatch — your tutor") are gone with the
 * drawer (components/HoverTutor.tsx, retired whole — this
 * component is its successor as the layout-level host); the
 * panel as it rendered on /profile and in that drawer is retired
 * by the retirement lane's conform of AskTheDesk itself (the
 * component is now the live conversation surface alone and
 * renders nothing while the tutor is dark). The panel's demo
 * button and "Today's explained question →" teaser do not exist
 * in this surface — the explained question lives on its own
 * surfaces; only the teaser retired.
 *
 * THE EXPLANATION — RELOCATED, NOT ORPHANED: the panel's
 * explanation lives HERE, as the box's opening state, carried in
 * the panel's own substance (Eric's refinement, Nov 2, 2026):
 * the name line, the lede, and the four ground rules below are
 * the retired panel's words verbatim, and the caller's tier line
 * under them is the panel's own tier copy, variant for variant —
 * including the PLUS coach line, which the panel carried as part
 * of its explanation of the caller's tutor and so stands here as
 * part of the same explanation (the build record names the
 * carried text verbatim). No new claims: the claims register
 * governs this surface exactly as it governed the panel.
 *
 * REUSE, NOT A FORK: the conversation is the existing shared
 * <AskTheDesk /> — the same component /profile embeds, calling
 * the same /api/tutor/chat, /api/tutor/plan and /api/tutor/history
 * routes, with the same caps, kill-switch and error states. No
 * API change, no new endpoint, no tutor-logic change: lib/tutor
 * is untouched by this build.
 *
 * POSTURE — INHERITED, NEVER WIDENED: the tutor's gate posture
 * does not change with its form. The box reads the same stand-up
 * switch the endpoints enforce (lib/tutor/standup.ts) through
 * GET /api/tutor/welcome — the same read AskTheDesk makes — and
 * fails CLOSED to the dark state on any failed read, so the box
 * and the endpoints can never disagree. While the posture holds:
 *  - a signed-in member's box opens on the explanation over the
 *    honest completing state — no composer, no scope doors, no
 *    model call (AskTheDesk renders nothing while dark; the
 *    completing state is this box's own, where the amendment
 *    puts it);
 *  - a signed-out visitor gets NO live AI from this box: the
 *    explanation in its signed-out form, the sign-in/join doors,
 *    and the recorded demo AS AN ARTIFACT (<TutorDemoRecording />
 *    — the exchange, labeled as one; the box is the drawer's
 *    successor, so the recording's ruled home behind the
 *    Dispatch door follows it here). AskTheDesk is not even
 *    mounted for a visitor, so the box makes zero /api/tutor
 *    calls signed-out.
 * When the sitting flips the switch, the same box opens on the
 * same explanation with the live conversation standing under it.
 * Nobody gains access they did not have through the drawer and
 * the panel; nobody who had it loses it.
 *
 * MOUNT / LIFETIME: mounted once in the root layout (inside
 * AuthProvider), so the component — and, after first open, the
 * AskTheDesk instance inside it — survives client navigation.
 * The panel contents mount LAZILY on first open and then stay
 * mounted (hidden) for the rest of the session: an in-progress
 * conversation, its usage line, and an unsent draft all survive
 * close/reopen — open/closed is local useState in this
 * layout-level component only, the box is a fixed-position
 * sibling of <main> (never a wrapper around it), and there is NO
 * body scroll-lock, NO router call and NO hash change on
 * open/close, so the page underneath — its scroll position, its
 * study state — is never touched. A member who never opens the
 * box pays no tutor fetch at all: the posture read fires on
 * first open, not on page load.
 *
 * THE OTHER DOORS: every ruled Dispatch door that opened the
 * drawer opens this box — the FORK-7 doors (components/
 * DispatchDoor.tsx) dispatch the same pd:open-dispatch event
 * (lib/dispatch-door.ts), and a ProfileDoorLink knock on the
 * Ask-the-Desk doors dispatches it too — member or visitor
 * (J-8, Nov 2, 2026): the knock opens the box in place and
 * never navigates; the rendered hrefs stand as static
 * fallbacks, and a caller's own onClick composes first.
 *
 * THE RETIREMENT CONFORM (Nov 2, 2026 — the design of record,
 * completed): this button is now the tutor's ONE door form. The
 * header chrome door (components/DispatchChromeDoor.tsx) and the
 * compact scroll button (components/DispatchScrollButton.tsx)
 * are RETIRED as doors — their mounts are out of the root layout
 * and their components are retired whole (bytes preserved in the
 * retirement lane's pre-edit snapshots). Exactly one Dispatch
 * presence stands at every scroll position at every width: this
 * button, at rest, scrolled, and at the page bottom — the old
 * step-aside/yield machinery (header compact-state hiding, the
 * closing-band yield) has nothing left to arbitrate. What does
 * NOT retire: the routes and contextual links — /profile's
 * embedded AskTheDesk section and its #ask-the-desk anchor, the
 * cert pages' #dispatch sections and their ProfileDoorLink doors,
 * the homepage's closing-band door, and the FORK-7 in-context
 * doors all stand exactly as before; a knock on any of
 * the Ask-the-Desk doors — member or visitor — opens THIS box
 * in place (the pd:open-dispatch trigger; the knock never
 * navigates — J-8, Nov 2, 2026), and the in-context doors open
 * it the same way: the box is the tutor's one instance, and
 * every ruled door reaches the same tutor through it.
 * (One named delta: on auth routes the header link is gone and
 * no button stands in its place — the box host stood down on
 * auth routes even before this conform, so the header door's
 * tutor target was unreachable there; auth routes are transient
 * credential surfaces and the button stands on every route the
 * member lands on after signing in.)
 *
 * EXCLUSIONS (mirrored from the drawer host, unchanged):
 *  - Corner routes (lib/corner.ts): the commerce/member chrome
 *    stand-down (FC-08) — ChromeNav, FooterChrome and the
 *    analytics loader all render nothing there, in render code;
 *    the Dispatch box is member chrome and stands down with them.
 *  - Auth routes (/login, /signup, /forgot-password,
 *    /reset-password, /account-deleted, /auth/*): transient
 *    credential surfaces, not study pages — the box stands down
 *    rather than float over password forms.
 *  - Auth not yet ready: renders nothing (the AuthNav precedent)
 *    so no visitor ever sees the wrong face flash.
 * The pre-launch gate page is OUT OF SCOPE: it is proxy-rendered
 * holding HTML (proxy.ts) that never reaches this layout.
 *
 * PLACEMENT CENSUS (fixed furniture, read before building):
 * bottom-left was free at every width except one named overlap —
 * the homepage's phone sticky CTA (.stickycta, ≤860px) owns the
 * bottom edge on "/" only; there the button rides above the bar
 * on the estate's own precedent (the retired scroll button's
 * --home lift, same 88px), via the dispatch-fab--home class, and
 * the open box lifts clear of both. The retired edge tab's right
 * band is untouched by this build.
 *
 * CHANGE 2 RE-CENSUS (Nov 3, 2026 — the bottom-right move): the
 * bottom-right corner is free at rest at every width — the only
 * bottom-right fixed rule in the sheet was the retired scroll
 * button's (.dispatch-scroll-btn; its component is retired whole
 * and renders nowhere), and the .stickycta overlap is a bottom-
 * edge bar, so the same --home lift carries to the right side
 * unchanged. The move is the .dispatch-fab / .dispatch-box anchor
 * (left → right) in app/globals.css plus this note; the box's
 * ≤640px form is left+right inset (full width) and is unchanged.
 */

const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password", "/account-deleted", "/auth"];

function isAuthRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return AUTH_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

/**
 * THE OPENING STATE — the retired panel's explanation, verbatim
 * (see the header comment): the name line, the lede, the four
 * ground rules, and the caller's own tier line. The tier variants
 * are the panel's three, word for word; the read of which variant
 * applies mirrors the panel's own (isPlus / isPaidMember over the
 * caller's entitlements) — presentation only, enforcement stays
 * server-side exactly as before.
 */
function DispatchExplanation() {
  const { entitlements } = useAuth();
  const plus = isPlus(entitlements);
  const paid = isPaidMember(entitlements);
  return (
    <div className="dispatch-explain">
      <span className="status">Talk to Dispatch</span>
      <h3>🎓 Your tutor — grounded in the Desk&apos;s own material</h3>
      <p className="tutor-lede">
        Ask about a question you missed, a code section you&apos;re hunting, or your Tool Roll.
      </p>
      <ul role="list" className="tutor-rules" aria-label="How Dispatch works">
        <li>Teaches from the Desk&apos;s questions, guides, and glossary only</li>
        <li>Shows its citations</li>
        <li>Never predicts your result</li>
        <li>Isn&apos;t an authority having jurisdiction</li>
      </ul>
      <p className="tutor-tier">
        {plus
          ? "PLUS coach: 150 messages a day, a fresh study plan daily, and your history below."
          : paid
            ? "Packet owner: study help for your exam on the desks you own — and site help for anything with a door."
            : "Free member: Dispatch can help you navigate the site — ask where anything lives. Study help unlocks when you promote."}
      </p>
    </div>
  );
}

export default function DispatchChatBox() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  /** The tutor's public posture, read on first open off the
   *  welcome response — the same switch the model endpoints
   *  enforce (lib/tutor/standup.ts). null = not yet read; a
   *  failed read fails closed (false): the completing state is
   *  the honest pre-launch state, and the box and the endpoints
   *  can never disagree. Read only for a signed-in member — a
   *  visitor's box makes no /api/tutor call at all. */
  const [live, setLive] = useState<boolean | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  // A navigation closes the box; the mounted tutor instance — and
  // its conversation — is NOT reset, so the chat follows the
  // member to the next page. Render-time state adjustment (the
  // React-docs pattern for state that tracks a changing value),
  // not an effect.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  // FORK-7 (Oct 21, 2026): Dispatch doors on the study surfaces
  // open this same box via the pd:open-dispatch event — the door
  // does exactly what the button does. No second tutor, no new
  // state: the open/mounted state stays owned here.
  useEffect(() => {
    const onDoor = () => {
      setMounted(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_DISPATCH_EVENT, onDoor);
    return () => window.removeEventListener(OPEN_DISPATCH_EVENT, onDoor);
  }, []);

  // The posture read — once per session, on first open, signed-in
  // only (the lazy-mount doctrine: a member who never opens the
  // box pays no tutor fetch).
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!mounted || !userId || live !== null) return;
    let current = true;
    void (async () => {
      try {
        const res = await fetch("/api/tutor/welcome");
        if (!current) return;
        if (res.ok) {
          const data = (await res.json()) as { live?: boolean };
          setLive(data.live === true);
        } else {
          setLive(false);
        }
      } catch {
        if (current) setLive(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [mounted, userId, live]);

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

  if (!hydrated || !ready) return null;
  if (isCornerPath(pathname)) return null;
  if (isAuthRoute(pathname)) return null;

  const toggle = () => {
    if (!open) setMounted(true);
    setOpen(!open);
  };
  const close = () => {
    setOpen(false);
    fabRef.current?.focus();
  };
  const home = pathname === "/";

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className={home ? "dispatch-fab dispatch-fab--home" : "dispatch-fab"}
        data-testid="dispatch-chat-button"
        aria-label="Dispatch — open the Talk to Dispatch chat box"
        aria-expanded={open}
        aria-controls={mounted ? "dispatch-chat-box" : undefined}
        onClick={toggle}
      >
        <svg
          viewBox="0 0 72 72"
          className="dispatch-fab-glyph"
          aria-hidden="true"
          role="presentation"
          focusable="false"
        >
          {/* THE RADIO (Eric's ruling Nov 7, 2026, 23:47 PST,
              passed on sight 23:50: "The Daily size up should
              have the same logo as the dispatch. I say keep
              that and change the dispatch button to something
              else.") — the concentric target is the Daily
              Size-Up's logo and leaves THIS button only; the
              fab carries CD's Radio (a handheld two-way radio
              in the ember line; glyph of record:
              files/brand/dispatch-glyph-2026-11-07/). The
              button's form stands as ruled Nov 7, 18:42. */}
          <g fill="none" stroke="#e8641e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M26 22 L18 6" />
            <rect x="24" y="20" width="26" height="46" rx="5" />
            <path d="M31 34 h12 M31 41 h12 M31 48 h12" />
            <path d="M50 30 h4 M50 38 h4" />
          </g>
          <circle cx="18" cy="6" r="3.4" fill="#e8641e" />
          <circle cx="37" cy="59" r="2.6" fill="#e8641e" />
        </svg>
        <span className="dispatch-fab-label">DISPATCH</span>
      </button>

      {mounted && (
        <div
          id="dispatch-chat-box"
          className={home ? "dispatch-box dispatch-box--home" : "dispatch-box"}
          role="dialog"
          aria-modal="false"
          aria-labelledby="dispatch-box-title"
          hidden={!open}
        >
          <div className="dispatch-box-head">
            <h2 id="dispatch-box-title">📻 Dispatch</h2>
            <button
              ref={closeRef}
              type="button"
              className="gbtn alt dispatch-box-close"
              aria-label="Close Dispatch chat box"
              onClick={close}
            >
              Close ✕
            </button>
          </div>

          {user ? (
            <>
              {/* THE OPENING STATE: the explanation, in the retired
                  panel's own substance — then the conversation in
                  the same box. */}
              <DispatchExplanation />
              {live === true ? (
                // The shared conversation surface, reused verbatim
                // — same component, same /api/tutor routes, same
                // caps and error states as the /profile embed.
                // Never unmounted after first open, so the
                // conversation survives close/reopen.
                <AskTheDesk />
              ) : live === false ? (
                // THE COMPLETING STATE, IN-BOX (Nov 2, 2026): the
                // dark posture expressed here — the panel's own
                // completing words, with no doors out of the box
                // (the demo button and the explained-question
                // teaser retired with the panel face).
                <p className="tutor-locknote" style={{ marginTop: 16 }}>
                  🔒 <b>Still completing.</b> Talk to Dispatch stands here in its full
                  form — the tutor stays dark until the Launch Sitting, and opens
                  on its proving record.
                </p>
              ) : (
                <p className="cite" aria-live="polite" style={{ marginTop: 16 }}>
                  Stand by — Dispatch is checking in…
                </p>
              )}
            </>
          ) : (
            <>
              {/* The signed-out opening state: the tutor explained
                  in the drawer's own words (the facts unchanged —
                  grounded material, citations, the Tool Roll), the
                  honest completing posture, and the sign-in doors.
                  No live AI is offered to a visitor. */}
              <div className="card tutor-door">
                <span className="status">Members</span>
                <h3>A member feature — dark until the Launch Sitting</h3>
                <p>
                  Talk to Dispatch teaches only from the Desk&apos;s own questions, guides, and
                  glossary — it shows its citations and reads your Tool Roll. Talk to Dispatch
                  is still completing — the tutor stays dark until the Launch Sitting,
                  and opens on its proving record. Until then, the recorded demo below
                  is open to everyone; when it opens, members will find the live tutor
                  in this box on every study page, and on their profile.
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
              {/* The recorded demo as an artifact behind this
                  door: the exchange, labeled as a recording — its
                  ruled home was the Dispatch drawer (Eric's
                  verdict, Oct 29, 2026), and the box is the
                  drawer's successor as the tutor's one door. */}
              <TutorDemoRecording />
            </>
          )}
        </div>
      )}
    </>
  );
}
