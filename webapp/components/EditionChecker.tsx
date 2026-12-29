"use client";

import { useState } from "react";
import Link from "next/link";
import { CHECKER_EXAMS, claimById, type SourceClaim } from "@/lib/source-facts";

/**
 * #35 — "Is this edition current?" (Idea Run #35, Oct 26, 2026).
 * The visitor picks an exam; the panel prints only feed claims
 * (lib/source-facts.ts): the governing edition from the exam body's
 * own surface, any named product the seller's own page keys a cycle
 * behind, and the Desk's own keying. Every claim prints with its
 * source and the date this build verified it. No price, no pass
 * claim, no characterization of any seller — facts with sources,
 * and the reader does the judging.
 */
function ClaimBlock({ claim }: { claim: SourceClaim }) {
  return (
    <div style={{ marginTop: 10 }}>
      <p style={{ maxWidth: 680, margin: 0 }}>{claim.claim}</p>
      <p className="fine" style={{ marginTop: 4 }}>
        Source:{" "}
        {claim.sourceUrl.startsWith("http") ? (
          <a href={claim.sourceUrl} target="_blank" rel="noopener noreferrer">
            {claim.sourceName}
            <span className="sr-only">(opens in new tab)</span>
          </a>
        ) : (
          claim.sourceName
        )}{" "}
        · source dated {claim.sourceDate} · verified {claim.verifiedDate}
      </p>
    </div>
  );
}

export default function EditionChecker() {
  const [picked, setPicked] = useState<string>(CHECKER_EXAMS[0].id);
  const exam = CHECKER_EXAMS.find((e) => e.id === picked) ?? CHECKER_EXAMS[0];

  return (
    <>
      <div className="opts" role="group" aria-label="Pick your exam">
        {CHECKER_EXAMS.map((e) => (
          <button
            key={e.id}
            type="button"
            className={`optbtn${e.id === picked ? " picked" : ""}`}
            aria-pressed={e.id === picked}
            onClick={() => setPicked(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      <article className="card" style={{ marginTop: 18 }} aria-live="polite">
        <span className="status">What the exam keys to</span>
        {/* Panel cure (Oct 26, 2026): each governing claim carries a
            bold lead label — the claim's own subject from the feed —
            in the same register as the product leads in the "behind"
            block below, so the flagship answers read as labeled items
            at a glance. Presentation only: the claim text itself is
            the feed's, byte for byte, and nothing is reordered. */}
        {exam.governing.map((id) => {
          const c = claimById(id);
          return (
            <div key={id}>
              <p style={{ maxWidth: 680, margin: "10px 0 0" }}>
                <b>{c.subject}</b>
              </p>
              <ClaimBlock claim={c} />
            </div>
          );
        })}

        <h2 className="sub-heading" style={{ marginTop: 22 }}>A cycle behind — named, dated, sourced</h2>
        {exam.behind.length === 0 ? (
          <p style={{ maxWidth: 680, marginTop: 8 }}>
            No named product in this checker&apos;s dated feed sits a cycle behind this
            exam. If a seller&apos;s material does not state the edition it keys to,
            that is the first question to ask them.
          </p>
        ) : (
          exam.behind.map(({ claimId, product }) => (
            <div key={claimId}>
              <p style={{ maxWidth: 680, margin: "10px 0 0" }}>
                <b>{product}</b>
              </p>
              <ClaimBlock claim={claimById(claimId)} />
            </div>
          ))
        )}

        <h2 className="sub-heading" style={{ marginTop: 22 }}>This Desk, on the same exam</h2>
        {exam.desk.map((id) => (
          <ClaimBlock key={id} claim={claimById(id)} />
        ))}
        <p style={{ marginTop: 14 }}>
          <Link className="doorlink" href={exam.deskHref}>
            Go to this exam&apos;s desk →
          </Link>
        </p>
      </article>
    </>
  );
}
