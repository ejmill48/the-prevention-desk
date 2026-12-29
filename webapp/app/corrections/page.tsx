import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { GATE_COOKIE } from "@/lib/gate";
import { Suspense } from "react";
import {
  CHALLENGE_LOG_ENTRIES,
  CHALLENGE_LOG_META,
  type ChallengeLogEntry,
} from "@/lib/corrections-log-data";
import { listCorrectionsRegister } from "@/lib/corrections.server";
import type { CorrectionsRegisterEntry } from "@/lib/corrections";

const FAMILY_DESCRIPTION =
  "Corrections — The Prevention Desk's published record of what was challenged, what was reported, and what changed: the Public Challenge Log (every decided challenge to a Desk question) and the Corrections Register (every decided content-error report, with its dated correction when an item was fixed).";

export const metadata: Metadata = {
  title: "Corrections — The Prevention Desk",
  alternates: { canonical: "/corrections" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/corrections",
    locale: "en_US",
    title: "Corrections — The Prevention Desk",
    description: FAMILY_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Corrections — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Corrections — The Prevention Desk",
    description: FAMILY_DESCRIPTION,
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Corrections — The Prevention Desk" }],
  },
  description: FAMILY_DESCRIPTION,
};

/**
 * CORRECTIONS — the family's face (naming conform, Nov 3, 2026:
 * the family's public name is "Corrections"). Two published
 * records stand here as named sibling sections, plus the intake
 * door:
 *
 *  1. THE PUBLIC CHALLENGE LOG — Proof-Artifact Wave 1, Artifact
 *     D (Oct 26, 2026). SOURCE OF RECORD: the Challenge Desk's
 *     CHALLENGE RECORD ONLY (ruling: Artifact D conflict, SIDE A
 *     — Eric's tap, Oct 26, 2026). Entries render from
 *     lib/corrections-log-data.ts, GENERATED from
 *     lib/challenge-record.json by
 *     scripts/corrections-log-generate.mjs — never hand-typed.
 *     Only DECIDED challenges publish, projected to the public
 *     tier; no challenger names or contacts exist in the
 *     projection. The record begins accumulating when the
 *     Challenge Desk opens at launch; until then the log renders
 *     its honest zero state.
 *
 *  2. THE CORRECTIONS REGISTER (Hour 87; built Nov 3, 2026, as
 *     the A1 slot decision's named second section) — every
 *     DECIDED content-error report from the intake (the public
 *     "Report a Content Error" face + the member review flag),
 *     projected through lib/corrections.ts's allowlist: the
 *     item, the category, the disposition, and — when an item
 *     was fixed — D8's visible dated "corrected" note. No
 *     reporter identity exists in the projection and none can
 *     appear here. Entries read from the report store
 *     (migration 0063; lib/corrections.server.ts) at request
 *     time; while the store is unapplied or empty, the Register
 *     renders its honest zero state.
 *
 * GATE CLASS: PUBLIC — this exact name stands in
 * GATE_PUBLIC_PATHS (lib/film.ts) under Eric's ruling via the
 * CEO seat, Nov 1, 2026. The intake face (/corrections/report)
 * joins it on its own adoption (Nov 3, 2026).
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

function RegisterBlock({ entry }: { entry: CorrectionsRegisterEntry }) {
  return (
    <article style={{ borderTop: "1px solid var(--line, #ddd)", padding: "16px 0" }}>
      <p className="qotd-domain" style={{ margin: 0 }}>
        Report · decided {entry.dateLabel} · {entry.categoryLabel}
      </p>
      <h3 style={{ margin: "6px 0 8px", fontSize: "1.05rem" }}>{entry.itemRef}</h3>
      <div style={{ maxWidth: 760 }}>
        {entry.disposition === "verified-error" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: Corrected — the report was verified, and the item was fixed.</strong>
            {entry.correctedLabel ? <> {entry.correctedLabel}.</> : null}
          </p>
        )}
        {entry.disposition === "verified-correct" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: Not sustained — checked against the source, the item stands as written.</strong>{" "}
            The reporter received the reasoning in one short note.
          </p>
        )}
        {entry.disposition === "duplicate" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: a duplicate of an earlier report on this item.</strong>{" "}
            It was folded into that check, whose decision governs.
          </p>
        )}
        {entry.disposition === "no-pinpoint" && (
          <p style={{ margin: "0 0 6px" }}>
            <strong>Outcome: Not sustained — closed on receipt.</strong> The report named no item and
            source a reviewer could check against; a report that names both is always
            welcome.
          </p>
        )}
      </div>
    </article>
  );
}

/* Pluralize through a number-typed helper (see the count note
   in the page body). */
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/**
 * THE CORRECTIONS REGISTER — the async child (the estate's
 * runtime-data page shape): the Register reads the report store
 * per request, so its entries reflect verdicts as they land,
 * never a build's snapshot. The rest of the family face is
 * static record and renders in the sync shell.
 */
