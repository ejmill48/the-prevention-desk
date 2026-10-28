"use client";

/**
 * The closing block of the Day 14 delta report — the In-Track
 * Continuation Pitch (design of record:
 * IN-TRACK-CONTINUATION-PITCH-2026-10-26.md, passed as filed).
 * Rendered by DiagnosticReport AFTER the complete results — Form A,
 * Form B, and the delta card all print above this block, unchanged;
 * this component only appends. Keyed by lib/continuation-pitch.ts
 * to the candidate's own Form B diagnosis; renders nothing when no
 * variant is keyed (a mixed diagnosis). The pace variant's PLUS
 * term is fitted to the member's own profile exam date where they
 * have set one (keying rule, Oct 26, 2026).
 */
import Link from "next/link";
import type { FixPacket, PaceProfile } from "@/lib/diagnostic";
import { useAuth } from "@/lib/auth";
import { activeEntitlements, isPlus } from "@/lib/entitlements";
import {
  FOUNDING_LINE,
  PITCH_CLOSING,
  PITCH_HEADING,
  PITCH_OPENER,
  continuationPitchFor,
  pitchSuppressed,
} from "@/lib/continuation-pitch";

export default function ContinuationPitch({
  formB,
}: {
  formB: { profile: PaceProfile; fix: FixPacket };
}) {
  const { profile, entitlements } = useAuth();
  const pitch = continuationPitchFor(formB, { examDate: profile?.examDate ?? null });
  if (!pitch) return null;
  // One-ask discipline: never re-pitch goods the member already owns.
  const activeSlugs = new Set(activeEntitlements(entitlements).map((e) => e.productSlug));
  if (pitchSuppressed(pitch, activeSlugs, isPlus(entitlements))) return null;
  return (
    <div className="card continuation-pitch">
      <p>
        <strong>{PITCH_OPENER}</strong>
      </p>
      <h3>{PITCH_HEADING}</h3>
      <p>{pitch.bottleneckLine}</p>
      <p>{pitch.body}</p>
      {pitch.termFit ? <p>{pitch.termFit.line}</p> : null}
      <p>
        {pitch.priceLine}
        <br />
        {FOUNDING_LINE}
      </p>
      <p>
        <Link href={pitch.linkHref}>{pitch.linkLabel} →</Link>
      </p>
      <p>{PITCH_CLOSING}</p>
    </div>
  );
}
