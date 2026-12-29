import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { GATE_COOKIE, gateCookieValid } from "@/lib/gate";
import { devRoutesEnabled } from "@/lib/devroutes";
import { DEV_AUTH_COOKIE } from "@/lib/cookies";
import { GATE_PUBLIC_PATHS } from "@/lib/film";
import { gatePage } from "@/lib/gate-page";
import { isInvalidDynamicSlug } from "@/lib/route-validity";
import { safeNext } from "@/lib/returnTo";

/**
 * Site-wide password gate — gated soft launch (Eric's ruling, Oct 19, 2026).
 *
 * Until a visitor presents the gate cookie (set by POST /api/gate after a
 * correct password), EVERY route serves only the holding page below: no site
 * content, no commerce, no links. The password lives in GATE_PASSWORD;
 * the cookie carries an HMAC token derived from it (see lib/gate.ts).
 *
 * Kill switch: set GATE_ENABLED=0 (any of 0/false/off) and the gate drops
 * with no redeploy — that is how the launch sitting takes it down.
 * Fail closed: gate enabled but GATE_PASSWORD unset => everyone stays out.
 *
 * Exempt by design: /.well-known/* (Android asset links must stay publicly
 * reachable for Google Play), /api/gate itself (the way in), and
 * /api/launch-list (the gate page's launch-email capture — the one public
 * write the gated estate accepts; it stores signups only, serves nothing).
 * Everything else is gated — pages, /app, content APIs, sitemap, robots.
 *
 * CR-2 CURE (Nov 1, 2026 — the gate ate the webhook): /api/webhooks/
 * lemonsqueezy joins the exempt set, by exact path. Lemon Squeezy's
 * deliveries are server-to-server POSTs: they carry no browser cookie
 * and never can, so under the gate every payment/refund event died
 * here with the gate's 401 HTML and recorded NOTHING (Rec 1's real
 * event, Oct 30, 2026, included — the loss was misread for two days
 * as the route's own amount-predicate hold, whose observable state is
 * identical; the CR-2 settling read's production probe + two signed
 * resends attributed it). The exemption does not weaken the route's
 * security: its own HMAC-SHA256 signature check is its authentication
 * and it rejects unsigned or badly signed events itself. Exact path
 * only — no /api/webhooks/* prefix, so no future sibling route joins
 * by accident.
 *
 * While the gate is up, every response it touches carries
 * X-Robots-Tag: noindex, nofollow, gate page and behind-gate pages alike.
 *
 * MHC-01 (Phase 2 Lane E2, Oct 21, 2026): the holding page carries the
 * Corner's X6 footer line + the 988 crisis line — while the gate is up
 * this page is the only publicly reachable page of the estate, and the
 * X6 ruling ("every page on every surface") now holds on it too.
 *
 * F-6 (Remediation Lane W1, Oct 21, 2026): the footer Mental Health
 * Corner link no longer points at /profession/wellbeing — that route
 * sits behind this gate, so a locked-out visitor in crisis hit the
 * 401 holding page again. It now anchors to #mental-health-resources,
 * a pre-gate resources section rendered on this holding page itself
 * (988, Crisis Text Line, Veterans Crisis Line,
 * Safe Call Now, SAMHSA — drawn from the Corner's Help Now page), so
 * the cure lands the visitor on crisis/resources content WITHOUT
 * passing the gate. The tel:988 line is unchanged.
 *
 * N-08 (Remediation Lane W1, Oct 21, 2026): the launch-list honeypot
 * ("website" field) no longer renders a human-facing "Leave this field
 * empty" label — the field sits in the aria-hidden, off-screen .hp
 * container with no label text at all; the bot trap is unchanged (the
 * field name and the server-side check in app/api/launch-list are
 * untouched).
 *
 * ORDER 4 (Eric at the seat, Oct 21, 2026, 20:16 PDT): the front page
 * film plays ON this standby page. The page gains the film block
 * (poster + native controls, preload="none", captions default ON —
 * click-to-play, so nothing moves or downloads until a visitor taps;
 * reduced-motion and data-saver are honored by that construction).
 * The four film assets are exempt BY EXACT NAME (FILM_PUBLIC_PATHS in
 * lib/film.ts) because the holding page cannot otherwise reach them —
 * the film is the approved public face, it carries no paid content,
 * and it is the same film the launched site shows publicly. NOTHING
 * else is exempted: every protected class behind the gate is still
 * refused signed-out, exercised after this change (see the Placement
 * Record, files/video/v4/). The gate page's bytes change with the
 * film block, so the production gate fingerprint RE-BASELINES at the
 * deploy wave that carries this — reported as by his order.
 *
 * ORDER 5 (Eric, business chat, Oct 22, 2026): the standby page is
 * rebuilt as the HYPE FRONT DOOR — coin pair at the top, the film
 * high, the three social cuts placed mid-page, what's-coming blocks
 * (ruled facts only), the launch-list capture top AND bottom, a
 * check-back strip, and the password door demoted to a discreet
 * section at the bottom. The renderer moved to lib/gate-page.ts;
 * the exemption set widened to GATE_PUBLIC_PATHS (lib/film.ts) —
 * still exact names only: the film set, the three cuts + their
 * posters, and the two coin WebP derivatives. Everything else
 * behind the gate stays refused, the crisis resources stay on the
 * face (F-6), and the gate fingerprint re-baselines at the deploy
 * wave that carries this (build record: files/Gate Hype Page -
 * Build Record - 2026-10-22.md).
 */

