import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { money, productBySlug } from "@/lib/products";
import { qotdToday, sampleFor } from "@/lib/questions";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import TutorDemo from "@/components/TutorDemo";
import B1VideoSlot from "@/components/B1VideoSlot";
import { deskSixtyStatus } from "@/lib/desk-sixty.server";
import { ScenicBand } from "@/components/ScenicBand";

/* The homepage inherits its title/description/share cards from the root
   layout; the one thing it must declare itself is its canonical — the
   root of the site (SEO census, Oct 23, 2026). */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/* OWNER HOMEPAGE CURE (Oct 28, 2026 — Eric's dictated critique +
   Addenda 1–4) built to the homepage DESIGN BASE OF RECORD: the
   ORIGINAL E-1 strike (files/brand/merch/homepage-imagery-2026-10-28/
   Homepage Concept Mockup - E-1 Hero of Record - 2026-10-28.png,
   read first-hand by this lane) with ONLY the night's ruled
   corrections applied: Q1 · LIST-ALL as finally ruled 22:36 (the
   original's eyebrow, NFPA · ICC · IFSTA · NREMT · DOT ERG,
   conforms through the 22:05 five — IFSTA · NFPA · ICC · DOT ·
   NREMT — to the six of record: IFSTA · NFPA · ICC · NREMT ·
   FEMA · DOT) · label ruling 22:06 ·
   no-repeat direction 22:08 · phrase placement 22:10 · CERTBAR 1–3
   · fifth door 22:20 · mid-page placement 22:21 · fifth label as
   finally ruled 22:27 (below). SUPERSEDING CORRECTION (Oct 28,
   2026, 22:27 EDT): NOT the NREMT-conformed strike (its top
   certifications bar is REJECTED — no such bar stands in this
   build; the estate's certbar chrome stays suppressed on this
   route per OQ-2) and NOT the dark redesign ("…E-1 APPROVED Strike
   of Record…", REJECTED whole by Eric as a different page). This
   lane built to the rejected redesign for one pass; its divergent
   elements (different journey cards · rewritten sample copy · an
   added "Built on the Books" section) are named built-to-rejected
   in the cure record and conformed back, in the open. FIFTH LABEL
   (22:27 EDT, superseding 22:22): the fifth door reads TRAINING
   DIVISION — Eric's words: "This one with the corrections and
   training officer say training division." The 22:22 TRAINING
   OFFICER door-label direction is WITHDRAWN; the label-vs-name
   split retires — door, pathway card, and tab all read Training
   Division, and no "Training Officer" label stands on this page.
   REFERENCE ADOPTED (Oct 28, 2026, 22:30 EDT settlement): CD's
   re-issued strike — Homepage Concept Mockup - E-1 APPROVED
   Strike - Superseding Cure - 2026-10-28.png, struck from the
   original E-1 base — is this build's reference of record, read
   first-hand and conformed element by element; the reference
   conflict (seat's 22:27 form vs CD's earlier cured strike) is
   SETTLED for Side A, Eric's own latest word, with its reasoning
   of record in his PERSON vs PLACE naming doctrine (22:31 EDT:
   "Im a training officer. Make that Training division." — the
   person is the Training Officer; the place is Training
   Division). Side B stands as superseded history.
   STRIKE OF RECORD, FINAL (Oct 28, 2026): Homepage Concept
   Mockup - E-1 CONFIRMED Strike - My Career Header - 2026-10-28.png
   (the confirmed superseding-cure strike + the six-name hero line
   of 22:36 EDT + the restored top track bar of 22:38 EDT + the
   MY CAREER header of 22:39–22:40 EDT), read first-hand by this
   lane and conformed element by element. The restored bar stands
   in the header chrome (components/ChromeNav.tsx, HomeTrackBar —
   CERTIFICATIONS · Firefighter · EMT · HazMat · Fire Inspector,
   EMT spelled as Eric wrote it on this bar) carrying the CS-5 /
   CS-6 grouped presentations; it supersedes the 22:21 "no row at
   the top" carry for the track bar only — the five journey doors
   stay mid-page. The header's top-right element reads MY CAREER
   in both states (components/AuthNav.tsx: signed-out → the
   sign-in / create-account flow · signed-in → the career
   profile), per the 22:39–22:40 rulings.
   Full dispositions: files/Homepage Cure - Owner Critique Spec -
   Record - 2026-10-28.md. The page is a guided hub (Addendum 4):
   hero → journey (phrase · the five doors · the six pathway cards)
   → the Dispatch band → B-1 (the sample shown · the one Dispatch
   click) → crews → the tutor's recorded demo → pricing door → the
   headline of record signing the close (Q1).
   RESTRUCTURE CONFORM (Oct 28, 2026, 23:03–23:31 EDT — Eric's
   restructure via the seat). REFERENCE OF RECORD, in the seat's
   settled formulation: the RESTRUCTURED composition (journey
   directly under the hero · proof band deleted · tab row out ·
   boxes · B-1 bottom) PLUS the post-v3 rulings (the 23:16
   Dispatch move · the QOTD box · Eric's 23:21 Station Store
   name · the 23:27 bottom conform) — carried in one file:
   Homepage Concept Mockup - E-1 STRIKE OF RECORD FINAL v3 -
   Daily Dispatch - 2026-10-28.png (sha256 ceda8098…). Reference
   chain: … → STRIKE OF RECORD FINAL (8b3c4c27…) → FINAL v2 -
   Station Store (5403de2d…) → FINAL v3 - Daily Dispatch
   (governing). The FINAL COMPOSED strike is lineage only
   (composition source for the tab-row-out + hero-up moves; its
   proof band and doorless bottom do not govern). The journey
   stands DIRECTLY under the hero (no proof band stands in this
   build — the strike carries one; Eric's 23:03 ruling deletes it
   and the build never carried it) · the hero's proportions conform
   to the final strike (the block rides up; content pixel-identical)
   · the grouped cert enumeration under the phrase comes OUT via
   the tiles' sublabel tier (the certs settlement: Eric's tap
   "Out — remove the tab row under the phrase," narrowed for the
   build — the tiles' doors and labels stand, their sublabel
   enumerations stripped; the grouped presentations stand on the
   header track bar, untouched) · a BOXES zone stands with the
   Dispatch band between the journey and B-1: Kids Corner ·
   Mental Health Debriefing · Store, each its own box (the 23:03
   three-box composition's Dispatch box was corrected out at
   23:04 — Talk to Dispatch stayed as the band + B-1's button
   under the one-Dispatch-click settlement of 22:57; the
   two-click accounting that composition implied closed RESOLVED
   BY THE OWNER'S CORRECTION — dissolved, not carried open. That
   state was then itself superseded by the seat relay of Eric's
   23:16 word, executed in this same pass: the band element
   moves to the very bottom of the page and becomes the ONE
   Dispatch click; B-1's button is removed).
   Order as conformed: hero → journey → boxes → B-1 → crews →
   demo → pricing → help-now → bell plate → closing band →
   Mental Health Briefing link → Talk to Dispatch (the bottom
   element, the one click) → sticky chrome. */
