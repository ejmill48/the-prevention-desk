import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { FIELD_MODE_JURISDICTIONS } from "@/lib/fieldmode-registry";

/**
 * Field Mode — the door (Run #5, Oct 27, 2026).
 *
 * Field Mode is the Desk's second product, aimed at the AHJ buyer:
 * the Readiness Check's navigation engine pointed at the job. It
 * trains and measures the on-site code lookup — which book, which
 * layer, which number, how fast — organised as model code plus a
 * jurisdiction's own amendment overlay, and it NEVER carries code
 * text: the overlays are the Desk's own field-reference words, and
 * every stop links out to the publisher's and the state's own
 * readers.
 *
 * This page is the family's hub, in the Diagnostic door's shape:
 * the program face renders openly (behind the site gate), and the
 * PRODUCT — the overlays and their drills — opens only under an
 * issued field-mode grant. The registry below prints every
 * jurisdiction's state exactly as the registry holds it: built is
 * built, registered is registered, and nothing unregistered is
 * named here at all.
 */

/* Member/utility surface — noindex by class (SEO census standard). */
export const metadata: Metadata = {
  title: "Field Mode — The Prevention Desk",
  robots: { index: false, follow: false },
};

export default function FieldModePage() {
  return (
    <section>
      <h1>Field Mode</h1>
      <p>
        Find it on site. The exam products train finding the section under exam
        conditions; Field Mode trains the same navigation where it is actually
        used — standing in the occupancy, contractor waiting, phone in one hand.
        Same engine, different ground: timed lookup drills and jurisdiction
        overlays that teach where a topic lives in the code&rsquo;s organization,
        and how the jurisdiction&rsquo;s own amendment layer changes the picture.
      </p>
      <p>
        Field Mode carries no code text — not the model code&rsquo;s, not the
        state&rsquo;s. An overlay is the Desk&rsquo;s own field reference: what to
        look at, where it lives, which layer to open first. Every stop links out
        to the books themselves, in the publisher&rsquo;s and the state&rsquo;s
        own free readers, because the lookup is the skill and the book is the
        authority.
      </p>
      <div className="card">
        <h2>The overlay registry</h2>
        <p>
          Overlays build in a ruled order — model code plus separable state
          amendments, Washington first as the reference build — and a
          jurisdiction serves only when its overlay is built. A registered
          jurisdiction is named here honestly as exactly that: registered, not
          built, its page carrying the registry facts and nothing borrowed from
          a neighbour&rsquo;s overlay.
        </p>
        <ul>
          {FIELD_MODE_JURISDICTIONS.map((j) => (
            <li key={j.id}>
              <Link href={`/bureau/training-officer/field-mode/${j.id}`}>
                {j.state} — {j.stateTitle}
              </Link>{" "}
              ({j.baseDoc} {j.baseEdition} base) —{" "}
              {j.status === "built" ? "overlay built" : "registered, overlay not built"}
            </li>
          ))}
        </ul>
      </div>
      <Suspense fallback={<p role="status">Checking your sign-in…</p>}>
        <FieldModeGate />
      </Suspense>
    </section>
  );
}

async function FieldModeGate() {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="card">
        <h2>Sign in to enter Field Mode</h2>
        <p>
          Field Mode runs under your own account, so your drill times and the
          overlays your grant covers are still yours on the next site visit.{" "}
          <Link href="/login">Sign in</Link> ·{" "}
          <Link href="/signup">Create an account</Link>
        </p>
      </div>
    );
  }
  // Enrolment gate, the Diagnostic's posture (Diagnostic Code
  // Enforcement, Oct 26, 2026, applied to Run #5): Field Mode is an
  // issued-grant product. A signed-in account without a field-mode
  // grant gets the enrolled-program card — the registry face above
  // stays readable, and no overlay or drill renders.
  if (!access.canFieldMode()) {
    return (
      <div className="card">
        <h2>Field Mode is an issued program</h2>
        <p>
          Field Mode access is issued by the Desk — department cohorts and
          individual seats on the pilot path — and it opens under the account
          the grant was issued to. This account doesn&rsquo;t hold a Field Mode
          grant, so the overlays and drills stay closed here.
        </p>
        <p>
          If your seat was issued to a different email, sign in with that
          account. If you believe a grant was issued to this one, contact the
          Desk at{" "}
          <a href="mailto:HereToHelp@thepreventiondesk.com">
            HereToHelp@thepreventiondesk.com
          </a>
          .
        </p>
      </div>
    );
  }
  return (
    <div className="card">
      <h2>Your overlays</h2>
      <p>
        Your grant is active. Washington&rsquo;s overlay is built and open;
        registered jurisdictions open as each build clears — their pages carry
        the registry state in the meantime.{" "}
        <Link href="/bureau/training-officer/field-mode/wa">Open the Washington overlay</Link>.
      </p>
    </div>
  );
}