const NOINDEX = "noindex, nofollow";

function gateEnabled(): boolean {
  const v = (process.env.GATE_ENABLED ?? "1").trim().toLowerCase();
  return v !== "0" && v !== "false" && v !== "off";
}

/** Install assets (install cure packet, Oct 23, 2026): the manifest,
 *  its icons, and the root service worker, by exact name only — the
 *  GATE_PUBLIC_PATHS discipline. Chrome's installability fetch and
 *  the worker update check must never depend on a gate cookie
 *  existing in the fetching context: these are public brand assets
 *  that identify the app, and no install decision should hinge on
 *  an auth state. Nothing else joins this set without the same
 *  reasoning written down. */
const INSTALL_PUBLIC_PATHS: readonly string[] = [
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/sw.js",
];

function isExempt(pathname: string): boolean {
  return (
    pathname.startsWith("/.well-known/") ||
    pathname === "/api/gate" ||
    pathname === "/api/launch-list" ||
    // Build 7 ruling (Eric, Nov 2, 2026): exact-path exemption for
    // /api/qotd/today only (Daily Size-Up). No other path is exempted
    // by this ruling; this is an exact match, not a prefix.
    pathname === "/api/qotd/today" ||
    // CR-2 cure (Nov 1, 2026): LS's server-to-server webhook POSTs
    // carry no gate cookie and never can — see the header note. The
    // route's own HMAC signature check remains its authentication.
    pathname === "/api/webhooks/lemonsqueezy" ||
    // Purchase seam (Nov 6, 2026): Stripe's server-to-server
    // webhook POSTs carry no gate cookie and never can — the
    // same CR-2 shape as the LS route above, exact path only.
    // The route's own HMAC signature check (test-mode arming
    // law in lib/stripe.server) remains its authentication;
    // unarmed, the route answers 404 to every delivery.
    pathname === "/api/webhooks/stripe" ||
    // G-19 cure (Eric's ruling, Nov 3, 2026): the whole app-called
    // set joins the exempt set, by exact path — the 11 site paths
    // Slippy's endpoint census of record (Nov 3, 2026) measured at
    // gate-401. The gate answers before any bearer is ever read, so
    // the app's sign-in exchange and every member path it calls died
    // here with the gate's 401 and no bearer was ever minted. Each
    // route's own authentication is unchanged and still governs:
    // these routes serve their own anonymous/unauthenticated answers
    // to callers without a session or bearer, exactly as they do
    // behind the gate. /api/dev/register is NOT in this set (the
    // census measured it 404 JSON, dev backend only, and the proxy's
    // dev-routes fence above still answers it first), and the
    // Supabase token endpoint is a separate host the gate never
    // touched. /api/mobile/session is exempt as a path whole: the
    // census names POST (exchange) + DELETE (signout) as the app's
    // methods and notes GET is never called by the app — the
    // exact-path form carries no method dimension, so the path is
    // named whole with that note standing.
    pathname === "/api/app/unlock" ||
    pathname === "/api/member/record" ||
    pathname === "/api/member/favorites" ||
    pathname === "/api/diagnostic/state" ||
    pathname === "/api/attempts" ||
    pathname === "/api/grade" ||
    pathname === "/api/tutor/welcome" ||
    pathname === "/api/tutor/explain" ||
    pathname === "/api/tutor/chat" ||
    pathname === "/api/account/delete" ||
    pathname === "/api/mobile/session" ||
    INSTALL_PUBLIC_PATHS.includes(pathname) ||
    // ORDER 4: the standby page's film assets, by exact name only
    // (see the header note). A prefix would exempt whatever a future
    // hand dropped into /film/; the exact set cannot grow by accident.
    GATE_PUBLIC_PATHS.includes(pathname)
  );
}

/**
 * Soft-404 cure (Site Panel Defect 4, Oct 22, 2026): a request-time
 * slug check for the dynamic route families (lib/route-validity.ts).
 * Under Cache Components a page's own notFound() fires only after the
 * shell has streamed, so bogus slugs answered 200 with a 404 payload;
 * the Next docs' sanctioned cure is a Proxy check before the page
 * renders. A failed slug is REWRITTEN to /__desk-404 — a route that
 * reaches notFound() at prerender — so the answer is a true 404 with
 * the estate's branded not-found body, at the URL the visitor asked
 * for. This runs ONLY where the gate lets the request through (gate
 * off, or a valid gate cookie): the gated face is byte-untouched, and
 * a signed-out visitor still meets the gate, never a 404.
 */
