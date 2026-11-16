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
  type PlanWeek,
} from "@/lib/study-plan-fi2";
import {
  isStudyPlanDraftLive,
  STUDY_PLAN_DRAFTS,
  visibleStudyPlanWeeks,
  type StudyPlanDraftSlug,
} from "@/lib/study-plan-drafts";
import { STUDY_PLAN_TOURS, type StudyPlanTourSlug } from "@/lib/study-plan-tours";
import type { Metadata } from "next";
import type { ReactNode } from "react";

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
 *
 * THE FLIP (Nov 13, 2026 — Eric's accuracy pass on all five plans,
 * seat ruling 19:22 PST): the pass landed whole — FI-I + CFI from
 * the cured pack (files/Eric Review Pack - STUDY PLANS FI-I + CFI
 * Accuracy Pass - CURED - 2026-11-13.md · 310a6289…) and FF-I ·
 * FF-II · EMT from Division's authoring (files/Study Plans -
 * FF-I, FF-II, EMT (Authored to the FI-II Form) - Division -
 * 2026-11-13.md · 313965f5…, PLI-sustained). The gate branch below
 * now renders the draft plans live (the generalized serialization
 * this route always prescribed), and the three Division tours
 * (lib/study-plan-tours.ts) render beside them; all five slugs
 * stand in STUDY_PLAN_LIVE. FI-II behavior is unchanged.
 */
export default function StudyPlanPage(props: PageProps<"/practice/[cert]/study-plan">) {
  return (
    <section>
      <Suspense fallback={<p className="lede">Hold on — you are being dispatched. Checking your account; the plan opens next.</p>}>
        <PlanGate params={props.params} />
      </Suspense>
    </section>
  );
}

/** The standing house note for a live plan's lede — the FI-II
 *  render's own sentence for the same serialization mechanism,
 *  carried verbatim to every plan the flip seats. */
const HOUSE_PLAN_NOTE = (
  <>
    Check tasks off as you finish them — your progress saves on this device, where anyone
    who uses this browser can see and change it; signing out clears it.{" "}
    <b>Week 1 is open to everyone; the full plan is member content.</b>
  </>
);

/** The shared live-plan render (the flip's form, Nov 13, 2026):
 *  the StudyPlanDraftPreview staging shape with its draft banner
 *  swapped for the live header — domain line, plan label, facts
 *  lede, and the generalized checklist behind the member
 *  serialization (Week 1 open; the full plan only in a signed-in
 *  member's response). FI-II keeps its own bespoke render below;
 *  every other live plan renders here. */
function LivePlan({
  cert,
  planLabel,
  lede,
  weeks,
  allKeys,
  total,
  member,
  storageKey,
  totalWeeks,
}: {
  cert: string;
  planLabel: string;
  lede: ReactNode;
  weeks: PlanWeek[];
  allKeys: string[];
  total: number;
  member: boolean;
  storageKey: string;
  totalWeeks: number;
}) {
  const info = CERTS[cert as keyof typeof CERTS];
  const pShort = info.productShort ?? info.short;
  const first = totalWeeks > 1 ? 2 : 1;
  return (
    <>
      <p className="qotd-domain">{info.productName ?? info.name} · Study plan</p>
      <h1 style={{ fontSize: "2.2rem", margin: "8px 0 10px" }}>🗓️ {planLabel}</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        {lede}
      </p>

      <StudyPlanChecklist
        weeks={weeks}
        allKeys={allKeys}
        total={total}
        member={member}
        storageKey={storageKey}
        totalWeeks={totalWeeks}
        fullPlanHeading={`Weeks ${first}–${totalWeeks} — the full plan`}
        fullPlanWeeksPhrase={`Weeks ${first}–${totalWeeks}`}
      />

      <p style={{ marginTop: 16 }}>
        <Link href={`/practice/${cert}`}>← Back to the {pShort} practice page</Link>
      </p>
    </>
  );
}

async function PlanGate({ params }: { params: Promise<{ cert: string }> }) {
  await connection();
  const { cert } = await params;
  if (!isCertSlug(cert)) notFound();
  // DRAFT GATE (2026-10-22, Worker A) — FLIPPED Nov 13, 2026.
  // FI-I and CFI-I study plans were staged as DRAFTS in
  // lib/study-plan-drafts.ts (status: "draft") for Eric's reserved
  // accuracy pass; the flags flipped on his Nov 7, 2026 pass and
  // the slugs joined STUDY_PLAN_LIVE then, but this branch still
  // notFound()ed — the generalized draft serialization had not
  // landed, and a live draft 404'd rather than serving
  // unserialized content. Eric's Nov 13, 2026 accuracy pass on
  // all five plans (seat ruling, 19:22 PST) completes the FINISH
  // this gate always prescribed: the branch now renders the draft
  // plan with the same server serialization as FI-II (member ?
  // full weeks : Week 1 alone, via visibleStudyPlanWeeks) through
  // the shared LivePlan render — the StudyPlanDraftPreview
  // staging shape with its banner swapped for the live header.
  if (cert === "fi1" || cert === "cfi") {
    if (!isStudyPlanDraftLive(cert)) notFound();
    const plan = STUDY_PLAN_DRAFTS[cert as StudyPlanDraftSlug];
    const access = await getServerAccess();
    const member = access.user !== null;
    const weeks = visibleStudyPlanWeeks(plan.weeks, member);
    return (
      <LivePlan
        cert={cert}
        planLabel={plan.meta.planLabel}
        lede={
          <>
            {plan.meta.exam.name} · {plan.meta.exam.questions} questions ·{" "}
            {plan.meta.exam.hours} hours · open book. {plan.meta.scopeNote}{" "}
            {HOUSE_PLAN_NOTE}
          </>
        }
        weeks={weeks}
        allKeys={plan.keys}
        total={plan.total}
        member={member}
        storageKey={plan.meta.storageKey}
        totalWeeks={plan.meta.totalWeeks}
      />
    );
  }
  // THE DIVISION TOURS (Nov 13, 2026): FF-I · FF-II · EMT plans,
  // authored by Division to the FI-II form (lib/study-plan-tours.ts),
  // PLI-sustained, passed whole in the same Nov 13 accuracy pass.
  // Closed-book plans — recall reps only, per the exam-format
  // basis of record. Same serialization, same shared render.
  if (cert === "ff1" || cert === "ff2" || cert === "emt") {
    const plan = STUDY_PLAN_TOURS[cert as StudyPlanTourSlug];
    const access = await getServerAccess();
    const member = access.user !== null;
    const weeks = visibleStudyPlanWeeks(plan.weeks, member);
    return (
      <LivePlan
        cert={cert}
        planLabel={plan.meta.planLabel}
        lede={
          <>
            {plan.meta.weighting} {HOUSE_PLAN_NOTE}
          </>
        }
        weeks={weeks}
        allKeys={plan.keys}
        total={plan.total}
        member={member}
        storageKey={plan.meta.storageKey}
        totalWeeks={plan.meta.totalWeeks}
      />
    );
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
