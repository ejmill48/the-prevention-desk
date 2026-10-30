import type { Metadata } from "next";
import { Archivo, Inter, Saira_Condensed } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Logo from "@/components/Logo";
import LogoCompact from "@/components/LogoCompact";
import StationChip from "@/components/StationChip";
import AuthNav from "@/components/AuthNav";
import DispatchChromeDoor from "@/components/DispatchChromeDoor";
import { Suspense } from "react";
import ChromeNav from "@/components/ChromeNav";
import FooterChrome from "@/components/FooterChrome";
import DevRibbon from "@/components/DevRibbon";
import SkipLink from "@/components/SkipLink";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import ClarityLoader from "@/components/ClarityLoader";
import { CLARITY_ID } from "@/lib/clarity";
import HeaderCompact from "@/components/HeaderCompact";
import HoverTutor from "@/components/HoverTutor";
import SignInFilmPopup from "@/components/SignInFilmPopup";
import SwRegister from "@/components/SwRegister";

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

/* Saira Condensed (SIL OFL) — display face for the one-pager "What it
   costs" Carbon Ember block only (Eric's V4 ruling, Oct 21, 2026);
   loaded house-style via next/font (self-hosted, display swap). */
const sairaCondensed = Saira_Condensed({
  variable: "--font-saira",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute base for OG/Twitter image resolution — without it the build
  // warns and share cards resolve against localhost. The production origin
  // is the launch domain (README launch step 7 confirms it at cutover).
  metadataBase: new URL("https://thepreventiondesk.com"),
  // Install identity (Eric's ruling, Oct 23, 2026): the installed app is
  // named exactly "The Prevention Desk" with the L6 badge — the manifest
  // in public/ carries it. Without this link the webapp origin had NO
  // manifest and Chrome improvised an install from the page title and
  // the old favicon.
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-512.png",
    apple: "/apple-touch-icon.png",
  },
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

/* Structured data (SEO census, Oct 23, 2026) — Organization + WebSite,
   facts the site itself states only: the name, the production origin,
   the L6 logo of record, the tagline the chrome carries, and the
   contact email the footer prints. No ratings, reviews, or offers —
   the estate fabricates none of those anywhere, including here. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "The Prevention Desk",
      url: "https://thepreventiondesk.com",
      logo: "https://thepreventiondesk.com/brand/gate-hero-l6-upload-1024.png",
      slogan: "Find it fast. Know why. Walk in ready.",
      email: "HereToHelp@thepreventiondesk.com",
      contactPoint: {
        "@type": "ContactPoint",
        email: "HereToHelp@thepreventiondesk.com",
        contactType: "customer support",
      },
    },
    {
      "@type": "WebSite",
      name: "The Prevention Desk",
      url: "https://thepreventiondesk.com",
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${sairaCondensed.variable}`}>
      {/* Microsoft Clarity strict masking, enforced in code whenever
          the tag is configured: data-clarity-mask="True" on <body>
          masks every rendered node under it (Microsoft Learn,
          "Masking content" — the attribute overrides the dashboard
          masking mode), so no answer content, payment field, or
          personal data reaches a recording in readable form. Absent
          while NEXT_PUBLIC_CLARITY_ID is unset: zero Clarity
          footprint in an unconfigured build. */}
      <body {...(CLARITY_ID ? { "data-clarity-mask": "True" } : {})}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SkipLink />
        <Suspense fallback={null}>
          <AnalyticsLoader />
        </Suspense>
        {/* Microsoft Clarity (Eric's adoption, Oct 29, 2026): dormant
            until NEXT_PUBLIC_CLARITY_ID is set at the launch sitting;
            suppresses itself in render code on Kids Corner and Junior
            Fire Academy routes — see components/ClarityLoader.tsx. */}
        <Suspense fallback={null}>
          <ClarityLoader />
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
              {/* Q-2 (Oct 29, 2026): the header's right zone carries
                  the Dispatch chrome door beside the account door —
                  Eric's "The dispatch needs to go on every page."
                  The wrapper is the grid's right cell (the authnav's
                  own justify/grid-area rules now resolve through it);
                  the door's component carries the full charge. */}
              <div className="header-right">
                <DispatchChromeDoor />
                <AuthNav />
              </div>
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
            <p>Built by professionals. Backed by the code.</p>
            <p>
              Questions?{" "}
              <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>
              {" "}· <Link href="/help">Help &amp; Contact</Link>
            </p>
            <p>
              <Link href="/profession/wellbeing">
                First responder mental health resources — Mental Health Briefing →
              </Link>{" "}
              · <Link href="/profession/wellbeing/help-now">Help Now →</Link>
            </p>

            <FooterChrome />
            <p className="fine">© 2026 The Prevention Desk.</p>
          </footer>
          {/* The Hovering Tutor Tab (Order 1 named cure, Oct 21, 2026):
              a sibling of <main>, never a wrapper around it — opening
              its drawer cannot unmount, remount, or re-render away
              the page's study state. Fallback null + render-code
              suppression inside the component (Corner routes, auth
              routes, /profile's own embed) follow the ChromeNav
              standard above. */}
          <Suspense fallback={null}>
            <HoverTutor />
          </Suspense>
          {/* Sign-in film popup (OVERNIGHT ORDER 4(b), Oct 21, 2026):
              a sibling of <main>, mounted inside AuthProvider — it
              renders only for a signed-in member, exactly once per
              member per device (the rule lives in lib/film.ts).
              Suspense fallback null is REQUIRED, not decorative (the
              HoverTutor standard above): the popup reads useAuth +
              usePathname, and un-suspended it bails the prerender of
              dynamic pages with CLIENT_HOOK_DYNAMIC (found by this
              lane's build exercise, Oct 21, 2026). */}
          <Suspense fallback={null}>
            <SignInFilmPopup />
          </Suspense>
          {/* Root service-worker registration (install cure packet,
              Oct 23, 2026): renders nothing, production only. */}
          <SwRegister />
        </AuthProvider>
      </body>
    </html>
  );
}
