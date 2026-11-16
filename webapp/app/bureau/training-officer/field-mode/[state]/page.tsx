import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { EntitlementsDegradedGate } from "@/components/EntitlementsDegradedNotice";
import { fieldModeView, publicDrills, stopBaseLink } from "@/lib/fieldmode";
import type { FieldModeJurisdiction } from "@/lib/fieldmode-registry";
import type { FieldOverlay } from "@/lib/fieldmode";
import FieldModeDrills from "@/components/FieldModeDrills";
import {
  FieldModeAccessLine,
  FieldModeBreadcrumb,
  FieldModeSectionClosed,
  loadFieldModeSection,
} from "../section-access";

/**
 * A Field Mode jurisdiction page — in the section's home
 * (Placement Batch FM, Oct 28, 2026). This face lived at
 * /field-mode/[state] until seat ruling Q-A2 made Field Mode its
 * own section of the Training Division tab; the old route answers
 * with a permanent redirect here.
 *
 * THE SECTION GATE runs first (section-access.tsx): the tab's
 * content-role law, the reserved add-on, or the Q-A2 carry for an
 * existing Field Mode holder. Everyone else meets the section's
 * named state — the registry faces are the section's faces now,
 * and they render inside it.
 *
 * THE REGISTRY GATE then decides what renders, exactly as the
 * two-key resolution (lib/fieldmode.ts) returns it:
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
 *     and the timed drills. A section entrant without a Field Mode
 *     grant gets the enrolled-program refusal — opening the
 *     section on the tab's law never issues the grant.
 *
 * No code text appears on any of the three faces: the built face
 * cites sections by number and title and links OUT to the
 * publisher's and the state's own readers.
 */

/* A granted console surface — noindex by class, like the tab's own. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function FieldModeStatePage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  // Sync shell (the estate's runtime-data page shape): every data
  // access — params included — happens inside the Suspense child,
  // so the route prerenders its shell and streams the resolution.
  return (
    <>
      <Suspense fallback={null}>
        <EntitlementsDegradedGate />
      </Suspense>
      <Suspense fallback={<p>Opening the registry…</p>}>
        <StateGate params={params} />
      </Suspense>
    </>
  );
}

async function StateGate({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const view = fieldModeView(state);
  if (view.state === "unregistered") notFound();
  const load = await loadFieldModeSection();
  if (!load.sectionOpen) {
    return (
      <section>
        <FieldModeSectionClosed load={load} />
      </section>
    );
  }
  if (view.state === "registered") return <RegisteredFace entry={view.entry} />;
  return (
    <section>
      <FieldModeBreadcrumb current={view.entry.state} />
      <p className="cite">
        <Link href="/bureau/training-officer/field-mode">Field Mode</Link> · overlay
        built
      </p>
      <h1>
        {view.entry.state} — {view.entry.stateTitle}
      </h1>
      <p>{view.entry.adoptionNote}</p>
      <FieldModeAccessLine load={load} />
      {load.access.canFieldMode() ? (
        <OverlayBody entry={view.entry} overlay={view.overlay} />
      ) : (
        <OverlayRefusal entry={view.entry} />
      )}
    </section>
  );
}

function RegisteredFace({ entry }: { entry: FieldModeJurisdiction }) {
  return (
    <section>
      <FieldModeBreadcrumb current={entry.state} />
      <p className="cite">
        <Link href="/bureau/training-officer/field-mode">Field Mode</Link> ·
        registered, overlay not built
      </p>
      <h1>
        {entry.state} — {entry.stateTitle}
      </h1>
      <p>{entry.adoptionNote}</p>
      <div className="card">
        <h2>Where this stands</h2>
        <p>
          {entry.state} is registered in the overlay sequence — and its overlay is{" "}
          <strong>not built</strong>. Nothing serves here yet: no delta map, no drills,
          and nothing carried over from another state&apos;s overlay, because a
          jurisdiction&apos;s amendment layer is its own and the Desk does not borrow
          one state&apos;s picture for another&apos;s book.
        </p>
        <p>{entry.buildNote}</p>
        <h3>The state&apos;s amendment layer, in the state&apos;s own reader</h3>
        <ul>
          {entry.deltaSources.map((s) => (
            <li key={s.cite}>
              {s.label} — {s.cite}
              {s.url ? (
                <>
                  {" "}
                  ·{" "}
                  <a href={s.url} target="_blank" rel="noreferrer">
                    read it free at the state&apos;s site
                  </a>
                </>
              ) : (
                <> · the free-read link pins when this overlay builds</>
              )}
            </li>
          ))}
        </ul>
        <p className="cite">
          Field Mode access is issued by grant; when this overlay builds, it opens
          under the same grant as the built overlays.
        </p>
      </div>
    </section>
  );
}

function OverlayRefusal({ entry }: { entry: FieldModeJurisdiction }) {
  return (
    <div className="card">
      <h2>Field Mode is an issued program</h2>
      <p>
        The {entry.state} overlay is built — and it opens only under an account holding
        a Field Mode grant, issued by the Desk through the pilot path. This section
        opened on your Training Division access, and that access does not itself issue
        the grant: this account doesn&apos;t hold one, so the delta map and the drills
        stay closed here.
      </p>
      <p>
        If your seat was issued to a different email, sign in with that account. If you
        believe a grant was issued to this one, contact the Desk at{" "}
        <a href="mailto:HereToHelp@thepreventiondesk.com">
          HereToHelp@thepreventiondesk.com
        </a>
        .
      </p>
    </div>
  );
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
          Washington&apos;s amendment home for it. The links open the books in the
          publisher&apos;s and the state&apos;s own readers — the overlay itself
          carries no code text, by design and without exception.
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
                  <a href={base.url} target="_blank" rel="noreferrer">
                    {base.label}
                  </a>
                ) : (
                  <>{base.label} (text only — no verified link construction)</>
                )}{" "}
                · read the delta:{" "}
                <a href={stop.wa.chapterUrl} target="_blank" rel="noreferrer">
                  {stop.wa.cite}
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
          The traps this jurisdiction&apos;s placement sets for a model-code habit —
          each one named before it costs you minutes on site.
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
          Timed, one situation at a time, graded on the first move — which book, which
          layer, which number. The keys stay on the server; the verdict, the why, and
          the link-outs come back after your pick.
        </p>
        <FieldModeDrills stateId={entry.id} drills={publicDrills(overlay)} />
      </div>
    </>
  );
}
