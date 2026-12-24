import React from "react";
import { useLocalSearchParams } from "expo-router";
import DeskWebView from "../components/DeskWebView";
import { WEB_LINKS } from "../lib/weblinks";

/**
 * The Desk — the mirrored surface's door (App Mirror, Route W,
 * Dec 11, 2026). Registered, no tab (href: null): native doors
 * route here with the site path they mirror, and the surface opens
 * inside the app on the member's own web session (the handoff —
 * lib/web-handoff.ts). One door for every mirrored face: the path
 * is the only parameter, sanitized to a same-origin path here and
 * again on the handoff page.
 *
 * The one direct-URL face is the Station Store (the package's
 * §3.2): its storefront embeds and its checkout stays Shopify's.
 * The url parameter is honored ONLY for that one ruled store URL —
 * anything else falls back to the path form.
 */
export default function DeskScreen() {
  const params = useLocalSearchParams<{ path?: string; title?: string; url?: string }>();
  const title = typeof params.title === "string" && params.title.length > 0 ? params.title : "The Desk";
  if (params.url === WEB_LINKS.stationStore) {
    return <DeskWebView url={WEB_LINKS.stationStore} title={title} />;
  }
  const raw = typeof params.path === "string" ? params.path : "/profile";
  const path = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/profile";
  return <DeskWebView path={path} title={title} />;
}
