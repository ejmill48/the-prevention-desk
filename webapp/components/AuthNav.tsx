"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * E3 + ERIC'S AMENDMENT (Oct 19, 2026): the header's right zone is ONE
 * state-aware control. Signed out it reads "Log in" — one tap to the
 * login flow, exactly as before. Signed in it reads "My Career" — the
 * member's door to the member home (the door formerly named "My
 * Profile"; the Career Passport content path grows behind this same
 * door, P1). No separate small Log in link, no two-tap penalty — the
 * amendment resolves the C&C Log-in dissent recorded in the digestion.
 *
 * What leaves the header to make this fit at zero added height: Join
 * free (it lives on the login page and the doors that carry it — and
 * on Corner routes it stays unrendered, the standing SW-29 standard),
 * the member's display name (it is the member home's greeting, one tap
 * away behind this door), and Log out (it now sits on the member home
 * itself). Account access is not commerce, so the control renders on
 * Corner routes too — the standing AuthNav precedent the Corner
 * commerce census relies on.
 *
 * HEADER LABEL RULED (Eric, Oct 28, 2026, 22:39–22:40 EDT): the
 * element reads "My Career" in BOTH states. Signed out it doors to
 * the sign-in / create-account flow (/login — his words: "If they
 * havent signed in. It should take them to sign in and create an
 * account."); signed in it doors to the member's career profile
 * (/profile — "when they are signed in itll take them to their
 * career profile"). The 22:39 framing (label + door) was refined
 * by the 22:40 state-behavior ruling: the door target is
 * state-dependent, exactly as this control already behaved — the
 * cure is the signed-out LABEL ("Log in" → "My Career"); both
 * targets stand as they were.
 */
function DoorGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="chip-glyph" aria-hidden="true" role="presentation" focusable="false">
      <path
        d="M13 3.5h6.5v17H13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M3 12h10.5M10.5 8.5L14 12l-3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LadderGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="chip-glyph" aria-hidden="true" role="presentation" focusable="false">
      <path
        d="M2.5 20.5H8v-5.2h5.2v-5.1H18.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.2 10.2h5.3" stroke="#e39b2d" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M19.8 2.6l0.62 1.42 1.55 0.17-1.15 1.03 0.33 1.52-1.35-0.76-1.35 0.76 0.33-1.52-1.15-1.03 1.55-0.17z"
        fill="#e39b2d"
      />
    </svg>
  );
}

export default function AuthNav() {
  const { user, ready } = useAuth();
  const hydrated = useHydrated();
  if (!hydrated || !ready) return <nav className="mainnav authnav" aria-label="Account" />;
  if (!user) {
    return (
      <nav className="mainnav authnav" aria-label="Account">
        <Link href="/login" className="career-door">
          <DoorGlyph />
          My Career
        </Link>
      </nav>
    );
  }
  return (
    <nav className="mainnav authnav" aria-label="Account">
      <Link href="/profile" className="career-door">
        <LadderGlyph />
        My Career
      </Link>
    </nav>
  );
}
