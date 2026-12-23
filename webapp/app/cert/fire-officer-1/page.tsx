import type { Metadata } from "next";
import { Suspense } from "react";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import Link from "next/link";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import TrackCoin from "@/components/TrackCoin";
import StepFaces from "@/components/StepFaces";
import CertCover, { coverFor } from "@/components/CertCover";
import TrackBand from "@/components/TrackBand";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import PathwayDevice from "@/components/PathwayDevice";

/**
 * Fire Officer I desk — seated RESERVED (Eric's ruling via the
 * CEO seat, Oct 29, 2026); opened Nov 12, 2026 — the DESK OPENING
 * paragraph at the foot of this header carries the opening. The desk stands on the Firefighter tab, after
 * Firefighter II, cross-doored from Officer Development (Training
 * Division). It enters as a reserved desk in the standalone-desk
 * form of the Driver/Operator (DO-1) and HazMat desks: a real,
 * navigable spot whose face states its true state — no products
 * exist for this desk yet, so this page carries no prices, no buy
 * buttons, no sample CTAs, and no bank counts; the pre-test at
 * its Practice spot is the desk's one working step, opened by
 * the accuracy pass (DESK OPENING, below). The
 * packet SKUs stand at the ladder prices (Guide $59 / System $99 /
 * Kit $179) on the ruling alone, draft-side per the HazMat pattern:
 * they are NOT entered in lib/products.ts and no LS product exists
 * on the ruling alone: the HazMat pattern
 * keeps a pre-pass desk's SKUs out of the catalog entirely — lib/products.ts
 * carries no HazMat entry today). Facts are verified-record only:
 * the officer lineage is NFPA 1021 (Fire Officer) consolidating
 * into NFPA 1020 (2025) — the standard that combines NFPA 1021 +
 * NFPA 1041 (Instructor) and adds EMS Officer I–III (Currency
 * Register STD-05, verified); Fire Officer I's requirements carry
 * forward into 1020's officer chapters; states transition on their
 * own timelines, so the edition layering prints, never blurs —
 * the candidate builds to their AHJ's edition. Certification runs
 * through state / Pro Board / AHJ processes; NFPA does not certify.
 *
 * DESK CONFORM — STATICS LIMB (FF-I build sheet, Nov 9, 2026):
 * the desk censused against the sheet's skeleton + its static
 * disposition (reserved state; no breakdown; C-15's home is
 * Training Division). One gap cured: Today at the Desk now
 * closes Help, in the [slug] conform's unit form. The reserved
 * state stands untouched: no bank-breakdown collapse seats
 * (no breakdown exists for this desk), no Learn or Products
 * subject is created, and C-15 is named nowhere on this face —
 * its home is Training Division, as the sheet states. No
 * Dispatch door seats — Eric's Nov 7, 2026 strike succession
 * governs Help estate-wide (the tutor's home is the floating
 * button + panel). Everything else stood as built; nothing
 * was removed.
 *
 * BANK WIRING (Nov 11, 2026 — the seat's ruling on the Door
 * Completeness Audit: "WIRE IT"): the bank this face waited on
 * stands built (data/questions/fo1.json — 165 items, banked +
 * conformed Nov 10, 2026) and is now WIRED: lib/questions.ts
 * loads it behind fo1Bank() in the HazMat / Driver/Operator
 * desk form — deliberately not a CertSlug (no pinned sample
 * pack, no products, no QOTD or source-ID movement). The desk
 * stayed reserved and this face kept its posture — no prices,
 * no buy buttons, no sample or practice CTAs, no bank counts —
 * because serving gated on verification: Eric's SME pass over
 * the bank and PLI's verification were the only missing acts,
 * and the wiring is what made them so. Both acts have since
 * landed (DESK OPENING, below). The state copy below
 * conforms to that truth (B8 conform, PLI Claims Annex grade,
 * Nov 11, 2026): bank banked; the desk to open when the
 * accuracy pass landed. Only when the bank has passed do the packet
 * SKUs leave draft, exactly as the ruling paragraph above
 * states.
 *
 * DESK OPENING (Nov 12, 2026): the two missing acts landed —
 * PLI's fact-grain half of the serving pair was discharged by
 * its pre-test grade (Nov 11, 2026), and Eric's SME pass over
 * the bank landed via the seat (Nov 12, 2026, "All passed").
 * The activation executed on the wiring's own form — the
 * pre-test seat passes the desk's track and the table row
 * flipped (ACTIVATION BUILD RECORD, Nov 12, 2026) — and this
 * conform, the desk-opening conform, brings the face's state
 * copy to the activated truth: the desk is open and its
 * pre-test serves. Nothing else opened with it: the packet
 * SKUs leaving draft, the products, a sample pack, and a
 * practice route stand exactly where the wiring record left
 * them — each its own ruled act, none run, none promised on
 * this face.
 */
