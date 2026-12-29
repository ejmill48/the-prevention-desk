import StudyPlanChecklist from "@/components/StudyPlanChecklist";
import { visibleStudyPlanWeeks, type DraftStudyPlan } from "@/lib/study-plan-drafts";

/**
 * ============================================================================
 * STAGING ONLY — NOT ROUTED. DO NOT MOUNT IN ANY PAGE OR LAYOUT.
 * ============================================================================
 * Review surface for the DRAFT FI-I / CFI-I study plans in
 * lib/study-plan-drafts.ts (status: "draft", Eric accuracy pass
 * pending). This component is imported by NO route: it exists so the
 * page code Eric will approve at the gate flip is already written and
 * type-checked — a future reviewed change mounts the same rendering
 * (banner swapped for the live header, weeks sliced by
 * visibleStudyPlanWeeks behind isStudyPlanDraftLive) in
 * app/practice/[cert]/study-plan/page.tsx. Until then the route
 * notFound()s fi1/cfi and this file ships in no response.
 * ============================================================================
 */
export default function StudyPlanDraftPreview({
  plan,
  member,
}: {
  plan: DraftStudyPlan;
  member: boolean;
}) {
  const weeks = visibleStudyPlanWeeks(plan.weeks, member);
  const first = plan.meta.totalWeeks > 1 ? 2 : 1;
  return (
    <>
      <div className="locknote" role="note">
        ⚠️ DRAFT — STAGED FOR ERIC&apos;S ACCURACY PASS. NOT FINAL, NOT LIVE.
        <br />
        {plan.meta.planLabel} · Exam facts: {plan.meta.exam.name} · {plan.meta.exam.questions}{" "}
        questions · {plan.meta.exam.hours} hours · open book. Scope: {plan.meta.scopeNote}
      </div>
      <StudyPlanChecklist
        weeks={weeks}
        allKeys={plan.keys}
        total={plan.total}
        member={member}
        storageKey={plan.meta.storageKey}
        totalWeeks={plan.meta.totalWeeks}
        fullPlanHeading={`Weeks ${first}–${plan.meta.totalWeeks} — the full plan`}
        fullPlanWeeksPhrase={`Weeks ${first}–${plan.meta.totalWeeks}`}
      />
    </>
  );
}
