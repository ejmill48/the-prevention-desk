import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Test Your Knowledge — The Prevention Desk",
  alternates: { canonical: "/test-your-knowledge" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/test-your-knowledge",
    locale: "en_US",
    title: "Test Your Knowledge — The Prevention Desk",
    description:
      "The Desk's free tools in one place — the edition checker today — and the pre-test, which shows your strengths and weak sections before you study.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Test Your Knowledge — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Test Your Knowledge — The Prevention Desk",
    description:
      "The Desk's free tools in one place — the edition checker today — and the pre-test, which shows your strengths and weak sections before you study.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Test Your Knowledge — The Prevention Desk" }],
  },
  description:
    "The Desk's free tools in one place — the edition checker today — and the pre-test, which shows your strengths and weak sections before you study.",
};

/* TEST YOUR KNOWLEDGE (Eric's direction, Nov 2, 2026, 07:41 PST:
   "Tools to front. And protest [pre-test] behind each
   certification door. Alongside the material we will be teaching.
   (Idea with secretary)"): the front page carries a door named
   TEST YOUR KNOWLEDGE, and this face is what stands behind it —
   the tools that moved out of Products, laid out, and the
   pre-test (which stood in an honest still-completing state
   under Presence Law until its doors stocked, Nov 13, 2026).
   The boundary of record: non-sellable tool/utility content that
   stood mixed into Products lives here now; sellable products —
   including kind-"tool" products being sold, like the Background
   Packet Builder — stay in their groups in the Digital Store.
   The pre-test's machinery stands built (lib/pretest.ts;
   Pre-Test Step build, Nov 11, 2026) and serves behind the
   certification doors for the ten served tracks; below, this
   face carries the per-certification doors (stocked Nov 13,
   2026 from the Division's Withheld Fifteen filing, §7). The
   doors stay claim-free (no readiness promises, no
   percentages, no exam-ready language — the readiness fence).
   The companion placement — a cert-specific pre-test behind each
   certification door, alongside that cert's teaching material —
   is the same direction's second limb, owned by a separate lane
   on the cert faces; nothing here blocks it. */

