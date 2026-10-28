import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Title carrier for the resume export page (LS-2 title cure,
 * Oct 23, 2026): the page is a client component and cannot export
 * metadata; the /profile subtree's robots posture lives on
 * app/profile/layout.tsx.
 */
export const metadata: Metadata = {
  title: "Export My Resume — The Prevention Desk",
};

export default function ResumeExportLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
