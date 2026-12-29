"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";
import { isPlus } from "@/lib/entitlements";
import type { AttemptRecord } from "@/lib/types";
import TodaysMission from "@/components/TodaysMission";

/**
 * RD-1 on the landing page. Signed-in members get the composed
 * Today's Mission card; visitors get the honest taste version — the
 * free rep (today's QOTD, one section up) plus a sample invitation,
 * with the member Mission described as what it is. Nothing here is
 * personalized for a signed-out reader, and nothing pretends to be.
 */
export default function MissionSlot() {
  const auth = useAuth();
  const { user, profile, entitlements, ready } = auth;
  const [attempts, setAttempts] = useState<AttemptRecord[] | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/attempts");
        if (res.ok) {
          const data = (await res.json()) as { attempts: AttemptRecord[] };
          if (!cancelled) setAttempts(data.attempts);
        } else if (!cancelled) {
          setAttempts([]);
        }
      } catch {
        if (!cancelled) setAttempts([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const hydrated = useHydrated();
  if (!hydrated || !ready) return null;

  if (!user) {
    return (
      <div className="card mission-card">
        <span className="status">Today&apos;s Mission</span>
        <h3>🎯 Today&apos;s free rep</h3>
        <ul role="list" className="mission-segs">
          <li className="seg">
            <span className="seg-box" aria-hidden="true">
              ○
            </span>
            <Link href="#qotd">Today&apos;s rep: The Daily Size-Up — just above</Link>
          </li>
          <li className="seg">
            <span className="seg-box" aria-hidden="true">
              ○
            </span>
            <Link href="/practice/ff1">Then a free 15-question sample — any track</Link>
          </li>
        </ul>
        <p className="cite" style={{ marginTop: 10 }}>
          Members get the full Mission composed for them every day: the daily question, a drill
          in their weakest Tool Roll domain, and their flashcards that are due — one card, one
          tap, about 10 minutes.
        </p>
        <p style={{ marginTop: 12 }}>
          <Link className="btn" href="/signup">
            Join free — get your Mission
          </Link>
        </p>
      </div>
    );
  }

  return (
    <TodaysMission
      attempts={attempts}
      examDate={profile?.examDate ?? null}
      plus={isPlus(entitlements)}
    />
  );
}
