"use client";

import { useSyncExternalStore } from "react";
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
/* The URL is the outside system here: its query string is read
   through useSyncExternalStore (empty on the server and through
   hydration), and the result state is derived from it during render —
   so a redirect landing (?l=1 / ?le=1 / ?le=2) shows its outcome from
   the post-hydration re-render on, the same first paint the mount
   effect produced. The subscription never fires; the snapshot is
   re-read on every render. */
function subscribeNever(): () => void {
  return () => {};
}

export default function TabMapCapture() {
  const query = useSyncExternalStore(subscribeNever, () => window.location.search, () => "");
  const params = new URLSearchParams(query);
  const state: "idle" | "ok" | "bad-email" | "error" =
    params.get("l") === "1"
      ? "ok"
      : params.get("le") === "1"
        ? "bad-email"
        : params.get("le") === "2"
          ? "error"
          : "idle";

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
      <form method="POST" action="/api/launch-list">
        <input type="hidden" name="next" value="/cert/fi1/tab-map" />
        <input type="hidden" name="source" value={TAB_MAP_SOURCE} />
        <input type="hidden" name="cert_interest" value="Fire Inspector I" />
        <div className="hp" aria-hidden="true">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label>
          Email for the Desk List — launch news and the free study drops
          <input
            type="email"
            name="email"
            required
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
      {state === "bad-email" && (
        <p className="cite" role="alert">
          That email didn&apos;t parse — check it and try again. The map below
          is yours either way.
        </p>
      )}
      {state === "error" && (
        <p className="cite" role="alert">
          The list couldn&apos;t take that just now — try again in a moment.
          The map below is yours either way.
        </p>
      )}
    </>
  );
}
