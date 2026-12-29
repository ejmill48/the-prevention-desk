import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Utility auth surface — noindex by class (SEO census, Oct 23, 2026).
 * The page itself is a client component and cannot export metadata;
 * this passthrough layout carries its robots posture (robots.ts also
 * disallows the path to crawlers).
 */
export const metadata: Metadata = {
  title: "Forgot Password — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
