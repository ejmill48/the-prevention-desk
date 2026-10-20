import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Help & Contact — The Prevention Desk",
  description:
    "Get help at The Prevention Desk: email support, account and access help, buying and refund answers, and doors to the FAQ — with the Mental Health Corner kept clearly separate.",
};

/**
 * F2-02 (Fresh-Eyes #2, Oct 19, 2026) — the named Help route. The audit
 * and the fresh-eyes panel both went looking for a help door and found
 * only a footer mailto (panel task score 0/9). This page is the door:
 * support contact, account/access help, buying/refund doors, and FAQ
 * doors — synced with help.html (static) and the app shell's help page.
 * The Mental Health Corner is signposted as what it is — support for
 * the person, not product support — and stays commerce-free.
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
        <div className="cards">
          <article className="card">
            <span className="status">Write to us</span>
            <h3 style={{ marginTop: 8 }}>✉️ Email support</h3>
            <p>
              <a href="mailto:HereToHelp@thepreventiondesk.com">
                HereToHelp@thepreventiondesk.com
              </a>{" "}
              — a person from this work reads it and answers. We reply within two business
              days, usually faster. It isn&apos;t monitored around the clock.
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
              moment checkout completes — nothing is emailed as a file. Refunds, plainly:
              full refund within 14 days if never accessed; once accessed, the sale is
              final — except a broken file or an accidental double charge, which we always
              fix or refund. The EMT Voucher Bundle carries one carve-out, printed on{" "}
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
          <h3 style={{ marginTop: 8 }}>The Mental Health Corner is not product support</h3>
          <p>
            If what you&apos;re carrying is heavier than a password — the Corner holds
            first-responder mental-health resources, gathered for the person, not the
            purchase. In crisis, call or text <b>988</b> first, always.
          </p>
          <p style={{ marginTop: 8 }}>
            <Link href="/profession/wellbeing">Mental Health Corner →</Link> ·{" "}
            <Link href="/profession/wellbeing/help-now">Help Now →</Link>
          </p>
        </div>
      </section>
    </>
  );
}
