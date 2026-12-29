import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { CertSlug, StoredRunIdentity } from "./types";
import type { ExamId } from "./exam-sets";

/**
 * SERVER-ONLY immutable exam-run identity (Inc394).
 *
 * A system run's identity is issued by the server on the first
 * accepted save of a new run: a CSPRNG token (>=128-bit; 256-bit
 * here) whose SHA-256 hash is stored with the run row, bound to the
 * user, cert, edition year, exam, roster hash (the exact drawn item
 * ids), seed, and startedAt. The raw token is returned to the client
 * once at issuance (and once more only on an explicit owner resume
 * reissue, which rotates it); the server row never holds it raw.
 *
 * Every later save and every grade must present the token and match
 * the bound claims exactly. A client-writable exam/seed/startedAt
 * label is a cross-check, never an authorization: switching exams or
 * starting over is an explicit new-run issuance with a distinct
 * token, never a silent replacement of the standing run.
 */

export interface RunIdentityClaims {
  userId: string;
  cert: CertSlug;
  editionYear: 2021 | 2024 | null;
  exam: ExamId;
  rosterHash: string;
  seed: number;
  startedAt: string;
}

export function rosterHashOf(rosterIds: readonly string[]): string {
  return createHash("sha256").update(rosterIds.join("\n")).digest("hex");
}

export function runTokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Mint a fresh identity for a new run. The caller stores `identity`
 *  with the run row and returns `token` to the client exactly once. */
export function mintRunIdentity(claims: RunIdentityClaims): {
  token: string;
  identity: StoredRunIdentity;
} {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    identity: {
      v: 1,
      ...claims,
      tokenHash: runTokenHash(token),
      issuedAt: new Date().toISOString(),
    },
  };
}

/** Rotate the token for the SAME bound claims — the explicit owner
 *  resume path when the client no longer holds the issued token
 *  (new device, cleared mirror). The prior token stops verifying. */
export function rotateRunIdentity(identity: StoredRunIdentity): {
  token: string;
  identity: StoredRunIdentity;
} {
  return mintRunIdentity({
    userId: identity.userId,
    cert: identity.cert,
    editionYear: identity.editionYear,
    exam: identity.exam,
    rosterHash: identity.rosterHash,
    seed: identity.seed,
    startedAt: identity.startedAt,
  });
}

export function verifyRunToken(
  token: unknown,
  identity: StoredRunIdentity | null | undefined,
): boolean {
  if (!identity || typeof token !== "string" || token.length < 32 || token.length > 128) {
    return false;
  }
  const presented = Buffer.from(runTokenHash(token), "hex");
  const stored = Buffer.from(identity.tokenHash, "hex");
  return presented.length === stored.length && timingSafeEqual(presented, stored);
}

/** The bound claims must match the state/submission presenting them
 *  exactly — user, cert, edition, exam, roster, seed, startedAt. */
export function identityClaimsMatch(
  identity: StoredRunIdentity | null | undefined,
  claims: RunIdentityClaims,
): boolean {
  return (
    !!identity &&
    identity.v === 1 &&
    identity.userId === claims.userId &&
    identity.cert === claims.cert &&
    identity.editionYear === claims.editionYear &&
    identity.exam === claims.exam &&
    identity.rosterHash === claims.rosterHash &&
    identity.seed === claims.seed &&
    identity.startedAt === claims.startedAt
  );
}

/** The grade-mark key for a token-bound submission: the client's
 *  submission identity scoped to this run identity, so a replay
 *  under a different run's token can never resolve to this run's
 *  recorded review. Historic (pre-Inc394) marks keep their raw key
 *  and are only reachable on the no-token historic replay path. */
export function boundSubmissionId(tokenHash: string, submissionId: string): string {
  return `run:${createHash("sha256").update(`${tokenHash}|${submissionId}`).digest("hex")}`;
}
