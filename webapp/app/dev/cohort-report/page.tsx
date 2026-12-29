import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { devRoutesEnabled } from "@/lib/devroutes";
import { getCohortAggregateFeed } from "@/lib/cohort-aggregate.server";
import CohortAggregateReport from "@/components/CohortAggregateReport";

/**
 * Cohort Aggregate Report — INTERNAL preview (Sponsor Continuation
 * §5.1 build, Oct 26, 2026). Verified state it answers: the cohort
 * aggregate report is spec §8.1 / Stage 2 scope and was UNBUILT —
 * the Pilot Packet §1 aggregate promise had no surface behind it.
 * This page is the minimum honest aggregate form (aggregate-only;
 * computation in lib/cohort-aggregate.ts), built to carry the §5.1
 * sponsor continuation line and to be SHOWN TO ERIC at his copy
 * pass. It is not a sponsor surface: no member- or sponsor-facing
 * surface links here, it carries noindex, and its fence is the
 * dev-routes posture — the proxy 404s /dev/* unless PD_DEV_ROUTES=1
 * (local dev + audit rigs only; never a deployment), and the gate
 * child below refuses again in-page. A sponsor-facing surface —
 * with a cohort roster, sponsor authorization, and the Stage 2
 * workspace — is pilot-activation work, named in the build record,
 * and NOT built here.
 */
export const metadata: Metadata = {
  title: "Cohort Aggregate Report — Internal — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function CohortReportInternalPage() {
  return (
    <section>
      <p className="qotd-domain">Internal · Not for publication</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>
        Cohort Aggregate Report — machinery preview
      </h1>
      <p className="lede">
        The aggregate picture the Pilot Packet promises a sponsor — computed
        from stored candidate profiles, aggregate-only: no candidate row, name,
        or individual figure exists anywhere in this render. Figures standing
        on fewer than 10 completers are suppressed. The sponsor continuation
        block, when its copy gate is open, closes the report below the
        complete aggregate results.
      </p>
      <Suspense fallback={<p role="status" className="muted">Reading stored sessions…</p>}>
        <CohortGate />
      </Suspense>
    </section>
  );
}

async function CohortGate() {
  await connection();
  if (!devRoutesEnabled()) notFound();
  const feed = await getCohortAggregateFeed();

  if (feed.kind === "no-production-feed") {
    return (
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>No production aggregate feed exists</h3>
        <p style={{ marginBottom: 0 }}>
          This server is configured for the production store, and no
          cohort-scoped, sponsor-authorized read has been designed or built —
          the aggregate machinery is proven on the dev face only. This page
          renders no cohort here rather than fabricate one.
        </p>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16 }}>
      <CohortAggregateReport aggregate={feed.aggregate} />
    </div>
  );
}
