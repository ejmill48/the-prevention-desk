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
 * Both render nothing unless the visitor is signed in AND the read
 * is degraded, so a healthy read leaves every face byte-unchanged.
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

export function EntitlementsDegradedNotice({ access }: { access: ServerAccess }) {
  if (!access.user) return null;
  if (access.entitlementRead.status !== "degraded") return null;
  return (
    <div className="card" role="alert" data-entitlements-degraded style={{ marginBottom: 22 }}>
      <p style={{ margin: 0 }}>{DEGRADED_COPY}</p>
    </div>
  );
}

export async function EntitlementsDegradedGate() {
  const access = await getServerAccess();
  return <EntitlementsDegradedNotice access={access} />;
}
