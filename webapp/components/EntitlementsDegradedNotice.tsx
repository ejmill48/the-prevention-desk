import { connection } from "next/server";
import { getServerAccess, type ServerAccess } from "@/lib/entitlements.server";

/**
 * The degraded posture for member faces (QA-42 cure, Oct 27, 2026).
 *
 * When the entitlement read is DEGRADED (lib/supabase.server.ts —
 * the read failed: key rejected, table missing, upstream down), a
 * signed-in member's pages must say so plainly instead of presenting
 * the unverified empty set as their holdings — the Lucas mask was
 * exactly that presentation (locked doors + "free member" shapes for
 * a payer). This notice is the whole cure at the face: no blame, no
 * upsell, no claim that anything is lost — what the member owns is
 * still theirs; the Desk just cannot verify it on this load.
 *
 * Two forms, one copy:
 *   <EntitlementsDegradedNotice access={access} /> — for pages that
 *     already hold the request's ServerAccess.
 *   <EntitlementsDegradedGate /> — an async gate that reads the
 *     access itself, for gate-composed pages (the /library pattern).
 * Both render nothing unless the check is unverified (signed-in
 * degraded read, or the session check itself failed — H1), so a
 * healthy check leaves every face byte-unchanged.
 */

const DEGRADED_COPY = (
  <>
    ⚠️ <b>We can&apos;t check your account right now.</b> Our side hit a snag
    reading what your account holds, so this page can&apos;t show your packets
    or PLUS the way it should. Nothing is lost and nothing about your account
    changed — what you own is still yours. Give it a minute and refresh; if it
    keeps happening, write to{" "}
    <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
    and we&apos;ll sort it out.
  </>
);

/**
 * CX tranche 3h H1 (Dec 29, 2026): the one unverified test every
 * host gate reads — the entitlement read degraded OR the session
 * check itself failed (lib/entitlements.server.ts accessCheck).
 * Either way the Desk could not verify this visitor, so no gate may
 * present the signed-out / locked / not-enrolled face or its ask;
 * the degraded face below renders INSTEAD. Unverified grants
 * nothing: predicates already fail closed on the empty set.
 */
export function accessUnverified(access: ServerAccess): boolean {
  return access.entitlementRead.status === "degraded" || access.accessCheck.status === "failed";
}

const CHECK_FAILED_COPY = (
  <>
    ⚠️ <b>We can&apos;t check your sign-in right now.</b> Our side hit a snag
    verifying your session, so this page can&apos;t tell whether you&apos;re
    signed in — this is not a sign-out, and nothing about your account
    changed. Refresh to try the check again; if it keeps happening, sign in
    again or write to{" "}
    <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a>{" "}
    and we&apos;ll sort it out.
  </>
);

export function EntitlementsDegradedNotice({
  access,
  retryHref,
}: {
  access: ServerAccess;
  /** The host route, for the check-failed face's retry door. */
  retryHref?: string;
}) {
  if (!accessUnverified(access)) return null;
  // Signed-in + degraded read: the standing copy, byte-unchanged.
  // No resolved user (the check itself failed, or degraded with no
  // user): the check-failed face — mounting this notice alone used
  // to render nothing here, which is how the failure wore the
  // locknote. Retry + sign-in doors, never a join/upsell ask.
  if (!access.user) {
    return (
      <div className="card" role="alert" data-entitlements-degraded style={{ marginBottom: 22 }}>
        <p style={{ margin: 0 }}>{CHECK_FAILED_COPY}</p>
        <p style={{ margin: "12px 0 0" }}>
          {retryHref && (
            <>
              <a className="btn" href={retryHref}>Try the check again</a>{" "}
            </>
          )}
          <a className="btn alt" href="/login">Sign in</a>
        </p>
      </div>
    );
  }
  return (
    <div className="card" role="alert" data-entitlements-degraded style={{ marginBottom: 22 }}>
      <p style={{ margin: 0 }}>{DEGRADED_COPY}</p>
    </div>
  );
}

export async function EntitlementsDegradedGate() {
  // Increment 27: sequence after the request, exactly like every
  // page gate (await connection(); await getServerAccess()). This
  // gate was the one caller that skipped connection(), so during
  // the partial-prerender pass the entitlement read ran inside the
  // prerender and buildAccess -> isPlus evaluated its `new Date()`
  // default there — Next logged `unstable value new Date() while
  // prerendering` once per request on every face mounting this
  // gate (988/988 on /flashcards in the Batch 25 k6 check) while
  // still serving 200. connection() stops prerendering here; the
  // read, and the notice's signed-in-and-degraded condition, are
  // unchanged.
  await connection();
  const access = await getServerAccess();
  return <EntitlementsDegradedNotice access={access} />;
}
