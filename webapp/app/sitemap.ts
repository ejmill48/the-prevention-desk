import type { MetadataRoute } from "next";
import { CERT_ORDER } from "@/lib/certs";
import { BRIEFINGS } from "@/lib/todays-briefing";
import { COLORING_PAGES } from "@/lib/kids";

/**
 * Public pages only — gated routes (profile, archive, system/sim practice)
 * stay out of the index. URLs are ABSOLUTE (Fresh-Eyes #2 FE8-01: the
 * served sitemap printed relative <loc> values, which is invalid for
 * submission — the production origin is the metadataBase origin).
 */
const ORIGIN = "https://thepreventiondesk.com";

/**
 * AD-3 adjudication (FIX-5, Oct 26, 2026): the omissions below are
 * DECISIONS, recorded here so each reads as one. A route joins this
 * list only with its reason; a route that gains a public posture
 * leaves it in the same change that changes the posture.
 *
 * - /diagnostic — member surface; the page itself declares robots
 *   noindex ("Member/utility surface — noindex by class", SEO census
 *   standard). A noindex URL is never submitted.
 * - /diagnostic/mini — public free door by ruling (it sits in
 *   GATE_PUBLIC_PATHS), but it also declares robots noindex: indexing
 *   follows the diagnostic family's posture until the launch sitting
 *   flips the family's posture as one decision (the page's own
 *   header states this).
 * - /terms · /privacy · /refund — Paddle-verification aliases: each
 *   renders the consolidated legal page and declares its canonical
 *   as /legal#terms · /legal#privacy · /legal#refunds. The canonical
 *   /legal IS listed; a sitemap carries canonicals, never aliases.
 * - /qotd/archive — PLUS member shelf: the server serves zero
 *   question data without PLUS, the page is noindex by class, and
 *   robots.txt disallows it outright.
 * - /library — the member's own shelf, noindex by class (its page
 *   metadata says so in terms). The public Library surface is
 *   /library/posters, which IS listed.
 * - /library/exam-day-checklist · /library/starter-10 ·
 *   /library/tab-highlight — member-gated Desk List starter masters:
 *   the master text is never serialized to a signed-out response,
 *   and each page is noindex by class.
 * - /library/collections/[id] — a dynamic per-crew route: no literal
 *   URL exists to list, it is noindex by class, and its content
 *   resolves only through the reader's own entitlements.
 * - /cert/fi1/tab-map — free door behind the gate by design (NOT in
 *   GATE_PUBLIC_PATHS; its posting check-off is Eric's), and the
 *   page declares robots noindex under the same diagnostic-family
 *   posture as /diagnostic/mini above.
 * - /diagnostic/b1-probe — the B1 bonus probe (G-23, Oct 29, 2026):
 *   a diagnostic-family member surface and a demand probe, not an
 *   indexable desk; the page declares robots noindex under the same
 *   family posture as /diagnostic/mini above.
 */

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/cadet", "/cadet/academy", "/cadet/emt-class", "/get-hired", "/start-here", "/fire-education", "/kids-corner", "/kids-corner/games/spot-the-fire-hazard", "/kids-corner/games/firefighter-gear-match", "/kids-corner/games/escape-plan-challenge", "/kids-corner/games/drive-the-fire-truck", "/kids-corner/games/junior-fire-inspector", "/kids-corner/coloring", "/kids-corner/meet-the-crew", "/kids-corner/certificate", "/kids-corner/passport", "/kids-corner/escape-plan", "/kids-corner/station-tour", "/kids-corner/lessons", "/kids-corner/lessons/lesson-1", "/kids-corner/lessons/lesson-2", "/kids-corner/lessons/lesson-3", "/kids-corner/lessons/lesson-4", "/kids-corner/lessons/lesson-5", "/kids-corner/lessons/lesson-6", "/kids-corner/lessons/lesson-7", "/kids-corner/lessons/lesson-8", "/kids-corner/lessons/lesson-9", "/kids-corner/lessons/lesson-10", "/kids-corner/stories", "/kids-corner/stories/story-1", "/kids-corner/stories/story-2", "/kids-corner/stories/story-3", "/kids-corner/stories/story-4", "/kids-corner/stories/story-5", "/kids-corner/stories/story-6", "/kids-corner/stories/story-7", "/kids-corner/stories/story-8", "/kids-corner/stories/story-9", "/kids-corner/library", "/kids-corner/library/meeting-place-worksheet", "/kids-corner/library/home-safety-checklist", "/kids-corner/library/vocabulary", "/kids-corner/library/bingo", "/kids-corner/educators", "/kids-corner/educators/tour-activity-sheet", "/products", "/store", "/store/ff1", "/store/ff2", "/store/emt", "/store/hazmat-awareness", "/store/ops", "/store/technician", "/store/fi1", "/store/fi2", "/store/cfi", "/store/all-access", "/store/bundles", "/store/department", "/test-your-knowledge", "/station-store", "/membership", "/help", "/calculators", "/legal", "/one-pager", "/about", "/seat-assignment", "/kit/ff1", "/kit/fi2",
    // Site-Tree Migration folds (Oct 21, 2026): the surviving public
    // leaves the baked site tree carried — flashcards (member-gated
    // decks behind a public page), the Library posters, the Code Watch.
    "/flashcards", "/library/posters", "/code-watch",
    // Organization Pass Lane 1 (Oct 30, 2026): the certification
    // choosers — the landing of every multi-credential tab.
    "/cert/firefighter", "/cert/fire-inspector", "/cert/hazmat",
    // Panel 1 Defect 7 cure (Oct 22, 2026): flagship public doors the
    // sitemap omitted — the Training Lab hub and its seven literal
    // sub-doors (the [activity] instances stay out: gated member/PLUS
    // surfaces), Departments, the three Lab-adjacent teaching doors,
    // the CFI bridge, and the Daily Board. Every route verified on
    // disk + served 200 before being added.
    // LAUNCH STATE (Gate-Off Readiness Ledger, Oct 26, 2026): the
    // accuracy-held Lab games (clear-path · fix-the-work · mark-stem
    // · right-hospital · name-that-knot) are out of the sitemap while
    // they are out of the launch (LAUNCH_HIDDEN_LAB) — each returns
    // to this list with its accuracy pass.
    // Game Deposits (Nov 11, 2026): out on the same rule — the
    // placement index gated in the fold on the seat's SIDE A ruling
    // (the internal registry; LAUNCH_HIDDEN_LAB), its route serving
    // the withheld face meanwhile; it returns to this list the day
    // the registry's gate lifts.
    // Placement Batch 1 (Oct 28, 2026): /lab/studio is out — the TO
    // Configurator re-homed to the Training Officer tab and the old
    // route answers 308; a sitemap lists canonical served faces, and
    // the new home is a noindex granted surface, listed nowhere here.
    // Three Placement Faces (Oct 29, 2026): /lab/crew-shift joins
    // the formats set — the Crew Shift presence face, seat-settled
    // home in the Lab room; /cert/hazmat-awareness/erg-chase joins
    // hazmatRoutes below (ERG Chase presence face on the Awareness
    // desk's lab shelf). Both verified on disk + served in the
    // build rig, per this list's rule.
    "/lab", "/lab/red-tag", "/lab/size-up", "/lab/kit-check", "/lab/crew-shift", "/lab/casebook", "/lab/word-games", "/lab/voice-drills",
    "/departments", "/watch-me-first", "/why-rounds", "/walk-the-path", "/cert/cfi/bridge", "/daily-board",
    // Sourced-facts surfaces (Runs #35 + #41, Oct 26, 2026): the
    // edition checker and the dumps-vs.-Desk comparison page — both
    // verified on disk + served 200 in the build rig before being
    // added, per this list's rule. They ride the gate like the rest
    // of the estate until the launch sitting.
    "/edition-checker", "/dump-vs-desk",
    // Proof-Artifact Wave 1 (Oct 26, 2026): the public corrections
    // log + its policy page (Artifact D) and the published maps
    // (Artifact B) — each verified on disk + served 200 in the build
    // rig before being added, per this list's rule. PUBLIC CLAIM
    // surfaces: they publish at gate-off on Eric's pass and ride the
    // gate like the rest of the estate until then. The worked-sample
    // routes (Artifact C) join through certRoutes below, beside
    // their parent sample doors.
    // Corrections family conform (Nov 3, 2026): the public
    // "Report a Content Error" intake joins beside its family —
    // the /corrections face itself now carries both the Public
    // Challenge Log and the Corrections Register.
    "/corrections", "/corrections/report", "/corrections-policy", "/maps",
    "/profession", "/profile/success", "/profile/success/hiring-road",
    "/profile/success/interviews", "/profile/success/resume",
    "/profile/success/watch-outs", "/profile/success/inspector-career",
    // Seat disposition (Oct 29, 2026): the seven Hiring Road stage
    // rooms join beside their parents — the guides' public posture
    // governs (the nested success layout's indexable robots override
    // and the robots.ts Allow carve-out land in this same change).
    // Slugs are ROAD_STAGES' own, the same set generateStaticParams
    // serves: application · written-testing · physical ·
    // background-investigation · oral-board · conditional-offer ·
    // long-middle.
    "/profile/success/hiring-road/application",
    "/profile/success/hiring-road/written-testing",
    "/profile/success/hiring-road/physical",
    "/profile/success/hiring-road/background-investigation",
    "/profile/success/hiring-road/oral-board",
    "/profile/success/hiring-road/conditional-offer",
    "/profile/success/hiring-road/long-middle",
    "/profession/wellbeing", "/profession/wellbeing/help-now", "/profession/wellbeing/resources",
    // SEO census cure (Oct 23, 2026): the Mental Health Briefing Stage 1
    // surfaces the hand-kept list had missed — W3/W4/W5/W7 + the Today's
    // Briefing hub (its articles derive from data below). All public by
    // design at gate-off (no-login posture, Phase 18 evidence).
    "/profession/wellbeing/families", "/profession/wellbeing/helping-a-brother",
    "/profession/wellbeing/job-and-mind", "/profession/wellbeing/support-systems",
    "/profession/wellbeing/todays-briefing",
    // SEO follow-on sweep (Oct 23, 2026): the Mental Health Briefing
    // Stage 2 surfaces that landed after the census froze — W8 support
    // plan, Leadership, Family Rhythms, and the §6 Stress Reflection
    // tool. Their briefing articles derive from data below, as before.
    "/profession/wellbeing/support-plan", "/profession/wellbeing/leadership",
    "/profession/wellbeing/family-rhythms",
    "/profession/wellbeing/stress-reflection",
    // SEO mini-pass (Oct 23, 2026): the remaining §6 Mental Health
    // Briefing tools that settled after the follow-on sweep — Shift
    // Recovery Planner, Sleep Routine Builder, Guided Breathing, and
    // Grounding. The wellbeing family is now complete in this list.
    "/profession/wellbeing/shift-recovery", "/profession/wellbeing/sleep-routine",
    "/profession/wellbeing/guided-breathing",
    "/profession/wellbeing/grounding",
    // AD-3 adjudication (FIX-5, Oct 26, 2026): public-by-design
    // surfaces the hand-kept list had missed, each verified on disk
    // before being added, per this list's rule. /qotd — the Daily
    // Size-Up, the Desk's daily public surface: full OG metadata and
    // a canonical, no noindex (its archive stays out — see the
    // adjudication note at the top of this file). /reviews — the
    // First Seven review surface, public BY DESIGN: the program
    // publishes there precisely because Google and Meta ban
    // comp-incentivized reviews on their surfaces; SEO metadata, no
    // noindex. /gift — the public gift door (the narrow gift
    // exception, Eric, Oct 24, 2026): canonical + description, no
    // noindex, renders signed-out with account CTAs, the same buyer
    // posture as the listed /products.
    "/qotd", "/reviews", "/gift",
    // AD-3 adjudication (FIX-5, Oct 26, 2026): the First Read free
    // method doors (Run #32 family) — "the method is free, the bank
    // never is": each carries a canonical + description and NO
    // noindex, and the EMT parent's public placement was approved by
    // Eric at the seat (Oct 25, 2026) to go public at gate-off with
    // the launch surfaces. The family's fourth door, the Tab Map,
    // stays out — it declares noindex under the diagnostic-family
    // posture (see the adjudication note at the top of this file).
    "/cert/cfi/first-read", "/cert/fi1/first-read", "/emt/first-read"].map((path) => ({
    url: `${ORIGIN}${path || "/"}`,
    changeFrequency: "weekly" as const,
  }));
  // Derived, never hand-listed (SEO census, Oct 23, 2026): Today's
  // Briefing articles from their data of record, and the twenty Kids
  // Corner coloring sheets from theirs — the same derivation discipline
  // the cert routes below already used, so a new briefing or sheet
  // enters the map in the change that adds it.
  const briefingRoutes = BRIEFINGS.map((b) => ({
    url: `${ORIGIN}/profession/wellbeing/todays-briefing/${b.slug}`,
    changeFrequency: "weekly" as const,
  }));
  const coloringRoutes = COLORING_PAGES.map((s) => ({
    url: `${ORIGIN}/kids-corner/coloring/${s.id}`,
    changeFrequency: "weekly" as const,
  }));
  // Kids Tranche 4 (Oct 23, 2026): the Online Coloring Station doors,
  // one per sheet, derived from the same data of record.
  const coloringPlayRoutes = COLORING_PAGES.map((s) => ({
    url: `${ORIGIN}/kids-corner/coloring/${s.id}/color`,
    changeFrequency: "weekly" as const,
  }));
  const certRoutes = CERT_ORDER.flatMap((slug) => [
    { url: `${ORIGIN}/cert/${slug}`, changeFrequency: "weekly" as const },
    { url: `${ORIGIN}/practice/${slug}`, changeFrequency: "weekly" as const },
    // Proof-Artifact Wave 1, Artifact C (Oct 26, 2026): the worked
    // sample — the parent door's own child, same public free-door
    // class, verified served 200 for all six certs in the build rig.
    { url: `${ORIGIN}/practice/${slug}/worked`, changeFrequency: "weekly" as const },
  ]);
  // The in-development desks (HazMat pair + Driver/Operator) are public
  // cert pages (no practice routes exist for them — nothing to index there).
  const hazmatRoutes = ["/cert/hazmat-awareness", "/cert/hazmat-awareness/practicals", "/cert/hazmat-awareness/test-day", "/cert/hazmat-awareness/erg-drill", "/cert/hazmat-awareness/erg-chase", "/cert/hazmat-awareness/photo-id", "/cert/hazmat-operations", "/cert/hazmat-operations/photo-id", "/cert/driver-operator", "/cert/fire-officer-1", "/practicals"].map((path) => ({
    url: `${ORIGIN}${path}`,
    changeFrequency: "weekly" as const,
  }));
  return [...staticRoutes, ...briefingRoutes, ...coloringRoutes, ...coloringPlayRoutes, ...certRoutes, ...hazmatRoutes];
}
