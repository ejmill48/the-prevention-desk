import Link from "next/link";

import { CERTS } from "@/lib/certs";
import { money, productBySlug } from "@/lib/products";
import { SAMPLE_REPORTS } from "@/lib/sampleReports";
import type { CertSlug } from "@/lib/types";

/**
 * The published sample Tool Roll report (Proof Plan, Build B): a real
 * report from a real recorded run of the free sample, labeled on the
 * artifact itself so a screenshot carries its honesty with it. Renders
 * nothing for certs without a recorded run (see lib/sampleReports.ts).
 */
export default function SampleReport({
  cert,
  priced = true,
}: {
  cert: CertSlug;
  /** Whether the CTA may state the guide's price. The cert faces are
   *  transaction surfaces and print it (the default — every existing
   *  render is unchanged). The /products index carries no price
   *  figures of its own (Pricing Simplification C-1, Form A, Oct 28,
   *  2026), so it passes priced={false} and the CTA doors by name. */
  priced?: boolean;
}) {
  const report = SAMPLE_REPORTS[cert];
  if (!report) return null;

  const guide = productBySlug(`${cert}-guide`);
  const strongest = report.domains.find((d) => d.domain === report.strongest);

  return (
    <figure
      style={{ gridColumn: "1 / -1", margin: 0 }}
      aria-label={`Sample Tool Roll report for ${CERTS[cert].name} — a sample report from a real run of the free 15-question diagnostic`}
    >
      <div className="card" style={{ border: "2px dashed var(--amber)" }}>
        <span className="status">SAMPLE REPORT</span>
        <h3 style={{ marginTop: 8 }}>📊 Your Tool Roll — diagnostic report</h3>
        <p className="cite">Report for: Sample candidate (sample run, {report.runDate})</p>
        <p>
          <b>
            Sample complete: {report.score} of {report.total}.
          </b>{" "}
          {report.verdictSentence}
        </p>
        <p className="cite">A 15-question sample diagnostic — a snapshot, not a prediction.</p>
        <div className="domain-bars">
          {report.domains.map((d) => {
            const pct = Math.round((d.correct / d.total) * 100);
            return (
              <div key={d.domain} className="domain-row">
                <span className="domain-name">{d.domain}</span>
                <span className="domain-track" aria-hidden="true">
                  <span className="domain-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="domain-pct">
                  {d.correct}/{d.total} · {pct}%
                </span>
              </div>
            );
          })}
        </div>
        {strongest && (
          <p>
            Strongest domain: <b>{strongest.domain}</b> ({strongest.correct} / {strongest.total})
          </p>
        )}
        <p>
          Weakest domain: <b>{report.weakest}</b> — that is where the next study hour goes.
        </p>
        {guide && (
          <p style={{ marginTop: 12 }}>
            <Link className="btn" href={`/cert/${cert}`}>
              Fix {report.weakest}: get the {CERTS[cert].name} Study Guide
              {priced && <> — {money(guide.price)}</>}
            </Link>
          </p>
        )}
      </div>
      <figcaption className="cite" style={{ marginTop: 8 }}>
        A sample Tool Roll report from a real run of the free 15-question diagnostic. Take the
        sample and your report is built from your answers.
      </figcaption>
    </figure>
  );
}
