"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { MISS_STORE_KEY, dueCount, localDay, type MissStore } from "@/lib/missdeck";
import type { FallbackStep } from "@/lib/dailyboard-run";

/**
 * The Daily Board Run panel's device half (Three Features Web Scope
 * §1, Nov 1, 2026): the due-cards count + the next-step door.
 *
 * The due count can only live here: the Miss Deck pile is
 * device-local by the estate's design (lib/missdeck.ts —
 * pd_missdeck_v1, shared with the static site on this origin; there
 * is NO server-side due state and this panel invents none). The read
 * rides useSyncExternalStore over the raw store string — the
 * MissDeck component's own pattern — and is READ-ONLY: no migration
 * write, no review event, nothing recorded by rendering the Board.
 *
 * Until the client has actually read the device (pre-hydration), the
 * panel claims no count at all: the due line is absent and the
 * server-computed fallback step stands. After the read, rule 1 of
 * the next-step rule (lib/dailyboard-run.ts) applies: any card due
 * today outranks the fallback, and the door becomes the Miss Deck.
 * If the device store cannot be read, the line says so plainly and
 * the fallback stands — a count is never guessed.
 */

type DueView = { status: "ok"; count: number } | { status: "unreadable" };

const DUE_UNREAD: DueView = { status: "unreadable" };
let dueCache: { raw: string | null; view: DueView } | null = null;

function readDueView(): DueView {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(MISS_STORE_KEY);
  } catch {
    return DUE_UNREAD;
  }
  if (dueCache && dueCache.raw === raw) return dueCache.view;
  let view: DueView;
  if (!raw) {
    view = { status: "ok", count: 0 };
  } else {
    try {
      const store = JSON.parse(raw) as MissStore;
      view = { status: "ok", count: dueCount(store, localDay()) };
    } catch {
      view = DUE_UNREAD;
    }
  }
  dueCache = { raw, view };
  return view;
}

function subscribeDue(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener("pd-missdeck", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pd-missdeck", onChange);
  };
}

const subscribeNoop = () => () => {};

export default function RunDueStep({
  fallback,
  certNames,
  children,
}: {
  fallback: FallbackStep;
  certNames: Record<string, string>;
  /** The server-rendered recent-missed-sections block — composed
   *  between the due line and the next-step door so the panel reads
   *  in the scope's order: due cards, missed sections, next step. */
  children?: React.ReactNode;
}) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const due = useSyncExternalStore(subscribeDue, readDueView, () => DUE_UNREAD);

  const dueWins = mounted && due.status === "ok" && due.count > 0;

  return (
    <>
      {mounted && (
        <p style={{ marginTop: 10 }}>
          {due.status === "unreadable" ? (
            <>
              📚 <b>Due at the Desk:</b> your pile lives on this device —{" "}
              <Link href="/flashcards">open the Miss Deck</Link> to read it.
            </>
          ) : due.count > 0 ? (
            <>
              📚 <b>Due at the Desk:</b> {due.count} {due.count === 1 ? "card is" : "cards are"}{" "}
              due today on this device — every graded miss you file comes back on its schedule.
            </>
          ) : (
            <>
              📚 <b>Due at the Desk:</b> nothing due today on this device. The pile is clear.
            </>
          )}
        </p>
      )}
      {children}
      <p style={{ marginTop: 10 }}>
        <b>Your next step:</b>{" "}
        {dueWins ? (
          <>
            the due pile outranks everything — spaced reps land hardest on their day.{" "}
            <Link className="btn" href="/flashcards">
              Clear the due pile →
            </Link>
          </>
        ) : fallback.kind === "section" ? (
          <>
            drill your weakest recent section — {fallback.domain} (
            {certNames[fallback.cert] ?? fallback.cert}) at {fallback.pct}% across your recent
            runs.{" "}
            <Link className="btn" href={fallback.href}>
              Drill {certNames[fallback.cert] ?? fallback.cert} →
            </Link>
          </>
        ) : (
          <>
            start with the day&apos;s track — today&apos;s question came from the{" "}
            {certNames[fallback.cert] ?? fallback.cert} bank.{" "}
            <Link className="btn" href={fallback.href}>
              Open the {certNames[fallback.cert] ?? fallback.cert} desk →
            </Link>
          </>
        )}
      </p>
    </>
  );
}
