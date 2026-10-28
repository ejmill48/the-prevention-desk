import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * The [activity] instances are gated member/PLUS surfaces (the sitemap
 * keeps them out by the same ruling) — noindex by class (SEO census,
 * Oct 23, 2026). The /lab hub itself stays public and indexable; this
 * layout scopes only the activity segment beneath it.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LabActivityLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
