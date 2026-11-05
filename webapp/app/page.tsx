import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { qotdToday, sampleFor } from "@/lib/questions";
import B1VideoSlot from "@/components/B1VideoSlot";
import { deskSixtyStatus } from "@/lib/desk-sixty.server";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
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
   in the cure record and conformed back, in the open. (Lane 2
   note, Oct 30, 2026: the "five doors" in the composition summary
   below are the journey tiles DELETED in that pass — read the
   summary as history; the deletion note at the tiles' former
   place governs.) FIFTH LABEL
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
   Mental Health Debriefing link → Talk to Dispatch (the bottom
   element, the one click) → sticky chrome. */
/* The DAILY SIZE-UP box's sample matter (STRIKE OF RECORD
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
          (sha256 1b5a7199…). PERF RE-ENCODE (Nov 4, 2026 — #17
          cure): the slot now serves a WebP re-encode of that same
          master at its native 2000×1330 (quality 58, 198,836 B
          against the JPEG's 937,248 B) at /brand/hero-e1.webp;
          the master JPEG's bytes stand preserved in the lane
          snapshot (tmp-build/next-comp-successor/perf17/
          hero-e1.jpg.orig, sha256 as above). Framing, gradients,
          and geometry are unchanged — weight only. The framing is CSS, never baked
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
          is untouched). GRADIENT REFINEMENT (Every Click J-1,
          Oct 30, 2026 — CD §9.1, the named refinement on the
          ruled T1 × B sheet): the horizontal legibility gradient
          below is DEEPENED AND RE-CURVED from its exploration
          depth (0.84 → 0.58 @46% → 0.30 @78%) to the refined
          curve (0.93 → 0.90 @30% → 0.78 @52% → 0.48 @72% →
          0.26 @88% → 0.22) so BOTH headline lines sit fully on
          dark ground while the photograph's bright entry scene
          keeps the right third; the vertical layer, the framing
          (68% 58%), the type stack, and the doors stand
          unchanged. */}
      <div
        className="hero"
        style={{
          paddingTop: 26,
          paddingBottom: 30,
          backgroundImage:
            "linear-gradient(100deg, rgba(16,20,25,0.93) 0%, rgba(16,20,25,0.90) 30%, rgba(16,20,25,0.78) 52%, rgba(16,20,25,0.48) 72%, rgba(16,20,25,0.26) 88%, rgba(16,20,25,0.22) 100%), linear-gradient(to top, rgba(16,20,25,0.74), rgba(16,20,25,0.10) 58%), url(/brand/hero-e1.webp)",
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
        {/* D-1 CONFORM (§16.6, adopted whole by Eric at the seat,
            Oct 31, 2026): the hero support line reads the adopted
            sentence verbatim (the §16.6 band phrase P-7). It
            supersedes the strike's subline above; the eyebrow and
            the IS-lead stand untouched. */}
        <p style={{ fontSize: "1.12rem", lineHeight: 1.55, maxWidth: "38em", margin: "14px 0 4px" }}>
          Study for the certifications the fire service runs on — built from the book,
          taught until it makes sense.
        </p>
        <div className="cta-row">
          {/* ORGANIZATION PASS LANE 2 (Oct 30, 2026): this door's
              former target was the middle cert tab row's #tracks
              anchor — the row is DELETED in this pass (R-3), so the
              door re-points to /products#catalog, the estate's own
              page that lists the certifications, per the Path Rule
              (census §5 Lane 2 anchor spec). */}
          {/* D-2 CONFORM (§16.6, adopted whole by Eric at the seat,
              Oct 31, 2026): the hero carries the adopted design's
              two doors — FIND YOUR CERTIFICATION (the ember door;
              it SCROLLS TO THE CARDS, the #certifications anchor on
              the six-card section below) and TRY THE FREE SAMPLE
              (the white door; the sample's track door, unchanged
              below). Door 1's label and target conform here; its
              former /products#catalog target (the Lane 2 re-point
              above) is superseded by the adopted design at this
              door only — every other /products#catalog door on the
              page stands. */}
          <Link className="btn" href="#certifications">
            Find Your Certification
          </Link>
          {/* F-3 CONFORM (Oct 29, 2026; Eric ruled at the seat):
              the hero sample door doors STRAIGHT TO THE PLAYABLE
              SAMPLE — /practice/ff1, the one sample door of record,
              on the sticky phone CTA's pattern. Its former target
              (#sample, the B-1 exhibit section below) is no longer
              any door's sample target; the exhibit stands as a
              look-inside only. */}
          <Link className="btn light" href="/practice/ff1">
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

      {/* THE DIGITAL STORE BOX (Eric's doors-behind-doors
          direction, Nov 2, 2026): the digital store is ONE BOX on
          the front page, seated UP TOP with the primary doors —
          directly under the hero, leading the page's organization.
          One door tile naming the store, doored to the store's own
          landing (/store), where the shelf is organized by
          certification: each certification a box, everything for
          it behind that box's door. Door Standard anatomy in
          horizontal form (art band → title → one-line descriptor
          → destination foot); the whole tile is the link; NO price
          figure stands on it (C-1 + the door-price corollary).
          Art: the adopted master emblem, shown whole, contain-fit
          — the house mark for the house's store (its duties
          elsewhere stand as placed). The homepage's other ruled
          doors to the shelf (the chooser chip and the closing
          band's door, both to /products#catalog) stand untouched;
          this box is the store's named front door, added — nothing
          on this page is removed or moved. */}
      <section aria-label="The Digital Store" style={{ paddingTop: 26 }}>
        <Link className="storebox" href="/store">
          <span className="storebox-art">
            <picture>
              <source
                type="image/webp"
                srcSet="/brand/master-emblem-480.webp 480w, /brand/master-emblem-768.webp 768w, /brand/master-emblem.webp 1124w"
                sizes="120px"
              />
              {/* The master emblem as a plain img inside picture —
                  the wall tiles' own form (no next/image on brand
                  masters). */}
              <img
                src="/brand/master-emblem.png"
                alt="Master emblem — The Prevention Desk"
                loading="lazy"
                decoding="async"
              />
            </picture>
          </span>
          <span className="storebox-body">
            <span className="storebox-title">The Digital Store</span>
            <span className="storebox-desc">
              Study guides, exam systems, bundles, and terms — every digital product
              the Desk sells, organized by certification.
            </span>
          </span>
          <span className="storebox-foot">
            Enter the store{" "}
            <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
              <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </span>
        </Link>
      </section>

      {/* EVERY CLICK J-1 — THE SIX-CARD MID-PAGE (T1 PAPER ×
          COMPOSITION B — Eric's ruling at the seat, Oct 30, 2026,
          21:31 PDT; built to CD's REFINED sheet: files/brand/merch/
          every-click-2026-10-30/Six-Card Homepage - T1 Paper x
          Composition B - REFINED - 2026-10-30.png + CD section §9).
          This zone replaces the v4 journey section (heading · the
          band-phrase slot · the six pathway cards) and the boxes
          zone (Kids Corner · Station Store · the Daily Size-Up
          box), element for element per the restructure mapping of
          record (Every Click — Map Addendum 1 §2): the journey
          intents → the §5 chooser chips (destinations unchanged)
          · Training Division → Cards 4 + 6 · Kids Corner +
          Station Store → the secondary-doors row · the Daily
          Size-Up box → the Daily Dispatch band, carried whole
          below the grid. Nothing below this zone changes — B-1 ·
          crews · the tutor unit · the pricing door · help-now ·
          the bell plate · the closing band · the Talk to Dispatch
          bottom element · the sticky CTA stand at their pre-build
          bytes. The band phrase ("Built from the book. Taught
          until it makes sense.") retired with the journey section
          it headed; it stands nowhere else on this page — named
          here and in the build record, not smoothed. */}
      <section id="certifications" aria-label="Find your training">
        {/* §5 CHOOSER BAND — the v4 journey intents relabeled per
            the ruled design, as quiet outline chips that do not
            compete with the cards. Destinations are the pathway
            cards' own, unchanged: Prepare → /products#catalog
            (Studying) · Start → /cadet (Join) · Advance →
            /profile/success (Already in the Field; the Conflict
            #12 partition doors stand in this row, re-formed as
            chips) · Explore → /kids-corner (Exploring). DIRECTION 8
            SUPERSESSION (Nov 2, 2026): the Explore chip re-points
            to /fire-education — Kids Corner's one home is behind
            the Fire Education door (see the secondary-doors row
            below); the chip's intent and label stand unchanged.
            PRODUCTS = TWO DOORS SUPERSESSION (Nov 2, 2026): the
            Prepare chip re-points to /store — the #catalog anchor
            retired with the /products index it named; /store is
            the twelve group doors, the catalog's new home. The
            chip's intent and label stand unchanged.
            P5 PLACEMENT CONFORM (Nov 4, 2026): the Train My Crew
            chip came off this band whole on Eric's ruling —
            "Train my crew should be under the training division."
            The entry's home is the Training Division tab now (its
            Crew Training section), doored to /departments as it
            was here; the Departments & Crews purpose card below
            stands untouched, and crew entry on this page rides
            on that card. */}
        <div className="chooser-band">
          <h2 className="chooser-title">What brings you to the Desk?</h2>
          <nav className="qchips" aria-label="Start from your goal">
            <Link className="qchip" href="/store">
              Prepare for an Exam
            </Link>
            <Link className="qchip" href="/cadet">
              Start a Fire-Service Career
            </Link>
            <Link className="qchip" href="/profile/success">
              Advance My Certification
            </Link>
            <Link className="qchip" href="/fire-education">
              Explore Fire Safety
            </Link>
          </nav>
        </div>

        {/* THE SIX PURPOSE CARDS (directive §2; CD §3 anatomy:
            photographic band → title → one-line descriptor →
            ember-ticked include list → ember destination foot;
            the WHOLE card is the link; hover = 3px lift + the
            ember top rule lighting; focus-visible = ember ring;
            no prices, no readiness figures anywhere — the C8
            fence holds). COMPOSITION B: Card 1 carries the
            standing four (the directive's order — Driver/Operator
            before Fire Officer I) and HazMat took its own slim
            door below the grid — retired Nov 2, 2026 (Eric's
            ruling: HazMat under FF1 only, one instance). Card
            3's face is the CFI cover
            art of record (/brand/cfi-cover.webp): the still-life
            drawn on CD's sheets is a labeled MOCK placeholder
            and is never built in (refinement delta 3, CD §9.3). */}
        <div className="purpose-grid">
          {/* J-4 (Eric ruled at the seat, Oct 30, 2026, 22:16 PDT):
              Card 1 alone splits — its primary door keeps the photo,
              the body, and the foot whole (the standing anatomy, one
              level in), and a card-level CROSS-DOOR strips out of the
              card's foot to /cert/hazmat. The Firefighter chooser
              stands untouched; the HazMat chooser keeps tonight's
              ruled trio (Awareness · Operations · Technician
              staged). */}
          <div className="pcard">
            <Link className="pcard-main" href="/cert/firefighter">
            <span className="pcard-photo">
              <img
                src="/brand/every-click/card-firefighter-1024.webp"
                srcSet="/brand/every-click/card-firefighter-480.webp 480w, /brand/every-click/card-firefighter-768.webp 768w, /brand/every-click/card-firefighter-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="Firefighters in turnout gear and SCBA working inside a burn building during live-fire training."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>Firefighter Training</h3>
              <p className="pcard-desc">Every fireground certification, one door.</p>
              <ul className="pcard-ticks">
                <li>Firefighter I</li>
                <li>Firefighter II</li>
                <li>Driver/Operator</li>
                <li>Fire Officer I</li>
              </ul>
              <span className="pcard-foot">
                Firefighter certifications{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
            </Link>
            <Link className="pcard-cross" href="/cert/hazmat">
              HazMat — its own track{" "}
              <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
              </svg>
            </Link>
          </div>

          <Link className="pcard" href="/cert/emt">
            <span className="pcard-photo">
              <img
                src="/brand/every-click/card-ems-1024.webp"
                srcSet="/brand/every-click/card-ems-480.webp 480w, /brand/every-click/card-ems-768.webp 768w, /brand/every-click/card-ems-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="Two EMTs checking supplies at the patient compartment of an ambulance."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>EMS &amp; NREMT</h3>
              <p className="pcard-desc">EMT and NREMT exam preparation.</p>
              <ul className="pcard-ticks">
                <li>EMT exam preparation</li>
                <li>NREMT study resources</li>
                <li>EMS learning tools</li>
              </ul>
              <span className="pcard-foot">
                EMS training{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>

          {/* J-10 (Eric ruled at the seat, Oct 30, 2026, 22:35 PDT):
              Card 3 splits the way Card 1 did under J-4 — its
              primary door keeps the photo, the body, and the foot
              whole (the CFI cover face and the tick list
              byte-untouched), and the scenario + code doors
              SURFACE as cross-door strips at the card's foot,
              named by their own names of record: Walk the
              Inspection — the Inspection Simulator (/inspection)
              and The Code Watch (/code-watch). The doors do not
              move — both already stand as named doors on the
              three inspector desks; the card names them. No route
              is created, no destination changes, and the chooser
              and desks stand untouched. */}
          <div className="pcard">
            <Link className="pcard-main" href="/cert/fire-inspector">
            <span className="pcard-photo">
              <img
                src="/brand/cfi-cover-1024.webp"
                srcSet="/brand/cfi-cover-480.webp 480w, /brand/cfi-cover-768.webp 768w, /brand/cfi-cover-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="The Certified Fire Inspector cover art: code books, rolled plans, a clipboard, red tags, and a lit flashlight over blueprints."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>Fire Prevention</h3>
              <p className="pcard-desc">Inspector certifications and code study.</p>
              <ul className="pcard-ticks">
                <li>Fire Inspector I</li>
                <li>Fire Inspector II</li>
                <li>NFPA Certified Fire Inspector</li>
                <li>Inspection scenarios</li>
                <li>Code-related educational resources</li>
              </ul>
              <span className="pcard-foot">
                Fire Prevention training{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
            </Link>
            <Link className="pcard-cross insp" href="/inspection">
              Walk the Inspection — Inspection Simulator{" "}
              <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
              </svg>
            </Link>
            <Link className="pcard-cross insp" href="/code-watch">
              The Code Watch — exam and code changes, dated as they land{" "}
              <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
              </svg>
            </Link>
          </div>

          <Link className="pcard" href="/profile">
            <span className="pcard-photo">
              <img
                src="/brand/every-click/card-hub-1024.webp"
                srcSet="/brand/every-click/card-hub-480.webp 480w, /brand/every-click/card-hub-768.webp 768w, /brand/every-click/card-hub-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="A fire-behavior plume rolling across a burn-room ceiling during live-fire training."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>Study &amp; Practice</h3>
              <p className="pcard-desc">Practice, flashcards, games, and the daily question.</p>
              <ul className="pcard-ticks">
                <li>Practice exams</li>
                <li>Flashcards</li>
                <li>Study games</li>
                <li>Question of the Day</li>
                <li>Progress and readiness tools</li>
              </ul>
              <span className="pcard-foot">
                Study &amp; Practice{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>

          <Link className="pcard" href="/profile">
            <span className="pcard-photo">
              <img
                src="/brand/every-click/card-career-1024.webp"
                srcSet="/brand/every-click/card-career-480.webp 480w, /brand/every-click/card-career-768.webp 768w, /brand/every-click/card-career-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="A firefighter in a traditional helmet and SCBA at a doorway, backlit by daylight."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>My Career</h3>
              <p className="pcard-desc">Passport, applications, and interview prep.</p>
              <ul className="pcard-ticks">
                <li>Career Passport</li>
                <li>Applications</li>
                <li>Resume assistance</li>
                <li>Interview preparation</li>
                <li>Career development</li>
              </ul>
              <span className="pcard-foot">
                My Career{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>

          <a className="pcard" href="/app/departments.html">
            <span className="pcard-photo">
              <img
                className="focus-top"
                src="/brand/every-click/card-departments-1024.webp"
                srcSet="/brand/every-click/card-departments-480.webp 480w, /brand/every-click/card-departments-768.webp 768w, /brand/every-click/card-departments-1024.webp 1024w"
                sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                alt="A crew in turnout gear and SCBA making entry together at a training building."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="pcard-body">
              <h3>Departments &amp; Crews</h3>
              <p className="pcard-desc">Seats, instructors, and crew training.</p>
              <ul className="pcard-ticks">
                <li>Department training</li>
                <li>Crew seats</li>
                <li>Instructor resources</li>
                <li>Training management options</li>
              </ul>
              <span className="pcard-foot">
                Departments{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </a>
        </div>

        {/* THE HAZMAT SLIM DOOR stood here (Composition B, the
            full-width "HazMat Training" strip under the grid) —
            RETIRED Nov 2, 2026 on Eric's ruling, verbatim:
            "Hazmat under ff1 should be where its at and not a
            second one." HazMat's one homepage instance is the
            cross-door under Card 1 (Firefighter) above; this
            standalone door was the second one. */}

        {/* THE DAILY DISPATCH BAND — the boxes zone's Daily
            Size-Up box carried whole into a full-width band under
            the purpose grid: its eyebrow, its title (the name of
            record, TC-11: THE DAILY SIZE-UP — the band is the
            Daily Dispatch family element in the design's
            vocabulary; its box title is not re-ruled by the
            design), the day's question drawn LIVE from the QOTD
            pool (QotdBoxQuestion, never hardcoded), the line, and
            its door, all verbatim from the box it succeeds. */}
        <article className="dispatch-band">
          <p className="dispatch-eyebrow">Question of the Day</p>
          <h3>The Daily Size-Up</h3>
          <Suspense fallback={<p>Today&apos;s question — drawn fresh every day.</p>}>
            <QotdBoxQuestion />
          </Suspense>
          <p className="dispatch-line">A new question every day — answered, and cited to the book.</p>
          <p className="dispatch-doorline">
            <Link href="/qotd">Answer Today&apos;s Question →</Link>
          </p>
        </article>

        {/* THE SECONDARY-DOORS ROW — the directive's §6
            destinations as raised doors, not bare links (Eric's
            worded-link direction). Kids Corner + Station Store
            arrive from the retired boxes zone; the sample door
            doors to the one sample door of record (/practice/ff1
            — the F-3 settlement). HELP ME CHOOSE is armed by
            J-8's ruling (Eric, seat, Oct 30, 2026, 22:33 PDT): a
            live door to /help, and /help doors to the chooser
            layer — no choosing face built, never the mini
            diagnostic. ABOUT still stands in the Presence Law's
            honest state: its destination is J-8's remaining limb,
            unruled — the spot renders present and labeled "still
            completing," never as a live link, never as a dead
            button (directive §8).
            D-3 CONFORM (§16.6, adopted whole by Eric at the seat,
            Oct 31, 2026): the row's four §16.6 doors — Kids
            Corner · Station Store · The Free Sample · The Daily
            Dispatch — stand as DESIGNED doors in the adopted
            grammar (art band → title → one-line descriptor →
            hairline → destination foot; the whole door is the
            link; Door Standard anatomy). The Free Sample is the
            delta's own door: badge tile (the GO TRAIN badge of
            record, the gate's own file), its adopted line, its
            foot — doored to /practice/ff1 as ever. The row's
            other ruled spots (Help Me Choose · About · Contact /
            Support · Sign In) are NOT erased: they stand as
            mini-doors directly beneath, destinations unchanged.
            TWO POINTS ARE FLAGGED TO THE SEAT, NOT SETTLED HERE
            (build record §5): (C-1) the sheet draws the Daily
            Dispatch ONLY as this row door — the Daily Dispatch
            band above, carried whole under J-1 with the live
            question, stands untouched beside it; (C-2) the
            sheet's row is exactly four doors — the four ruled
            mini-doors beneath ride along until the seat rules
            the row's final membership. Art honesty (Door
            Standard §3): every tile is art of record shown
            whole, contain-fit — the Kids crew icons (lib/kids.ts
            order), the First-Due crewneck product shot, the
            badge of record, and the Dispatch target glyph (the
            bottom band's own inline mark). No stand-ins. */}
        <nav className="secdoors" aria-label="More of the Desk">
          {/* DIRECTION 8 — FIRE EDUCATION (Eric's direct
              direction, Nov 2, 2026, 08:27 PST, verbatim:
              "Another thing is having a Fire education door.
              This is where the kids corner will live. Documents
              needed for fire prevention week. Hand - outs.").
              The Kids Corner door that stood in this seat FOLDS
              INTO this door: Kids Corner gets ONE home, behind
              the Fire Education door — its route and whole
              junior ecosystem stand untouched behind it, and no
              separate Kids Corner door or link stands on this
              front page as a second location (the Explore chip
              above re-points here too). J-9's discoverability
              intent is served by this named door itself. The row
              stands at its ruled four. Art honesty (Door
              Standard §3): no photographic art of record exists
              for fire education, and the Kids crew icons name
              Kids Corner, not this door — the door carries a
              drawn device in the estate's ember line (an open
              book with a rising flame; the Daily Dispatch
              glyph and the Debriefing heart are the precedents),
              and the destination page opens with the same
              device and title (§8). Build record:
              files/Homepage - Fire Education Door - Build
              Record - 2026-11-02.md. */}
          <Link className="secdoor" href="/fire-education">
            <span className="secdoor-art">
              <svg width="64" height="64" viewBox="0 0 72 72" aria-hidden="true">
                <path
                  d="M36 7 C40.5 12.5 43 16.2 43 21.7 A7 7 0 1 1 29 21.7 C29 16.2 31.5 12.5 36 7 Z"
                  fill="#e8641e"
                />
                <path
                  d="M36 37 C29 31.5 19 30 9 32 L9 57 C19 55 29 56.5 36 62 C43 56.5 53 55 63 57 L63 32 C53 30 43 31.5 36 37 Z"
                  fill="none"
                  stroke="#e8641e"
                  strokeWidth="3.5"
                />
                <path d="M36 37 L36 62" fill="none" stroke="#e8641e" strokeWidth="3.5" />
              </svg>
            </span>
            <span className="secdoor-body">
              <span className="secdoor-title">Prevention &amp; Community Education</span>
              <span className="secdoor-desc">Kids Corner, Fire Prevention Week documents, hand-outs, articles, and tips.</span>
              <span className="secdoor-foot">
                All ages, free{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>
          <Link className="secdoor" href="/station-store">
            <span className="secdoor-art">
              <img
                src="/brand/station-store/first-due-crewneck.png"
                alt="The First-Due crewneck sweatshirt from the Station Store."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="secdoor-body">
              <span className="secdoor-title">Station Store</span>
              <span className="secdoor-desc">Carry the standard with you.</span>
              <span className="secdoor-foot">
                Merchandise{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>
          <Link className="secdoor" href="/practice/ff1">
            <span className="secdoor-art">
              <img
                src="/brand/gate-hero-l6-upload-1024.webp"
                alt="The Prevention Desk logo — the GO TRAIN mountain badge."
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="secdoor-body">
              <span className="secdoor-title">The Free Sample</span>
              <span className="secdoor-desc">15 real questions in each track&apos;s sample pack. Proof first.</span>
              <span style={{ color: "var(--slate)", fontSize: "0.88rem", lineHeight: 1.45 }}>
                The sample pack is 15 questions. The Firefighter I sample currently serves 14 — one question is held back.
              </span>
              <span className="secdoor-foot">
                Start free{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>
          <Link className="secdoor" href="/qotd">
            <span className="secdoor-art">
              <svg width="64" height="64" viewBox="0 0 72 72" aria-hidden="true">
                <circle cx="36" cy="36" r="30" fill="none" stroke="#e8641e" strokeWidth="3.5" />
                <circle cx="36" cy="36" r="19" fill="none" stroke="#e8641e" strokeWidth="3.5" />
                <circle cx="36" cy="36" r="7" fill="#e8641e" />
              </svg>
            </span>
            <span className="secdoor-body">
              <span className="secdoor-title">The Daily Dispatch</span>
              <span className="secdoor-desc">The Question of the Day, every day.</span>
              <span className="secdoor-foot">
                Daily{" "}
                <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
                  <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
                </svg>
              </span>
            </span>
          </Link>
        </nav>
        <nav className="minidoors" aria-label="Help, account, and the Desk" style={{ marginTop: 10 }}>
          <Link className="minidoor" href="/help">
            Help Me Choose
          </Link>
          <span className="minidoor staged" aria-label="About the Prevention Desk — still completing">
            About <span className="minidoor-state">still completing</span>
          </span>
          <Link className="minidoor" href="/help">
            Contact / Support
          </Link>
          <Link className="minidoor" href="/login">
            Sign In
          </Link>
        </nav>
      </section>

      {/* TEST YOUR KNOWLEDGE — THE FRONT-PAGE TOOLS DOOR (Eric's
          direction, Nov 2, 2026, 07:41 PST: "Tools to front."):
          the tools move OUT of Products to a front-page door of
          their own, named as Eric named it. The door seats here —
          the first door below the Find-your-training door set,
          above the trust strip — in the homepage store box's
          grammar (art panel → title → one-line descriptor →
          destination foot; the whole tile is the link), displacing
          nothing ruled: the six purpose cards, the chooser, the
          secondary-doors row, and the mini-doors above stand at
          their settled bytes. Behind the door (/test-your-
          knowledge): the tools that moved out of Products, laid
          out — the edition checker today — and the pre-test in
          its honest still-completing state (the descriptor names
          the state in the same breath; no door claims an unlive
          feature live, Door Standard §5). Art honesty (§3): no
          photographic art of record exists for this door and no
          stand-in is generated — the door carries a drawn device
          in the estate's ember line (a checklist with its check
          marked; the Daily Dispatch door's inline-glyph
          precedent). The companion placement — a cert-specific
          pre-test behind each certification door — is the same
          direction's second limb, owned by a separate lane on the
          cert faces; nothing here builds on them. */}
      <section aria-label="Test Your Knowledge" style={{ paddingTop: 26 }}>
        <Link className="storebox" href="/test-your-knowledge">
          <span className="storebox-art" aria-hidden="true">
            <svg width="64" height="64" viewBox="0 0 72 72">
              <rect x="16" y="8" width="40" height="56" rx="5" fill="none" stroke="#e8641e" strokeWidth="3.5" />
              <path d="M26 24 H48 M26 36 H48 M26 48 H40" fill="none" stroke="#e8641e" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M42 52 L47 57 L58 44" fill="none" stroke="#e8641e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="storebox-body">
            <span className="storebox-title">Test Your Knowledge</span>
            <span className="storebox-desc">
              The Desk&apos;s free tools in one place — and the pre-test, still
              completing, that will show your strengths and weak sections before
              you study.
            </span>
          </span>
          <span className="storebox-foot">
            Open the tools{" "}
            <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
              <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </span>
        </Link>
      </section>

      {/* SS-009 — PHONE STUDY, THE HONEST BROWSER LINE (seat's
          disposition on QA's PIN 4, Nov 4, 2026): the fact of
          record stated in one line, in the seat's own formulation —
          the Desk is a website; study runs in the browser, phone
          included, today; the native app is NOT released (internal
          preview only) and this line claims nothing for it: no
          app-store language, no availability claim. It seats
          directly under the tools door, where a phone-study
          question is answered on this face. */}
      <section aria-label="Study on any device" style={{ paddingTop: 22, paddingBottom: 0 }}>
        <p style={{ margin: 0, fontSize: "0.98rem" }}>
          Study in your browser, on any device — phone included. The app is on its way.
        </p>
      </section>

      {/* SS-006 / SS-007 / SS-008 — THE GATE FACE'S CASE, CARRIED IN
          (seat conforms on QA's Five-Question Pin + PIN 4,
          Nov 4, 2026). QA graded the homepage's trust (Q3) and
          difference (Q5) cases PARTIAL and its tutor explanation
          NOT ANSWERED, while the gate face — the stranger's face —
          answers all five in full: the articulation existed, one
          face out. These blocks carry the gate face's OWN
          sentences in (lib/gate-page.ts), verbatim, in its own
          block grammar — nothing new is claimed and nothing is
          authored here:
          · Block 1 (SS-006 + SS-007's first limb): the gate's
            "Original questions, written from the source" block ·
            its lede's authorship sentence · its edition-pinned
            keying sentences · its track cards' edition lines.
            The corrections limb names the Corrections Register
            in the words of the faces that serve it (/legal's
            corrections line + the /corrections family's own
            description of the Register), linked to /corrections.
            No worked answer is added: the closing line is
            SS-006's ruled pointer — the worked proof lives one
            door in, at the sample (the B-1 exhibit below).
          · Block 2 (SS-007's second limb + SS-008 whole): the
            gate's Dispatch block · the tutor's own welcome words
            for the caps (lib/tutor/welcome.ts — signed-in members
            25 study calls a day · PLUS 150) · the Dispatch box's
            own still-completing sentence for the tutor's
            pre-launch state (components/DispatchChatBox.tsx —
            the tutor stays dark until the Launch Sitting, and
            opens on its proving record; nothing here implies it
            is live today).
          · Blocks 3–4 (SS-007's remaining limbs): the gate's
            readiness block and Career Passport block, verbatim.
          Placement: the blocks seat ahead of the trust strip,
          whose two policy ticks then read as this section's
          policy doors; the strip itself stands at its ruled
          two statements, untouched. The hero does not move. */}
      <section aria-label="How the Desk works">
        <h2 style={{ marginTop: 0 }}>How the Desk works</h2>
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 18 }}>
          <h3 style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>Original questions, written from the source</h3>
          <p style={{ margin: 0, maxWidth: "760px" }}>
            Questions across every study bank, plus a timed Fire Inspector II set. Every one
            written for the Desk from the texts the exams are built on — IFSTA and NFPA 1010
            for firefighters, the ICC codes for inspectors, NFPA standards for the CFI, AAOS
            for EMTs, NFPA 470 and the DOT ERG for HazMat. Wherever a code section governs
            an answer, the citation rides with it, so you learn the why — not just the letter.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Built by fire-service professionals, backed by the code, and built around one
            idea: nobody trains alone.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Firefighter prep is built on the IFSTA Essentials teaching line, keyed to the
            NFPA job performance requirements. Inspector prep is keyed to ICC &amp; NFPA.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Built on NFPA 1010 (2024) — Washington certifies to NFPA 1001 (2019). ICC on the
            2021 IFC / IBC · NFPA CFI on NFPA 1030 (2024), NFPA 1 (2024), NFPA 101 (2024).
            Built on NFPA 470 (2022) and the DOT ERG.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Every correction on the Desk&apos;s record, published — the date, the item, what
            was wrong, what changed: the{" "}
            <Link href="/corrections">Corrections Register</Link> carries every decided
            content-error report, with its dated correction when an item was fixed.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            The worked proof lives one door in, at the sample — a real question with its
            worked answer and citation stands open in the sample exhibit below.
          </p>
        </div>
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 18 }}>
          <h3 style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>Talk to Dispatch — the tutor that walks you to the why</h3>
          <p style={{ margin: 0, maxWidth: "760px" }}>
            Miss a question and Talk to Dispatch walks you back to the reasoning and the
            source — then rebuilds that weakness into drills, flashcards, and fresh questions
            until your read moves. Ask it like you&apos;d ask the officer across the table.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Signed-in members are cleared for 25 study calls a day. PLUS clears you for 150,
            a fresh plan every morning, and your history stays on file.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Talk to Dispatch is still completing — the tutor stays dark until the Launch
            Sitting, and opens on its proving record.
          </p>
        </div>
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 18 }}>
          <h3 style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>Timed Runs and a readiness read that tells you plainly</h3>
          <p style={{ margin: 0, maxWidth: "760px" }}>
            Sims that run at real test pace, scores broken out by domain, and a Tool Roll
            read that tells you exactly where you stand — what&apos;s solid, what&apos;s thin,
            and what to drill next.
          </p>
          {/* SS-012 (Nov 4, 2026): the readiness-limits line
              inside the block that states the measures half —
              this block is the face's first and only verdict
              mention (QA placement census, Nov 4, 2026). */}
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            {READINESS_LIMITS_LINE}
          </p>
        </div>
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 18 }}>
          <h3 style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>Get Hired — Career Passport walks the hallway with you</h3>
          <p style={{ margin: 0, maxWidth: "760px" }}>
            Between ready and hired stands a hallway of doors: application, written, physical,
            background, oral board, offer. Career Passport walks every one with you — a resume
            builder, application support, and a Cadet stage built for each door, so passing
            the exam is the start of the plan, not the end of it.
          </p>
        </div>
      </section>

      {/* D-4 — THE TRUST STRIP (§16.6, adopted whole by Eric at
          the seat, Oct 31, 2026; CONFORMED to two lines by his
          ruling of Oct 31, 2026, 11:58 PDT — "Delete 3. 1 and 2
          good", carried in CD's build spec): exactly two
          statements, verbatim, each drawn only from a standing
          policy and each linking to its policy page — the
          sourcing statement (/legal#about) · the Corrections
          Policy (/legal#corrections: any question can be
          challenged free of charge; every correction is
          published). The refund line is deleted from THIS
          STRIP ONLY (Eric's ruling) — the refund law stands
          untouched in policy at /legal#refunds. No
          testimonials, no rates, no guarantees — nothing prints
          here that a policy page does not already say. It
          stands where the adopted design places it: after the
          secondary-doors row, ahead of the page's close. */}
      <section className="truststrip" aria-label="The Desk's policies">
        <div className="trust-cell">
          <p className="trust-line">
            <span className="trust-tick" aria-hidden="true">✓</span> Every question sourced to IFSTA, NFPA, or ICC text.
          </p>
          <Link className="trust-link" href="/legal#about">
            Read the policy
          </Link>
        </div>
        <div className="trust-cell">
          <p className="trust-line">
            <span className="trust-tick" aria-hidden="true">✓</span> Challenges are free — the log is public.
          </p>
          <Link className="trust-link" href="/legal#corrections">
            Read the policy
          </Link>
        </div>
      </section>
      {/* C9 — THE COST STRIP (Top-10 Revival, Nov 4, 2026; the
          Oct 17 Desk Packet's item 9, ADOPTED: KEEP — the Exam 67
          cost-of-failing strip). The strip prints LABELED
          COMPONENTS only — no sum, no total, nothing composed
          (Money's verification, Nov 4, 2026: no single sum
          sustains). Its figures, each with its basis, in order:
          · $320 — ICC's third-party FI-II exam fee (Exam 67),
            Currency Register EX-ICC-01 VERIFIED to ICC's shop
            page; sustained ONLY as a labeled third-party fee
            (Record-Layer F-3, Money's adjudication, Nov 4, 2026),
            printed here in the estate's third-party label form —
            the figure welded to "— paid to ICC" in the same
            breath (the form lib/certs.ts carries for the NFPA
            program fee: "$499 — paid to NFPA"). It is not a Desk
            price and composes nothing.
          · $59 — the Desk's own Guide price, SUSTAINED by Money
            as the lawful contrast form (the Desk's price printed
            as a contrast beside the third-party costs). The one
            Desk figure on this strip, in that form only.
          · $15.99/month — the Pocket Prep premium figure of the
            Desk's competitor teardown of record (SUSTAINED as
            that figure; the foreign $17.99 claim does not
            govern), printed with the competitor named and the
            per-month unit shown; its Oct 24 re-verify flag is
            carried in the build record.
          · $104 — the NREMT application fee, SUSTAINED as a
            labeled third-party fee under the same label
            discipline as the $320 — never a Desk price.
          The retired static card's derived "pays for itself in
          about 3.7 months" arithmetic does NOT revive: a
          composition, not a figure of record. New copy on this
          strip stands as PLI-check items in the build record
          (Top-10 Revival C9) until PLI's claims check passes it. */}
      <section aria-label="The cost of an attempt">
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 18, marginTop: 18 }}>
          <p className="eyebrow" style={{ margin: "0 0 6px" }}>The cost contrast</p>
          <h3 style={{ fontSize: "1.1rem", margin: "0 0 6px" }}>Failing costs more than prep</h3>
          <p style={{ margin: 0, maxWidth: "760px" }}>
            One failed attempt at ICC Fire Inspector II pays the Exam 67 fee again:{" "}
            <b>$320 — paid to ICC</b>.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            The Desk&apos;s Guides are <b>$59 once</b> — yours permanently. No monthly bill,
            ever.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Pocket Prep premium runs <b>$15.99 a month</b>, every month — the competitor
            figure from the Desk&apos;s teardown.
          </p>
          <p style={{ margin: "10px 0 0", maxWidth: "760px" }}>
            Studying for the EMT exam instead? A failed NREMT attempt pays the application
            fee again: <b>$104 — paid to NREMT</b>.
          </p>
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
              Ten real questions from each track&apos;s bank — the Quick 10 window on each
              track&apos;s free sample pack, the same for everyone, because it&apos;s a standard,
              not a teaser.
            </p>
          </div>
        </div>
      </section>

      {/* CREW BUYING MOVED BEHIND ITS DOOR (Eric's ruling,
          Nov 2, 2026 — "The buying for a crew should be in the
          department area door. Not front page."): the "Buying
          for a crew?" section stood here — crew packs · Bureau
          Plan · Class Pass · First-Due/founder terms · the crew
          CTA. Every element already lives behind the
          Departments & Crews door on /departments (crew packs
          and per-seat math at #crew-readiness · the Bureau Plan
          $119 per seat per year at #bureau-plan · Class Pass
          $29 per head, minimum 10, at #class-pass · the
          First-Due founding line and the founder definition
          verbatim · the progress-report field list · the quote
          promise and purchasing posture at #purchasing), so
          the section came off whole; nothing moved and nothing
          was retired. The front page keeps the doors — the
          Departments & Crews card above. (The Train My Crew chip
          that also stood in the chooser band at that hour was
          relocated to the Training Division tab by the P5
          placement conform of Nov 4, 2026; the card stands
          untouched.) Build record: files/Homepage - Crew Buying
          Behind Its Door + Dispatch Section Off - Build Record
          - 2026-11-02.md. */}

      {/* THE HOMEPAGE TALK TO DISPATCH UNIT STOOD HERE
          (components/TutorDemo) — OFF THE FRONT PAGE WHOLE
          (Eric's explicit word, Nov 2, 2026: "Shouldn't be
          another talk to dispatch on front page again"). The
          block — the "Talk to Dispatch" name, the
          still-completing line, and its Create a free account /
          Members buttons — was the repeating instance beside
          the one front-page instance, the compact Dispatch
          pill (the globally mounted DispatchChatBox). The
          component stands unmounted in the tree; the recorded
          demo's home is the box's signed-out face, untouched. */}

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

      {/* THE HELP RIGHT NOW STRIP STOOD HERE — OFF THE FRONT PAGE
          (Eric's door ruling, Nov 2, 2026: 06:20 "There should be a
          mental health debriefing door. Not this link/ wording." ·
          07:29 "Mental health debriefing is the name and it
          shouldn't be under products. It should be on the front
          page at the bottom with a door to the resources."). The
          strip's wording comes off the face; its content is NOT
          deleted — every line lives one tap behind the Debriefing
          door at the bottom of this page, on the corner's own face
          (/profession/wellbeing): the 988 and Crisis Text Line
          lines stood on that face's help-right-now card already,
          the immediate-danger 911 line was placed on the same card
          by this build, and that face doors onward to the full
          Help Now page. The W-H2 form this block carried (the
          crisis numbers stand ON the page, never behind a tap) is
          superseded on this face by the owner's door ruling.
          Build record: files/Homepage - Mental Health Debriefing
          Door - Build Record - 2026-11-02.md. */}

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
        {/* Third #tracks dependent, conformed in Lane 2 (Oct 30,
            2026): the closing band's door also targeted the deleted
            middle row; it re-points to /products#catalog with the
            other two (the census named two; this third instance is
            named in Lane 2's record, not smoothed). NOV 2, 2026
            RE-POINT (Products = Two Doors build): the #catalog
            anchor retired with the index this door targeted — the
            door now lands on /store, the twelve group doors, with
            the chooser chip above; the label stands. */}
        <Link className="btn alt" href="/store">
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

      {/* MENTAL HEALTH DEBRIEFING — THE DOOR (Eric's words,
          Nov 2, 2026: 06:20 "There should be a mental health
          debriefing door. Not this link/ wording." · 07:29
          "Mental health debriefing is the name and it shouldn't
          be under products. It should be on the front page at the
          bottom with a door to the resources."). The C-3 one-link
          form (Oct 31, 2026) that stood in this seat becomes a
          full door in the homepage's door grammar (art panel →
          title → one-line descriptor → destination foot; the
          whole tile is the link), in the SAME seat — the page's
          bottom section, directly under the closing band (the
          Talk to Dispatch band it once sat above is off this page
          whole; the compact Dispatch pill is untouched by this
          build). The name is the name of record — Mental Health
          DEBRIEFING; "Briefing" is not its name anywhere. The
          door leads to the resources: the standing Debriefing
          face, /profession/wellbeing, which opens with this same
          name as its heading and lays the corner out — peer
          support, the debriefing resources, and the full crisis
          set on its help-right-now card, one tap behind this
          door. Art: the corner's own device, the green heart, as
          a drawn glyph (the Daily Dispatch door's inline-glyph
          precedent); no photographic art of record exists for
          this corner and no stand-in is generated. The same
          ruling took the Debriefing box off /products (the
          StoreEntryForm caller there passes the box off); the
          box's Station Store hub form stands under its own
          record. Build record: files/Homepage - Mental Health
          Debriefing Door - Build Record - 2026-11-02.md. */}
      <section className="mhdoor" aria-label="Mental Health Debriefing">
        <Link className="mhdoor-tile" href="/profession/wellbeing">
          <span className="mhdoor-art" aria-hidden="true">
            <svg width="52" height="52" viewBox="0 0 24 24">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                style={{ fill: "var(--green-lit)" }}
              />
            </svg>
          </span>
          <span className="mhdoor-body">
            <span className="mhdoor-title">Mental Health Debriefing</span>
            <span className="mhdoor-desc">
              Peer support, debriefing after hard calls, and the crisis lines — a
              quiet corner of support and resources for first responders and the
              people who love them. Nothing is sold here, and nothing is asked of you.
            </span>
          </span>
          <span className="mhdoor-foot">
            Open the corner{" "}
            <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
              <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
            </svg>
          </span>
        </Link>
      </section>

      {/* THE BOTTOM TALK TO DISPATCH ELEMENT STOOD HERE — OFF
          (Eric's one-door ruling, Nov 2, 2026, completing the
          arc his Oct 28, 2026 word began): the full-width
          dispatch-door element (glyph · "Talk to Dispatch." ·
          the still-completing line, doored to
          /profile#ask-the-desk) was a second in-page Dispatch
          door on this page. It comes off whole: the compact
          Dispatch pill at the corner — the globally mounted
          DispatchChatBox — is the front page's ONE Dispatch
          instance. No in-page Dispatch section or door stands
          on this page. Build record: files/Homepage - Crew
          Buying Behind Its Door + Dispatch Section Off - Build
          Record - 2026-11-02.md. */}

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
