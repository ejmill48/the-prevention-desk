/**
 * The Pass Moment fired-milestone ledger — device-first, member-
 * namespaced (lib/pass-moment.ts is the engine; this is its memory).
 *
 * One milestone fires once per member, ever (§1.3 of the scoping of
 * record). The ledger lives on the member's device under
 * pd_pass_moments_v1:<member id>, in the Notebook / teach-back
 * pattern: the Desk holds no copy, nothing it holds leaves the
 * member's wall (§4.3 — never report outward), and sign-out sweeps
 * it like every other member store (registered in
 * lib/device-stores.ts under the pd_pass_moments_ prefix family).
 *
 * Shape: { fired: string[], dismissed: string[] } — milestone ids
 * only. No content, no scores, no dates beyond the firing order the
 * array itself keeps. A dismissed id is always also fired (dismiss
 * closes the moment's single showing; it can never un-fire it).
 */

export const PASS_MOMENTS_KEY_PREFIX = "pd_pass_moments_v1:";

export interface PassMomentLedger {
  fired: string[];
  dismissed: string[];
}

const EMPTY: PassMomentLedger = { fired: [], dismissed: [] };

function keyFor(memberId: string): string | null {
  return memberId ? PASS_MOMENTS_KEY_PREFIX + memberId : null;
}

function sanitize(raw: unknown): PassMomentLedger {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...EMPTY };
  const r = raw as Record<string, unknown>;
  const ids = (v: unknown): string[] =>
    Array.isArray(v)
      ? [...new Set(v.filter((x): x is string => typeof x === "string" && x.length > 0))]
      : [];
  const fired = ids(r.fired);
  const dismissed = ids(r.dismissed).filter((id) => fired.includes(id));
  return { fired, dismissed };
}

export function loadLedger(memberId: string): PassMomentLedger {
  const key = keyFor(memberId);
  if (!key) return { ...EMPTY };
  try {
    const raw = localStorage.getItem(key);
    return raw ? sanitize(JSON.parse(raw)) : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

function save(memberId: string, ledger: PassMomentLedger): void {
  const key = keyFor(memberId);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(ledger));
  } catch {
    // storage refused — the moment still shows this once; the
    // ledger simply cannot remember, and nothing breaks.
  }
  // Same-tab subscribers hear about the write directly (a storage
  // event only fires in OTHER tabs) — the ClassDeck pattern.
  try {
    window.dispatchEvent(new Event("pd-pass-moments"));
  } catch {
    // no window (server render) — nothing to notify
  }
}

/** useSyncExternalStore face: the ledger as its raw stored string
 *  (string identity is value-stable, so React's Object.is compare
 *  holds), plus the subscription. Server snapshot is the empty
 *  ledger's string. */
export const EMPTY_LEDGER_JSON = JSON.stringify(EMPTY);

export function ledgerJsonSnapshot(memberId: string | null): string {
  if (!memberId) return EMPTY_LEDGER_JSON;
  try {
    return localStorage.getItem(PASS_MOMENTS_KEY_PREFIX + memberId) ?? EMPTY_LEDGER_JSON;
  } catch {
    return EMPTY_LEDGER_JSON;
  }
}

export function subscribeLedger(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener("pd-pass-moments", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("pd-pass-moments", onChange);
  };
}

export function parseLedger(json: string): PassMomentLedger {
  try {
    return sanitize(JSON.parse(json));
  } catch {
    return { ...EMPTY };
  }
}

/** Record a milestone as fired (its single showing has begun). */
export function claimMilestone(memberId: string, milestoneId: string): PassMomentLedger {
  const ledger = loadLedger(memberId);
  if (!ledger.fired.includes(milestoneId)) {
    ledger.fired = [...ledger.fired, milestoneId];
    save(memberId, ledger);
  }
  return ledger;
}

/** Record the member's dismissal of a fired milestone's showing. */
export function dismissMilestone(memberId: string, milestoneId: string): PassMomentLedger {
  const ledger = claimMilestone(memberId, milestoneId);
  if (!ledger.dismissed.includes(milestoneId)) {
    ledger.dismissed = [...ledger.dismissed, milestoneId];
    save(memberId, ledger);
  }
  return ledger;
}
