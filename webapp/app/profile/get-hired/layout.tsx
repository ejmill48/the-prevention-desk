import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Title carrier for the member Get Hired run home (LS-2 title cure,
 * Oct 23, 2026): the page is a client component and cannot export
 * metadata; the /profile subtree's robots posture lives on
 * app/profile/layout.tsx. The [runId] room pages beneath this
 * segment carry their own titles.
 */
export const metadata: Metadata = {
  title: "Get Hired — Practice — The Prevention Desk",
};

export default function ProfileGetHiredLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
