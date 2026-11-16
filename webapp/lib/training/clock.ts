/**
 * Training Library — P-0 ENGINE: the run clock.
 *
 * Tracking events carry elapsed time (contract §1.1(8)); the clock
 * lives at module scope so runners read it inside event handlers
 * only, never during render.
 */
export function nowMs(): number {
  return Date.now();
}

export function elapsedMs(sinceRef: { current: number }): number {
  return sinceRef.current ? Date.now() - sinceRef.current : 0;
}
