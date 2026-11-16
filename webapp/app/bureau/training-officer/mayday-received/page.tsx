import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import MaydayReceived from "@/components/MaydayReceived";
import { getServerAccess } from "@/lib/entitlements.server";
import { trainingOfficerAccess } from "@/lib/bureau.server";
import { MAYDAY_RECEIVED } from "@/lib/mayday-received";

/* A granted console surface — noindex by class, like the tab's own. */
export const metadata: Metadata = {
  title: "The Mayday Received — Training Division — The Prevention Desk",
  description:
    "The officer's side of the MAYDAY: receive the transmission, read it back, commit the rescue — the R-6 set of the Radio Communications shelf, at its home in the Training Division tab.",
  robots: { index: false, follow: false },
};

/**
 * The Mayday Received Set (R-6) — the tab form of the built MAYDAY
 * family (Training Division Plug-In Radio Rank-1B, Oct 28, 2026).
 *
 * MAYDAY Batch 1 built the transmitter's side in the Training Lab;
 * the OD map draws this family's tab form as the mayday RECEIVED —
 * new content on that proven chassis, homed in the tab (hub-and-
 * link: the received form's source of truth is the tab's, in
 * lib/mayday-received.ts; the Lab's runners stay counted at Crew
 * Training and in the Lab and are not re-presented here).
 *
 * ACCESS: this tab's own law, exactly as the tab face reads it —
 * the full face (an officer grant with a content role, or the
 * Training Division membership) opens the set; the instructor's
 * scoped face excludes the content lines wholesale, this set with
 * them; everyone else signed in meets the named state, and
 * signed-out visitors meet the lock note. No new gating.
 */
export default function MaydayReceivedPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <p style={{ margin: "0 0 6px" }}>
        <Link href="/bureau/training-officer">← Training Division</Link> ·{" "}
        <Link href="/bureau/training-officer#officer-development">Officer Development</Link>
      </p>
      <p className="qotd-domain">Training Division — Officer Development · Radio Communications</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>📻 The Mayday Received Set</h1>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <MaydayReceivedGate />
      </Suspense>
    </section>
  );
}

async function MaydayReceivedGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 The Mayday Received Set is a Training Division surface — it reads a department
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
        <div className="locknote" data-testid="to-received-instructor-scope">
          Your role&apos;s read in this tab is the instructor activation list — the
          content lines, Officer Development among them, sit outside the instructor
          role&apos;s read, and this set stands on that shelf. Your surface is the
          tab&apos;s Records section.{" "}
          <Link href="/bureau/training-officer">Back to Training Division →</Link>
        </div>
      );
    }
    return (
      <div className="locknote" data-testid="to-received-named-state">
        <strong>The Mayday Received Set</strong> — the officer&apos;s side of the MAYDAY,
        standing on the Radio Communications shelf of Officer Development in the Training
        Division tab. It opens on the tab&apos;s law, and neither path stands for your
        account today: a department officer grant with a content role, or the individual
        Training Division membership.{" "}
        <Link href="/bureau/training-officer">See the tab in its named state →</Link>
      </div>
    );
  }
  return (
    <div data-testid="to-received-set">
      <p className="lede" style={{ maxWidth: 680 }}>
        The transmitter&apos;s side of this family stands in the Training Lab; this is
        the receiving chair. A mayday comes in broken, under traffic — receive it, read
        it back, commit the rescue, and close it on a PAR. Graded on the
        transmission&apos;s completeness and the command decisions, never on voice.
      </p>
      <div style={{ maxWidth: 680 }}>
        <MaydayReceived scenario={MAYDAY_RECEIVED} />
      </div>
    </div>
  );
}
