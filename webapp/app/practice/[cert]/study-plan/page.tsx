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
import {
  STUDY_PLAN_DRAFTS,
  isStudyPlanDraftLive,
  visibleStudyPlanWeeks,
} from "@/lib/study-plan-drafts";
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
 * progress record (pd_plan_fi2). FI-I/CFI-I drafts were staged behind
 * an explicit closed gate (see PlanGate) until Eric's accuracy pass
 * landed Nov 7, 2026; the gate flipped then, and the render path
 * below landed Dec 28, 2026 (Row 7-family cure 3) — FI-II behavior
 * is unchanged.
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
  const info = CERTS[cert];
  const pShort = info.productShort ?? info.short;
  // DRAFT GATE — FLIPPED (Eric's accuracy pass, Nov 7, 2026, 20:33
  // PST; WG-06): the FI-I and CFI-I study plans staged in
  // lib/study-plan-drafts.ts passed whole; STUDY_PLAN_DRAFT_LIVE
  // stands true for both and both slugs joined STUDY_PLAN_LIVE
  // (lib/launch-state.ts) in the same change. The render below is
  // the generalized serialization the gate always prescribed —
  // member ? full weeks : Week 1 alone, via visibleStudyPlanWeeks +
  // STUDY_PLAN_DRAFTS[cert] and the generalized StudyPlanChecklist
  // props, the staging shape of components/StudyPlanDraftPreview.tsx
  // with its draft banner swapped for the live header. It landed
  // Dec 28, 2026 (seat charge, Row 7-family cure 3): until then this
  // branch still notFound()ed unconditionally after the live check,
  // so the passed plans 404'd while every record said live — the
  // records-disagree defect QA's Inc398 rendered check caught at
  // served grain. Behind a closed gate (either flag ever false
  // again) the route is the designed soft-404, as before.
  if (cert === "fi1" || cert === "cfi") {
    if (!isStudyPlanDraftLive(cert)) notFound();
    const plan = STUDY_PLAN_DRAFTS[cert];
    const draftAccess = await getServerAccess();
    const draftMember = draftAccess.user !== null;
    const draftWeeks = visibleStudyPlanWeeks(plan.weeks, draftMember);
    const firstFullWeek = plan.meta.totalWeeks > 1 ? 2 : 1;
    return (
      <>
        <p className="qotd-domain">{info.productName ?? info.name} · Study plan</p>
        <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>
          🗓️ {plan.meta.planLabel}
        </h1>
        <p className="lede" style={{ maxWidth: 680 }}>
          {plan.meta.exam.name} — {plan.meta.exam.questions} questions, {plan.meta.exam.hours}{" "}
          hours, open book. References: {plan.meta.exam.references}. Check tasks off as you
          finish them — your progress saves on this device, where anyone who uses this
          browser can see and change it; signing out clears it.{" "}
          <b>Week 1 is open to everyone; the full plan is member content.</b>
        </p>
        <p className="cite" style={{ maxWidth: 680 }}>
          {plan.meta.scopeNote}
        </p>

        <StudyPlanChecklist
          weeks={draftWeeks}
          allKeys={plan.keys}
          total={plan.total}
          member={draftMember}
          storageKey={plan.meta.storageKey}
          totalWeeks={plan.meta.totalWeeks}
          fullPlanHeading={`Weeks ${firstFullWeek}–${plan.meta.totalWeeks} — the full plan`}
          fullPlanWeeksPhrase={`Weeks ${firstFullWeek}–${plan.meta.totalWeeks}`}
        />

        <p style={{ marginTop: 16 }}>
          <Link href={`/practice/${cert}`}>← Back to the {pShort} practice page</Link>
        </p>
      </>
    );
  }
  if (cert !== "fi2") notFound();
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
