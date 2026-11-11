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
