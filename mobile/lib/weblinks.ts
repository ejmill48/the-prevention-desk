/**
 * Web LINKs — the native parity tranche (W4, adopted Nov 9, 2026).
 *
 * Each LINK names a web face. Under the Mirror ruling (Dec 9,
 * 2026) the doors open those faces INSIDE the app on the live Desk
 * (openDeskDoor / openStationStoreDoor below, Route W); the raw
 * openWebLink browser hand-off remains for the faces that stay
 * browser-side by design. The app never re-implements web content:
 * pricing, gift, store, membership and career-support faces all
 * live on the web — the app now opens them there without leaving.
 *
 * Tranche 2 (Nov 9) adds the membership + owner-ladder doors. The
 * founding-reservations LINK is registered, unsurfaced, pointing at the
 * homepage (seat's naming, Nov 9, Gmail 1a1c2920872996a6) — it surfaces
 * only when the reservations machinery itself opens.
 *
 * G-1 cure (Nov 9, seat charge): the three owner-ladder LINKs point at
 * the cert desks that carry the rungs (/cert/ff1, /cert/fi2) — the
 * /products fragments are dropped; App verified first-hand the served
 * /products carries no grid, so a fragment there names nothing.
 *
 * The web origin is the build's API base (lib/config.ts): the apex
 * https://thepreventiondesk.com by the G1 ruling, the preview
 * deployment under a preview build. The Station Store is the ruled
 * live Shopify store, not an apex path — no apex /store route
 * exists on main.
 */

import * as Linking from "expo-linking";
import { router } from "expo-router";
import { API_BASE_URL } from "./config";

export const WEB_LINKS = {
  /** Career support hub — Resume Builder, Application Support, guidance pages. Lives on /profile. */
  careerSupport: `${API_BASE_URL}/profile`,
  /** Give a packet. */
  gift: `${API_BASE_URL}/gift`,
  /** Claim a gift — the claim door. Serves at V-7 (Nov 14); unsurfaced until then. */
  claim: `${API_BASE_URL}/claim`,
  /** Prices, published straight. */
  pricing: `${API_BASE_URL}/pricing`,
  /** Buy — the store door; the web redirects /buy to /products. */
  buy: `${API_BASE_URL}/buy`,
  /** The Station Store — the ruled live Shopify store. */
  stationStore: "https://shop.thepreventiondesk.com",
  /** Membership management — the PLUS / membership area inside My Career (/profile). Tranche 2. */
  membership: `${API_BASE_URL}/profile`,
  /** Guide Owner Upgrade — the owner ladder's first rung; the FF-I desk carries it as an Owner-price card. G-1 cure (Nov 9): the /products#ff1-system-upgrade fragment is dropped — the served /products carries no grid. Tranche 2. */
  guideUpgrade: `${API_BASE_URL}/cert/ff1`,
  /** Gauge Owner Completion — the FF-I desk carries it as an Owner-price card. G-1 cure (Nov 9): the /products#ff1-gauge-upgrade fragment is dropped for the same reason. Tranche 2. */
  gaugeUpgrade: `${API_BASE_URL}/cert/ff1`,
  /** Inspector II guide upgrade — the FI-I owner price for the FI-II guide; the FI-II desk carries it as an Owner-price card. G-1 cure (Nov 9): the /products#fi2-guide-upgrade fragment is dropped for the same reason. Tranche 2. */
  fi2GuideUpgrade: `${API_BASE_URL}/cert/fi2`,
  /** Founding reservations — the LINK opens the HOMEPAGE, the gate face carrying the shelf. Seat's naming, Nov 9: registered, unsurfaced; it surfaces only when the reservations machinery itself opens. No standalone founding route exists; do not build a reservations flow. */
  founding: `${API_BASE_URL}/`,
} as const;

/** Open a Desk web face in the system browser. Returns false when the system could not open it. */
export async function openWebLink(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * The in-app doors (App Mirror, Route W — door wiring, Dec 11,
 * 2026). A Desk face opens INSIDE the app through the Desk door
 * (app/desk.tsx) on the member's own web session — the mirror
 * ruling's form. The paths are the WEB_LINKS faces' own paths.
 * Purchase completion stays a browser hand-off by design (Route
 * L): the Desk surface itself hands any off-origin checkout host
 * out to the system browser, so a door never traps a payment
 * inside the app.
 */
export function openDeskDoor(path: string, title: string): void {
  router.navigate({ pathname: "/desk", params: { path, title } });
}

/** The Station Store door: the storefront embeds in-app (§3.2); its checkout stays Shopify's. */
export function openStationStoreDoor(): void {
  router.navigate({
    pathname: "/desk",
    params: { url: WEB_LINKS.stationStore, title: "Station Store" },
  });
}
