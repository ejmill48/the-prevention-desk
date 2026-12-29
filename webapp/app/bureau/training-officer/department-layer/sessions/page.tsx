import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import BureauSessionCapture, { type CaptureSession } from "@/components/BureauSessionCapture";
import { getServerAccess } from "@/lib/entitlements.server";
import { officerSessionsOverview, type OfficerSessionsEntry } from "@/lib/bureau.server";

export const metadata: Metadata = {
  title: "Training Division — Department Layer — Drill Sessions — The Prevention Desk",
  description:
    "Drill-night sessions and their records: who was on the roster, who was present, what was completed — captured by the department, recorded by the Desk.",
  robots: { index: false, follow: false },
};

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the sessions surface —
 * C-III-3's capture surfaces and C-III-4's session-state limb.
 * Stage 3 built the machinery (sessions · attendance · completions
 * behind the admin route, act results only); this page renders the
 * STATE: every session with its counts, and — for the owning
 * training officer / desk_admin only — the named record (roster,
 * attendance, completions, closability). The chief reads counts:
 * no named row rises above the owning TO (S0-3). The instructor
 * holds no session read (the activation list is that role's only
 * read) and never reaches this overview.
 *
 * Capture runs through BureauSessionCapture against the EXISTING
 * admin acts — no new write path, no new route. The record the
 * surface shows is the department's own record-keeping (R-2
 * Branch B): who completed what content, when, recorded by whom —
 * no evaluator judgment, no signoff, no score exists in it. The
 * completion record's LEDGER landing (C-I-2) stands gated on the
 * unfiled C-I-1 design pass and is not built here.
 * CONFORM (Oct 28, 2026 — Base Batch 3, the department-layer
 * re-home): this face is a face of the Training Division's
 * department layer — the department build re-homed under the tab
 * by the seat's ruling (Oct 28, 2026, 12:43 EDT), with the account
 * holder as the lead for the class. Its framing names that home;
 * its machinery, gating, and data stand exactly as built.
 * Departments remains the pitch surface; this face does not pitch.
 */

/**
 * PHASE 3 RE-POINT (Oct 30, 2026 — Master Directive Phase 3, §11
 * residue): this face's route moved from /bureau/sessions to
 * /bureau/training-officer/department-layer/sessions — the
 * Q-OD-7 re-home executed as a route move: the Department Layer
 * is this family's home on the Training Division tab face, and
 * the old path resolves by permanent redirect (next.config.ts),
 * never a dead 404. The face itself is unchanged apart from
 * this note; the Oct 28 Base Batch 3 framing above stands
 * unrewritten.
 */
export default function BureauSessionsPage() {
  return (
    <section>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/bureau/training-officer">Training Division</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><Link href="/bureau/training-officer/department-layer">Officer Dashboard</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Drill Sessions</span></li>
        </ol>
      </nav>
      <p className="eyebrow">Training Division — Department Layer</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>🌙 Drill Sessions</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        Drill nights, recorded as they happen: open the session, mark the roster, record what
        was completed, close it with a complete record — or not at all.
      </p>
      <Suspense fallback={<p className="lede">Hold on — reading your sessions…</p>}>
        <SessionsGate />
      </Suspense>
      <p style={{ marginTop: 24 }}>
        <Link className="btn alt" href="/bureau/training-officer/department-layer">
          Back to the Officer Dashboard →
        </Link>{" "}
        <Link className="btn alt" href="/bureau/training-officer">
          Training Division →
        </Link>
      </p>
    </section>
  );
}

async function SessionsGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Officers only — sessions read the officer grant under your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const entries = await officerSessionsOverview(access.user);
  if (entries.length === 0) {
    return (
      <div className="locknote" data-testid="bureau-no-sessions-orgs">
        No session surface stands for your account. Sessions open for a department&apos;s
        training officer, chief, or the Desk&apos;s support role.
      </div>
    );
  }
  const captureOrgs = entries
    .filter((e) => e.role === "training_officer" || e.role === "desk_admin")
    .map((e) => ({ orgId: e.orgId, orgName: e.orgName }));
  const captureSessions: CaptureSession[] = entries.flatMap((e) =>
    e.sessions
      .filter((s) => s.record !== null)
      .map((s) => ({
        orgId: e.orgId,
        sessionId: s.session.id,
        status: s.session.status,
        closable: s.record!.closable,
        attendance: s.record!.attendance,
        completedSeatIds: s.record!.completions.map((c) => c.seatId),
      })),
  );
  return (
    <div style={{ display: "grid", gap: 28 }}>
      {entries.map((entry) => (
        <SessionsEntry key={entry.orgId} entry={entry} />
      ))}
      {captureOrgs.length > 0 && (
        <BureauSessionCapture orgs={captureOrgs} sessions={captureSessions} />
      )}
    </div>
  );
}

function SessionsEntry({ entry }: { entry: OfficerSessionsEntry }) {
  return (
    <article data-testid="bureau-sessions-org" style={{ display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0 }}>
        {entry.orgName} <small>({entry.role.replace(/_/g, " ")})</small>
      </h2>
      {entry.sessions.length === 0 ? (
        <p style={{ margin: 0 }}>No sessions yet — the first drill night opens below.</p>
      ) : (
        entry.sessions.map(({ session, counts, record }) => (
          <div
            key={session.id}
            data-testid="bureau-session"
            style={{
              border: "1px solid var(--line, #2a2f3a)",
              borderRadius: 10,
              padding: "12px 14px",
              display: "grid",
              gap: 6,
            }}
          >
            <strong>
              {session.scheduledFor} — {session.contentFamily}: {session.contentRef} ({session.status})
            </strong>
            <span>
              Roster {counts.roster} · present {counts.present} · absent {counts.absent} ·
              unmarked {counts.unmarked} · completions {counts.completions}
            </span>
            {record && (
              <div data-testid="bureau-session-record" style={{ display: "grid", gap: 4 }}>
                {record.attendance.map((a) => (
                  <span key={a.seatId}>
                    {a.memberName ?? a.seatId}:{" "}
                    {a.present === null ? "unmarked" : a.present ? "present" : "absent"}
                    {record.completions.some((c) => c.seatId === a.seatId)
                      ? " · completed the session content"
                      : ""}
                  </span>
                ))}
                <span>{record.closable ? "Record complete — closable." : "Record incomplete."}</span>
              </div>
            )}
          </div>
        ))
      )}
    </article>
  );
}
