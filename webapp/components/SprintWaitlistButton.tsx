"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useHydrated } from "@/lib/use-hydrated";

/**
 * The Sprint Challenge card's button (L6A-F-08 cure): joining the
 * waitlist RECORDS Sprint interest — it never just routes.
 *
 * - Signed out: a door to signup with the Sprint interest attached
 *   (/signup?interest=sprint), where the form pre-checks the Sprint
 *   Challenge box and the token lands in the account's interest
 *   record the moment the account is created.
 * - Signed in: reads the recorded state from
 *   /api/member/sprint-interest and POSTs the join there; the button
 *   only shows "on the waitlist" after the server confirms the write.
 */
export default function SprintWaitlistButton() {
  const { user, ready } = useAuth();
  const [joined, setJoined] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let live = true;
    fetch("/api/member/sprint-interest")
      .then((r) => (r.ok ? r.json() : { joined: false }))
      .then((d: { joined?: boolean }) => {
        if (live) setJoined(d.joined === true);
      })
      .catch(() => {
        if (live) setJoined(false);
      });
    return () => {
      live = false;
    };
  }, [user]);

  const hydrated = useHydrated();
  if (!hydrated || !ready) {
    return (
      <button className="gbtn" type="button" disabled>
        Join the Sprint waitlist
      </button>
    );
  }

  if (!user) {
    return (
      <Link className="gbtn" href="/signup?interest=sprint&next=%2Fproducts">
        Join the Sprint waitlist
      </Link>
    );
  }

  if (joined) {
    return (
      <>
        <button className="gbtn" type="button" disabled>
          ✓ You&apos;re on the Sprint waitlist
        </button>
        <p className="cite" style={{ marginTop: 8 }}>
          Your Sprint interest is recorded on your account.
        </p>
      </>
    );
  }

  return (
    <>
      <button
        className="gbtn"
        type="button"
        disabled={busy || joined === null}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            const r = await fetch("/api/member/sprint-interest", { method: "POST" });
            const d = (await r.json().catch(() => ({}))) as { joined?: boolean; error?: string };
            if (r.ok && d.joined) {
              setJoined(true);
            } else {
              setError(d.error ?? "We couldn't record your interest just now — please try again.");
            }
          } catch {
            setError("We couldn't record your interest just now — please try again.");
          } finally {
            setBusy(false);
          }
        }}
       aria-busy={busy}>
        {busy ? "Recording your interest…" : "Join the Sprint waitlist"}
      </button><span role="status" className="sr-only">{busy ? "Recording your interest…" : ""}</span>
      <p className={error ? "form-error" : undefined} role="alert" style={error ? { marginTop: 8 } : { margin: 0 }}>
        {error ?? ""}
      </p>
    </>
  );
}
