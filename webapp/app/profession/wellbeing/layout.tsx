import type { ReactNode } from "react";
import QuietBody from "@/components/QuietBody";

/**
 * The Mental Health Briefing renders in Quiet Mode (F-DESIGN S1-1): the
 * wrapper calms the content surface and QuietBody stands the global
 * commerce chrome down for as long as a Corner page is mounted.
 */
export default function WellbeingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="quiet-corner">
      <QuietBody />
      {children}
    </div>
  );
}
