import Link from "next/link";

/**
 * The account-surface door to Junior Fire Academy consent
 * (Stage 2, Oct 26, 2026; design §3.2 step 7: the parent sees
 * their consent "in their account"). A static door only — the
 * consent record itself, its revocation, and this device's
 * receipt all live on /junior-fire-academy, where the consent
 * machinery is. Renders for every signed-in member: the Academy
 * is a parent's surface, not a paid tier, so nothing here keys
 * on entitlements.
 */
export default function ProfileDoor() {
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ marginTop: 0 }}>Junior Fire Academy — for parents</h3>
      <p>
        Kids Corner is free and open to every child with nothing collected. If you&apos;re a parent, you can
        also consent to a Junior Fire Academy profile: your child&apos;s name, band, and progress kept on your
        family&apos;s own device — nothing about your child is ever sent to us. Your consent record, its
        withdrawal, and this device&apos;s receipt live here:
      </p>
      <p>
        <Link className="btn" href="/junior-fire-academy">
          Parent consent for profiles
        </Link>
      </p>
    </div>
  );
}
