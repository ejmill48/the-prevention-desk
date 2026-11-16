import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

/**
 * Family Rhythms — For Families companion (Stage 2 build, Oct 23,
 * 2026; the family expansion surface: master prompt Phase 10 items
 * that W5 does not already carry — navigating schedule changes,
 * supporting healthy routines, family stress handled plainly, the
 * seasons of the job, and finding professional family support).
 *
 * SCOPE (fork Option B): household logistics, framing, and
 * navigation, at the level the fire service's family programs
 * publish. No relationship or parenting advice beyond published
 * family-program material (W5's standing discipline), no treatment
 * claims, nothing about any specific family. W5 remains the front
 * door and carries the DV Hotline's ruled landing; this page does
 * not duplicate it.
 *
 * TEST ENVIRONMENT ONLY; publication requires Eric's Gate 1 pass.
 */
export const metadata: Metadata = {
  title: "Family Rhythms: Schedules, Seasons, and the Long Haul",
  alternates: { canonical: "/profession/wellbeing/family-rhythms" },
  openGraph: {
    title: "Family Rhythms: Schedules, Seasons, and the Long Haul",
    description: "The companion to For Families: navigating schedule changes and bids, protecting sleep and routines as a household, the seasons of a responder's career, family stress handled plainly, and how families find professional support of their own.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Family Rhythms: Schedules, Seasons, and the Long Haul" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Family Rhythms: Schedules, Seasons, and the Long Haul",
    description: "The companion to For Families: navigating schedule changes and bids, protecting sleep and routines as a household, the seasons of a responder's career, family stress handled plainly, and how families find professional support of their own.",
    images: ["/og-image.png"],
  },
  description:
    "The companion to For Families: navigating schedule changes and bids, protecting sleep and routines as a household, the seasons of a responder's career, family stress handled plainly, and how families find professional support of their own.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function FamilyRhythmsPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <Link href="/profession/wellbeing/families">For Families</Link> ›{" "}
          <span aria-current="page">Family Rhythms</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🗓️ Family Rhythms</h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          The companion page to{" "}
          <Link href="/profession/wellbeing/families">For Families</Link> — that
          page is about the job arriving at your house. This one is about the
          household&apos;s own systems across the long haul: the schedule and
          its changes, the sleep and routines a family protects together, the
          seasons a career moves through, and where a family&apos;s own support
          comes from. Households differ; nothing here assumes yours looks like
          anyone else&apos;s.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-family-rhythms">
          <summary>
            <h2 style={{ margin: 0 }}>Navigating schedule changes</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Responder schedules don&apos;t just repeat — they change: shift
            bids, station transfers, promotion to a different rotation, overtime
            seasons, academy and training blocks. Each change lands on the
            household as a logistics problem first: childcare coverage, a
            commute, who handles mornings, which standing plans survive.
            Households that weather changes best treat them as moves, not
            surprises — a shared calendar everyone can see, the standing plan
            written down instead of held in one person&apos;s head, and a
            renegotiation of who-does-what done on a calm day, before the new
            rotation starts, rather than discovered at 6 a.m. on the first
            shift.
          </p>
          <p>
            The other piece is information timing. A bid result, a probable
            transfer, a heavy overtime month — the household does better
            hearing it early and uncertain than late and final. &quot;This
            might change in March; here&apos;s what it would mean&quot; gives a
            family months of low-grade adjustment. The same news in the week it
            happens arrives as a crisis that didn&apos;t have to be one.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-family-rhythms">
          <summary>
            <h2 style={{ margin: 0 }}>Protecting sleep and routines — the household half</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Day sleep is a household project, not an individual one. The
            blackout curtains are the easy part; the real system is agreement:
            the quiet hours everyone knows, the doorbell and phone conventions,
            the kids briefed at their level, the errands batched outside the
            sleep window where life allows. It never works perfectly — houses
            are loud and life is louder — but the households in the family
            programs&apos; materials describe the difference between
            &quot;sleep is protected here&quot; as a shared rule and sleep as
            something the responder negotiates for daily. The first version
            survives a bad week. The second one is a recurring argument wearing
            a sleep mask.
          </p>
          <p>
            Routines run the same way. The standing anchors — the meal that
            happens regardless of the rotation, the weekly thing that
            doesn&apos;t get traded away — are household infrastructure. The{" "}
            <Link href="/profession/wellbeing/todays-briefing/routines-that-survive-shift-work">
              routines briefing
            </Link>{" "}
            in this section covers the responder&apos;s half of that
            construction; it works because a household built it together.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-family-rhythms">
          <summary>
            <h2 style={{ margin: 0 }}>The seasons of the job</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            A responder career has seasons a household can learn to read. The
            first year — the process, the academy, probation — is its own
            weather, and this section has{" "}
            <Link href="/profession/wellbeing/todays-briefing/the-first-year">
              a briefing written for it
            </Link>
            .</p><p> Then the long middle: competence, routine, the years where the
            job is simply the shape of life, punctuated by the hard dates every
            calendar carries —{" "}
            <Link href="/profession/wellbeing/todays-briefing/hard-dates">
              anniversaries, holidays, and the heavy squares
            </Link>{" "}
            get their own briefing too. Promotions and specialty assignments
            reopen the schedule questions each time.</p><p> And late career brings its
            own transition, planned or not. None of these seasons is a problem
            to solve. They are a climate to dress for, and households that name
            the season they&apos;re in argue less about the weather.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-family-rhythms">
          <summary>
            <h2 style={{ margin: 0 }}>Family stress, handled plainly</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Households under load — a hard season, a schedule upheaval, money
            tight around a process year — mostly need the same things the
            responder side needs: the load named out loud, the systems adjusted
            on a calm day, and the doors used early instead of eventually.
            Stress in a responder household is not a sign the household is doing
            the job wrong; it is the predictable friction of an unpredictable
            profession, and the family programs that publish in this area treat
            it as terrain, not failure.
          </p>
<p>
            The household&apos;s support systems — EAP, Share the Load, Responder Health
            — stand whole in{" "}
            <Link href="/profession/wellbeing/families">For Families</Link>.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-family-rhythms">
          <summary>
            <h2 style={{ margin: 0 }}>Finding professional family support</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            When a family wants a professional of its own — a counselor for the
            household, support through a hard season — the routes are ordinary
            ones, used in this order by most families: the EAP first (free
            sessions, household coverage, and a referral onward if more is
            wanted), then the{" "}
            <Link href="/profession/wellbeing/resources">Resource Directory</Link>{" "}
            in this section, where every organization is listed with who
            it&apos;s for stated on the entry — several name families
            explicitly. The directory is verified, not endorsed: a listing
            means the facts checked out against the organization&apos;s own
            page, and this Desk has no affiliation with the organizations
            listed.
          </p>
          <p>
            And if the hard thing at home is home itself — if what you&apos;re
            living with is control, intimidation, or violence — the{" "}
            <Link href="/profession/wellbeing/families">For Families</Link> page
            carries the National Domestic Violence Hotline in full, where it
            belongs: 1-800-799-SAFE (7233), text START to 88788, thehotline.org.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Sources: NVFC Share the Load family materials (nvfc.org/help) ·
          National Fallen Firefighters Foundation family programs (firehero.org)
          · the family-facing descriptions of the organizations listed in this
          section&apos;s Resource Directory.
        </p>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </>
  );
}
