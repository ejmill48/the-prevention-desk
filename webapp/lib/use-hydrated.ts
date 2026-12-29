"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Increment 44 — hydration gate for auth-ready-dependent faces.
 *
 * The server renders these faces in their unresolved form (auth
 * starts not-ready: empty AuthNav, no Dispatch button, no footer
 * Join link, the library skeleton). Auth can resolve before a
 * Suspense/dynamic boundary hydrates — on /library, whose large
 * catalog payload delays hydration, that produced intermittent
 * React #418 hydration mismatches (4/20 headless loads): the first
 * client render of the boundary was the resolved face against
 * unresolved server HTML.
 *
 * useSyncExternalStore's server snapshot is false during hydration
 * and true immediately after, so a face gated on this hook renders
 * its server form for the hydration render by construction and
 * swaps to the resolved form as an ordinary post-hydration update.
 * No copy, target, or posture changes — only the swap timing.
 *
 * Increment 45 swept the remaining ready-gated faces filed in
 * Increment 44 §4 (BuyButton, GiftForm, JoinFreeBand, LadderGate,
 * MissionSlot, PracticalsCta, HoverTutor, DevRibbon,
 * CollectionsClient, SprintWaitlistButton, ConfirmLanding, plus the
 * ready-derived ProfileDoorLink/QotdWidget branches) onto the same
 * gate: every face whose rendered output depends on auth `ready`
 * now renders its server form for the hydration render.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
