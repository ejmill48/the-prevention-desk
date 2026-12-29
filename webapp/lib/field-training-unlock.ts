import type { CertSlug } from "./types";

/**
 * FIELD TRAINING UNLOCK — the member's self-reported pass
 * (CURE-09, Oct 30, 2026; design of record: the Adopted Field
 * Training Design §6.2, Eric's ruling Oct 27, 2026).
 *
 * The ruling, in the design's words: "Unlock Field Training on
 * the member's self-reported pass — the member records their pass
 * and the section opens. No verification: the Desk does not hold
 * exam records and asserts no credential." The declaration is
 * honor-system BY RULING, and every face that carries it says so.
 *
 * WHERE IT LIVES: device-local (localStorage), like the estate's
 * other member-declared device state (edition picks, Lab records).
 * Two consequences are printed wherever the state matters:
 *   (1) the declaration lives on THIS device — sign in on another
 *       device and the member declares again;
 *   (2) sign-out SWEEPS it (lib/device-stores.ts): on a shared
 *       station computer the next member never inherits the
 *       previous member's unlock.
 * An account-level (server) declaration is the Launch Sitting
 * follow-up, named in the CURE-09 build record — it needs its own
 * migration and is not smuggled into this surface.
 *
 * The declaration is NEVER read by any entitlement gate, never
 * asserted anywhere as a credential, and never leaves the device.
 */

export const FIELD_TRAINING_PASS_KEY = "pd_field_training_pass_v1";

export interface FieldTrainingPassDeclaration {
  /** The desk the member says they passed. */
  cert: CertSlug;
  /** ISO date the declaration was recorded on this device. */
  declaredAt: string;
}

const CERT_SLUGS: readonly string[] = ["ff1", "ff2", "fi1", "fi2", "cfi", "emt"];

export function readFieldTrainingPass(): FieldTrainingPassDeclaration | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(FIELD_TRAINING_PASS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FieldTrainingPassDeclaration>;
    if (
      typeof parsed.cert === "string" &&
      CERT_SLUGS.includes(parsed.cert) &&
      typeof parsed.declaredAt === "string"
    ) {
      return { cert: parsed.cert as CertSlug, declaredAt: parsed.declaredAt };
    }
    return null;
  } catch {
    return null;
  }
}

export function declareFieldTrainingPass(cert: CertSlug): FieldTrainingPassDeclaration {
  const declaration: FieldTrainingPassDeclaration = {
    cert,
    declaredAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(FIELD_TRAINING_PASS_KEY, JSON.stringify(declaration));
  } catch {
    // storage blocked (private mode, policy) — the declaration
    // simply does not persist; the panel face says what happened
    // rather than pretending the unlock held.
  }
  emitFieldTrainingPassChange();
  return declaration;
}

export function clearFieldTrainingPass(): void {
  try {
    window.localStorage.removeItem(FIELD_TRAINING_PASS_KEY);
  } catch {
    // nothing to clear is a fine state
  }
  emitFieldTrainingPassChange();
}

/* The React read path (the estate's useSyncExternalStore idiom —
 * components/QotdWidget.tsx): the snapshot is cached so it stays
 * referentially stable between renders, declare/clear invalidate
 * it and notify, and cross-window writes arrive via the storage
 * event. The server snapshot is null, so hydration matches. */
let passSnapshotCache: FieldTrainingPassDeclaration | null | undefined;
const passListeners = new Set<() => void>();

function emitFieldTrainingPassChange(): void {
  passSnapshotCache = undefined;
  for (const listener of passListeners) listener();
}

export function subscribeFieldTrainingPass(listener: () => void): () => void {
  passListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === FIELD_TRAINING_PASS_KEY) emitFieldTrainingPassChange();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    passListeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

export function readFieldTrainingPassSnapshot(): FieldTrainingPassDeclaration | null {
  if (passSnapshotCache === undefined) {
    passSnapshotCache = readFieldTrainingPass();
  }
  return passSnapshotCache;
}
