"use client";

import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { authHref } from "@/lib/returnTo";

/**
 * A door into a member-only profile section (Sweep #2 L3-02). The
 * sections behind these doors (Ask the Desk, the Due pile) exist only
 * in the member-rendered profile — a logged-out visitor who followed
 * the bare /profile#… link landed on a loading shell where the named
 * section does not exist. So the door reads the knock:
 *   - a signed-in member goes straight to the named section;
 *   - a visitor goes somewhere honest — the tutor's public demo face
 *     for Ask the Desk (the recorded exchange, labeled as one), or the
 *     join door carrying the return intent for the Due pile, so the
 *     section is the first thing the new account lands on.
 * Until auth state is known the visitor href renders (the buyAction
 * doctrine: never promise a member landing to someone who may not be
 * one). Same-page fragments (the profile's own in-page doors) pass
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
  const target = ready && user ? href : visitorDoorHref(href);
  return (
    <Link className={className} href={target} onClick={onClick} data-testid={testId}>
      {children}
    </Link>
  );
}
