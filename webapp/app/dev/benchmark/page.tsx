import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { devRoutesEnabled } from "@/lib/devroutes";
import { getBenchmarkReport } from "@/lib/lookup-benchmark.server";
import { CELL_FLOOR } from "@/lib/lookup-benchmark";

/**
 * Lookup Benchmark — INTERNAL surface (Idea Run #7, Oct 26, 2026).
 * This page exists to be SHOWN TO ERIC at his publication decision;
 * it is not a member surface: no member-facing surface links here,
 * it carries noindex, and its fence is the dev-routes posture — the
 * page answers only while PD_DEV_ROUTES=1 (local dev + audit rigs);
 * otherwise it 404s, whatever the site gate's state. Publication —
 * a member-facing benchmark on consented aggregates — is Eric's tap
 * and is NOT built: what it would require is named in the build
 * record (a ruled placement, a publication surface distinct from
 * this one, and his pass on the printed figures).
 */
export const metadata: Metadata = {
  title: "Lookup Benchmark — Internal — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function BenchmarkInternalPage() {
  return (
    <section>
      <p className="qotd-domain">Internal · Not for publication</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>Lookup Benchmark — machinery preview</h1>
      <p className="lede">
        Aggregate pace-by-domain from consented mini-check runs only. A cell
        prints only when at least {CELL_FLOOR} distinct consented runs stand
        behind it; below that floor it renders suppressed — no figure, no
        count, and no total anywhere on this page from which a suppressed
        figure could be derived.
      </p>
      <Suspense fallback={<p role="status" className="muted">Reading consented rows…</p>}>
        <BenchmarkGate />
      </Suspense>
    </section>
  );
}

async function BenchmarkGate() {
  await connection();
  if (!devRoutesEnabled()) notFound();
  const report = await getBenchmarkReport();

  if (report.state === "empty") {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>No consented runs yet</h3>
        <p style={{ marginBottom: 0 }}>
          The benchmark pool is empty: no mini-check visitor has opted in yet,
          so there is nothing to aggregate. Every cell below stands suppressed
          — that is the honest state, and no baseline has been seeded or
          borrowed to fill it.
        </p>
        <BenchmarkTable report={report} />
      </div>
    );
  }

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ marginTop: 0 }}>
        {report.state === "thin"
          ? "Thin sample — some cells still suppressed"
          : "All cells publishable at the machinery level"}
      </h3>
      <p>
        {report.state === "thin"
          ? "At least one domain still stands below the floor. Suppressed cells show no figure and no count."
          : "Every domain stands at or above the floor. Publication still waits on Eric's tap — this preview is not the publication."}
      </p>
      <BenchmarkTable report={report} />
    </div>
  );
}

function BenchmarkTable({
  report,
}: {
  report: Awaited<ReturnType<typeof getBenchmarkReport>>;
}) {
  return (
    <div style={{ overflowX: "auto", marginTop: 12 }} role="region" aria-label="Lookup Benchmark — machinery preview" tabIndex={0}>
    <table style={{ width: "100%", minWidth: 340, borderCollapse: "collapse" }}>
      <caption className="sr-only">Lookup Benchmark — machinery preview</caption>
      <thead>
        <tr>
          <th scope="col" style={{ textAlign: "left", padding: "6px 8px" }}>Domain</th>
          <th scope="col" style={{ textAlign: "left", padding: "6px 8px" }}>Runs</th>
          <th scope="col" style={{ textAlign: "left", padding: "6px 8px" }}>
            Median sec — correct
          </th>
          <th scope="col" style={{ textAlign: "left", padding: "6px 8px" }}>Accuracy</th>
        </tr>
      </thead>
      <tbody>
        {report.cells.map((cell) => (
          <tr key={cell.domain} style={{ borderTop: "1px solid #ddd" }}>
            <td style={{ padding: "6px 8px" }}>{cell.domain}</td>
            {cell.suppressed ? (
              <td style={{ padding: "6px 8px", overflowWrap: "anywhere" }} colSpan={3}>
                <em>Suppressed — fewer than {CELL_FLOOR} consented runs.</em>
              </td>
            ) : (
              <>
                <td style={{ padding: "6px 8px" }}>{cell.runs}</td>
                <td style={{ padding: "6px 8px" }}>
                  {cell.medianTimeCorrectSec ?? "—"}
                </td>
                <td style={{ padding: "6px 8px" }}>
                  {cell.accuracyPct != null ? `${cell.accuracyPct}%` : "—"}
                </td>
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}
