"use client";

import { useAuth } from "@/lib/auth";
import {
  activeEntitlements,
  isPlus,
  memberAccessClass,
  memberLabel,
} from "@/lib/entitlements";
import { productBySlug } from "@/lib/products";
import ProfilePhoto from "@/components/ProfilePhoto";

/**
 * THE PROFESSIONAL CARD — one component, two seats
 * (Eric's badge-is-a-door ruling, Nov 7, 2026, 11:49 PST; CD's
 * pattern, same date). The card is the member's badge exactly as
 * built (the Nov 6 badge, refined Nov 7; REBUILT to Eric's
 * badge spec restated from Codie's frame, Nov 7, 2026: the
 * photo BIG on top at 208px, the name UNDER it in the badge's
 * ink, email with Member since (the email line itself is the contact), ONE folded
 * member-status line, the photo controls shrunk to small
 * secondary pills in globals), extracted whole from /profile
 * so the
 * same card stands in both its seats: on /profile as THE DOOR
 * to the Professional Home (door mode: the whole card is the
 * target, an ember door line — "Professional Home →" — names
 * the room under the status line, and the linkcard hover
 * treatment applies), and at the head of the Professional Home
 * itself (/profile/entries) as the member's identity before
 * their records. The badge's ruled contents stand untouched in
 * both seats. THE BADGE CURE (Eric, Nov 7, 2026, 22:50 PST):
 * the photo controls stand UNDER the badge, small — the
 * composition inverts: this card hands its text block to
 * ProfilePhoto as children, and ProfilePhoto composes the
 * badge box (photo + text, the door link over the box in door
 * mode) with the controls in their own row beneath it.
 */

export default function ProfessionalCard({ door = false }: { door?: boolean }) {
  const auth = useAuth();
  const { user, profile, entitlements } = auth;
  if (!user) return null;

  const label = memberLabel(entitlements, new Date(), { ownerComp: auth.ownerComp });
  const accessClass = memberAccessClass(entitlements, new Date(), { ownerComp: auth.ownerComp });
  const plus = isPlus(entitlements);
  const owned = activeEntitlements(entitlements);
  const plusEnt = owned.find((e) => productBySlug(e.productSlug)?.kind === "plus_term");
  const initials = (profile?.displayName || user.email)
    .split(/\s+|@/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");

  const card = (
    <>
  {/* THE BADGE (Eric, Nov 6, 2026; REFINED Nov 7, 2026): the
      identity block is one badge-styled card at the TOP of the
      My Career page, centered — the picture LARGER on the
      badge, the name, the email, the member's CONTACT INFO,
      and the member status ON it. The status tierline that
      floated separately below the composition folds into this
      badge; its facts (label · PLUS · expiry · rate lock ·
      how the access stands) ride the status line, and its
      upsell/explainer clauses are struck as filler under the
      same ruling. Contact info of record: the member's email
      is the only contact the Desk holds, and the email line
      itself is the contact (Eric's ruling, Nov 7, 2026: the
      email stands ONCE on the badge — the duplicate Contact
      line is struck); no phone field exists anywhere in the
      profile (a phone on the badge would be a new profile
      field, a separate build). */}
  <ProfilePhoto initials={initials} door={door}>
    <div className="id-badge-text">
      <h1 style={{ fontSize: "2.1rem" }}>{profile?.displayName || user.email}</h1>
      <p className="cite" style={{ marginTop: 2 }}>
        {user.email}
        {profile?.createdAt &&
          ` · Member since ${new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
      </p>
      <p className="id-status">
        {plus ? (
          <>
            ⭐ Member status: <b>{label} — PLUS</b>
            {plusEnt?.expiresAt &&
              ` · PLUS active through ${new Date(plusEnt.expiresAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}${accessClass === "paid" ? " · rate locked" : ""}`}
          </>
        ) : accessClass !== "free" ? (
          <>
            🔓 Member status: <b>{label}</b> —{" "}
            {accessClass === "paid"
              ? "you own training packets."
              : "the Desk granted your access — no purchase stands behind it."}
          </>
        ) : (
          <>
            🔓 Member status: <b>FREE MEMBER</b>
          </>
        )}
      </p>
      {door ? (
        <p className="id-door-line">Professional Home →</p>
      ) : null}
    </div>
  </ProfilePhoto>
    </>
  );

  return card;
}
