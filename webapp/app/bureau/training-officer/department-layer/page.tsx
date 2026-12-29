import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import BureauNamedRowView from "@/components/BureauNamedRowView";
import { getServerAccess } from "@/lib/entitlements.server";
import { officerDashboardReads, type OfficerDashboardEntry } from "@/lib/bureau.server";
import type { BureauPeriod } from "@/lib/bureau";

export const metadata: Metadata = {
  title: "Training Division — Department Layer — Officer Dashboard — The Prevention Desk",
  description:
    "The training officer's cohort read: the signed six fields per consenting member, cohort counts and pace at every tier, and the honest below-threshold states.",
  // An officer's own console — noindex by class, like every account surface.
  robots: { index: false, follow: false },
};

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the officer dashboard,
 * the console's first rendered surface. It renders seamCohortRead
 * per officer grant (officerDashboardReads) — the threshold gate,
 * the consent join, and the pause check all ran inside the seam
 * before anything here renders; this page can only lay out what
 * the seam returned:
 *   · counts at every tier (the facts the buyer already holds);
 *   · at the aggregates tier, cohort pace in Desk Check's own
 *     wording and the honest domain-gated state (Scope §6.2);
 *   · at the named tier, the signed SIX fields per consent-joined
 *     member, in D4 order (actionable rows first) — rendered by the
 *     same component the member mirror renders;
 *   · below threshold, the honest output IS the surface (§6.2):
 *     counts plus the reason, in words — never a suppressed number.
 * Roles: the training officer holds the named read; chief /
 * instructor / desk_admin arrive counts-only BY CONSTRUCTION (the
 * seam's role projection — their read contains no member rows).
 * FIELD_LIST discipline: fieldlist_v2's six fields only — no
 * readiness %, no sim scores, no v3 datum (the F-1 flip is a
 * Stage 6 re-consent event). Surface wording is structural draft
 * under Build Plan D-6; the ruling print is Eric's pass.
 * READINESS HOLD: this surface is machinery under the hold — it
 * renders for granted officers of record; nothing here sells.
 * CONFORM (Oct 28, 2026 — Base Batch 3, the department-layer
 * re-home): this face is a face of the Training Division's
 * department layer — the department build re-homed under the tab
 * by the seat's ruling (Oct 28, 2026, 12:43 EDT), with the account
 * holder as the lead for the class. Its framing names that home;
 * its machinery, gating, and data stand exactly as built.
 * Departments remains the pitch surface; this face does not pitch.
 */

const DAY_MS = 86_400_000;

function periods(): { period: BureauPeriod; comparison: BureauPeriod } {
  const now = Date.now();
  const iso = (t: number) => new Date(t).toISOString();
  return {
    period: { start: iso(now - 30 * DAY_MS), end: iso(now) },
    comparison: { start: iso(now - 60 * DAY_MS), end: iso(now - 30 * DAY_MS) },
  };
}

/**
 * PHASE 3 RE-POINT (Oct 30, 2026 — Master Directive Phase 3, §11
 * residue): this face's route moved from /bureau to
 * /bureau/training-officer/department-layer — the Q-OD-7 re-home
 * executed as a route move: the Department Layer is this family's
 * home on the Training Division tab face, and the old path
 * resolves by permanent redirect (next.config.ts), never a dead
 * 404. The face itself is unchanged apart from this note and its
 * family cross-links; the Oct 28 Base Batch 3 framing above
 * stands unrewritten.
 */
export default function BureauDashboardPage() {
  return (
    <section>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/bureau/training-officer">Training Division</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Officer Dashboard</span></li>
        </ol>
      </nav>
      <p className="eyebrow">Training Division — Department Layer</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎛️ Officer Dashboard</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        Your cohort, read the way the consent allows: counts for every department, pace for
        cohorts big enough to carry it, and the six agreed fields — name and title, activation,
        measured runs, last active, Desk Check standing, weakest domain — for members who
        accepted named reporting.
      </p>
      <Suspense fallback={<p className="lede">Hold on — reading your cohorts…</p>}>
        <DashboardGate />
      </Suspense>
      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/bureau/training-officer">
          Back to Training Division →
        </Link>{" "}
        <Link className="btn alt" href="/bureau/training-officer/department-layer/sessions">
          Drill Sessions →
        </Link>
      </p>
    </section>
  );
}

async function DashboardGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Officers only — the dashboard reads your officer grant, not just your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const { period, comparison } = periods();
  const entries = await officerDashboardReads(access.user, period, comparison);
  if (entries.length === 0) {
    return (
      <div className="locknote" data-testid="bureau-no-grants">
        No officer grant stands for your account. The dashboard opens for a department&apos;s
        training officer, chief, instructor, or the Desk&apos;s support role — granted by the
        Desk when a department&apos;s Bureau seats are provisioned.
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 28 }}>
      <p style={{ margin: 0 }}>
        Period: the last 30 days, against the 30 before.{" "}
        <Link href="/bureau/training-officer/department-layer/sessions">Drill sessions</Link> ·{" "}
        <Link href="/bureau/training-officer/department-layer/content">Department content</Link> ·{" "}
        <Link href="/bureau/training-officer/department-layer/mirror">My member mirror</Link> ·{" "}
        <Link href="/bureau/training-officer">Training Division</Link>
      </p>
      {entries.map((entry) => (
        <DashboardEntry key={entry.orgId} entry={entry} />
      ))}
    </div>
  );
}

