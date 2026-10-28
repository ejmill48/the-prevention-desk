import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * The whole /profile subtree is the member's own surfaces (record,
 * library, resume, Get Hired runs) — noindex by class (SEO census,
 * Oct 23, 2026). Passthrough: this layout exists to carry the robots
 * posture for client-component pages that cannot export metadata
 * themselves; robots.ts also disallows /profile to crawlers.
 */
export const metadata: Metadata = {
  title: "My Career — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
