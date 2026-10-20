"use client";

import { useAuth } from "@/lib/auth";

/** Visible whenever the app runs on the local dev store, so nobody mistakes
 *  a simulated account or payment for the real thing. Disappears the moment
 *  Supabase env vars are set at the launch sitting. */
export default function DevRibbon() {
  const { mode, ready } = useAuth();
  if (!ready || mode !== "dev") return null;
  return (
    <div className="dev-ribbon" role="note">
      Dev mode — accounts &amp; payments are local simulations. They activate at launch.
    </div>
  );
}
