"use client";

import { useEffect, useState } from "react";
import { TAB_MAP_SOURCE } from "@/lib/tab-map";

/**
 * The Tab Map door's capture form (Idea Run #2, Oct 26, 2026).
 * Posts to the estate's ONE capture rail — POST /api/launch-list,
 * the gate page's launch-list endpoint — with source "tab-map" and
 * cert interest "Fire Inspector I", so the signup lands in the same
 * Supabase launch_list capture of record and rides the same
 * fail-quiet Klaviyo bridge as every gate signup (bridge build of
 * record, Oct 26, 2026). The rail answers 303 → back here with
 * ?l=1 (stored / already listed) or ?le=1/2 (bad email / store
 * error); this component reads that state on mount and says plainly
 * which happened. The map itself is printed in full on the page
 * either way — proof first, capture second, per the Desk's
 * email-wall doctrine: the email buys the printable sheet in
 * your inbox-ready form, never the method.
 */
export default function TabMapCapture() {
  const [state, setState] = useState<"idle" | "ok" | "bad-email" | "error">(
    "idle",
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration read: URL search params is browser-only and initial state is the server-rendered default; a lazy initializer would hydration-mismatch and useSyncExternalStore would change first-paint sequencing (parsed values also need a cached-identity snapshot) — one mount/key-change update, no cascade
    if (params.get("l") === "1") setState("ok");
    else if (params.get("le") === "1") setState("bad-email");
    else if (params.get("le") === "2") setState("error");
  }, []);

  if (state === "ok") {
    return (
      <p className="cite" role="status">
        You&apos;re on the list — almost. Your confirmation email is on its
        way: click it to finish joining, or the list can&apos;t hold you.
        Check your Junk and Spam folders for your confirmation email, and
        mark The Prevention Desk as a safe sender. And the map is yours
        below — print this page and it prints as a clean two-page field
        guide, masthead and all.
      </p>
    );
  }

  return (
    <>
      <form aria-label="Join the Desk List" method="POST" action="/api/launch-list">
        <input type="hidden" name="next" value="/cert/fi1/tab-map" />
        <input type="hidden" name="source" value={TAB_MAP_SOURCE} />
        <input type="hidden" name="cert_interest" value="Fire Inspector I" />
        <div className="hp" aria-hidden="true">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label>
          Email for the Desk List — launch news and the free study drops
          <input
            type="email" enterKeyHint="go"
            inputMode="email" autoCapitalize="none" spellCheck={false} autoCorrect="off"
            name="email"
            required
            aria-invalid={state === "bad-email" ? true : undefined}
            aria-describedby={state === "bad-email" ? "tab-map-email-error" : undefined}
            autoComplete="email"
            placeholder="you@example.com"
            style={{ display: "block", marginTop: 6, width: "100%", maxWidth: 420 }}
          />
        </label>
        <p style={{ marginTop: 10 }}>
          <button type="submit" className="btn">
            Join the Desk List
          </button>
        </p>
      </form>
      <p id="tab-map-email-error" className={state === "bad-email" ? "cite" : undefined} role="alert" style={state === "bad-email" ? undefined : { margin: 0 }}>
        {state === "bad-email" ? (
          <>
            That email didn&apos;t parse — check it and try again. The map below
            is yours either way.
          </>
        ) : (
          ""
        )}
      </p>
      <p className={state === "error" ? "cite" : undefined} role="alert" style={state === "error" ? undefined : { margin: 0 }}>
        {state === "error" ? (
          <>
            The list couldn&apos;t take that just now — try again in a moment.
            The map below is yours either way.
          </>
        ) : (
          ""
        )}
      </p>
    </>
  );
}
