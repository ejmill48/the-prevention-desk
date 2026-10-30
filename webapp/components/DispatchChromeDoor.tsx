import ProfileDoorLink from "@/components/ProfileDoorLink";

/**
 * Q-2 — THE DISPATCH CHROME DOOR (Eric's ruling via the seat,
 * Oct 29, 2026, 00:22 EDT: "The dispatch needs to go on every
 * page."). Talk to Dispatch carries ONE consistent door in the
 * persistent sticky header, mounted in the layout's header row
 * beside the account door — the AuthNav precedent: the header row
 * renders on every route (Mental Health Corner included, where
 * the commerce tab bar stands down; account-class doors were
 * never part of that stand-down, and this door is not commerce).
 *
 * The door is the homepage closing-band element's chrome sibling,
 * NOT a copy of its census identity: it carries its own testid
 * (dispatch-chrome-door) so served censuses count the two apart.
 * The Oct 28 exactly-one-Dispatch-click census for the homepage
 * is superseded ON THE CHROME LIMB ONLY by the same ruling that
 * charged this door — the closing-band element stands as ruled,
 * and the homepage now carries both, counted apart.
 *
 * Dooring is the bottom element's exact logic, reused, not
 * re-implemented: ProfileDoorLink to /profile#ask-the-desk — a
 * signed-in member lands on the profile's Ask-the-Desk section;
 * a signed-out knock maps to the recorded demo at /#tutor-demo.
 * The tutor stays DARK until the Launch Sitting: this door is
 * the honest gated presence, never a fake live door, never a
 * dead end (Security build-to checklist, Environment &
 * provenance line 15: a door may present, never activate).
 *
 * The glyph is the Dispatch target from the closing-band element
 * (concentric rings, heat stroke), at header chip size.
 */
export default function DispatchChromeDoor() {
  return (
    <ProfileDoorLink
      className="dispatch-chrome-door"
      testId="dispatch-chrome-door"
      href="/profile#ask-the-desk"
    >
      <svg
        viewBox="0 0 72 72"
        className="chip-glyph"
        aria-hidden="true"
        role="presentation"
      >
        <circle cx="36" cy="36" r="30" fill="none" stroke="#e8641e" strokeWidth="5" />
        <circle cx="36" cy="36" r="19" fill="none" stroke="#e8641e" strokeWidth="5" />
        <circle cx="36" cy="36" r="7" fill="#e8641e" />
      </svg>
      Talk to Dispatch
    </ProfileDoorLink>
  );
}
