import type { Metadata } from "next";
import Link from "next/link";
import WellbeingTabs from "@/components/WellbeingTabs";
import WellbeingDoorSync from "@/components/WellbeingDoorSync";

/**
 * W5 — For Families (Stage 1 test build, D-7, Oct 22, 2026).
 *
 * Authored to IA spec §B2 W5 under fork Option B: described with
 * care and without melodrama; no relationship or parenting advice
 * beyond published family-program material; nothing about any
 * specific family's situation.
 *
 * THE DV HOTLINE LANDS HERE — standing ruling (Expansion Batch
 * Sheet 6, Oct 21, 2026; carried in the W4 draft module's exclusion
 * record): the National Domestic Violence Hotline entry's named
 * landing spot is W5. Entry verified against the organization's own
 * pages Oct 21, 2026: call 1.800.799.SAFE (7233) · text "START" to
 * 88788 · thehotline.org. It is NOT placed on W4, and its placement
 * on Help Now / the Directory remains a separate additions-item
 * ruling that has not been made — it appears on this page only.
 *
 * TEST ENVIRONMENT ONLY; publication requires Eric's Gate 1 pass.
 */
export const metadata: Metadata = {
  title: "For Families",
  alternates: { canonical: "/profession/wellbeing/families" },
  openGraph: {
    title: "For Families",
    description: "For the spouses, partners, and parents who carry this job home too: what the job does to a household, noticing in your person, how families get support, kids and the job — and the lines for when home itself is the emergency.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "For Families" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "For Families",
    description: "For the spouses, partners, and parents who carry this job home too: what the job does to a household, noticing in your person, how families get support, kids and the job — and the lines for when home itself is the emergency.",
    images: ["/og-image.png"],
  },
  description:
    "For the spouses, partners, and parents who carry this job home too: what the job does to a household, noticing in your person, how families get support, kids and the job — and the lines for when home itself is the emergency.",
};

const FRAMING =
  "This corner is support and resources, gathered for first responders and the people who love them. It isn’t therapy, diagnosis, or medical advice, and it doesn’t replace any of them. In crisis, call or text 988 (Suicide & Crisis Lifeline, US) — free, confidential, 24/7. You can also text HOME to 741741 (Crisis Text Line).";

