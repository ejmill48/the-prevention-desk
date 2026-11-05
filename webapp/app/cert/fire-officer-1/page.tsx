import type { Metadata } from "next";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import Link from "next/link";
import TrackCoin from "@/components/TrackCoin";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";

/**
 * Fire Officer I desk — RESERVED (Eric's ruling via the CEO seat,
 * Oct 29, 2026). The desk stands on the Firefighter tab, after
 * Firefighter II, cross-doored from Officer Development (Training
 * Division). It enters as a reserved desk in the standalone-desk
 * form of the Driver/Operator (DO-1) and HazMat desks: a real,
 * navigable spot whose face states its true state — no products
 * exist for this desk yet, so this page carries no prices, no buy
 * buttons, no sample or practice CTAs, and no bank counts. The
 * packet SKUs stand at the ladder prices (Guide $59 / System $99 /
 * Kit $179) on the ruling alone, draft-side per the HazMat pattern:
 * they are NOT entered in lib/products.ts and no LS product exists
 * until the bank exists and passes (the HazMat pattern keeps a
 * pre-bank desk's SKUs out of the catalog entirely — lib/products.ts
 * carries no HazMat entry today). Facts are verified-record only:
 * the officer lineage is NFPA 1021 (Fire Officer) consolidating
 * into NFPA 1020 (2025) — the standard that combines NFPA 1021 +
 * NFPA 1041 (Instructor) and adds EMS Officer I–III (Currency
 * Register STD-05, verified); Fire Officer I's requirements carry
 * forward into 1020's officer chapters; states transition on their
 * own timelines, so the edition layering prints, never blurs —
 * the candidate builds to their AHJ's edition. Certification runs
 * through state / Pro Board / AHJ processes; NFPA does not certify.
 */
export const metadata: Metadata = {
  title: "Fire Officer I — The Prevention Desk",
  alternates: { canonical: "/cert/fire-officer-1" },
  openGraph: {
    title: "Fire Officer I — The Prevention Desk",
    description: "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is reserved — its spot on the Firefighter tab is held while its question bank builds.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Fire Officer I — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire Officer I — The Prevention Desk",
    description: "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is reserved — its spot on the Firefighter tab is held while its question bank builds.",
    images: ["/og-image.png"],
  },
  description:
    "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is reserved — its spot on the Firefighter tab is held while its question bank builds.",
};

