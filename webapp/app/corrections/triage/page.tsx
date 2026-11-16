import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import CorrectionTriage, {
  type ClosedView,
  type TriageHeadView,
} from "@/components/CorrectionTriage";
import { correctionCategoryLabel, correctionsDateLabel } from "@/lib/corrections";
import {
  correctionsTriageUser,
  listCorrectionsQueue,
} from "@/lib/corrections.server";

export const metadata: Metadata = {
  title: "Corrections Triage — The Prevention Desk",
  robots: { index: false, follow: false },
};

/**
 * CORRECTIONS TRIAGE — QA's ONE verification queue (Hour 87
 * D1/D2), owner-side. The gate-side home the estate's patterns
 * support: this path is NOT in GATE_PUBLIC_PATHS, so the film
 * gate admits only signed-in visitors, and the page admits only
 * the owner (the standing owner-comp identity,
 * lib/corrections.server.ts correctionsTriageUser) — everyone
 * else reads an honest refusal, and the verdict route
 * (/api/corrections/triage) re-checks the same identity.
 *
 * Reporter identity (member keys · emails) renders ONLY here —
 * seat build decision 1: identity is member-keyed inside triage
 * and never leaves it; the public Register's projection carries
 * no reporter field at all.
 *
 * While migration 0063 is unapplied the queue read is honestly
 * unavailable (the desk renders its unavailable state; nothing
 * pretends an empty queue).
 */
export default function CorrectionsTriagePage() {
  // Sync shell (the estate's runtime-data page shape): every
  // data access happens inside the Suspense child.
  return (
    <Suspense
      fallback={
        <section className="cnt">
          <p>Opening the queue…</p>
        </section>
      }
    >
      <TriageGate />
    </Suspense>
  );
}

async function TriageGate() {
  /* Request-time render: the owner seam reads the session
     cookie, and the queue is live state — never a snapshot. */
  await connection();
  const owner = await correctionsTriageUser();
  if (!owner) {
    return (
      <>
        <section className="cnt">
          <p className="qotd-domain">Owner side · Corrections</p>
          <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Corrections Triage</h1>
          <p className="lede" style={{ maxWidth: 680 }}>
            This desk is the owner&rsquo;s verification queue for content-error
            reports. It isn&rsquo;t a member surface — if you came to report an
            error, the door is{" "}
            <a className="doorlink" href="/corrections/report">
              Report a Content Error →
            </a>
          </p>
        </section>
      </>
    );
  }

  const queue = await listCorrectionsQueue();
  if (!queue) {
    return (
      <>
        <section className="cnt">
          <p className="qotd-domain">Owner side · Corrections</p>
          <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Corrections Triage</h1>
          <p className="lede" style={{ maxWidth: 680 }}>
            The report store isn&rsquo;t available yet — migration 0063 is staged,
            not applied, so the queue can&rsquo;t be read. Filings are being refused
            honestly at the door (nothing is recorded) until the store opens.
          </p>
        </section>
      </>
    );
  }

  const heads: TriageHeadView[] = queue.items.map((item) => ({
    id: item.head.id,
    itemRef: item.head.itemRef,
    categoryLabel: correctionCategoryLabel(item.head.category),
    sourceRef: item.head.sourceRef,
    note: item.head.note,
    blocksUse: item.head.blocksUse ?? null,
    createdLabel: correctionsDateLabel(item.head.createdAt),
    reporterKey: item.head.reporterKey,
    reporterEmail: item.head.reporterEmail,
    channel: item.head.channel,
    distinctMembers: item.distinctMembers,
    filings: item.filings.map((f) => ({
      id: f.id,
      reporterKey: f.reporterKey,
      reporterEmail: f.reporterEmail,
      channel: f.channel,
      sourceRef: f.sourceRef,
      note: f.note,
      blocksUse: f.blocksUse ?? null,
      createdLabel: correctionsDateLabel(f.createdAt),
    })),
  }));
  const recentlyClosed: ClosedView[] = queue.recentlyClosed.map((r) => ({
    id: r.id,
    itemRef: r.itemRef,
    categoryLabel: correctionCategoryLabel(r.category),
    disposition: r.disposition ?? r.closeReason ?? "closed",
    decidedLabel: r.decidedAt ? correctionsDateLabel(r.decidedAt) : null,
  }));

  return (
    <>
      <section className="cnt">
        <p className="qotd-domain">Owner side · Corrections</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>Corrections Triage</h1>
        <p className="lede" style={{ maxWidth: 760 }}>
          The one verification queue: integrity reports jump, key/explanation checks
          work first, and the signal is distinct members — never raw counts. A
          verdict records the disposition and sends the reporter ONE short
          close-the-loop note; a verified error&rsquo;s correction publishes, dated,
          in the Corrections Register.
        </p>
      </section>
      <section className="cnt" style={{ paddingTop: 0 }}>
        <CorrectionTriage heads={heads} recentlyClosed={recentlyClosed} />
      </section>
    </>
  );
}
