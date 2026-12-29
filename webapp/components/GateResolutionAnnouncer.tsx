"use client";

/**
 * CX tranche 3h H6 (Dec 29, 2026): a host gate's Suspense checking
 * status is replaced silently when the server check resolves — the
 * status node leaves and the resolved face arrives with no
 * announcement. This announcer is the resolved face's one
 * announcement: an initially-empty polite status region whose text
 * is filled after mount, so assistive technology hears the outcome
 * once. It renders nothing visible (sr-only, an existing class) and
 * never moves focus — announce OR focus, never both.
 */
import { useEffect, useRef } from "react";

export default function GateResolutionAnnouncer({ message }: { message: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.textContent = message;
  }, [message]);
  return <p ref={ref} role="status" className="sr-only" />;
}
