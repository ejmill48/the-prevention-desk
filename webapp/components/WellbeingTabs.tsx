import Link from "next/link";

/**
 * The Mental Health Briefing section tab row — one shared component so
 * every Briefing page carries the same sub-nav (Stage 1, 2026-10-22:
 * the row grows from the original three tabs to the full Stage 1 shelf
 * as W4/W3/W7/W5 and Today's Briefing land in the test environment).
 * Chrome only — no page copy lives here.
 */
const TABS: readonly { label: string; href: string }[] = [
  { label: "Mental Health Debriefing", href: "/profession/wellbeing" },
  { label: "Help Now", href: "/profession/wellbeing/help-now" },
  { label: "Today's Briefing", href: "/profession/wellbeing/todays-briefing" },
  { label: "Support Systems", href: "/profession/wellbeing/support-systems" },
  { label: "The Job and Your Mind", href: "/profession/wellbeing/job-and-mind" },
  { label: "Brother/Sister", href: "/profession/wellbeing/helping-a-brother" },
  { label: "For Families", href: "/profession/wellbeing/families" },
  { label: "Family Rhythms", href: "/profession/wellbeing/family-rhythms" },
  { label: "Your Support Plan", href: "/profession/wellbeing/support-plan" },
  { label: "Stress Reflection", href: "/profession/wellbeing/stress-reflection" },
  { label: "Shift Recovery", href: "/profession/wellbeing/shift-recovery" },
  { label: "Sleep Routine", href: "/profession/wellbeing/sleep-routine" },
  { label: "Guided Breathing", href: "/profession/wellbeing/guided-breathing" },
  { label: "Grounding", href: "/profession/wellbeing/grounding" },
  { label: "Leadership", href: "/profession/wellbeing/leadership" },
  { label: "Resources", href: "/profession/wellbeing/resources" },
];

export default function WellbeingTabs({ current }: { current?: string }) {
  return (
    <nav className="tabs" aria-label="Mental Health Debriefing — pages">
      {TABS.map((t) => (
        <Link
          key={t.href}
          className="tab"
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
