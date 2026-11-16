import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { publicScenario } from "@/lib/inspection";
import { publicScene } from "@/lib/inspection-scenes";
import { scenarioById, sceneById } from "@/lib/inspection.server";
import InspectionRunner from "@/components/InspectionRunner";
import InspectionSceneRunner from "@/components/InspectionSceneRunner";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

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
          <p className="lede">Hold on — you are being dispatched. Checking your access; your walk opens next.</p>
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
  if (!scenario) {
    /* Not a citation scenario — the scene reads (Kling inspection
       seatings, Nov 13, 2026) resolve in their own registry. */
    const scene = sceneById(scenarioId);
    if (!scene) notFound();
    return <SceneGate sceneId={scene.id} />;
  }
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

/**
 * The scene-read gate (Kling inspection seatings, Nov 13, 2026) —
 * the citation gate's discipline, verbatim: the tier is checked on
 * the server here and again at /api/inspection-grade. The page
 * hands the client the KEYLESS projection (publicScene) — the
 * scene document, and its key, never leave the server.
 */
async function SceneGate({ sceneId }: { sceneId: string }) {
  const scene = sceneById(sceneId);
  if (!scene) notFound();
  const access = await getServerAccess();

  if (!access.user) {
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scene.title}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scene.title}</h1>
        <p className="lede">{scene.intro}</p>
        <div className="locknote">
          🔒 The scene reads ride the <strong>PLUS / packet-owner</strong> tier — checked on the
          server. Membership is free; join or log in, and PLUS or an inspector packet opens the
          room.{" "}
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

  if (!access.canInspection(scene.accessTier)) {
    return (
      <>
        <p className="qotd-domain">Walk the Inspection · {scene.title}</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>{scene.title}</h1>
        <p className="lede">{scene.intro}</p>
        <div className="locknote">
          🔒 This scene is <strong>PLUS / packet-owner</strong> content, checked on the server.
          Scenario 1 stays free to every member.{" "}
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

  return <InspectionSceneRunner scene={publicScene(scene)} />;
}
