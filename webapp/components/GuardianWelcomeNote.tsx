"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { CertSlug } from "@/lib/types";

/** Nov 1, 2026, local — the first moment the past-tense state is true. */
const CLOSE_THRESHOLD = new Date(2026, 10, 1).getTime();

function readClosed(): boolean {
  return Date.now() >= CLOSE_THRESHOLD;
}

/**
 * The clock is an external store, read via useSyncExternalStore (the
 * QotdWidget shape): the server snapshot is the pre-close state so the
 * prerendered page is true on the day it ships, and the subscription
 * fires once at the threshold so a page left open across midnight
 * Oct 31 → Nov 1 swaps itself.
 */
function subscribeClosed(onChange: () => void): () => void {
  const ms = CLOSE_THRESHOLD - Date.now();
  if (ms <= 0) return () => {};
  const t = setTimeout(onChange, ms);
  return () => clearTimeout(t);
}

/**
 * COMP2-5 orphan welcome, market half (Next Cycle rank 7): a factual note
 * on the EMT desk for students whose prep product closed mid-cycle.
 * Guardian Test Prep closes Oct 31, 2026 (verified Oct 17, 2026 on their
 * own homepage — hidden_files/Guardian Test Prep Status Check). Facts
 * only, no disparagement, no outcome claims, no affiliation — the Desk
 * is a different company and nothing migrates. The note carries BOTH
 * date states: the pre-close text is the prerendered default (true
 * through Oct 31, 2026) and the client swaps in the past-tense state
 * from Nov 1, 2026 local, so the copy never goes false on the calendar.
 * Text mirrors the static emt.html note (gen_certs.py GUARDIAN_NOTE).
 * Wording is a public claim about a named competitor's closure — Eric's
 * exact-wording approval gates publish (standing claims gate).
 * Renders only for the emt desk.
 */
/**
 * QA Fork 2 (Oct 26, 2026, seat settlement B by delegation — banner up
 * top, full text lower): the EMT desk OPENS with this banner — the
 * closure fact in the note's own ruled sentences, on the same dual
 * date states — while the complete note keeps its place lower on the
 * desk. Nothing of the note is cut; the banner carries the fact to
 * the first screen and doors down to the full text.
 */
export function GuardianWelcomeBanner({ cert }: { cert: CertSlug }) {
  const closed = useSyncExternalStore(subscribeClosed, readClosed, () => false);
  if (cert !== "emt") return null;
  return (
    <div
      className="card"
      style={{ borderLeft: "6px solid var(--c-emt)", marginTop: 16, marginBottom: 16 }}
    >
      <span className="badge">FOR GUARDIAN TEST PREP STUDENTS</span>
      <h2 className="card-heading" style={{ marginTop: 8 }}>
        🚑{" "}
        {closed
          ? "Your prep closed. This desk is open."
          : "Your prep is closing. This desk is open."}
      </h2>
      <p>
        {closed ? (
          <>
            Guardian Test Prep closed for good on <b>October 31, 2026</b>. It announced the
            closing ahead of time, and stopped billing its monthly subscribers back on
            September 30.
          </>
        ) : (
          <>
            Guardian Test Prep has announced it is closing: its site closes for good on{" "}
            <b>October 31, 2026</b>, and it stopped billing its monthly subscribers back on
            September 30.
          </>
        )}{" "}
        <Link href="#guardian-note">Read the full note below ↓</Link>
      </p>
    </div>
  );
}

export default function GuardianWelcomeNote({ cert }: { cert: CertSlug }) {
  const closed = useSyncExternalStore(subscribeClosed, readClosed, () => false);
  if (cert !== "emt") return null;
  return (
    <div
      id="guardian-note" tabIndex={-1}
      className="card"
      style={{ borderLeft: "6px solid var(--c-emt)", marginTop: 16, marginBottom: 16 }}
    >
      <span className="badge">FOR GUARDIAN TEST PREP STUDENTS</span>
      <h3 style={{ marginTop: 8 }}>
        🚑{" "}
        {closed
          ? "Your prep closed. This desk is open."
          : "Your prep is closing. This desk is open."}
      </h3>
      <p>
        {closed ? (
          <>
            Guardian Test Prep closed for good on <b>October 31, 2026</b>. It announced the
            closing ahead of time, and stopped billing its monthly subscribers back on
            September 30. If you were prepping there, you lost your prep home mid-cycle
            through no fault of your own — and your exam date did not move just because your
            prep did.
          </>
        ) : (
          <>
            Guardian Test Prep has announced it is closing: its site closes for good on{" "}
            <b>October 31, 2026</b>, and it stopped billing its monthly subscribers back on
            September 30. If you were prepping there, you are mid-cycle through no fault of
            your own — and your exam date does not move just because your prep did.
          </>
        )}
      </p>
      <p>
        Credit where it is due: they announced the closing early, stopped charging first, and
        told their students there was nothing they needed to do. That is how a closing should
        be run — and it is the standard we have written down for ourselves, if this desk ever
        has to close anything.
      </p>
      <p>
        <b>And if you paid ahead:</b> If you hold an annual or lifetime plan, this part is
        harder, and we won&apos;t dress it up. Guardian&apos;s announcement says you
        won&apos;t be charged again and that they&apos;ll reach out by email — but it offers
        no refund and no way to move what you paid for, and we can&apos;t recover it for you.
        What we can hand you is a free restart: the sample and Tool Roll below, and a free
        account to keep them in — no card, starting today.
      </p>
      <p>
        <b>The honest part:</b> The Prevention Desk is a different company. We are not
        affiliated with Guardian Test Prep, and nothing about your account there moves here —
        we cannot see it, import it, or recover it, and we never hold their data. What is
        yours stays yours: your own notes, and the hours you have already put in, still count.
        Only the room changed.
      </p>
      <p>
        Start again free, today. The{" "}
        <Link href="/practice/emt">15-question EMT sample</Link> is this desk&apos;s
        diagnostic — play it and you get a Tool Roll report: your score by domain and your
        weakest domain, named plainly. <Link href="/signup">Create a free account</Link> (no
        card) and your report saves to your library, alongside the member games, flashcards,
        and the miss deck that brings your misses back until you own them. And if you want a
        say in what gets built here,{" "}
        <Link href="/reviews">the First Reader Program</Link> puts new packs
        in front of working candidates before launch — their straight feedback, good or bad,
        becomes the first review, published labeled and with permission.
      </p>
      <p style={{ color: "var(--slate)", fontSize: 13, marginTop: 8 }}>
        Facts taken from Guardian Test Prep&apos;s own closing announcement, checked Oct 18,
        2026. The Prevention Desk is not affiliated with Guardian Test Prep.
      </p>
    </div>
  );
}
