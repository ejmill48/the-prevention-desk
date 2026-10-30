/**
 * THE TUTOR STAND-UP POSTURE (Oct 29, 2026 — Eric's word via Main:
 * "get tutor up and working on the site but just disable it for
 * use").
 *
 * Talk to Dispatch stands in production form — its full surface and
 * plumbing shipped, the Dispatch doors opening onto its real face —
 * but HARD-DISABLED underneath until the Launch Sitting: while this
 * posture holds, every model endpoint (chat · explain · plan ·
 * reeval) refuses invocation at the API layer, before the service,
 * the provider, or any spend path is reached. No live answers, no
 * model calls, no abuse surface — a door that presents honestly,
 * never a door that half-works (the Presence Law's "still
 * completing" state, enforced underneath, not just printed).
 *
 * THE SWITCH: TUTOR_PUBLIC_ENABLED. Fail closed, the estate's
 * enablement law (lib/tutor/config.ts tutorEnabled): the posture is
 * LIVE only when the variable reads "1" / "true" / "on"; unset or
 * anything else is disabled. Flipping it is one of the Launch
 * Sitting's stacked enablement acts, taken together with the
 * sitting's own (TUTOR_ENABLED + the production key, the re-pin,
 * the eval profile, F-2) — this module moves NOTHING about
 * enablement by itself: it names the posture the sitting will
 * find standing, and the face reads the same switch so the face
 * and the endpoints can never disagree.
 *
 * The refusal's shape mirrors the service's own dark posture
 * (lib/tutor/service.ts unavailable(): 503 + a `state` field), so
 * every existing consumer keying on status or state reads this
 * refusal correctly; the `refusal: "disabled"` field names the
 * stand-up as its own class in the refusal table — it is not a
 * tier refusal, not a cap, not a budget state.
 */

export function tutorPublicLive(): boolean {
  const v = (process.env.TUTOR_PUBLIC_ENABLED ?? "").toLowerCase();
  return v === "1" || v === "true" || v === "on";
}

export const TUTOR_DISABLED_MESSAGE =
  "Talk to Dispatch is still completing — the live tutor opens at launch. Your results are saved, and your Tool Roll on your profile is current.";

export function tutorDisabledBody(): Record<string, unknown> {
  return {
    error: TUTOR_DISABLED_MESSAGE,
    state: "disabled",
    refusal: "disabled",
  };
}