function DashboardEntry({ entry }: { entry: OfficerDashboardEntry }) {
  const { read } = entry;
  const gates = new Set(read.gatesFired.map((g) => g.gate));
  return (
    <article data-testid="bureau-org" style={{ display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0 }}>
        {entry.orgName} <small>({entry.role.replace(/_/g, " ")})</small>
      </h2>

      <div data-testid="bureau-counts" style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
        <span>Seats purchased: {read.counts.seatsPurchased}</span>
        <span>Assigned: {read.counts.seatsAssigned}</span>
        <span>Activated: {read.counts.seatsActivated}</span>
      </div>

      {read.tier === "counts_only" && (
        <p data-testid="bureau-honest-state" style={{ margin: 0 }}>
          {gates.has("pause_counts_only")
            ? "Named reporting is paused for this department while a consent incident is reviewed. Counts only until the review closes."
            : gates.has("threshold_n_lt_5")
              ? "Cohort too small for a cohort read — fewer than five activated members. Here are the counts you already hold; run a measured diagnostic round and re-read as the cohort grows."
              : "Your role reads counts only — named rows sit with the training officer. These are the counts your department already holds from its purchase."}
        </p>
      )}

      {read.aggregates && (
        <div data-testid="bureau-aggregates" style={{ display: "grid", gap: 6 }}>
          <span>Activated members in period: {read.aggregates.members}</span>
          <span>Measured runs: {read.aggregates.measuredRuns}</span>
          {Object.entries(read.aggregates.paceDistribution).map(([verdict, count]) => (
            <span key={verdict}>
              Desk Check — {verdict}: {count}
            </span>
          ))}
          <span>
            {read.aggregates.deltaMeasuredRuns === null
              ? "Change since last period: not shown — levels only while the roster is settling."
              : `Change since last period: ${read.aggregates.deltaMeasuredRuns >= 0 ? "+" : ""}${read.aggregates.deltaMeasuredRuns} measured runs.`}
          </span>
          {read.tier === "aggregates" && (
            <span data-testid="bureau-honest-state">
              Cohort too small for a domain read — domain reads open at ten measured members.
              The member-level picture above is the one you already hold under the whitelist.
            </span>
          )}
        </div>
      )}

      {read.rows && (
        <div data-testid="bureau-rows" style={{ display: "grid", gap: 10 }}>
          {read.rows.map((row, i) => (
            <BureauNamedRowView key={`${row.memberName}-${i}`} row={row} />
          ))}
        </div>
      )}

      {read.domainCells && read.domainCells.length > 0 && (
        <div data-testid="bureau-domains" style={{ display: "grid", gap: 4 }}>
          <strong>Domains by members measuring in them</strong>
          {read.domainCells.map((cell) => (
            <span key={cell.domain}>
              {cell.domain}: {cell.members} members
            </span>
          ))}
        </div>
      )}

      {entry.formations.length > 0 && (
        <div data-testid="bureau-formations" style={{ display: "grid", gap: 4 }}>
          <strong>Assignment state</strong>
          {entry.formations.map((f) => (
            <span key={f.orderRef}>
              Order {f.orderRef}: {f.seatCount} seats
              {f.nodes.map((n) => (
                <span key={`${n.stationId ?? ""}|${n.crewId ?? ""}`}>
                  {" · "}
                  {n.stationName ?? "No station"} / {n.crewName ?? "No crew"}: {n.counts.activated}{" "}
                  activated, {n.counts.assignedUnactivated} assigned, {n.counts.unassigned}{" "}
                  unassigned
                </span>
              ))}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
