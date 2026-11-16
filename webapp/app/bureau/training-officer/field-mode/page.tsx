import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { FIELD_MODE_JURISDICTIONS } from "@/lib/fieldmode-registry";
import {
  FieldModeAccessLine,
  FieldModeBreadcrumb,
  FieldModeSectionClosed,
  loadFieldModeSection,
} from "./section-access";

/**
 * Field Mode — the section hub (Placement Batch FM, Oct 28, 2026).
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
 * Seat ruling Q-A2 (Oct 28, 2026 — "It is its own section under
 * officer") made this section Field Mode's home inside the
 * Training Division tab: a distinct named section with its own
 * routes, not a link-out and not a line inside another section.
 * The faces that lived at /field-mode and /field-mode/[state] are
 * presented from here now; the old routes answer with permanent
 * redirects to this home. The section's gate is the union in
 * section-access.tsx (the tab's content-role law, the reserved
 * add-on, and the Q-A2 carry for existing Field Mode holders);
 * the PRODUCT — the overlays and their drills — still opens only
 * under an issued field-mode grant, exactly as it always has.
 * The registry below prints every jurisdiction's state exactly as
 * the registry holds it: built is built, registered is registered,
 * and nothing unregistered is named here at all. In production,
 * the grant's first exercise is still sitting-gated: migration
 * 0051 is staged, not applied, and the product seed, its read-back,
 * and the first production grant ride the launch sitting.
 */

/* A granted console surface — noindex by class, like the tab's own. */
export const metadata: Metadata = {
  title: "Field Mode — Training Division — The Prevention Desk",
  description:
    "Field Mode, the Training Division's on-site lookup section: jurisdiction overlays and timed lookup drills, issued by grant and carrying no code text.",
  robots: { index: false, follow: false },
};

export default function FieldModeSectionPage() {
  return (
    <section>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p className="lede">Hold on — reading your access…</p>}>
        <FieldModeSectionGate />
      </Suspense>
    </section>
  );
}

async function FieldModeSectionGate() {
  const load = await loadFieldModeSection();
  if (!load.sectionOpen) return <FieldModeSectionClosed load={load} />;
  const fieldMode = load.access.canFieldMode();
  return (
    <>
      <FieldModeBreadcrumb />
      <p className="qotd-domain">Training Division — Field Mode</p>
      <h1 style={{ fontSize: "2rem", margin: "8px 0 10px" }}>Field Mode</h1>
      <p className="lede" style={{ maxWidth: 680 }}>
        Find it on site. The exam products train finding the section under exam
        conditions; Field Mode trains the same navigation where it is actually used —
        standing in the occupancy, contractor waiting, phone in one hand. Timed lookup
        drills and jurisdiction overlays teach where a topic lives in the code&apos;s
        organization, and how the jurisdiction&apos;s own amendment layer changes the
        picture.
      </p>
      <FieldModeAccessLine load={load} />
      <p style={{ maxWidth: 680 }}>
        Field Mode carries no code text — not the model code&apos;s, not the
        state&apos;s. An overlay is the Desk&apos;s own field reference: what to look
        at, where it lives, which layer to open first. Every stop links out to the
        books themselves, in the publisher&apos;s and the state&apos;s own free
        readers, because the lookup is the skill and the book is the authority.
      </p>
      <div className="card" style={{ maxWidth: 680 }}>
        <h2 style={{ marginTop: 0 }}>The overlay registry</h2>
        <p>
          Overlays build in a ruled order — model code plus separable state amendments,
          Washington first as the reference build — and a jurisdiction serves only when
          its overlay is built. A registered jurisdiction is named here honestly as
          exactly that: registered, not built, its page carrying the registry facts and
          nothing borrowed from a neighbour&apos;s overlay.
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
      {fieldMode ? (
        <div className="card" style={{ maxWidth: 680, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>Your overlays</h2>
          <p style={{ marginBottom: 0 }}>
            Your grant is active. Washington&apos;s overlay is built and open;
            registered jurisdictions open as each build clears — their pages carry the
            registry state in the meantime.{" "}
            <Link href="/bureau/training-officer/field-mode/wa">
              Open the Washington overlay
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="card" style={{ maxWidth: 680, marginTop: 16 }}>
          <h2 style={{ marginTop: 0 }}>Field Mode is an issued program</h2>
          <p>
            Field Mode access is issued by the Desk — department cohorts and individual
            seats on the pilot path — and it opens under the account the grant was
            issued to. This section opened on your Training Division access, and that
            access does not itself issue a Field Mode grant: this account doesn&apos;t
            hold one, so the overlays and drills stay closed here.
          </p>
          <p style={{ marginBottom: 0 }}>
            If your seat was issued to a different email, sign in with that account. If
            you believe a grant was issued to this one, contact the Desk at{" "}
            <a href="mailto:HereToHelp@thepreventiondesk.com">
              HereToHelp@thepreventiondesk.com
            </a>
            .
          </p>
        </div>
      )}
      <div className="card" style={{ maxWidth: 680, marginTop: 16 }}>
        <h2 style={{ marginTop: 0 }}>The production grant state</h2>
        <p style={{ marginBottom: 0 }} data-testid="to-field-mode-sitting-state">
          Sitting-gated. Migration 0051 is staged, not applied, and the production
          Field Mode product seed, its read-back, and the first production grant ride
          the launch sitting. This section presents Field Mode&apos;s family in its
          true state; it does not present a production grant as already issued.
        </p>
      </div>
    </>
  );
}
