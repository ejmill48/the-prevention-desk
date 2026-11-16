import { supabaseConfigured } from "./auth.supabase";
import { recordOpsError } from "./observability.server";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase.server";
import { DevFileStore } from "./store.server";
import type { CertSlug, Profile, SessionUser } from "./types";

/**
 * SERVER-ONLY — the welcome flow's CREATION SIGNAL (Welcome
 * Architecture conform, Oct 28, 2026; build record: files/Welcome
 * Flow - Creation Signal Build and Self-Proof Record -
 * 2026-10-28.md).
 *
 * The conformed welcome map (Conform Sheet v2 §3) re-points the
 * post-E1 welcome track to PROFILE CREATION: the account flow runs
 * on two entries — a launch-cohort entry at the sitting (a Klaviyo-
 * side act that does NOT use this signal) and a creation-event
 * entry thereafter, which THIS module feeds: a Klaviyo event,
 * `Created Account`, emitted when a member makes a profile.
 *
 * INSERTION POINT C — FIRST SESSION LOAD (the build prep's
 * recommendation, adopted at the App chair): the client auth
 * provider (lib/auth.tsx) pings POST /api/welcome/creation-signal
 * whenever it applies a signed-in state — the mount load, a
 * sign-in, a sign-up, a focus re-read; the ping is that provider's
 * single-writer seam, so every door a member can arrive through is
 * covered by the same call. The ping carries NO identity of its
 * own: this module's caller (the route) derives the member from
 * the verified session (lib/entitlements.server.ts
 * getServerAccess), and everything below is keyed on that user.
 * Slightly later than the literal creation instant is accepted by
 * design — exactly-once matters more than minutes.
 *
 * EXACTLY-ONCE, BY CONSTRUCTION: the marker is
 * profiles.creation_signal_at (migration 0054, STAGED — applies at
 * the launch sitting). The claim is atomic in both faces:
 *   · Supabase face — ONE conditional UPDATE … WHERE
 *     creation_signal_at IS NULL … RETURNING; Postgres serializes
 *     the row lock and the loser re-reads the winner's stamp and
 *     matches nothing. Only the claimant emits.
 *   · Dev face — DevFileStore.claimCreationSignal performs the
 *     check-and-stamp in ONE synchronous section after the store
 *     load (the store's claimGradeMark discipline), then persists.
 * The marker is stamped by the claim, BEFORE the Klaviyo call, and
 * is never cleared by app code. An emission that fails after the
 * claim is recorded through the observability seam
 * (recordOpsError → ops_errors) with hand-retry context for
 * Money's desk; the app NEVER auto-retries, so a Klaviyo-side
 * acceptance whose response was lost can never double-emit. The
 * price of that absolute onceness is named: a failed emission is a
 * human-retry item, not a self-healing one.
 *
 * UNTIL 0054 APPLIES, the signal is inert by fail-quiet design:
 * the claim's read names the marker column, PostgREST answers a
 * column error, and that one error maps to the recorded outcome
 * "marker_unavailable" (below) — nothing emits, no session load
 * can break, and the state is countable in ops_errors rather than
 * silent. The code may ride a deploy wave ahead of the sitting.
 *
 * FAIL-QUIET, THE BRIDGE'S DISCIPLINE (app/api/launch-list/
 * route.ts is the estate's only other Klaviyo caller and the
 * pattern of record): server-side only · the server-only
 * KLAVIYO_PRIVATE_API_KEY · a bounded timeout · never throws into
 * the caller · failures logged with retry context. Supabase stays
 * the system of record for the profile; Klaviyo is a mirror.
 *
 * DESIGN NOTE — THE EVENTS CALL: the bridge has no events call to
 * mirror (it posts a profile-subscription job), so the emission
 * below is the standard server-side Klaviyo events POST
 * (/api/events/), built with the bridge's exact key handling,
 * revision pin, timeout, and KLAVIYO_API_BASE_URL override seam
 * (the seam the rigs stub; unset in production, where the base is
 * Klaviyo's real API host).
 */

export const CREATION_SIGNAL_EVENT_NAME = "Created Account";
export const CREATION_SIGNAL_SOURCE = "Supabase profile creation";

/* ------------------------------------------------------------------ */
/* Exclusions — dev / comp / test profiles NEVER signal              */
/* ------------------------------------------------------------------ */

