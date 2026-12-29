"use client";

import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/** Visible whenever the app runs on the local dev store, so nobody mistakes
 *  a simulated account or payment for the real thing. Disappears the moment
 *  Supabase env vars are set at the launch sitting. */
export default function DevRibbon() {
  const { mode, ready } = useAuth();
  const hydrated = useHydrated();
  if (!hydrated || !ready || mode !== "dev") return null;
  return (
    <aside className="dev-ribbon" aria-label="Development mode notice">
      Dev mode — accounts &amp; payments are local simulations. They activate at launch.
    </aside>
  );
}
