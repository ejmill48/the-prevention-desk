import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import ReservationClaimForm from "@/components/ReservationClaimForm";

export const metadata: Metadata = {
  title: "Claim Your Gift — The Prevention Desk",
  alternates: { canonical: "/claim" },
  description:
    "Claim a Prevention Desk gift: sign in with the email it was sent to, or create your free account with that email — the gift attaches on its own.",
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/claim",
    locale: "en_US",
    title: "Claim Your Gift — The Prevention Desk",
    description:
      "Claim a Prevention Desk gift: sign in with the email it was sent to, or create your free account with that email — the gift attaches on its own.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Claim Your Gift — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Claim Your Gift — The Prevention Desk",
    description:
      "Claim a Prevention Desk gift: sign in with the email it was sent to, or create your free account with that email — the gift attaches on its own.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Claim Your Gift — The Prevention Desk" }],
  },
};

/**
 * THE CLAIM DOOR (Checkout Wiring Fix, Nov 9, 2026 — Eric's
 * order: the claim door is the hard one). Gifting opens Nov 12
 * on the open stores; a recipient arriving signed-out must
 * reach redemption. The redemption machinery itself is the
 * estate's standing form (lib/gifts.ts): a gift is born named
 * to the recipient's email at purchase, and the A3 claim-heal
 * (lib/entitlements.server.ts) attaches the pending gift to
 * the account the moment an account with that email signs in —
 * no code exists to enter, because the email IS the claim.
 * What was missing was the DOOR: a signed-out recipient who
 * didn't arrive through the gift email had nowhere deliberate
 * to land. This face is that door. It states the mechanism
 * plainly (the face's honesty is the recipient's instructions),
 * and routes the two arrivals: an existing account signs in,
 * a new recipient creates the free account with the email the
 * gift was sent to — the heal attaches the gift at first
 * sign-in either way. The gift emails themselves point at
 * /login and /signup (lib/gift-mail.server.ts); this door is
 * the estate's named landing for everyone else.
 *
 * (D) limb (Nov 12, 2026): the door also carries the founding-
 * reservation claim. A reservation recorded under a typo'd
 * checkout email can never attach through the email-keyed heal,
 * so a signed-in buyer attaches it here by proving the receipt
 * triple (order number + amount paid + the email exactly as
 * typed) at POST /api/claim/reservation — attach-only, behind
 * the heal's guards (teen fence included; the form renders only
 * for a signed-in standard account). Design of record: files/
 * Reservation Cure - BUILD RECORD (App) - 2026-11-12.md §4.2.
 */
export default function ClaimPage() {
  return (
    /* Estate Conform Wave 2 (Nov 15, 2026): the commerce scope
       (.cmr in globals.css) — dress only: the claim mechanism,
       the form, and every door stand exactly as built.
       Inc273 conform: page element demoted main->div (same
       class) — the layout owns the one main landmark; the
       Inc266-restored page main nested inside it duplicated
       the landmark and double-applied the main padding band.
       Content verbatim. */
    <div className="page cmr">
      <section>
        <h1 style={{ fontSize: "2.2rem", marginBottom: 10 }}>Claim your gift</h1>
        <p className="lede">
          A Prevention Desk gift is addressed to your email — there&apos;s no code to type.
          Sign in with the email it was sent to, and the packet is in your library.
        </p>
        <ol>
          <li>Use the email the gift was sent to — that address is the claim.</li>
          <li>
            Already have an account? <Link href="/login">Sign in</Link> and it attaches on
            its own.
          </li>
          <li>
            New here? <Link href="/signup">Create your free account</Link> with that same
            email — a minute, and the gift lands the moment you arrive.
          </li>
        </ol>
        <p>
          <Link className="btn" href="/login">
            Sign in to claim
          </Link>{" "}
          <Link className="btn alt" href="/signup">
            Create my free account
          </Link>
        </p>
        <p className="fine">
          Good to claim for 12 months from purchase. Once you claim it, it&apos;s yours — every
          clock runs from the day you redeem. If the gift was sent to a different email than
          your account uses, write to{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
          and we&apos;ll set it right.
        </p>
      </section>
      <Suspense fallback={null}>
        <ReservationClaimSection />
      </Suspense>
    </div>
  );
}

/**
 * The (D) reservation-claim block — an async gate component in
 * the estate's form (the access read is request data, so it
 * streams behind Suspense and the gift face above stays static).
 * The form renders only for a signed-in STANDARD account: the
 * teen fence closes the claim to teen kinds at the API as well,
 * and the face does not offer what the route would refuse.
 * Signed-out visitors get the sign-in door instead.
 */
async function ReservationClaimSection() {
  await connection();
  const access = await getServerAccess();
  if (access.user && access.kind !== "standard") return null;
  return (
    <section className="cmr-band">
      <h2 style={{ fontSize: "1.6rem", marginBottom: 10 }}>Claim a founding reservation</h2>
      <p className="lede">
        If you placed a founding reservation and it isn&apos;t attached to your account — for
        example, the email at checkout had a typo — you can attach it here. You&apos;ll need
        three details from your Lemon Squeezy receipt: the order number, the exact amount
        paid, and the email address exactly as you typed it at checkout.
      </p>
      {access.user ? (
        <ReservationClaimForm />
      ) : (
        <p>
          <Link className="btn" href="/login">
            Sign in to claim a reservation
          </Link>
        </p>
      )}
    </section>
  );
}
