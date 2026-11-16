import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getServerAccess } from "@/lib/entitlements.server";
import { memberContentOverview, type MemberContentEntry } from "@/lib/bureau.server";

export const metadata: Metadata = {
  title: "Training Division — Department Layer — Department Content — The Prevention Desk",
  description:
    "The Desk content keyed to your department's adopted editions, with your department's own documents slotted over it and marked as yours.",
  robots: { index: false, follow: false },
};

/**
 * Bureau Console — Stage 4 (Oct 27, 2026): the member content
 * surface — Stage 3 audit A3-N2's charge. Stage 3 built the
 * content projection FUNCTION (projectMemberContent) and exercised
 * it at seam level; this page renders it on a member surface OF
 * ITS OWN. It does NOT inherit the admin route as the member
 * surface: the admin route stays act-results-only (A-N9), and
 * nothing on this page is an admin response.
 *
 * The projection's discipline renders with it: an item surfaces
 * only when its edition matches the department's adopted edition
 * for its family (C-II-3 keying — an edition-mismatched item never
 * appears, and an unkeyed family surfaces nothing); the
 * department's own amendments slot over the national content
 * marked as the department's (attribution is data on the
 * projection — the org's name; the surface phrases it plainly).
 * The withheld counts (edition-mismatched · unkeyed-family) are
 * the officer-facing explanation and render ONLY on the officer
 * preview path — counts, never the withheld items.
 * Wiring: the projection consumes the REAL Desk catalog
 * (deskContentItems over lib/products.ts at the tree pin) — Stage
 * 3's NOT-TESTED-4 debt, discharged by this surface.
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
 * residue): this face's route moved from /bureau/content to
 * /bureau/training-officer/department-layer/content — the
 * Q-OD-7 re-home executed as a route move: the Department Layer
 * is this family's home on the Training Division tab face, and
 * the old path resolves by permanent redirect (next.config.ts),
 * never a dead 404. The face itself is unchanged apart from
 * this note; the Oct 28 Base Batch 3 framing above stands
 * unrewritten.
 */
export default function BureauContentPage() {
  return (
    <section>
      <p className="eyebrow">Training Division — Department Layer</p>
      <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>📚 Department Content</h1>
      <p className="lede" style={{ marginBottom: 22 }}>
        The Desk&apos;s study content, keyed to the code editions your department has adopted —
        with your department&apos;s own documents laid over it, marked as yours.
      </p>
      <Suspense fallback={<p className="lede">Hold on — keying your content…</p>}>
        <ContentGate />
      </Suspense>
    </section>
  );
}

async function ContentGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 Members only — department content reads the seat or officer grant under your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const entries = await memberContentOverview(access.user);
  if (entries.length === 0) {
    return (
      <div className="locknote" data-testid="bureau-no-content-orgs">
        No department content stands for your account. Content appears here when you hold an
        activated Bureau seat — or an officer grant — in a department.
      </div>
    );
  }
  return (
    <div style={{ display: "grid", gap: 28 }}>
      {entries.map((entry) => (
        <ContentEntry key={entry.orgId} entry={entry} />
      ))}
    </div>
  );
}

function ContentEntry({ entry }: { entry: MemberContentEntry }) {
  const { projection } = entry;
  return (
    <article data-testid="bureau-content-org" style={{ display: "grid", gap: 12 }}>
      <h2 style={{ margin: 0 }}>{entry.orgName}</h2>
      {projection.items.length === 0 ? (
        <p data-testid="bureau-content-empty" style={{ margin: 0 }}>
          No Desk content keys for this department yet — content appears here when it matches
          the editions your department has adopted.
        </p>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {projection.items.map(({ item, amendments }) => (
            <div
              key={item.id}
              data-testid="bureau-content-item"
              style={{
                border: "1px solid var(--line, #2a2f3a)",
                borderRadius: 10,
                padding: "12px 14px",
                display: "grid",
                gap: 6,
              }}
            >
              <strong>{item.title}</strong>
              <span>
                {item.family}
                {item.edition ? ` · ${item.edition} edition` : " · not edition-keyed"}
              </span>
              {amendments.map((a) => (
                <div key={a.id} data-testid="bureau-amendment" style={{ display: "grid", gap: 2 }}>
                  <span>
                    From {a.orgName} — your department&apos;s own document: <strong>{a.title}</strong>
                  </span>
                  <span>{a.body}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {projection.orgAmendments.length > 0 && (
        <div data-testid="bureau-org-amendments" style={{ display: "grid", gap: 8 }}>
          <strong>Department-wide documents</strong>
          {projection.orgAmendments.map((a) => (
            <div key={a.id} data-testid="bureau-amendment" style={{ display: "grid", gap: 2 }}>
              <span>
                From {a.orgName} — your department&apos;s own document: <strong>{a.title}</strong>
              </span>
              <span>{a.body}</span>
            </div>
          ))}
        </div>
      )}
      {entry.viaOfficer && (
        <p data-testid="bureau-withheld" style={{ margin: 0 }}>
          Withheld from this department&apos;s view by edition keying:{" "}
          {projection.withheld.editionMismatch} edition-mismatched ·{" "}
          {projection.withheld.unkeyedFamily} in families the department has not keyed. Counts
          only — withheld content is never listed here.
        </p>
      )}
    </article>
  );
}