/**
 * The exclusion is a SOURCE check on the profile's email shape —
 * the shapes the estate itself issues for non-member accounts:
 *
 *   desk_issued     — any @thepreventiondesk.com mailbox. The Desk
 *                     issues these: the First Seven comp seats
 *                     (test1–3, lib/comp.server.ts compEmailForSeat),
 *                     the resume-exercise account (test4), staff
 *                     test mailboxes. No member can sit behind one:
 *                     a member cannot confirm an address on a
 *                     domain whose mailbox they do not hold, and an
 *                     unconfirmed account never reaches a session
 *                     load with a profile.
 *   reserved_domain — @example.com / @example.org / @example.net:
 *                     RFC 2606 reserved domains, which can never be
 *                     a real mailbox; the estate's rigs seed member
 *                     fixtures there (e.g. oct29-mic@example.com).
 *
 * An excluded profile is never claimed and never emits — the
 * check runs BEFORE the claim, so the marker keeps its meaning
 * (stamped ⇔ the event was emitted or is owed a hand retry).
 * Considered and deliberately NOT excluded: the owner's own
 * account (a real profile on a personal mailbox) — it signals
 * like any member's; excluding it would be a ruling, not a build
 * choice, and none is of record.
 */
export type CreationSignalExclusion = "desk_issued" | "reserved_domain";

