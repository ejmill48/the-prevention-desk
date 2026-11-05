import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import {
  CERT_ORDER,
  CERTS,
  CFI_PRE_REBASE_LABEL,
  isCertSlug,
} from "@/lib/certs";
import { STUDY_PLAN_LIVE } from "@/lib/launch-state";
import { bankFor, domainsFor } from "@/lib/questions";
import { isGaugeTrack } from "@/lib/gauge";
import { READINESS_LIMITS_LINE } from "@/lib/readiness-limits";
import { isCfiSaleFenced, money, productsForCert } from "@/lib/products";
import {
  RESERVATIONS,
  reservationCheckoutUrl,
} from "@/lib/reservations";
import { RESET_PRICE_LINE } from "@/lib/second-attempt";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import RefundShortForm from "@/components/RefundShortForm";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import BuyButton from "@/components/BuyButton";
import LadderGateServer from "@/components/LadderGateServer";
import SampleReport from "@/components/SampleReport";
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
import { ScenicBand } from "@/components/ScenicBand";
import JoinFreeBand from "@/components/JoinFreeBand";
import NextPath from "@/components/NextPath";
import CertCover, { coverFor } from "@/components/CertCover";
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

/* The gate face's reserveMoney form (lib/gate-page.ts), mirrored
   for the Lane 4 strip's door labels: whole dollars plain, cents
   to two places ($29.50 deposit · $59 founding price). */
