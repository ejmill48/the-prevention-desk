import { connection } from "next/server";
import SignupForm from "./SignupForm";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "Create Your Free Account — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): see
 * app/login/page.tsx — the same Suspense-fallback shell defect and
 * the same cure. Request-time rendering also means the ?interest=
 * and ?next= pre-checks are already correct in the first paint.
 */
export default async function SignupPage() {
  await connection();
  return (
    <div className="mbr">
      <SignupForm />
    </div>
  );
}

// Cache Components: this route renders fully at request time
// (blocking) so the form below server-renders in the first paint
// instead of falling out of the prerender into a shell.
export const instant = false;
