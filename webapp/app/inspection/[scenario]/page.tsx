import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { publicScenario } from "@/lib/inspection";
import { scenarioById } from "@/lib/inspection.server";
import InspectionRunner from "@/components/InspectionRunner";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026). */
export async function generateMetadata(
  props: PageProps<"/inspection/[scenario]">,
): Promise<Metadata> {
  const { scenario: scenarioId } = await props.params;
  const scenario = scenarioById(scenarioId);
  return {
    title: scenario
      ? `${scenario.title} — Walk the Inspection — The Prevention Desk`
      : "Walk the Inspection — The Prevention Desk",
    robots: { index: false, follow: false },
  };
}

/**
 * Walk the Inspection — the run (Inspection Simulator v1, Oct 27,
 * 2026). The gate is here, on the server, mirroring the grade route's
 * rule exactly: Scenario 1 (member tier) needs a session; a
 * plus-or-owner scenario needs PLUS or an inspector packet. The page
 * hands the client the KEYLESS projection (lib/inspection.ts
 * publicScenario) — the scenario document, and its key, never leave
 * the server; grading re-checks access at /api/grade regardless.
 */
export default function InspectionRunPage(props: PageProps<"/inspection/[scenario]">) {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="lede">Hold on — you are being dispatched. Checking your access; your walk opens next.</p>
        }
      >
        <InspectionGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function InspectionGate({ params }: { params: Promise<{ scenario: string }> }) {
  await connection();
  const { scenario: scenarioId } = await params;
  const scenario = scenarioById(scenarioId);
  if (!scenario) notFound();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scenario.title}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scenario.title}</h1>
        <p className="lede">{scenario.intro}</p>
        <div className="locknote">
          🔒 This walk is <strong>free to members</strong> — checked on the server. Membership
          is free; join or log in and the building is yours.{" "}
          <Link className="btn" href="/signup">
            Join free
          </Link>{" "}
          <Link className="btn alt" href="/login">
            Log in
          </Link>
        </div>
      </>
    );
  }

  if (!access.canInspection(scenario.accessTier)) {
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scenario.title}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scenario.title}</h1>
        <p className="lede">{scenario.intro}</p>
        <div className="locknote">
          🔒 This scenario is <strong>PLUS / packet-owner</strong> content, checked on the
          server. Scenario 1 stays free to every member.{" "}
          <Link className="btn" href="/products">
            See PLUS + packets
          </Link>{" "}
          <Link className="btn alt" href="/inspection">
            Back to the door
          </Link>
        </div>
      </>
    );
  }

  return <InspectionRunner scenario={publicScenario(scenario)} />;
}
