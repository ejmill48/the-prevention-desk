import { connection } from "next/server";
import LoginForm from "./LoginForm";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = {
  title: "Log In — The Prevention Desk",
  robots: { index: false, follow: false },
};


/**
 * Served-HTML cure (Site Panel Defect 3, Oct 22, 2026): this page used
 * to be a client component whose useSearchParams Suspense fallback —
 * a bare "Loading…" line — was the entire served HTML (0 forms, 0
 * inputs). The /forgot-password page proved the estate standard: the
 * real form ships in the served HTML and hydration enhances it.
 * Awaiting connection() plus `export const instant = false` (below)
 * makes this route render fully at request time — Cache Components
 * otherwise refuses to prerender a runtime access outside Suspense —
 * so the client form below server-renders in full (the Next docs'
 * dynamic-rendering pattern for useSearchParams): labels, inputs,
 * and submit are in the first paint on every device, JS or not.
 */
export default async function LoginPage() {
  await connection();
  return (
    <div className="mbr">
      <LoginForm />
    </div>
  );
}

// Cache Components: this route renders fully at request time
// (blocking) so the form below server-renders in the first paint
// instead of falling out of the prerender into a shell.
export const instant = false;