export function creationSignalExclusion(email: string): CreationSignalExclusion | null {
  const domain = (email.trim().toLowerCase().split("@")[1] ?? "").trim();
  if (domain === "thepreventiondesk.com") return "desk_issued";
  if (domain === "example.com" || domain === "example.org" || domain === "example.net") {
    return "reserved_domain";
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* The Klaviyo emission (the bridge's key handling, events shape)    */
/* ------------------------------------------------------------------ */

// KLAVIYO_API_BASE_URL is the bridge's override seam (rigs point
// it at a stub); unset in production, where the base is Klaviyo's
// real API host.
const KLAVIYO_API_BASE = (
  process.env.KLAVIYO_API_BASE_URL ?? "https://a.klaviyo.com"
).replace(/\/$/, "");
const KLAVIYO_EVENTS_URL = `${KLAVIYO_API_BASE}/api/events/`;
// The bridge's pinned revision (Klaviyo requires one).
const KLAVIYO_REVISION = "2024-10-15";
const KLAVIYO_TIMEOUT_MS = 5000;

/**
 * Emit the `Created Account` event for one claimed profile. Never
 * throws: true = Klaviyo accepted (202; any 2xx, the bridge's
 * posture), false = failed (the caller records the hand-retry
 * item; the marker already stands claimed).
 *
 * Payload, minimal by the prep of record: the profile key (email)
 * · $source on the profile attributes · the event properties
 * carry ONLY the profile's declared target certs (the slugs as
 * stored on the profile row the 0003 trigger wrote). No exam
 * date, no interest string in v1. `unique_id` is the profile id —
 * a Klaviyo-side dedupe belt under the marker's braces, named as
 * reinforcement only; the marker is the exactly-once mechanism.
 */
async function emitCreatedAccountEvent(profile: {
  id: string;
  email: string;
  targetCerts: CertSlug[];
}): Promise<boolean> {
  const apiKey = process.env.KLAVIYO_PRIVATE_API_KEY ?? "";
  if (!apiKey) {
    console.error(
      `[creation-signal] emission skipped: KLAVIYO_PRIVATE_API_KEY unset (profile ${profile.id}) — retry by hand: create the '${CREATION_SIGNAL_EVENT_NAME}' event for this profile in Klaviyo.`,
    );
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), KLAVIYO_TIMEOUT_MS);
  try {
    const resp = await fetch(KLAVIYO_EVENTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Klaviyo-API-Key ${apiKey}`,
        revision: KLAVIYO_REVISION,
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        data: {
          type: "event",
          attributes: {
            properties: { target_certs: [...profile.targetCerts] },
            metric: {
              data: {
                type: "metric",
                attributes: { name: CREATION_SIGNAL_EVENT_NAME },
              },
            },
            profile: {
              data: {
                type: "profile",
                attributes: {
                  email: profile.email,
                  $source: CREATION_SIGNAL_SOURCE,
                },
              },
            },
            time: new Date().toISOString(),
            unique_id: profile.id,
          },
        },
      }),
      signal: controller.signal,
    });
    if (resp.status >= 200 && resp.status < 300) {
      return true;
    }
    const detail = await resp.text().catch(() => "");
    console.error(
      `[creation-signal] emission failed: status ${resp.status} (profile ${profile.id}) — retry by hand: create the '${CREATION_SIGNAL_EVENT_NAME}' event for this profile in Klaviyo. Detail: ${detail.slice(0, 300)}`,
    );
    return false;
  } catch {
    console.error(
      `[creation-signal] emission failed: network error or timeout (profile ${profile.id}) — retry by hand: create the '${CREATION_SIGNAL_EVENT_NAME}' event for this profile in Klaviyo.`,
    );
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* The claim + emission orchestration                                */
/* ------------------------------------------------------------------ */

export type CreationSignalOutcome =
  | { signaled: true }
  | {
      signaled: false;
      reason:
        | "no_profile" // the session's account has no profile row — nothing to signal
        | "excluded" // a dev/comp/test shape — never claimed, never emitted
        | "already_signaled" // the marker already stands (or a race was lost)
        | "emit_failed_claimed" // claimed, emission failed — hand-retry item recorded
        | "marker_unavailable" // migration 0054 not yet applied — inert, recorded
        | "unconfigured" // Supabase face without the service key — recorded
        | "error"; // any other failure — recorded, fail-quiet
      exclusion?: CreationSignalExclusion;
    };

interface SignalProfile {
  id: string;
  email: string;
  targetCerts: CertSlug[];
  creationSignalAt: string | null;
}

type ReadResult =
  | { kind: "found"; profile: SignalProfile }
  | { kind: "no_profile" }
  | { kind: "marker_unavailable" }
  | { kind: "unconfigured" };

type ClaimResult =
  | { kind: "claimed"; profile: SignalProfile }
  | { kind: "already" }
  | { kind: "marker_unavailable" };

/** True when a PostgREST/Supabase error is the marker column's
 *  absence (the pre-0054 window) rather than a real failure. */
function isMarkerAbsence(error: { message?: string } | null): boolean {
  return Boolean(error?.message && error.message.includes("creation_signal_at"));
}

/**
 * The flow runs READ → EXCLUDE → CLAIM → EMIT, in that order, so
 * an excluded profile is never claimed (the marker keeps its
 * meaning: stamped ⇔ emitted or owed a hand retry). The
 * read-then-claim gap is safe: two racers can both read an
 * unstamped row, but only one claim can win.
 */

/** Supabase face — read. profiles.id IS the auth id (1:1 by
 *  foreign key), so the by-id read is the whole resolution. */
async function readSupabaseProfile(userId: string): Promise<ReadResult> {
  if (!supabaseAdminConfigured()) return { kind: "unconfigured" };
  const read = await supabaseAdmin()
    .from("profiles")
    .select("id, email, target_certs, creation_signal_at")
    .eq("id", userId)
    .maybeSingle();
  if (read.error) {
    if (isMarkerAbsence(read.error)) return { kind: "marker_unavailable" };
    throw new Error(`profile read failed: ${read.error.message}`);
  }
  if (!read.data) return { kind: "no_profile" };
  const row = read.data as {
    id: string;
    email: string;
    target_certs: string[] | null;
    creation_signal_at: string | null;
  };
  return {
    kind: "found",
    profile: {
      id: row.id,
      email: row.email,
      targetCerts: (row.target_certs ?? []) as CertSlug[],
      creationSignalAt: row.creation_signal_at ?? null,
    },
  };
}

/** Supabase face — the claim: ONE conditional update. Postgres
 *  serializes concurrent claims on the row lock; the loser's
 *  WHERE re-evaluates against the winner's committed stamp and
 *  matches nothing, so its RETURNING set is empty. */
async function claimSupabaseProfile(profile: SignalProfile): Promise<ClaimResult> {
  const stamp = new Date().toISOString();
  const claim = await supabaseAdmin()
    .from("profiles")
    .update({ creation_signal_at: stamp })
    .eq("id", profile.id)
    .is("creation_signal_at", null)
    .select("id, email, target_certs");
  if (claim.error) {
    if (isMarkerAbsence(claim.error)) return { kind: "marker_unavailable" };
    throw new Error(`marker claim failed: ${claim.error.message}`);
  }
  const claimedRows = (claim.data ?? []) as Array<{
    id: string;
    email: string;
    target_certs: string[] | null;
  }>;
  if (claimedRows.length === 0) return { kind: "already" };
  const claimedRow = claimedRows[0]!;
  return {
    kind: "claimed",
    profile: {
      id: claimedRow.id,
      email: claimedRow.email,
      targetCerts: (claimedRow.target_certs ?? []) as CertSlug[],
      creationSignalAt: stamp,
    },
  };
}

/**
 * Dev face — read. Profile resolution mirrors the store's own
 * claim-heal seam (lib/store.server.ts's by-id-then-by-email
 * buyer resolution): the browser-local dev id and the
 * /api/dev/register mirror id are different rows for one person,
 * so a by-id miss falls back to the profile carrying the
 * session's email.
 */
async function readDevProfile(user: SessionUser): Promise<ReadResult> {
  const store = new DevFileStore();
  const found =
    (await store.getProfile(user.id)) ?? (await store.getProfileByEmail(user.email));
  if (!found) return { kind: "no_profile" };
  return {
    kind: "found",
    profile: {
      id: found.id,
      email: found.email,
      targetCerts: found.targetCerts,
      creationSignalAt: found.creationSignalAt ?? null,
    },
  };
}

/** Dev face — the claim: the store's synchronous-section
 *  check-and-stamp (DevFileStore.claimCreationSignal). */
async function claimDevProfile(profile: SignalProfile): Promise<ClaimResult> {
  const claimed: Profile | null = await new DevFileStore().claimCreationSignal(profile.id);
  if (!claimed) return { kind: "already" };
  return {
    kind: "claimed",
    profile: {
      id: claimed.id,
      email: claimed.email,
      targetCerts: claimed.targetCerts,
      creationSignalAt: claimed.creationSignalAt ?? null,
    },
  };
}

/**
 * Run the creation signal for the session's account. NEVER throws
 * — every outcome is a value, and every failure worth a human's
 * eyes is recorded through the observability seam (QA-42's rule:
 * a fail-soft path fails LOUD in a countable place, or it is a
 * mask). The route answers the outcome verbatim; the client
 * ignores it entirely (its session load never waits on this).
 */
const MARKER_UNAVAILABLE_DETAIL =
  "profiles.creation_signal_at does not exist yet — migration 0054 is staged, not applied (it applies at the launch sitting). The signal is inert by fail-quiet design until it lands. No event emitted.";

export async function signalAccountCreation(user: SessionUser): Promise<CreationSignalOutcome> {
  try {
    const supabaseFace = supabaseConfigured();
    const read = supabaseFace
      ? await readSupabaseProfile(user.id)
      : await readDevProfile(user);
    if (read.kind === "unconfigured") {
      await recordOpsError({
        scope: "creation-signal",
        operation: "unconfigured",
        detail:
          "Supabase configured but SUPABASE_SERVICE_ROLE_KEY unset — the creation signal cannot read or claim the marker. No event emitted.",
        userId: user.id,
      });
      return { signaled: false, reason: "unconfigured" };
    }
    if (read.kind === "marker_unavailable") {
      await recordOpsError({
        scope: "creation-signal",
        operation: "marker_unavailable",
        detail: MARKER_UNAVAILABLE_DETAIL,
        userId: user.id,
      });
      return { signaled: false, reason: "marker_unavailable" };
    }
    if (read.kind === "no_profile") {
      return { signaled: false, reason: "no_profile" };
    }
    const profile = read.profile;
    // EXCLUDE before any claim: an excluded profile's marker is
    // never stamped, so the marker keeps its meaning.
    const exclusion = creationSignalExclusion(profile.email);
    if (exclusion) {
      return { signaled: false, reason: "excluded", exclusion };
    }
    if (profile.creationSignalAt) {
      return { signaled: false, reason: "already_signaled" };
    }
    const claim = supabaseFace
      ? await claimSupabaseProfile(profile)
      : await claimDevProfile(profile);
    if (claim.kind === "marker_unavailable") {
      await recordOpsError({
        scope: "creation-signal",
        operation: "marker_unavailable",
        detail: MARKER_UNAVAILABLE_DETAIL,
        userId: user.id,
      });
      return { signaled: false, reason: "marker_unavailable" };
    }
    if (claim.kind === "already") {
      return { signaled: false, reason: "already_signaled" };
    }
    const emitted = await emitCreatedAccountEvent(claim.profile);
    if (!emitted) {
      await recordOpsError({
        scope: "creation-signal",
        operation: "emit_failed_claimed",
        detail: `The marker claim stands for profile ${claim.profile.id} (${claim.profile.email}) but the '${CREATION_SIGNAL_EVENT_NAME}' event did not reach Klaviyo. The app will not retry (the claim is final, so a lost-response acceptance can never double-emit). HAND RETRY (Money's desk): create the '${CREATION_SIGNAL_EVENT_NAME}' event for this profile in Klaviyo, properties target_certs = ${JSON.stringify(claim.profile.targetCerts)}.`,
        userId: user.id,
      });
      return { signaled: false, reason: "emit_failed_claimed" };
    }
    return { signaled: true };
  } catch (e) {
    await recordOpsError({
      scope: "creation-signal",
      operation: "error",
      detail: `Creation signal failed for user ${user.id}: ${e instanceof Error ? e.message : String(e)}`,
      userId: user.id,
    }).catch(() => undefined);
    return { signaled: false, reason: "error" };
  }
}
