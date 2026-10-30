import Link from "next/link";
import type { Metadata } from "next";
import { CERTS, CERT_ORDER } from "@/lib/certs";
import { CERT_FAMILY, RESET_PRICE_LINE, RESPONSE_GUARANTEE_LINE } from "@/lib/second-attempt";

/**
 * SECOND ATTEMPT — the rescue door (U10, Oct 27, 2026).
 *
 * A door entered through the candidate's own result, not through
 * the catalog: one free road-back page per desk — what the score
 * report actually means, that exam's retake rules as verified on the
 * regulator's own sources, and the road (result → readout →
 * diagnosis → dated plan → drills) shown before any account ask,
 * per the email-wall doctrine (proof first, then capture). Result
 * ENTRY is account-required — the result is the member's data and
 * lives only in their own record (R-4) — and this hub says so
 * plainly rather than discovering it at the form.
 *
 * The door is NOT gate-exempt: no ruling authorizes an exemption
 * for it (the Diagnostic Mini's exemption was its own ruling), so
 * these pages sit behind the site gate like the rest of the estate.
 * The road itself is unpriced, and no purchase happens anywhere on
 * the door today (the Reset's kind refuses a generic checkout URL;
 * its sale posture opens only inside the member flow, against an
 * entered result). The Reset's two prices print here under Pricing
 * Simplification Move 5 (Oct 28, 2026) — where its buyers live —
 * and the door's copy returns through the pipeline for Eric's pass.
 */

/* Member/utility surface — noindex by class (SEO census standard). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

const FAMILY_LINE: Record<string, string> = {
  nremt:
    "NREMT prints a distance, not a diagnosis: your scaled score against the 950 passing point. The readout renders the distance and the 15-day clock; where the marks went comes from the Desk's own measurement.",
  icc:
    "ICC prints the diagnosis itself: your scaled score and the Diagnostic Report's percentage correct in each content area. Enter them as printed — the readout and the plan run on them directly.",
  nfpa:
    "NFPA prints pass or fail and nothing else — no score, ever — with an infographic comparing your domains against each other. Entered here, that reading stays labeled relative, because relative is all it honestly is.",
  local:
    "Your testing authority's rules govern, and this page prints no retake numbers the Desk has not verified. The road — readout, diagnosis from your measured work, a dated plan, drills — is the same.",
};

export default function SecondAttemptPage() {
  return (
    <section>
      <h1>Second Attempt — the road back</h1>
      <p>
        Didn&rsquo;t pass? Here&rsquo;s the road back. Not a sales page and not a pep talk: a
        working door that starts from the result you already hold. Bring the score report
        your regulator gave you; the Desk reads it back as distance and diagnosis, builds a
        dated plan to your retake, and points your drills at where the marks actually went.
      </p>
      <p>{RESPONSE_GUARANTEE_LINE}</p>
      <div className="card">
        <h2>The road, in order</h2>
        <ol>
          <li>
            <strong>Your result.</strong> Entered in your own account, in the shape your
            regulator&rsquo;s report actually prints — nothing more is asked, and nothing
            you enter is shown to anyone else. It lives in your record, and only there.
          </li>
          <li>
            <strong>The readout.</strong> Your result rendered back exactly as entered:
            how far from the standard, and the retake clock your regulator runs — the
            waiting period, the attempt cap, the fee — as verified fact, with the source
            named on your desk&rsquo;s page.
          </li>
          <li>
            <strong>The diagnosis.</strong> Where the marks went. When your report carries
            domain data, the diagnosis reads it; when it doesn&rsquo;t, the Desk&rsquo;s
            own measurement supplies it. Your report says how far; the diagnostic says
            where.
          </li>
          <li>
            <strong>A dated plan.</strong> A day-by-day countdown to the retake date you
            choose, at the published pace — what&rsquo;s covered by when, never what
            you&rsquo;ll score.
          </li>
          <li>
            <strong>Targeted drills.</strong> Worked from the packet, through your own
            Miss Deck. Drills run on material you own; a plan for a packet you don&rsquo;t
            hold yet names the packet, so you can see exactly what the drills would draw
            from.
          </li>
        </ol>
      </div>
      <div className="card">
        <h2>The road, staffed — the Retake Reset</h2>
        <p>
          The road above is yours to walk free. The Retake Reset is the same road with
          the Desk working it beside you, against the result you enter in your own
          record.
        </p>
        <p>{RESET_PRICE_LINE}</p>
      </div>
      <div className="card">
        <h2>Pick your desk</h2>
        <ul>
          {CERT_ORDER.map((slug) => (
            <li key={slug}>
              <Link href={`/second-attempt/${slug}`}>{CERTS[slug].name}</Link> —{" "}
              {FAMILY_LINE[CERT_FAMILY[slug]]}
            </li>
          ))}
        </ul>
        <p>
          Entering a result needs an account — it&rsquo;s your data, and an account is what
          keeps it yours. <Link href="/login">Sign in</Link> ·{" "}
          <Link href="/signup">Create an account</Link>. Reading the road needs neither a
          purchase nor a result: every desk&rsquo;s page above shows its report form and
          its verified retake facts openly.
        </p>
      </div>
    </section>
  );
}
