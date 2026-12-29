import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import TriageCallSprint from "@/components/TriageCallSprint";
import { getServerAccess } from "@/lib/entitlements.server";
import { hasTrainingDivisionMembership } from "@/lib/entitlements";
import { EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import { SPRINT_SET } from "@/lib/sprint-data";

/**
 * /bureau/training-officer/triage-call-sprint — THE
 * TRIAGE-CALL SPRINT, Class C-9's scenario form (design of
 * record: the Tranche 5 design spec, adopted Nov 5, 2026;
 * PLI-discharged clean; SME-passed whole by Eric; the first
 * stock of six streets PLI-discharged whole and passed at the
 * seat under Eric's standing direction, Entries 4957/4958).
 *
 * PLACEMENT: a sibling route under the Training Division
 * face, in the class-face form (class-c-1's header carries the
 * placement law: a class is a face; the Lab runs activities).
 * C-9's own class face does not stand yet — its lesson set has
 * not landed as a face — so the Sprint, the class's created
 * assessment layer while its bank stands at zero, stands on
 * its own face on the C-9 line, doored from the Training
 * Division board's Officer Development section. When C-9's
 * class face builds, the Sprint's cross-door rides it; this
 * face's route does not move.
 *
 * ENTITLEMENT-HARD GATING (the class-face conform, Nov 6,
 * 2026, applied from birth): the Sprint serves only to a
 * member entitled to the classes — the Training Division
 * membership (hasTrainingDivisionMembership; the membership
 * contains PLUS; PLUS alone does not satisfy it). Three
 * renders, street data crossing in none but the entitled one:
 * signed out, the sign-in card; signed in without the
 * membership, the membership locknote; signed in and
 * entitled, the face whole. A degraded entitlement read
 * answers with the estate's degraded notice. No price prints
 * here.
 *
 * ROUTE VALIDITY: a static three-segment /bureau route — the
 * guard judges bureau paths only at
 * /bureau/training-officer/field-mode/<state>, so no
 * validity-manifest entry is owed, and none is added; the
 * build record carries the guard probe.
 */

export const metadata: Metadata = {
  title: "The Triage-Call Sprint — Class C-9 · The Prevention Desk",
  description:
    "C-9's scenario form: a timed street of structures under an approaching interface fire — one triage call per structure, the deciding feature named, conditions evolving, and the structural planned debrief. A practice assessment of triage reasoning on a class whose bank stands at zero.",
  robots: { index: false, follow: false },
};

const BAND = "Training Division · Class C-9";

async function SprintFace() {
  await connection();
  const access = await getServerAccess();
  const user = access.user;

  if (!user) {
    return (
      <section className="card">
        <p className="pill-note" style={{ marginTop: 0 }}>
          {BAND}
        </p>
        <h1>{SPRINT_SET.title}</h1>
        <p>{SPRINT_SET.formLine}</p>
        <p>
          A class face is a member face. Sign in to open it; your street records live
          on your own device, behind your own wall.
        </p>
        <div className="actions">
          <Link className="btn" href="/login">
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  if (!hasTrainingDivisionMembership(access.entitlements)) {
    return (
      <div>
        <EntitlementsDegradedNotice access={access} />
        <p className="pill-note">{BAND}</p>
        <h1>{SPRINT_SET.title}</h1>
        <div className="locknote">
          🔒 This form is Training Division content, checked on the server. The
          Training Division membership carries the classes — C-9 included — and
          contains PLUS. Members with the membership open the Sprint whole: the six
          streets, their clocks, and the structural debrief on each face.
          <br />
          <Link className="btn" href="/store/all-access#training-division">
            See the Training Division membership
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="pill-note">{BAND}</p>
      <h1>{SPRINT_SET.title}</h1>

      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>The form&apos;s frame</h2>
        <p>
          <strong>What it serves.</strong> {SPRINT_SET.classLine}
        </p>
        <p>
          <strong>The form.</strong> {SPRINT_SET.formLine}
        </p>
        <p>
          <strong>Its stock.</strong> Six streets · forty-seven structures · twelve
          evolution beats, no mechanism repeated · every structure keyed on exactly
          one deciding feature, all seven consideration families exercised on every
          street.
        </p>
        <p style={{ marginBottom: 0 }}>
          <strong>Its fences, printed where they govern.</strong> Considerations
          never doctrine — this form issues no department policy, no evacuation
          direction, and no command decision for anyone&apos;s incident. All streets
          are constructed; no outcome is narrated anywhere, in a street, a debrief,
          or a record. No score, no percentage, no readiness verdict.
        </p>
      </section>

      <TriageCallSprint set={SPRINT_SET} />

      <section className="card" style={{ marginTop: 16 }}>
        <h2 style={{ marginTop: 0 }}>Where this form doors from</h2>
        <p style={{ marginBottom: 0 }}>
          The Training Division board&apos;s Officer Development section — one form,
          one face. C-9&apos;s own class face does not stand yet; when it builds, the
          Sprint cross-doors from it as the class&apos;s assessment layer.{" "}
          <Link href="/bureau/training-officer#officer-development">
            Back to Officer Development →
          </Link>
        </p>
      </section>
    </div>
  );
}

export default function TriageCallSprintPage() {
  return (
    <Suspense
      fallback={
        <section className="card">
          <p className="labnote">Opening the Sprint…</p>
        </section>
      }
    >
      <SprintFace />
    </Suspense>
  );
}