export const metadata: Metadata = {
  title: "Fire Officer I — The Prevention Desk",
  alternates: { canonical: "/cert/fire-officer-1" },
  openGraph: {
    title: "Fire Officer I — The Prevention Desk",
    description: "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is open — its spot on the Firefighter tab stands after Firefighter II; its question bank is banked and passed; its pre-test is still completing and is not yet served.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Fire Officer I — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fire Officer I — The Prevention Desk",
    description: "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is open — its spot on the Firefighter tab stands after Firefighter II; its question bank is banked and passed; its pre-test is still completing and is not yet served.",
    images: ["/og-image.png"],
  },
  description:
    "Fire Officer I — the company-officer credential on the NFPA 1020 lineage: what it is, who tests for it, and how certification actually happens. The desk is open — its spot on the Firefighter tab stands after Firefighter II; its question bank is banked and passed; its pre-test is still completing and is not yet served.",
};

export default function FireOfficer1Page() {
  return (
    /* Estate Conform Wave 1 · Face 2 (Nov 15, 2026): the standalone
       dashboard in the homepage language — the .crt scope in
       globals.css carries the Station Palette tokens for this face
       (bands · disclosure doors · cross-door strips), per CD's
       Estate Conform spec. Dress only: content, doors, figures
       and hrefs stand exactly as built. */
    <div className="crt">
      <div className="hero">
        <PathwayDevice pathway="firefighter" />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          NFPA 1020 · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header band (CD Treatment Supply Pack #1 §2) — no plate is assigned to this desk and no art of record exists, so the band carries its Presence-Law honest state. */}
        <TrackBand desk="fire-officer-1">
          <h1>Fire Officer I</h1>
        </TrackBand>
        <p className="lede">
          The company-officer desk: the first officer credential — leading the crew,
          running the first five minutes, and carrying the company&apos;s training,
          safety, and paperwork. This desk stands after Firefighter II on the
          firefighter ladder; its question bank is banked, and the
          accuracy pass has landed — its pre-test is still completing and is not yet served.
        </p>
        {/* S-4 (Family Law 5): no adopted emblem cover exists yet
            for this desk, so the fire coin holds its track mark in
            the hero until its emblem exists. */}
        {coverFor("fire-officer-1") ? <CertCover slug="fire-officer-1" /> : <TrackCoin slug="fire-officer-1" />}
      </div>

      

      
      

      
      

      

      

      

      

      {/* Training Lab section (Lockdown Change 2, limb iv —
          Nov 3, 2026): training sections stand for ALL certs, and
          this desk was the one cert face of ten without one. Built
          in the standalone desks' form (HazMat / Driver/Operator):
          the Lab named whole, this desk's true state printed — no
          Lab pathway carries Fire Officer I yet — its bank is banked
          and passed, and its pre-test is live — and the officer practice that stands today doored
          at its named home, Officer Development. It sits where the
          pattern sits on the hand-built faces: after the pre-test
          spot, before the Help section. */}
      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip (Oct 19 P2 pattern) for the standalone desks. */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#exam", label: "The Exam" },
          { href: "#practice-zone", label: "Practice" },
          { href: "#help", label: "Help" },
          { href: "#next", label: "Next on your pathway" },
        ]}
      />
      <section id="exam" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>The Exam</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The facts</h3>
        <div className="strip" aria-label="Desk facts">
        <span>Standard lineage: NFPA 1021 → NFPA 1020 (2025)</span>
        <span>Prerequisite: Firefighter II, typically</span>
        <span>Certification runs through your state / AHJ process</span>
        <span>Desk state: open — bank banked and passed; pre-test still completing</span>
      </div>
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
              (the IFSTA eLibrary) carries the officer titles the bank is
              sourced and pinpointed against. A question bank is only as honest
              as its sourcing; this desk&apos;s sourcing pass ran before its
              first question was written, not after.
            </p>
          </article>
        </div>
      <section id="certification" style={{ paddingTop: 0 }}>
        <p className="lede" style={{ maxWidth: 680 }}>
          Fire Officer I is the first officer credential: it certifies that a
          firefighter can be trusted to lead a company — supervise the crew, take
          command of the single-company incident, deliver the shift&apos;s training,
          run the company-level inspection and community-risk work, and carry the
          administrative load that comes with the bugles. It is the promotional rung
          the firefighter ladder points at: the candidate is typically a
          Firefighter II on a promotion list or already acting up.
        </p>
      </section>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>Who tests for it</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p className="lede" style={{ maxWidth: 680 }}>
          Working firefighters stepping up: lieutenants, acting officers, and
          Firefighter IIs on a promotion list. The certifying entity&apos;s course
          requirements typically ask for Firefighter II first — the officer
          credential builds on the senior-firefighter foundation, which is why
          this desk stands after Firefighter II on the ladder, and why its
          training home cross-doors from Officer Development in Training
          Division, where the officer practice line already lives.
        </p>
        </details>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>How certification actually happens</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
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
        </details>
        
      </section>
<section id="standing" className="crt-band" style={{ paddingTop: 0 }}>
        <h2>Where this desk stands</h2>
      {/* The Step Faces menu (Doors, Not Scrolls — limb 2, Nov 12,
          2026): this desk carries no Learn section; the menu seats
          at the head of its standing section. Copy in
          lib/step-faces.ts. */}
        <StepFaces track="fire-officer-1" />
        <p className="lede" style={{ maxWidth: 680 }}>
          This desk is <b>open</b> — its spot stands after Firefighter II, and its face says plainly what stands and what does not.
          The build runs in the open, in this order: Research &amp; Intelligence
          mapped the source coverage (the NFPA 1020 job-performance-
          requirement map for Fire Officer I, and the IFSTA officer texts in
          the Desk&apos;s library well). The question bank authored against that
          map, every item pinpointed to its source — and the bank stands built
          and wired into the Desk. It then took the Desk&apos;s accuracy pass —
          and the pass landed: the desk opened, and its pre-test stands live
          at the Practice spot below. The packets&apos; own act has not run:
          this desk&apos;s packets — its Study Guide, its Exam System, and its
          Jump Bag kit — still stand in draft, and stand for sale only when
          their own act seats them, at the same ladder prices as every other
          desk. Until then there is nothing to buy here,
          and this page will not pretend otherwise.
        </p>
        <p style={{ marginTop: 14 }}>
          Want the word from this desk as it builds out?{" "}
          <Link href="/signup?interest=fire-officer-1">Join the Desk List</Link>{" "}
          — and the officer practice that already
          stands is one door over, in{" "}
          <Link href="/bureau/training-officer#officer-development">
            Officer Development
          </Link>
          .
        </p>
      </section>
      <section id="practice-zone" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. This desk is
          reserved (its bank then banked; the desk to open when the accuracy
          pass landed), so the spot sits after
          #standing, in the same honest state as the desk itself.
          FO-I activation (Nov 12, 2026): Eric's SME pass landed
          (PLI's fact-grain half discharged by its pre-test grade,
          Nov 11, 2026) — the seat now passes the desk's track,
          and the spot renders the working step (lib/pretest.ts);
          the result doors to Officer Development, this desk's
          training home, where the officer practice stands. */}
      <PreTestSpot
        certShort="Fire Officer I"
        tight
        track="fo1"
        nextHref="/bureau/training-officer#officer-development"
        nextLabel="Open Officer Development — this desk's training home"
      />
      <section id="lab" style={{ paddingTop: 0 }}>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>🧪 Training Lab — hands-on practice</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p style={{ margin: "10px 0 0", maxWidth: 720 }}>Hands-on reps, on the Lab&apos;s engines</p>
        <div className="card" style={{ marginTop: 16 }}>
          
          <p>
            The Training Lab is the Desk&apos;s hands-on wing — labeling engines,
            gate circuits, and timed drills: name the part, walk the system, put
            the call in the right shape. No Lab pathway carries Fire Officer I
            yet — this desk is open, its bank banked and passed, and its Lab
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
            <Link className="doorlink" href="/bureau/training-officer">The Training Division room — reached from your pathway at its moment →</Link>
          </p>
        </div>
        </details>
      </section>
