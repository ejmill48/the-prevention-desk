import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Title carrier for the Practice Application (LS-2 title cure,
 * Oct 23, 2026): the page is a client component and cannot export
 * metadata; the /profile subtree's robots posture lives on
 * app/profile/layout.tsx.
 */
export const metadata: Metadata = {
  title: "Practice Application — The Prevention Desk",
};

export default function PracticeApplicationLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
