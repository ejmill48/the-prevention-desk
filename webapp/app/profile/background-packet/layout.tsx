import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Title carrier for the Background Packet Builder (LS-2 title cure,
 * Oct 23, 2026): the page is a client component and cannot export
 * metadata; the /profile subtree's robots posture lives on
 * app/profile/layout.tsx. The sample page beneath this segment
 * carries its own title.
 */
export const metadata: Metadata = {
  title: "Background Packet Builder — The Prevention Desk",
};

export default function BackgroundPacketLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
