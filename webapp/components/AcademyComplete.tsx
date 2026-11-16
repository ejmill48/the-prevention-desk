"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * AcademyComplete — the lesson-only module's exit act
 * (Academy Seating Machinery build, Nov 12, 2026; the design
 * of record §4.2, room 5, D3).
 *
 * A module with no check (T-9 · T-11) completes at its
 * lesson's own exit: this button is that exit — one press
 * POSTs the completion act (POST /api/academy/complete) and
 * the module records complete on the member's Academy record
 * (a lesson-only row: no score, no band, no bank pin — no
 * check graded). The face prints "recorded" only on the
 * route's true return (the completeness rider's honesty
 * rule); a failed write says so and offers the press again.
 * On success the face refreshes, so the exit room and the
 * next module's door read from the record, not from this
 * component's local state.
 */
export default function AcademyComplete(props: {
  moduleId: string;
  moduleNumber: number;
}) {
  const { moduleId, moduleNumber } = props;
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "posting" | "recorded">("idle");
  const [error, setError] = useState<string | null>(null);

  async function complete() {
    setPhase("posting");
    setError(null);
    try {
      const res = await fetch("/api/academy/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId }),
      });
      const data = (await res.json().catch(() => null)) as
        | { recorded?: boolean; error?: string }
        | null;
      if (!res.ok || !data?.recorded) {
        throw new Error(data?.error ?? `The record act failed (${res.status})`);
      }
      setPhase("recorded");
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error && e.message
          ? e.message
          : "The completion did not record. Your Academy record does not show this module yet — try the exit again.",
      );
      setPhase("idle");
    }
  }

  if (phase === "recorded") {
    return (
      <p style={{ marginTop: 10, maxWidth: 680 }}>
        <b>Recorded.</b> Module T-{moduleNumber} stands complete on your Academy
        record — completed at the lesson&apos;s exit, as the module is authored.
      </p>
    );
  }

  return (
    <div>
      <p style={{ marginTop: 14 }}>
        <button
          type="button"
          className="btn"
          onClick={complete}
          disabled={phase === "posting"}
        >
          {phase === "posting"
            ? "Recording…"
            : `Record Module T-${moduleNumber} complete — the lesson's exit`}
        </button>
      </p>
      {error && (
        <p role="alert" style={{ marginTop: 10, maxWidth: 680 }}>
          {error}
        </p>
      )}
    </div>
  );
}
