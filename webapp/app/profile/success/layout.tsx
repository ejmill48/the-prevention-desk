import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Restored Inc227 (Dec 26, 2026) verbatim from the Nov 16, 2026
 * build source map in Catalog custody
 * (`1BDCvdvGzxQw2suYT9Ys6STAyFe0twyWY`) when the Success tree
 * crossed to its canonical /profile/success home in this tree.
 *
 * The Success section (the Get Hired stage guides) is PUBLIC discovery
 * content — the seat's disposition, Oct 29, 2026, on the Q-9 Career
 * Family Conform record's STEP 2 finding: the guides' public posture
 * governs. The /profile layout's noindex-by-class is correct for the
 * member's own surfaces; it is a defect for these guides, whose
 * canonicals, OG cards, sitemap entries, and the /get-hired door all
 * declare them public. Metadata merges shallowly by segment and a
 * nested field such as robots is replaced by the last segment to
 * define it, so this layout's robots replaces the inherited class for
 * the success subtree ONLY — every other /profile surface keeps its
 * noindex posture untouched. robots.ts carries the matching
 * Allow: /profile/success carve-out, and the sitemap lists the seven
 * stage rooms beside their parents.
 */
export const metadata: Metadata = {
  robots: { index: true, follow: true },
};

export default function SuccessLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
