import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import {
  CERT_ORDER,
  CERTS,
  isCertSlug,
} from "@/lib/certs";
import { STUDY_PLAN_LIVE } from "@/lib/launch-state";
import { bankFor, domainsFor, sampleFor, sampleHoldNote } from "@/lib/questions";
import { isGaugeTrack } from "@/lib/gauge";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import { isCfiSaleFenced, money, productsForCert } from "@/lib/products";
import { RESET_PRICE_LINE } from "@/lib/second-attempt";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import BuyButton from "@/components/BuyButton";
import LadderGateServer from "@/components/LadderGateServer";
import SampleReport from "@/components/SampleReport";
import TenMinutesDoor from "@/components/TenMinutesDoor";
import SampleAutopsy from "@/components/SampleAutopsy";
import AccuracyProof, { evidenceForCert } from "@/components/AccuracyProof";
import EditionTab from "@/components/EditionTab";
import CfiPipelineNote from "@/components/CfiPipelineNote";
import GuardianWelcomeNote, {
  GuardianWelcomeBanner,
} from "@/components/GuardianWelcomeNote";
import BookExam from "@/components/BookExam";
import Practicals from "@/components/Practicals";
import DoorRow from "@/components/DoorRow";
import PreTestSpot from "@/components/PreTestSpot";
import StepFaces from "@/components/StepFaces";
import JoinFreeBand from "@/components/JoinFreeBand";
import NextPath from "@/components/NextPath";
import CertCover, { coverFor } from "@/components/CertCover";
import CertHeadMark from "@/components/CertHeadMark";
import TrackCoin from "@/components/TrackCoin";
import TrackBand from "@/components/TrackBand";
import PathwayDevice from "@/components/PathwayDevice";
import { CERT_PATHWAY } from "@/lib/pathways";

/* Organization Pass Lane 3 (Oct 30, 2026; census of record §5):
   the wall's ONE-line what-it-is slot carries the blurb's first
   sentence only — later sentences (cross-sell essays, edition
   essays, second-feature lists) leave the card face; the catalog
   data itself is untouched (lib/products.ts is pin-fenced), and
   the full includes still print in full on /pricing. */
function firstSentence(text: string): string {
  const m = text.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
}

/* Desk Conform (FF-I build sheet, Nov 9, 2026): the hero carries the
   blurb's ONE hook line; the remainder of the blurb stands whole
   inside the bank collapse, so the hook conform drops no fact —
   the retention guard's read covers the remainder in its collapse
   seat. Empty for single-sentence blurbs. */
function blurbRemainder(text: string): string {
  const first = firstSentence(text);
  return text.slice(first.length).trim();
}

