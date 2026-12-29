import { notFound } from "next/navigation";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
export const metadata: Metadata = { robots: { index: false, follow: false } };


/**
 * Rewrite target for the proxy's request-time slug validation
 * (soft-404 cure, Site Panel Defect 4, Oct 22, 2026 — see
 * lib/route-validity.ts). This route exists only to render the
 * estate's branded not-found with a true 404 status: it reaches
 * notFound() during prerendering, so every serve of it is a real
 * 404 in the estate's own not-found.tsx voice. The proxy rewrites
 * (never redirects) failed slugs here, so the visitor's URL stays
 * the one they asked for while the status becomes honest.
 */
export default function Desk404() {
  notFound();
}
