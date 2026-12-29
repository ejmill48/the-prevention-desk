import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { trainingOfficerAccess } from "@/lib/bureau.server";
import { LAB_CARDS, STUDIO_DATA, findActivity, labAllowed } from "@/lib/lab-lookup";
import StudioClient from "@/components/StudioClient";
import type { LabSizeup } from "@/lib/lab-data";

export const metadata: Metadata = {
  title: "Size-Up Studio — TO Configurator — The Prevention Desk",
  description:
    "Build a size-up drill in four taps and hand the crew a scenario code: archetype, fire location, smoke preset, conditions.",
  // A granted console surface — noindex by class, like every account
  // surface in this family (the tab's own posture, Slice 0).
  robots: { index: false, follow: false },
};

/**
 * The Size-Up Studio TO Configurator — in its new home (Placement
 * Batch 1, Oct 28, 2026). The Configurator was built as the drill
 * leader's officer tool but lived inside the member Lab family
 * (/lab/studio); the placement census adjudicated it MOVE (row 1)
 * and the seat ruled the access settlement (Q-A1, Oct 28, 2026):
 * the Training Officer tab's access law governs it here, and
 * existing member holders are GRANDFATHERED — their access carries
 * by grant; nobody loses access they already hold; all new access
 * runs on the tab's officer/add-on law. The old route answers with
 * a permanent redirect to this one (app/lab/studio/page.tsx).
 *
 * ACCESS (this gate, in order):
 *  (1) a department officer grant on the tab's chain
 *      (trainingOfficerAccess) with a content role — training
 *      officer, chief, or desk_admin. A class_pass_instructor-only
 *      holder does NOT open it: that role's read in this tab is the
 *      activation list (Charter §2.1), and the Configurator sits
 *      outside it, exactly as the tab face's scoped rendering holds.
 *  (2) the individual Training Division membership (toa.membership
 *      — the priced SKU wired by the Commerce Wiring Batch, Oct 28,
 *      2026, successor to the retired PLUS add-on seam).
 *  (3) the grandfather carry (toa.studioGrandfather —
 *      hasStudioConfiguratorGrandfather in lib/entitlements.ts):
 *      the pre-move classes, PLUS term holders and Firefighter I
 *      Exam System owners, enumerated there in grant terms.
 * Everyone else signed in meets the named state below; signed-out
 * visitors meet the lock note. The bases handed to the client are
 * computed exactly as the pre-move page computed them (the entitled
 * Studio scenarios under labAllowed — PLUS scenario bytes never
 * serialize to an unentitled browser): the face's access widened by
 * the ruling, the content's serialization law did not change, so an
 * officer or add-on holder works with the bases their own account
 * entitles and a grandfathered holder keeps precisely the bases
 * they held. The member runs themselves stay in the Lab (DUAL per
 * the census); the A-5c assigned-run exemption (RUN FIRST, REVEAL
 * FULLY, REGISTER TO SAVE) is a property of those runs and its
 * mounts are untouched. The #studio-<code> deep link decodes in
 * StudioClient against the handed-down bases, as it did in the old
 * home (O1-B); the old route's redirect preserves the fragment, so
 * a coded link minted before the move still lands loaded here for
 * an entitled holder.
 */
export default function StudioPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <StudioGate />
      </Suspense>
    </section>
  );
}

async function StudioGate() {
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="locknote">
        🔒 The TO Configurator lives in the Training Division tab — it is a granted
        surface, and it reads an officer grant, the Training Division membership, or
        carried Configurator access under your account, not just your account. Assigned
        scenario links from a training officer open in full on the website and in
        the app, no account needed to run them (A-5c).{" "}
        <Link className="btn" href="/login">
          Log in
        </Link>{" "}
        <Link className="btn alt" href="/bureau/training-officer">
          Training Division
        </Link>
      </div>
    );
  }
  const toa = await trainingOfficerAccess(access.user, access.entitlements);
  const officerGrants = toa.grants.filter((g) => g.role !== "class_pass_instructor");
  const officerPath = officerGrants.length > 0;
  if (!officerPath && !toa.membership && !toa.studioGrandfather) {
    return (
      <div className="locknote" data-testid="to-studio-named-state">
        <strong>Size-Up Studio — TO Configurator.</strong> The drill leader&apos;s
        scenario builder moved here, into the Training Division tab, and the tab&apos;s
        access law governs it. It opens three ways, and none stands for your account
        today: a department&apos;s training officer, chief, or desk admin reaches it on
        their officer grant — granted by the Desk when a department&apos;s seats are
        provisioned, and department access opens when the department release test
        reads complete — an individual firefighter reaches it through the{" "}
        <strong>Training Division membership</strong>, the individual path, standing in
        build: the membership contains PLUS itself, and it is not yet open (there is
        nothing to buy yet, and PLUS alone does not include it) — and access from
        the Configurator&apos;s Lab home <strong>carries for its holders</strong>: an
        active PLUS term or a Firefighter I packet&apos;s Exam System opened it there,
        and that access is grandfathered here. The Size-Up scenarios themselves still
        run in the Training Lab.{" "}
        <Link className="btn" href="/lab">
          Training Lab
        </Link>{" "}
        <Link className="btn alt" href="/bureau/training-officer">
          Training Division
        </Link>
      </div>
    );
  }
  const bases: LabSizeup[] = [];
  for (const c of LAB_CARDS.filter((x) => x.kind === "sizeup")) {
    const found = findActivity(c.id);
    if (found && found.kind === "sizeup" && labAllowed(found, access)) bases.push(found.data);
  }
  const holding: string[] = [];
  if (officerPath) {
    holding.push(
      `your officer grant (${officerGrants
        .map((g) => `${g.orgName} — ${g.role.replace(/_/g, " ")}`)
        .join(" · ")})`,
    );
  }
  if (toa.membership) holding.push("the Training Division membership — the individual path into this tab");
  if (toa.studioGrandfather) {
    holding.push(
      "access carried from the Configurator's Lab home — your PLUS term or Firefighter packet opened it there, and that access is grandfathered here",
    );
  }
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
          <li><Link href="/bureau/training-officer">Training Division</Link> <span aria-hidden="true">›</span>{" "}</li>
          <li><span aria-current="page">Size-Up Studio — TO Configurator</span></li>
        </ol>
      </nav>
      <p className="qotd-domain">Training Division — Plan &amp; Run</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>🏠 The TO Configurator</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        The drill leader&apos;s half of the Size-Up Studio: build the scenario in four taps,
        hand the crew the code, and let every firefighter run it on their own phone.
      </p>
      <p style={{ color: "var(--slate)", maxWidth: 680 }} data-testid="to-studio-access-line">
        You hold this on {holding.join(" · ")}. The scenario runs themselves stay in the{" "}
        <Link href="/lab">Training Lab</Link>.
      </p>
      {bases.length ? (
        <StudioClient studio={STUDIO_DATA} bases={bases} />
      ) : (
        <div className="locknote">
          🔒 The configurator opens with PLUS or a Firefighter packet — the member Studio
          scenario itself is in the Lab. <Link className="btn" href="/products">See PLUS and the packets</Link>{" "}
          <Link className="btn alt" href="/lab">Back to the Lab</Link>
        </div>
      )}
    </>
  );
}
