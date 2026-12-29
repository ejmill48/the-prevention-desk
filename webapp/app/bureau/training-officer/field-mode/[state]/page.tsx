import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerAccess } from "@/lib/entitlements.server";
import { fieldModeView, publicDrills, stopBaseLink } from "@/lib/fieldmode";
import type { FieldModeJurisdiction } from "@/lib/fieldmode-registry";
import type { FieldOverlay } from "@/lib/fieldmode";
import FieldModeDrills from "@/components/FieldModeDrills";

/**
 * A Field Mode jurisdiction page (Run #5, Oct 27, 2026).
 *
 * THE REGISTRY GATE, as a page. What renders is exactly what the
 * two-key resolution (lib/fieldmode.ts) returns:
 *   - unregistered → notFound(): no page, no placeholder, no
 *     "coming soon" — the jurisdiction is not in the Desk's scope
 *     of record and the Desk does not pretend otherwise;
 *   - registered → the honest not-built face: the registry facts
 *     (the adopted base, the state title, where the state's
 *     amendment layer is published) and what the build still
 *     takes. NO stops, NO drills, NO content borrowed from a built
 *     neighbour — the delta map of Washington teaches nothing
 *     about Ohio, and this page refuses to imply it does;
 *   - built → the overlay, behind the enrolment gate: the method,
 *     the delta map with its link-outs, the numbering collisions,
 *     and the timed drills. Signed-in non-holders get the
 *     enrolled-program refusal, the Diagnostic door's posture.
 *
 * No code text appears on any of the three faces: the built face
 * cites sections by number and title and links OUT to the
 * publisher's and the state's own readers.
 */

/* Member/utility surface — noindex by class (SEO census standard). */
export async function generateMetadata(props: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state } = await props.params;
  const view = fieldModeView(state);
  return {
    title:
      view.state === "unregistered"
        ? "Field Mode — The Prevention Desk"
        : `${view.entry.state} — ${view.entry.stateTitle} — Field Mode — The Prevention Desk`,
    robots: { index: false, follow: false },
  };
}

export default function FieldModeStatePage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  // Sync shell (the estate's runtime-data page shape): every data
  // access — params included — happens inside the Suspense child,
  // so the route prerenders its shell and streams the resolution.
  return (
    <Suspense fallback={<p role="status">Opening the registry…</p>}>
      <StateGate params={params} />
    </Suspense>
  );
}

async function StateGate({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const view = fieldModeView(state);
  if (view.state === "unregistered") notFound();
  if (view.state === "registered") return <RegisteredFace entry={view.entry} />;
  return (
    <section>
      <p className="cite">
        <Link href="/bureau/training-officer/field-mode">Field Mode</Link> · overlay built
      </p>
      <h1>
        {view.entry.state} — {view.entry.stateTitle}
      </h1>
      <p>{view.entry.adoptionNote}</p>
      <Suspense fallback={<p role="status">Checking your sign-in…</p>}>
        <OverlayGate entry={view.entry} overlay={view.overlay} />
      </Suspense>
    </section>
  );
}

function RegisteredFace({ entry }: { entry: FieldModeJurisdiction }) {
  return (
    <section>
      <p className="cite">
        <Link href="/bureau/training-officer/field-mode">Field Mode</Link> · registered, overlay not built
      </p>
      <h1>
        {entry.state} — {entry.stateTitle}
      </h1>
      <p>{entry.adoptionNote}</p>
      <div className="card">
        <h2>Where this stands</h2>
        <p>
          {entry.state} is registered in the overlay sequence (position{" "}
          {entry.sequence} of 4, behind the builds ahead of it) — and its
          overlay is <strong>not built</strong>. Nothing serves here yet: no
          delta map, no drills, and nothing carried over from another
          state&rsquo;s overlay, because a jurisdiction&rsquo;s amendment
          layer is its own and the Desk does not borrow one state&rsquo;s
          picture for another&rsquo;s book.
        </p>
        <p>{entry.buildNote}</p>
        <h3>The state&rsquo;s amendment layer, in the state&rsquo;s own reader</h3>
        <ul>
          {entry.deltaSources.map((s) => (
            <li key={s.cite}>
              {s.label} — {s.cite}
              {s.url ? (
                <>
                  {" "}
                  ·{" "}
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    read it free at the state&rsquo;s site
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </>
              ) : (
                <> · the free-read link pins when this overlay builds</>
              )}
            </li>
          ))}
        </ul>
        <p className="cite">
          Field Mode access is issued by grant; when this overlay builds, it
          opens under the same grant as the built overlays.
        </p>
      </div>
    </section>
  );
}

async function OverlayGate({
  entry,
  overlay,
}: {
  entry: FieldModeJurisdiction;
  overlay: FieldOverlay;
}) {
  // Request-time render: the access seam reads the session cookie.
  await connection();
  const access = await getServerAccess();
  if (!access.user) {
    return (
      <div className="card">
        <h2>Sign in to open the overlay</h2>
        <p>
          The {entry.state} overlay runs under your own account.{" "}
          <Link href="/login">Sign in</Link> ·{" "}
          <Link href="/signup">Create an account</Link>
        </p>
      </div>
    );
  }
  if (!access.canFieldMode()) {
    return (
      <div className="card">
        <h2>Field Mode is an issued program</h2>
        <p>
          The {entry.state} overlay is built — and it opens only under an
          account holding a Field Mode grant, issued by the Desk through the
          pilot path. This account doesn&rsquo;t hold one, so the delta map and
          the drills stay closed here.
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
  return <OverlayBody entry={entry} overlay={overlay} />;
}

function OverlayBody({
  entry,
  overlay,
}: {
  entry: FieldModeJurisdiction;
  overlay: FieldOverlay;
}) {
  return (
    <>
      <div className="card">
        <h2>The lookup method</h2>
        {overlay.method.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>

      <div className="card">
        <h2>The delta map — where the topics live</h2>
        <p>
          Each stop: the field topic, the model section it keys to, and
          Washington&rsquo;s amendment home for it. The links open the books in
          the publisher&rsquo;s and the state&rsquo;s own readers — the overlay
          itself carries no code text, by design and without exception.
        </p>
        {overlay.stops.map((stop) => {
          const base = stopBaseLink(stop);
          return (
            <div key={stop.id}>
              <h3>{stop.topic}</h3>
              <p className="cite">
                {stop.base.doc} {stop.base.edition} §{stop.base.section} —{" "}
                {stop.base.title} · read the base:{" "}
                {base.kind === "link" ? (
                  <a href={base.url} target="_blank" rel="noopener noreferrer">
                    {base.label}
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                ) : (
                  <>{base.label} (text only — no verified link construction)</>
                )}{" "}
                · read the delta:{" "}
                <a href={stop.wa.chapterUrl} target="_blank" rel="noopener noreferrer">
                  {stop.wa.cite}
                  <span className="sr-only">(opens in new tab)</span>
                </a>{" "}
                — {stop.wa.title}
              </p>
              <p>{stop.fieldNote}</p>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2>The numbering collisions</h2>
        <p>
          The traps this jurisdiction&rsquo;s placement sets for a
          model-code habit — each one named before it costs you minutes on
          site.
        </p>
        {overlay.collisions.map((c) => (
          <div key={c.id}>
            <h3>{c.title}</h3>
            <p>{c.note}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Lookup drills</h2>
        <p>
          Timed, one situation at a time, graded on the first move — which
          book, which layer, which number. The keys stay on the server; the
          verdict, the why, and the link-outs come back after your pick.
        </p>
        <FieldModeDrills stateId={entry.id} drills={publicDrills(overlay)} />
      </div>
    </>
  );
}