async function RegisterSection() {
  await connection();
  (await cookies()).get(GATE_COOKIE); // B-0b (Nov 8, 2026): the gate-cookie read makes this response per-request — see the wrapper note in app/pricing/page.tsx
  const register = await listCorrectionsRegister();
  const registerCorrected: number = register.filter(
    (e) => e.disposition === "verified-error",
  ).length;
  return (
    <section style={{ paddingTop: 0 }}>
      <h2>Corrections Register</h2>
      <p style={{ maxWidth: 760 }}>
        Every content-error report — from the{" "}
        <Link className="doorlink" href="/corrections/report">
          Report a Content Error
        </Link>{" "}
        page or a member&rsquo;s flag on a review screen — is checked against the
        source the reporter named. The decision publishes here: the item, the kind
        of error reported, how the check came out, and, when the item was fixed,
        the dated correction. A report opens a check, never a change; no score is
        ever adjusted by a report.
      </p>
      <div style={{ maxWidth: 760 }}>
        {register.length === 0 ? (
          <>
            <p style={{ margin: "0 0 6px" }}>
              <strong>No reports have closed yet.</strong>
            </p>
            <p style={{ margin: "0 0 6px" }}>
              The Register publishes each report as its check completes, under
              the outcome of its check — Corrected, Clarified, or Not sustained:
              a duplicate folds into the earlier check on the same item, and a
              report naming no item and source closes on receipt. Nothing stands
              decided today, so the Register honestly holds nothing yet.
            </p>
          </>
        ) : (
          <p style={{ margin: "0 0 6px" }}>
            <strong>{register.length} report{plural(register.length, "", "s")} decided</strong>{" "}
            — {registerCorrected} corrected. Every decision below is
            the whole of its record; the reporter received one short note with the
            outcome.
          </p>
        )}
      </div>
      {register.length > 0 && (
        <>
          {register.map((entry) => (
            <RegisterBlock key={entry.id} entry={entry} />
          ))}
        </>
      )}
    </section>
  );
}

export default function CorrectionsPage() {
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
  return (
    <>
      <section>
        <p className="qotd-domain">The record · Corrections</p>
        <h1 style={{ fontSize: "2.4rem", margin: "8px 0 10px" }}>Corrections</h1>
        <p className="lede">
          What was challenged, what was reported, and what changed — published. Two
          records stand here: the <strong>Public Challenge Log</strong>, every decided
          challenge to a Desk question; and the <strong>Corrections Register</strong>,
          every decided content-error report. An entry is published when its decision
          lands; an entry, once published, is never erased, only answered by a later
          one. No challenger&rsquo;s or reporter&rsquo;s name ever appears.
        </p>
        <p style={{ maxWidth: 680 }}>
          The process behind both — free, unlimited challenges; a report opens a
          check, never a change — is the{" "}
          <Link className="doorlink" href="/corrections-policy">
            corrections policy →
          </Link>{" "}
          Found an error yourself?{" "}
          <Link className="doorlink" href="/corrections/report">
            Report a Content Error →
          </Link>
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Public Challenge Log</h2>
        <p style={{ maxWidth: 760 }}>
          When a question on this Desk is challenged, the decision is published here:
          the question, the outcome, whether the question was pulled from scoring while
          it was reviewed, and how many business days the decision took. This log is
          generated from the Desk&apos;s challenge record — the same record the
          Challenge Desk works from — so what you read here cannot quietly drift from
          what the record says.
        </p>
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
        {entries.length > 0 && (
          <>
            {entries.map((entry) => (
              <EntryBlock key={entry.id} entry={entry} />
            ))}
          </>
        )}
      </section>

      <Suspense
        fallback={
          <section style={{ paddingTop: 0 }}>
            <h2>Corrections Register</h2>
            <p role="status" style={{ maxWidth: 760 }}>Reading the Register…</p>
          </section>
        }
      >
        <RegisterSection />
      </Suspense>

      <section style={{ paddingTop: 0 }}>
        <p className="fine" style={{ margin: 0, maxWidth: 760 }}>
          The Challenge Log starts with the first decided challenge; the Register,
          with the first decided report — and every filing is answered either way.
          The policy that governs both is the{" "}
          <Link href="/corrections-policy">corrections policy</Link>; the Desk&apos;s
          full legal page, including the corrections section, is{" "}
          <Link href="/legal#corrections">Legal — Corrections</Link>.
        </p>
      </section>
    </>
  );
}
