import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Logo from "@/components/Logo";
import LogoCompact from "@/components/LogoCompact";
import StationChip from "@/components/StationChip";
import AuthNav from "@/components/AuthNav";
import { Suspense } from "react";
import ChromeNav from "@/components/ChromeNav";
import HamburgerMenu from "@/components/HamburgerMenu";
import FooterChrome from "@/components/FooterChrome";
import DevRibbon from "@/components/DevRibbon";
import SkipLink from "@/components/SkipLink";
import AnalyticsLoader from "@/components/AnalyticsLoader";
import VercelAnalytics from "@/components/VercelAnalytics";
import ClarityLoader from "@/components/ClarityLoader";
import { CLARITY_ID } from "@/lib/clarity";
import { connection } from "next/server";
import HeaderCompact from "@/components/HeaderCompact";
import SwRegister from "@/components/SwRegister";
import dynamic from "next/dynamic";

/* Increment 19 (performance): the Dispatch chat door and the
 * sign-in film popup are not first-paint chrome — neither is
 * needed to render or read any page — so they load as separate
 * lazy chunks instead of riding in every route's first-load JS.
 * Mount points, props (none) and behavior are unchanged; Talk to
 * Dispatch's posture is whatever DispatchChatBox itself enforces
 * and is not altered here. */
const DispatchChatBox = dynamic(() => import("@/components/DispatchChatBox"));
const SignInFilmPopup = dynamic(() => import("@/components/SignInFilmPopup"));

/* House fonts are self-hosted via next/font/local (files in app/fonts/,
   SIL OFL) — the build carries no next/font/google machinery: the
   platform build's google-font internal failed to resolve on the
   Nov 2, 2026 cleanup fire. See files/Font Self-Host Cure
   (next-font-local) - Build Record - 2026-11-02.md. */