function reservationMoney(cents: number): string {
  return cents % 100 === 0
    ? `$${cents / 100}`
    : `$${(cents / 100).toFixed(2)}`;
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

export default async function CertPage(props: PageProps<"/cert/[slug]">) {
  const { slug } = await props.params;
  if (!isCertSlug(slug)) notFound();
  const cert = CERTS[slug];
  const products = productsForCert(slug);
  /* Organization Pass Lane 4 (Oct 30, 2026): this desk's founding
     reservation lines — the reservation catalog filtered to the
     products on this desk, in the catalog's own order. The CFI
     desk has none by construction (the sale fence: RESERVATIONS
     carries no cfi line), so its strip renders nothing. */
  const deskReservations = RESERVATIONS.filter((r) =>
    products.some((p) => p.slug === r.reservedSlug),
  );
  /* Organization Pass Lane 3: the wall's legal notes (delivery /
     refund) leave the cards and print once — distinct texts, in
     wall order — as full-width cite lines under the grid. */
  const legalNotes: string[] = [];
  for (const p of products) {
    for (const n of [p.deliveryNote, p.refundNote]) {
      if (n && !legalNotes.includes(n)) legalNotes.push(n);
    }
  }
  const hasSystem = products.some((p) => p.slug === `${slug}-system`);
  const domains = domainsFor(slug);
  const bank = bankFor(slug);

  return (
    <>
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
            its lower-left (CD Treatment Supply Pack #1 §2). The
            hero's emblem slot below keeps its own duty; the band
            is the desk's photographic/art header, not a second
            hero stacked over it. */}
        <TrackBand desk={slug}>
          <h1>{cert.name}</h1>
        </TrackBand>
        <p className="lede">{cert.blurb}</p>
        <div className="cta-row">
          <Link className="btn light" href={`/practice/${slug}`}>
            Free 15-question sample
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
          {slug === "fi2" && (
            <Link className="btn alt" href="/practice/fi2/sim">
              Timed Run — 50 Questions at Exam 67 Pace (PLUS) →
            </Link>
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
        {/* Emblem placement P03 (Placement Design §3): the cert's cover at
            the page head, proof stack in the same first screen below it.
            Renders only where the adopted cover exists (FI-I + FI-II =
            Eric's uploaded emblems, designated Oct 22, 2026; EMT
            Student; HazMat ×2 Eric uploads + the approved D/O emblem,
            adopted Oct 23, 2026); owed covers are D-06, Eric's gate. */}
        {/* S-4 succession, as amended by Mark Law Amendment 6 Q4: while a
            cert has no adopted cover, its track door art holds this
            display slot in the hero (TrackCoin — a track emblem where
            art exists; the four R-2 gap doors keep their held coin
            mapping). The moment a cover enters CertCover's COVERS map,
            the cover takes the slot — never both. */}
        {coverFor(slug) ? <CertCover slug={slug} /> : <TrackCoin slug={slug} />}
      </div>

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

      {/* Guardian banner (QA Fork 2, Oct 26, 2026, seat settlement B by
          delegation): the EMT desk opens with the closure fact — the
          banner rides directly under the exam-facts strip, ahead of the
          desk's first section; the complete note stays lower (below the
          products section). EMT only — the banner renders null elsewhere. */}
      <GuardianWelcomeBanner cert={slug} />

      {/* Exam-Edition Tab (Oct 19, 2026): FI-I alone carries it — the
          only desk with two verified live exam editions (ET-1 fence). */}
      {slug === "fi1" && <EditionTab cert="fi1" />}

      {cert.pathNote && (
        <section style={{ paddingTop: 22 }}>
          <p className="lede" style={{ marginBottom: 0 }}>
            <b>Where this fits:</b> {cert.pathNote}{" "}
            {cert.pathHref && <Link className="doorlink" href={cert.pathHref}>{cert.pathLabel}</Link>}
          </p>
        </section>
      )}

      <CfiPipelineNote cert={slug} />

      {/* GEN-12 scenic band (placement of record, Oct 25, 2026): one
          photographic plate per assigned desk, by subject — the PASS
          device for FF-I (SCBA discipline), The Measure for FI-I (the
          inspector's first tool). Desks without an assigned plate
          render nothing; the band is data, not chrome. */}
      {slug === "ff1" && (
        <ScenicBand
          plate="g12-03-pass-device"
          alt="A black PASS device with a red button and a green status light, clipped to a woven SCBA shoulder strap with a breathing mask soft behind it."
          caption="The PASS — the personal alert safety system. It rides every SCBA evolution, and checking it is FF-I muscle memory."
        />
      )}
      {slug === "fi1" && (
        <ScenicBand
          plate="g12-05-the-measure"
          alt="A vintage brass tape measure on a scarred workbench, its yellow tape pulled out in a full circle."
          caption="The measure — the inspector's first tool. What gets measured gets prevented."
        />
      )}

      {/* DoorRow (Organization Pass, Oct 21, 2026): the desk door-index
          strip adopted in the Oct 19 IA pass (P2) — every section below
          carries the id its door names. Ask the Desk is a named door,
          never collapsed (Sales condition, carried). */}
      <DoorRow
        label="On this dashboard"
        doors={[
          { href: "#bank", label: "Practice questions" },
          { href: "#pretest", label: "Pre-test" },
          ...(bank.length > 0 && STUDY_PLAN_LIVE.has(slug) ? [{ href: "#plan", label: "Study plan" }] : []),
          { href: "#practicals", label: "Practicals" },
          { href: "#lab", label: "Lab on this pathway" },
          { href: "#dispatch", label: "Ask the Desk" },
          /* Homepage/FI-1 v2 adoption (Eric, Oct 24, 2026 — "chip out, as
             proposed"): on the FI-1 desk the door row drops its
             "Book your exam" chip; the Book section below is the single
             booking door. FI-1 only — the ruling names this desk. */
          ...(slug === "fi1" ? [] : [{ href: "#book-exam", label: "Book your exam" }]),
          { href: "#products", label: "Products" },
        ]}
      />

      {/* Edition-checker door (Run #35, Oct 26, 2026): the checker's
          NAMED HOME is every cert desk + /products — the desk is where
          a candidate asks "is my material current?" The DoorRow above
          is fragment-only by contract, so the cross-page door rides as
          its own line directly beneath it, on all six desks. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/edition-checker">
          📅 Is this edition current? Check the edition your exam keys to →
        </Link>
      </p>

      {/* Code Watch door (QA-06, Oct 26, 2026): the Watch's NAMED
          HOME rides the checker door's line — the desk is where a
          candidate asks "what changed?" The checker answers which
          edition; the Watch is the dated log of the changes
          themselves. One line, all six desks, same idiom. */}
      <p style={{ margin: "2px 0 0" }}>
        <Link className="doorlink" href="/code-watch">
          📰 The Code Watch — exam and code changes, dated as they land →
        </Link>
      </p>

      <section id="bank">
        <h2>What the bank covers</h2>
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
      </section>

      {/* Pre-test spot (Eric's direction, Nov 2, 2026, 07:41 PST):
          a pre-test behind each certification door, alongside the
          material taught — placement only, still completing; the
          shared component carries the one form. It sits directly
          after the #bank census of the taught areas, on all six
          desks this template serves. */}
      <PreTestSpot certShort={cert.short} />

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
          <h2>🔥 Thermal imager — NFPA 1010 §7.3.3</h2>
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
              Eric&apos;s accuracy pass, and their citations land at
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

      {/* The plan door (Strand F cure F-4, Oct 23, 2026) — LAUNCH
          STATE (Gate-Off Readiness Ledger, Oct 26, 2026; census
          items 9–11): at gate-off a desk shows a study-plan section
          only when the plan is LIVE (STUDY_PLAN_LIVE). FI-I/CFI
          plans are written and restore with Eric's accuracy pass
          (add the slug to STUDY_PLAN_LIVE + flip the draft gate);
          FF-I/FF-II/EMT plans don't exist yet and their desks carry
          no plan promise at launch. The in-preparation cards this
          section used to render are retired: honest behind the gate,
          impermissible at gate-off under the Completeness Law. */}
      {bank.length > 0 && STUDY_PLAN_LIVE.has(slug) && (
        <section id="plan">
          <h2>🗓️ Your study plan</h2>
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
        </section>
      )}

      <div id="practicals">
        <Practicals cert={slug} />
      </div>

      {/* Intro 1 door (Intro 1 composition, Nov 4, 2026): this desk's
          door into the Firefighter I track's first training unit —
          the unit face stands at /cert/ff1/intro-1, a static
          three-segment route beside this template. FF-I only; the
          door is this desk's own, in the Watch Me First idiom. */}
      {slug === "ff1" && (
        <section style={{ paddingTop: 0 }}>
          <h2>🎓 Intro 1 — Firefighter I Foundations</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>The first unit of the Firefighter I track</h3>
            <p>
              The science the whole level stands on — how fire moves, grows, and can be
              read — taught in the Desk&apos;s pattern: a four-question baseline, the
              fire dynamics lessons, the full NFPA 1010 Chapter 6 map, a scenario lab,
              knowledge games and flashcards, your own study notes, and a closing
              check that shows you how far the session moved you.
            </p>
            <p>
              <Link className="btn" href="/cert/ff1/intro-1">
                Open Intro 1 →
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* Intro 2 door (Intro 2 composition, Nov 4, 2026): this desk's
          door into the Firefighter II track's first training unit —
          the unit face stands at /cert/ff2/intro-2, a static
          three-segment route beside this template. FF-II only; the
          door is this desk's own, in the Watch Me First idiom. */}
      {slug === "ff2" && (
        <section style={{ paddingTop: 0 }}>
          <h2>🎓 Intro 2 — Firefighter II Foundations</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>The first unit of the Firefighter II track</h3>
            <p>
              The level&apos;s center — coordinating the attack, not just performing it —
              taught in the Desk&apos;s pattern: a four-question baseline, the coordination
              and LCAN lessons, the full NFPA 1010 Chapter 7 map with its bench read
              honestly, a scenario lab, knowledge games and flashcards, your own
              study notes, and a closing check that shows you how far the session
              moved you.
            </p>
            <p>
              <Link className="btn" href="/cert/ff2/intro-2">
                Open Intro 2 →
              </Link>
            </p>
          </div>
        </section>
      )}

      {/* G-15 carry-over 1 (baked-desk retirement, Oct 30, 2026): the
          baked FF-I desk's Watch Me First section, carried in its
          baked position — directly before this pathway's Lab section.
          FF-I only; the door is the surface's own. */}
      {slug === "ff1" && (
        <section style={{ paddingTop: 0 }}>
          <h2>👀 Watch Me First — the opener for this pathway</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>The Ranch House, Watched First</h3>
            <p>
              Start here, before Radio Reports: watch an expert build the ranch-house
              size-up transmission thinking out loud, element by element — building,
              conditions, occupants, actions, needs — with one early transmit caught on
              the face of the script. Then the help fades, replay by replay, until the
              Radio Reports run is yours alone.
            </p>
            <p>
              <Link className="btn" href="/watch-me-first">
                Watch it first →
              </Link>
            </p>
          </div>
        </section>
      )}

      {(slug === "ff1" || slug === "ff2" || slug === "emt") && (
        <section id="lab">
          <h2>🧪 Training Lab — hands-on, in this pathway</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>{slug === "emt" ? "The Oxygen Path — a Gate Circuit" : "Label the Gear — ladders, SCBA, hose, PPE"}</h3>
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
            {slug === "ff2" && (
              <p>
                <Link className="doorlink" href="/lab/read-the-imager">Read the Imager — thermal-imager reading for NFPA 1010 §7.3.3 →</Link>
              </p>
            )}
            {/* Read the Door (forcible entry, NFPA 1010 §6.3.4): a
                [reference] door from the FF-I desk to the Lab's
                single home — the TIC ff2 door above is the exact
                pattern (assembly §7). */}
            {slug === "ff1" && (
              <p>
                <Link className="doorlink" href="/lab/read-the-door">Read the Door — forcible-entry reading for NFPA 1010 §6.3.4 →</Link>
              </p>
            )}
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
            <p>
              <Link className="doorlink" href={slug === "emt" ? "/lab#lab-emt" : "/lab#lab-ff"}>Open this pathway&apos;s Lab →</Link>
              {slug !== "emt" && (
                <>
                  {"  "}
                  <Link className="doorlink" href="/lab#lab-bottle">Play The Bottle — SCBA air management →</Link>
                </>
              )}
            </p>
            {/* Lab Placement Law conform (Oct 28, 2026): every Lab family
                on this pathway doors from this desk, not only from the
                Lab hub — EMT's Anatomy Lab packs, the FF-I/II
                Construction ID crossover, and (FF-I) the Radio Reports
                and Size-Up Studio + MAYDAY families. */}
            <p>
              {slug === "emt" && (
                <Link className="doorlink" href="/lab#lab-anatomy">Open the Anatomy Lab →</Link>
              )}
              {slug !== "emt" && (
                <Link className="doorlink" href="/lab#lab-construction">Construction ID — the crossover packs →</Link>
              )}
              {slug === "ff1" && (
                <>
                  {"  "}
                  <Link className="doorlink" href="/lab#lab-radio">Radio Reports →</Link>
                  {"  "}
                  <Link className="doorlink" href="/lab#lab-studio">Size-Up Studio + MAYDAY →</Link>
                </>
              )}
              {"  "}
              <Link className="doorlink" href="/flashcards">Flashcards — this desk&apos;s starter deck →</Link>
            </p>
          </div>
        </section>
      )}

      {(slug === "fi1" || slug === "fi2" || slug === "cfi") && (
        <section id="lab">
          <h2>🧪 Training Lab — hands-on practice</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>
              {slug === "cfi"
                ? "Hands-on reps for a credential with a practicum"
                : `The Lab trains the lookup speed ${slug === "fi1" ? "Exam 66" : "Exam 67"} grades`}
            </h3>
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
            <p>
              <Link className="doorlink" href="/lab">Open the Training Lab →</Link>
            </p>
            {/* Lab Placement Law conform (Oct 28, 2026): the inspector
                pathways' own Lab families door from this desk — the
                Plan Review Label Lab (FI-I pathway; CFI direct-partial,
                ICC job-skills), the Construction ID crossover
                (job-skills on ICC, substrate on CFI), Walk the Path's
                egress measurement (ICC FI-I/II), and the desk's own
                study tools. */}
            <p>
              <Link className="doorlink" href="/lab#lab-plan">Plan Review Label Lab →</Link>
              {"  "}
              <Link className="doorlink" href="/lab#lab-construction">Construction ID — the crossover packs →</Link>
              {slug !== "cfi" && (
                <>
                  {"  "}
                  <Link className="doorlink" href="/walk-the-path">Walk the Path — measure the egress route →</Link>
                </>
              )}
              {"  "}
              <Link className="doorlink" href="/calculators">Code Calculators →</Link>
              {"  "}
              <Link className="doorlink" href="/flashcards">Flashcards — this desk&apos;s starter deck →</Link>
            </p>
          </div>
        </section>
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
              content and stands behind Eric&apos;s accuracy pass; no link
              renders as playable before that pass. This door stands here
              so the window has its named seat on the desk when the chain
              lands.
            </p>
          </article>
        </section>
      )}

      {/* Exactly ONE "Next on your pathway" block (Oct 19 P2 cure,
          completed Oct 21, 2026): NextPath — whose bodies carry both
          Eric's Oct 17 next-rung mapping and the F2-07 sibling doors —
          takes the in-body slot PathwayNext held; the duplicate foot
          render is removed below. */}
      <NextPath slug={slug} />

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

      {slug === "fi1" && (
        <section style={{ paddingTop: 0 }}>
          <h2>
            <span aria-hidden="true">⭐</span> The first review
          </h2>
          <article className="card" style={{ maxWidth: 760 }}>
            <p style={{ fontSize: "1.1rem" }}>
              <b>⭐️⭐️⭐️⭐️⭐️ An Exceptional Study Resource</b>
            </p>
            <p>
              Working in fire prevention, I understand the importance of having a
              strong foundation in code knowledge. Preparing for an ICC certification
              is no small undertaking, especially while balancing the responsibilities
              of an active fire inspector.
            </p>
            <p>
              What impressed me most about The Prevention Desk was its approach to
              learning. Rather than focusing solely on memorizing questions and
              answers, the platform emphasizes understanding the material, identifying
              areas for improvement, and building confidence in navigating complex
              code concepts.
            </p>
            <p>
              One of the biggest challenges with certification preparation is finding
              resources that feel relevant to the actual exam and the work we do in
              the field. The Prevention Desk bridges that gap by providing
              structured, practical study tools that make the preparation process
              much easier to digest.
            </p>
            <p>
              I successfully passed my ICC Fire Inspector I exam. And I genuinely
              appreciate the effort that went into developing a resource specifically
              for our profession. It’s encouraging to see people investing in the
              education and professional development of the fire service community.
            </p>
            <p>
              I would absolutely recommend The Prevention Desk to anyone preparing for
              an ICC certification. An excellent resource, a worthwhile investment,
              and a platform I’m happy to support.
            </p>
            <p style={{ color: "var(--slate)" }}>— Codie Harrington, preview tester</p>
            <p style={{ color: "var(--slate)", fontSize: "0.85rem" }}>
              Printed verbatim, with her permission. Codie prepped with a preview of
              the Desk, then passed her ICC Fire Inspector I exam.
            </p>
          </article>
        </section>
      )}

      <section id="products" style={{ paddingTop: 0 }}>
        <h2>{cert.short} products</h2>
        {/* Q-8 Products Family Conform (Oct 29, 2026; N-2 carried
            from Q-7): the founding stack of record prints where
            founding prices print — this desk's packet cards carry
            founding prices, so the stack stands at the head of the
            desk's products section, verbatim as on /pricing and
            /membership (label · founding line · founder definition).
            Print conformance of an already-ruled stack — no price
            figure, tier, or term is created or changed here. */}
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
        {/* Organization Pass Lane 4 (Oct 30, 2026; census §5): the
            Founding Reservation strip at the head of the products
            section, directly under the founding stack — until this
            pass the reservation rendered on exactly ONE face (the
            gate page) and no in-gate face carried a door to it (the
            Rec 1 findability break). Copy discipline: the line is
            the gate list's own words; every door label lifts from
            lib/reservations.ts; a line whose checkout is
            unconfigured renders without an anchor, the gate page's
            own discipline — never a dead link. The CFI desk
            carries NO strip (no cfi reservation lines exist — the
            sale fence holds). WINDOW-BOUND: this strip retires
            with the reservation window's close —
            RESERVATION_CLOSE_LABEL, "November 18, 2026"
            (lib/gate-page.ts) — and its removal is a named act in
            this lane's build record. */}
        {deskReservations.length > 0 && (
          <div className="reserve-strip">
            <p>
              <b>Founding Reservation</b> — hold any packet on this desk at
              its founding price: half down today, the rest at launch,
              fully refundable until launch day.
            </p>
            <ul>
              {deskReservations.map((r) => {
                const url = reservationCheckoutUrl(r.slug);
                const price = `${reservationMoney(r.depositCents)} deposit · ${reservationMoney(r.fullPriceCents)} founding price`;
                return (
                  <li key={r.slug}>
                    {url ? (
                      <a href={url}>
                        {r.name} — {price} — reserve yours →
                      </a>
                    ) : (
                      <>
                        {r.name} — {price}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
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
        <CfiPipelineNote cert={slug} />
        {/* G-15 carry-over 12 (baked-desk retirement, Oct 30, 2026):
            the baked CFI desk's shelf-label paragraph, carried at the
            products head in the B-1 fence posture ("on this shelf" —
            no buy language; the desk's sale fence stands). It renders
            here, not inside CfiPipelineNote — that component also
            stands at the desk head, and the paragraph prints once. */}
        {slug === "cfi" && (
          <p className="lede" style={{ marginBottom: 16 }}>
            Read the shelf label: everything on this shelf preps the closed CFI-I
            program — 100 questions, 4 hours, open book — for candidates already
            accepted into it and for retesters. None of it preps the current CFI (1030)
            exam (72 questions, 3 hours); CFI (1030) prep is in build, and the Desk List
            hears the day it opens.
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
              15 questions with answers, explanations, and citations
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
                    it: one number per card). ONE ruled exception:
                    the CFI desk's pre-re-base label is re-appended
                    — Review 002 Decision 1 (LABEL NOW) rules the
                    buyer reads the bank's basis ON the product
                    card, and the label is the blurb's own tail in
                    the catalog data, reproduced verbatim from its
                    constant. */}
                <p className="oneline">
                  {firstSentence(p.blurb)}
                  {/* The pre-re-base label speaks to the packet's BANK
                      (the questions' keying basis), so it appends to a
                      fenced PACKET's blurb only: the CFI intro-line row
                      fences with its track's packets (lib/products
                      isCfiSaleFenced) but carries no bank label — the
                      label's words are not the teaching line's. */}
                  {isCfiSaleFenced(p) && p.kind === "packet"
                    ? ` ${CFI_PRE_REBASE_LABEL}`
                    : ""}
                </p>
                {/* Pricing Simplification Move 4 (Oct 28, 2026)
                    printed the includes UNTRUNCATED here;
                    Organization Pass Lane 3 (Oct 30, 2026; census
                    §5) supersedes the DISPLAY form: the first three
                    items stand in the slot, the full list — content
                    itself untruncated — stands behind the card's
                    own "What's inside" door, and prints in full on
                    /pricing per Move 4's restatement law. */}
                <ul className="includes">
                  {p.includes.slice(0, 3).map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                {p.includes.length > 3 && (
                  <details className="whats-inside">
                    <summary>{"What's inside"}</summary>
                    <ul className="includes">
                      {p.includes.map((i) => (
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
            once, full-width, as cite lines under the grid. */}
        {legalNotes.map((n) => (
          <p key={n} className="cite" style={{ marginTop: 14 }}>
            {n}
          </p>
        ))}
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
        {/* FI-1 v2 adoption (W-T6, Oct 24, 2026): the ruled refund line
            stands beside this desk's pricing. FI-1 only — the training
            proposal the ruling adopted is this desk's. QA Fork 1 (seat
            ruling B, Oct 26, 2026): the line now renders the ONE short
            form of record (components/RefundShortForm) — full text lives
            on /legal only, verbatim everywhere else. */}
        {slug === "fi1" && (
          <p className="cite" style={{ marginTop: 16 }}>
            <RefundShortForm />
          </p>
        )}
        {/* F2-06 (Fresh-Eyes #2): the free-join door precedes the PLUS
            purchase door on EVERY desk — the funnel is member → PLUS →
            buy more, and no desk may open with the paid door. */}
        <JoinFreeBand />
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
        <p className="cite" style={{ marginTop: 16 }}>
          <b>Licensed to you alone.</b> Your purchase is for one person&apos;s study — it lands
          in your account library for online study only. No downloads, no sharing, no shared
          logins. (Crew packs: one seat per person, as labeled.)
        </p>
        <p className="cite" style={{ marginTop: 16 }}>
          Chasing more than one cert? <Link href="/store/bundles">Bundles</Link> price the same
          packets lower than buying them one by one — every bundle states its own price on
          its own card.
        </p>
      </section>

      <GuardianWelcomeNote cert={slug} />

      {/* The First Read door (P-4, Eric's pass Oct 25, 2026): the free
          method artifact is this desk's top-of-funnel — EMT only, placed
          ahead of the daily surfaces so a new candidate meets the method
          before the questions. Distinct registered free door from the
          Sample Pack (Free Doors Register, Launch Completeness Census). */}
      {slug === "emt" && (
        <section style={{ paddingTop: 0 }}>
          <h2>📖 The First Read — free</h2>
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
          <h2>📖 The First Read — free</h2>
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
          <h2>📖 The First Read — free</h2>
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

      <section style={{ paddingTop: 0 }}>
        <h2>Today at the Desk</h2>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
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
              state line in the stand-up face's own words,
              carrying this section's own closing fact (the
              recorded demo and today's explained question stay
              open — the demo behind its door, per the Q-2
              topology the door below already maps). The door
              itself is untouched. */}
          <p>
            Talk to Dispatch is still completing — the tutor stays dark until
            the Launch Sitting, and opens on its proving record. Until then, the
            recorded demo and today&apos;s explained question are open to everyone.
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
          {/* G-15 carry-over 3 (baked-desk retirement, Oct 30, 2026):
              the Daily Board card, carried into the ten-minutes set
              in its baked position — second, after the Daily Size-Up. */}
          <article className="card">
            <h3>🧩 The Daily Board — about 3 minutes</h3>
            <p>
              One grouping puzzle a day for this desk: 16 confusables, four groups of
              four, one right partition. No timer, no streak.{" "}
              <Link href="/daily-board">Play today&apos;s Daily Board →</Link>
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

      {/* G-15 carry-over 4 (baked-desk retirement, Oct 30, 2026): the
          baked desks' game block, carried as a door — the named game
          for this desk, doored to the Desk app where the Desk's games
          live (the template's own standing line). The baked in-page
          playable form does not carry (census G-1); "Members play it
          right here" does not print. Baked order: the game block
          follows the ten-minutes set, and the tip block follows it. */}
      {cert.game && (
        <section style={{ paddingTop: 0 }}>
          <h2>
            🎮 The {cert.short} game — {cert.game.name}
          </h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>
              {cert.game.emoji} {cert.game.name}
            </h3>
            <p>
              Six questions in this certification&apos;s own language. The Desk&apos;s
              games live in the Desk app.
            </p>
            <p>
              <a className="btn" href="/app/">
                Play {cert.game.name} — in the Desk app →
              </a>
            </p>
          </div>
        </section>
      )}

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

      {/* Contextual store door (Digital Store build, Nov 2,
          2026): one line at the desk's foot, serving all six
          product desks from this one template — a reader deep on
          one desk who wants the whole shelf gets the store's own
          door. Nothing else on the desk changes. */}
      <section style={{ paddingTop: 0 }}>
        <p style={{ maxWidth: 680 }}>
          Shopping beyond this desk? <Link href="/store">The Digital Store</Link>{" "}
          organizes the whole shelf by certification — every desk a door,
          everything for it behind that door.
        </p>
      </section>

      <div id="book-exam">
        <BookExam cert={slug} />
      </div>
    </>
  );
}