<section style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>⏱ Ten minutes or less — a complete session</h3>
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
      </section>
      <section id="help" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Help</h2>
      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk — this standalone desk carries
          the same line as the [slug] desks, beneath its DoorRow. */}
      <Link className="crt-strip" href="/edition-checker">
        📅 Is this edition current? Check the edition your exam keys to →
      </Link>
      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line on every cert desk —
          this standalone desk carries the same line as the [slug]
          desks, beneath its checker door. */}
      <Link className="crt-strip" href="/code-watch">
        📰 The Code Watch — exam and code changes, dated as they land →
      </Link>
      {/* Desk Conform — statics limb (FF-I build sheet, Nov 9,
          2026): Today at the Desk closes Help, as on the [slug]
          desks — the live highlight stands open, last in the
          subject, and it stands on this desk exactly as
          it stands on a live one (the Daily Size-Up draws from
          the Desk's live banks, not this desk's). No Dispatch
          door seats here: Eric's Nov 7, 2026 strike succession
          governs (the tutor's home is the floating button +
          panel). */}
      <section style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Today at the Desk</h3>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
      </section>
      </section>
<section id="next" className="crt-band" style={{ paddingTop: 0 }}>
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
          the bridge this desk&apos;s candidates are already walking. This desk now
          stands open beside them: its pre-test is still completing, and the
          ladder&apos;s live rungs stand open with it.
        </p>
      </section>
    </div>
  );
}