/* The DAILY DISPATCH box's sample matter (STRIKE OF RECORD
   FINAL v3, Oct 28, 2026): today's question, drawn LIVE from
   the QOTD pool (qotdToday — the same draw the Daily Size-Up
   surface serves), never hardcoded to any strike's question.
   Runtime data, so it rides the estate's pattern: an async
   child behind Suspense, awaited on connection(), streaming
   into the static shell. The answer is NOT shown — the box
   doors to /qotd to answer it. */
async function QotdBoxQuestion() {
  await connection();
  const q = qotdToday();
  return (
    <>
      <p style={{ fontWeight: 600, margin: 0 }}>{q.stem}</p>
      <div style={{ marginTop: 8 }}>
        {q.options.map((o, i) => (
          <p key={i} style={{ margin: "2px 0" }}>
            {String.fromCharCode(65 + i)}) {o}
          </p>
        ))}
      </div>
    </>
  );
}

export default function Home() {
  const crew5 = productBySlug("crew-5")!;
  const crew10 = productBySlug("crew-10")!;
  /* B-1's exhibit card shows the Firefighter I Sample Pack's first
     question OF RECORD — drawn live from the pack (sampleFor), so
     the exhibit is always a real pack question with its real
     worked answer and citation, never a mockup stand-in. The why
     line carries the explanation's first sentence + the citation,
     in the strike card's one-line form. */
  const sampleQ = sampleFor("ff1")[0];
  const sampleWhy = sampleQ.explanation.split(". ")[0] + ".";
  /* B-1 VIDEO SLOT (Eric's ruling, Oct 28, 2026, 23:42 EDT): the
     exhibit box becomes a 60-second Desk video; the slot's render is
     gated on the named media inputs having landed (checked here, at
     build time — lib/desk-sixty.server.ts). Absent the media, the
     slot renders the honest exhibit below, untouched. */
  const deskSixty = deskSixtyStatus();

  return (
    <>
      {/* HERO — E-1, THE HERO OF RECORD (the confirmed strike):
          the authority line OF RECORD (Eric, Oct 28, 2026, 22:36
          EDT — exactly IFSTA · NFPA · ICC · NREMT · FEMA · DOT,
          six names, his order, plain forms), SUPERSEDING the
          five-name line ruled at 22:05 EDT (IFSTA · NFPA · ICC ·
          DOT · NREMT): FEMA joins the line by Eric's own new word,
          reversing the earlier section-level read; OSHA · AHA stay
          section-level → the IS-lead in the big type →
          the strike's subline → the strike's two doors. The badge
          stands at sane scale in the masthead chrome; the headline
          of record signs the page at its close (Q1); neither
          rejected lead candidate ("YOUR JOURNEY STARTS HERE" · the
          brief tagline) appears anywhere on this page.
          HERO PHOTOGRAPHY SLOT — FILLED (Oct 29, 2026): the slot
          is filled from the master CD delivered — DVIDS photo
          2143511 (structural live-fire training, JBSA-Randolph,
          Jun 12, 2014; U.S. Air Force photo by Melissa Peterson;
          public domain), placed byte-exact at /brand/hero-e1.jpg
          (sha256 1b5a7199…). The framing is CSS, never baked
          into the file: cover + background-position 68% 58%
          gives the strike of record's tight door-crew framing
          (the crew at the door, right of frame; sky reduced per
          the ruled compressions — 190px out, then 110px more —
          with the type stack riding over the picture's lower
          field); two dark gradient layers stand between the
          photograph and the type for legibility, as the strike
          darkens its picture. The credit line at the band's foot
          is the caption of record. PROPORTIONS (RESTRUCTURE
          CONFORM, Oct 28, 2026): the FINAL COMPOSED strike rides
          the whole content block UP (eyebrow · headline · hook ·
          buttons pixel-identical); the conform is this band's
          own geometry — the inline padding below shortens the
          band and starts the block higher (class padding 44/40
          → 26/30 here, this page only — the estate's .hero rule
          is untouched). */}
      <div
        className="hero"
        style={{
          paddingTop: 26,
          paddingBottom: 30,
          backgroundImage:
            "linear-gradient(100deg, rgba(16,20,25,0.84) 0%, rgba(16,20,25,0.58) 46%, rgba(16,20,25,0.30) 78%), linear-gradient(to top, rgba(16,20,25,0.74), rgba(16,20,25,0.10) 58%), url(/brand/hero-e1.jpg)",
          backgroundSize: "cover, cover, cover",
          backgroundPosition: "center, center, 68% 58%",
          backgroundRepeat: "no-repeat",
        }}
      >
        <p
          className="eyebrow"
          style={{ color: "#f0765b", letterSpacing: "0.18em", fontWeight: 800 }}
        >
          IFSTA · NFPA · ICC · NREMT · FEMA · DOT
        </p>
        <h1 style={{ textTransform: "uppercase" }}>
          Exam Prep for the Whole Fire Service.
        </h1>
        <p style={{ fontSize: "1.12rem", lineHeight: 1.55, maxWidth: "38em", margin: "14px 0 4px" }}>
          Firefighter, EMT, Inspector, HazMat — every answer explained, every rationale
          cited to the code.
        </p>
        <div className="cta-row">
          <Link className="btn light" href="#tracks">
            Explore Your Path
          </Link>
          {/* F-3 CONFORM (Oct 29, 2026; Eric ruled at the seat):
              the hero sample door doors STRAIGHT TO THE PLAYABLE
              SAMPLE — /practice/ff1, the one sample door of record,
              on the sticky phone CTA's pattern. Its former target
              (#sample, the B-1 exhibit section below) is no longer
              any door's sample target; the exhibit stands as a
              look-inside only. */}
          <Link className="btn alt" href="/practice/ff1">
            Try the Free Sample
          </Link>
        </div>
        <p
          style={{
            marginTop: 20,
            marginBottom: 0,
            fontSize: "0.72rem",
            letterSpacing: "0.04em",
            color: "rgba(233,238,242,0.66)",
          }}
        >
          Photo: U.S. Air Force photo by Melissa Peterson / DVIDS
        </p>
      </div>

      {/* THE JOURNEY SECTION (the approved strike, as conformed by
          the RESTRUCTURE CONFORM, Oct 28, 2026): it stands DIRECTLY
          under the hero — nothing between the hero and the journey
          (the proof band the final strike carries is DELETED by
          Eric's 23:03 ruling and never stood in this build). The
          five doors stand MID-PAGE here as the journey tiles — not
          in the header, not at the top (placement correction, Oct
          28, 2026, 22:21 EDT) — with the pathway cards beneath
          them; the tiles' sublabel enumerations are stripped per
          the certs settlement (below). */}
      <section>
        <h2 style={{ textTransform: "uppercase" }}>Where are you in your journey?</h2>
        {/* PHRASE SLOT — centered, in the middle, directly above the
            tabs (placement, Oct 28, 2026, 22:10 EDT). Standing in
            the slot until Eric picks: P-1 from CD's candidate sheet
            (Band Phrase Candidates — Sheet, Oct 28, 2026). The
            approval is NOT a phrase pick: the slot stays swappable,
            one line, and it is never backfilled with the cert list
            (which prints once, in the hero eyebrow). */}
        <p
          style={{
            textAlign: "center",
            color: "var(--ember, #e8641e)",
            fontWeight: 800,
            fontSize: "1.25rem",
            margin: "10px 0 18px",
          }}
        >
          Worked answers, not just answer keys.
        </p>

        {/* The pathway row: five doors (door set as ruled Oct 28,
            2026 — CERTBAR 1–3 + the fifth door). Door labels carry
            CREDENTIAL NAMES at the top (label ruling, 22:06 EDT:
            "Just have NREMT at top not /emt"). CERTS SETTLEMENT
            (RESTRUCTURE CONFORM, Oct 28, 2026 — Eric's question
            under "Worked answers": "Why did you add the certs
            again?", tapped "Out — remove the tab row under the
            phrase" 23:03 EDT, narrowed for the build by the seat's
            settlement): the grouped cert enumeration comes out of
            THIS row via the tiles' sublabel tier — the doors and
            the top labels stand; no tile's sublabel enumerates
            certs (the cert list prints once, in the hero eyebrow).
            The grouped tiles (HAZMAT · FIRE INSPECTOR) stand as
            single doors to their first desks; CERTBAR 1–2's grouped
            presentations stand untouched on the header track bar
            (components/ChromeNav.tsx, HomeTrackBar), where the
            certbar rulings live. FIREFIGHTER stands as-is. Display
            order as built under OQ-1, the fifth door appended. */}
        <nav className="trackbar" id="tracks" aria-label="Pick your credential">
          <div className="tracks">
            <Link className="trackbtn t-ff" href="/cert/ff1"><b>FIREFIGHTER</b><span>Guide + Exam System</span></Link>
            <Link className="trackbtn t-emt" href="/cert/emt"><b>NREMT</b><span>EMT — Guide + Exam System</span></Link>
            <Link className="trackbtn t-haz" href="/cert/hazmat-awareness"><b>HAZMAT</b><span>Paid packets in build</span></Link>
            <Link className="trackbtn t-insp" href="/cert/fi1"><b>FIRE INSPECTOR</b><span>Guide + Exam System</span></Link>
            {/* FIFTH DOOR (22:20 EDT; CS-4) — DOOR LABEL: TRAINING
                DIVISION, as finally ruled Oct 28, 2026, 22:27 EDT.
                The 22:22 direction (label TRAINING OFFICER) is
                WITHDRAWN as superseded — door, pathway card, and
                tab all read Training Division; no "Training
                Officer" label stands on this page. Destination:
                the Training Division tab, unchanged. */}
            <Link className="trackbtn t-td" href="/bureau/training-officer"><b>TRAINING DIVISION</b><span>Officer Development — department training &amp; classes</span></Link>
          </div>
        </nav>

        {/* THE PATHWAY CARDS — the ORIGINAL E-1 strike's six, copy
            verbatim (design base of record; the rejected redesign's
            different six cards are named built-to-rejected in the
            cure record). Each card is a whole-card door; routings
            per the Per-Tab Pass cure specs (CS-1 · CS-2 · CS-3) and
            the faces that own each path, named in the record. The
            officer card's heading conforms to TRAINING DIVISION
            (the approval's one change); its body stands as the
            original strike's ("Tools for teaching crews."). */}
        <div className="cards" style={{ marginTop: 22 }}>
          <article className="card">
            <Link href="/kids-corner" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>I&apos;m Just Exploring</h3>
              <p>Curiosity first — look around.</p>
            </Link>
          </article>
          <article className="card">
            <Link href="/cadet" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>I Want to Join the Fire Service</h3>
              <p>Careers, hiring, first steps.</p>
            </Link>
          </article>
          <article className="card">
            <Link href="#tracks" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>I&apos;m Studying for an Exam</h3>
              <p>Pick your credential. Start free.</p>
            </Link>
          </article>
          <article className="card">
            <Link href="/profile/success" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>I&apos;m Already in the Field</h3>
              <p>Keep sharp. Move up.</p>
            </Link>
          </article>
          <article className="card">
            <Link href="/bureau/training-officer" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>Training Division</h3>
              <p>Tools for teaching crews.</p>
            </Link>
          </article>
          <article className="card">
            <Link href="/departments" style={{ display: "block", color: "inherit", textDecoration: "none" }}>
              <h3>I Represent a Department</h3>
              <p>Training for the whole house.</p>
            </Link>
          </article>
        </div>
      </section>

      {/* THE BOXES ZONE (RESTRUCTURE CONFORM, Oct 28, 2026 — Eric
          via the seat: the 23:03 boxes charge as corrected 23:04
          and completed 23:09; membership as finally conformed by
          the 23:27 relay): the zone stands between the journey
          and the B-1 bottom, in TWO COLUMNS — left: KIDS CORNER
          over STATION STORE · right: one tall DAILY DISPATCH box
          (STRIKE OF RECORD FINAL v3). There is NO Dispatch box.
          The units: KIDS CORNER → /kids-corner (OQ-5's root; an
          interim config redirect lands it on the face that stands
          today until Batch S-7 moves the root — next.config.ts) ·
          STATION STORE → the Desk's Shopify store (its phrase S-1
          "Wear the standard." stands in LABELED as a stand-in,
          pending Eric's pick among S-1…S-5) · DAILY DISPATCH →
          /qotd (the merged Mental Health + QOTD box; the QOTD box
          joined the zone on Eric's 23:12 ruling and merged under
          the 23:27 relay — its "QOTD — The Daily Size-Up" label
          retires with the standalone box, and the Mental Health
          box leaves the zone for the bottom link, below).
          Kids + Debriefing copy is CD's composed copy for this
          zone (the RESTRUCTURED Strike v2, the zone's strike of
          record, read first-hand; the v1 three-box strike that
          carried a Dispatch box was a crossed, superseded filing
          — quarantined, not acted on). Door accounting of record
          after this conform: the top bar's four · the six journey
          cards · the five journey tiles (labels + doors standing,
          sublabels stripped) · the four boxes · the B-1 bottom ·
          the ONE Dispatch click at the page's very bottom.
          DISPATCH (seat relay of Eric's 23:16 word, executed in
          this pass): the element that headed this zone as a
          doorless band now stands at the very bottom of the page
          as the page's one Dispatch click, and B-1's button is
          removed — the limbs this zone's earlier draft carried
          under a hold are conformed at the bottom element's own
          comment, below. */}
      <section aria-label="More of the Desk" style={{ background: "#0b0c0e" }}>
        <div className="cards-boxes">
          <div style={{ display: "grid", gap: 20, alignContent: "start" }}>
            <article className="card">
              <h3>Kids Corner</h3>
              <p>Fire-safety lessons and stories with Blaze, Rescue, Ember, Medic Max, and Rookie.</p>
              <p style={{ marginTop: 10 }}>
                <Link href="/kids-corner">Visit Kids Corner →</Link>
              </p>
            </article>
            <article className="card">
              <h3>Station Store</h3>
              {/* Phrase S-1 "Wear the standard." stands in as the
                  LABELED STAND-IN (STRIKE OF RECORD FINAL v2/v3):
                  Eric's pick among S-1…S-5 at the seat is still
                  open — the phrase is NOT settled and the box
                  claims nothing more than the stand-in. Sub-line +
                  foot are the strike's, verbatim; the foot stands
                  as struck (flagged at the seat, unruled). */}
              <p style={{ fontWeight: 700, color: "#14161a" }}>Wear the standard.</p>
              <p>Desk gear — tees, hoodies, headwear, and more.</p>
              <p style={{ marginTop: 10 }}>
                <a href="/station-store">Shop the Store →</a>
              </p>
            </article>
          </div>
          {/* DAILY DISPATCH — the merged box (seat relay, Oct 28,
              2026, 23:27 EDT; STRIKE OF RECORD FINAL v3): the
              Mental Health and QOTD boxes merge into this ONE tall
              box in the zone's right column — the day's question,
              live-drawn from the QOTD pool (QotdBoxQuestion, never
              hardcoded), dooring to /qotd. NAMED OPEN, NOT BUILT
              ON: whether the /qotd surface itself takes the Daily
              Dispatch name is Eric's unsettled word — the surface
              stands as The Daily Size-Up, its route and faces
              unchanged; only this box carries the title. The
              standalone QOTD box and the Mental Health box retire
              from the zone under the same relay (Mental Health
              stands at the page bottom as a link — below). */}
          <article className="card">
            <h3 style={{ textTransform: "uppercase" }}>Daily Dispatch</h3>
            <p style={{ color: "#e8641e", fontWeight: 800, letterSpacing: "0.12em", fontSize: "0.8rem", margin: "0 0 10px" }}>
              QUESTION OF THE DAY
            </p>
            <Suspense
              fallback={<p>Today&apos;s question — drawn fresh every day.</p>}
            >
              <QotdBoxQuestion />
            </Suspense>
            <p style={{ marginTop: 12 }}>A new question every day — answered, and cited to the book.</p>
            <p style={{ marginTop: 10 }}>
              <Link href="/qotd">Answer Today&apos;s Question →</Link>
            </p>
          </article>
        </div>
      </section>

      {/* B-1 — "START WITH THE WORK" (bottom of record, Oct 28,
          2026, 22:53 EDT; the ONE DOOR IN section's passed
          replacement, un-held on the composed strike). DOOR
          ACCOUNTING: the sample exists on this homepage exactly
          once — SHOWN here as B-1's exhibit card (the pack's real
          first question, drawn from sampleFor; the card carries
          NO door as composed) · no other sample door or sample
          offer stands in this unit. DISPATCH: B-1's "Talk to
          Dispatch" button is REMOVED (seat relay of Eric's word,
          Oct 28, 2026, 23:16 EDT — "Get rid of the other dispatch
          button"): this section now carries NO Dispatch click;
          the page's ONE Dispatch click is the Talk to Dispatch
          element at the very bottom of the page (the moved band,
          below the closing band). The 22:57 one-click settlement
          that placed the click here is superseded by that relay,
          in the open.
          FLAGS: (1) settled 22:57, superseded 23:16 (above).
          (2) OPEN and unruled — the sample's door status (the
          card can carry the door on Eric's word); nothing is
          built on it and the card stands shown, not doored.
          The sticky phone CTA's sample button predates B-1 and
          stands untouched under the same hold; its status rides
          flag (2)'s settlement and is named in the cure record.
          F-3 SETTLEMENT (Oct 29, 2026; Eric ruled at the seat):
          flag (2) is SETTLED as to doors — the hero's "Try the
          Free Sample" door doors straight to the playable sample
          (/practice/ff1), and this exhibit is no longer any
          door's sample target. The card itself still carries NO
          door, exactly as composed; the exhibit stands as a
          look-inside (and carries the B-1 video slot when its
          named media lands). The sticky phone CTA already doors
          to /practice/ff1 and stands untouched — now the pattern
          of record, not an exception under hold. Cure record:
          files/F-3 Conform - Hero Sample Door to Playable Sample
          - Build Record - 2026-10-29.md.
          FLAGGED DIVERGENCE: the composed strike's card showed a
          Class A / NFPA 10 question that does not exist in the
          Sample Pack — the exhibit here is the pack's real first
          question (ff1-002), per the no-invented-content rule;
          named in the cure record for the chair.
          EXHIBIT SETTLEMENT (Oct 28, 2026, 23:42 EDT, superseding
          the HELD state above): the exhibit box is SETTLED IN KIND
          as a 60-second video about the Desk ("THE PREVENTION DESK
          IN 60 SECONDS" — hype + quick tour), treatment conformed
          to STRIKE OF RECORD FINAL v4 - The Video. The player slot
          stands built in the exhibit position (B1VideoSlot). The
          NAMED INPUTS: composed poster /media/desk-in-60-poster.png
          — PRESENT (CD-supplied from FINAL v4, placed byte-exact)
          · video /media/desk-in-60.mp4 — ABSENT · captions
          /media/desk-in-60.en.vtt — ABSENT. The slot keys on the
          VIDEO file alone (poster presence never activates it),
          and until the video lands the slot renders the honest
          exhibit below EXACTLY as it stood — no player, no poster
          request, no video claim. The R-set
          and N-set exhibit ballots stand as history (declined /
          superseded unpicked by Eric's own idea). PRODUCTION
          GATE: the script packet (files/brand/merch/Video - 60
          Second Tour - Script and Storyboard Packet - 2026-10-28.md)
          sits at Eric's pass via the seat — no media is produced
          or embedded as final until he passes it. */}
      <section id="sample" style={{ background: "#101216", color: "#e9edf1" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 40, alignItems: "center" }}>
          {/* The exhibit position carries the B-1 VIDEO SLOT: until
              the video lands at its named path, the slot renders the
              honest exhibit card below exactly as it stood. */}
          <B1VideoSlot ready={deskSixty.ready} captions={deskSixty.captions}>
          <article style={{ background: "#f7f4ee", color: "#14161a", borderRadius: 12, padding: "20px 22px" }}>
            <p style={{ color: "#e8641e", fontWeight: 800, letterSpacing: "0.12em", fontSize: "0.8rem", margin: "0 0 10px" }}>
              FROM THE FREE SAMPLE
            </p>
            <p style={{ fontWeight: 700, fontSize: "1.05rem", lineHeight: 1.45, margin: "0 0 12px" }}>
              {sampleQ.stem}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 18px" }}>
              {sampleQ.options.map((o, i) => (
                <p key={i} style={{ margin: 0, ...(i === sampleQ.answerIndex ? { color: "#c24e12", fontWeight: 700 } : {}) }}>
                  {String.fromCharCode(65 + i)} — {o}
                  {i === sampleQ.answerIndex ? " ✓" : ""}
                </p>
              ))}
            </div>
            <p style={{ color: "#5a626c", margin: "12px 0 0", fontSize: "0.92rem" }}>
              Why: {sampleWhy} — {sampleQ.citation}
            </p>
          </article>
          </B1VideoSlot>
          <div>
            <h2 style={{ textTransform: "uppercase", marginTop: 0 }}>Start With the Work.</h2>
            <p className="lede" style={{ color: "#c9d2db" }}>
              Fifteen questions from the real banks — the same free sample for everyone,
              because it&apos;s a standard, not a teaser.
            </p>
          </div>
        </div>
      </section>

      {/* CREWS DOOR (point 7): the homepage's departments section —
          headline "Buying for a crew?", the frame widened past
          departments, then head counts and prices. Full detail lives
          behind the door at /departments. Crew figures bind from the
          catalog; the Bureau and Class Pass figures print as they
          stand of record on /departments. */}
      <section>
        <p className="eyebrow">Groups &amp; crews</p>
        <h2>Buying for a crew?</h2>
        <p className="lede">
          For a department, a classroom, a study group, or a crew of friends — anyone
          buying for more than one seat, the Desk sells seats, not just packets: crew
          packs, seat math, a published progress-report field list, and department
          purchasing with a quote promise.
        </p>
        <p style={{ maxWidth: 680 }}>
          Crew packs — 5 seats {money(crew5.price)} · 10 seats {money(crew10.price)}.
          Bureau Plan $119 per seat per year · Class Pass $29 per head (minimum 10).
        </p>
        <p style={{ maxWidth: 680, marginTop: 14, marginBottom: 0 }}>
          <b>First-Due Pricing</b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 4 }}>
          <b>
            Founding prices — for the founders who join now and grow with us. When
            prices step up, founders keep theirs.
          </b>
        </p>
        <p style={{ maxWidth: 680, marginTop: 8, color: "var(--slate)" }}>
          A founder is a customer whose first completed purchase lands in the founding
          window. The window opens at launch and closes at the earlier of 30 calendar
          days after launch or the 150th completed order in the window. Founder status
          is permanent once earned.
        </p>
        <p style={{ marginTop: 12 }}>
          <Link className="btn" href="/departments">
            See crew &amp; department options →
          </Link>
        </p>
      </section>

      {/* THE TUTOR'S DEMONSTRATION — the Dispatch doors' dark-state
          exhibit (bottom of record, Oct 28, 2026): the recorded
          demo stands in the Dispatch unit as the honest gated
          presence while the tutor is DARK (posture of record until
          the Launch Sitting). It is the signed-out knock's landing
          (ProfileDoorLink's visitor mapping sends the Ask-the-Desk
          knock to /#tutor-demo — Sweep #2 L3-02): a labeled
          recording ("a sample exchange, not a live chat"), never
          a live tutor door, never a dead end. The old standalone Dispatch
          doorgrid section retired into the composed unit above
          (band + B-1's button); Point 9's name and door stand —
          the button in B-1 reads "Talk to Dispatch" and doors to
          /profile#ask-the-desk exactly as the old door did. */}
      <TutorDemo />

      {/* PRICING DOOR (Addendum 4): prices live on /pricing — C-1's one
          full restatement (Form A). The hub doors to it and prints no
          figures of its own here. */}
      <div className="ctaband-slim">
        <p>
          <b>Pricing, plainly —</b> every packet a one-time purchase, yours permanently;
          PLUS is one payment per term, never a renewal.
        </p>
        <Link className="btn" href="/pricing">
          See pricing &amp; products
        </Link>
      </div>

      {/* Homepage v2 port (W-H2): the crisis numbers stand ON the page,
          never behind a tap — the Help Now door stays for the full page. */}
      <section>
        <div className="helpnow">
          <b>Help right now:</b> if someone is in immediate danger, call <b>911</b> first.
          Suicide &amp; Crisis Lifeline — call or text <b>988</b>. Crisis Text Line — text
          HOME to <b>741741</b>.{" "}
          <Link href="/profession/wellbeing/help-now">All the crisis lines →</Link>
        </div>
      </section>

      {/* QA Fork 3 surgical merge (Oct 26, 2026, seat ruling B): ONE
          closing band ends the page — the cta-band below. The GEN-12
          station bell (placement of record, Oct 25, 2026) still crowns
          the closing band from this finalband plate section; the plate
          carries no heading and no ask of its own. */}
      <section className="finalband">
        {/* GEN-12 brand plate (placement of record, Oct 25, 2026): the
            station bell — the set's one lettered lockup — crowns the
            closing band. It carries its own lettering; no caption. */}
        <ScenicBand
          plate="g12-04-station-bell"
          alt="A polished brass station bell on a black iron wall bracket, lettered The Prevention Desk in an arc above and Go Train beneath."
          portrait
        />
      </section>

      <div className="cta-band" id="app">
        <h2>Start free. Upgrade when you&apos;re ready.</h2>
        <p>
          Start with the free sample and the Daily Size-Up. Upgrade when you&apos;re ready —
          never before.
        </p>
        <Link className="btn light" href="/signup">
          Create your free account
        </Link>{" "}
        <Link className="btn alt" href="#tracks">
          Pick your course
        </Link>
        {/* Q1 (ruled at the seat, Oct 28, 2026): the headline of record
            SIGNS the page — it stands here as the closing sign-off,
            under the IS-lead hero above. Neither rejected lead
            candidate appears anywhere on this page. */}
        <p style={{ fontWeight: 800, letterSpacing: "0.06em", fontSize: "1.15rem", margin: "26px 0 0", color: "#f7f4ee" }}>
          Dont Just Know the Answer. <span className="accent">Know Why.</span>
        </p>
      </div>

      {/* MENTAL HEALTH BRIEFING — THE BOTTOM LINK (seat relay,
          Oct 28, 2026, 23:27 EDT): Mental Health leaves the boxes
          zone; at the bottom of the page it stands as this
          CLICKABLE LINK under the feature's name of record —
          "Mental Health Briefing" — directly above the Talk to
          Dispatch element, dooring to the Briefing's home
          (/profession/wellbeing). The strike label "Mental Health
          Debriefing" retires from the homepage with the box. This
          link is NOT a Dispatch click; the one-Dispatch-click
          accounting is untouched. Neighbors as built: immediately
          above, the closing band (the Q1 sign-off); immediately
          below, the Talk to Dispatch band that closes the page. */}
      <div style={{ background: "#0b0c0e", textAlign: "center", padding: "20px 6vw 4px" }}>
        <Link
          href="/profession/wellbeing"
          style={{ color: "#e8641e", fontWeight: 700, fontSize: "1.05rem" }}
        >
          Mental Health Briefing →
        </Link>
      </div>

      {/* TALK TO DISPATCH — THE BOTTOM ELEMENT (seat relay of
          Eric's word, Oct 28, 2026, 23:16 EDT: "Move the talk to
          dispatch above kids corner to the bottom of the page.
          That 'talk to dispatch' needs to be clickable to take
          you to dispatch. Get rid of the other dispatch button").
          This element — glyph, name, and line, composed as the
          Dispatch band at 22:53 EDT — stood doorless above the
          boxes zone under flag 1's 22:57 settlement (the page's
          one click then being B-1's button). Under the relay it
          MOVES here, the final homepage section above the footer
          chrome (immediately above: the closing band with the Q1
          sign-off; immediately below: the sticky phone CTA
          chrome), and it IS the page's one Dispatch click: the
          whole element doors through ProfileDoorLink to
          /profile#ask-the-desk — the same target B-1's removed
          button carried — with the dark-state behavior attached
          (the tutor is DARK until the Launch Sitting: a member
          lands on the profile's Ask-the-Desk section; a signed-out
          knock is mapped to the recorded demo at #tutor-demo on
          this page — the honest gated presence, never a fake live
          door, never a dead end). B-1's button is removed above;
          exactly ONE Dispatch click stands on this page. */}
      <section style={{ background: "#0b0c0e", color: "#e9edf1" }}>
        <ProfileDoorLink className="dispatch-door" testId="dispatch-door" href="/profile#ask-the-desk">
          <div style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
            <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true" style={{ flex: "none" }}>
              <circle cx="36" cy="36" r="30" fill="none" stroke="#e8641e" strokeWidth="3.5" />
              <circle cx="36" cy="36" r="19" fill="none" stroke="#e8641e" strokeWidth="3.5" />
              <circle cx="36" cy="36" r="7" fill="#e8641e" />
            </svg>
            <div style={{ flex: "1 1 320px" }}>
              <h2 style={{ textTransform: "uppercase", margin: "0 0 8px" }}>Talk to Dispatch.</h2>
              <p style={{ margin: 0, lineHeight: 1.55, maxWidth: "44em" }}>
                The study partner that talks back. Ask any question on the bank and hear the
                worked answer — explained out loud, cited to the book.
              </p>
            </div>
          </div>
        </ProfileDoorLink>
      </section>

      {/* Sticky phone CTA (P1 finding, Eric-approved): on small screens the
          two first-visit actions stay in thumb reach for the whole landing.
          Home page only — practice pages keep their own focused controls.
          The spacer keeps the bar from covering the footer on mobile.
          Sample-button targets of record: #tracks (retired Oct 21, 2026 —
          it scrolled to a picker, never a sample) → #samples (the old
          front-doors section) → the ONE sample door itself (Owner
          Critique Addendum 2, Oct 28, 2026): the button now doors
          straight to the Firefighter I sample pack, the same single
          door the sample band above carries. */}
      <div className="stickycta" role="navigation" aria-label="Quick actions">
        <Link className="btn" href="/practice/ff1">
          Try the free sample
        </Link>
        <Link className="btn alt" href="/signup">
          Join free
        </Link>
      </div>
      <div className="stickycta-spacer" aria-hidden="true" />
    </>
  );
}
