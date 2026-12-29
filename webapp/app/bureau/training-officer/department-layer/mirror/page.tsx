import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import BureauNamedRowView from "@/components/BureauNamedRowView";
import { getServerAccess } from "@/lib/entitlements.server";
import { memberMirrorOverview, type MemberMirrorEntry } from "@/lib/bureau.server";
import type { BureauPeriod } from "@/lib/bureau";

export const metadata: Metadata = {
  title: "Training Division — Department Layer — My Mirror — The Prevention Desk",
  description:
    "What your training officer sees about you under the Bureau consent: the same six fields, the same row — and a plain statement of your visibility state.",
  robots: { index: false, follow: false },
};

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the member mirror
 * (Scope §3.5). The member reads their OWN six-field row through
 * the same projection the officer read uses — the identical
 * component renders it — and, per Stage 1 panel condition A-N8
 * (this stage's charge), the mirror STATES the member's
 * officer-visibility state, including the aggregate-only case,
 * and which runs counted toward the row: under fieldlist_v2,
 * this seat's seat-tagged runs on the seat's title only. Personal
 * practice is never in the set, and the statement says so.
 * The mirror is the member reading their own data: the consent
 * join and the cohort thresholds bind OFFICER visibility, never
 * this surface. Surface wording is structural draft under Build
 * Plan D-6; the ruling print is Eric's pass.
 * CONFORM (Oct 28, 2026 — Base Batch 3, the department-layer
 * re-home): this face is a face of the Training Division's
 * department layer — the department build re-homed under the tab
 * by the seat's ruling (Oct 28, 2026, 12:43 EDT), with the account
 * holder as the lead for the class. Its framing names that home;
 * its machinery, gating, and data stand exactly as built.
 * Departments remains the pitch surface; this face does not pitch.
 */

const DAY_MS = 86_400_000;

function period(): BureauPeriod {
  const now = Date.now();
  return {
    start: new Date(now - 30 * DAY_MS).toISOString(),
    end: new Date(now).toISOString(),
  };
}

/**
 * PHASE 3 RE-POINT (Oct 30, 2026 — Master Directive Phase 3, §11
 * residue): this face's route moved from /bureau/mirror to
 * /bureau/training-officer/department-layer/mirror — the
 * Q-OD-7 re-home executed as a route move: the Department Layer
 * is this family's home on the Training Division tab face, and
 * the old path resolves by permanent redirect (next.config.ts),
 * never a dead 404. The face itself is unchanged apart from
 * this note; the Oct 28 Base Batch 3 framing above stands
 * unrewritten.
 */
export default function BureauMirrorPage() {
  return (
    <section>
      <p className="eyebrow">Training Division — Department Layer</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🪞 My Mirror</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The row your department holds on you — the same six fields your training officer sees,
        when they can see them, and a plain statement of when they can&apos;t.
      </p>
      <Suspense fallback={<p className="lede">Hold on — reading your seats…</p>}>
        <MirrorGate />
      </Suspense>
    </section>
  );
}

async function MirrorGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Members only — the mirror reads the seats held under your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const entries = await memberMirrorOverview(access.user, period());
  if (entries.length === 0) {
    return (
      <div className="locknote" data-testid="bureau-no-seats">
        No Bureau seat stands under your account. A seat appears here when your department
        assigns one to you and you activate it.
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 28 }}>
      {entries.map((entry) => (
        <MirrorEntry key={entry.seat.id} entry={entry} />
      ))}
    </div>
  );
}

function visibilityStatement(entry: MemberMirrorEntry): string {
  switch (entry.visibility.state) {
    case "named":
      return `Your training officer sees the row above — the same six fields, nothing more. It counts only this seat's own runs on this title (${entry.row?.measuredRuns ?? 0} this period): the runs this seat covers. Practice on your own account is never in it.`;
    case "aggregate_only":
      return "You have not accepted named reporting for this seat, so your officers see department counts only — no row with your name on it. The row above is your own view; it is not what your officer's dashboard shows.";
    case "paused":
      return "Named reporting is paused for your department right now, so your officers see counts only until the pause is reviewed. Your own row above is unaffected.";
    case "not_activated":
      return "This seat is not activated yet, so there is no officer reporting on it at any level. The row above is your own view once activity exists.";
    case "closed":
      return "This seat is closed. It no longer reports at any level.";
  }
}

function MirrorEntry({ entry }: { entry: MemberMirrorEntry }) {
  return (
    <article data-testid="bureau-mirror-entry" style={{ display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0 }}>{entry.orgName}</h2>
      {entry.row ? (
        <BureauNamedRowView row={entry.row} />
      ) : (
        <p style={{ margin: 0 }}>No row resolves for this seat under your account.</p>
      )}
      <p data-testid="bureau-visibility" data-state={entry.visibility.state} style={{ margin: 0 }}>
        {visibilityStatement(entry)}
      </p>
    </article>
  );
}