export default function FireOfficer1Page() {
  return (
    <>
      <div className="hero">
        <PathwayDevice pathway="firefighter" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 1020 · Certification dashboard — reserved
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2) — no plate is assigned to this desk and no art of record exists, so the band carries its Presence-Law honest state. */}
        <TrackBand desk="fire-officer-1">
          <h1>Fire Officer I</h1>
        </TrackBand>
        <p className="lede">
          The company-officer desk: the first officer credential — leading the crew,
          running the first five minutes, and carrying the company&apos;s training,
          safety, and paperwork. This desk&apos;s spot on the firefighter ladder is
          held; its question bank is in build.
        </p>
        {/* S-4 (Family Law 5): a reserved desk — no adopted emblem
            cover exists yet, so the fire coin holds its track mark in
            the hero until its emblem exists. */}
        {coverFor("fire-officer-1") ? <CertCover slug="fire-officer-1" /> : <TrackCoin slug="fire-officer-1" />}
      </div>

      <div className="strip" aria-label="Desk facts">
        <span>Standard lineage: NFPA 1021 → NFPA 1020 (2025)</span>
        <span>Prerequisite: Firefighter II, typically</span>
        <span>Certification runs through your state / AHJ process</span>
        <span>Desk state: reserved — bank in build</span>
      </div>

      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip (Oct 19 P2 pattern) for the standalone desks. */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#certification", label: "The certification" },
          { href: "#standing", label: "Where this desk stands" },
          { href: "#pretest", label: "Pre-test" },
          { href: "#lab", label: "Training Lab" },
          { href: "#dispatch", label: "Ask the Desk" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk — this standalone desk carries
          the same line as the [slug] desks, beneath its DoorRow. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/edition-checker">
          📅 Is this edition current? Check the edition your exam keys to →
        </Link>
      </p>

      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line on every cert desk —
          this standalone desk carries the same line as the [slug]
          desks, beneath its checker door. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/code-watch">
          📰 The Code Watch — exam and code changes, dated as they land →
        </Link>
      </p>
      <section id="certification">
        <h2>What this certification is</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Fire Officer I is the first officer credential: it certifies that a
          firefighter can be trusted to lead a company — supervise the crew, take
          command of the single-company incident, deliver the shift&apos;s training,
          run the company-level inspection and community-risk work, and carry the
          administrative load that comes with the bugles. It is the promotional rung
          the firefighter ladder points at: the candidate is typically a
          Firefighter II on a promotion list or already acting up.
        </p>
        <div className="cards" style={{ marginTop: 20 }}>
          <article className="card acc-fo1">
            <span className="status">The standard</span>
            <h3>NFPA 1021, carried into NFPA 1020</h3>
            <p>
              Fire Officer lived for decades in NFPA 1021. The current consolidated
              standard is NFPA 1020 (2025) — it combines NFPA 1021 (Fire Officer)
              with NFPA 1041 (Fire Instructor) and adds the EMS Officer I–III line,
              and Fire Officer I&apos;s job performance requirements carry forward
              into it. Both layers print here, never blurred: many certifying
              entities still examine to NFPA 1021 today, and states are
              transitioning to 1020 on their own timelines — your AHJ&apos;s
              edition is the one your exam keys to.
            </p>
          </article>
          <article className="card acc-fo1">
            <span className="status">The textbooks</span>
            <h3>IFSTA&apos;s officer line</h3>
            <p>
              The officer texts are IFSTA&apos;s — the Company Officer line is the
              teaching text for this credential, and the Desk&apos;s library well
              (the IFSTA eLibrary) carries the officer titles the bank will be
              sourced and pinpointed against. A question bank is only as honest
              as its sourcing; this desk&apos;s sourcing pass runs before its
              first question is written, not after.
            </p>
          </article>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Who tests for it</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Working firefighters stepping up: lieutenants, acting officers, and
          Firefighter IIs on a promotion list. The certifying entity&apos;s course
          requirements typically ask for Firefighter II first — the officer
          credential builds on the senior-firefighter foundation, which is why
          this desk stands after Firefighter II on the ladder, and why its
          training home cross-doors from Officer Development in Training
          Division, where the officer practice line already lives.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>How certification actually happens</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Plainly: there is <b>no national Fire Officer I exam to book</b>, and
          NFPA does not certify anyone — NFPA writes the standard. Certification
          is issued by your state or AHJ accredited entity (IFSAC / Pro Board
          seals), usually at the end of a company-officer course, and the
          assessment is written plus practical: the officer candidate is
          evaluated on the job performance requirements, not on a single
          sitting. Your department&apos;s training division or your state fire
          academy office has the schedule and the edition in force.
        </p>
      </section>

      <section id="standing" style={{ paddingTop: 0 }}>
        <h2>Where this desk stands</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          This desk is <b>reserved</b> — its spot is held, and its face says so.
          The build runs in the open, in this order: Research &amp; Intelligence
          is mapping the source coverage now (the NFPA 1020 job-performance-
          requirement map for Fire Officer I, and the IFSTA officer texts in
          the Desk&apos;s library well). The question bank authors against that
          map, every item pinpointed to its source. The bank then takes the
          Desk&apos;s accuracy pass. Only when a bank exists and has passed do
          this desk&apos;s packets — its Study Guide, its Exam System, and its
          Jump Bag kit — leave draft and stand for sale, at the same ladder
          prices as every other desk. Until then there is nothing to buy here,
          and this page will not pretend otherwise.
        </p>
        <p style={{ marginTop: 14 }}>
          Want the word when this desk opens?{" "}
          <Link href="/signup?interest=fire-officer-1">Join the Desk List</Link>{" "}
          — and while the bank builds, the officer practice that already
          stands is one door over, in{" "}
          <Link href="/bureau/training-officer#officer-development">
            Officer Development
          </Link>
          .
        </p>
      </section>

      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. This desk is
          reserved (its bank is in build), so the spot sits after
          #standing, in the same honest state as the desk itself. */}
      <PreTestSpot certShort="Fire Officer I" tight />

      {/* Training Lab section (Lockdown Change 2, limb iv —
          Nov 3, 2026): training sections stand for ALL certs, and
          this desk was the one cert face of ten without one. Built
          in the standalone desks' form (HazMat / Driver/Operator):
          the Lab named whole, this desk's true state printed — no
          Lab pathway carries Fire Officer I yet, its bank is in
          build — and the officer practice that stands today doored
          at its named home, Officer Development. It sits where the
          pattern sits on the hand-built faces: after the pre-test
          spot, before the Dispatch section. */}
      <section id="lab" style={{ paddingTop: 0 }}>
        <h2>🧪 Training Lab — hands-on practice</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Hands-on reps, on the Lab&apos;s engines</h3>
          <p>
            The Training Lab is the Desk&apos;s hands-on wing — labeling engines,
            gate circuits, and timed drills: name the part, walk the system, put
            the call in the right shape. No Lab pathway carries Fire Officer I
            yet — this desk is reserved and its bank is in build, and its Lab
            section says so plainly. The Lab&apos;s pathways today are the rungs
            this desk&apos;s candidates already stand on: Firefighter, EMT, and
            Driver/Operator.
          </p>
          <p>
            The officer practice that already stands is this desk&apos;s
            training home, one door over in Training Division: the Ride-Up
            track and the officer shelves in{" "}
            <Link href="/bureau/training-officer#officer-development">
              Officer Development
            </Link>
            .
          </p>
          <p>
            <Link href="/lab">Open the Training Lab →</Link>
          </p>
        </div>
      </section>

      <section id="dispatch" style={{ paddingTop: 0 }}>
        <h2>🎓 Talk to Dispatch — the Desk&apos;s tutor</h2>
        <div className="card" style={{ marginTop: 16 }}>
          {/* R-3 EXTENSION CONFORM (Oct 29, 2026): Eric's removal
              order ("Get rid of the talking to dispatch", 20:39
              PDT) reads estate-wide (Main's R-3 scope extension,
              21:12 PDT). The printed tutor pitch that stood in
              this card — the "teaches only from…" prose + the
              tier sentence, hook line included — is OFF,
              entirely, the same cure as the homepage unit
              (components/TutorDemo.tsx, Charge 2's landing).
              What remains is the Dispatch DOOR and the honest
              state line in the stand-up face's own words; this
              desk's tutor-scope fact (joins when its bank lands
              and the corpus re-pins) rides in the state line.
              The door below is untouched. */}
          <p>
            Talk to Dispatch is still completing — the tutor stays dark until
            the Launch Sitting, and opens on its proving record. This
            desk&apos;s tutor scope joins when its bank lands and the tutor
            corpus re-pins.
          </p>
          <p>
            <ProfileDoorLink className="btn" href="/profile#ask-the-desk">
              Talk to Dispatch →
            </ProfileDoorLink>
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>⏱ Ten minutes or less — a complete session</h2>
        <div className="cards" style={{ marginTop: 16 }}>
          <article className="card">
            <h3>❓ The Daily Size-Up — about 2 minutes</h3>
            <p>
              One question, the why, and the citation.{" "}
              <Link href="/qotd">Answer today&apos;s Daily Size-Up →</Link>
            </p>
          </article>
          <article className="card">
            <h3>🎮 The 10-question sprint — about 5 minutes</h3>
            <p>
              Ten questions from the Desk&apos;s banks in the Mini-Exam — a complete session
              between calls. The games live in the Desk app.{" "}
              <a href="/app/">Start the 10-question sprint — in the Desk app →</a>
            </p>
          </article>
          <article className="card">
            <h3>🃏 Due cards — your Second Look — a few minutes</h3>
            <p>
              The questions you missed, brought back until you own them.{" "}
              <Link href="/profile">Review your due cards →</Link>
            </p>
          </article>
        </div>
      </section>

      <section id="next" style={{ paddingTop: 0 }}>
        <h2>Next on your pathway</h2>
        <p className="lede" style={{ maxWidth: 680 }}>
          Fire Officer I stands after <Link href="/cert/ff2">Firefighter II</Link>{" "}
          on the ladder — that desk is this one&apos;s foundation, and its bank is
          live today. Beside it on the same rung,{" "}
          <Link href="/cert/driver-operator">Driver/Operator</Link> carries the
          apparatus line. And this desk&apos;s own training home is{" "}
          <Link href="/bureau/training-officer#officer-development">
            Officer Development
          </Link>{" "}
          in Training Division — the Ride-Up track and the officer shelves are
          the bridge this desk&apos;s candidates are already walking. While this
          bank builds, the ladder&apos;s live rungs are open today.
        </p>
      </section>
    </>
  );
}
