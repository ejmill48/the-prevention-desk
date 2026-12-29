"use client";

/**
 * CX tranche 3h H6 + successor cure (Dec 29, 2026): a host gate's
 * Suspense checking status is replaced silently when the server
 * check resolves. The successor defect: the announcer lived only
 * inside the resolved face, so on Watch Me First / Walk the Path /
 * calculators it was first observed already filled (replacement
 * node), intermittently — no established pre-existing region.
 *
 * Cure shape: the live region (default export) sits OUTSIDE the
 * Suspense boundary in every host — present empty from first
 * render, stable across the fallback→resolved replacement and
 * across client remount/hydration. The resolved face renders
 * <GateResolution> (renders nothing), which publishes its one
 * message to a module store keyed by gateId; the region fills
 * exactly once, after a painted frame, so empty-before-fill is
 * observable. A remounted region re-fills from the retained store
 * after its own empty first render. Announce OR focus, never both;
 * nothing visible (sr-only, an existing class).
 */
import { useEffect, useRef } from "react";

const messages = new Map<string, string>();
const listeners = new Set<() => void>();

function publish(gateId: string, message: string) {
  if (messages.get(gateId) === message) return;
  messages.set(gateId, message);
  listeners.forEach((fn) => fn());
}

/** Resolved-face publisher: renders nothing, announces nothing itself. */
export function GateResolution({ gateId, message }: { gateId: string; message: string }) {
  useEffect(() => {
    publish(gateId, message);
  }, [gateId, message]);
  return null;
}

export default function GateResolutionAnnouncer({ gateId }: { gateId: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fill = () => {
      const message = messages.get(gateId);
      if (!message || !ref.current || ref.current.textContent === message) return;
      /* Fill only after a painted empty frame, so the region is
         established empty before its one fill — never observed
         already-filled on mount, remount, or hydration. */
      raf = requestAnimationFrame(() => {
        timer = setTimeout(() => {
          if (!cancelled && ref.current) ref.current.textContent = message;
        }, 50);
      });
    };
    fill();
    listeners.add(fill);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
      listeners.delete(fill);
    };
  }, [gateId]);
  return <p ref={ref} role="status" className="sr-only" />;
}
