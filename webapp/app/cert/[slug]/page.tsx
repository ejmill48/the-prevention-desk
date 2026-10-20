import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import { CERT_ORDER, CERTS, isCertSlug } from "@/lib/certs";
import { bankFor, domainsFor } from "@/lib/questions";
import { money, productsForCert } from "@/lib/products";
import ProfileDoorLink from "@/components/ProfileDoorLink";
import QotdSection, { QotdFallback } from "@/components/QotdSection";
import BuyButton from "@/components/BuyButton";
import SampleReport from "@/components/SampleReport";
import SampleAutopsy from "@/components/SampleAutopsy";
import AccuracyProof, { evidenceForCert } from "@/components/AccuracyProof";
import EditionTab from "@/components/EditionTab";
import CfiPipelineNote from "@/components/CfiPipelineNote";
import GuardianWelcomeNote from "@/components/GuardianWelcomeNote";
import BookExam from "@/components/BookExam";
import Practicals, { PathwayNext } from "@/components/Practicals";
import JoinFreeBand from "@/components/JoinFreeBand";
import NextPath from "@/components/NextPath";

export function generateStaticParams() {
  return CERT_ORDER.map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/cert/[slug]">) {
  const { slug } = await props.params;
  if (!isCertSlug(slug)) return {};
  const cert = CERTS[slug];
  return {
    title: `${cert.name} — The Prevention Desk`,
    description: cert.metaDescription ?? cert.blurb,
  };
}

