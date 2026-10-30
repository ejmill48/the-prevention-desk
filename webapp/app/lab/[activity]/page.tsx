import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { activityCopy, findActivity, labAllowed, LAB_CARDS } from "@/lib/lab-lookup";
import LabLabeling from "@/components/LabLabeling";
import LabSequencer from "@/components/LabSequencer";
import GateCircuit from "@/components/GateCircuit";
import RadioReport from "@/components/RadioReport";
import BottleGame from "@/components/BottleGame";
import TriageSort from "@/components/TriageSort";
import PlanFind from "@/components/PlanFind";
import Mayday from "@/components/Mayday";
import MaydayScenario from "@/components/MaydayScenario";
import SizeUp from "@/components/SizeUp";
import JumpKitGame from "@/components/JumpKitGame";

/**
 * One Training Lab activity (Wave L1, Oct 18, 2026). The entitlement check
 * runs on the SERVER inside a Suspense boundary — the same pattern as the
 * Exam System: without access the response carries an upsell and ZERO
 * activity data (the pack's parts, keys, and closers never serialize).
 * With access, the full activity renders client-side; all Lab scoring is
 * local and deterministic by design (training aids, never evaluations).
 */
// F2-08 (Fresh-Eyes #2): an unknown activity must answer a real 404.
// generateStaticParams names the valid slugs (LAB_CARDS is built from
// the same slices findActivity searches); anything else renders on
// request and hits the page-level notFound() below BEFORE the Suspense
// boundary starts streaming — the same pattern as /cert/[slug]. (The
// original code checked inside the gate, after the 200 shell had
// already flushed, so every bogus /lab/<anything> soft-404'd.)
export function generateStaticParams() {
  return LAB_CARDS.map((c) => ({ activity: c.id }));
}

/* LS-2 title cure (Oct 23, 2026): activity-specific title instead of
   the site-wide default. The segment layout keeps the noindex
   posture; an unknown slug returns {} and the page 404s below. */
export async function generateMetadata(props: PageProps<"/lab/[activity]">) {
  const { activity } = await props.params;
  const found = findActivity(activity);
  if (!found) return {};
  return { title: `${activityCopy(found).title} — Training Lab — The Prevention Desk` };
}

export default async function LabActivityPage(props: PageProps<"/lab/[activity]">) {
  const { activity } = await props.params;
  if (!findActivity(activity)) notFound();
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — checking your access…</p>}>
        <LabGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function LabGate({ params }: { params: Promise<{ activity: string }> }) {
  await connection();
  const { activity } = await params;
  const found = findActivity(activity);
  if (!found) notFound();
  const access = await getServerAccess();
  const { title, blurb, pairline } = activityCopy(found);

  if (!labAllowed(found, access)) {
    return (
      <>
        <nav aria-label="Breadcrumb">
          <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
            <Link href="/lab">Training Lab</Link> ›{" "}
            <span aria-current="page">{title}</span>
          </p>
        </nav>
        <p className="qotd-domain">Training Lab</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
        <p className="lede">{blurb}</p>
        <p className="pairline">{pairline}</p>
        <div className="locknote">
          🔒 {found.tier === "member"
            ? "This Lab activity is free to members — it opens with a free Desk account (email only, no card)."
            : "This is PLUS content — the full Lab library rides with PLUS and with the packets for this pathway, at no extra charge to owners."}{" "}
          The check happens on the server; the activity itself never loads for a locked account.
          <br />
          <Link className="btn" href="/products">See PLUS and the packets</Link>{" "}
          {!access.user && (
            <Link className="btn alt" href="/login">Log in</Link>
          )}{" "}
          <Link className="btn alt" href="/lab">Back to the Lab</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/lab">Training Lab</Link> ›{" "}
          <span aria-current="page">{title}</span>
        </p>
      </nav>
      <p className="qotd-domain">Training Lab</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
      <p className="lede">{blurb}</p>
      <p className="pairline">{pairline}</p>
      {found.kind === "pack" && found.data.kind === "label" && <LabLabeling pack={found.data} />}
      {found.kind === "pack" && found.data.jobskillsline && <p className="pairline">{found.data.jobskillsline}</p>}
      {found.kind === "plan" && found.data.jobskillsline && <p className="pairline">{found.data.jobskillsline}</p>}
      {found.kind === "pack" && found.data.kind === "order" && <LabSequencer pack={found.data} />}
      {found.kind === "pack" && found.data.kind !== "label" && found.data.kind !== "order" && (
        <p className="lede">This trainer opens with its stage of the Lab build.</p>
      )}
      {found.kind === "circuit" && <GateCircuit circuit={found.data} />}
      {found.kind === "radio" && <RadioReport scenario={found.data} />}
      {found.kind === "bottle" && <BottleGame bottle={found.data} />}
      {found.kind === "triage" && <TriageSort set={found.data} />}
      {found.kind === "plan" && <PlanFind plan={found.data} />}
      {found.kind === "mayday" && <Mayday scenario={found.data} />}
      {found.kind === "maydaybatch" && <MaydayScenario scenario={found.data} />}
      {found.kind === "sizeup" && <SizeUp scenario={found.data} />}
      {found.kind === "kit" && <JumpKitGame kit={found.data} />}
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/lab">← Back to the Training Lab</Link>
      </p>
    </>
  );
}