const archivo = localFont({
  src: [
    { path: "./fonts/archivo-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/archivo-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/archivo-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-archivo",
  display: "swap",
});

const inter = localFont({
  src: [
    { path: "./fonts/inter-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/inter-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

/* Saira Condensed (SIL OFL) — the house display face, loaded
   house-style via next/font (self-hosted, display swap). Adopted for
   the one-pager "What it costs" Carbon Ember block (Eric's V4 ruling,
   Oct 21, 2026), which still reads it through globals.css's
   --cx-font; it is also the stamp face site-wide — globals.css's
   --font-stamp sets hero and section headlines, prices, figures,
   track labels, eyebrows, and the QOTD label in it. */
const sairaCondensed = localFont({
  src: [
    { path: "./fonts/saira-condensed-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/saira-condensed-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/saira-condensed-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-saira",
  display: "swap",
});

/* Increment 137: browser chrome theme color, pinned to the
   manifest's existing theme_color so installed and browser
   surfaces agree. No new color is introduced.
   Increment 158: viewport-fit cover activates the 17
   env(safe-area-inset-bottom) terms already in globals.css
   (sticky CTA, drawers, FABs) — without it iOS resolves every
   inset to 0 and the home-indicator padding never applies;
   colorScheme dark states the scheme globals.css already pins
   (:root color-scheme: dark) before CSS loads, so scrollbars,
   form controls, and the pre-CSS canvas match the carbon face.
   No scale restriction is introduced. */
export const viewport: Viewport = {
  themeColor: "#B3271E",
  viewportFit: "cover",
  colorScheme: "dark",
};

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
    // Favicon slot carries a slot-sized 48px icon (perf #17 cure,
    // Nov 4, 2026): pointing this at icon-512.png made every route
    // transfer the 503 KB install icon in-page. The 192/512 icons
    // remain the manifest's install identity, re-encoded lighter.
    icon: "/icon-48.png",
    apple: "/apple-touch-icon.png",
  },
  title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
  description:
    "Original practice questions, study guides, and timed exam systems for ICC Fire Inspector, NFPA CFI, Firefighter I/II, and NREMT EMT. Find it fast. Walk in ready.",
  // Social/share cards (P7 audit: previously zero OG tags — shares rendered
  // as bare links). The image is the shared 1200x630 brand card, the same
  // asset the site and app serve as og-image.png.
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    locale: "en_US",
    title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
    description:
      "Original practice questions, study guides, and timed exam systems for ICC Fire Inspector, NFPA CFI, Firefighter I/II, and NREMT EMT. Find it fast. Walk in ready.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Prevention Desk — Find it fast. Walk in ready." }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "The Prevention Desk — Find it fast. Walk in ready." }],
    title: "The Prevention Desk — Fire Inspector & Firefighter Exam Prep",
    description:
      "Exam prep built by a fire-service professional. Find it fast. Walk in ready.",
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
      slogan: "Find it fast. Walk in ready.",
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

/* Teen-session Clarity gate (Teen Account Model, Nov 1, 2026;
   spec §7): when — and only when — the Clarity project ID is
   configured, the gate reads the session's derived kind and hands
   the loader its teenSession stand-down. While the ID is unset
   (the dormant posture of an unconfigured build) this read does
   not happen at all: no access-seam call, no dynamic opt-in, the
   tree renders exactly as before.

   The read lives in this async component, rendered INSIDE the
   <Suspense> boundary that wraps the loader — never in the layout
   body (platform build failure, Nov 1, 2026; diagnosis of record
   "Re-Composition - Platform Build Failure (Cause and Cure
   Shape)"): getServerAccess() opens with cookies(), and under
   cacheComponents a runtime-data read outside a Suspense boundary
   is a build-failing prerender error on every static route the
   moment the ID is configured. Inside the boundary the flag is
   computed from the real session on every request, exactly as
   before — it simply streams with the dynamic hole instead of
   blocking the shell.

   Increment 28 (sequencing cure, the Increment 27 shape): inside
   the configured branch only, await connection() before
   getServerAccess(), exactly like every page gate. Without it the
   entitlement read ran in the partial-prerender pass and
   buildAccess -> isPlus evaluated its `new Date()` default there —
   Next logged `unstable value new Date() while prerendering` once
   per request on every face (proven on a dummy-ID local build:
   probe 11/3, one warning per request incl. the home face, which
   mounts no other access gate). connection() stops prerendering
   here; the teen/suspended stand-down and the dormant posture
   (ID unset: no read, no connection(), teenSession false) are
   unchanged. */
async function ClarityGate() {
  if (!CLARITY_ID) return <ClarityLoader teenSession={false} />;
  await connection();
  const access = await (await import("@/lib/entitlements.server")).getServerAccess();
  return <ClarityLoader teenSession={["teen", "suspended"].includes(access.kind)} />;
}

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
        {/* Microsoft Clarity (Eric's adoption, Oct 29, 2026): the
            project ID stands configured in production, so the tag
            serves under the strict masking the <body> attribute above
            enforces; a build without NEXT_PUBLIC_CLARITY_ID carries
            no Clarity footprint at all. The loader suppresses itself
            in render code on Kids Corner and Junior Fire Academy
            routes, and ClarityGate above stands it down on teen
            sessions — see components/ClarityLoader.tsx. */}
        <Suspense fallback={null}>
          <ClarityGate />
        </Suspense>
        <AuthProvider>
          <DevRibbon />
          <header className="site-header">
            <div className="header-row">
              {/* The header's left zone: the top-left hamburger
                  (Eric's direction, Nov 2, 2026) beside the Station
                  chip, in one flex cell at the grid's left. The menu
                  lists the certifications and removes nothing — the
                  chip stands as it was. The menu reads usePathname()
                  for its Corner stand-down, so it mounts under the
                  same Suspense discipline as ChromeNav below
                  (fallback null). */}
              <div className="header-left">
                <Suspense fallback={null}>
                  <HamburgerMenu />
                </Suspense>
                {/* The Station chip leaves this cell (Nov 6, 2026
                    — Eric's direction via the seat: "Put the back
                    to the station button center and below the find
                    it fast. Walk in ready."): it stands in the
                    header-center cell below, centered in the
                    control row under the wordmark's tagline. The
                    hamburger keeps the left cell alone. */}
              </div>
              <div className="header-center">
                <StationChip />
              </div>
              <Link href="/" className="brand-center" title="Back to the Station">
                <span className="brand-lg">
                  <Logo />
                </span>
                <LogoCompact />
                <span className="wordmark">
                  THE PREVENTION DESK
                  <small>FIND IT FAST. WALK IN READY.</small>
                </span>
              </Link>
              {/* The header's right zone carries the account door.
                  The wrapper is the grid's right cell (the authnav's
                  own justify/grid-area rules resolve through it).
                  RETIRED HERE (Nov 2, 2026 — the chat-box design of
                  record): the Q-2 Dispatch chrome door that stood
                  beside AuthNav is out — Talk to Dispatch's ONE door
                  is now the circular Dispatch button fixed at the
                  bottom left (DispatchChatBox, mounted below), on
                  every page the tutor's door ever stood on. The
                  door's component is retired whole with this mount. */}
              <div className="header-right">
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
          {/* tabIndex -1: the SkipLink bypass target must be
              focusable so activating "Skip to main content" moves
              keyboard focus here, not just the scroll position
              (Inc128). Not in the tab order; no visible change. */}
          <main id="main-content" tabIndex={-1}>{children}</main>
          <footer className="site-footer">
            <p className="tag">THE PREVENTION DESK</p>
            <p>Built by professionals. Backed by the code.</p>
            {/* THE CHECKMARK LINES RE-HOMED (Eric's retention
                placement ruling, Nov 8, 2026, 09:26 PST, verbatim:
                "Move those to under the Prevention Desk in the
                bottom Grey area."): the homepage trust strip's
                two lines stand here, under the name block in the
                footer, verbatim -- nothing dropped when the
                pictured doors took the strip's seat. The lines'
                policy depth stands at /legal#about (sourcing) and
                /legal#corrections (challenges); the lines
                themselves live here now, estate-wide. */}
            <p style={{ color: "var(--slate)", fontSize: "0.92rem", lineHeight: 1.55, margin: "2px 0" }}>
              <span aria-hidden="true" style={{ color: "var(--ember-lit)", marginRight: 8 }}>✓</span>
              Every question sourced to IFSTA, NFPA, or ICC text.
            </p>
            <p style={{ color: "var(--slate)", fontSize: "0.92rem", lineHeight: 1.55, margin: "2px 0" }}>
              <span aria-hidden="true" style={{ color: "var(--ember-lit)", marginRight: 8 }}>✓</span>
              Challenges are free — the log is public.
            </p>
            <p>
              Questions?{" "}
              <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>
              {" "}· <Link href="/help">Help &amp; Contact</Link>
            </p>
            <FooterChrome />
            <p className="fine">© 2026 The Prevention Desk.</p>
          </footer>
          {/* The Dispatch chat box (Eric's direction, Nov 2, 2026):
              the tutor's one door of record — a circular Dispatch
              button fixed at the bottom right (Change 2, Nov 3,
              2026, superseding the Nov 2 bottom-left placement),
              opening a chat box
              whose opening state is the tutor's explanation and
              whose body is the shared conversation surface. A
              sibling of <main>, never a wrapper around it — opening
              the box cannot unmount, remount, or re-render away the
              page's study state. Fallback null + render-code
              suppression inside the component (Corner routes, auth
              routes) follow the ChromeNav standard above. It
              succeeds the retired drawer host (HoverTutor) in this
              mount; the pd:open-dispatch doors that opened the
              drawer open the box. As of the Nov 2, 2026 retirement
              conform in this same layout, it is the tutor's ONLY
              door form: the header chrome door and the compact
              scroll button are retired, their mounts gone — this
              button is the one Dispatch presence at rest, scrolled,
              and at the page bottom alike. */}
          <Suspense fallback={null}>
            <DispatchChatBox />
          </Suspense>
          {/* RETIRED (Nov 2, 2026 — the chat-box design of record):
              the compact Dispatch scroll button that mounted here
              is out, and its component is retired whole. Its
              scroll-state presence is superseded by the chat box's
              button, which is fixed and present at rest and scrolled
              alike — exactly one Dispatch presence at every scroll
              position, with no step-aside machinery. */}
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
          {/* Vercel Web Analytics + Speed Insights (VIP §16 adopted;
              seat conform Nov 1, 2026 — Pro-included, $0): the
              components inject Vercel's collection scripts on the
              production deployment only; the project-side enablement
              is the paired dashboard act. Mounted through the
              VercelAnalytics gate (K01 limb): on the junior route
              trees the gate renders nothing, by construction. */}
          <Suspense fallback={null}>
            <VercelAnalytics />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