export default function TestYourKnowledgePage() {
  return (
    <>
      <section>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "26px 24px 22px",
          }}
        >
          <h1 style={{ fontSize: "2.6rem", marginBottom: 10 }}>Test Your Knowledge</h1>
          <p className="lede" style={{ color: "var(--body)", maxWidth: 720 }}>
            The Desk&apos;s free tools, in one place — and, below them, the pre-test:
            a short check for each certification that shows your
            strengths and your weak sections before you study, so the studying starts
            where you are thin.
          </p>
        </div>
      </section>

      {/* THE TOOLS — laid out as doors. The edition checker moved
          here out of Products (Nov 2, 2026): it is a free tool,
          not a product, and Products carries only what is sold.
          Its card stands verbatim from the index it left; its
          other named homes (every cert desk) stand untouched. */}
      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }} aria-label="The tools">
        <p className="eyebrow">Free tools</p>
        <h2 style={{ marginBottom: 20 }}>The tools</h2>
        <div className="cards">
          <Link className="card linkcard" href="/edition-checker" style={{ display: "block" }}>
            <span className="status">Free tool</span>
            <h3 style={{ marginTop: 8 }}>📅 Is this edition current?</h3>
            <p>
              Pick your exam and see the edition it actually tests on — both editions,
              where the exam body runs two code years — read from the exam body&apos;s
              own surface — and which named products are keyed a cycle behind, with
              the source printed for every fact. Free, no account.
            </p>
          </Link>
        </div>
      </section>

      {/* THE PRE-TEST — the machinery stands built
          (lib/pretest.ts; the Pre-Test Step build, Nov 11,
          2026) and serves behind each certification door for
          the ten served tracks; this hub carries the
          per-certification doors. The door copy is the
          Division's, from the Withheld Fifteen stock filing
          (§7, pin 11586f22, PLI sustained whole): the FF-I,
          FF-II and EMT lines print verbatim as filed; the
          remaining seven tracks' lines were supplied as text
          by Division's Supply 1 filing (pin 3606c774) and
          print verbatim as filed there — all ten served
          doors carry a line. The
          Technician door does not print: its track stands
          withheld by ruling (lib/pretest.ts, served: false),
          and this face inherits the withholding. The doors
          make no readiness promise and print no percentage —
          the readiness fence stands. */}
      <section style={{ paddingTop: 44, borderTop: "1px solid var(--line)" }} aria-label="The pre-test">
        <p className="eyebrow">The pre-test</p>
        <h2 style={{ marginBottom: 20 }}>The pre-test</h2>
        <p style={{ maxWidth: 720, marginBottom: 20 }}>
          A short pre-test for each certification — a fixed set of questions that
          shows your strengths and your weak sections, section by section.
        </p>
        <div className="cards">
          <Link className="card linkcard" href="/cert/ff1#pretest" style={{ display: "block" }}>
            <span className="status">FF-I</span>
            <h3 style={{ marginTop: 8 }}>The FF-I pre-test</h3>
            <p>Ten questions across the bank&apos;s largest Areas — see where you stand before the Tour.</p>
          </Link>
          <Link className="card linkcard" href="/cert/ff2#pretest" style={{ display: "block" }}>
            <span className="status">FF-II</span>
            <h3 style={{ marginTop: 8 }}>The FF-II pre-test</h3>
            <p>Ten questions across the Areas, evenly drawn, like the bank.</p>
          </Link>
          <Link className="card linkcard" href="/cert/emt#pretest" style={{ display: "block" }}>
            <span className="status">EMT</span>
            <h3 style={{ marginTop: 8 }}>The EMT pre-test</h3>
            <p>Ten questions weighted the way the bank is: assessment first.</p>
          </Link>
          <Link className="card linkcard" href="/cert/fi1#pretest" style={{ display: "block" }}>
            <span className="status">FI-I</span>
            <h3 style={{ marginTop: 8 }}>The FI-I pre-test</h3>
            <p>Ten questions across the four areas — General Provisions carries the draw, the way it carries the bank.</p>
          </Link>
          <Link className="card linkcard" href="/cert/fi2#pretest" style={{ display: "block" }}>
            <span className="status">FI-II</span>
            <h3 style={{ marginTop: 8 }}>The FI-II pre-test</h3>
            <p>Ten questions from the Desk&apos;s most focused bank — just over a sixth of it in one sitting.</p>
          </Link>
          <Link className="card linkcard" href="/cert/cfi#pretest" style={{ display: "block" }}>
            <span className="status">CFI</span>
            <h3 style={{ marginTop: 8 }}>The CFI pre-test</h3>
            <p>Ten questions from the Desk&apos;s largest bank — Fire Protection Systems leads the draw.</p>
          </Link>
          <Link className="card linkcard" href="/cert/fire-officer-1#pretest" style={{ display: "block" }}>
            <span className="status">FO-I</span>
            <h3 style={{ marginTop: 8 }}>The FO-I pre-test</h3>
            <p>Ten questions spread across the officer modules — the bank is built even, and so is the draw.</p>
          </Link>
          <Link className="card linkcard" href="/cert/driver-operator#pretest" style={{ display: "block" }}>
            <span className="status">D/O</span>
            <h3 style={{ marginTop: 8 }}>The D/O pre-test</h3>
            <p>Ten questions weighted to the pump panel — operations and hydraulics carry the draw.</p>
          </Link>
          <Link className="card linkcard" href="/cert/hazmat-awareness#pretest" style={{ display: "block" }}>
            <span className="status">HazMat Awareness</span>
            <h3 style={{ marginTop: 8 }}>The HazMat Awareness pre-test</h3>
            <p>Ten questions that open with recognition — know it, protect against it, make the call.</p>
          </Link>
          <Link className="card linkcard" href="/cert/hazmat-operations#pretest" style={{ display: "block" }}>
            <span className="status">HazMat Operations</span>
            <h3 style={{ marginTop: 8 }}>The HazMat Operations pre-test</h3>
            <p>Ten questions across the operations sections — the mission-specific competencies ride along.</p>
          </Link>
        </div>
      </section>
    </>
  );
}
