import Link from "next/link";
import type { Metadata } from "next";
import RefundShortForm from "@/components/RefundShortForm";

export const metadata: Metadata = {
  title: "Help & Contact — The Prevention Desk",
  alternates: { canonical: "/help" },
  openGraph: {
    type: "website",
    siteName: "The Prevention Desk",
    url: "/help",
    locale: "en_US",
    title: "Help & Contact — The Prevention Desk",
    description: "Get help at The Prevention Desk: the certification choosers, email support, account and access help, buying and refund answers, and doors to the FAQ — with the Mental Health Debriefing kept clearly separate.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Help & Contact — The Prevention Desk" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Help & Contact — The Prevention Desk",
    description: "Get help at The Prevention Desk: the certification choosers, email support, account and access help, buying and refund answers, and doors to the FAQ — with the Mental Health Debriefing kept clearly separate.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: "Help & Contact — The Prevention Desk" }],
  },
  description:
    "Get help at The Prevention Desk: the certification choosers, email support, account and access help, buying and refund answers, and doors to the FAQ — with the Mental Health Debriefing kept clearly separate.",
};

/**
 * F2-02 (Fresh-Eyes #2, Oct 19, 2026) — the named Help route. The audit
 * and the fresh-eyes panel both went looking for a help door and found
 * only a footer mailto (panel task score 0/9). This page is the door:
 * support contact, account/access help, buying/refund doors, and FAQ
 * doors — synced with help.html (static) and the app shell's help page.
 * The Mental Health Briefing is signposted as what it is — support for
 * the person, not product support — and stays commerce-free.
 *
 * J-8 CONFORM (Oct 30, 2026; Eric ruled at the seat, 22:33 PDT):
 * HELP ME CHOOSE is this page. The label doors here from the
 * homepage's secondary-doors row, and this page doors onward to the
 * chooser layer — the three certification choosers stand at the
 * head of the page as its deciding doors (the lede already promised
 * "or deciding? Start here."). No new choosing face was built, and
 * the label never points at /diagnostic/mini — the mini is a
 * diagnostic product, not wayfinding. The support cards below stand
 * untouched: this page keeps its contact job. A redirect was NOT
 * the mechanism: this page is the standing destination of the
 * estate's "Help & Contact" links (footer chrome, /products,
 * /departments, the 404 page), and the chooser layer has no single
 * head route a redirect could name.
 */
export default function HelpPage() {
  return (
    <>
      <section>
        <p className="eyebrow">Help</p>
        <h1 style={{ fontSize: "2.4rem", marginBottom: 10 }}>Help &amp; Contact</h1>
        <p className="lede" style={{ marginBottom: 16 }}>
          Stuck, locked out, or deciding? Start here. Every door below goes somewhere real.
        </p>
        <h2 style={{ fontSize: "1.35rem", margin: "26px 0 8px" }}>
          Which certification are you looking for?
        </h2>
        <p style={{ marginBottom: 14 }}>
          Deciding starts at the chooser. Pick the family — each chooser lists its
          certifications, and every certification doors to its own desk.
        </p>
        <div className="cards" style={{ marginBottom: 26 }}>
          <Link className="card linkcard" href="/cert/firefighter" style={{ display: "block" }}>
            <span className="status">Chooser — Firefighter</span>
            <h3 style={{ marginTop: 8 }}>🚒 Firefighter</h3>
            <p>Firefighter I · Firefighter II · Fire Officer I · Driver/Operator.</p>
          </Link>
          <Link className="card linkcard" href="/cert/fire-inspector" style={{ display: "block" }}>
            <span className="status">Chooser — Fire Inspector</span>
            <h3 style={{ marginTop: 8 }}>🔍 Fire Inspector</h3>
            <p>
              ICC Fire Inspector I · ICC Fire Inspector II · NFPA Certified Fire
              Inspector.
            </p>
          </Link>
          <Link className="card linkcard" href="/cert/hazmat" style={{ display: "block" }}>
            <span className="status">Chooser — HazMat</span>
            <h3 style={{ marginTop: 8 }}>☣️ HazMat</h3>
            <p>HazMat Awareness · HazMat Operations · HazMat Technician (still completing).</p>
          </Link>
        </div>
        <div className="cards">
          <article className="card">
            <span className="status">Write to us</span>
            <h3 style={{ marginTop: 8 }}>✉️ Email support</h3>
            <p>
              <a href="mailto:HereToHelp@thepreventiondesk.com">
                HereToHelp@thepreventiondesk.com
              </a>{" "}
              — a person from this work reads it and answers. It isn&apos;t monitored
              around the clock.
            </p>
          </article>
          <article className="card">
            <span className="status">Account &amp; access</span>
            <h3 style={{ marginTop: 8 }}>🔑 Can&apos;t get into your account?</h3>
            <p>
              <Link href="/login">Log in</Link> ·{" "}
              <Link href="/forgot-password">Forgot your password?</Link> ·{" "}
              <Link href="/signup">Create a free account</Link>
            </p>
            <p style={{ marginTop: 8 }}>
              Confirmation email never arrived? Log in — if your email still needs
              confirming, the log-in page offers to resend the link. The confirmation link
              always brings you back to this site.
            </p>
          </article>
          <article className="card">
            <span className="status">Buying &amp; refunds</span>
            <h3 style={{ marginTop: 8 }}>🧾 Orders, access, refunds</h3>
            <p>
              Everything you buy lands in <Link href="/library">your library</Link> the
              moment checkout completes — nothing is emailed as a file.
            </p>
            <RefundShortForm />
            <p style={{ marginTop: 8 }}>
              The EMT Voucher Bundle carries one carve-out, printed on{" "}
              <Link href="/legal">the Legal page</Link> and at its checkout. Refund requests
              go to the email at the top of this page.
            </p>
            <p style={{ marginTop: 8 }}>
              <Link href="/products">See products &amp; prices</Link> ·{" "}
              <Link href="/departments">Departments &amp; crew packs</Link>
            </p>
          </article>
          <article className="card">
            <span className="status">Common questions</span>
            <h3 style={{ marginTop: 8 }}>❓ Before you write</h3>
            <p>
              Exam fees, open-book rules, which exam first, and how the Desk&apos;s material
              is written — the answers live with the desks themselves and on the{" "}
              <Link href="/one-pager">one-pager</Link>. Your exam&apos;s own page carries
              its booking route, fee, and blueprint.
            </p>
          </article>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <div className="card" style={{ borderLeft: "6px solid var(--slate)" }}>
          <span className="status">A different kind of help</span>
          <h3 style={{ marginTop: 8 }}>The Mental Health Debriefing is not product support</h3>
          <p>
            If what you&apos;re carrying is heavier than a password — the Briefing holds
            first-responder mental-health resources, gathered for the person, not the
            purchase. In crisis, call or text <b>988</b> first, always.
          </p>
          <p style={{ marginTop: 8 }}>
            <Link href="/profession/wellbeing">Mental Health Debriefing →</Link> ·{" "}
            <Link href="/profession/wellbeing/help-now">Help Now →</Link>
          </p>
        </div>
      </section>
    </>
  );
}
