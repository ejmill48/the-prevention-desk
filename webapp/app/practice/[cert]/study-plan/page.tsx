import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CERTS, isCertSlug } from "@/lib/certs";
import { getServerAccess } from "@/lib/entitlements.server";
import StudyPlanChecklist from "@/components/StudyPlanChecklist";
import {
  STUDY_PLAN_FI2_KEYS,
  STUDY_PLAN_FI2_TOTAL,
  STUDY_PLAN_FI2_WEEKS,
} from "@/lib/study-plan-fi2";
import { isStudyPlanDraftLive } from "@/lib/study-plan-drafts";
import type { Metadata } from "next";

/* Member/utility surface — noindex by class (SEO census, Oct 23, 2026;
   the estate standard the /source/[questionId] page already sets). */
/* LS-2 title cure (Oct 23, 2026): cert-specific title instead of the
   site-wide default, mirroring app/practice/[cert]/page.tsx. */
export async function generateMetadata(
  props: PageProps<"/practice/[cert]/study-plan">,
): Promise<Metadata> {
  const { cert } = await props.params;
  if (!isCertSlug(cert)) return {};
  const info = CERTS[cert];
  const pName = info.productName ?? info.name;
  return {
    title: `${pName} — Study Plan — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}


/**
 * The 8-Week Tour — FI-II Study Plan, folded from the baked site page
 * files/site/study-plan.html (Site-Tree Migration build pass, Oct 21,
 * 2026; inventory §4, the study-plan MIGRATE item; route choice named
 * in the migration build record: a leaf inside the existing practice
 * route family, FI-II only — the composed plan exists for Exam 67
 * alone; every other cert 404s, the IBC hub's own pattern). The
 * composed page's access shape is preserved and strengthened to the
 * webapp's server standard: Week 1 is open to everyone; Weeks 2–8
 * are member content whose data is only serialized to a signed-in
 * member's response (the baked page shipped the locked weeks in the
 * DOM behind a client-side reveal — the fold never ships what it
 * locks). Plan text is lib/study-plan-fi2.ts, verbatim from the
 * composed page; the checklist keeps the page's own on-device
 * progress record (pd_plan_fi2). FI-I/CFI-I drafts are staged behind
 * an explicit closed gate (see PlanGate) and 404 here until Eric's
 * accuracy pass — FI-II behavior is unchanged.
 */
export default function StudyPlanPage(props: PageProps<"/practice/[cert]/study-plan">) {
  return (
    <section>
      <Suspense fallback={<p role="status" className="lede">Hold on — you are being dispatched. Checking your account; the plan opens next.</p>}>
        <PlanGate params={props.params} />
      </Suspense>
    </section>
  );
}

async function PlanGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert)) notFound();
  // DRAFT GATE (2026-10-22, Worker A): FI-I and CFI-I study plans are
  // staged as DRAFTS in lib/study-plan-drafts.ts (status: "draft") for
  // Eric's reserved accuracy pass. isStudyPlanDraftLive() is false for
  // both, so this branch notFound()s exactly as the route always has —
  // draft content never serves as final. After Eric's pass, the gate
  // flip is a reviewed change: this branch then renders the draft plan
  // with the same server serialization as FI-II below (member ?
  // full weeks : Week 1 alone, via visibleStudyPlanWeeks +
  // STUDY_PLAN_DRAFTS[cert] and the generalized StudyPlanChecklist
  // props), whose staging shape already exists in
  // components/StudyPlanDraftPreview.tsx (non-routed).
  if (cert === "fi1" || cert === "cfi") {
    // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census
    // items 9–10): the F-5 named gate face ("This plan is in its
    // accuracy review") was the honest behind-the-gate state; under
    // the Launch Completeness Law it may not serve at gate-off, so
    // until Eric's accuracy pass lands the route is the designed
    // soft-404 like every unbuilt plan route. The FINISH restores
    // in one change: isStudyPlanDraftLive(cert) → true, the slug
    // joins STUDY_PLAN_LIVE (lib/launch-state.ts), and this branch
    // falls through to the render path the draft gate describes.
    if (!isStudyPlanDraftLive(cert)) notFound();
    // Draft-live path (post-pass): falls through to the shared
    // render below once the generalized draft serialization lands
    // with the flip — until then a live draft still 404s rather
    // than serving unserialized content.
    notFound();
  }
  if (cert !== "fi2") notFound();
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  const access = await getServerAccess();
  const member = access.user !== null;
  const weeks = member ? STUDY_PLAN_FI2_WEEKS : STUDY_PLAN_FI2_WEEKS.slice(0, 1);

  return (
    <>
      <p className="qotd-domain">{info.productName ?? info.name} · Study plan</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
        🗓️ The 8-Week Tour — FI-II Study Plan
      </h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Exam 67, taken apart in the order that passes: the heaviest domain first (General
        Provisions, 36%), occupancies and materials at full weeks of their own, and two full
        timed simulations before exam day. Check tasks off as you finish them — your progress
        saves on this device, where anyone who uses this browser can see and change it;
        signing out clears it. <b>Week 1 is open to everyone; the full plan is member content.</b>
      </p>

      <StudyPlanChecklist
        weeks={weeks}
        allKeys={STUDY_PLAN_FI2_KEYS}
        total={STUDY_PLAN_FI2_TOTAL}
        member={member}
      />

      <section style={{ marginTop: 30 }}>
        <h2>The rules of the plan</h2>
        <div className="cards">
          <div className="card">
            <h3>Short beats long</h3>
            <p>
              Five 45-minute sessions a week beat one five-hour Sunday. The plan assumes a
              working adult&apos;s calendar — because its author has one.
            </p>
          </div>
          <div className="card">
            <h3>The error log is the plan</h3>
            <p>
              Every miss, everywhere — packs, games, sims — goes in the log with its citation.
              Weeks 7–8 are mostly the log coming back at you.
            </p>
          </div>
          <div className="card">
            <h3>Open book is a skill</h3>
            <p>
              Exam 67 lets you bring the code. The winners aren&apos;t the ones who memorized it
              — they&apos;re the ones who can find anything in it in under a minute.
            </p>
          </div>
        </div>
      </section>

      <p style={{ marginTop: 16 }}>
        <Link href={`/practice/${cert}`}>← Back to the {pShort} practice page</Link>
      </p>
    </>
  );
}
