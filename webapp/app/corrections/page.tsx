import type { Metadata } from "next";
import Link from "next/link";
import {
  CHALLENGE_LOG_ENTRIES,
  CHALLENGE_LOG_META,
  type ChallengeLogEntry,
} from "@/lib/corrections-log-data";

const LOG_DESCRIPTION =
  "Every decided challenge to a Desk question, published: the question, the outcome, whether it was pulled while it was reviewed, and how many business days the decision took. The log is generated from the Desk's challenge record — it cannot quietly drift from it.";

export const metadata: Metadata = {
  title: "Corrections Log — The Prevention Desk",
  alternates: { canonical: "/corrections" },
  openGraph: {
    title: "Corrections Log — The Prevention Desk",
    description: LOG_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Corrections Log — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corrections Log — The Prevention Desk",
    description: LOG_DESCRIPTION,
    images: ["/og-image.png"],
  },
  description: LOG_DESCRIPTION,
};

/**
 * Proof-Artifact Wave 1, Artifact D — the PUBLIC CORRECTIONS LOG
 * (Oct 26, 2026; re-pointed the same day by the Artifact D
 * Re-Point Cure). Spec of record: files/Challenge Desk and
 * Corrections Log - Surface Spec - 2026-10-24.md §1/§5/§6; policy
 * of record: files/Corrections Policy - ADOPTED - 2026-10-24.md.
 *
 * SOURCE OF RECORD — the Challenge Desk's CHALLENGE RECORD ONLY
 * (ruling: Artifact D conflict, SIDE A — Eric's tap, Oct 26,
 * 2026): challenges · outcomes · pulls · days-to-decision,
 * beginning at launch. The entries render from
 * lib/corrections-log-data.ts, GENERATED from
 * lib/challenge-record.json by
 * scripts/corrections-log-generate.mjs — never hand-typed
 * (scripts/corrections-log-harness.mjs re-derives the data from
 * the record and fails on drift). Only DECIDED challenges
 * publish, projected to the public tier: date · question ID ·
 * track · outcome · pulled · days to decision · what changed.
 * No challenger names or contacts exist in the projection and
 * none can appear here.
 *
 * The challenge record begins accumulating when the Challenge
 * Desk opens at launch; until then the log renders its honest
 * zero state below — the policy, the printed clocks, and no
 * entries, because there are none yet.
 *
 * GATE CLASS: staged estate behind the gate (NOT in
 * GATE_PUBLIC_PATHS). PUBLIC CLAIM surface — publishes at
 * gate-off on Eric's pass. The zero state is what publishes.
 */
function EntryBlock({ entry }: { entry: ChallengeLogEntry }) {
  return (
    <article style={{ borderTop: "1px solid var(--line, #ddd)", padding: "16px 0" }}>
      <p className="qotd-domain" style={{ margin: 0 }}>
        Challenge {entry.id} · decided {entry.dateLabel}
      </p>
      <h3 style={{ margin: "6px 0 8px", fontSize: "1.05rem" }}>
        Question {entry.itemId} — {entry.track}
      </h3>
      <div style={{ maxWidth: 760 }}>
        {entry.outcome === "corrected" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: the challenge was upheld — the question was corrected.</strong>{" "}
            {entry.whatChanged}
          </p>
        )}
        {entry.outcome === "retired" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: the challenge was upheld — the question was retired.</strong>{" "}
            {entry.whatChanged}
          </p>
        )}
        {entry.outcome === "stands" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: the question stands.</strong> The challenge was reviewed
            against the cited source and the question was not changed; the challenger
            received the citation and the reasoning, and re-challenge stays open with
            new evidence.
          </p>
        )}
        {entry.pulled && (
          <p style={{ margin: "0 0 6px" }}>
            The question was pulled from scoring while the challenge was open.
          </p>
        )}
        <p className="fine" style={{ margin: 0 }}>
          Filed {entry.filedDateLabel} · the decision took {entry.daysToDecision}{" "}
          business {entry.daysToDecision === 1 ? "day" : "days"} — measured against
          the published clock: decide within 10 business days.
        </p>
      </div>
    </article>
  );
}

