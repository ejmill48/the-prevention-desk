"use client";

import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { openDispatch } from "@/lib/dispatch-door";
import { authHref } from "@/lib/returnTo";

/**
 * A door into a member-only profile section (Sweep #2 L3-02). The
 * section behind this door (the Due pile) exists only in the
 * member-rendered profile — a logged-out visitor who followed
 * the bare /profile#… link landed on a loading shell where the named
 * section does not exist. So the door reads the knock:
 *   - a signed-in member goes straight to the named section;
 *   - a visitor goes somewhere honest — for the Due pile, the join
 *     door carrying the return intent, so the section is the first
 *     thing the new account lands on.
 * THE ASK-THE-DESK DOOR IS THE EXCEPTION, AND IT NO LONGER
 * NAVIGATES AT ALL (J-8 — Master List Entry 3088, SETTLED-B,
 * Nov 2, 2026): every knock on it — member or visitor — opens the
 * Dispatch CHAT BOX in place, on the page where the knock lands.
 * Lineage: Eric's ruling, Oct 30, 2026, 09:30 PDT ("Take the
 * headline and demo door off") first re-pointed the signed-out
 * knock from the /#tutor-demo anchor to the drawer itself; Nov 2,
 * 2026, the chat box succeeded the drawer as the tutor's one door;
 * the J-8 settlement then retired the door's last navigation — the
 * member's ride to the /profile#ask-the-desk embed anchor, an
 * empty landing while the tutor is dark (AskTheDesk renders
 * nothing there), whose mount the My Career doors build took off
 * /profile the same day.
 *     The box's signed-out face is the recorded demo, labeled as
 *     one. The rendered hrefs for that door REMAIN the static
 *     fallbacks (no-JS, open-in-new-tab): /#tutor-demo for a
 *     visitor, landing on the homepage unit's retained section;
 *     /profile#ask-the-desk for a member — but the knock itself,
 *     the click, never navigates to either: it dispatches the
 *     FORK-7 door event (openDispatch), exactly as the estate's
 *     button doors do.
 * Until auth state is known the visitor form renders (the buyAction
 * doctrine: never promise a member landing to someone who may not be
 * one) — for the Ask-the-Desk door, that is the chat-box form.
 * Same-page fragments (the profile's own in-page doors) pass
 * through untouched.
 */
export function visitorDoorHref(memberHref: string): string {
  if (memberHref === "/profile#ask-the-desk") return "/#tutor-demo";
  if (memberHref === "/profile#miss-deck") return authHref("/signup", memberHref);
  return memberHref;
}

export default function ProfileDoorLink({
  href,
  className,
  testId,
  onClick,
  children,
}: {
  href: string;
  className?: string;
  testId?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  const { user, ready } = useAuth();
  const hydrated = useHydrated();
  const signedIn = Boolean(hydrated && ready && user);
  const target = signedIn ? href : visitorDoorHref(href);
  // The Ask-the-Desk chat-box form: EVERY knock on this door —
  // member or visitor — opens the box in place instead of
  // navigating (the visitor limb is Eric's ruling, Oct 30, 2026,
  // the box succeeding the drawer Nov 2, 2026; the member limb is
  // the J-8 settlement, Master List Entry 3088). A caller's own
  // onClick composes first, and may still keep the navigation by
  // preventing default itself.
  const opensBox = href === "/profile#ask-the-desk";
  const handleClick: MouseEventHandler<HTMLAnchorElement> = (e) => {
    onClick?.(e);
    if (opensBox && !e.defaultPrevented) {
      e.preventDefault();
      openDispatch();
    }
  };
  return (
    <Link className={className} href={target} onClick={handleClick} data-testid={testId}>
      {children}
    </Link>
  );
}