export function generateStaticParams() {
  return CERT_ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/cert/[slug]">) {
  const { slug } = await props.params;
  if (!isCertSlug(slug)) return {};
  const cert = CERTS[slug];
  // Per-cert share crops from the adopted covers where they exist
  // (Placement Design §3); every other desk shares the master OG crop.
  const ogImage =
    slug === "fi2"
      ? "/brand/og-fi2.png"
      : slug === "emt"
        ? "/brand/og-emt.png"
        : "/og-image.png";
  return {
    title: `${cert.name} — The Prevention Desk`,
    description: cert.metaDescription ?? cert.blurb,
    // B-3 (Eric's ruling at the seat, Oct 30, 2026): the six track
    // pages — one per served certification track, CERT_ORDER's six —
    // are INDEXABLE as a named posture act, carved out of the
    // launch-sitting posture reservation. The explicit positive
    // robots posture is the carve-out's tree form (the /profile/
    // success layout's precedent): the sitemap already carries all
    // six via certRoutes, and robots.txt does not disallow them.
    // Indexable is a posture, not a gate exemption — the gate and
    // GATE_PUBLIC_PATHS are untouched, and the served-side reads
    // ride the next wave.
    robots: { index: true, follow: true },
    alternates: { canonical: `/cert/${slug}` },
    openGraph: {
      title: `${cert.name} — The Prevention Desk`,
      description: cert.metaDescription ?? cert.blurb,
      images: [{ url: ogImage, width: 1200, height: 630, alt: cert.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cert.name} — The Prevention Desk`,
      description: cert.metaDescription ?? cert.blurb,
      images: [ogImage],
    },
  };
}


type PathwayDoor = { name: string; line: string; href?: string };
const PATHWAY_DOORS: Partial<Record<string, PathwayDoor[]>> = {
  ff1: [
    { name: '🎓 Intro 1 — Firefighter I Foundations', line: 'The first unit of the Firefighter I track', href: '/cert/ff1/intro-1' },
    { name: '🎓 Intro 2 — Firefighter II Foundations', line: 'The first unit of the Firefighter II track', href: '/cert/ff2/intro-2' },
    { name: '🎓 Intro 3 — Reading Buildings', line: 'Step 0 of the inspector direction', href: '/cert/fi1/intro-3' },
    { name: 'Class C-1 — Fire Behavior and Dynamics Foundations', line: 'The class behind this desk&apos;s fire-behavior questions', href: '/bureau/training-officer/class-c-1' },
    { name: 'Class C-2 — Understanding Flow Paths', line: 'The class behind this desk&apos;s ventilation questions', href: '/bureau/training-officer/class-c-2' },
    { name: 'Class C-3 — Ventilation Tactics', line: 'The tactics class behind this desk&apos;s ventilation shelf', href: '/bureau/training-officer/class-c-3' },
    { name: 'Class C-4 — Heat Transfer, PPE and Exposures', line: 'Heat Transfer, PPE and Exposures' },
    { name: 'Class C-19 — Water Application and Hose-Stream Mechanics', line: 'Water Application and Hose-Stream Mechanics' },
    { name: 'Class C-5 — Search & Rescue in Single-Family Structures', line: 'The search class behind this desk&apos;s Area 8 shelf', href: '/bureau/training-officer/class-c-5' },
    { name: 'Class C-7 — Residential Attic and Exterior Fires', line: 'Residential Attic and Exterior Fires' },
    { name: 'Class C-9 — WUI Structure Triage', line: 'WUI Structure Triage' },
    { name: 'Class C-6 — Evidence-Based Structural Firefighting', line: 'The synthesis class behind this desk&apos;s tactics work', href: '/bureau/training-officer/class-c-6' },
    { name: 'Class C-8 — Search & Rescue (FF-II Half) + Live-Fire Training Safety', line: 'The operation class behind this line&apos;s search work', href: '/bureau/training-officer/class-c-8' },
    { name: 'Class C-17 — Fire Patterns and Origin Reading', line: 'Fire Patterns and Origin Reading' },
  ],
  ff2: [
    { name: '🎓 Intro 2 — Firefighter II Foundations', line: 'The first unit of the Firefighter II track', href: '/cert/ff2/intro-2' },
    { name: 'Class C-6 — Evidence-Based Structural Firefighting', line: 'The synthesis class behind this desk&apos;s tactics work', href: '/bureau/training-officer/class-c-6' },
    { name: 'Class C-8 — Search & Rescue (FF-II Half) + Live-Fire Training Safety', line: 'The operation class behind this line&apos;s search work', href: '/bureau/training-officer/class-c-8' },
  ],
  fi1: [
    { name: '🎓 Intro 3 — Reading Buildings', line: 'Step 0 of the inspector direction', href: '/cert/fi1/intro-3' },
    /* The egress lesson door (Nov 14, 2026): "Measuring the
       Means of Egress" — this desk's field-measurement lesson,
       seated with the General Provisions cluster its bank
       items examine (Division's FI-I lesson spec). It seats
       here, directly behind the ladder's Step 0 entry, in the
       pathway's order. */
    { name: '📏 Measuring the Means of Egress', line: 'The egress lesson: corridor, door and stair widths and the egress distances, measured in the field against the Chapter 10 limits', href: '/cert/fi1/means-of-egress' },
    /* Class C-10 cross-doors (Nov 12, 2026): the first class
       keyed onto the inspector ladder (Division's catalogue
       keying, PLI sustained whole) doors from all three
       inspector desks in pathway order, this desk first.
       Each desk's line states the keying's relation to
       that ladder in the keying's own grades — no line
       claims coverage the grades do not carry: this desk
       holds supporting keys only. */
    { name: 'Class C-10 — ESS and Lithium-Ion Response', line: 'The ESS class — keyed onto this desk&apos;s ladder with supporting keys on its regulated-materials and administration ground', href: '/bureau/training-officer/class-c-10' },
  ],
  /* F2 Pathways cure (Nov 11, 2026): the FI-II desk carried NO
     pathway entry at all — its "The pathway" heading stood over
     nothing (QA's Completeness Census: "lesson media ABSENT").
     The two entries seated here are the desk's own existing
     stock in path order: the inspector direction's Step 0 (the
     ladder's entry, cross-doored exactly as the FF-I desk
     cross-doors it) and the 2021 IBC Module — this desk's
     second book, doored from its practice home; its line is the
     study plan's own graded statement of the module's share.
     No FI-II class layer exists in the class catalogue to seat;
     that gap is named in the build record, not papered here. */
  fi2: [
    { name: '🎓 Intro 3 — Reading Buildings', line: 'Step 0 of the inspector direction', href: '/cert/fi1/intro-3' },
    { name: '📘 The 2021 IBC Module', line: 'The second book of Exam 67 — about a quarter of the exam is sourced from the 2021 IBC, and the study plan works it across the whole tour', href: '/practice/fi2/ibc' },
    { name: 'Class C-10 — ESS and Lithium-Ion Response', line: 'The ESS class — its planning lesson lands direct on this desk&apos;s regulated-materials ground, and its keys stand across the ladder on its face', href: '/bureau/training-officer/class-c-10' },
  ],
  cfi: [
    { name: '🎓 Intro 4 — The Certified Fire Inspector', line: 'Step 0 of the CFI track', href: '/cert/cfi/intro-4' },
    { name: 'Class C-10 — ESS and Lithium-Ion Response', line: 'The ESS class — two of its lessons land direct on this track: plans review, and the damaged-battery quarantine in field inspection', href: '/bureau/training-officer/class-c-10' },
  ],
  emt: [
    { name: '🎓 EMT Intro — The Assessment Mind', line: 'Step 0 of the EMT track', href: '/cert/emt/step-0' },
    { name: 'Class C-12 — EMT Understanding', line: 'EMT Understanding' },
  ],
};

/* Estate Conform Wave 1 (Nov 15, 2026): the door arrow, in the
   homepage's own form (app/page.tsx's ARROW) — graphic only,
   never copy. */
const ARROW = (
  <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true">
    <path d="M1 6 H20 M14 1 L20 6 L14 11" fill="none" stroke="currentColor" strokeWidth="2.4" />
  </svg>
);

export default async function CertPage(props: PageProps<"/cert/[slug]">) {
  const { slug } = await props.params;
  if (!isCertSlug(slug)) notFound();
  const cert = CERTS[slug];
  const products = productsForCert(slug);
  /* Organization Pass Lane 3: the wall's legal notes (delivery /
     refund) leave the cards and print once — distinct texts, in
     wall order — as full-width cite lines under the grid.
     REFUND LINK CONFORM (Eric's ruling, Nov 14, 2026): the refund
     notes no longer join this collection — refunds home on /legal
     only, and the terms section below carries one plain link line
     in their place. Delivery notes collect exactly as before. */
  const legalNotes: string[] = [];
  for (const p of products) {
    const n = p.deliveryNote;
    if (n && !legalNotes.includes(n)) legalNotes.push(n);
  }
  const hasSystem = products.some((p) => p.slug === `${slug}-system`);
  const domains = domainsFor(slug);
  const bank = bankFor(slug);

  return (
    /* Estate Conform Wave 1 (Nov 15, 2026): the dashboard in the
       homepage language — the .crt scope in globals.css carries
       the Station Palette tokens for this face (bands · door
       cards · disclosure doors · the one dark band), per CD's
       Estate Conform spec. Dress only: content, doors, figures
       and hrefs stand exactly as built. */
    <div className="crt">
      <div className="hero">
        {/* Pathway header device (Pathway Theming, adopted Oct 24, 2026):
            the pathway's band opens the desk, edged in this cert's shade;
            the pathway name is printed in the device (D-5). */}
        <PathwayDevice pathway={CERT_PATHWAY[slug]} edge={slug} />
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          {cert.org} · Certification dashboard
        </p>
        {/* Picture Plan Item 2 (Oct 30, 2026): the desk's header
            band — the track's signature plate carrying this H1 at
            its lower-left (CD Treatment Supply Pack #1 §2).
            CERT-FACE CONFORM (CD's ONE DOOR ruling + survivor
            schedule, Nov 14, 2026): the band is the dashboard's
            ONE hero — the scene — and on the conformed faces the
            cert's emblem seats small and unframed inside the
            band beside the name (CertHeadMark, the emblem's
            interior-header home). CFI stands whole under the
            ruling (its single cover is its door), so its band
            carries the name alone, exactly as before. */}
        <TrackBand desk={slug}>
          {slug === "cfi" ? (
            <h1>{cert.name}</h1>
          ) : (
            <div className="tb-headrow">
              <CertHeadMark slug={slug} />
              <h1>{cert.name}</h1>
            </div>
          )}
        </TrackBand>
        <p className="lede">{firstSentence(cert.blurb)}</p>

        {/* CERT-FACE CONFORM (Nov 14, 2026): the framed emblem
            slot that stood here is RETIRED on the conformed faces —
            the emblem's homes are the header mark above and the
            product face at full ceremonial size. CFI's slot stands
            untouched: its single cover is its own cert's door.
            (The slot's prior law — Emblem placement P03 + the S-4 /
            Amendment 6 succession — is discharged by the ruling
            for the five conformed faces.) */}
        {slug === "cfi" &&
          (coverFor(slug) ? <CertCover slug={slug} /> : <TrackCoin slug={slug} />)}
      </div>
      {/* Guardian banner (QA Fork 2, Oct 26, 2026, seat settlement B by
          delegation): the EMT desk opens with the closure fact — the
          banner rides directly under the exam-facts strip, ahead of the
          desk's first section; the complete note stays lower (below the
          products section). EMT only — the banner renders null elsewhere. */}
      <GuardianWelcomeBanner cert={slug} />
      {/* Exam-Edition Tab (Oct 19, 2026): FI-I alone carries it — the
          only desk with two verified live exam editions (ET-1 fence). */}
      {slug === "fi1" && <EditionTab cert="fi1" />}
      <CfiPipelineNote cert={slug} />
      {/* CERT-FACE CONFORM (Nov 14, 2026): the GEN-12 scenic bands
          that stood here (the PASS-device plate for FF-I, The
          Measure for FI-I — placement of record, Oct 25, 2026)
          are OFF the dashboards whole. Under CD's ruling a topic
          photo seats inside its lesson at the lesson's head,
          never stacked on the dashboard; the two lessons are not
          named in the record, so the lesson seats stand as an
          open item (the conform's build record carries it) and
          the plates wait in custody — the dashboards carry the
          one scene band only. */}
      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip adopted in the Oct 19 IA pass (P2) — every section below
          carries the id its door names. Ask the Desk is a named door,
          never collapsed (Sales condition, carried). */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#exam", label: "The Exam" },
          { href: "#learn", label: "Learn" },
          { href: "#practice", label: "Practice" },
          { href: "#help", label: "Help" },
          { href: "#products", label: "Products" },
        ]}
      />
      <section id="exam" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>The Exam</h2>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The facts</h3>
      <div className="strip" aria-label="Exam facts">
        {/* D-C8, ruled WIRE by Eric's tap (Oct 25, 2026): the EMS coin
            single takes its Oct 21 mapped display slot on the EMT
            desk, leading the facts strip as the desk's seal. The hero
            cover slot is untouched (Amendment 6 succession — never
            both in that slot); this is display duty, ≥96px floor
            honored at 112px, from the locked master strike. */}
        {slug === "emt" && (
          /* eslint-disable-next-line @next/next/no-img-element -- locked display master, display duty only */
          <img
            src="/brand/coin-ems-dark.png"
            alt="EMS coin — The Prevention Desk"
            className="strip-seal"
            width={112}
            height={112}
            loading="lazy"
          />
        )}
        {cert.examFacts.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>
      {cert.pathNote && (
        <section style={{ paddingTop: 22 }}>
          <p className="lede" style={{ marginBottom: 0 }}>
            <b>Where this fits:</b> {cert.pathNote}{" "}
            {cert.pathHref && <Link className="doorlink" href={cert.pathHref}>{cert.pathLabel}</Link>}
          </p>
        </section>
      )}
      <section id="bank" style={{ paddingTop: 0 }}>
        <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>
              What the bank covers
            </h3> 
            <span className="wp-mark" aria-hidden="true">
              +
            </span>
          </summary>
        <p className="lede" style={{ marginBottom: 16 }}>
          {cert.sampleNote} The full bank works these areas:
        </p>
        <div className="cards">
          {domains.map((domain) => (
            <article key={domain} className={`card acc-${slug}`}>
              <h3 style={{ fontSize: "1.05rem" }}>{domain}</h3>
            </article>
          ))}
        </div>
        {cert.blueprintNote && (
          <p className="cite" style={{ marginTop: 12, maxWidth: 680 }}>
            {cert.blueprintNote}
          </p>
        )}
        {blurbRemainder(cert.blurb) && (
          <p className="cite" style={{ marginTop: 12, maxWidth: 680 }}>
            {blurbRemainder(cert.blurb)}
          </p>
        )}
        </details>
      </section>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The exam doors</h3>
        <div className="cta-row">
          <Link className="btn light" href={`/practice/${slug}`}>
            {/* Desk Conform part 2 (Nov 9, 2026): the door states the
                SERVED count from the one source (sampleFor) — while a
                hold shortens a pack (FF-I serves 14 under the ff1-143
                hold), the door names what the visitor actually gets;
                it self-heals to 15 when the hold lifts. */}
            Free {sampleFor(slug).length}-question sample
          </Link>
          <Link className="btn alt" href={`/practice/${slug}/system`}>
            Exam System (owners + PLUS)
          </Link>
          {/* The Gauge door (adopted Oct 29, 2026, on Money's
              scoping): the $29 self-serve diagnostic door for this
              track — fifty timed questions from the live bank, the
              domain-mapped report, the study map. Its home face is
              /gauge/[track]; the price prints on the door because
              the Gauge door's one number is its price, of record.
              The five live exam tracks carry it; CFI and
              Driver/Operator carry none (CFI is fenced pre-flip and
              Money proposed no interest offer for either). */}
          {isGaugeTrack(slug) && (
            <Link className="btn alt" href={`/gauge/${slug}`}>
              The Gauge — $29 →
            </Link>
          )}
          {/* N-04 (Needs Register, ruled Oct 23, 2026): the FI-1 desk
              names the IBC throughout but doored nowhere to its module;
              one door in the practice row, straight to it. FI-1 only —
              the ruling names this desk. */}
          {slug === "fi1" && (
            <Link className="btn alt" href="/diagnostic/mini">
              Free 10-Question Mini-Check →
            </Link>
          )}
          {/* Run #2 door (Oct 26, 2026): the Tab Map free download
              (/cert/fi1/tab-map) doors here, in this desk's practice
              row beside the Mini-Check — the diagnostic family's free
              book-craft step, on the family's home desk. FI-1 only —
              the map is keyed to the 2021 IFC for Exam 66 alone. The
              label states the surface's own facts (free, two pages)
              and nothing more. */}
          {slug === "fi1" && (
            <Link className="btn alt" href="/cert/fi1/tab-map">
              Free Tab Map — How to Tab Your IFC →
            </Link>
          )}
          {/* F-10 door (Stage 1 audit finding → Gate-Off Ledger §C;
              built under the Open Door addition, Oct 26, 2026): the
              readiness diagnostic had NO inbound door anywhere — a
              member could not navigate to it. The FI-I desk is its
              home (the Exam 66 wedge); the label carries the name of
              record — "Fire Inspector I Readiness Check — 66 Sprint,"
              adopted by Eric Oct 26, 2026 (it shipped nameless until
              then, adoption being his tap) — no prices (the cohort
              door runs through Departments; this is the candidate's
              entrance). FI-1 only, the N-04 pattern. */}
          {slug === "fi1" && (
            <Link className="btn alt" href="/diagnostic">
              Fire Inspector I Readiness Check — 66 Sprint →
            </Link>
          )}
          {/* Run #33 door (Oct 26, 2026): the Code-Lookup Timed Run
              lives in the Timed Runs family; its home row is this
              practice row on the two ICC inspector desks — the only
              certs the drill serves. PLUS-gated at the surface. */}
          {(slug === "fi1" || slug === "fi2") && (
            <Link className="btn alt" href={`/practice/${slug}/cite`}>
              Code-Lookup Timed Run (PLUS) →
            </Link>
          )}
          {/* Journey Tabs cure (Oct 28, 2026; QA §9 item 8a + the
              per-tab verification pass): the Timed Run had NO door
              card of its own — it was named in this desk's product
              copy only, and drivers hunted it through three probes
              in J3. Its home row is this practice row, beside its
              Timed Runs family sibling (the cite drill, Run #33):
              the Timed Run serves Fire Inspector II alone, so the
              door stands on this desk alone. The label states the
              surface's own facts (50 questions, Exam 67 pace, PLUS)
              and nothing more. */}
        </div>
      <div id="book-exam">
        <BookExam cert={slug} />
      </div>
      </section>
      <section id="learn" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Learn</h2>
      {/* The Step Faces menu (Doors, Not Scrolls — limb 2, Nov 12,
          2026): the track's ten steps as condensed doors at the
          head of Learn — headline · one line · one action each,
          full content staged behind each door (Division's supply,
          7140ab90; copy in lib/step-faces.ts). Pure addition:
          every section below stands as built. */}
        <StepFaces track={slug} />
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Start here</h3>
      {/* The First Read door (P-4, Eric's pass Oct 25, 2026): the free
          method artifact is this desk's top-of-funnel — EMT only, placed
          ahead of the daily surfaces so a new candidate meets the method
          before the questions. Distinct registered free door from the
          Sample Pack (Free Doors Register, Launch Completeness Census). */}
      {slug === "emt" && (
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>📖 The First Read — free</h3>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Learn to read the question before you study for it</h3>
            <p>
              EMT exams are lost two ways: not knowing the medicine, and not reading
              the question. <b>The First Read</b> is the Desk&apos;s free
              question-reading method — five moves, one worked example, no account
              and no questions on the page. It is the method you bring to this
              desk&apos;s bank, starting with the free Sample Pack.
            </p>
            <p>
              <Link className="btn" href="/emt/first-read">
                Read the method →
              </Link>
            </p>
          </div>
        </section>
      )}
      {/* The First Read doors for the inspector desks (Run #32, Oct 26,
          2026): the FI-1 code-lookup teardown and the CFI plans-review
          teardown — siblings of the EMT artifact, same placement law
          (method before the daily surfaces), each desk's own page. */}
      {slug === "fi1" && (
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>📖 The First Read — free</h3>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Learn to find it before you time yourself finding it</h3>
            <p>
              Exam 66 is an open-book exam, which makes it a finding test, not a
              memory test. <b>The First Read: The Code Lookup</b> is the
              Desk&apos;s free lookup method — name the book, enter by the index,
              read the footnotes, hunt the exception — with one worked example.
              No account, and no bank questions on the page.
            </p>
            <p>
              <Link className="btn" href="/cert/fi1/first-read">
                Read the method →
              </Link>
            </p>
          </div>
        </section>
      )}
      {slug === "cfi" && (
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>📖 The First Read — free</h3>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>Learn to read a plan set the way a reviewer does</h3>
            <p>
              Plans review is sixteen percent of the CFI exam under NFPA 1030 —
              and it is a different skill from walking a building.{" "}
              <b>The First Read: The Plan Review</b> is the Desk&apos;s free
              plans method — name the governing standard, sweep sheet to sheet,
              separate not-shown from shown-wrong — with one worked example. No
              account, and no bank questions on the page.
            </p>
            <p>
              <Link className="btn" href="/cert/cfi/first-read">
                Read the method →
              </Link>
            </p>
          </div>
        </section>
      )}
          {slug === "fi1" && (
            <Link className="btn alt" href="/practice/fi1/ibc">
              The 2021 IBC Module →
            </Link>
          )}
          {/* Structure Guard cure (Oct 26, 2026): the mini-check
              (/diagnostic/mini, Run #1) was the enlarged estate's one
              TRUE ORPHAN — a ruled free door with zero inbound doors
              anywhere. It doors here, in this desk's practice row,
              directly before the full diagnostic it feeds: the free
              first step of the diagnostic family, on the family's
              home desk. FI-1 only — the mini serves Exam 66 alone.
              The label states the surface's own facts (10 questions,
              free, no account) and nothing more. */}
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>The pathway</h3>
      {slug === "ff1" && (
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>👀 Watch Me First — the opener for this pathway</h3>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>The Ranch House, Watched First</h3>
            <p>
              <Link className="btn" href="/watch-me-first">
                Watch it first →
              </Link>
            </p>
          </div>
        </section>
      )}
      {PATHWAY_DOORS[slug] && (
        <div className="crt-doors" style={{ marginTop: 16 }}>
          {PATHWAY_DOORS[slug].map((d) =>
            d.href ? (
              /* Estate Conform Wave 1 (Nov 15, 2026): the pathway
                 door in the standing door-card anatomy — the whole
                 card is the door (plate → title → one line →
                 destination foot). A door seats a plate only where
                 custody holds its own subject's graded plate: the
                 egress lesson's g12-05 measure plate is the one
                 such seat in this set; every other door's plate
                 gap is named in the wave's build record, never
                 filled, never substituted. The four intro lifts
                 seat below in the same form (Wave 1 Face 1
                 enhancement, Nov 15, 2026 — CD's Plate Crop Gate
                 PASS): each intro door carries its own lesson's
                 crop of record, and Intro 1's ladder names
                 640/1024 only — its 1280 frame holds no 1600 step. */
              <Link key={d.name} className="crt-door" href={d.href}>
                {d.href === "/cert/fi1/means-of-egress" && (
                  <figure className="crt-door-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- graded custody plate, door-head seat (the homepage door form) */}
                    <img
                      src="/brand/gen12/g12-05-the-measure-1024.webp"
                      srcSet="/brand/gen12/g12-05-the-measure-640.webp 640w, /brand/gen12/g12-05-the-measure-1024.webp 1024w, /brand/gen12/g12-05-the-measure-1600.webp 1600w"
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                      alt="A tape measure at work on a building's egress — the measure, taken in the field"
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="crt-scene-label">Generated training scene</figcaption>
                  </figure>
                )}
                {d.href === "/cert/ff1/intro-1" && (
                  <figure className="crt-door-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- graded custody plate, door-head seat (the homepage door form) */}
                    <img
                      src="/brand/intro-doors/intro-1-dense-smoke-1024.webp"
                      srcSet="/brand/intro-doors/intro-1-dense-smoke-640.webp 640w, /brand/intro-doors/intro-1-dense-smoke-1024.webp 1024w"
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                      alt="Dense black smoke pushing — the plume and the fire window, a frame from Intro 1's own smoke clip"
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="crt-scene-label">Generated training scene</figcaption>
                  </figure>
                )}
                {d.href === "/cert/ff2/intro-2" && (
                  <figure className="crt-door-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- graded custody plate, door-head seat (the homepage door form) */}
                    <img
                      src="/brand/intro-doors/intro-2-the-approach-1024.webp"
                      srcSet="/brand/intro-doors/intro-2-the-approach-640.webp 640w, /brand/intro-doors/intro-2-the-approach-1024.webp 1024w, /brand/intro-doors/intro-2-the-approach-1600.webp 1600w"
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                      alt="The Approach — the engine, the house, and the advancing crew, from Intro 2's Beat 1"
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="crt-scene-label">Generated training scene</figcaption>
                  </figure>
                )}
                {d.href === "/cert/fi1/intro-3" && (
                  <figure className="crt-door-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- graded custody plate, door-head seat (the homepage door form) */}
                    <img
                      src="/brand/intro-doors/intro-3-street-and-parapet-1024.webp"
                      srcSet="/brand/intro-doors/intro-3-street-and-parapet-640.webp 640w, /brand/intro-doors/intro-3-street-and-parapet-1024.webp 1024w, /brand/intro-doors/intro-3-street-and-parapet-1600.webp 1600w"
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                      alt="Street and Parapet — the building entire, parapet to storefronts, from Intro 3's Beat 1"
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="crt-scene-label">Generated training scene</figcaption>
                  </figure>
                )}
                {d.href === "/cert/cfi/intro-4" && (
                  <figure className="crt-door-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- graded custody plate, door-head seat (the homepage door form) */}
                    <img
                      src="/brand/intro-doors/intro-4-the-application-1024.webp"
                      srcSet="/brand/intro-doors/intro-4-the-application-640.webp 640w, /brand/intro-doors/intro-4-the-application-1024.webp 1024w, /brand/intro-doors/intro-4-the-application-1600.webp 1600w"
                      sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 380px"
                      alt="The Application — the laptop and the application whole, from Intro 4's Beat 3"
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="crt-scene-label">Generated training scene</figcaption>
                  </figure>
                )}
                <span className="crt-door-body">
                  <h3>{d.name}</h3>
                  <p className="crt-door-line">{d.line}</p>
                  <span className="crt-door-foot">
                    Open {ARROW}
                  </span>
                </span>
              </Link>
            ) : (
              /* Desk Conform, Seat 2 (FF-I build sheet, PLI's grade
                 SUSTAINED WITH MARGIN, Nov 9, 2026): a class without a
                 face carries its standing content in a word-and-plus
                 collapse here, in pathway order — never a door to
                 nowhere. The content is the class's standing section
                 content whole (its name + what the class is, as the
                 pathway states it); nothing is summarized. As each
                 class's face lands in the Lesson Flow rollout, its
                 collapse converts to the door form above — a landed
                 face may not remain a collapse (PLI's landing
                 condition ii). */
              <article key={d.name} className="crt-door crt-door-static">
                <details className="word-plus">
                  <summary>
                    <span className="wp-word" style={{ fontSize: "1.05rem", fontWeight: 700 }}>{d.name}</span>{" "}
                    <span className="wp-mark" aria-hidden="true">+</span>
                  </summary>
                  <span className="wp-body">
                    <span style={{ display: "block", marginTop: 8 }}>{d.line}</span>
                    <span style={{ display: "block", marginTop: 8 }}>
                      This class&apos;s face lands in the Lesson Flow rollout; until it lands, the class
                      stands here in full — its seat on this pathway, in the pathway&apos;s order.
                    </span>
                  </span>
                </details>
              </article>
            ),
          )}
        </div>
      )}
      {/* Queue Item 1, Fold 1 (The Locked Floor → GEN2-1), structure-only
          build, Oct 31, 2026, on App's spec supply (Game Folds - Spec
          Supply for Slippy, 2026-10-31): the capstone window door on
          the FI-I desk, seated with the #practicals / #lab family.
          Doors/structure only pending authored content — the chain's
          values are GREY until Eric's accuracy pass and nothing
          playable renders here. The fold's law: an event, never a
          shelf item, never a game line; no fail-timer; resumable;
          re-keyed per cohort. No standalone page, no [activity]
          entry, no hand edit to the generated lab slices. */}
      {slug === "fi1" && (
        <section id="capstone" style={{ paddingTop: 0 }}>
          <article className="card" style={{ maxWidth: 760 }}>
            <p className="eyebrow">Capstone event</p>
            <h3 style={{ marginTop: 8 }}>The Locked Floor — a capstone window, not yet open</h3>
            <p>
              The Locked Floor is this desk&apos;s capstone event: one chained
              inspection — the tag&apos;s arithmetic, the panel&apos;s zone list,
              the paperwork discrepancy — performed in dependency order, in
              a window on this desk. It is an event, not a game line: it is
              never listed as a shelf item, carries no fail-timer, and is
              resumable. Each cohort&apos;s window is re-keyed from the same
              authored chain.
            </p>
            <p>
              The window is not yet open. The chain itself is authored
              content and stands behind the Desk&apos;s accuracy pass; no link
              renders as playable before that pass. This door stands here
              so the window has its named seat on the desk when the chain
              lands.
            </p>
          </article>
        </section>
      )}
      {/* The plan door (Strand F cure F-4, Oct 23, 2026) — LAUNCH
          STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census
          items 9–11): at gate-off a desk shows a study-plan section
          only when the plan is LIVE (STUDY_PLAN_LIVE). FI-I/CFI
          plans are written and restore with Eric's accuracy pass
          (add the slug to STUDY_PLAN_LIVE + flip the draft gate);
          FF-I/FF-II/EMT plans don't exist yet and their desks carry
          no plan promise at launch. The in-preparation cards this
          section used to render are retired: honest behind the gate,
          impermissible at gate-off under the Completeness Law.
          F2 PATHWAYS CURE (Nov 11, 2026): the restore that note
          awaited has landed — Eric's accuracy pass carried both
          plans whole (Nov 7, 2026) and the draft gate stands
          flipped (STUDY_PLAN_DRAFT_LIVE, lib/study-plan-drafts.ts)
          — but this section still rendered a card for FI-II alone,
          so the FI-I and CFI desks printed this heading over
          nothing (QA's Completeness Census, both doors named).
          Their cards seat below in the FI-II card's own form, each
          with its plan's own facts; the CFI card carries the
          plan's legacy scope on its face, as the plan prints it.
          FLIP CONFORM (Nov 13, 2026): Division authored the FF-I ·
          FF-II · EMT tours and Eric's accuracy pass on all five
          plans landed the same day — the three slugs stand in
          STUDY_PLAN_LIVE and their cards seat below in the same
          form, each with its plan's own facts (closed-book tours:
          recall reps, per the exam-format basis of record). */}
      {bank.length > 0 && STUDY_PLAN_LIVE.has(slug) && (
        <section id="plan">
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>🗓️ Your study plan</h3>
          {slug === "fi2" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 8-Week Tour — the FI-II study plan</h3>
              <p>
                Exam 67 in the order that passes: eight weeks of chapters, drills, flashcards,
                and timed exams, checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/fi2/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
          {slug === "fi1" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 6-Week Tour — the FI-I study plan</h3>
              <p>
                Exam 66 in the order that passes: six weeks of reading, drills, flashcards,
                and self-timed reps, checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/fi1/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
          {slug === "cfi" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 12-Week Tour — the CFI-I (legacy) study plan</h3>
              <p>
                For the legacy CFI-I pipeline — candidates already accepted, and retesters
                finishing inside their window: twelve weeks of reading, drills, flashcards,
                and practicum work, checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/cfi/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
          {slug === "ff1" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 8-Week Tour — the FF-I study plan</h3>
              <p>
                NFPA 1010 Chapter 6 in the order that passes: eight weeks of area reads,
                recall drills, flashcards, and self-timed reps across the bank&apos;s
                13 Areas, checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/ff1/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
          {slug === "ff2" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 8-Week Tour — the FF-II study plan</h3>
              <p>
                NFPA 1010 Chapter 7 in the order that passes: eight weeks of area reads,
                recall drills, flashcards, and self-timed reps across the bank&apos;s
                ten Areas, checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/ff2/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
          {slug === "emt" ? (
            <div className="card" style={{ marginTop: 14 }}>
              <span className="status">Study plan · Live</span>
              <h3 style={{ marginTop: 8 }}>The 8-Week Tour — the EMT study plan</h3>
              <p>
                AAOS Emergency Care and Transportation of the Sick and Injured (12th ed.)
                in the order that passes: eight weeks of domain reads, scenario reps,
                flashcards, and self-timed reps across the bank&apos;s five domains,
                checked off as you finish — progress saves on this device,
                where anyone who uses this browser can see and change it; signing out clears
                it. Week 1 is open to everyone; the full plan is member content.{" "}
                <Link href="/practice/emt/study-plan">
                  <b>Open the study plan →</b>
                </Link>
              </p>
            </div>
          ) : null}
        </section>
      )}
      </section>
      <section id="practice" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Practice</h2>
      <div id="practicals">
        <Practicals cert={slug} />
      </div>
      {(slug === "ff1" || slug === "ff2" || slug === "emt") && (
        <section id="lab">
          <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>🧪 Training Lab — hands-on, in this pathway</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p style={{ margin: "10px 0 0", maxWidth: 720 }}>{slug === "emt" ? "The Oxygen Path — a Gate Circuit" : "Label the Gear — ladders, SCBA, hose, PPE"}</p>
          <div className="card" style={{ marginTop: 16 }}>
            
            <p>
              {slug === "emt"
                ? "The Lab's first Gate Circuit is on this pathway: walk oxygen from the cylinder to the alveoli, naming every part at its gate — then prove it on a different layout. Beside it, the Anatomy Lab's skeleton and airway packs run on the labeling engine. Beside them, Triage Sort — thirty START patients, sorted card by card with the deciding step named on every card. Learn mode is free to members. Builds the knowledge the BVM Ventilation and Oxygen Administration stations test hands-on."
                : "The Lab's labeling engine, on the Firefighter pathway: the 24-ft extension ladder pack is free to members, and the SCBA, hose & nozzle, and PPE packs ride with PLUS and the Firefighter packets. Learn → Drill → Recall → job calls — Timed unlocks when your Recall earns it. Builds the knowledge the Firefighter skill sheets test hands-on. Beside the packs sits The Bottle — the SCBA air-management game: work a search on one bottle while the gauge drains in real time, and learn the push-deeper-or-start-out call against the rule of thirds. Its first scenario is free to members; the full set rides with PLUS."}
            </p>
            {slug === "ff2" && (
              <p className="pairline">
                LAB-13 cross-listing: these are Firefighter I gear packs, cross-listed for
                Firefighter II — the same gear the Firefighter II sheets examine.
              </p>
            )}
            {/* G-15 carry-over 7 (baked-desk retirement, Oct 30, 2026):
                the baked FF-II desk's Tools pack sentence, carried
                verbatim — the shelf this desk trains on, named whole. */}
            {/* Read the Door (forcible entry, NFPA 1010 §6.3.4): a
                [reference] door from the FF-I desk to the Lab's
                single home — the TIC ff2 door above is the exact
                pattern (assembly §7). */}
            {slug === "ff2" && (
              <p>
                Firefighter II trains on this shelf: the Tools pack (axe, Halligan, pike
                pole — Firefighter II content, family-level pairing printed on the pack),
                the five Construction ID packs (shared with Firefighter I and the
                Inspector ladder, LAB-G&apos;s deliberate crossover), the MAYDAY
                Transmitter and Size-Up Studio from the Firefighter I shelf, and the gear
                library.
              </p>
            )}
            {/* Lab Placement Law conform (Oct 28, 2026): every Lab family
                on this pathway doors from this desk, not only from the
                Lab hub — EMT's Anatomy Lab packs, the FF-I/II
                Construction ID crossover, and (FF-I) the Radio Reports
                and Size-Up Studio + MAYDAY families. */}
            <p>
              <Link className="doorlink" href="/lab">The {slug === "emt" ? "EMT" : "Firefighter"} room in the Lab — reached from your pathway at its moment →</Link>
            </p>
          </div>
        </details>
        </section>
      )}
      {(slug === "fi1" || slug === "fi2" || slug === "cfi") && (
        <section id="lab">
          <details className="word-plus crt-disclosure">
          <summary style={{ fontSize: "1.3rem", fontWeight: 800, lineHeight: 1.15 }}>
            <h3 className="wp-word" style={{ display: "inline", margin: 0, fontSize: "inherit", fontWeight: "inherit" }}>🧪 Training Lab — hands-on practice</h3>{" "}
            <span className="wp-mark" aria-hidden="true">+</span>
          </summary>
          <p style={{ margin: "10px 0 0", maxWidth: 720 }}>{slug === "cfi" ? "Hands-on reps for a credential with a practicum" : `The Lab trains the lookup speed ${slug === "fi1" ? "Exam 66" : "Exam 67"} grades`}</p>
          <div className="card" style={{ marginTop: 16 }}>
            
            <p>
              {slug === "cfi"
                ? "The Training Lab is the Desk's hands-on wing — labeling engines, gate circuits, and timed drills. The CFI credential pairs its written exam with a 17-activity practicum, and the Lab is where the Desk trains the hands-on half of the job: name the part, walk the system, put the report in the right shape. The Lab's pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines."
                : slug === "fi1"
                  ? "The Training Lab is the Desk's hands-on wing — labeling engines, gate circuits, and timed drills that train finding the right thing fast and naming it exactly. That is the inspector's core skill: Exam 66 is open book, and the grade is how fast you can find, read, and apply the right section. The Lab's pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines."
                  : "The Training Lab is the Desk's hands-on wing — labeling engines, gate circuits, and timed drills that train finding the right thing fast and naming it exactly. Exam 67 gives you 50 questions in 2 hours, open book: the test is really measuring lookup speed under time, which is what the Lab's timed drills rehearse. The Lab's pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines."}
            </p>
            {/* G-15 carry-over 13 (baked-desk retirement, Oct 30, 2026):
                the baked CFI desk's Lab activity mapping, carried
                verbatim, appended to this desk's Lab paragraph —
                verified against the GAP-4 workbook of record via the
                PR-7 checker record (Activities 2/15/16/17 · 11). */}
            {slug === "cfi" && (
              <p>
                The Plan Review Label Lab rehearses the identification core of Activities
                2/15/16/17 — find the violation, name the citation — and prints its limit
                on its face: it does not rehearse application processing, evidence
                assembly, or proctor verification. Construction ID pairs to Activity 11
                (Verify Compliance with Construction Documents) as substrate knowledge
                practice.
              </p>
            )}
            {/* Lab Placement Law conform (Oct 28, 2026): the inspector
                pathways' own Lab families door from this desk — the
                Plan Review Label Lab (FI-I pathway; CFI direct-partial,
                ICC job-skills), the Construction ID crossover
                (job-skills on ICC, substrate on CFI), Walk the Path's
                egress measurement (ICC FI-I/II), and the desk's own
                study tools. */}
            <p>
              <Link className="doorlink" href="/lab">The Fire Inspector room in the Lab — reached from your pathway at its moment →</Link>
            </p>
          </div>
        </details>
        </section>
      )}
      {/* TIC face, structure only (Queue Item 6, Oct 31, 2026; S-1 §8,
          ruling Eric CEO seat Oct 29, 2026: TIC is ruled BUILD; Entry
          640 sweep item 2.2 closes by construction): the FF-II thermal
          imager JPR's structure on the FF-II desk. STRUCTURE ONLY —
          no banked items are added here (the FF-II bank carries zero
          §7.3.3-keyed items, verified first-hand on this base: 99 items,
          zero "7.3.3" hits, zero "thermal" hits); authored TIC items
          are GREY and go to Eric's accuracy pass before they ship.
          Citations land at authoring time on the completion read
          (§7.3.3's full requisite-knowledge + requisite-skills text from
          LiNK; Essentials 8e FF2 TIC chapter pin + section loci + skill
          sheets) — that text is NOT extracted here and no requisite
          content is stated. FF-I TIC-in-search items are a different
          JPR (Ch. 6 frame); keys stay distinct. */}
      {slug === "ff2" && (
        <section id="tic">
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>🔥 Thermal imager — NFPA 1010 §7.3.3</h3>
          <p className="lede" style={{ marginBottom: 16 }}>
            The Firefighter II thermal imager JPR, in its slot in §7.3
            Fireground Operations — after coordinating the interior attack
            (7.3.2), before the flammable gas cylinder (7.3.4).
          </p>
          <article className="card" style={{ maxWidth: 680 }}>
            <h3 style={{ marginTop: 0 }}>Structure only — the set builds here</h3>
            <p>
              Firefighter II stands on Chapters 4, 6, and 7 (§7.1); this JPR
              is §7.3.3, the thermal imager. The thermal-imager JPR is NEW in
              NFPA 1010 (2024) — it has no NFPA 1001 ancestor (1001's §5.3.3
              is the flammable gas cylinder, renumbered 1010 §7.3.4), and no
              Washington FF-II packet sheet exists for it; no Desk copy
              implies one does.
            </p>
            <p style={{ marginBottom: 0, color: "var(--slate)" }}>
              No items stand here yet: the bank carries zero rows keyed to
              §7.3.3. Authored items for this set are grey until
              the Desk&apos;s accuracy pass, and their citations land at
              authoring time on the completion read — the full
              requisite-knowledge and requisite-skills text, the Essentials
              8e chapter pin and loci, and the skill sheets. The
              Firefighter I bank&apos;s thermal-imaging mentions are a
              different JPR (Chapter 6 search frame), not this one; the
              keys stay distinct.
            </p>
          </article>
        </section>
      )}
      {/* G-15 carry-over 8 (baked-desk retirement, Oct 30, 2026): the
          baked EMT desk's Why Round block, carried in its baked
          position — directly after the bank section. EMT only; the
          door is the study set's own surface. */}
      {slug === "emt" && (
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>🧩 The Why Round</h3>
            <p>
              Twelve EMT questions on this desk carry a second step — after you commit
              an answer, you build the causal chain from tiles and name why the
              runner-up fails, before the reveal.
            </p>
            <p>
              <Link className="doorlink" href="/why-rounds">
                Play the Why Rounds study set →
              </Link>
            </p>
          </div>
        </section>
      )}
      <section style={{ paddingTop: 0 }}>
        {/* Audit-wave cure, finding #16 (CD draft §4): the
            ten-minutes card set stood template-identical on every
            desk; it is one shared door now (components/
            TenMinutesDoor) — the set stands whole behind the door
            on /start-here. */}
        <TenMinutesDoor />
      </section>
      {/* G-15 carry-over 4 (baked-desk retirement, Oct 30, 2026): the
          baked desks' game block, carried as a door — the named game
          for this desk, doored to the Desk app where the Desk's games
          live (the template's own standing line). The baked in-page
          playable form does not carry (census G-1); "Members play it
          right here" does not print. Baked order: the game block
          follows the ten-minutes set, and the tip block follows it. */}
      {cert.game && (
        <section style={{ paddingTop: 0 }}>
          <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>
            🎮 The {cert.short} game — {cert.game.name}
          </h3>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>
              {cert.game.emoji} {cert.game.name}
            </h3>
            <p>
              Six questions in this certification's own language. It lives
              in the Lab, on this track's shelf.
            </p>
            <p>
              <Link className="doorlink" href="/lab">
                The {slug === "emt" ? "EMT" : slug === "ff1" || slug === "ff2" ? "Firefighter" : "Fire Inspector"} room in the Lab — reached from your pathway at its moment →
              </Link>
            </p>
          </div>
        </section>
      )}
      {/* Desk Conform (FF-I build sheet, Nov 9, 2026): the pre-test
          spot rides AFTER the Lab/TIC game block in the Practice
          subject — the Lab is the subject's hands-on body and the
          pre-test reads as its check; placement only, the shared
          component carries the one form (Eric's direction, Nov 2,
          2026). Pre-Test Step build (Nov 11, 2026): the seat now
          passes the desk's track, and the spot renders the working
          step (lib/pretest.ts) — the result doors to this desk's
          study plan where a plan stands live, else to its
          practice desk. */}
      <PreTestSpot
        certShort={cert.short}
        track={cert.slug}
        nextHref={STUDY_PLAN_LIVE.has(slug) ? "#plan" : `/practice/${slug}`}
        nextLabel={
          STUDY_PLAN_LIVE.has(slug) ? "Open your study plan" : "Go to your practice desk"
        }
      />
        <div className="cta-row">
          {slug === "fi1" && (
            <Link className="btn alt" href="/diagnostic">
              Fire Inspector I Readiness Check — 66 Sprint →
            </Link>
          )}
          {/* Run #33 door (Oct 26, 2026): the Code-Lookup Timed Run
              lives in the Timed Runs family; its home row is this
              practice row on the two ICC inspector desks — the only
              certs the drill serves. PLUS-gated at the surface. */}
          {(slug === "fi1" || slug === "fi2") && (
            <Link className="btn alt" href={`/practice/${slug}/cite`}>
              Code-Lookup Timed Run (PLUS) →
            </Link>
          )}
          {/* Journey Tabs cure (Oct 28, 2026; QA §9 item 8a + the
              per-tab verification pass): the Timed Run had NO door
              card of its own — it was named in this desk's product
              copy only, and drivers hunted it through three probes
              in J3. Its home row is this practice row, beside its
              Timed Runs family sibling (the cite drill, Run #33):
              the Timed Run serves Fire Inspector II alone, so the
              door stands on this desk alone. The label states the
              surface's own facts (50 questions, Exam 67 pace, PLUS)
              and nothing more. */}
          {slug === "fi2" && (
            <Link className="btn alt" href="/practice/fi2/sim">
              Timed Run — 50 Questions at Exam 67 Pace (PLUS) →
            </Link>
          )}
          {/* R3-3R cure (Dec 22, 2026): /cert/fi2 carried no door to
              the FI-II module journeys — the four journeys were
              orphans from this desk. State lines match the journey
              faces of record. */}
          {slug === "fi2" && (
            <nav aria-label="Fire Inspector II module journeys">
              <h3>Module journeys — the lessons themselves</h3>
              <ul>
                <li>
                  <Link href="/journey/fi2-m1">Module 1 — Complex Means of Egress &amp; Occupant Load Engineering</Link>
                  {" "}· lessons VERIFIED-COMPLETE
                </li>
                <li>
                  <Link href="/journey/fi2-m2">Module 2 — Mixed Occupancies, Construction Types &amp; Fire Barrier Continuity</Link>
                  {" "}· lessons VERIFIED-COMPLETE
                </li>
                <li>
                  <Link href="/journey/fi2-m3">Module 3 — Hazardous Materials Control Areas &amp; MAQs</Link>
                  {" "}· lessons VERIFIED-COMPLETE
                </li>
                <li>
                  <Link href="/journey/fi2-m4">Module 4 — Fire Protection System Acceptance &amp; Witnessing</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
              </ul>
            </nav>
          )}
          {slug === "fi1" && (
            <nav aria-label="Fire Inspector I module journeys">
              <h3>Module journeys — the lessons themselves</h3>
              <ul>
                <li>
                  <Link href="/journey/fi1-m1">Module 1 — Code Administration, Legal Authority & Defensible Reports</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/fi1-m2">Module 2 — Means of Egress Field Inspection</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/fi1-m3">Module 3 — Occupancy Classification, Extinguishers & Sprinkler Field Checks</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
              </ul>
            </nav>
          )}
          {slug === "ff1" && (
            <nav aria-label="Firefighter I module journeys">
              <h3>Module journeys — the lessons themselves</h3>
              <ul>
                <li>
                  <Link href="/journey/ff1-m1">Module 1 — Safety, Communications, PPE &amp; SCBA</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff1-m2">Module 2 — Fire Dynamics, Building Construction, Size-Up &amp; Forcible Entry</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff1-m3">Module 3 — Ground Ladders, Search/Rescue, Ventilation &amp; Water Supply</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff1-m4">Module 4 — Fire Streams, Attack Lines, Salvage, Overhaul &amp; Capstone</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
              </ul>
            </nav>
          )}
          {slug === "ff2" && (
            <nav aria-label="Firefighter II module journeys">
              <h3>Module journeys — the lessons themselves</h3>
              <ul>
                <li>
                  <Link href="/journey/ff2-m1">Module 1 — Incident Command Support &amp; Coordinated Interior Attack</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff2-m2">Module 2 — Vehicle Extrication &amp; Technical Rescue Support</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff2-m3">Module 3 — Flammable Liquids, Class B Foam &amp; Utility Emergencies</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
                <li>
                  <Link href="/journey/ff2-m4">Module 4 — Origin/Cause Preservation, Hose Testing &amp; Capstone</Link>
                  {" "}· objectives SME-passed · lessons NOT VERIFIED
                </li>
              </ul>
            </nav>
          )}
          {/* Training Placement Pass cure (Oct 28, 2026; Master Notes
              Register row 22): Walk the Inspection — the Inspection
              Simulator — had NO inbound door anywhere in the webapp
              (grep-verified: no desk, page, sitemap, or tutor-map link;
              the only /inspection anchor was the runner's own back-link).
              A built home with no door is an orphan by the pass's
              definition. Its audience is the inspector family (A5:
              Inspection scenarios = fire inspectors, all three
              credentials), so the door stands in this practice row on
              the three inspector desks alone. The label states the
              surface's own name and nothing more. */}
          {(slug === "fi1" || slug === "fi2" || slug === "cfi") && (
            <Link className="btn alt" href="/inspection">
              Walk the Inspection — Inspection Simulator →
            </Link>
          )}
          {/* The B1 probe door (G-23, Oct 29, 2026): a bonus taste on
              the inspector side — fifteen IRC code-fact questions
              keyed to the visitor's pick of the 2021 or 2024 IRC. A
              bonus DOOR, not a desk: the probe has no desk, no
              product, and no price; its door stands in this practice
              row on the three inspector desks alone, beside its
              inspector-family sibling above. The label states the
              surface's own facts and nothing more. */}
          {(slug === "fi1" || slug === "fi2" || slug === "cfi") && (
            <Link className="btn alt" href="/diagnostic/b1-probe">
              Bonus Taste — B1 Residential Inspector Probe →
            </Link>
          )}

        </div>
      </section>
      <section id="help" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Help</h2>
      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk + /products — the desk is where
          a candidate asks "is my material current?" The DoorRow above
          is fragment-only by contract, so the cross-page door rides as
          its own line directly beneath it, on all six desks. */}
      <Link className="crt-strip" href="/edition-checker">
        📅 Is this edition current? Check the edition your exam keys to →
      </Link>
      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line — the desk is where a
          candidate asks "what changed?" The checker answers which
          edition; the Watch is the dated log of the changes
          themselves. One line, all six desks, same idiom. */}
      <Link className="crt-strip" href="/code-watch">
        📰 The Code Watch — exam and code changes, dated as they land →
      </Link>
      {/* Second Attempt door (Structure Alignment Batch S-4, Oct 28,
          2026 — ORP-9's inbound door): the U10 sheet §3.2 rules the
          road-back door per main desk; the built hub at /second-attempt
          is that door page for every desk this template serves (the
          flow's CERT_FAMILY desks: ff1 · ff2 · cfi · fi1 · fi2 · emt),
          and this card is its inbound door on the desk's own face.
          Copy lifts the hub's own words; the copy rail binds — the
          Desk guarantees its response to a failure, never the outcome. */}
      <section style={{ paddingTop: 0 }}>
        <article className="card" style={{ maxWidth: 760 }}>
          <p className="eyebrow">Second Attempt</p>
          <h3 style={{ marginTop: 8 }}>Already sat this exam — and didn&rsquo;t pass?</h3>
          <p>
            Bring the score report your regulator gave you; the Desk reads it back as
            distance and diagnosis, builds a dated plan to your retake, and points your
            drills at where the marks actually went.
          </p>
          {/* Pricing Simplification Move 5 (Oct 28, 2026): the
              Reset's prices print on the door that routes to it —
              RESET_PRICE_LINE is the shared line of record
              (lib/second-attempt.ts), both figures with the unit
              and the ownership condition in one line, decomposition
              phrasing only. */}
          <p>{RESET_PRICE_LINE}</p>
          <p style={{ marginBottom: 0 }}>
            <Link href="/second-attempt">Didn&rsquo;t pass? Here&rsquo;s the road back →</Link>
          </p>
        </article>
      </section>
      {/* G-15 carry-over 2 (baked-desk retirement, Oct 30, 2026): the
          baked desks' free tip block, carried — the desk's own tip
          (lib/certs) under the standing tip idiom, with the door to
          the free tips library in the Desk app. */}
      {cert.tip && (
        <section style={{ paddingTop: 0 }}>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>💡 A free {cert.short} tip</h3>
            <p>{cert.tip}</p>
            <p>
              One useful thing, free — that&apos;s the deal here. More like it in the{" "}
              <a href="/app/library.html">free tips library</a>, plus a new Tip of the
              Week.
            </p>
          </div>
        </section>
      )}
      {/* Desk Conform (FF-I build sheet, Nov 9, 2026): Today at the
          Desk stands last in Help — the live highlight closes the
          subject, after the road-back card and the free tip. */}
      <section style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>Today at the Desk</h3>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
      </section>
      </section>
      <section id="products-zone" className="crt-band" style={{ paddingTop: 26 }}>
        <h2>Products</h2>
      {slug === "fi1" && (
        <section style={{ paddingTop: 0 }}>
          {/* THE PROOF DOOR (Round 3 Flag 2, ruled Nov 8, 2026;
              limb (c) disposed at the seat: CONVERT): the first
              review stood listed out here; it stands behind the
              proof door now, on /reviews, whole and verbatim.
              This desk carries the door, never the text. */}
          <p style={{ maxWidth: 760 }}>
            <Link href="/reviews">Read what the first readers said →</Link>
          </p>
        </section>
      )}
      <section id="products" style={{ paddingTop: 0 }}>
        <h3 style={{ fontSize: "1.3rem", margin: "22px 0 4px" }}>{cert.short} products</h3>
        {/* Desk Conform (FF-I build sheet, Nov 9, 2026; F2-06's law
            carried to its seat): the free-join door stands at the
            head of the products zone, ahead of the founding stack
            and the shelf — the funnel is member → PLUS → buy more,
            and no desk may open with the paid door. */}
        <JoinFreeBand />
        {/* Q-8 Products Family Conform (Oct 29, 2026; N-2 carried
            from Q-7): the founding stack of record prints where
            founding prices print — this desk's packet cards carry
            founding prices, so the stack stands at the head of the
            desk's products section, verbatim as on /pricing and
            /membership (label · founding line · founder definition).
            Print conformance of an already-ruled stack — no price
            figure, tier, or term is created or changed here. */}
        {/* Audit-wave cure, finding #16 (CD draft §4,
            PLI-verified): the founding stack and the founder
            definition leave the desk face — the definition's full
            home is /legal#terms, and the desk carries ONE founding
            door line here at the Products head, in CD's drafted
            form. The founding PRICES on this desk's cards are
            untouched. */}
        <p style={{ maxWidth: 680, marginTop: 14 }}>
          <Link href="/legal#terms">Founding prices stand — the terms live in Legal →</Link>
        </p>
        {/* FOUNDING RESERVATION STRIP — STRUCK (Eric's B-8 ruling,
            Nov 6, 2026). The strip that stood here (Organization Pass
            Lane 4, Oct 30, 2026) offered this desk's packets at half
            down with a founding price list and "fully refundable
            until launch day" — the same four contents the gate face's
            reservations region carried, struck there in the same act
            (lib/gate-page.ts): B-2 (the founding price IS the ruled
            price, no separate list) · B-3 (no close date as a term) ·
            refunds are the gift terms' · B-1 (the deposit) stands
            open on its ballot, and the strike executes regardless of
            its outcome. Its own header named this removal as a named
            act in this lane's build record; the record carries it. */}
        {cert.productNote && (
          <p className="lede" style={{ marginBottom: 16 }}>
            {cert.productNote}
          </p>
        )}
        {slug === "ff2" && (
          <p className="lede" style={{ marginBottom: 16 }}>
            <b>This bank is growing,</b> on the Desk&apos;s standing
            growth path — thin spots first, and every added
            question passes the same citation check as the first ones before it ships.
          </p>
        )}
        <AccuracyProof evidence={evidenceForCert(slug)} />
        {/* G-15 carry-over 12 (baked-desk retirement, Oct 30, 2026):
            the baked CFI desk's shelf-label paragraph, carried at the
            products head. It renders here, not inside CfiPipelineNote
            — that component stands at the desk head (its one mount;
            the products-zone duplicate mount retired in the FF-I
            Desk Conform, Nov 9, 2026), and the paragraph prints
            once. Its text conformed at the flip (Nov 9, 2026): while
            the fence stood it read in the B-1 fence posture (the
            shelf preps the closed CFI-I program; 1030 prep "in
            build"); the shelf now preps the current CFI (1030)
            exam. */}
        {slug === "cfi" && (
          <p className="lede" style={{ marginBottom: 16 }}>
            Read the shelf label: everything on this shelf preps the current CFI
            (1030) exam — 72 questions, 3 hours, open book — keyed to NFPA 1030
            (2024). It also serves candidates already accepted into the closed
            CFI-I program — 100 questions, 4 hours, open book — finishing inside
            their window, and retesters.
          </p>
        )}
        <div className="cards">
          {/* Organization Pass Lane 3 (Oct 30, 2026): the Samples
              card reaches parity with the wall's fixed slots — the
              census's named mostly-empty card gains the same
              one-line what-it-is + includes-form line as every
              other card; its door stands. */}
          <article className={`card acc-${slug}`}>
            <span className="badge free">Free</span>
            <h3>First-Due Samples</h3>
            <p className="oneline">
              {/* Desk Conform (FF-I build sheet, Nov 9, 2026; part 2
                  the same day): the card states the SERVED count from
                  the one source — sampleFor, the pack as it actually
                  serves — never a hard-coded figure and never the
                  nominal pack size while a hold stands. */}
              {sampleFor(slug).length} questions with answers, explanations, and citations
            </p>
            <ul className="includes">
              <li>Answers + worked explanations</li>
              <li>Code citations</li>
              <li>No account to play</li>
            </ul>
            <div style={{ marginTop: 14 }}>
              <Link className="gbtn" href={`/practice/${slug}`}>
                Start the sample
              </Link>
            </div>
          </article>
          {/* Desk Conform part 2 (Nov 9, 2026; SS-018's form): the
              ruled hold disclosure, read from the one hold-truth
              source (sampleHoldNote, lib/questions) — it prints
              exactly where a hold shortens the pack (FF-I under
              Eric's ff1-143 hold) and nowhere else, and self-heals
              when the hold lifts. The practice hub and the worked
              face seat the same sentence from the same source. */}
          {sampleHoldNote(slug) && (
            <p className="cite" style={{ marginTop: 10, maxWidth: 680 }}>
              {sampleHoldNote(slug)}
            </p>
          )}
          {products.map((p) => {
            // RSC Payload Cure, Option A (Oct 29, 2026): a rung's
            // row key must not be its slug — React keys serialize
            // into the flight payload, so a slug key would keep the
            // rung's name in the page source the server gate just
            // cleaned. Rungs key by their order among the desk's
            // rungs instead; every public product keeps its slug.
            const isRung =
              p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade";
            const rowKey = isRung
              ? `ladder-rung-${products
                  .filter(
                    (q) => q.slug.endsWith("upgrade") || q.slug === "fi2-guide-upgrade",
                  )
                  .indexOf(p)}`
              : p.slug;
            const card = (
              <article className={`card acc-${slug}`}>
                <span className="status">
                  {p.kind === "gauge"
                    ? "The Gauge"
                    : p.kind === "intro-line"
                      ? "Intro line"
                      : p.slug.endsWith("-package")
                        ? "The package"
                        : p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade"
                          ? "Owner price"
                          : "Training packet"}
                </span>
                <h3>{p.name}</h3>
                {/* Organization Pass Lane 3 (Oct 30, 2026; census
                    §5): the ONE-line what-it-is slot — the blurb's
                    first sentence, clamped to one line at render.
                    Later sentences leave the card (the kit blurbs'
                    cross-sell figures — $187 Career Track, $499
                    All-Access — live in sentence two and leave with
                    it: one number per card). The CFI desk's interim
                    pre-re-base label appended to fenced packets'
                    blurbs here while the fence stood (Review 002
                    Decision 1 — LABEL NOW); it retired with the
                    label at the flip (Nov 9, 2026). */}
                <p className="oneline">
                  {firstSentence(p.blurb)}

                </p>
                {/* Pricing Simplification Move 4 (Oct 28, 2026)
                    printed the includes UNTRUNCATED here;
                    Organization Pass Lane 3 (Oct 30, 2026; census
                    §5) supersedes the DISPLAY form: the first three
                    items stand in the slot, the rest stand behind
                    the card's own door, and the full list prints on
                    /pricing per Move 4's restatement law. NO-REPEAT
                    CURE (Eric's ruling, Nov 7, 2026): the door once
                    carried the FULL list, so the first three items
                    printed twice on one card; the door now carries
                    the remainder only, under CD's continuation
                    label ("+ {n} more inside", the count rendered
                    from the remainder) — every item prints exactly
                    once per card, retention whole. */}
                <ul className="includes">
                  {p.includes.slice(0, 3).map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                {p.includes.length > 3 && (
                  <details className="whats-inside">
                    <summary>{`+ ${p.includes.length - 3} more inside`}</summary>
                    <ul className="includes">
                      {p.includes.slice(3).map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </details>
                )}
                {/* Ladder-confusion conform (Oct 29, 2026): a
                    sale-fenced packet (the CFI pair, Review 002
                    Decision 1) prints its fenced state PRICE-FREE on
                    its own desk — neither the fence figures nor the
                    post-flip pair print here; the fence predicate is
                    the catalog's own (lib/products isCfiSaleFenced),
                    and the card's control below renders the same
                    fenced state with no figure. */}
                {/* B-5 conform (Oct 30, 2026): struck-through "was"
                    prices are RETIRED estate-wide (Eric's ruling,
                    12:37 PDT — no exceptions; prices do not move).
                    The desk card prints the price of record plain;
                    the catalog's list data stands untouched and
                    renders nowhere. The founding-pricing line
                    carries the saving story. */}
                {!isCfiSaleFenced(p) && (
                  <p>
                    <span className="price">{money(p.price)}</span>
                  </p>
                )}
                <div style={{ marginTop: 12 }}>
                  <BuyButton product={p} />
                </div>
                {p.slug.endsWith("-exam-room-kit") && p.cert && (
                  <p style={{ marginTop: 10 }}>
                    <Link href={`/kit/${p.cert}`}>See everything inside the Kit →</Link>
                  </p>
                )}
                {/* Organization Pass Lane 3: the legal notes
                    (deliveryNote / refundNote) LEAVE the card —
                    they print once as full-width cite lines under
                    the grid (the legalNotes collection above);
                    they are terms, not card content. The EMT
                    Voucher card drops ~950 chars by this move. */}
              </article>
            );
            return (
              <Fragment key={rowKey}>
                {/* Pricing Simplification Move 2 (Oct 28, 2026): a
                    ladder rung's card renders only for the account
                    the ladder belongs to — a non-owner meets no
                    ladder price and no lock-note on this public
                    face. RSC Payload Cure, Option A (Oct 29, 2026):
                    the gate is now the SERVER wrapper
                    (components/LadderGateServer) — a ladder-locked
                    verdict on the server access seam renders
                    nothing at all, so the rung's props never
                    serialize into the payload a non-owner's
                    browser receives; the client LadderGate still
                    draws the final verdict for the account the
                    ladder belongs to. */}
                {isRung ? (
                  <Suspense fallback={null}>
                    <LadderGateServer slug={p.slug}>{card}</LadderGateServer>
                  </Suspense>
                ) : (
                  card
                )}
                {/* Organization Pass Lane 3: SampleReport +
                    SampleAutopsy no longer render here — they
                    stood as grid siblings mid-wall, breaking the
                    product sequence; they render as a full-width
                    strip directly under the grid (below). */}
              </Fragment>
            );
          })}
        </div>
        {/* The ICC package door (Eric's structure ruling, Nov 9,
            2026): Fire Inspector I + II as ONE box — the package
            door stands under this desk's wall, ahead of the terms,
            on both inspector desks. Its price is Eric's tap,
            LANDED Nov 9, 2026, 17:26 PST — $249 — filled Nov 10,
            2026: the figure prints on the package's own shelf
            (the Packages section and /store/bundles, at the
            serving of this build); this door stays the door —
            name, contents, and the way in — in the estate's
            standing door form. The three credentials stay
            distinct on every face — this door names both
            inspector credentials as its contents, the CFI nowhere
            in it. */}
        {(slug === "fi1" || slug === "fi2") && (
          <article className="card" style={{ marginTop: 16 }}>
            <span className="status">The package</span>
            <h3>ICC Package — Fire Inspector I + II, Guides + Systems</h3>
            <p className="oneline">
              Both ICC Fire Inspector desks as one package: the Inspector I and
              Inspector II Study Guides and Exam Systems, one purchase instead
              of four.
            </p>
            <p style={{ marginTop: 12 }}>
              <Link className="gbtn" href="/store/bundles">
                Open the ICC package door →
              </Link>
            </p>
          </article>
        )}
        {/* SS-012 (Nov 4, 2026): the readiness-limits line under
            the wall that carries the verdict — the desk's Exam
            System includes promise the Tool Roll readiness
            verdict (per-domain scores + the weakest domain
            named), so the limits line stands one unit under the
            grid, in the wall's own under-grid cite register,
            ahead of the report strip (QA placement census,
            Nov 4, 2026). */}
        {hasSystem && (
          <p className="cite" style={{ marginTop: 14 }}>
            {READINESS_LIMITS_LINE}
          </p>
        )}
        {/* Organization Pass Lane 3 (Oct 30, 2026; census §5):
            SampleReport + SampleAutopsy as a full-width strip
            directly under the grid (the /products placement), so
            the product sequence reads uninterrupted. Conditions
            unchanged from their in-grid form: they stand on desks
            whose wall carries the Exam System, and on the fenced
            CFI desk the report's CTA doors by name and states no
            price (priced={false} — the fence figures print nowhere
            on this face). */}
        {hasSystem && (
          <>
            <SampleReport cert={slug} priced={slug !== "cfi"} />
            <SampleAutopsy cert={slug} />
          </>
        )}
        {/* Organization Pass Lane 3: the wall's legal notes,
            relocated out of the cards — each distinct note prints
            once under the grid. Section 1c conform (Eric's
            presentation ruling, Nov 8, 2026): the notes no longer
            print listed out — they stand whole behind the desk's
            ONE expanding word-and-plus section; texts unchanged,
            placement only. Retention cure (PLI's FF-I Desk Conform
            LANDING grade, Nov 9, 2026): the section renders on EVERY
            desk — its standing contents are the license + bundles
            texts below, present unconditionally; the desk's own
            legalNotes join them where its products carry notes. */}
        <details className="word-plus cite crt-disclosure" style={{ marginTop: 14 }}>
          <summary>
            <span className="wp-word">Delivery &amp; refund terms</span>{" "}
            <span className="wp-mark" aria-hidden="true">
              +
            </span>
          </summary>
          <span className="wp-body">
            {legalNotes.map((n) => (
              <span key={n} style={{ display: "block", marginTop: 8 }}>
                {n}
              </span>
            ))}
            {/* REFUND LINK CONFORM (Eric's ruling, Nov 14, 2026):
                the products' refund notes no longer print in this
                section; one plain link line stands in their place —
                refunds home on /legal only. */}
            <span style={{ display: "block", marginTop: 8 }}>
              <Link href="/legal#refunds">Refund terms — the Legal page</Link>
            </span>
            {/* Desk Conform (FF-I build sheet, Nov 9, 2026): the
                desk's license term and its bundles pointer stand
                whole inside this one terms section — terms print
                behind the plus, never listed out on the face
                (Eric's presentation ruling, Nov 8, 2026). Texts
                unchanged; placement only. */}
            <span style={{ display: "block", marginTop: 8 }}>
              <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
              in your account library for online study only. No downloads, no sharing, no shared
              logins. (Crew packs: one seat per person, as labeled.)
            </span>
            <span style={{ display: "block", marginTop: 8 }}>
              Chasing more than one cert? <Link href="/store/bundles">Bundles</Link> price the same
              packets lower than buying them one by one — every bundle states its own price on
              its own card.
            </span>
          </span>
        </details>
        {/* The Gauge ↔ Diagnostic distinction (adopted Oct 29,
            2026): both offers live on this desk — the Gauge on the
            shelf above, the Diagnostic through its practice-row
            door — so the distinction prints here, in the adoption
            addendum's own words: the Gauge is self-serve end to
            end, no SME time; the Diagnostic is the enrolled
            program with the Day 0 profile and the fourteen days of
            Early Training plans. FI-1 only — the Diagnostic's two
            tracks are FI-I and CFI, and this is the FI-I desk. */}
        {slug === "fi1" && (
          <p className="cite" style={{ marginTop: 14 }}>
            Two different instruments live on this desk. The Gauge is self-serve end to end, no
            SME time — you run it and read the automated report yourself. The{" "}
            <Link href="/diagnostic">Inspector Readiness Diagnostic</Link> is an enrolled
            program: a Day 0 profile, the same automated instrument, and fourteen days of Early
            Training plans built from it.
          </p>
        )}
        {/* Organization Pass Lane 3 (Oct 30, 2026; census §5):
            the PLUS card conforms to the wall's fixed slots — its
            per-desk prose (verbatim below, as data strings) renders
            in the ONE-line what-it-is slot (first sentence,
            clamped), the three terms print as its includes, and
            its door stands. */}
        <article className="card" style={{ marginTop: 16 }}>
          <span className="badge">PLUS</span>
          <h3>Prevention Desk PLUS — the practice layer for this desk</h3>
          <p className="oneline">
            {firstSentence(
              slug === "cfi"
                ? "PLUS adds the puzzle and Daily Size-Up archives — and, because PLUS is one membership across every desk, the full FI-II Exam Bank flashcard deck in the Desk app, whichever desk you study. The Lookup Racer is an ICC IFC/IBC drill and is not part of this desk’s shelf — those books sit outside the CFI reference shelf. PLUS is the practice layer only; the packets above are bought separately. One payment per term — never a subscription, never auto-renews."
                : slug === "fi2"
                  ? "PLUS adds the full 50-question Timed Run — Fire Inspector II, at real Exam 67 pace — and the 10-question Code-Lookup Timed Run, the PLUS games (Lookup Racer in the Desk app, plus the Training Lab’s word games — two fire-code crosswords and a daily word search — same PLUS account), the puzzle and Daily Size-Up archives, and the full FI-II Exam Bank flashcard deck. PLUS is the practice layer only; the packets above are bought separately. One payment per term — never a subscription, never auto-renews."
                  : "PLUS adds the PLUS games (Lookup Racer in the Desk app, plus the Training Lab’s word games — two fire-code crosswords and a daily word search — same PLUS account), the puzzle and Daily Size-Up archives — and, because PLUS is one membership across every desk, the full FI-II Exam Bank flashcard deck in the Desk app, whichever desk you study. PLUS is the practice layer only; the packets above are bought separately. One payment per term — never a subscription, never auto-renews.",
            )}
          </p>
          <ul className="includes">
            <li>3 months — $39</li>
            <li>6 months — $65</li>
            <li>1 year — $99 — rate locked for the whole term</li>
          </ul>
          <p>
            <Link className="btn" href="/store/all-access#plus">
              See PLUS purchase options →
            </Link>
          </p>
        </article>
      </section>

      <GuardianWelcomeNote cert={slug} />
      {/* Contextual store door (Digital Store build, Nov 2,
          2026): one line at the desk's foot, serving all six
          product desks from this one template — a reader deep on
          one desk who wants the whole shelf gets the store's own
          door. Nothing else on the desk changes. */}
      <section className="crt-darkband" style={{ paddingTop: 0 }}>
        <Link className="crt-darkband-door" href="/store">
          <span className="crt-darkband-text">
            Shopping beyond this desk?{" "}
            <span className="crt-darkband-name">The Digital Store</span>{" "}
            organizes the whole shelf by certification — every desk a door,
            everything for it behind that door.
          </span>
          {ARROW}
        </Link>
      </section>
      </section>
      {/* Exactly ONE "Next on your pathway" block (Oct 19 P2 cure,
          completed Oct 21, 2026): NextPath — whose bodies carry both
          Eric's Oct 17 next-rung mapping and the F2-07 sibling doors —
          takes the in-body slot PathwayNext held; the duplicate foot
          render is removed below. */}
      <NextPath slug={slug} />
    </div>
  );
}
