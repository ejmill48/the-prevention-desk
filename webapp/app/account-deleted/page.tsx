import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account deleted — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * The landing state after POST /api/account/delete succeeds. Deliberately
 * plain: it confirms what happened, in the same words the profile's
 * danger zone used, and leaves the door open without pushing anything.
 * No confirmation email is sent — there is no mail infrastructure live,
 * and this page never claims one was.
 */
export default function AccountDeletedPage() {
  return (
    <section className="mbr">
      <div className="form-card">
        <h1>Your account has been deleted</h1>
        <p className="lede" style={{ fontSize: "1.02rem" }}>
          Your sign-in, profile, saved diagnostics, tutor conversations, and library are gone.
          Order records stay on file as business and tax records, with your name and email
          removed from them.
        </p>
        <p style={{ marginTop: 14 }}>
          Thanks for studying with the Desk. If you ever pick the books back up, the free
          samples and the daily question are here — no account needed.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link className="btn" href="/">
            Back to the Desk
          </Link>{" "}
          <Link className="btn alt" href="/signup">
            Create a new account
          </Link>
        </p>
      </div>
    </section>
  );
}
