import { connection } from "next/server";
import ResetPasswordForm from "./ResetPasswordForm";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "Set a New Password — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): see
 * app/login/page.tsx. The form component's not-ready branch ships
 * the real form in the first paint (see ResetPasswordForm).
 */
export default async function ResetPasswordPage() {
  await connection();
  return (
    <div className="mbr">
      <ResetPasswordForm />
    </div>
  );
}

// Cache Components: this route renders fully at request time
// (blocking) so the form below server-renders in the first paint
// instead of falling out of the prerender into a shell.
export const instant = false;