export default function FamiliesPage() {
  return (
    <>
      <nav aria-label="Breadcrumb">
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          <Link href="/profession">The Profession</Link> ›{" "}
          <Link href="/profession/wellbeing">Mental Health Debriefing</Link> ›{" "}
          <span aria-current="page">For Families</span>
        </p>
      </nav>
      <WellbeingTabs />
      <WellbeingDoorSync />
      <section>
        <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>🏠 For Families</h1>
        <p className="lede">
          <b>{FRAMING}</b>
        </p>
        <p>
          This page is yours — not the responder&apos;s page with a family label on it.
          If you are the spouse, the partner, the parent of someone who does this work,
          the job is part of your household&apos;s life too, and the support systems
          were built knowing that. Nothing here requires you to be anything, sign up
          for anything, or explain yourself to anyone.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-families">
          <summary>
            <h2 style={{ margin: 0 }}>What the job does to a household</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Start with the logistics, because they explain a lot of the rest. The
            schedule runs the house: 24-hour shifts, overtime that lands without
            asking, holidays and birthdays that fall on workdays in some years and
            not others, sleep that happens at noon behind blackout curtains. Plans in
            a responder household are written in pencil, and everybody in the house
            learns to hold them loosely — including the kids.
          </p>
          <p>
            Then there is what comes through the door. Families describe the
            after-shift quiet: your person is home, and not entirely home. Sometimes a
            call follows them — usually without its story attached, because the story
            isn&apos;t theirs to bring you and often isn&apos;t one they want in the
            house. What arrives instead is a mood, a shortness, a faraway look at
            dinner. That pattern is a known shape of this work, described across the
            fire service&apos;s family materials — it is not a mystery about your
            household, and it is not something your household caused.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-families">
          <summary>
            <h2 style={{ margin: 0 }}>Noticing in your person</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            You will usually see change before anyone at the station does, because you
            see the unguarded hours. The noticing discipline is the same one used
            across this section: observable changes from their normal — sleeping
            differently, a shorter fuse than the person you know, pulling back from
            family life, the off-duty things they loved going flat, dreading shifts
            they used to take in stride.{" "}
            <Link href="/profession/wellbeing/job-and-mind">The Job and Your Mind</Link>{" "}
            describes the same list from the responder&apos;s side.
          </p>
          <p>
            Noticing is not diagnosing, and it is not your job to decide what a change
            means. The conversation guidance in{" "}
            <Link href="/profession/wellbeing/helping-a-brother">
              When a Brother or Sister Is Struggling
            </Link>{" "}
            was written for coworkers, but its core is the same at a kitchen table:
            private, plain, care first, listen more than you talk — and if you are
            ever worried about suicide, the direct question is the right one, at
            home exactly as at the station.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-families">
          <summary>
            <h2 style={{ margin: 0 }}>Families get support too</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Household members are inside the fence of most of these systems, not
            outside it. An EAP typically extends to members of the employee&apos;s
            household, not only the employee — the{" "}
            <Link href="/profession/wellbeing/support-systems">Support Systems</Link>{" "}
            page explains how EAPs describe their own confidentiality and limits.
            Responder Health — (253) 243-3701 — is staffed by first responders and serves
            responders&apos; families as well as responders. The NVFC&apos;s Share the
            Load program gathers resources for responders <i>and their families</i>,
            and the National Fallen Firefighters Foundation&apos;s family programs
            stand behind fire service families in the worst circumstances and long
            after. The{" "}
            <Link href="/profession/wellbeing/resources">Resource Directory</Link>{" "}
            carries each of these with who it&apos;s for stated on the entry.
          </p>
          <p>
            Support for you is not a lesser claim on these systems. The household
            carries the job&apos;s weight in its own way, and the organizations above
            say so themselves — that is why their doors name families explicitly.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <details className="roomdoor wbdoor" name="wb-families">
          <summary>
            <h2 style={{ margin: 0 }}>Kids and the job</h2>
            <span className="roomdoor-chevron" aria-hidden="true">
              ↓
            </span>
          </summary>
          <div className="roomdoor-body">
          <p>
            Children in responder households absorb the job&apos;s shape early: the
            schedule, the goodbyes, the occasional story that makes the dinner table
            go quiet. What family programs publish comes down to a few steady things.
            Answer questions honestly at the level they were asked — a child who asks
            whether the job is dangerous is usually asking whether <i>you</i> are
            worried, and a calm, truthful answer serves better than a flat &quot;no&quot; they
            can hear through. Keep the household&apos;s routines as steady as the
            schedule allows; kids read steadiness as safety. And keep the worst
            details out of small ears — not by lying, but by letting the level of the
            answer match the size of the person asking.
          </p>
          <p>
            If a child is struggling — with the schedule, with worry about their
            parent, with anything — that is a family-support conversation, and the
            doors in the block above serve households, including yours, directly.
          </p>
                  </div>
        </details>
      </section>

      <section style={{ paddingTop: 0 }}>
        <article className="card">
          <h2>Keep going: Family Rhythms</h2>
          <p>
            The companion page to this one covers the household&apos;s own
            systems across the long haul — navigating schedule changes and
            bids, protecting sleep and routines as a family, the seasons of a
            career, and finding professional family support of your own.{" "}
            <Link href="/profession/wellbeing/family-rhythms">
              Open Family Rhythms →
            </Link>
          </p>
        </article>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>When home is the emergency</h2>
        <article className="card">
          <p>
            If the crisis is your person&apos;s, the crisis lines are one tap away and
            they take calls from family members too:{" "}
            <Link href="/profession/wellbeing/help-now">Help Now</Link> carries 988,
            the Crisis Text Line, and the full set, full-size.
          </p>
        </article>
        <article className="card" style={{ marginTop: 16 }}>
          <h3>National Domestic Violence Hotline</h3>
          <p className="crisis-num" style={{ fontSize: "1.15rem" }}>
            Call <b><a href="tel:+18007997233">1-800-799-SAFE (7233)</a></b> · text{" "}
            <b>START to 88788</b> · <a href="https://www.thehotline.org">thehotline.org</a>
          </p>
          <p>
            If home itself doesn&apos;t feel safe — if what you&apos;re living with is
            control, intimidation, or violence from a partner — this is the line built
            for it: free, confidential, 24/7, with advocates who can talk through your
            situation and what options exist near you. You do not have to be sure what
            to call what&apos;s happening before you call. That is most of what the
            call is for.
          </p>
        </article>
        <p style={{ color: "var(--slate)", fontSize: ".9rem" }}>
          Sources: NVFC Share the Load family materials (nvfc.org/help) · National
          Fallen Firefighters Foundation family programs (firehero.org) · National
          Domestic Violence Hotline (thehotline.org — entry verified against the
          organization&apos;s own pages, Oct 21, 2026).
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <p>
          This corner is support and resources — not therapy, diagnosis, or medical
          advice. In crisis, call or text <b>988</b> (Suicide &amp; Crisis Lifeline, US) — free, confidential, 24/7. You can also text <b>HOME to 741741</b> (Crisis Text Line).
        </p>
      </section>
    </>
  );
}