function slugGuard(request: NextRequest): NextResponse | null {
  if (!isInvalidDynamicSlug(request.nextUrl.pathname)) return null;
  return NextResponse.rewrite(new URL("/__desk-404", request.url));
}

/**
 * Dev-auth marker (Inc237 fail-closed cure): stamp the server's
 * PD_DEV_ROUTES state into the pd_dev_auth cookie so the browser
 * auth provider can select dev vs closed mode at runtime (the flag
 * is not NEXT_PUBLIC_, so the client cannot read it; audit rigs set
 * it only in their server boot env, and this stamp is what preserves
 * their existing dev behavior). The marker is a mode hint, never a
 * credential — getServerAccess re-checks the real flag and refuses
 * the dev session/entitlement cookies without it. Stamped ONLY when
 * the request's marker differs from the flag's state, so an honest
 * production response carries no Set-Cookie it did not carry before;
 * a stale or hand-set marker is cleared on the next pass-through.
 * The gate holding page is deliberately NOT stamped (its bytes are
 * the gated face of record; the marker lands on the first
 * gate-passed response instead).
 */
function withDevAuthMarker(request: NextRequest, response: NextResponse): NextResponse {
  const want = devRoutesEnabled() ? "1" : null;
  const have = request.cookies.get(DEV_AUTH_COOKIE)?.value ?? null;
  if (want === have) return response;
  if (want === "1") {
    response.cookies.set(DEV_AUTH_COOKIE, "1", {
      path: "/",
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  } else if (have !== null) {
    response.cookies.set(DEV_AUTH_COOKIE, "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  }
  return response;
}

export async function proxy(request: NextRequest) {
  // Dev-routes fence (Error Hunt F-2 cure, Oct 22, 2026): the whole
  // /api/dev/* prefix answers 404 unless the fence is explicitly open
  // (PD_DEV_ROUTES=1 — local dev + the audit batteries' server envs
  // only; never a deployment). This runs BEFORE the gate on purpose:
  // the gate is designed to switch off at launch, and these routes
  // must not become reachable the moment it does. The route handlers
  // carry the same flag check plus, for owner-grant, the grant key —
  // this layer is the in-depth outer wall, and it is also why a
  // gated deployment now answers 404 (not the gate's 401) for these
  // paths. Attempts are logged here; route-level refusals also write
  // the durable ops record (lib/devroutes.server.ts).
  if (
    (request.nextUrl.pathname.startsWith("/api/dev/") ||
      // The internal benchmark preview page (Idea Run #7, Oct 26,
      // 2026) lives under /dev/ and carries the SAME fence as the
      // API family: it exists only to be shown to Eric at his
      // publication decision, so the proxy 404s it whenever the
      // fence is closed — the page's own gate child also refuses,
      // but a streamed shell must never be the only wall.
      request.nextUrl.pathname === "/dev" ||
      request.nextUrl.pathname.startsWith("/dev/")) &&
    !devRoutesEnabled()
  ) {
    console.error(
      `[dev-routes] proxy blocked ${request.method} ${request.nextUrl.pathname} — PD_DEV_ROUTES is not "1"`,
    );
    return NextResponse.json({ ok: false, reason: "not found" }, { status: 404 });
  }

  if (!gateEnabled()) {
    return withDevAuthMarker(request, slugGuard(request) ?? NextResponse.next());
  }

  const { pathname, searchParams } = request.nextUrl;

  if (isExempt(pathname)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", NOINDEX);
    return withDevAuthMarker(request, response);
  }

  const cookie = request.cookies.get(GATE_COOKIE)?.value;
  if (await gateCookieValid(cookie, process.env.GATE_PASSWORD)) {
    // B-0b CURE (Eric's ruling, Nov 8, 2026): while the gate is
    // up, a gate-passed response is marked private / no-store.
    // Without the mark, a fully-prerendered page rendered for a
    // gate-passed request entered the edge cache under its URL
    // and later served to cookie-less visitors without the
    // proxy running (Gap Hunt B-0: /pricing and /legal served
    // open on cache HITs, Nov 8, 2026). The mark keeps every
    // behind-gate render out of shared caches; the gate page
    // itself already carries no-store.
    const blocked = slugGuard(request);
    if (blocked) {
      blocked.headers.set("X-Robots-Tag", NOINDEX);
      blocked.headers.set("Cache-Control", "private, no-store");
      return withDevAuthMarker(request, blocked);
    }
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", NOINDEX);
    response.headers.set("Cache-Control", "private, no-store");
    return withDevAuthMarker(request, response);
  }

  // INC236-QA-01: gate return intent goes through the central
  // safeNext guard (control-character rejection + same-origin
  // validation after normalization), not a local inline check.
  const gateNext = safeNext(pathname) ?? "/";
  const listState =
    searchParams.get("l") === "1"
      ? "ok"
      : searchParams.get("le") === "1"
        ? "bad-email"
        : searchParams.get("le") === "2"
          ? "error"
          : null;
  return new NextResponse(
    gatePage(gateNext, searchParams.get("e") === "1", listState),
    {
    status: 401,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": NOINDEX,
      "Cache-Control": "no-store",
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