export default async function CertPage(props: PageProps<"/cert/[slug]">) {
  const { slug } = await props.params;
  if (!isCertSlug(slug)) notFound();
  const cert = CERTS[slug];
  const products = productsForCert(slug);
  const domains = domainsFor(slug);
  const bank = bankFor(slug);
  const domainCounts = domains.map((domain) => ({
    domain,
    count: bank.filter((q) => q.domain === domain).length,
  }));

  return (
    <>
      <div className="hero">
        <p className="qotd-domain" style={{ color: "#ffd9a0" }}>
          {cert.org} · Certification desk
        </p>
        <h1>{cert.name}</h1>
        <p className="lede">{cert.blurb}</p>
        <div className="cta-row">
          <Link className="btn light" href={`/practice/${slug}`}>
            Free 15-question sample
          </Link>
          <Link className="btn alt" href={`/practice/${slug}/system`}>
            Exam System (owners + PLUS)
          </Link>
        </div>
      </div>

      <div className="strip" aria-label="Exam facts">
        {cert.examFacts.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </div>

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

      <GuardianWelcomeNote cert={slug} />

      <section>
        <h2>What the bank covers</h2>
        <p className="lede" style={{ marginBottom: 16 }}>
          {cert.sampleNote} The full bank works these areas:
        </p>
        <div className="cards">
          {domainCounts.map(({ domain, count }) => (
            <article key={domain} className={`card acc-${slug}`}>
              <h3 style={{ fontSize: "1.05rem" }}>{domain}</h3>
              <p className="fine" style={{ marginTop: 4 }}>
                {count} questions in the bank
              </p>
            </article>
          ))}
        </div>
        {cert.blueprintNote && (
          <p className="cite" style={{ marginTop: 12, maxWidth: 680 }}>
            {cert.blueprintNote}
          </p>
        )}
      </section>

      <Practicals cert={slug} />

      {(slug === "ff1" || slug === "ff2" || slug === "emt") && (
        <section>
          <h2>🧪 Training Lab — hands-on, in this pathway</h2>
          <div className="card" style={{ marginTop: 16 }}>
            <h3>{slug === "emt" ? "The Oxygen Path — a Gate Circuit" : "Label the Gear — ladders, SCBA, hose, PPE"}</h3>
            <p>
              {slug === "emt"
                ? "The Lab's first Gate Circuit is on this pathway: walk oxygen from the cylinder to the alveoli, naming every part at its gate — then prove it on a different layout. Beside it, the Anatomy Lab's skeleton and airway packs run on the labeling engine. Builds the knowledge the BVM Ventilation and Oxygen Administration stations test hands-on."
                : "The Lab's labeling engine, on the Firefighter pathway: the 24-ft extension ladder pack is free to members, and the SCBA, hose & nozzle, and PPE packs ride with PLUS and the Firefighter packets. Learn → Drill → Recall → job calls — Timed unlocks when your Recall earns it. Builds the knowledge the Firefighter skill sheets test hands-on. Beside the packs sits The Bottle — the SCBA air-management game: work a search on one bottle while the gauge drains in real time, and learn the push-deeper-or-start-out call against the rule of thirds. Its first scenario is free to members; the full set rides with PLUS."}
            </p>
            {slug === "ff2" && (
              <p className="pairline">
                LAB-13 cross-listing: these are Firefighter I gear packs, cross-listed for
                Firefighter II — the same gear the Firefighter II sheets examine.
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
          </div>
        </section>
      )}

      {(slug === "fi1" || slug === "fi2" || slug === "cfi") && (
        <section>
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
            <p>
              <Link className="doorlink" href="/lab">Open the Training Lab →</Link>
            </p>
          </div>
        </section>
      )}

      <PathwayNext cert={slug} />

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

      <section style={{ paddingTop: 0 }}>
        <h2>{cert.short} products</h2>
        {cert.productNote && (
          <p className="lede" style={{ marginBottom: 16 }}>
            {cert.productNote}
          </p>
        )}
        {slug === "ff2" && (
          <p className="lede" style={{ marginBottom: 16 }}>
            <b>This bank is growing:</b> 50 questions today, on the Desk&apos;s standing
            growth path — 150, then 300, 600, and 1,000 — thin spots first, and every added
            question passes the same citation check as the first 50 before it ships.
          </p>
        )}
        <AccuracyProof evidence={evidenceForCert(slug)} />
        <CfiPipelineNote cert={slug} />
        <div className="cards">
          <article className={`card acc-${slug}`}>
            <span className="badge free">Free</span>
            <h3>First-Due Samples</h3>
            <p>
              15 questions with answers, explanations, and citations — the honest preview of the
              full bank.
            </p>
            <div style={{ marginTop: 14 }}>
              <Link className="gbtn" href={`/practice/${slug}`}>
                Start the sample
              </Link>
            </div>
          </article>
          {products.map((p) => (
            <Fragment key={p.slug}>
              <article className={`card acc-${slug}`}>
                <span className="status">
                  {p.slug.endsWith("upgrade") || p.slug === "fi2-guide-upgrade"
                    ? "Owner price"
                    : "Training packet"}
                </span>
                <h3>{p.name}</h3>
                <p>{p.blurb}</p>
                <ul className="includes">
                  {p.includes.slice(0, 3).map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <p>
                  {p.list && <span className="listprice">{money(p.list)}</span>}
                  <span className="price">{money(p.price)}</span>
                  {p.plusPrice && (
                    <span className="plusprice">PLUS members: {money(p.plusPrice)}</span>
                  )}
                </p>
                <div style={{ marginTop: 12 }}>
                  <BuyButton product={p} />
                </div>
                {p.slug.endsWith("-exam-room-kit") && p.cert && (
                  <p style={{ marginTop: 10 }}>
                    <Link href={`/kit/${p.cert}`}>See everything inside the Kit →</Link>
                  </p>
                )}
                {p.deliveryNote && (
                  <p className="cite" style={{ marginTop: 10 }}>
                    {p.deliveryNote}
                  </p>
                )}
                {p.refundNote && (
                  <p className="cite" style={{ marginTop: 8 }}>
                    {p.refundNote}
                  </p>
                )}
              </article>
              {p.slug === `${slug}-system` && <SampleReport cert={slug} />}
              {p.slug === `${slug}-system` && <SampleAutopsy cert={slug} />}
            </Fragment>
          ))}
        </div>
        {/* F2-06 (Fresh-Eyes #2): the free-join door precedes the PLUS
            purchase door on EVERY desk — the funnel is member → PLUS →
            buy more, and no desk may open with the paid door. */}
        <JoinFreeBand />
        <article className="card" style={{ marginTop: 16 }}>
          <span className="badge">PLUS</span>
          <h3>Prevention Desk PLUS — the practice layer for this desk</h3>
          {slug === "fi2" ? (
            <p>
              PLUS adds the full 50-question Exam Sim — Fire Inspector II, at real Exam 67
              pace — the complete game suite
              (Lookup Racer, crossword, word search), the puzzle and QOTD archives, and the
              full 50-card flashcard decks — and 10% off this desk&apos;s Guide, Exam System,
              and the Career Track while you are a member. PLUS is the practice layer only;
              the packets above are bought separately. One payment per term — never a
              subscription, never auto-renews.
            </p>
          ) : (
            <p>
              PLUS adds the complete game suite (Lookup Racer, crossword, word search), the
              puzzle and QOTD archives, and the full 50-card flashcard decks — and 10% off
              this desk&apos;s Guide, Exam System, and the Career Track
              while you are a member. PLUS is the practice layer only; the packets above are
              bought separately. One payment per term — never a subscription, never
              auto-renews.
            </p>
          )}
          <p>
            <b>3 months $39 · 6 months $65 · 1 year $89</b> — rate locked for the whole term.
          </p>
          <p>
            <Link className="btn" href="/products#plus">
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
          Chasing more than one cert? <Link href="/products">Bundles save up to 47.4%</Link> on
          their own — and the PLUS 10% member price applies to Guides, Exam Systems, and the
          Career Track bought separately; it never stacks on bundles, Kits, or All-Access.
        </p>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>Today at the Desk</h2>
        <Suspense fallback={<QotdFallback />}>
          <QotdSection />
        </Suspense>
      </section>

      <section style={{ paddingTop: 0 }}>
        <h2>🎓 Ask the Desk — the Desk&apos;s tutor</h2>
        <div className="card" style={{ marginTop: 16 }}>
          <h3>Stuck on why an answer is right?</h3>
          <p>
            <b>Ask the Desk</b> teaches only from the Desk&apos;s own questions, guides, and
            glossary, shows the code section behind every answer, and re-reads your Desk
            Check after each run. Free members get a taste; packet owners get a tutor for
            their exam; PLUS gets the full coach.
          </p>
          <p>
            <ProfileDoorLink className="btn" href="/profile#ask-the-desk">
              Ask the Desk →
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

      <NextPath slug={slug} />



      <BookExam cert={slug} />
    </>
  );
}
