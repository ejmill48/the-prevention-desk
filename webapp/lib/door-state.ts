import { CERT_ORDER } from "./certs";
import type { AttemptRecord, CertSlug, MemberDateEntry } from "./types";

/**
 * THE DOOR STATE — LC-β (Pathway Simplification, Item 9, adopted
 * Nov 4, 2026; the cert-tree package's boundary case, blessed by
 * Eric): on the My Career cert doors, a member's standing on a
 * cert shows as a STATE GLYPH — not started · in progress ·
 * complete — and NEVER as a figure: no percentage, no score, no
 * count rides a door, ever. Scores stay inside the cert's own
 * space, where they are earned and read.
 *
 * The states derive from member evidence only, and each state has
 * exactly one evidence rule:
 *  - complete: the member's own Cert Wallet (their professional
 *    record) carries the cert's credential — the member's own
 *    statement that they hold it, in the wallet's own posture.
 *  - in progress: graded work exists on the cert — at least one
 *    graded attempt in the member's history. (Existence only:
 *    the derivation reads whether a run exists, never its score,
 *    so no score can leak into the glyph through the back.)
 *  - not started: neither.
 * Every one of the six tracks has a wallet key of record, so all
 * three states are reachable on every door this derivation serves.
 */

export type DoorState = "not-started" | "in-progress" | "complete";

export const DOOR_STATE_LABEL: Record<DoorState, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  complete: "Complete",
};

/** Cert Wallet credential keys (lib/career-record.ts
 *  KNOWN_CREDENTIALS) that record holding each cert's credential.
 *  Exact-credential matches only — a legacy or adjacent credential
 *  never completes a door it is not the credential for. The map
 *  covers the six CertSlug tracks — the certs whose doors stand in
 *  My Career; the HazMat rungs' doors live on their family faces,
 *  outside this derivation's mounts. */
const CREDENTIAL_KEYS_BY_CERT: Partial<Record<CertSlug, readonly string[]>> = {
  ff1: ["ifsac-ff-i"],
  ff2: ["ifsac-ff-ii"],
  emt: ["nremt-emt", "state-emt-license"],
  fi1: ["icc-fi-i"],
  fi2: ["icc-fi-ii"],
  cfi: ["nfpa-cfi-1030"],
};

export function doorStateFor(
  cert: CertSlug,
  evidence: {
    attemptedCerts: ReadonlySet<CertSlug>;
    credentialKeys: ReadonlySet<string>;
  },
): DoorState {
  const keys = CREDENTIAL_KEYS_BY_CERT[cert] ?? [];
  if (keys.some((k) => evidence.credentialKeys.has(k))) return "complete";
  if (evidence.attemptedCerts.has(cert)) return "in-progress";
  return "not-started";
}

/** The whole cert list's states from the member's two evidence
 *  reads — graded attempts and the Cert Wallet dates — in the
 *  estate's standing cert order. */
export function doorStatesByCert(
  attempts: readonly AttemptRecord[],
  dates: readonly MemberDateEntry[],
): Map<CertSlug, DoorState> {
  const attemptedCerts = new Set<CertSlug>(attempts.map((a) => a.cert));
  const credentialKeys = new Set<string>();
  for (const d of dates) {
    if (d.kind === "certification" && d.credentialKey) {
      credentialKeys.add(d.credentialKey);
    }
  }
  const evidence = { attemptedCerts, credentialKeys };
  return new Map(CERT_ORDER.map((c) => [c, doorStateFor(c, evidence)]));
}
