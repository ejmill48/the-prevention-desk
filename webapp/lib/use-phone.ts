"use client";

import { useEffect, useState } from "react";

/**
 * The estate's phone breakpoint (max-width: 640px — the width every
 * header block in globals.css already keys on), as a render gate.
 *
 * Exists for the Mobile Homepage Conform (Oct 29, 2026): two chrome
 * cures must remove an element from the phone DOM itself, not merely
 * hide it — a CSS display:none leaves the element in the served DOM,
 * where the chrome censuses (QA's counts) still read it as a
 * presence. Components gate their render on this hook instead.
 *
 * Desktop is the default and the first paint: the hook reports
 * false until the effect measures the viewport, and at any width
 * above 640px it never reports true — the desktop rendering of
 * every consumer is byte-for-byte what it was before the gate.
 */
export const PHONE_MEDIA_QUERY = "(max-width: 640px)";

export function useIsPhone(): boolean {
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_MEDIA_QUERY);
    const apply = () => setIsPhone(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return isPhone;
}
