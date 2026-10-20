"use client";

import { SHOT_LABELS, type Shot } from "@/lib/missdeck";

/**
 * Call Your Shot (Gold W2, Oct 19, 2026) — the one-tap mark: after
 * the student picks an answer and before any reveal of that item,
 * they commit Sure / Think so / Guessing. One tap exactly, targets
 * ≥42px (.shotbtn). The hosting flow renders this only while a pick
 * is waiting on its mark, and its reveal is gated on the mark. The
 * mark is the student's own words — no explanation of any use made
 * of it prints here or anywhere.
 */
export default function ShotControl({ onShot }: { onShot: (shot: Shot) => void }) {
  return (
    <div className="shotrow" role="group" aria-label="How sure are you?">
      <span className="shotq">How sure are you?</span>
      {(Object.keys(SHOT_LABELS) as Shot[]).map((v) => (
        <button key={v} type="button" className="shotbtn" data-shot={v} onClick={() => onShot(v)}>
          {SHOT_LABELS[v]}
        </button>
      ))}
    </div>
  );
}
