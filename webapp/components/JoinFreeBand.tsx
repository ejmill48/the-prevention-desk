"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * The "start free" band for signed-out visitors — the conversion moment
 * after content, never an interruption: it renders nothing for members
 * (and nothing until auth state is known, so it never flashes at a
 * signed-in user). Copy stays inside what a free Desk List account
 * actually gives today: saved results, the member games, the library,
 * the daily QOTD streak.
 */
export default function JoinFreeBand({
  heading = "Not ready to buy? Start free.",
  text = "Join the Desk List — free, no card — save your results, play the member games, keep your Daily Size-Up streak, and shelve your samples in your member library.",
}: {
  heading?: string;
  text?: string;
}) {
  const { user, ready } = useAuth();
  const hydrated = useHydrated();
  if (!hydrated || !ready || user) return null;
  return (
    <div className="join-band">
      <h2>{heading}</h2>
      <p>{text}</p>
      <Link className="btn" href="/signup">
        Join free
      </Link>
    </div>
  );
}
