import { connection } from "next/server";
import ConfirmLanding from "./ConfirmLanding";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "Confirm Your Email — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): see
 * app/login/page.tsx. This landing has no form by design — its cure
 * is that the real landing card, with its log-in door, ships in the
 * first paint instead of a "Loading…" shell (see ConfirmLanding).
 */
export default async function ConfirmEmailPage() {
  await connection();
  return (
    <div className="mbr">
      <ConfirmLanding />
    </div>
  );
}

// Cache Components: this route renders fully at request time
// (blocking) so the form below server-renders in the first paint
// instead of falling out of the prerender into a shell.
export const instant = false;