export default function CorrectionsLogPage() {
  const entries = [...CHALLENGE_LOG_ENTRIES].reverse();
  const meta = CHALLENGE_LOG_META;
  /* The generated meta is an as-const literal object, so its
     counts carry literal types that change with the record (0
     today, N after launch). Widen them to number ONCE here —
     every comparison below is then an ordinary number
     comparison whatever state the record is in. (Two build
     type-check failures, one per state, proved that comparing
     the literal-typed counts directly breaks in one state or
     the other.) */
  const decidedCount: number = meta.decidedCount;
  const pulledCount: number = meta.pulledCount;
  const correctedCount: number = meta.correctedCount;
  const retiredCount: number = meta.retiredCount;
  const standsCount: number = meta.standsCount;
  /* Pluralize through a number-typed helper for the same reason. */
  const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
  return (
    <>
      <section>
        <p className="qotd-domain">The record · Corrections Log</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>Corrections log</h1>
        <p className="lede">
          When a question on this Desk is challenged, the decision is published here:
          the question, the outcome, whether the question was pulled from scoring while
          it was reviewed, and how many business days the decision took. This page is
          generated from the Desk&apos;s challenge record — the same record the
          Challenge Desk works from — so what you read here cannot quietly drift from
          what the record says. An entry is published when its decision lands; an entry,
          once published, is never erased, only answered by a later one. No
          challenger&apos;s name ever appears.
        </p>
        <p style={{ maxWidth: 680 }}>
          The process behind it — free, unlimited challenges; acknowledgment within 2
          business days; a challenged question pulled from scoring on first doubt; a
          decision within 10 business days — is the{" "}
          <Link className="doorlink" href="/corrections-policy">
            corrections policy →
          </Link>
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>The count, as it stands</h2>
        <div style={{ maxWidth: 760 }}>
          {decidedCount === 0 ? (
            <>
              <p style={{ margin: "0 0 6px" }}>
                <strong>No challenges yet — the Challenge Desk opens at launch.</strong>
              </p>
              <p style={{ margin: "0 0 6px" }}>
                The Desk has not launched, so the challenge record is empty today — this
                log publishes the record, and the record holds nothing yet. From launch
                day, every decided challenge appears on this page as it closes: its
                outcome, any question pulled, and the days the decision took. The
                published clocks those entries will be measured against: acknowledge
                within 2 business days, pull on first doubt, decide within 10 business
                days.
              </p>
            </>
          ) : (
            <p style={{ margin: "0 0 6px" }}>
              <strong>{decidedCount} challenge{plural(decidedCount, "", "s")} decided</strong>,
              dated {meta.firstDate} to {meta.lastDate} — {correctedCount}{" "}
              corrected · {retiredCount} retired · {standsCount} stood.{" "}
              {pulledCount} question{plural(pulledCount, " was", "s were")}{" "}
              pulled from scoring while its challenge was open. Every decision below
              prints the days it took, measured against the published clock: decide
              within 10 business days.
            </p>
          )}
        </div>
      </section>

      {entries.length > 0 && (
        <section style={{ paddingTop: 0 }}>
          <h2>The entries, newest first</h2>
          {entries.map((entry) => (
            <EntryBlock key={entry.id} entry={entry} />
          ))}
        </section>
      )}

      <section style={{ paddingTop: 0 }}>
        <p className="fine" style={{ margin: 0, maxWidth: 760 }}>
          This log starts with the first decided challenge — and every challenge is
          answered either way. Entries render from the Desk&apos;s challenge record
          (challenges · outcomes · pulls · days to decision, beginning at launch); the
          record is the source, this page its public face. The policy that governs
          challenges is the <Link href="/corrections-policy">corrections policy</Link>;
          the Desk&apos;s full legal page, including the corrections section, is{" "}
          <Link href="/legal#corrections">Legal — Corrections</Link>.
        </p>
      </section>
    </>
  );
}
