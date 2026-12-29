import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { getServerAccess } from "@/lib/entitlements.server";
import { trainingOfficerAccess } from "@/lib/bureau.server";

/* A granted console surface — noindex by class, like the tab's own. */
export const metadata: Metadata = {
  title: "NIMS Training — Training Division — The Prevention Desk",
  description:
    "The four FEMA Independent Study courses of the NIMS frame — IS-100, IS-200, IS-700, IS-800 — presented at their FEMA home: taken through FEMA (EMI Independent Study) and certificated by FEMA. The Desk does not offer, issue, or grant them.",
  robots: { index: false, follow: false },
};

/**
 * NIMS TRAINING — the door's face (the NIMS door ruled Nov 3, 2026,
 * 14:08 PST; the ICS settlement of the same afternoon, 14:01–14:02
 * PST, stands over it).
 *
 * The four options are FEMA EMI Independent Study courses, presented
 * inside the ruled FEMA frame: each links out to FEMA's official
 * course page and states in words that the course is TAKEN THROUGH
 * FEMA (EMI Independent Study) — the Desk does not offer, issue, or
 * grant the course or its certificate, and no Desk ICS certification
 * prep stands here or anywhere in the estate. Desk-authored study
 * support enters behind this door only by the post-Sitting authoring
 * order; this face promises none, and nothing behind the door is
 * Desk coursework.
 *
 * ACCESS: this tab's own law, exactly as the tab face reads it —
 * the full face (an officer grant with a content role, or the
 * Training Division membership) opens the door's options; the
 * instructor's scoped face excludes the content lines wholesale,
 * this door with them; everyone else signed in meets the named
 * state, and signed-out visitors meet the lock note. No new gating.
 */
export default function NimsTrainingPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <p style={{ margin: "0 0 6px" }}>
        <Link href="/bureau/training-officer">← Training Division</Link> ·{" "}
        <Link href="/bureau/training-officer#officer-development">Officer Development</Link>
      </p>
      <p className="qotd-domain">Training Division — Officer Development · NIMS Training</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>NIMS TRAINING</h1>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <NimsTrainingGate />
      </Suspense>
    </section>
  );
}

async function NimsTrainingGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 NIMS Training is a Training Division surface — it reads a department
        officer grant or your Training Division membership, not just your account.
        <br />
        <Link className="btn" href="/login" style={{ marginTop: 12 }}>
          Log in
        </Link>
      </div>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  const contentRole = toa.grants.some(
    (g) => g.role === "training_officer" || g.role === "chief" || g.role === "desk_admin",
  );
  if (!contentRole && !toa.membership) {
    if (toa.grants.length > 0) {
      return (
        <div className="locknote" data-testid="to-nims-instructor-scope">
          Your role&apos;s read in this tab is the instructor activation list — the
          content lines, Officer Development among them, sit outside the instructor
          role&apos;s read, and this door stands on that shelf. Your surface is the
          tab&apos;s Records section.{" "}
          <Link href="/bureau/training-officer">Back to Training Division →</Link>
        </div>
      );
    }
    return (
      <div className="locknote" data-testid="to-nims-named-state">
        <strong>NIMS Training</strong> — the four FEMA Independent Study courses of
        the national frame, standing on the Officer Development shelf of the
        Training Division tab. It opens on the tab&apos;s law, and neither path
        stands for your account today: a department officer grant with a content
        role, or the individual Training Division membership.{" "}
        <Link href="/bureau/training-officer">See the tab in its named state →</Link>
      </div>
    );
  }
  return (
    <div data-testid="to-nims-training">
      <p className="lede" style={{ maxWidth: 680 }}>
        The National Incident Management System is FEMA&apos;s frame —{" "}
        <a href="https://www.fema.gov/emergency-managers/nims" rel="noopener noreferrer">
          the NIMS frame at fema.gov
        </a>{" "}
        — and its Independent Study courses are FEMA&apos;s courses: free, online,
        and taken through FEMA&apos;s Emergency Management Institute, at{" "}
        <a href="https://training.fema.gov/is/" rel="noopener noreferrer">the Independent Study home</a>.
        The four courses below are the frame&apos;s standard first shelf. Each is
        taken through FEMA (EMI Independent Study); the Desk does not offer,
        issue, or grant any of them.
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            IS-100.c — Introduction to the Incident Command System, ICS 100
          </h3>
          <p>
            The foundation course: the history, features, principles, and
            organizational structure of the Incident Command System, and the
            relationship between ICS and NIMS. Taken through FEMA (EMI
            Independent Study) — FEMA examines it and issues its certificate;
            the Desk does not offer, issue, or grant it.
          </p>
          <p style={{ marginBottom: 0 }}>
            <a href="https://training.fema.gov/is/courseoverview.aspx?code=IS-100.c" rel="noopener noreferrer">
              training.fema.gov — the IS-100.c course page →
            </a>
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            IS-200.c — Basic Incident Command System for Initial Response, ICS-200
          </h3>
          <p>
            ICS within initial response, for personnel likely to assume a
            supervisory position within ICS — built on the IS-100 foundation.
            Taken through FEMA (EMI Independent Study) — FEMA examines it and
            issues its certificate; the Desk does not offer, issue, or grant it.
          </p>
          <p style={{ marginBottom: 0 }}>
            <a href="https://training.fema.gov/is/courseoverview.aspx?code=IS-200.c" rel="noopener noreferrer">
              training.fema.gov — the IS-200.c course page →
            </a>
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            IS-700.b — An Introduction to the National Incident Management System
          </h3>
          <p>
            The overview of the National Incident Management System: its key
            concepts, principles, and components, and how the whole community
            works inside one frame. Taken through FEMA (EMI Independent
            Study) — FEMA examines it and issues its certificate; the Desk does
            not offer, issue, or grant it.
          </p>
          <p style={{ marginBottom: 0 }}>
            <a href="https://training.fema.gov/is/courseoverview.aspx?code=IS-700.b" rel="noopener noreferrer">
              training.fema.gov — the IS-700.b course page →
            </a>
          </p>
        </article>
        <article className="card" style={{ maxWidth: 680 }}>
          <h3 style={{ marginTop: 0 }}>
            IS-800.d — National Response Framework, An Introduction
          </h3>
          <p>
            The National Response Framework: its purpose, scope, and doctrine,
            the roles and responsibilities of response partners, and the
            coordinating structures of a national response. Taken through FEMA
            (EMI Independent Study) — FEMA examines it and issues its
            certificate; the Desk does not offer, issue, or grant it.
          </p>
          <p style={{ marginBottom: 0 }}>
            <a href="https://training.fema.gov/is/courseoverview.aspx?code=IS-800.d" rel="noopener noreferrer">
              training.fema.gov — the IS-800.d course page →
            </a>
          </p>
        </article>
      </div>
    </div>
  );
}
