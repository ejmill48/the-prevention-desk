import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Logo from "@/components/Logo";
import LogoCompact from "@/components/LogoCompact";
import StationChip from "@/components/StationChip";
import AuthNav from "@/components/AuthNav";
import { Suspense } from "react";
import ChromeNav from "@/components/ChromeNav";
import FooterChrome from "@/components/FooterChrome";
import DevRibbon from "@/components/DevRibbon";
import SkipLink from "@/components/SkipLink";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import HeaderCompact from "@/components/HeaderCompact";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  // Absolute base for OG/Twitter image resolution — without it the build
  // warns and share cards resolve against localhost. The production origin
  // is the launch domain (README launch step 7 confirms it at cutover).
  metadataBase: new URL("https://thepreventiondesk.com"),
  title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
  description:
    "Original practice questions, study guides, and timed exam systems for ICC Fire Inspector, NFPA CFI, Firefighter I/II, and NREMT EMT. Find it fast. Know why. Walk in ready.",
  // Social/share cards (P7 audit: previously zero OG tags — shares rendered
  // as bare links). The image is the shared 1200x630 brand card, the same
  // asset the site and app serve as og-image.png.
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
    description:
      "Original practice questions, study guides, and timed exam systems for ICC Fire Inspector, NFPA CFI, Firefighter I/II, and NREMT EMT. Find it fast. Know why. Walk in ready.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "The Prevention Desk — Find it fast. Know why. Walk in ready." }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
    title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
    description:
      "Exam prep built by fire-service professionals. Find it fast. Know why. Walk in ready.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <SkipLink />
        <Suspense fallback={null}>
          <AnalyticsLoader />
        </Suspense>
        <AuthProvider>
          <DevRibbon />
          <header className="site-header">
            <div className="header-row">
              <StationChip />
              <Link href="/" className="brand-center" title="Back to the Station" aria-label="The Prevention Desk — home">
                <span className="brand-lg">
                  <Logo />
                </span>
                <LogoCompact />
                <span className="wordmark">
                  THE PREVENTION DESK
                  <small>FIND IT FAST. KNOW WHY. WALK IN READY.</small>
                </span>
              </Link>
              <AuthNav />
            </div>
            {/* Fallback null (Sweep #2 L6-01): a route-blind shell here
                would bake the full commerce chrome into prerendered
                Corner HTML. ChromeNav suppresses itself in render code
                on Corner routes; elsewhere it renders once the pathname
                resolves. */}
            <Suspense fallback={null}>
              <ChromeNav />
            </Suspense>
            <HeaderCompact />
          </header>
          <main id="main-content">{children}</main>
          <footer className="site-footer">
            <p className="tag">THE PREVENTION DESK</p>
            <p>Find it fast. Know why. Walk in ready.</p>
            <p>
              Questions?{" "}
              <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>
              {" "}· <Link href="/help">Help &amp; Contact</Link>
            </p>
            <p>
              <Link href="/profession/wellbeing">
                First responder mental health resources — Mental Health Corner →
              </Link>{" "}
              · <Link href="/profession/wellbeing/help-now">Help Now →</Link>
            </p>

            <FooterChrome />
            <p className="fine">© 2026 The Prevention Desk.</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
