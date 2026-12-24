import React, { useCallback, useMemo, useRef, useState } from "react";
// NOTE: no WebView ref is held — v14's WebView is a function
// component and this surface needs no imperative handle (back /
// forward ride the system's navigation gestures).
import { ActivityIndicator, Linking, StyleSheet, Text, View } from "react-native";
import { WebView, type WebViewNavigation } from "react-native-webview";
import { API_BASE_URL } from "../lib/config";
import { handoffUrl, mintWebHandoffCode, WebHandoffError } from "../lib/web-handoff";
import { Body, GhostButton, palette, Title } from "./ui";

/**
 * The mirrored Desk surface (App Mirror, Route W, Dec 11, 2026).
 *
 * One WebView, opened on the handoff URL for the requested path:
 * the server redeems the one-time code and the surface becomes the
 * member's own signed-in web session — the site itself renders
 * every mirrored face, so the mirror cannot drift from the site.
 *
 * HARDENING (the package's Route W terms):
 *   - Navigation stays on the Desk's own origins (the API base
 *     origin + the Station Store's Shopify origin). Any other host
 *     hands OUT to the system browser and the WebView does not
 *     follow — the member always knows when they have left the
 *     Desk's own surfaces.
 *   - mailto: / tel: hand out to the system handlers.
 *   - File downloads hand out to the system browser (the package's
 *     §3.4 seam: a download's last step rides the device flow).
 *   - File uploads ride the WebView's own chooser (member-files
 *     faces depend on it) — nothing here blocks them.
 *   - No injected scripts, no third-party cookies beyond what the
 *     site's own session sets on its own origin.
 *
 * Failure faces are the client's honest states: a refused mint
 * (401 — the session is over) says so and offers the retry; an
 * unreachable Desk says that instead.
 */

const ALLOWED_HOSTS = (() => {
  const hosts = new Set<string>();
  try {
    hosts.add(new URL(API_BASE_URL).host);
  } catch {
    hosts.add("thepreventiondesk.com");
  }
  hosts.add("shop.thepreventiondesk.com");
  return hosts;
})();

function hostAllowed(url: string): boolean {
  try {
    return ALLOWED_HOSTS.has(new URL(url).host);
  } catch {
    return false;
  }
}

export default function DeskWebView({
  path,
  url,
  title,
}: {
  path?: string;
  url?: string;
  title: string;
}) {
  const [source, setSource] = useState<{ uri: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const startedRef = useRef(false);

  const start = useCallback(async () => {
    setError(null);
    setLoading(true);
    // Direct-URL mode (the Station Store's storefront, §3.2): the
    // face is Shopify's own and needs no Desk session — load it as
    // it stands, under the same frame + hardening.
    if (url) {
      setSource({ uri: url });
      return;
    }
    try {
      const code = await mintWebHandoffCode();
      setSource({ uri: handoffUrl(code, path ?? "/profile") });
    } catch (e) {
      setLoading(false);
      if (e instanceof WebHandoffError && e.status === 401) {
        setError("Your session has ended. Sign in again, then open the Desk.");
      } else if (e instanceof WebHandoffError) {
        setError("The Desk could not open just now. Try again in a moment.");
      } else {
        setError("The Desk is unreachable. Check your connection and try again.");
      }
    }
  }, [path, url]);

  React.useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void start();
  }, [start]);

  const onShouldStart = useCallback((nav: WebViewNavigation): boolean => {
    const url = nav.url;
    if (url.startsWith("mailto:") || url.startsWith("tel:")) {
      void Linking.openURL(url);
      return false;
    }
    if (url === "about:blank") return true;
    if (hostAllowed(url)) return true;
    // Off the Desk's own origins: hand out, never follow.
    void Linking.openURL(url);
    return false;
  }, []);

  const frame = useMemo(
    () => (
      <View style={styles.frame}>
        <Text style={styles.frameLabel}>
          {url ? "The Station Store — the Desk's own shop" : "The live Desk — signed in as you"}
        </Text>
      </View>
    ),
    [url],
  );

  if (error) {
    return (
      <View style={styles.center}>
        <Title>{title}</Title>
        <Body>{error}</Body>
        <GhostButton label="Try again" onPress={() => void start()} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {frame}
      {source ? (
        <WebView
          source={source}
          onShouldStartLoadWithRequest={onShouldStart}
          onFileDownload={(event: { nativeEvent: { downloadUrl: string } }) => {
            void Linking.openURL(event.nativeEvent.downloadUrl);
          }}
          onLoadEnd={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError("The Desk is unreachable. Check your connection and try again.");
          }}
          startInLoadingState={false}
          javaScriptEnabled
          domStorageEnabled
          allowsBackForwardNavigationGestures
          sharedCookiesEnabled
          thirdPartyCookiesEnabled={false}
          setSupportMultipleWindows={false}
        />
      ) : null}
      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator color={palette.ember} />
          <Body>Opening the Desk…</Body>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.paper },
  frame: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: palette.line,
  },
  frameLabel: { fontSize: 13 },
  center: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 14,
    padding: 20,
    backgroundColor: palette.paper,
  },
  loading: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    alignItems: "center",
    gap: 10,
  },
});
