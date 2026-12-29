import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getServerAccess } from "@/lib/entitlements.server";
import { accessUnverified, EntitlementsDegradedNotice } from "@/components/EntitlementsDegradedNotice";
import GateResolutionAnnouncer, { GateResolution } from "@/components/GateResolutionAnnouncer";
import { activityCopy, findActivity, labAllowed, LAB_CARDS } from "@/lib/lab-lookup";
import LabLabeling from "@/components/LabLabeling";
import LabRookieRuns from "@/components/LabRookieRuns";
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
import ReadTheImager from "@/components/ReadTheImager";
import ReadTheDoor from "@/components/ReadTheDoor";
import ReadingSmoke from "@/components/ReadingSmoke";
import AssessmentInterview from "@/components/AssessmentInterview";
import TheCall from "@/components/TheCall";
import OccupancyWorked from "@/components/OccupancyWorked";
import ViolationSceneLibrary from "@/components/ViolationSceneLibrary";
import { VIOLATION_SCENES } from "@/lib/violation-scenes";
import DoorRow from "@/components/DoorRow";
import { PassMomentLab } from "@/components/PassMoment";
import { LAUNCH_HIDDEN_LAB } from "@/lib/launch-state";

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
      {/* CX3h H6: one check, inside LabGate — the separate degraded
          gate suspended behind fallback={null} and raced it, and its
          alert stacked over the locked upsell (H1). */}
      <GateResolutionAnnouncer gateId="lab-activity" />
      <Suspense fallback={<p role="status" className="lede">Hold on — checking your access…</p>}>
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

  /* LAUNCH STATE: a listed activity renders its honest face at its
   * route for every account class while listed (the launch-state
   * header's rule, on the static Lab pages' Presence-cure form).
   * The Assessment Interview's listing is a serving posture: built
   * and SME-passed as designed (Eric, Nov 6, 2026, Entry 4920), its
   * door restores by deleting the LAUNCH_HIDDEN_LAB entry when its
   * serving composition carries it. The Call's listing is the same
   * posture (stock SME-passed whole, Entry 4988) — its branch of
   * the face below names its own unit. */
  if (LAUNCH_HIDDEN_LAB.has(activity)) {
    return (
      <>
        <GateResolution gateId="lab-activity" message="Access check finished." />
        {accessUnverified(access) && (
          <EntitlementsDegradedNotice access={access} retryHref={`/lab/${activity}`} />
        )}
        <LabBreadcrumb title={title} />
        <p className="qotd-domain">Training Lab</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
        <p className="lede">{blurb}</p>
        <p className="pairline">{pairline}</p>
        <p style={{ maxWidth: 720, color: "var(--slate)" }}>
          <strong>Built, and passed as designed.</strong>{" "}
          {found.kind === "occupancy" ? (
            <>
              The Occupancy, Worked stands built in the Lab at Level 1 — one room,
              one visit, the five sources, the budget, the ranking — and its first
              scene opens when its finding pool completes the Desk&apos;s accuracy
              pass and its serving release carries it, because the Desk ships
              finished rooms, not placeholders. Until then this face, not a play
              button, is its honest state.
            </>
          ) : found.kind === "call" ? (
            <>
              The Call has completed the Desk&apos;s accuracy pass — its
              first stock of six calls stands built in the Lab, passed
              whole — and its door opens when its serving release carries
              it, because the Desk ships finished rooms, not placeholders.
              Until then this face, not a play button, is its honest state.
            </>
          ) : (
            <>
              The Assessment Interview has completed the Desk&apos;s accuracy
              pass and stands built in the Lab — its door opens when its
              serving release carries it, because the Desk ships finished
              rooms, not placeholders. Until then this face, not a play
              button, is its honest state.
            </>
          )}
        </p>
        <DoorRow
          label="From here"
          doors={found.kind === "occupancy"
            ? [
                { href: "/lab", label: "Back to the Training Lab" },
                { href: "/cert/fi1", label: "The Fire Inspector I desk" },
              ]
            : [
                { href: "/lab", label: "Back to the Training Lab" },
                { href: "/cert/emt", label: "The EMT desk" },
              ]}
        />
      </>
    );
  }

  // CX3h H1: unverified renders the degraded face INSTEAD of the
  // locked upsell — never alert-plus-ask, no activity serialized.
  if (accessUnverified(access)) {
    return (
      <>
        <GateResolution gateId="lab-activity" message="Access check finished — we can't verify your account right now." />
        <LabBreadcrumb title={title} />
        <p className="qotd-domain">Training Lab</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
        <p className="lede">{blurb}</p>
        <p className="pairline">{pairline}</p>
        <EntitlementsDegradedNotice access={access} retryHref={`/lab/${activity}`} />
        <p style={{ marginTop: 20 }}>
          <Link className="btn alt" href="/lab">← Back to the Training Lab</Link>
        </p>
      </>
    );
  }

  if (!labAllowed(found, access)) {
    return (
      <>
        <GateResolution gateId="lab-activity" message="Access check finished — this activity is locked for this account." />
        <LabBreadcrumb title={title} />
        <p className="qotd-domain">Training Lab</p>
        <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
        <p className="lede">{blurb}</p>
        <p className="pairline">{pairline}</p>
        <div className="locknote">
          🔒 {found.tier === "member"
            ? "This Lab activity is free to members — it opens with a free Desk account (email only, no card)."
            : found.kind === "smoke"
              ? /* The Reading Smoke commercial posture (Eric's ruling,
                   Oct 31, 2026): the trainer opens four ways — PLUS,
                   the Firefighter I Exam System, the Training Division
                   membership (which includes it), or the standalone
                   module, yours outright. No figure prints on this
                   training face; the module's one price stands on
                   Pricing, where the product itself is the offer. */
                "This trainer opens four ways: with PLUS, with the Firefighter I Exam System, inside the Training Division membership — which includes it — or as the standalone Reading Smoke module, yours outright."
              : found.kind === "door"
                ? /* The Read the Door commercial posture (Eric's
                     ruling, Oct 31, 2026, 18:07 PDT): the trainer
                     opens the same four ways, and the priced-in
                     fence stands on this commercial surface in
                     words — the price buys the read and the call,
                     never the hands. No figure prints on this
                     training face; the module's one price stands
                     on Pricing, where the product itself is the
                     offer. */
                  "This trainer opens four ways: with PLUS, with the Firefighter I Exam System, inside the Training Division membership — which includes it — or as the standalone Read the Door module, yours outright. The price buys the read and the call, never the hands: it does not teach hands-on skill, and it never certifies the skill."
                : "This is PLUS content — the full Lab library rides with PLUS and with the packets for this pathway, at no extra charge to owners."}{" "}
          The check happens on the server; the activity itself never loads for a locked account.
          <br />
          {found.kind === "smoke" || found.kind === "door" ? (
            <Link className="btn" href="/pricing">
              {found.kind === "smoke" ? "See Reading Smoke on Pricing" : "See Read the Door on Pricing"}
            </Link>
          ) : (
            <Link className="btn" href="/products">See PLUS and the packets</Link>
          )}{" "}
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
      <GateResolution gateId="lab-activity" message="Access check finished — this activity is open." />
      <LabBreadcrumb title={title} />
      <p className="qotd-domain">Training Lab</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>{title}</h1>
      <p className="lede">{blurb}</p>
      <p className="pairline">{pairline}</p>
      {found.kind === "pack" && found.data.kind === "label" && <LabLabeling pack={found.data} />}
      {found.kind === "pack" && found.data.id === "ladder" && <LabRookieRuns />}
      {found.kind === "pack" && found.data.jobskillsline && <p className="pairline">{found.data.jobskillsline}</p>}
      {found.kind === "plan" && found.data.jobskillsline && <p className="pairline">{found.data.jobskillsline}</p>}
      {found.kind === "pack" && found.data.kind === "order" && <LabSequencer pack={found.data} />}
      {found.kind === "pack" && found.data.kind !== "label" && found.data.kind !== "order" && (
        <p className="lede">This trainer isn&apos;t built yet — its stage of the Lab build hasn&apos;t landed, so there&apos;s nothing to run here today. The rest of the Training Lab is open from the Lab index below.</p>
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
      {found.kind === "tic" && <ReadTheImager set={found.data} />}
      {found.kind === "door" && <ReadTheDoor set={found.data} />}
      {found.kind === "smoke" && <ReadingSmoke set={found.data} />}
      {found.kind === "interview" && <AssessmentInterview set={found.data} plus={access.isPlus || access.canSystem("emt")} />}
      {found.kind === "call" && <TheCall set={found.data} plus={access.isPlus || access.canSystem("emt")} />}
      {found.kind === "occupancy" && <OccupancyWorked set={found.data} />}
      {found.kind === "occupancy" && (
        <>
          <h2 style={{ fontSize: "1.4rem", margin: "28px 0 10px" }}>Violation scene library</h2>
          <ViolationSceneLibrary scenes={VIOLATION_SCENES} />
        </>
      )}
      {/* The Pass Moment (Nov 6, 2026): the after-action mount for
          this face. It reads the activity's own Lab record and
          shows the moment when the record banks the deed — a
          finished run, or mastery in the Lab's own terms. It is a
          distinct element below the activity, never inside it, and
          it keys to the completion fact only. Activities whose
          records live on other stores stay silent here. */}
      <PassMomentLab
        activityId={found.kind === "pack" ? found.data.id : activity}
        activityTitle={title}
      />
      <p style={{ marginTop: 20 }}>
        <Link className="btn alt" href="/lab">← Back to the Training Lab</Link>
      </p>
    </>
  );
}

/* CX3h: the gate faces' breadcrumb, single-sourced — launch-hidden,
 * unverified, locked and open faces all carry the same one. */
function LabBreadcrumb({ title }: { title: string }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol role="list" style={{ color: "var(--slate)", fontSize: ".9rem", margin: "1em 0", padding: 0, listStyle: "none", display: "flex", flexWrap: "wrap", columnGap: "0.35em" }}>
        <li><Link href="/lab">Training Lab</Link> <span aria-hidden="true">›</span>{" "}</li>
        <li><span aria-current="page">{title}</span></li>
      </ol>
    </nav>
  );
}
